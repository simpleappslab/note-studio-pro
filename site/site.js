/* Pages around the editor: theme, small conveniences and the two page tools. Nothing typed here is stored or sent. */
(() => {
  'use strict';
  if (typeof document === 'object') {
    let theme = null;
    try { theme = JSON.parse(localStorage.getItem('notepad-workspace-v1') || 'null')?.settings?.theme; } catch {}
    document.documentElement.dataset.theme = ['light', 'dark', 'contrast', 'paper', 'ocean'].includes(theme) ? theme
      : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  const LIMIT = 1024 * 1024;
  const el = (tag, text, cls) => { const node = document.createElement(tag); if (text != null) node.textContent = text; if (cls) node.className = cls; return node; };

  /* Finds the first place where text stops being JSON, and says why in plain words. */
  function jsonProblem(text) {
    let i = 0;
    const fail = (why, at = i) => { throw {why, at}; };
    const space = () => { while (i < text.length && ' \t\n\r'.includes(text[i])) i++; };
    const string = () => {
      const from = i++;
      for (; i < text.length; i++) {
        if (text[i] === '"') { i++; return; }
        if (text[i] < ' ') fail(text[i] === '\n' || text[i] === '\r' ? 'This text is missing its closing quote' : 'Tabs and control characters inside quotes must be escaped', text[i] === '\n' || text[i] === '\r' ? from : i);
        if (text[i] === '\\') {
          i++;
          if (text[i] === 'u') { if (!/^[0-9a-fA-F]{4}$/.test(text.slice(i + 1, i + 5))) fail('\\u needs four hexadecimal digits after it'); i += 4; }
          else if (!text[i] || !'"\\/bfnrt'.includes(text[i])) fail('This backslash combination isn’t allowed', i - 1);
        }
      }
      fail('This text is missing its closing quote', from);
    };
    const wrongStart = () => {
      if (i >= text.length) fail('The JSON ends too early. A bracket or a value is missing');
      if (text[i] === "'") fail('Use double quotes instead of single quotes');
      if (text[i] === '/' ) fail('Comments aren’t allowed in JSON');
      const word = /^[A-Za-z_$][\w$]*/.exec(text.slice(i, i + 60));
      if (word) fail(/^(True|False|None|undefined|NaN|Infinity)$/.test(word[0]) ? `“${word[0]}” isn’t JSON. Use true, false, null or a number` : `“${word[0]}” needs double quotes around it`);
      fail(`Unexpected “${text[i]}”`);
    };
    function value(depth) {
      if (depth > 2000) fail('This is nested too deeply to check here');
      space();
      const c = text[i];
      if (c === '"') string();
      else if (c === '{' || c === '[') {
        const close = c === '{' ? '}' : ']', opened = i; i++; space();
        if (text[i] === close) { i++; return; }
        for (;;) {
          space();
          if (c === '{') {
            if (text[i] !== '"') wrongStart();
            string(); space();
            if (text[i] !== ':') { if (i >= text.length) wrongStart(); fail('A colon is missing after the name'); }
            i++;
          }
          value(depth + 1); space();
          if (text[i] === close) { i++; return; }
          if (i >= text.length) fail(`This ${c} is never closed`, opened);
          if (text[i] !== ',') { if (text[i] === '/') wrongStart(); fail(']}'.includes(text[i]) ? `Expected ${close} here` : 'A comma is missing before this'); }
          const comma = i; i++; space();
          if (text[i] === close) fail('Remove this comma. Nothing comes after it', comma);
        }
      } else {
        const rest = text.slice(i, i + 400);
        const plain = /^(?:true|false|null)(?![\w$])/.exec(rest) || /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?(?![\w.])/.exec(rest);
        if (plain && plain[0].length < 400) i += plain[0].length;
        else if (/^[-+.\d]/.test(rest)) { if (!/^-?\d{300,}/.test(rest)) fail('This number isn’t written the way JSON needs'); while (/[\d.eE+-]/.test(text[i] || '')) i++; }
        else wrongStart();
      }
    }
    try { value(0); space(); if (i < text.length) { if (text[i] === '/') wrongStart(); fail('There is extra text after the JSON ends'); } return null; }
    catch (problem) {
      if (!problem.why) throw problem;
      const before = text.slice(0, problem.at).split(/\r\n|\r|\n/);
      return {why: problem.why, at: problem.at, line: before.length, column: before[before.length - 1].length + 1};
    }
  }
  const minify = text => text.replace(/("(?:\\.|[^"\\])*")|\s+/g, (_, quoted) => quoted || '');
  if (typeof module === 'object') { module.exports = {jsonProblem, minify}; return; }

  const results = {json: '', diff: ''};
  function setUpJson() {
    const input = document.getElementById('json-in'), out = document.getElementById('json-out'), status = document.getElementById('json-status');
    let layout = 'format', timer;
    const show = () => {
      const text = input.value; results.json = ''; out.replaceChildren();
      if (!text.trim()) { status.textContent = 'Waiting for your JSON'; return; }
      if (text.length > LIMIT) { status.textContent = 'Too long for this page'; out.append(el('span', 'Open it in the editor, which takes files up to 5 MB.', 'st-empty')); return; }
      const problem = jsonProblem(text);
      if (problem) {
        status.textContent = `Line ${problem.line}, column ${problem.column}`;
        out.append(el('span', problem.why + '.', 'st-problem'));
        const pre = el('pre'), from = Math.max(0, text.lastIndexOf('\n', Math.max(0, problem.at - 160)) + 1, problem.at - 400);
        pre.append(text.slice(from, problem.at), el('mark', text[problem.at]?.trim() || '⏎', 'sp-here'), text.slice(problem.at + 1, problem.at + 160));
        out.append(pre); return;
      }
      try {
        const {formatted} = NotepadJSONPreview.parse(text);
        results.json = layout === 'format' ? formatted : minify(formatted);
        status.textContent = 'Valid JSON'; out.append(el('pre', results.json)); out.scrollTop = 0;
      } catch (error) { status.textContent = 'This couldn’t be formatted'; out.append(el('span', error.message, 'st-problem')); }
    };
    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(show, 160); });
    document.querySelectorAll('[data-json]').forEach(button => button.addEventListener('click', () => {
      layout = button.dataset.json;
      document.querySelectorAll('[data-json]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
      show();
    }));
    document.querySelector('[data-json-sample]').addEventListener('click', () => {
      input.value = '{\n  "order": 10482,\n  "status": "paid",\n  "items": [\n    "LAMP-01",\n    "NOTE-A5",\n  ],\n  "total": 57.25\n}'; show(); input.focus();
    });
    show();
  }
  function setUpDiff() {
    const a = document.getElementById('diff-a'), b = document.getElementById('diff-b'), out = document.getElementById('diff-out');
    const status = document.getElementById('diff-status'), spaces = document.getElementById('diff-space');
    let timer;
    const show = () => {
      results.diff = ''; out.replaceChildren();
      if (!a.value && !b.value) { status.textContent = 'Waiting for your text'; return; }
      if (a.value.length + b.value.length > LIMIT) { status.textContent = 'Too long for this page'; out.append(el('span', 'Open both in the editor, which compares up to 100,000 lines a side.', 'st-empty')); return; }
      const {ops, added, removed} = NotepadDiff.compare(a.value, b.value, spaces.checked);
      if (!added && !removed) { status.textContent = 'No differences'; return; }
      status.textContent = `${added.toLocaleString('en')} added, ${removed.toLocaleString('en')} removed`;
      results.diff = NotepadDiff.patch(a.value, b.value);
      const split = text => text.replace(/\r\n?/g, '\n').split('\n'), left = split(a.value), right = split(b.value);
      const pre = el('pre'); let shown = 0;
      const add = (mark, text, cls) => { if (shown++ < 4000) pre.append(el('span', mark + ' ' + text, cls)); };
      ops.forEach((op, n) => {
        if (op.type === 'insert') for (let i = op.rightStart; i < op.rightEnd; i++) add('+', right[i], 'is-add');
        else if (op.type === 'delete') for (let i = op.leftStart; i < op.leftEnd; i++) add('−', left[i], 'is-del');
        else for (let i = op.leftStart; i < op.leftEnd; i++) {
          // Long unchanged stretches keep three lines of context at each end.
          if (op.leftEnd - op.leftStart > 9 && i >= op.leftStart + (n ? 3 : 0) && i < op.leftEnd - (n === ops.length - 1 ? 0 : 3)) {
            const end = op.leftEnd - (n === ops.length - 1 ? 0 : 3);
            add(' ', `⋯ ${(end - i).toLocaleString('en')} unchanged lines`); i = end - 1; continue;
          }
          add(' ', left[i]);
        }
      });
      out.append(pre);
      if (shown > 4000) out.append(el('span', 'Showing the first 4,000 lines. The patch has everything.', 'st-empty'));
    };
    for (const field of [a, b]) field.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(show, 200); });
    spaces.addEventListener('change', show);
    document.querySelector('[data-diff-clear]').addEventListener('click', () => { a.value = b.value = ''; show(); a.focus(); });
    show();
  }
  addEventListener('DOMContentLoaded', () => {
    const agent = navigator.userAgent, mac = /Macintosh/.test(agent), windows = /Windows/.test(agent);
    if (mac) document.querySelectorAll('kbd[data-key]').forEach(key => { key.textContent = key.textContent.replace(/Ctrl/g, '⌘').replace(/Alt/g, '⌥'); });
    if (mac || windows) document.querySelectorAll(`[data-os="${mac ? 'mac' : 'windows'}"]`).forEach(row => row.classList.add('is-yours'));
    document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
      const label = button.textContent, text = results[button.dataset.copy];
      let said = 'Nothing to copy yet';
      if (text) { try { await navigator.clipboard.writeText(text); said = 'Copied'; } catch { said = 'Select the text and copy it'; } }
      button.textContent = said; setTimeout(() => { button.textContent = label; }, 1600);
    }));
    if (document.getElementById('json-tool')) setUpJson();
    if (document.getElementById('diff-tool')) setUpDiff();
  });
})();
