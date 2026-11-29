import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const scripts = [...html.matchAll(/<script(?:\\s[^>]*)?>([\\s\\S]*?)<\\/script>/g)].map(match => match[1]);

test('Market AI inline scripts have valid JavaScript syntax', () => {
  assert.ok(scripts.length > 0);
  for (const script of scripts) new vm.Script(script);
});

test('Market AI calls the expected Worker action and keeps a facts-only fallback', () => {
  assert.match(html, /action:'market'/);
  assert.match(html, /soft-glade-3782odiy-ai-tutor\\.bekiuz67\\.workers\\.dev/);
  assert.match(html, /catch\\(error\\)\\{result=blocks\\.join/);
  assert.match(html, /lokal faktlarga asoslangan generator/);
});

test('Market AI UI describes the real integration and current limits', () => {
  assert.match(html, /AI e’lon Cloudflare Worker orqali yaratiladi/);
  assert.match(html, /Rasm tahlili va marketplace akkauntlariga bevosita joylash hali mavjud emas/);
  assert.doesNotMatch(html, /Tashqi AI, rasm tahlili va marketplace akkauntlari ulanmagan/);
});
