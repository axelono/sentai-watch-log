// A season's own key animation is waited for and asked for again, never swapped for the default one (keys/key-turn-kit.js).
// Run: node --test. Retry tests start with the shared models already loaded.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import vm from 'node:vm';

// The kit in a page where every pause is over at once, and answer(address, nth) decides how each file's request ends.
async function kit(answer, modelsReady = true) {
  const asked = [], page = vm.createContext({ console, URL, setTimeout: f => setTimeout(f, 0),
    document: { currentScript: { src: 'https://x.test/keys/key-turn-kit.js' }, createElement: () => ({ remove() {} }),
      head: { appendChild(script) { asked.push(script.src); answer(script, asked.length, page); } } } });
  page.window = page; vm.runInContext(await readFile(new URL('../keys/key-turn-kit.js', import.meta.url), 'utf8'), page);
  if (modelsReady) page.SentaiKeyTurnKit.canvas.model = {};
  return { ...page.SentaiKeyTurnKit, asked };
}
const arrive = (script, page) => { page.SentaiKeyTurnKit.themes.maskman = { own: true }; script.onload(); };

test('a season file that takes long is waited for', async () => {
  const { load } = await kit((script, n, page) => setTimeout(arrive, 300, script, page));
  assert.ok((await load('maskman'))?.own);
});
test('a season file that fails is asked for again, at an address of its own', async () => {
  const { load, asked } = await kit((script, n, page) => n < 3 ? script.onerror() : arrive(script, page));
  assert.ok((await load('maskman'))?.own); assert.equal(new Set(asked).size, 3);
});
test('one that cannot be fetched gives nothing, and the next ask starts over', async () => {
  let down = true;
  const { load, asked, ownFile } = await kit((script, n, page) => down ? script.onerror() : arrive(script, page));
  assert.equal(await load('maskman'), undefined); assert.equal(asked.length, 5); assert.ok(ownFile('maskman'));
  down = false; assert.ok((await load('maskman'))?.own);
});

test('a cold Maskman load requests the models before the season', async () => {
  const { load, asked } = await kit((script, n, page) => {
    if (n === 1) {
      page.SentaiKeyTurnKit.canvas.model = {};
      script.onload();
    } else arrive(script, page);
  }, false);
  assert.ok((await load('maskman'))?.own);
  assert.deepEqual(asked, ['https://x.test/keys/key-models.js', 'https://x.test/keys/seasons/maskman.js']);
});
