/* Start page: a live try-out built on the editor's own tools. Text typed here is never stored or sent. */
(function () {
  'use strict';
  const SAMPLES = {
    log: '2026-12-21 09:14:02 ERROR checkout failed\nname=Priya Nair email=priya.nair@example.com\nphone=202-555-0134 customer_id=CUS-88214\nauthorization: Bearer demo.8fK2mQ9xLw.token\nretry 3 of 3, gateway timeout after 30000 ms',
    json: '{"order":10482,"status":"paid","customer":{"name":"Priya Nair","email":"priya.nair@example.com"},"items":[{"sku":"LAMP-01","quantity":1,"price":38.50},{"sku":"NOTE-A5","quantity":3,"price":6.25}],"total":57.25}',
    table: 'Region,Q1,Q2,Q3\nNorth,1840,2015,2230\nSouth,1322,1410,1385\nWest,960,1204,1511',
    broken: '{\n  "order": 10482,\n  "status": "paid",\n  "items": ["LAMP-01", "NOTE-A5",],\n  "total": 57.25\n}',
    own: ''
  };
  const NOTES = {
    mask: 'Ready to paste into ChatGPT, Claude or a support ticket. Read it through first, because masking can miss things.',
    json: 'Your numbers and field order stay exactly as they were.',
    'json-error': 'Fix it on the left and the result updates as you type.',
    table: 'Works with CSV and with cells copied from Excel or Google Sheets.',
    facts: 'Open it in the editor to sort, clean up, search and highlight it.'
  };
  const PENDING = 'note-studio-start';

  window.createNoteStart = function ({openDocument, dispatch, copyText, notify, languageLabel, onOpen, onClose}) {
    const $ = id => document.getElementById(id);
    const root = document.documentElement, page = $('start'), app = $('app');
    if (!page) return null;
    const input = $('st-input'), output = $('st-output');
    let current = null, view = 0, timer = null, opener = null;
    const remember = value => { try { if (value) localStorage.setItem(PENDING, 'pending'); else localStorage.removeItem(PENDING); } catch {} };
    const isOpen = () => root.hasAttribute('data-start');
    const span = (text, cls) => { const el = document.createElement('span'); if (cls) el.className = cls; el.textContent = text; return el; };

    /* Splits text on a pattern and wraps the matches, always through textContent. */
    function paint(target, text, pattern, wrap) {
      let from = 0;
      for (const match of text.matchAll(pattern)) {
        target.append(text.slice(from, match.index), wrap(match));
        from = match.index + match[0].length;
      }
      target.append(text.slice(from));
    }
    function draw(animate) {
      const shown = current.views[view];
      output.replaceChildren(); $('st-views').replaceChildren(); $('st-bench-actions').replaceChildren();
      if (!shown) {
        const large = current.kind === 'large';
        $('st-result-title').textContent = large ? 'That’s a long one' : 'Waiting for your text';
        output.append(span(large ? 'Open it in the editor, which handles documents up to 5 MB.' : 'Paste something on the left. You’ll see what the editor can do with it right here.', 'st-empty'));
        $('st-note').textContent = 'What you paste stays in this tab.';
        if (large) button('Open in the editor', true, () => openText(input.value));
        return;
      }
      $('st-result-title').textContent = shown.title;
      if (current.views.length > 1) current.views.forEach((item, i) => {
        const tab = document.createElement('button'); tab.type = 'button'; tab.textContent = item.label;
        tab.setAttribute('aria-pressed', String(i === view));
        tab.addEventListener('click', () => { view = i; draw(true); $('st-views').children[i].focus(); });
        $('st-views').append(tab);
      });
      if (shown.preview) {
        const table = document.createElement('table'), body = document.createElement('tbody');
        shown.preview.forEach((cells, r) => {
          const row = document.createElement('tr');
          cells.forEach((value, c) => { const cell = document.createElement(r && c ? 'td' : 'th'); if (!(r && c)) cell.scope = r ? 'row' : 'col'; cell.textContent = value; row.append(cell); });
          body.append(row);
        });
        table.append(body); output.append(table);
        if (shown.cut) output.append(span('Showing the first part. Copy includes everything.', 'st-empty'));
      } else if (shown.facts) {
        const list = document.createElement('dl'), f = shown.facts;
        const rows = [['Language', languageLabel(current.language)], ['Words', f.words], ['Characters', f.characters], ['Repeated lines', f.duplicates], ['Lines with trailing spaces', f.trailing]];
        for (const [name, value] of rows) { const row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = name; dd.textContent = typeof value === 'number' ? value.toLocaleString('en') : value; row.append(dt, dd); list.append(row); }
        output.append(list);
      } else if (shown.message) {
        output.append(span(shown.message, 'st-problem'));
      } else {
        const pre = document.createElement('pre');
        if (shown.id === 'mask') {
          let n = 0;
          paint(pre, shown.text, /\[(?:EMAIL|PHONE|PERSON|ADDRESS|ID|SECRET)_\d+\]/g, match => { const el = document.createElement('mark'); el.textContent = match[0]; if (animate && n < 12) { el.className = 'st-reveal'; el.style.setProperty('--i', n++); } return el; });
        } else {
          paint(pre, shown.text, /("(?:[^"\\]|\\.)*")(\s*:)?|\b(?:true|false|null)\b|-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g, match => {
            if (!match[1]) return span(match[0], 'st-atom');
            const group = document.createDocumentFragment(); group.append(span(match[1], match[2] ? 'st-key' : 'st-string'), match[2] || ''); return group;
          });
        }
        output.append(pre);
      }
      output.scrollTop = 0;
      $('st-note').textContent = NOTES[shown.id] || '';
      if (shown.text) {
        button('Copy result', true, async event => {
          const target = event.currentTarget;
          try { await copyText(shown.text); target.textContent = 'Copied'; setTimeout(() => { target.textContent = 'Copy result'; }, 1600); }
          catch { notify('Your browser blocked copying. Select the result and copy it.', true); }
        });
        button('Open result in the editor', false, () => openText(shown.text, shown.name));
      } else button('Open in the editor', true, () => openText(input.value));
    }
    function button(label, main, run) {
      const el = document.createElement('button'); el.type = 'button'; el.textContent = label;
      el.className = 'st-button ' + (main ? 'st-button-main' : 'st-button-line'); el.addEventListener('click', run);
      $('st-bench-actions').append(el);
    }
    function openText(text, name) { if (openDocument(text, name)) close(); }
    function update(animate = false) { clearTimeout(timer); current = NoteStart.analyse(input.value); view = 0; draw(animate); }
    function choose(name, focus) {
      input.value = SAMPLES[name]; input.scrollTop = 0;
      page.querySelectorAll('[data-sample]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sample === (name === 'broken' ? 'own' : name))));
      update(true); if (focus) input.focus();
    }
    function open() {
      opener = document.activeElement;
      root.setAttribute('data-start', ''); app.inert = true;
      onOpen?.(); page.scrollTop = 0; page.focus({preventScroll: true});
    }
    function close() {
      if (!isOpen()) return;
      root.removeAttribute('data-start'); app.inert = false; remember(false);
      if (['#start', '#editor'].includes(location.hash)) history.replaceState(null, '', location.pathname + location.search);
      onClose?.(); opener = null;
    }

    input.addEventListener('input', () => {
      page.querySelectorAll('[data-sample]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sample === 'own')));
      clearTimeout(timer); timer = setTimeout(update, 160);
    });
    page.addEventListener('click', event => {
      const target = event.target.closest('a,button'); if (!target) return;
      if (target.dataset.sample) choose(target.dataset.sample, target.dataset.sample === 'own');
      else if (target.dataset.startTry) {
        choose(target.dataset.startTry);
        page.querySelector('.st-bench').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
        input.focus({preventScroll: true});
      }
      else if ('startOpen' in target.dataset) close();
      else if ('startInstall' in target.dataset) dispatch('install-app');
      else if (target.dataset.startRun) dispatch(target.dataset.startRun);
      else if (target.getAttribute('href')?.startsWith('#')) {
        event.preventDefault();
        const section = document.querySelector(target.getAttribute('href'));
        section.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
        section.tabIndex = -1; section.focus({preventScroll: true});
      }
    });
    if (matchMedia('(display-mode: standalone)').matches) $('st-way-install').hidden = true;
    addEventListener('appinstalled', () => { $('st-way-install').hidden = true; });
    choose('log');
    if (isOpen()) { app.inert = true; if (location.hash !== '#start') remember(true); onOpen?.(); }
    return {open, close, isOpen};
  };
})();
