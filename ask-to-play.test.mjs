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
