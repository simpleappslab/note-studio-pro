# Note Studio Pro

Note Studio Pro is a browser-local text and code editor inspired by Notepad++. An independent implementation, not affiliated with the Notepad++ project.

## Installable app and offline use

### Windows and macOS installers

Download the Windows x64 setup executable or the macOS disk image from [GitHub Releases](https://github.com/simpleappslab/note-studio-pro/releases). On macOS, choose arm64 for Apple silicon or x64 for Intel, then drag the app to Applications. The macOS builds are ad-hoc signed and are not notarized. The desktop editor runs offline and keeps its drafts in its own local profile. Use workspace export/import to move drafts between installs.

### Browser installation

Open [Note Studio Pro](https://simpleappslab.github.io/note-studio-pro/) and choose **Install app**. Chrome and Edge can open it in a separate app window; Safari on Mac offers **File → Add to Dock**.

Wait for **Available offline** before disconnecting. Offline support includes the editor, all language modes, diff, Markdown preview and schema generation. Drafts stay local. Use workspace export/import when moving between web addresses.

Version 1.8.0 adds branded install guidance, offline readiness, content-checked caching and draft-preserving updates. Read **PWA-DISTRIBUTION.md** for release and hosting instructions. GitHub-ready release archives are produced by **npm run package:web**.

Version 1.10.1 brings the new logo to the Windows and macOS apps.

Version 1.10.0 adds five colour themes, a grouped Tools panel, a shortcut for every tool and offline Help & About pages, and fixes the problems found in the December 2026 security audit.

Version 1.9.0 adds JSON stringify/destringify, bidirectional diff merges, JSON preview/tree and data transpose, with security hardening.

## Run

Serve `dist/` with any static HTTP server. All editor assets are included; no CDN is required. `node scripts/vendor.mjs` regenerates the vendored editor assets after `npm install`.

## Start page

New visitors to the web version see a start page where they can try the real tools on their own text. People with an existing workspace, the installed app, the desktop app and the Chrome extension go straight to the editor. Reopen it from **Help → Start page** or by adding `#start` to the address; `#editor` skips it.

The page lives between the `PWA_START` markers in `dist/index.html`, with `start-boot.js`, `start-core.js`, `start.js` and `start.css`. After changing the app's look, serve `dist/` on port 4173 and run `node scripts/capture-start.cjs` to retake its screenshots and social preview, then `npm run build:pwa`. The download links must match the version in `package.json`; a test checks this.

The logo is an N whose last stroke is the text cursor. It is drawn in `scripts/brand/mark.svg`; run `node scripts/brand/build-brand.cjs` to redraw every icon from it, then retake the screenshots as above. `npm run build:pwa` gives the web app's icons new addresses when they change, which is what makes installed copies offer the new icon.

## Website pages

The start page links to Download, Help, News, About, a JSON formatter, a diff checker and a page for people looking for Notepad++ on a Mac. Their text is in `site/pages.mjs`, with `site/site.css` and `site/site.js`. `npm run build:site` writes them to `dist/<page>/`, together with `sitemap.xml` and `404.html`. Don't edit the built files. Shortcut tables come from the app's own Tools panel, so they can't fall out of step.

The publish workflow writes canonical links, the sitemap and social previews for the address set under **Settings › Pages**. After changing the custom domain there, run **Publish PWA to GitHub Pages** once. Browsers keep drafts separately for each address, so they don't move to a new one: press Ctrl K and choose **Export workspace backup** before the change, then **Import workspace backup** at the new address. For a new version, add an entry to the `news` page. The pages need a connection and are left out of the offline app and the desktop app.

## Features

- Multiple documents with independent undo history, rename, duplicate, and close protection.
- Syntax highlighting for 17 language modes, code folding, matching brackets, word completion, line bookmarks, and linked split views.
- Find and replace with case, whole-word, and regular-expression options and capture-group substitutions.
- Double-click a word to highlight all exact, case-sensitive occurrences of the selected text in the current document, including both linked split views. Click elsewhere, move the selection, edit, switch tabs or press Escape to clear. Matching uses literal text and stays active while scrolling; document contents are unchanged.
- JSON validation, formatting and minification; indentation, line sorting, duplicate removal, case conversion, whitespace cleanup.
- UTF-8 file opening, drag and drop, download saving, LF/CRLF output, local draft restoration, and workspace backup import/export.
- Light/dark theme, font size, indentation settings, word wrap, line numbers, document map, focus mode, keyboard shortcuts and a command palette.

## Tools panel, shortcuts and Help & About

The icon rail on the left switches the side panel between Files, Tools, Bookmarks and Theme, and opens Search, PDF Studio and Settings. Click the highlighted icon again to hide the panel and give the editor the full width. The **Tools** menu opens the same Tools panel.

The Tools panel lists every tool in six groups: File, Edit, View, JSON, Privacy, and Help & About. Open one group at a time, or type in **Filter tools** to search by name. When the open file is JSON, the JSON group opens first. Ctrl+K (Cmd+K on Mac) still searches every command.

Every tool has a keyboard shortcut, shown beside it in the panel and on **Help & About → Keyboard shortcuts** (Alt+/). Existing shortcuts are unchanged. On a Mac, ⌥ (Option) replaces Alt, so these shortcuts take priority over Option-key characters while the app is open.

Help & About holds eight pages: Help and guides (F1), Keyboard shortcuts, About, Privacy policy, Terms of use, Open-source licences, Accessibility statement, and Legal notice. They open over the editor and work offline. Details only the maker can supply are marked like `[CONTACT EMAIL]` in `dist/help.js`; replace them before publishing.

## Markdown preview

Choose **Markdown preview** in the View group of the Tools panel or **View → Markdown preview**, or press **Ctrl+Alt+M** (Cmd+Alt+M on Mac). A live preview opens beside the source and follows the active document. On narrow screens it appears below the editor. The preview supports headings, emphasis, links, nested lists, task lists, blockquotes, fenced code, tables and strikethrough. Heading links navigate within the preview. Opening linked split view closes Markdown preview, and vice versa.

Rendering runs locally in a bundled worker, including offline in the extension. Source text and undo history are preserved. Raw HTML is displayed as text, unsafe link schemes are rejected, and external images appear as links to avoid automatic network requests. Embedded PNG/JPEG/GIF/WebP data images can render inline. The preview supports source documents up to 5 MB and generated HTML up to 8 MB.

## Automatic language detection

New documents detect their language from pasted or typed content and set syntax highlighting automatically. Recognisable content takes priority; the filename is used when content is ambiguous. Detection supports the editor’s existing 17 language modes, including JSON, SQL/SOQL, JavaScript, TypeScript, Python, HTML, XML, CSS, YAML and Apex (Java highlighting). Each diff pane also detects its language.

The status bar shows the language with an Auto badge. Choosing a language manually locks it for that document. Choose **Language → Auto-detect language** to resume. The choice is retained across reloads, workspace backups and duplicates. Detection uses a bounded local sample and does not upload content. Ambiguous snippets can require a manual choice.

## Diff checker

Choose **Compare (diff)** in the Edit group of the Tools panel, or press **Ctrl+Alt+D** (Cmd+Alt+D on Mac). Compare editable copies of open tabs, local UTF-8 files, or pasted text. Added and removed lines are highlighted, gaps align the two versions, and Previous/Next jumps between changes. Optional spaces/tabs ignoring and synchronized scrolling are available. Enable **Highlight matching text** to highlight matching lines in blue on both sides; additions and removals retain their colours. Each pane has a copy-all icon that copies its entire text. The Edit group of the Tools panel (Alt+C) and the Edit menu also offer **Copy all text** for the active document. Copying preserves the current selection and does not change the text. Export .diff downloads an exact unified patch, including whitespace changes even if hidden in the view. Source tabs are unchanged; comparison copies are kept until reload.

Use the **→** arrow beside a change in the left pane to copy that change to the right, or **←** in the right pane to copy it to the left. **Copy to left / Copy to right** in the toolbar applies to the current change selected with Previous/Next. Merging replaces only that change, including insertions and deletions, and immediately refreshes the comparison. Undo in the destination pane restores the previous text. Merges affect comparison copies only; use Copy all to take the merged result back to a document. With Ignore spaces & tabs enabled, hidden whitespace-only differences are left alone. For more than 1,000 changes, use the toolbar arrows.

Comparison supports up to 5 MB and 100,000 lines per side. A bundled Web Worker handles the comparison. Large repetitive regions may be grouped to bound memory and processing. All changed text is retained in the result and exported patch.

## JSON stringify and destringify

Choose **Stringify JSON** or **Destringify JSON** from the JSON group of the Tools panel (Alt+Q and Alt+Shift+Q), or the command palette (Ctrl+K / Cmd+K). The action transforms the selection in the focused editor pane, or the entire document if nothing is selected. Undo restores the original text.

Stringify encodes the exact text as a quoted JSON string, escaping quotes, backslashes, tabs and newlines. For example, `{"name":"Note"}` becomes `"{\"name\":\"Note\"}"`. It preserves formatting and large numeric literals because it does not parse the text first. Destringify decodes exactly one layer of a valid quoted JSON string; it restores the original text without reformatting. Malformed input and non-string JSON values show an error without changing the document. Both actions respect read-only mode and run locally, including offline.

## Data transpose

Open **Transpose data** from the JSON group of the Tools panel (Alt+X) or the command palette. It loads the selected text, or the active document when nothing is selected. Edit or paste input, select formats and click **Transpose** to swap rows and columns. Copy the complete result or open it in a new tab; the original document stays unchanged.

Supports CSV, Excel-style tab-separated text, JSON arrays of arrays, and JSON arrays of objects with scalar values. Object keys become a header row before transposition; keys from all objects are included in first-seen order. JSON output is always an array of arrays and preserves exact numeric tokens and scalar types. CSV/TSV cells stay strings when converted to JSON. Nested JSON cell values and duplicate object keys are rejected.

CSV/TSV output prefixes formula-like cells (including leading whitespace before =, +, -, or @) with an apostrophe to reduce spreadsheet formula injection risk. This changes those output cells; JSON output retains exact values. Review untrusted data before opening it in other applications.

Quoted separators, escaped quotes, multiline cells, empty cells and CRLF records are supported. Uneven rows are padded with empty strings for delimited input or null for JSON input. A final line ending terminates the last record. Auto-detect recognises JSON arrays and tabs in the first record; choose the format explicitly for ambiguous text. The preview table shows the first 20 output rows and 12 columns, while Copy and Open include all data. Limits: 5 MB input, 100,000 rectangular cells and 10 MB output; JSON also uses the JSON preview parser limits. Processing works locally and offline.

## JSON preview & tree

Choose **Tree view** in the JSON group of the Tools panel (Alt+Y) or **JSON preview & tree** in the command palette. **Tree** displays expandable objects and arrays, property names, types and item counts. **Preview** shows formatted, read-only JSON with syntax highlighting; **Copy JSON** copies the complete formatted result. Collapse all resets the tree. Each opening reads the active document; Refresh reloads the snapshot.

Source text is unchanged. Invalid JSON shows an error. Numbers retain their exact spelling and precision; duplicate keys retain their order. Processing stays local and works offline. Limits: 5 MB input, 50,000 values, 128 nesting levels and 8 MB formatted output. Tree branches load 100 children at a time, with up to 5,000 displayed values; the formatted preview and copy contain the complete result.

## JSON to Schema

Open **To schema or OpenAPI** in the JSON group of the Tools panel (Alt+Shift+J), or search for “schema” in the command palette. Use an open document, a local JSON file, pasted JSON or the included example. Generation runs locally in a bundled Web Worker and leaves the source document unchanged.

Choose JSON Schema 2020-12, 2019-09, Draft 07, Draft 06 or Draft 04; OpenAPI 3.2, 3.1 or 3.0; or Swagger/OpenAPI 2.0. API targets can produce a standalone Schema Object or a starter OpenAPI document containing a reusable component (a definition for Swagger 2.0). JSON input cannot reveal API operations, servers or authentication; supply these details separately. Copy the complete output, download JSON/YAML, or open it in a new editor tab.

Objects and arrays are inferred recursively. Mixed values produce unions, numeric samples combine integers and decimals, and object fields are merged across all samples at the same location. **Require common fields** requires only fields present in every relevant object sample. **Root array = multiple samples** describes each root item as a separate example; with it off, the root remains an array. Options control additional properties, format detection, enum restrictions and example annotations.

Review the inferred contract before using it with new data. An empty array cannot establish its item type; null alone cannot reveal an intended non-null type. OpenAPI 3.0 uses `nullable` for null values. Swagger 2.0 uses the tool-specific `x-nullable` extension and cannot express mixed-type unions: those nodes accept any value, retain alternatives in `x-inferred-anyOf`, and show a generation note. Enums are opt-in because they restrict future values to the supplied observations. Draft 04 omits example annotations. Large integers may be rounded by JavaScript JSON parsing; numeric enum/example values are omitted with a note in that case. Inputs are limited to 5 MB, 200,000 values and 64 nesting levels.

## Data behavior

Document contents stay in the browser and are saved in localStorage. They are not sent to a server. Save triggers a download and does not overwrite an opened file. Browser storage is not a backup; export a workspace or download files to retain copies. Private browsing or clearing site data can remove drafts. File opening is limited to 5 MB per file; the workspace supports 100 files. Workspace import appends documents to the current workspace.

Native Notepad++ plugins, binary editing, executable macros, filesystem-wide search, and full Notepad++ feature parity are outside this version.

## License

CodeMirror 5 is used under its MIT license, included in `dist/vendor/LICENSE-CodeMirror.txt`. Markdown-it is MIT licensed and the task-list plugin is ISC licensed; their notices are included beside the bundled assets.

## PDF Studio

Open **PDF Studio** from the icon rail on the left of the Notes workspace, or press Alt+P. Use the page thumbnails to organize a document, then draw or place markup and signatures directly on the page. Use **Compress and protect** for lossless or configurable raster compression and password changes. The PDF engines ship with the app, so these tools also work offline in the installed extension and the cached PWA.

Choose **Open PDF** through a browser that supports file handles to enable **Save** to the opened file. **Save As** uses the browser's save picker when available and downloads a copy otherwise.

For a local web preview after checkout, run `npm ci`, `npm run build:pwa`, and `python3 -m http.server 4173 --directory dist`. Open `http://localhost:4173/`. The PDF Studio validation workflow packages the PWA and Chrome preview builds and captures screenshots of both themes.

[PDF Studio security review](PDF-STUDIO-SECURITY.md)

### Phase 3 preview

See [Phase 3 workflows, dependency notices, tests and limits](PDF-STUDIO-PHASE3.md) for OCR, raster redaction, editing, comparison and batch processing.
