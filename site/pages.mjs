// Text of the public pages around the editor. scripts/build-site.mjs turns each entry into dist/<slug>/index.html.
// `k()` marks a shortcut; Mac visitors see ⌘ and ⌥.
const k = keys => `<kbd data-key>${keys}</kbd>`;
const faq = items => `<div class="st-faq-list">${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;

export const pages = ({version, download, shortcutTables}) => [
{
  slug: 'download', nav: 'Download',
  title: 'Download Note Studio Pro for Windows and Mac',
  description: 'Free installers for Windows and Mac, or use it in your browser. System requirements, first-launch steps and how to check your download.',
  h1: 'Download Note Studio Pro',
  lead: `Version ${version} for Windows and Mac. Free, with no account and no trial period.`,
  body: `
<section><h2 id="get">Choose your version</h2>
<ul class="st-ways">
<li data-os="windows"><div><strong>Windows</strong><span>Installer for 64-bit Windows 10 and later.</span></div><a class="st-button st-button-line" href="${download}win-x64.exe">Download for Windows</a></li>
<li data-os="mac"><div><strong>Mac with Apple silicon</strong><span>For Macs with an M-series chip.</span></div><a class="st-button st-button-line" href="${download}mac-arm64.dmg">Download for Apple silicon</a></li>
<li data-os="mac"><div><strong>Mac with Intel</strong><span>For older Macs with an Intel processor.</span></div><a class="st-button st-button-line" href="${download}mac-x64.dmg">Download for Intel</a></li>
<li><div><strong>Any computer with a browser</strong><span>Nothing to install, and it keeps working offline after the first visit.</span></div><a class="st-button st-button-line" href="../#editor">Open the editor</a></li>
</ul>
<p class="sp-note">Not sure which Mac you have? Open the Apple menu and choose About This Mac. If it lists a chip whose name starts with “Apple”, choose Apple silicon. If it lists an Intel processor, choose Intel.</p></section>

<section><h2 id="needs">What you need</h2>
<div class="sp-scroll" tabindex="0" role="region" aria-labelledby="needs"><table><tbody>
<tr><th scope="row">Windows</th><td>Windows 10 or later, 64-bit</td></tr>
<tr><th scope="row">Mac</th><td>macOS 13 Ventura or later, Apple silicon or Intel</td></tr>
<tr><th scope="row">Browser version</th><td>A current version of Chrome, Edge or Safari</td></tr>
<tr><th scope="row">Download size</th><td>About 130 to 140 MB, depending on the version</td></tr>
<tr><th scope="row">Files it opens</th><td>Plain text saved as UTF-8, up to 5 MB each, with up to 100 open</td></tr>
</tbody></table></div></section>

<section><h2 id="mac">Install it on a Mac</h2>
<ol><li>Open the downloaded disk image and drag Note Studio Pro into Applications.</li>
<li>Open it once. macOS will say it can’t check the app, because the app isn’t notarized by Apple yet.</li>
<li>Go to System Settings, then Privacy &amp; Security, and choose Open Anyway next to Note Studio Pro.</li>
<li>Confirm with your password or Touch ID. macOS remembers the choice.</li></ol>
<p>Only do this for a copy you downloaded from this page. You can check the file first, as shown below.</p></section>

<section><h2 id="windows">Install it on Windows</h2>
<ol><li>Run the downloaded installer.</li>
<li>If Windows shows “Windows protected your PC”, choose More info, then Run anyway. This can appear for newer apps that Windows hasn’t seen often.</li>
<li>Open Note Studio Pro from the Start menu.</li></ol></section>

<section><h2 id="check">Check your download</h2>
<p>Every version comes with a list of checksums. A checksum is a long code that changes if even one byte of the file does. Get <a href="${download.replace(/Note-Studio-Pro-[^/]*$/, '')}SHA256SUMS.txt">the checksum list for ${version}</a>, then run one of these in the folder with your download and compare the codes.</p>
<p>On a Mac, in Terminal:</p><pre tabindex="0"><code>shasum -a 256 Note-Studio-Pro-${version}-mac-arm64.dmg</code></pre>
<p>On Windows, in PowerShell:</p><pre tabindex="0"><code>Get-FileHash Note-Studio-Pro-${version}-win-x64.exe</code></pre></section>

