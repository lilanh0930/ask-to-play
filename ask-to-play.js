/*!
 * Ask to Play: one line of code that helps musicians ask each other to play.
 * Made by Rhapsodate, https://rhapsodate.com · MIT License · https://github.com/lilanh0930/ask-to-play
 *
 *   <script async src="/ask-to-play.js" data-message="#message"></script>
 *
 * data-message says where your message box is. Members choose "Ask to play", which puts five questions in place of the
 * box, or "Write a message", which is your own box as it was. On Send, the answers are checked and written into that
 * same box, and your own form sends the message as it always does. An ordinary message goes out just as it was typed.
 * It all happens on the member's screen: nothing is sent anywhere else. If this file doesn't load, your usual box stays.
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
    const holder = box.closest('label') ?? box.parentElement; // never inside a label, which would take clicks meant for ours
    const alone = holder !== form && holder.querySelectorAll('input:not([type=hidden]), select, textarea, button').length === 1;
    const row = alone ? holder : null;
    const make = (tag, props) => Object.assign(document.createElement(tag), props);
    const all = make('div', {});
    const choice = make('div', {});
    choice.setAttribute('role', 'radiogroup');
    choice.setAttribute('aria-label', 'What would you like to send?');
    choice.style.cssText = 'display:flex;flex-wrap:wrap;gap:0 1.5em;margin:0 0 .75em';
    const pale = (getComputedStyle(form).color.match(/\d+/g) ?? []).slice(0, 3).reduce((sum, n) => sum + +n, 0) > 382; // light text, so a dark page
    const option = (value, words) => {
      const radio = make('input', { type: 'radio', name: 'ask-to-play', value });
      radio.setAttribute('form', 'ask-to-play-none'); // belongs to no form, so the site's form doesn't send it
      radio.style.cssText = 'appearance:auto;position:static;opacity:1;flex:none;width:1.15em;height:1.15em;min-height:0;margin:0;accent-color:currentColor';
      if (pale) radio.style.colorScheme = 'dark';
      const tag = make('label', {});
      tag.style.cssText = 'display:inline-flex;align-items:center;gap:.5em;width:auto;min-height:44px;margin:0;cursor:pointer';
      tag.append(radio, words);
      choice.append(tag);
      return radio;
    };
    const asking = option('ask', 'Ask to play');
    const writing = option('write', 'Write a message');

    const fields = {};
    const questions = make('div', {});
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
      questions.append(div);
    }
    const about = make('small', { textContent: 'Your answers are sent as one message.' });
    const problem = make('p', { hidden: true });
    problem.setAttribute('role', 'alert');
    problem.style.cssText = 'color:#b3261e;font-weight:600';
    questions.append(about, problem);
    all.append(choice, questions);

    const usual = row ? [row] : [label, box].filter(Boolean);
    usual[0].before(all);
    const tell = () => { for (const type of ['input', 'change']) box.dispatchEvent(new Event(type, { bubbles: true })); };
    let before = null; // how the site had its box, while the questions stand in for it
    let sent = null; // the message we last wrote into the box, and what the member had typed there
    const show = () => {
      if (asking.checked && !before) {
        before = { required: box.required, readOnly: box.readOnly, display: usual.map((el) => [el.style.getPropertyValue('display'), el.style.getPropertyPriority('display')]) };
        for (const el of usual) el.style.setProperty('display', 'none', 'important');
        // A hidden box that must be filled in, or is too short, would stop the form without saying why.
        box.required = false;
        box.readOnly = true;
      } else if (writing.checked && before) {
        usual.forEach((el, i) => el.style.setProperty('display', ...before.display[i]));
        box.required = before.required;
        box.readOnly = before.readOnly;
        before = null;
        if (sent && box.value === sent.message) { box.value = sent.typed; tell(); }
        sent = null;
      }
      questions.style.display = asking.checked ? '' : 'none';
    };
    // Text that's already in the box stays in view.
    (box.value.trim() ? writing : asking).checked = true;
    show();
    choice.addEventListener('change', show);

    questions.addEventListener('input', (e) => { problem.hidden = true; e.target.removeAttribute('aria-invalid'); });
    // Before the site's own code hears about it.
    window.addEventListener('submit', (e) => {
      if (e.target !== form || !all.isConnected || !asking.checked) return;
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
      const typed = sent && box.value === sent.message ? sent.typed : box.value;
      box.value = write(r.ask);
      sent = { message: box.value, typed };
      tell();
    }, true);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
