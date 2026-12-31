import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createContext, runInContext } from 'node:vm';

const ctx = createContext({});
runInContext(readFileSync(new URL('./ask-to-play.js', import.meta.url), 'utf8'), ctx);
const { check, write, playing } = ctx.askToPlay;
const TYPED = { plays: 'Cello, advanced', piece: 'Brahms', when: 'A Sunday in January', link: 'youtu.be/a', note: 'We have a\r\n\r\n\r\nviolinist.' };

test('names the first thing to fix', () => {
  for (const key of ['plays', 'piece', 'when', 'link']) assert.equal(check({ ...TYPED, [key]: ' ' }).key, key);
  assert.equal(check({ ...TYPED, note: 'x'.repeat(301) }).key, 'note');
});

test('writes the message', () => {
  const m = write(check(TYPED).ask);
  for (const t of ['I play: Cello, advanced', 'Piece: Brahms', 'When and where: A Sunday in January', 'Watch me play: https://youtu.be/a', 'We have a\n\nviolinist.', 'Sent with Rhapsodate.']) assert.ok(m.includes(t), t);
});

test('links only to playing, on the sites it knows', () => {
  for (const l of ['http://youtube.com/watch?v=1', 'https://m.youtube.com/watch?v=1', 'instagram.com/zoe', 'https://www.bilibili.com/video/BV1', 'xhslink.com/a']) assert.ok(playing(l).startsWith('https://'), l);
  for (const l of ['', 'youtube.com', 'https://daniel.example/listen', 'https://notyoutube.com/a', 'https://youtube.com@evil.example/a', 'https://evil.example/youtube.com/a', 'https://youtube.com/redirect?q=x',
    'https://l.facebook.com/l.php?u=x', 'javascript://youtube.com/%0aalert(1)', 'https://youtube.com/a\u202eb', 'https://youtube.com/a b']) assert.equal(playing(l), '', l);
});

/** Just enough of a page to run the script on: a form with a name, a label and a message box that must be filled in. */
class El {
  style = { all: {}, getPropertyValue(p) { return this.all[p] ?? ''; }, getPropertyPriority: () => '', setProperty(p, v) { this.all[p] = v; } };
  dataset = {}; attrs = {}; children = []; heard = {}; className = ''; value = ''; isConnected = true;
  constructor(tag, props) { Object.assign(this, { tag }, props); }
  append(...els) { this.children.push(...els); }
  before(el) { this.placed = el; }
  setAttribute(k, v) { this.attrs[k] = v; }
  removeAttribute(k) { delete this.attrs[k]; }
  addEventListener(type, f) { this.heard[type] = f; }
  dispatchEvent() {}
  focus() {}
  closest() { return null; }
  scrollIntoView() {}
  find(ok) { return ok(this) ? this : this.children.reduce((hit, c) => hit ?? c.find?.(ok), undefined); }
}
const page = (value = '') => {
  const form = new El('form');
  const label = new El('label');
  const box = new El('textarea', { form, labels: [label], parentElement: form, required: true, readOnly: false, value });
  form.elements = [new El('input', { type: 'text' }), box];
  const window = new El('window');
  runInContext(readFileSync(new URL('./ask-to-play.js', import.meta.url), 'utf8'), createContext({ window, Event: class {}, getComputedStyle: () => ({ color: 'rgb(0, 0, 0)' }),
    document: { currentScript: { dataset: { message: '#message' } }, querySelector: () => box, createElement: (tag) => new El(tag) } }));
  const ours = label.placed;
  const radios = ['ask', 'write'].map((v) => ours.find((el) => el.type === 'radio' && el.value === v));
  return {
    box, radios,
    choose: (v) => { for (const r of radios) r.checked = r.value === v; ours.find((el) => el.attrs.role === 'radiogroup').heard.change(); },
    answer: (typed) => { for (const [k, v] of Object.entries(typed)) ours.find((el) => el.id === `ask-to-play-${k}`).value = v; },
    hidden: () => box.style.all.display === 'none',
    /** What the site's form would send, or null when we stopped it. */
    send: () => { let stopped = false; window.heard.submit({ target: form, preventDefault() { stopped = true; }, stopImmediatePropagation() {} }); return stopped ? null : box.value; },
  };
};

test('starts with the questions, and an ordinary message goes out as typed', () => {
  const p = page();
  assert.ok(p.radios[0].checked && p.hidden() && !p.box.required);
  assert.equal(p.send(), null);
  p.choose('write');
  assert.ok(!p.hidden() && p.box.required && !p.box.readOnly);
  p.box.value = '  Hello!\n\n\nSee you at the workshop.';
  assert.equal(p.send(), '  Hello!\n\n\nSee you at the workshop.');
});

test('keeps what was typed when members change their mind', () => {
  const p = page();
  p.choose('write');
  p.box.value = 'Hello!';
  p.choose('ask');
  p.answer(TYPED);
  assert.match(p.send(), /^Would you like to play with me\?/);
  assert.match(p.send(), /Piece: Brahms/); // sent again, after the site's form found a problem of its own
  p.choose('write');
  assert.equal(p.send(), 'Hello!');
  p.choose('ask');
  assert.match(p.send(), /Piece: Brahms/);
});

test('leaves text that is already in the box in view', () => {
  const p = page('Hello, I found you in the directory.');
  assert.ok(p.radios[1].checked && !p.hidden());
  assert.equal(p.send(), 'Hello, I found you in the directory.');
});

test('adds nothing of its own to what the form sends', () => {
  for (const r of page().radios) assert.equal(r.attrs.form, 'ask-to-play-none');
});