<section><h2 id="update">Update, or move to another computer</h2>
<p>The desktop app doesn’t update itself, and it doesn’t contact a server to look for updates. When a new version appears under <a href="../news/">News</a>, download it here and install it over the old one. Your drafts stay in place.</p>
<p>Drafts in the browser and drafts in the desktop app are kept apart. To move them, choose File, then Export workspace in one, and File, then Import workspace in the other.</p></section>

<section><h2 id="faq">Download questions</h2>${faq([
  ['Is it really free?', 'Yes. There is no paid version, no trial and no adverts.'],
  ['Should I use the browser or the desktop app?', 'They have the same editor. The desktop app has its own window and no browser tabs around it. The browser version needs no install, so it suits a work computer where you can’t add software.'],
  ['Is there a Linux, iPhone or Android version?', 'There are no installers for them. The editor opens in a browser on Linux. It’s designed for a keyboard and a large screen, so it isn’t a good fit for phones.'],
  ['Why is the download over 100 MB?', 'The desktop app brings its own copy of the Chromium browser engine, so it looks and behaves the same on every computer. If you want something lighter, use it in your browser.'],
])}</section>`
},
{
  slug: 'help', nav: 'Help',
  title: 'Note Studio Pro help: shortcuts, guides and fixes',
  description: 'Every keyboard shortcut for Windows and Mac, short guides for JSON, comparing and masking, and fixes for common problems.',
  h1: 'Help',
  lead: 'Every shortcut, short guides to the main tools, and fixes for the usual problems.',
  body: `
<section><h2 id="start">Your first five minutes</h2>
<ol><li>Open the editor and paste or type something. The language is detected and the colours follow.</li>
<li>Press ${k('Ctrl K')} and type what you want to do, such as “sort” or “split”. Every command is in that list.</li>
<li>Open a second file with ${k('Ctrl O')}, or drop files onto the window. Each one gets a tab.</li>
<li>Press ${k('Ctrl S')} to save to your computer. Until then your draft is kept in the app.</li></ol></section>

<section><h2 id="keys">Keyboard shortcuts</h2>
<p>Some keyboard layouts use Alt or ⌥ to type accented letters. While the editor is open, these shortcuts come first.</p>
${shortcutTables}</section>

<section><h2 id="guides">Short guides</h2>
<h3>Compare two versions of a file</h3>
<p>Open both files, then press ${k('Ctrl Alt D')}. Pick one for each side, or paste text straight in. Step through the differences, copy a change across with the arrows, and export the result as a .diff file.</p>
<h3>Clean up a list</h3>
<p>Paste the list, sort it with ${k('Alt O')}, remove repeated lines with ${k('Alt N')} and trim spaces at the ends of lines with ${k('Alt W')}. Undo works for each step.</p>
<h3>Replace with a pattern</h3>
<p>Press ${k('Ctrl H')} and turn on regular expressions. Use brackets to capture part of a match and $1, $2 to put it back. For example, find <code>(\\w+), (\\w+)</code> and replace with <code>$2 $1</code> to turn “Nair, Priya” into “Priya Nair”.</p>
<h3>Mask a log before you share it</h3>
<p>Press ${k('Alt A')}. Emails, phone numbers, IDs, keys and tokens are swapped for labels in a copy, and your file isn’t changed. Read the copy before you send it, because no automatic check catches everything.</p>
<h3>Turn rows into columns</h3>
<p>Paste CSV, tab-separated cells or a JSON array and press ${k('Alt X')}. Cells copied from Excel or Google Sheets work too.</p></section>

