import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const profile = await mkdtemp(join(tmpdir(), 'osaka-references-'));
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const child = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
const pause = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));
let socket;
try {
  const address = await new Promise((resolve, reject) => {
    let output = '';
    const timeout = setTimeout(() => reject(new Error('Chrome startup timed out')), 10000);
    child.on('error', reject);
    child.stderr.on('data', (data) => {
      output += data;
      const match = output.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) { clearTimeout(timeout); resolve(match[1]); }
    });
  });
  socket = new WebSocket(address);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let nextId = 0;
  const pending = new Map();
  const exceptions = [];
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.text);
    const job = pending.get(message.id);
    if (job) { pending.delete(message.id); message.error ? job.reject(message.error) : job.resolve(message.result); }
  };
  const command = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++nextId;
    const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`${method} timed out`)); }, 15000);
    pending.set(id, { resolve: (value) => { clearTimeout(timeout); resolve(value); }, reject: (error) => { clearTimeout(timeout); reject(error); } });
    socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
  const target = await command('Target.createTarget', { url: 'http://localhost:5173/tests/references-preview.html' });
  const { sessionId } = await command('Target.attachToTarget', { targetId: target.targetId, flatten: true });
  await command('Runtime.enable', {}, sessionId);
  const evaluate = async (expression) => {
    const response = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId);
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || 'Browser evaluation failed');
    return response.result.value;
  };
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await evaluate('document.querySelectorAll(".ref-card").length === 40')) break;
    await pause();
  }
  assert.equal(await evaluate('document.querySelectorAll(".ref-card").length'), 40);
  assert.equal(await evaluate('document.title.includes("參考")'), true);
  for (const width of [320, 390, 768, 1440]) {
    await command('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width < 900 }, sessionId);
    await pause(200);
    const metrics = await evaluate('({width: innerWidth, scroll: document.documentElement.scrollWidth, cards: document.querySelectorAll(".ref-card").length})');
    assert.ok(metrics.scroll <= metrics.width, `Overflow at ${width}: ${metrics.scroll}`);
    console.log('Layout', metrics);
    if (width === 390 || width === 1440) {
      await evaluate('window.scrollTo(0, 0)');
      const shot = await command('Page.captureScreenshot', { format: 'png' }, sessionId);
      await writeFile(join(tmpdir(), `osaka-references-${width}.png`), Buffer.from(shot.data, 'base64'));
    }
    if (width === 390) {
      await evaluate('document.querySelector(".tabbar__more").click()'); await pause();
      assert.equal(await evaluate(`!!document.querySelector('.more-item[href="#/references"]')`), true);
      await evaluate('document.querySelector(".more-panel__close").click()');
    }
  }
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('.tabbar__item[href="#/references"]')).display !== 'none'`), true);
  for (let index = 1; index <= 4; index++) {
    await evaluate(`document.querySelectorAll('.ref-categories button')[${index}].click()`); await pause();
    assert.equal(await evaluate('document.querySelectorAll(".ref-card").length'), 10);
  }
  const setInput = async (selector, value) => {
    await evaluate(`(() => { const field = document.querySelector(${JSON.stringify(selector)}); const setter = Object.getOwnPropertyDescriptor(field instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype, 'value').set; setter.call(field, ${JSON.stringify(value)}); field.dispatchEvent(new Event(field instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true })); })()`);
    await pause();
  };
  await setInput('.ref-search input', 'Mel');
  assert.equal(await evaluate('document.querySelectorAll(".ref-card").length'), 1);
  await evaluate('document.querySelector(".ref-save").click(); document.querySelector(".ref-save").click()'); await pause();
  assert.equal(await evaluate('window.referencePreview.store.getState().ideas.filter(idea => idea.referenceId === "mel").length'), 1);
  await evaluate('document.querySelector(".ref-saved-filter").click()'); await pause();
  assert.equal(await evaluate('document.querySelectorAll(".ref-card").length'), 1);
  await evaluate('document.querySelector(".ref-card__footer button").click()'); await pause();
  assert.equal(await evaluate('document.querySelector("input[name=title]").value'), 'Mel Coffee Roasters');
  assert.equal(await evaluate('document.querySelector("input[name=place]").value'), 'Mel Coffee Roasters 新町');
  await evaluate('document.querySelector(".item-workspace").requestSubmit()'); await pause();
  assert.equal(await evaluate('window.referencePreview.store.getState().items.filter(item => item.referenceId === "mel").length'), 1);
  assert.equal(await evaluate('document.querySelector(".ref-card__footer button").disabled'), true);
  await setInput('.ref-search input', 'no-such-place');
  assert.equal(await evaluate('!!document.querySelector(".ref-empty")'), true);
  await evaluate('document.querySelector(".ref-empty button").click()'); await pause();
  assert.equal(await evaluate('document.querySelectorAll(".ref-card").length'), 40);
  await evaluate('document.querySelectorAll(".ref-days button")[2].click()'); await pause();
  assert.equal(await evaluate('document.querySelectorAll(".ref-card").length'), 0);
  assert.equal(await evaluate('document.querySelector(".ref-route__warning").textContent.includes("環球影城")'), true);
  await evaluate('document.querySelector(".ref-empty button").click()'); await pause();
  await setInput('.ref-area select', 'nakanoshima');
  assert.ok(await evaluate('[...document.querySelectorAll(".ref-tags > span:first-child")].every(span => span.textContent.includes("中之島"))'));
  await evaluate('document.querySelectorAll(".ref-view button")[1].click()'); await pause();
  assert.equal(await evaluate('document.querySelectorAll(".ref-ticket").length'), 6);
  await setInput('.ref-fare input', '960');
  assert.ok((await evaluate('document.querySelector(".ref-fare__result").textContent')).includes('省 ¥140'));
  await setInput('.ref-fare input', '400');
  assert.ok((await evaluate('document.querySelector(".ref-fare__result").textContent')).includes('少 ¥420'));
  await setInput('.ref-fare select', 'holiday');
  assert.ok((await evaluate('document.querySelector(".ref-fare__result").textContent')).includes('少 ¥220'));
  for (const width of [320, 390, 1440]) {
    await command('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width < 900 }, sessionId); await pause();
    assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'), `Ticket overflow at ${width}`);
  }
  assert.deepEqual(exceptions, []);
  console.log('PASS: responsive layouts, navigation entry, four categories, search, area/date filters, duplicate-safe collection, itinerary save, six tickets and fare comparison.');
} finally { socket?.close(); child.kill(); }
