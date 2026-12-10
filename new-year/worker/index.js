const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Telegram-Bot-Api-Secret-Token"
};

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

function welcome(name = "") {
  return [
    `Assalomu alaykum${name ? ", " + name : ""}! 🎄`,
    "",
    "BEKIUZ New Year Hub botiga xush kelibsiz.",
    "Buyurtma berish uchun xizmat nomi, kerakli dizayn/video tavsifi va bog‘lanish usulingizni bitta xabarda yuboring.",
    "",
    "Masalan:",
    "Xizmat: Instagram post dizayni",
    "Biznes: Namuna do‘koni",
    "Izoh: Yangi yil chegirmasi uchun post kerak.",
    "",
    "/help — yordam va xizmatlar"
  ].join("\n");
}

const helpText = [
  "🎁 BEKIUZ New Year Hub xizmatlari",
  "",
  "• Elektron tabriknoma — 20 000 so‘mdan",
  "• Animatsiyali tabrik — 40 000 so‘mdan",
  "• Biznes reklama paketi — 70 000 so‘mdan",
  "• Instagram post — 50 000 so‘mdan",
  "• Story dizayni — 30 000 so‘mdan",
  "• Qisqa promo video — 120 000 so‘mdan",
  "",
  "Buyurtma uchun xizmat nomi va talablaringizni bitta xabarda yuboring.",
  "Narx va muddat operator bilan tasdiqlanadi."
].join("\n");

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

    if (request.method === "GET" && url.pathname === "/health") {
      return json({ service: "BEKIUZ New Year Hub Bot", status: "ok", configured: Boolean(env.TELEGRAM_BOT_TOKEN), adminConfigured: Boolean(env.ADMIN_CHAT_ID) });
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
        await telegram(env, "sendMessage", { chat_id: chatId, text: welcome(firstName) });
        return json({ ok: true });
      }

      if (text === "/help") {
        await telegram(env, "sendMessage", { chat_id: chatId, text: helpText });
        return json({ ok: true });
      }

      if (text.startsWith("/")) {
        await telegram(env, "sendMessage", { chat_id: chatId, text: "Bu buyruq tanilmadi. /help buyrug‘ini yuboring." });
        return json({ ok: true });
      }

      if (text.length < 10 || text.length > 3000) {
        await telegram(env, "sendMessage", { chat_id: chatId, text: "Iltimos, buyurtma tafsilotlarini 10–3000 belgi oralig‘ida yuboring." });
        return json({ ok: true });
      }

      if (!env.ADMIN_CHAT_ID) {
        await telegram(env, "sendMessage", { chat_id: chatId, text: "Xabaringiz qabul qilindi. Operator manzili hali sozlanmagan; hozircha sayt orqali operator bilan bog‘lanish tartibi tayyorlanmoqda." });
        return json({ ok: true, forwarded: false });
      }

      const username = message.from?.username ? "@" + message.from.username : "username ko‘rsatilmagan";
      const customerName = [message.from?.first_name, message.from?.last_name].filter(Boolean).join(" ") || "Noma’lum";
      const adminText = [
        "🆕 YANGI BUYURTMA — BEKIUZ NEW YEAR HUB",
        "",
        "Mijoz: " + customerName,
        "Telegram: " + username,
        "Chat ID: " + chatId,
        "",
        "Buyurtma:",
        text
      ].join("\n");

      await telegram(env, "sendMessage", { chat_id: env.ADMIN_CHAT_ID, text: adminText });
      await telegram(env, "sendMessage", { chat_id: chatId, text: "✅ Buyurtma so‘rovingiz operatorga yuborildi. Narx va muddat tasdiqlanishini kuting." });
      return json({ ok: true, forwarded: true });
    } catch (error) {
      return json({ error: "Telegram processing failed", detail: error.message }, 502);
    }
  }
};