<section><h2 id="fixes">Fix a problem</h2>${faq([
  ['My drafts are gone', 'Drafts live in the browser you wrote them in. A private window, another browser, another computer or clearing site data all start empty. To keep a safe copy, save files to your computer or choose File, then Export workspace.'],
  ['A file won’t open', 'Files need to be plain text saved as UTF-8 and no larger than 5 MB. Word documents, spreadsheets, images and text saved as UTF-16 aren’t supported.'],
  ['The language is wrong', 'Choose the right one from the status bar at the bottom. Your choice stays with that file. Pick automatic detection to go back.'],
  ['A shortcut does something else', 'Some browsers and systems keep a few shortcuts for themselves, such as opening a new window. Press the command palette shortcut and run the command by name, or use the desktop app.'],
  ['It says it isn’t available offline yet', 'Stay online until the header says “Available offline”. The app only says so when every file it needs has been saved.'],
  ['My Mac refuses to open the app', 'That is expected the first time. Follow the Mac steps on the <a href="../download/#mac">download page</a>.'],
])}</section>`
},
{
  slug: 'news', nav: 'News',
  title: 'What’s new in Note Studio Pro',
  description: 'Release notes for Note Studio Pro: what changed in each version of the free editor for Windows, Mac and the browser.',
  h1: 'What’s new',
  lead: 'What changed in each version, newest first.',
  body: `
<section><p class="sp-date"><time datetime="2027-01-01">1 January 2027</time></p><h2 id="v1101">1.10.1: a new icon</h2>
<p>The Windows and Mac apps now have the new Note Studio Pro icon, and the editor shows the new logo. The tools are the same as in 1.10.0.</p>
<p><a href="../download/">Download 1.10.1</a></p></section>
<section><p class="sp-date"><time datetime="2026-12-23">23 December 2026</time></p><h2 id="v1100">1.10.0: themes, a Tools panel and security fixes</h2>
<p>If you use the desktop app, please install this one. It fixes the problems found in a security review of the whole app.</p>
<ul><li>Five themes: Light, Dark, High contrast, Paper and Ocean. The app can also follow your computer’s setting.</li>
<li>A Tools panel that groups every tool, each with its own shortcut.</li>
<li>Masking now also covers access tokens, common API keys, private keys, passwords inside links, payment card numbers and Aadhaar numbers.</li>
<li>A specially made Markdown file can no longer freeze the app.</li>
<li>In the desktop app, links to other sites always open in your browser.</li></ul></section>
<section><p class="sp-date"><time datetime="2026-11-29">29 November 2026</time></p><h2 id="v190">1.9.0: the first Windows and Mac installers</h2>
<ul><li>Note Studio Pro became a desktop app for 64-bit Windows and for Macs with Apple silicon or Intel.</li>
<li>JSON opens as a tree, and text can be turned into a JSON string and back.</li>
<li>In the diff checker, changes can be copied in either direction.</li>
<li>Rows and columns can be swapped in CSV, tab-separated and JSON data.</li></ul></section>
<section><p class="sp-date"><time datetime="2026-11-14">14 November 2026</time></p><h2 id="v180">1.8.0: works offline</h2>
<ul><li>The web version can be installed from Chrome, Edge or Safari and opens in its own window.</li>
<li>After the first visit, every tool works with no connection.</li>
<li>Drafts are saved before an update is applied.</li></ul></section>`
},
{
  slug: 'about', nav: 'About',
  title: 'About Note Studio Pro: why it exists and how it works',
  description: 'Note Studio Pro was built because Notepad++ has no Mac version. How it is made, what it does with your text, and what it leaves out.',
  h1: 'Built for the Mac that Notepad++ never came to',
  lead: 'Notepad++ is made only for Windows. Note Studio Pro is an independent editor for people who want that kind of tool on a Mac, on Windows, or in a browser tab.',
  body: `
