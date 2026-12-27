/*!
 * Ask to Play: one line of code that helps musicians ask each other to play.
 * Made by Rhapsodate, https://rhapsodate.com · MIT License · https://github.com/lilanh0930/ask-to-play
 *
 *   <script async src="/ask-to-play.js" data-message="#message"></script>
 *
 * data-message says where your message box is. The empty box becomes five questions. On Send, the answers are checked
 * and written into that same box, and your own form sends the message as it always does. It all happens on the member's
 * screen: nothing is sent anywhere else. If this file doesn't load, your usual box stays.
 */
(() => {
  const SITES = 'YouTube, Instagram, TikTok, Facebook, Rednote or Bilibili';
  const HOST = /^https:\/\/([a-z0-9-]+\.)*(youtube\.com|youtu\.be|instagram\.com|tiktok\.com|facebook\.com|fb\.watch|rednote\.com|xiaohongshu\.com|xhslink\.com|bilibili\.com|b23\.tv)\/[^/?#]/i;
  const PASSES_ON = /^https:\/\/(l|lm)\.|^https:\/\/[^/]+\/(redirect|l\.php|attribution_link|link\/v2)([/?#]|$)/i;
  const REFUSED = /[\s\x00-\x1f\x7f-\xa0\u1680\u2000-\u200f\u2028-\u202f\u205f-\u206f\u3000\ufeff<>"'{}\\]/;
  const QUESTIONS = [
    { key: 'plays', label: 'What you play', max: 60, hint: 'Cello, advanced', missing: 'Add what you play.' },
    { key: 'piece', label: 'Piece', max: 120, hint: 'Brahms, or “Open to ideas”', missing: 'Name a piece, or write “Open to ideas”.' },
    { key: 'when', label: 'When and where', max: 120, hint: 'A Sunday in January, in Midtown', missing: 'Say roughly when and where.' },
    { key: 'link', label: 'Link to your playing', max: 300, hint: 'youtube.com/…', missing: `Add a link to your playing on ${SITES}.`,
      help: 'A video, or the account where you post your playing' },
    { key: 'note', label: 'Note (optional)', max: 300, hint: '' },
  ];

  const line = (s) => s.replace(/[\x00-\x1f\x7f<>]/g, ' ').replace(/\s+/g, ' ').trim();
  const text = (s) => s.replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  /** The tidied link, or '' when it isn't a video or an account on one of the sites. */
  const playing = (s) => {
    let u = s.trim();
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(u)) u = `https://${u}`;
    u = u.replace(/^http:\/\//i, 'https://');
    return u.length <= 300 && !REFUSED.test(u) && HOST.test(u) && !PASSES_ON.test(u) ? u : '';
  };

  /** What was typed, tidied: { ask } or the first { key, error }. */
  const check = (typed) => {
    const ask = {};
    for (const q of QUESTIONS) {
      const raw = String(typed[q.key] ?? '');
      ask[q.key] = q.key === 'link' ? playing(raw) : q.key === 'note' ? text(raw) : line(raw);
      if (!ask[q.key] && q.missing) return { key: q.key, error: q.missing };
      if (ask[q.key].length > q.max) return { key: q.key, error: `Keep this under ${q.max} characters.` };
    }
    return { ask };
  };

  const write = (a) => ['Would you like to play with me?', '', `I play: ${a.plays}`, `Piece: ${a.piece}`, `When and where: ${a.when}`,
    `Watch me play: ${a.link}`, ...(a.note ? ['', a.note] : []), '', '--',
    'Sent with Rhapsodate. Meeting someone new? Choose a public place, such as a practice room.'].join('\n');

  if (typeof document === 'undefined') { globalThis.askToPlay = { check, write, playing }; return; } // the tests

  const where = document.currentScript?.dataset.message || 'form textarea';

  const start = () => {
    const box = document.querySelector(where);
    const form = box?.form;
    if (!form || box.dataset.ask) return;
    box.dataset.ask = 'on';

    // Our questions borrow the look of the form they're in.
    const label = box.labels?.[0];
    const like = [...form.elements].find((el) => /^(text|email)$/.test(el.type));
    const alone = box.parentElement !== form && box.parentElement.querySelectorAll('input:not([type=hidden]), select, textarea, button').length === 1;
    const row = alone ? box.parentElement : null;
    const make = (tag, props) => Object.assign(document.createElement(tag), props);
    const fields = {};
    const all = make('div', {});
    for (const q of QUESTIONS) {
      const id = `ask-to-play-${q.key}`;
      const field = make(q.key === 'note' ? 'textarea' : 'input', { id, maxLength: q.max, placeholder: q.hint, className: (q.key === 'note' ? box : like ?? box).className });
      if (q.key === 'note') field.rows = 3;
      if (q.key === 'link') { field.inputMode = 'url'; field.autocapitalize = 'none'; field.spellcheck = false; }
      const div = make('div', { className: row?.className ?? '' });
      div.append(make('label', { htmlFor: id, textContent: q.label, className: label?.className ?? '' }), field);
      if (q.help) {
        div.append(make('small', { id: `${id}-help`, textContent: q.help }));
        field.setAttribute('aria-describedby', `${id}-help`);
      }
      // No name, so the site's form doesn't send it twice.
      fields[q.key] = field;
      all.append(div);
    }
    const about = make('small', { textContent: 'Your answers are sent as one message.' });
    const problem = make('p', { hidden: true });
    problem.setAttribute('role', 'alert');
    problem.style.cssText = 'color:#b3261e;font-weight:600';
    all.append(about, problem);

    const hide = row ? [row] : [label, box].filter(Boolean);
    hide[0].before(all);
    for (const el of hide) el.style.display = 'none';
    box.required = false; // a hidden box that must be filled in would stop the form without saying why

    all.addEventListener('input', (e) => { problem.hidden = true; e.target.removeAttribute('aria-invalid'); });
    // Before the site's own code hears about it.
    window.addEventListener('submit', (e) => {
      if (e.target !== form || !all.isConnected) return;
      const r = check(Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, f.value])));
      if (r.error) {
        e.preventDefault();
        e.stopImmediatePropagation();
        problem.textContent = r.error;
        problem.hidden = false;
        fields[r.key].setAttribute('aria-invalid', 'true');
        fields[r.key].focus({ preventScroll: true });
        problem.scrollIntoView({ block: 'nearest' });
        return;
      }
      box.value = write(r.ask);
      for (const type of ['input', 'change']) box.dispatchEvent(new Event(type, { bubbles: true }));
    }, true);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
