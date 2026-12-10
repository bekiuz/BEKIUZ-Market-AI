const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Telegram-Bot-Api-Secret-Token"
};
const SITE_URL = "https://bekiuz-new-year-world.pages.dev/";
const WEBHOOK_URL = "https://bekiuz-new-year-bot.bekiuz67.workers.dev/telegram/webhook";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders }
  });
}

async function telegram(env, method, payload) {
  if (!env.TELEGRAM_BOT_TOKEN) throw new Error("TELEGRAM_BOT_TOKEN is not configured");
  const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok || !data.ok) throw new Error(data.description || "Telegram API request failed");
  return data;
}

function mainKeyboard() {
  return {
    inline_keyboard: [[{ text: "🎄 Archamni bezatish", url: SITE_URL }], [{ text: "❄️ BEKIUZ New Year World", url: SITE_URL }]]
  };
}

function welcome(name = "") {
  return [
    `Assalomu alaykum${name ? ", " + name : ""}! 🎄`,
    "",
    "BEKIUZ New Year World’ga xush kelibsiz!",
    "Bu yerda anime uslubidagi shaxsiy archangizni bezatishingiz, bayram xonangizni sozlashingiz va dizayningizni do‘stlaringiz bilan ulashishingiz mumkin.",
    "",
    "Pastdagi tugmani bosing va bayram dunyosiga kiring. ✨"
  ].join("\n");
}

const helpText = [
  "🎄 BEKIUZ New Year World",
  "",
  "• /start — bosh sahifa va sayt havolasi",
  "• /site — archani bezatish sayti",
  "• /help — yordam",
  "",
  "Saytda archangizni bezating, bayram xonangizni sozlang va do‘stlaringizga ulashing."
].join("\n");

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

    if (url.pathname === "/api/tree" && request.method === "GET") {
      if (!env.NEW_YEAR_DB) return json({ error: "Database is not configured" }, 503);
      const room = url.searchParams.get("room") || "";
      if (!/^[a-zA-Z0-9_-]{8,80}$/.test(room)) return json({ error: "Invalid room id" }, 400);
      const row = await env.NEW_YEAR_DB.prepare("SELECT state_json, updated_at FROM shared_trees WHERE room_id = ?").bind(room).first();
      return json({ room, state: row ? JSON.parse(row.state_json) : null, updatedAt: row?.updated_at || null });
    }

    if (url.pathname === "/api/tree" && request.method === "POST") {
      if (!env.NEW_YEAR_DB) return json({ error: "Database is not configured" }, 503);
      const room = url.searchParams.get("room") || "";
      if (!/^[a-zA-Z0-9_-]{8,80}$/.test(room)) return json({ error: "Invalid room id" }, 400);
      let state;
      try { state = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
      const encoded = JSON.stringify(state);
      if (encoded.length > 12000) return json({ error: "Tree data is too large" }, 413);
      await env.NEW_YEAR_DB.prepare("INSERT INTO shared_trees (room_id, state_json, updated_at) VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now')) ON CONFLICT(room_id) DO UPDATE SET state_json = excluded.state_json, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')").bind(room, encoded).run();
      return json({ ok: true, room });
    }

    if (request.method === "GET" && url.pathname === "/health") {
      return json({ service: "BEKIUZ New Year World Bot", status: "ok", configured: Boolean(env.TELEGRAM_BOT_TOKEN), adminConfigured: Boolean(env.ADMIN_CHAT_ID) });
    }

    // This fixed setup route registers this Worker's own webhook; it never reveals the bot token.
    if (request.method === "GET" && url.pathname === "/setup-webhook") {
      try {
        const result = await telegram(env, "setWebhook", { url: WEBHOOK_URL, allowed_updates: ["message"] });
        return json({ ok: true, webhook: "registered", telegram: result.description || "Webhook was set" });
      } catch (error) {
        return json({ ok: false, error: error.message }, 502);
      }
    }

    if (request.method !== "POST" || url.pathname !== "/telegram/webhook") {
      return json({ error: "Not found" }, 404);
    }

    if (env.TELEGRAM_WEBHOOK_SECRET) {
      const supplied = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
      if (supplied !== env.TELEGRAM_WEBHOOK_SECRET) return json({ error: "Unauthorized" }, 401);
    }

    let update;
    try { update = await request.json(); }
    catch { return json({ error: "Invalid JSON" }, 400); }

    const message = update.message;
    if (!message?.chat?.id || typeof message.text !== "string") return json({ ok: true, ignored: true });

    const chatId = message.chat.id;
    const text = message.text.trim();
    const firstName = message.from?.first_name || "";

    try {
      if (text === "/start" || text.startsWith("/start ")) {
        await telegram(env, "sendMessage", {
          chat_id: chatId,
          text: welcome(firstName),
          reply_markup: mainKeyboard()
        });
        return json({ ok: true });
      }

      if (text === "/site") {
        await telegram(env, "sendMessage", {
          chat_id: chatId,
          text: "🎄 Shaxsiy archangizni shu yerdan bezating:",
          reply_markup: mainKeyboard()
        });
        return json({ ok: true });
      }

      if (text === "/help") {
        await telegram(env, "sendMessage", {
          chat_id: chatId,
          text: helpText,
          reply_markup: mainKeyboard()
        });
        return json({ ok: true });
      }

      if (text.startsWith("/")) {
        await telegram(env, "sendMessage", { chat_id: chatId, text: "Bu buyruq tanilmadi. /help buyrug‘ini yuboring." });
        return json({ ok: true });
      }

      await telegram(env, "sendMessage", {
        chat_id: chatId,
        text: "Archangizni bezatish uchun saytga o‘ting. 🎄",
        reply_markup: mainKeyboard()
      });
      return json({ ok: true });
    } catch (error) {
      return json({ error: "Telegram processing failed", detail: error.message }, 502);
    }
  }
};