<section><h2 id="why">Why it was built</h2>
<p>Many developers learn to keep one small editor open all day. It holds the log you’re reading, the JSON you’re checking and the note you’ll need in an hour. On Windows that is often Notepad++. On a Mac there was no official version to open.</p>
<p>So this one was made. It keeps the habits that matter, such as tabs that come back, syntax colours, regex search, bookmarks and split view. It adds the jobs people usually leave the editor for: comparing two texts, tidying JSON and hiding private details before sharing.</p></section>
<section><h2 id="text">What happens to your text</h2>
<p>It stays on your computer. Drafts are kept in the app’s own storage, and every tool runs on your device. There is no account, no analytics and no adverts. The page’s security rules stop its code from sending data to any other site.</p>
<p>You can check this yourself. Load the editor, wait for “Available offline”, turn off your connection and carry on working.</p></section>
<section><h2 id="how">How it is made</h2>
<div class="sp-scroll" tabindex="0" role="region" aria-labelledby="how"><table><tbody>
<tr><th scope="row">Editing</th><td>CodeMirror 5, a widely used open-source text editor component</td></tr>
<tr><th scope="row">Markdown preview</th><td>markdown-it, with raw HTML and outside images switched off</td></tr>
<tr><th scope="row">Desktop apps</th><td>Electron, so Windows and Mac get the same editor</td></tr>
<tr><th scope="row">Comparing, JSON and masking</th><td>Written for Note Studio Pro and run on your device</td></tr>
</tbody></table></div></section>
<section><h2 id="not">What it doesn’t do</h2>
<p>It has no plugins, no macro recording and no search across a folder of files. It won’t run or debug your code. If you need those every day, use Notepad++ on Windows or a full development environment, and keep this for the quick jobs.</p></section>
<section><h2 id="line">So far</h2>
<ul class="sp-line"><li><time datetime="2026-11-14">14 November 2026</time><span>Version 1.8.0, the first public release, works offline in the browser.</span></li>
<li><time datetime="2026-11-29">29 November 2026</time><span>Version 1.9.0 brings installers for Windows and Mac.</span></li>
<li><time datetime="2026-12-23">23 December 2026</time><span>Version 1.10.0 adds five themes and fixes the findings of a security review.</span></li></ul></section>
<section><h2 id="faq">Questions</h2>${faq([
  ['Is this an official Notepad++ app?', 'No. It is a separate editor with its own code. It isn’t connected to, or endorsed by, the Notepad++ project.'],
  ['Who is it for?', 'Developers, support engineers, analysts and anyone else who handles logs, data and code as text.'],
  ['How does it stay free?', 'There is nothing to run on a server for you, because your text never goes to one. The site is a set of files, and the app does its work on your computer.'],
])}</section>`
},
{
  slug: 'json-formatter',
  title: 'JSON formatter and validator that keeps data on your device',
  description: 'Paste JSON to format, minify or validate it. Errors show the exact line and column. Runs in your browser, so nothing is uploaded.',
  h1: 'JSON formatter and validator',
  lead: 'Paste JSON to see it indented, or to find the exact line that breaks it. It runs on this page and nothing is uploaded.',
  scripts: ['json-preview-core.js'],
  tool: `
<div class="st-bench" id="json-tool" role="group" aria-label="JSON formatter">
<div class="st-panes"><div class="st-pane"><label class="st-pane-title" for="json-in">Your JSON</label><textarea id="json-in" spellcheck="false" autocomplete="off" autocapitalize="off">{"order":10482,"status":"paid","customer":{"name":"Priya Nair","city":"Pune"},"items":[{"sku":"LAMP-01","quantity":1,"price":38.50},{"sku":"NOTE-A5","quantity":3,"price":6.25}],"total":57.25}</textarea></div>
<div class="st-pane st-pane-result"><div class="st-pane-title"><span id="json-status" role="status">Result</span><span class="st-views" role="group" aria-label="Layout"><button type="button" data-json="format" aria-pressed="true">Formatted</button><button type="button" data-json="minify" aria-pressed="false">Minified</button></span></div><div class="st-output" id="json-out" tabindex="0" role="region" aria-label="Result"></div></div></div>
<div class="st-bench-foot"><p>Works on up to 1 MB here. The editor takes files up to 5 MB.</p><div class="st-bench-actions"><button class="st-button st-button-main" type="button" data-copy="json">Copy result</button><button class="st-button st-button-line" type="button" data-json-sample>Try broken JSON</button><a class="st-button st-button-line" href="../#editor">Open the editor</a></div></div></div>`,
  body: `
