import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const start = html.indexOf('<script>');
const end = html.lastIndexOf('</script>');
const script = start >= 0 && end > start ? html.slice(start + 8, end) : '';

test('Market AI inline script has valid JavaScript syntax', () => {
  assert.ok(script.length > 0);
  new vm.Script(script);
});

test('Market AI uses the expected Worker action and keeps its fallback', () => {
  assert.ok(html.includes("action:'market'"));
  assert.ok(html.includes('soft-glade-3782odiy-ai-tutor.bekiuz67.workers.dev'));
  assert.ok(html.includes('result=blocks.join'));
  assert.ok(html.includes('lokal faktlarga asoslangan generator'));
});

test('Market AI UI describes the actual integration', () => {
  assert.ok(html.includes('AI e’lon Cloudflare Worker orqali yaratiladi'));
  assert.ok(!html.includes('Tashqi AI, rasm tahlili va marketplace akkauntlari ulanmagan'));
});
