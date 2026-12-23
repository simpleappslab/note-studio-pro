# Note Studio Pro 1.10.0

This release fixes the problems found in a full security audit. If you use the desktop app, please update.

## Security fixes

- **PDF Studio:** pages, text and form values you delete no longer stay hidden inside the saved PDF. PDFs saved without a password by earlier versions may still contain them. To clean one, open it, make any edit and save it again.
- **Mask for AI:** it now also masks access tokens, common API keys, private keys, passwords in links, payment card numbers and Aadhaar numbers. Please still read the masked copy before you share it.
- **Editor:** a small, specially made Markdown file can no longer freeze the app.
- **Desktop app:** links to other websites always open in your browser, and the app refuses permissions it does not need. It now uses Electron 45.8.2.
- **Checksums:** SHA256SUMS.txt now covers the installers as well as the ZIPs.

## New since 1.9.0

- Five colour themes: Light, Dark, High contrast, Paper and Ocean.
- A Tools panel that groups every tool, with a keyboard shortcut for each one.
- Help and About pages that work offline.

## Downloads

- Windows x64 setup executable.
- macOS disk images for Apple silicon (arm64) and Intel (x64). They are ad-hoc signed and not notarized, so macOS asks you to confirm the first time.
- PWA ZIP for static hosting.
- GitHub ZIP with the project, tests, and workflows.
- SHA256SUMS.txt for all five files above.

Your drafts stay on your device when you update. Export a workspace backup first if they matter to you.