<section><h2 id="mistakes">Five mistakes that break JSON</h2>
<div class="sp-scroll" tabindex="0" role="region" aria-labelledby="mistakes"><table><thead><tr><th scope="col">Mistake</th><th scope="col">Breaks</th><th scope="col">Works</th></tr></thead><tbody>
<tr><td>A comma after the last item</td><td><code>["a", "b",]</code></td><td><code>["a", "b"]</code></td></tr>
<tr><td>Single quotes</td><td><code>{'id': 7}</code></td><td><code>{"id": 7}</code></td></tr>
<tr><td>A name without quotes</td><td><code>{id: 7}</code></td><td><code>{"id": 7}</code></td></tr>
<tr><td>A comment</td><td><code>{"id": 7} // user</code></td><td><code>{"id": 7}</code></td></tr>
<tr><td>Values from another language</td><td><code>{"ok": True, "x": None}</code></td><td><code>{"ok": true, "x": null}</code></td></tr>
</tbody></table></div></section>
<section><h2 id="numbers">Long numbers stay exact</h2>
<p>Many formatters read your JSON and write it out again. JavaScript can’t hold very long whole numbers exactly, so an ID such as 12345678901234567890 can come back as 12345678901234567000. This one only changes the spacing. Your numbers and the order of your fields stay as they were.</p></section>
<section><h2 id="more">More JSON tools in the editor</h2>
<ul><li>Browse a document as a tree or a grid with ${k('Alt Y')}.</li><li>Turn an example into JSON Schema, OpenAPI or Swagger with ${k('Alt ⇧ J')}.</li><li>Escape text as a JSON string with ${k('Alt Q')}, and turn it back with ${k('Alt ⇧ Q')}.</li><li>Compare two responses in the <a href="../diff-checker/">diff checker</a>.</li></ul></section>
<section><h2 id="faq">Questions</h2>${faq([
  ['Is it safe to paste production data here?', 'The formatting happens in this tab. The page can’t send your text to another site, and there is no save or share link that someone else could open. Your company may still have its own rules about where data can be pasted.'],
  ['What is the difference between formatting and validating?', 'Formatting changes the spacing so JSON is easy to read. Validating checks that it follows the rules. This page does both as you type.'],
  ['Does it work offline?', 'The formatter in the <a href="../#editor">editor</a> does, once the header says “Available offline”.'],
])}</section>`
},
{
  slug: 'diff-checker',
  title: 'Diff checker: compare two texts online, privately',
  description: 'Paste two versions of text or code and see each added and removed line. Runs in your browser, so nothing is uploaded.',
  h1: 'Diff checker for text and code',
  lead: 'Paste an old and a new version to see each line that was added or removed. Both stay in this tab.',
  scripts: ['diff-core.js'],
  tool: `
<div class="st-bench" id="diff-tool" role="group" aria-label="Diff checker">
<div class="st-panes"><div class="st-pane"><label class="st-pane-title" for="diff-a">Original</label><textarea id="diff-a" spellcheck="false" autocomplete="off" autocapitalize="off">const RETRIES = 3;

async function fetchOrder(id) {
  const response = await fetch("/orders/" + id);
  return response.json();
}</textarea></div>
<div class="st-pane st-pane-result"><label class="st-pane-title" for="diff-b">Changed</label><textarea id="diff-b" spellcheck="false" autocomplete="off" autocapitalize="off">const RETRIES = 5;

async function fetchOrder(id) {
  const response = await fetch("/orders/" + id);
  if (!response.ok) throw new Error(response.status);
  return response.json();
}</textarea></div></div>
<div class="sp-diff"><div class="st-pane-title"><span id="diff-status" role="status">Differences</span><label class="sp-check"><input type="checkbox" id="diff-space"> Ignore spaces</label></div><div class="st-output" id="diff-out" tabindex="0" role="region" aria-label="Differences"></div></div>
<div class="st-bench-foot"><p>The editor compares side by side, with up to 100,000 lines on each side.</p><div class="st-bench-actions"><button class="st-button st-button-main" type="button" data-copy="diff">Copy as a patch</button><button class="st-button st-button-line" type="button" data-diff-clear>Clear both</button><a class="st-button st-button-line" href="../#editor">Open the editor</a></div></div></div>`,
  body: `
