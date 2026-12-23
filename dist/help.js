/* Note Studio Pro — Help & About pages. Static text rendered locally; no network requests. */
'use strict';
function createNoteHelp({keyText = (text) => text, isMac = false, tools = () => [], onClose = () => {}} = {}) {
  const $ = (id) => document.getElementById(id);
  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // [PLACEHOLDER] markers are details only the app's maker can fill in. Replace them before publishing.
  const fill = (text) => `<mark class="help-placeholder">[${esc(text)}]</mark>`;
  const k = (text) => `<kbd>${esc(keyText(text))}</kbd>`;
  const link = (page, text) => `<a href="#help-${page}" data-help-page="${page}">${esc(text)}</a>`;
  const facts = (rows) => `<table class="help-facts"><tbody>${rows.map(([label, value]) => `<tr><th scope="row">${esc(label)}</th><td>${value}</td></tr>`).join('')}</tbody></table>`;
  const VERSION = '1.10.0';

  const extraShortcuts = [
    ['Save as', 'Ctrl ⇧ S'], ['Go to line', 'Ctrl G'], ['Find next / previous', 'F3 / ⇧ F3'], ['Select all', 'Ctrl A'],
    ['Duplicate line or selection', 'Ctrl D'], ['Delete line', 'Ctrl ⇧ K'], ['Toggle comment', 'Ctrl /'],
    ['UPPERCASE / lowercase', 'Ctrl ⇧ U / Ctrl U'], ['Word completion', 'Ctrl Space'], ['Bookmark line', 'Ctrl F2'],
    ['Next / previous bookmark', 'F2 / ⇧ F2'], ['Next / previous document', 'Ctrl Alt → / ←'],
    ['Zoom out / reset zoom', 'Alt − / Alt 0']
  ];

  function shortcutTable(caption, rows) {
    return `<h2>${esc(caption)}</h2><table class="help-keys"><thead><tr><th scope="col">Tool</th><th scope="col">Shortcut</th></tr></thead><tbody>${rows.map(([label, key]) => `<tr><td>${esc(label)}</td><td>${key.split(' / ').map((part) => k(part)).join(' / ')}</td></tr>`).join('')}</tbody></table>`;
  }

  const pages = [
    {id:'guides', title:'Help and guides', icon:'help', lead:'How to get around Note Studio Pro, from your first file to the tools you will use every day.', body:() => `
      <h2>Start a file</h2>
      <ul><li>Press ${k('Ctrl N')} for a new file, or ${k('Ctrl O')} to open one from your computer. You can also drop files onto the window.</li>
      <li>Each open file gets its own tab above the editor. A dot next to a name means it has changes that are not saved to your device yet. Double-click a tab to rename it.</li>
      <li>Note Studio Pro works with plain text files such as JSON, Markdown, code, scripts and notes. It picks the language from what you type, and you can choose one yourself in the status bar.</li></ul>
      <h2>Saving and working offline</h2>
      <p>Your drafts are kept in this browser as you type, so they are still there when you come back. Nothing is sent to a server.</p>
      <p>Press ${k('Ctrl S')} to save a file to your computer. Where your browser allows it, the app saves to the file you opened or asks where to save. Otherwise it downloads a copy.</p>
      <p>Once the app has loaded and shows “Available offline”, it keeps working without an internet connection. To open it like a desktop app, choose Install app for offline in the File group (${k('Alt ⇧ I')}).</p>
      <p>Browser storage is not a backup. Private browsing or clearing site data removes your drafts, so download your files or export a workspace backup (File menu) to keep copies.</p>
      <h2>Find any tool</h2>
      <ul><li>Open the Tools panel from the rail on the left or the Tools menu. Tools are grouped by what they work on: File, Edit, View, JSON, Privacy, and Help &amp; About.</li>
      <li>Type in Filter tools to narrow the list by name.</li>
      <li>Press ${k('Ctrl K')} to search every command from anywhere.</li>
      <li>Every tool has a shortcut. Press ${k('Alt /')} to see them all on the ${link('shortcuts', 'Keyboard shortcuts')} page.</li></ul>
      <h2>Work with JSON</h2>
      <p>When the open file is JSON, the JSON group opens first and is marked “This file”. Format tidies and checks the layout (${k('Alt J')}), Minify packs it onto one line (${k('Alt M')}), Stringify and Destringify turn text into a JSON string and back (${k('Alt Q')}, ${k('Alt ⇧ Q')}), Tree view lets you browse keys and values (${k('Alt Y')}), To schema builds a JSON Schema or OpenAPI outline (${k('Alt ⇧ J')}), and Transpose data swaps rows and columns in CSV, tab-separated or JSON data (${k('Alt X')}).</p>
      <h2>Clean up text</h2>
      <p>The Edit group sorts lines A to Z, removes duplicate lines, trims trailing spaces, turns word wrap on and off, and indents. Find (${k('Ctrl F')}) and Replace (${k('Ctrl H')}) are there too, along with Compare (${k('Ctrl Alt D')}), which shows the differences between two tabs, files or pasted texts.</p>
      <h2>Change the view</h2>
      <ul><li>Markdown preview (${k('Ctrl Alt M')}) shows formatted Markdown next to the source.</li>
      <li>Split editor (${k('Ctrl \\')}) shows two linked views of the same file. Document map (${k('Alt L')}) shows a small outline of the whole file.</li>
      <li>Focus mode (${k('Ctrl ⇧ F11')}) hides everything except your text. Press ${k('Esc')} to come back.</li>
      <li>Zoom in with ${k('Alt +')}, out with ${k('Alt −')}, and back to 100% with ${k('Alt 0')}.</li>
      <li>Choose from five themes, Light, Dark, High contrast, Paper and Ocean, in the Theme panel or with ${k('Alt ⇧ L')}, or let the app match your device’s light or dark setting.</li></ul>
      <h2>Bookmark lines</h2>
      <p>Click the narrow left gutter or press ${k('Ctrl F2')} to bookmark a line. ${k('F2')} jumps to the next bookmark, and the Bookmarks panel on the rail lists them all.</p>
      <h2>Mask personal info before using AI</h2>
      <p>Mask for AI (${k('Alt A')}) makes a masked copy of the selected text, or of the whole file if nothing is selected, so you can paste it into an AI tool. Your file itself is not changed.</p>
      <ul><li>It replaces emails, phone numbers, names, postal addresses, personal and customer IDs, and passwords, keys and tokens with labels. The same value always gets the same label.</li>
      <li>It understands JSON and log lines, so it also masks values by field name, such as “email”, “phone” or “apiKey”.</li>
      <li>A review window shows how many matches were masked. You can edit the masked copy there, then choose Copy reviewed text.</li>
      <li>In Masking settings you can turn each kind of data on or off, and add your own field names to always mask.</li>
      <li>It all runs in your browser and nothing is sent anywhere. Check the copy before you share it, since no automatic check catches everything.</li></ul>
      <h2>Open PDF Studio</h2>
      <p>Open in PDF Studio (${k('Alt P')}) opens PDF Studio, where you can organise, mark up, compress and protect PDF files. Your notes stay saved here.</p>
      <h2>Still stuck?</h2>
      <p>Email me at ${fill('CONTACT EMAIL')}. Tell me which browser you use and what you were trying to do.</p>`},
    {id:'shortcuts', title:'Keyboard shortcuts', icon:'keyboard', lead:`Every tool has a shortcut. ${isMac ? 'On this Mac, ⌘ stands for Ctrl and ⌥ for Alt. Replace is ⌘ ⌥ F.' : 'On a Mac, use ⌘ for Ctrl and ⌥ for Alt. Replace is ⌘ ⌥ F.'}`, body:() =>
      shortcutTable('General', [['Command palette: search every command', 'Ctrl K / Ctrl ⇧ P'], ['Close a dialog or leave Focus mode', 'Esc']]) +
      tools().map((group) => shortcutTable(group.name, group.tools.map((tool) => [tool.label, tool.key]))).join('') +
      shortcutTable('Also in the app', extraShortcuts) +
      '<p class="help-note">Some keyboard layouts use Alt (⌥ on a Mac) to type accented letters. While Note Studio Pro is open, the shortcuts above take priority. Some browser or system shortcuts may still win.</p>'},
    {id:'about', title:'About Note Studio Pro', icon:'info', lead:'A calm text and JSON editor that runs in your browser and keeps your files on your device.', body:() => `
      <img class="help-logo" src="assets/note-studio-pro-logo.png" alt="Note Studio Pro logo">
      ${facts([['Version', esc(VERSION)], ['Released', fill('RELEASE DATE')], ['Made by', `${fill('YOUR NAME')}, independent developer`], ['Contact', fill('CONTACT EMAIL')]])}
      <h2>What it does</h2>
      <ul><li>Edits plain text, Markdown, JSON, code and scripts, with tabs, a linked split view and a document map.</li>
      <li>Includes JSON tools to format, minify, stringify, explore, build a schema and transpose data.</li>
      <li>Includes text tools to sort, remove duplicates, trim spaces and compare files.</li>
      <li>Masks emails, phone numbers and IDs before you share text with AI.</li>
      <li>Comes with five themes, including High contrast, and a shortcut for every tool.</li></ul>
      <h2>Your files stay with you</h2>
      <p>Files are saved in your browser on this device and nothing is uploaded. Once loaded, the app works offline, and you can install it like a desktop app.</p>
      <p>Note Studio Pro is an independent editor inspired by Notepad++. It is not affiliated with the Notepad++ project.</p>
      <h2>More information</h2>
      <p>See the ${link('privacy', 'Privacy policy')}, ${link('terms', 'Terms of use')}, ${link('licences', 'Open-source licences')}, ${link('accessibility', 'Accessibility statement')} and ${link('imprint', 'Legal notice')}.</p>`},
    {id:'privacy', title:'Privacy policy', icon:'shield', lead:`How Note Studio Pro handles your data. Last updated ${fill('EFFECTIVE DATE')}.`, body:() => `
      <h2>Who I am</h2>
      <p>Note Studio Pro is made by ${fill('YOUR NAME')}, an independent developer based in ${fill('COUNTRY')}. For privacy questions, email ${fill('CONTACT EMAIL')}.</p>
      <h2>Your files</h2>
      <p>The files you create, open and edit are kept in your browser’s storage on your device, along with your settings, such as your theme and masking choices. They are not sent to a server, and I cannot see them. Private browsing or clearing your browser’s data for this site deletes them.</p>
      <h2>Mask for AI</h2>
      <p>Mask for AI runs entirely in your browser. It makes a masked copy of your text for you to review and copy, and sends nothing anywhere. Any field names you ask it to always mask are saved only in this browser.</p>
      <h2>Information I collect</h2>
      <p>None. The app has no analytics, error reporting or cookies, and it does not collect any personal data. Its security settings only let it connect to the address it was loaded from.</p>
      <p>${fill('IF YOU HOST THE APP ON A SERVICE SUCH AS GITHUB PAGES, NAME IT HERE. That service may keep standard server logs, such as IP addresses, when the app is first loaded.')}</p>
      <h2>Third-party services</h2>
      <p>The app does not load fonts, scripts or anything else from outside services. Everything it needs comes with it, which is also why it works offline.</p>
      <h2>Your rights</h2>
      <p>Depending on where you live, you may have the right to ask what data I hold about you, to correct or delete it, and to complain to a data protection authority. Because your files stay on your device, you control them directly. For any other request, email ${fill('CONTACT EMAIL')}.</p>
      <h2>Children</h2>
      <p>${fill('STATE THE MINIMUM AGE OR CONFIRM THE APP IS NOT AIMED AT CHILDREN')}</p>
      <h2>Changes to this policy</h2>
      <p>If I change this policy, I will update the date at the top of this page.</p>`},
    {id:'terms', title:'Terms of use', icon:'doc', lead:`The rules for using Note Studio Pro. Last updated ${fill('EFFECTIVE DATE')}.`, body:() => `
      <h2>Agreement</h2>
      <p>These terms are between you and ${fill('YOUR NAME')}, the independent developer who makes Note Studio Pro. By using the app you agree to them. If you do not agree, please do not use it.</p>
      <h2>Using the app</h2>
      <p>You may use Note Studio Pro for personal and work purposes ${fill('CONFIRM ANY LIMITS, SUCH AS NON-COMMERCIAL USE ONLY')}. Do not try to break, overload or reverse engineer the app beyond what the law allows.</p>
      <h2>Your content</h2>
      <p>Everything you write stays yours. Files are stored in your browser on your device, so you are responsible for keeping your own backups. Clearing your browser data deletes your files.</p>
      <h2>Mask for AI</h2>
      <p>Mask for AI helps hide personal information, but it may not catch everything. Check your text before you share it.</p>
      <h2>Open-source parts</h2>
      <p>Some parts of the app are covered by their own open-source licences. Those licences apply to those parts and are listed under ${link('licences', 'Open-source licences')}.</p>
      <h2>No warranty</h2>
      <p>The app is provided “as is”, without warranties of any kind, to the extent the law allows.</p>
      <h2>Limit of liability</h2>
      <p>To the extent the law allows, I am not liable for lost data or indirect losses from using the app.</p>
      <h2>Changes and ending</h2>
      <p>I may update these terms and will change the date at the top when I do. You can stop using the app at any time.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of ${fill('COUNTRY')}. Questions about them go to ${fill('CONTACT EMAIL')}.</p>`},
    {id:'licences', title:'Open-source licences', icon:'doc', lead:'Note Studio Pro is built with open-source software. Thank you to the people who make it.', body:() => `
      <table class="help-keys"><thead><tr><th scope="col">Component</th><th scope="col">Licence</th><th scope="col">Full text</th></tr></thead><tbody>
      <tr><td>CodeMirror 5 (editor)</td><td>MIT</td><td><a href="vendor/LICENSE-CodeMirror.txt" target="_blank" rel="noopener">LICENSE-CodeMirror.txt</a></td></tr>
      <tr><td>markdown-it (Markdown preview)</td><td>MIT</td><td><a href="vendor/LICENSE-markdown-it.txt" target="_blank" rel="noopener">LICENSE-markdown-it.txt</a></td></tr>
      <tr><td>markdown-it-task-lists</td><td>ISC</td><td><a href="vendor/LICENSE-markdown-task-lists.txt" target="_blank" rel="noopener">LICENSE-markdown-task-lists.txt</a></td></tr>
      <tr><td>Markdown helper packages</td><td>As listed in the file</td><td><a href="vendor/LICENSE-Markdown-dependencies.txt" target="_blank" rel="noopener">LICENSE-Markdown-dependencies.txt</a></td></tr>
      </tbody></table>
      <h2>PDF Studio</h2>
      <p>PDF Studio ships with these parts. Their licence files come with PDF Studio in the <code>vendor</code> folder.</p>
      <table class="help-keys"><thead><tr><th scope="col">Component</th><th scope="col">Licence</th></tr></thead><tbody>
      <tr><td>PDF.js</td><td>Apache 2.0</td></tr><tr><td>pdf-lib</td><td>MIT</td></tr><tr><td>@pdf-lib/fontkit</td><td>MIT</td></tr><tr><td>fflate</td><td>MIT</td></tr>
      <tr><td>qpdf and its WebAssembly build</td><td>Apache 2.0 and MIT, with zlib</td></tr><tr><td>Tesseract.js and tesseract.js-core</td><td>Apache 2.0</td></tr>
      <tr><td>tessdata_best language data</td><td>Apache 2.0</td></tr><tr><td>Noto Sans Devanagari</td><td>SIL Open Font License 1.1</td></tr></tbody></table>
      <p>${fill('CHECK THIS LIST AGAINST YOUR BUILD’S DEPENDENCY REPORT BEFORE EACH RELEASE')}</p>`},
    {id:'accessibility', title:'Accessibility statement', icon:'access', lead:`I want everyone to be able to use Note Studio Pro. Statement prepared on ${fill('DATE')}.`, body:() => `
      <h2>The goal</h2>
      <p>Note Studio Pro aims to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA. ${fill('CONFIRM THE CURRENT STATUS: fully, partly or not yet meeting it, and how you tested')}</p>
      <h2>What is built in</h2>
      <ul><li>Every tool can be reached from the keyboard and has its own shortcut. Press ${k('Alt /')} to see them all.</li>
      <li>A High contrast theme, plus Light, Dark, Paper and Ocean.</li>
      <li>Icon buttons have text labels for screen readers.</li>
      <li>Zoom (${k('Alt +')}) and Focus mode (${k('Ctrl ⇧ F11')}) to make text larger and calmer.</li></ul>
      <h2>Known issues</h2>
      <p>${fill('LIST ANY PARTS THAT DO NOT YET MEET THE STANDARD, OR REMOVE THIS SECTION IF THERE ARE NONE')}</p>
      <h2>Feedback</h2>
      <p>If something is hard to use, email me at ${fill('CONTACT EMAIL')}. I will do my best to reply and fix it.</p>`},
    {id:'imprint', title:'Legal notice (imprint)', icon:'doc', lead:'Who makes Note Studio Pro and how to reach them.', body:() => `
      ${facts([['Made by', fill('YOUR FULL NAME')], ['Country', fill('COUNTRY')], ['Email', fill('CONTACT EMAIL')], ['Postal address', fill('POSTAL ADDRESS, ONLY IF YOUR COUNTRY REQUIRES IT')]])}
      <p>Note Studio Pro is an independent project by one person, not a company. ${fill('CHECK WHETHER YOUR COUNTRY REQUIRES A LEGAL NOTICE FOR A PERSONAL PROJECT. IF NOT, YOU CAN REMOVE THIS PAGE')}</p>`}
  ];

  const dialog = $('help-dialog');
  const article = $('help-page');
  let current = 'guides';
  $('help-links').innerHTML = pages.map((page) => `<button class="help-link" type="button" data-help-page="${page.id}"><svg aria-hidden="true"><use href="#i-${page.icon}"/></svg><span>${esc(page.title)}</span></button>`).join('');

  function show(id) {
    const page = pages.find((p) => p.id === id) || pages[0];
    current = page.id;
    article.innerHTML = `<header class="help-page-head"><p class="help-kicker">Help &amp; About</p><h1 id="help-page-title">${esc(page.title)}</h1><p class="help-lead">${page.lead}</p></header>${page.body()}`;
    for (const button of $('help-links').querySelectorAll('[data-help-page]')) {
      const active = button.dataset.helpPage === page.id;
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
    }
    article.scrollTop = 0;
  }
  function open(id = current) {
    show(id);
    if (!dialog.open) dialog.showModal();
    requestAnimationFrame(() => article.focus({preventScroll:true}));
  }
  function close() { if (dialog.open) dialog.close(); }
  dialog.addEventListener('click', (event) => {
    const target = event.target.closest('[data-help-page]');
    if (target) { event.preventDefault(); show(target.dataset.helpPage); article.focus({preventScroll:true}); }
  });
  dialog.addEventListener('close', onClose);
  $('help-back').addEventListener('click', close);
  return {open, close, pages:pages.map((page) => page.id), isOpen:() => dialog.open};
}
