// Background music: autoplay allowed, autoplay refused, the switch, and carrying on across pages. node tests/music.mjs [base]
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const base = process.argv[2] ?? 'http://127.0.0.1:4321';
const on = (p, v) => p.waitForFunction((x) => document.querySelector('[data-juke]').getAttribute('aria-pressed') === x, String(v), { timeout: 5000 });
const run = async (name, policy, fn) => {
  const b = await chromium.launch({ channel: 'chrome', args: [`--autoplay-policy=${policy}`] });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } }), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  try { await p.goto(base + '/faq'); await fn(p); assert.deepEqual(errs, []); console.log('ok  ', name); } catch (e) { console.log('FAIL', name, e.message.slice(0, 300)); process.exitCode = 1; }
  await b.close();
};
await Promise.all([
  run('starts by itself where allowed', 'no-user-gesture-required', (p) => on(p, true)),
  run('refused: waits, then starts on the first click', 'document-user-activation-required', async (p) => {
    await p.waitForTimeout(800); await on(p, false); await p.mouse.click(700, 500); await on(p, true); }),
  run('refused: first click on the button turns it on, not on and off', 'document-user-activation-required', async (p) => {
    await p.click('[data-juke]'); await p.waitForTimeout(500); await on(p, true); }),
  run('off stays off on the next page and after a click', 'no-user-gesture-required', async (p) => {
    await on(p, true); await p.click('[data-juke]'); await on(p, false); await p.goto(base + '/work'); await p.mouse.click(700, 500); await p.waitForTimeout(600); await on(p, false); }),
  run('carries on from the same place on the next page', 'no-user-gesture-required', async (p) => {
    await on(p, true); await p.waitForTimeout(2500); await p.goto(base + '/work'); await on(p, true);
    const t = +(await p.evaluate(() => sessionStorage.getItem('music-at'))); assert(t > 1, `kept ${t}`);
    await p.waitForTimeout(500); await p.goto(base + '/faq'); const u = +(await p.evaluate(() => sessionStorage.getItem('music-at'))); assert(u > t, `${u} after ${t}`); }),
]);