<section><h2 id="read">How to read the result</h2>
<p>A line marked − is only in the original. A line marked + is only in the changed version. A line that was edited shows up as both, with the old one first. Lines with no mark are the same on both sides.</p></section>
<section><h2 id="uses">What people compare</h2>
<ul><li>A config file from a server that works and one from a server that doesn’t.</li><li>Two API responses. <a href="../json-formatter/">Format both first</a> so the layout matches.</li><li>A contract or an article before and after someone edited it.</li><li>Code from a chat or a ticket against the version in your project.</li></ul></section>
<section><h2 id="more">More in the full diff checker</h2>
<p>In the editor, press ${k('Ctrl Alt D')}. You get both versions side by side, buttons to step through each difference and arrows that copy a change across. It takes open tabs, files or pasted text, and it saves the result as a .diff file.</p></section>
<section><h2 id="faq">Questions</h2>${faq([
  ['Are my texts uploaded?', 'No. The comparison runs in this tab, and the page can’t send your text to another site.'],
  ['Why does a line look the same but count as changed?', 'It probably differs in spaces or tabs. Turn on “Ignore spaces” to leave those out.'],
  ['Can it compare Word documents?', 'Not directly. Copy the text out of each document and paste it here.'],
])}</section>`
},
{
  slug: 'notepad-plus-plus-for-mac',
  title: 'Notepad++ for Mac: an independent alternative',
  description: 'Notepad++ has no official Mac version. See what Note Studio Pro offers Mac users instead, what it lacks, and how the two compare.',
  h1: 'Looking for Notepad++ on a Mac?',
  lead: 'There is no official Mac version of Notepad++. Note Studio Pro is an independent editor, built for people who miss it.',
  actions: `<a class="st-button st-button-main" href="../download/">Download for Mac</a><a class="st-button st-button-quiet" href="../#editor">Try it in the browser</a>`,
  body: `
<section><h2 id="same">What will feel familiar</h2>
<ul><li>Tabs that are still there when you come back, including text you never saved.</li><li>Syntax colours, code folding and matching brackets.</li><li>Find and replace with regular expressions and capture groups.</li><li>Line bookmarks, a document map and a split view.</li><li>Sorting lines, removing duplicates, changing case and trimming spaces.</li><li>Double-click a word to highlight it everywhere in the file.</li></ul></section>
<section><h2 id="compare">Side by side</h2>
<div class="sp-scroll" tabindex="0" role="region" aria-labelledby="compare"><table><thead><tr><td></td><th scope="col">Note Studio Pro</th><th scope="col">Notepad++</th></tr></thead><tbody>
<tr><th scope="row">Runs on a Mac</th><td>Yes, Apple silicon and Intel</td><td>No official version</td></tr>
<tr><th scope="row">Runs on Windows</th><td>Yes</td><td>Yes</td></tr>
<tr><th scope="row">Runs in a browser</th><td>Yes</td><td>No</td></tr>
<tr><th scope="row">Price</th><td>Free</td><td>Free</td></tr>
<tr><th scope="row">Compare two files</th><td>Built in</td><td>With a plugin</td></tr>
<tr><th scope="row">JSON tree and schema tools</th><td>Built in</td><td>With plugins</td></tr>
<tr><th scope="row">Mask private details</th><td>Built in</td><td>No</td></tr>
<tr><th scope="row">Plugins</th><td>No</td><td>Yes</td></tr>
<tr><th scope="row">Record and replay macros</th><td>No</td><td>Yes</td></tr>
<tr><th scope="row">Search across a folder</th><td>No</td><td>Yes</td></tr>
<tr><th scope="row">Language colours</th><td>17 modes</td><td>Many more, and you can add your own</td></tr>
<tr><th scope="row">Files over 5 MB</th><td>No</td><td>Yes</td></tr>
</tbody></table></div></section>
<section><h2 id="pick">Which one should you use?</h2>
<p>If you work on Windows and rely on plugins, macros or folder search, stay with Notepad++. If you’re on a Mac, move between Mac and Windows, or can’t install software at work, try this one. It takes no setup to find out: open it in your browser and paste something.</p></section>
<section><h2 id="faq">Questions</h2>${faq([
  ['Is this made by the Notepad++ team?', 'No. It is a separate editor with its own code. Notepad++ is the name of another project, and this one isn’t connected to it or endorsed by it.'],
  ['Will my Notepad++ plugins work?', 'No. The jobs people most often add plugins for, such as comparing files and formatting JSON, are built in.'],
  ['Do I need Wine or a virtual machine?', 'No. It is a Mac app, with one download for Apple silicon and one for Intel.'],
  ['Are the shortcuts the same?', 'Many common ones are close, with ⌘ in place of Ctrl. The <a href="../help/#keys">full list</a> shows both.'],
])}</section>`
}];
