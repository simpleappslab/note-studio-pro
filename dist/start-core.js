/* Works out what pasted text is and what the app can do with it. Pure functions, no network or storage. */
(function (root) {
  'use strict';
  const node = typeof module === 'object' && module.exports;
  const engine = (name, file) => node ? require(file) : root[name];
  const LIMIT = 200000;
  const count = (n, one, many) => n.toLocaleString('en') + ' ' + (n === 1 ? one : many);

  /* A table needs two or more lines that all split into the same number of cells. */
  function looksTabular(text) {
    const lines = text.split(/\r?\n/).filter(line => line.trim()).slice(0, 12);
    if (lines.length < 2) return false;
    return ['\t', ','].some(separator => {
      const cells = lines.map(line => line.replace(/"(?:[^"]|"")*"/g, '').split(separator).length);
      return cells[0] > 1 && cells.every(n => n === cells[0]);
    });
  }
  function facts(text) {
    const lines = text.split(/\r?\n/), filled = lines.filter(line => line.trim());
    return {
      lines: lines.length,
      words: (text.match(/\S+/g) || []).length,
      characters: text.length,
      duplicates: filled.length - new Set(filled).size,
      trailing: lines.filter(line => /[ \t]+$/.test(line)).length
    };
  }
  function maskView(text) {
    const result = engine('NoteMask', './pi-mask.js').scan(text);
    if (!result.total) return null;
    return {id: 'mask', label: 'Masked', title: count(result.total, 'private detail masked', 'private details masked'), text: result.text, name: 'masked.txt'};
  }
  function analyse(text) {
    if (!text.trim()) return {kind: 'empty', views: []};
    if (text.length > LIMIT) return {kind: 'large', views: []};
    const language = engine('NotepadLanguage', './language-detection.js').detect(text);
    const views = [];
    const add = view => { if (view) views.push(view); };
    const masked = (source = text) => { try { return maskView(source); } catch { return null; } };

    if (/^\s*[{[]/.test(text)) {
      try {
        const {formatted, count: values} = engine('NotepadJSONPreview', './json-preview-core.js').parse(text);
        add({id: 'json', label: 'Formatted', title: 'Valid JSON, ' + count(values, 'value', 'values'), text: formatted, name: 'formatted.json'});
        add(masked(formatted));
        return {kind: 'json', language: 'json', views};
      } catch (error) {
        // Unfinished JSON counts too, but not log lines such as "[2026-12-21] ...".
        if (language === 'json' || /^\s*(?:\{\s*"|\[\s*["{[])/.test(text)) {
          add({id: 'json-error', label: 'Problem', title: 'This JSON has a mistake', message: error.message});
          add(masked());
          return {kind: 'json-error', language, views};
        }
      }
    }
    if (language === 'text' && looksTabular(text)) {
      try {
        const table = engine('NotepadTranspose', './transpose-core.js').transpose(text);
        add({id: 'table', label: 'Rows and columns swapped', title: count(table.rows, 'row', 'rows') + ' and ' + count(table.columns, 'column', 'columns') + ', swapped', text: table.text, name: 'transposed.' + table.format, preview: table.preview, cut: table.columns > 20 || table.rows > 12});
        add(masked());
        return {kind: 'table', language, views};
      } catch { views.length = 0; }
    }
    const about = {id: 'facts', label: 'About this text', title: count(facts(text).lines, 'line', 'lines') + ' ready to edit', facts: facts(text)};
    const mask = masked();
    if (['text', 'properties', 'yaml'].includes(language)) { add(mask); add(about); }
    else { add(about); add(mask); }
    return {kind: mask && views[0] === mask ? 'mask' : 'text', language, views};
  }
  const api = {analyse, looksTabular, facts, LIMIT};
  if (node) module.exports = api; else root.NoteStart = api;
})(typeof self === 'object' ? self : globalThis);
