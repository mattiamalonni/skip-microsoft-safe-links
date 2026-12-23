# Skip Microsoft Safe Links

[![Release](https://img.shields.io/github/v/release/mattiamalonni/skip-microsoft-safe-links)](https://github.com/mattiamalonni/skip-microsoft-safe-links/releases/latest)
[![CI](https://github.com/mattiamalonni/skip-microsoft-safe-links/actions/workflows/ci.yml/badge.svg)](https://github.com/mattiamalonni/skip-microsoft-safe-links/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Tired of clicking a link in Microsoft Teams only to be slowed down by a red "Checking link..." redirect page? This lightweight Google Chrome extension fixes that.

It intercepts Microsoft’s link-verification screens (`teams.public.onecdn.static.microsoft` and Outlook Safe Links), strips out the tracking wrapper, and sends you straight to your destination instantly.

## ✨ Features

- **No More Waiting:** Automatically skips the intermediate Microsoft check screen.
- **Instant Redirection:** Runs before the page even finishes loading a blank screen.
- **Copy the Original Link:** Right-click a Safe Link in any page, such as Outlook on the web, and choose "Copy original link".
- **See Where Links Go:** Click the icon of the extension and choose "Show the original links in this page" to replace all the Safe Links of a page, such as a message in Outlook on the web. It lasts until you load the page again. You can choose a keyboard shortcut in `chrome://extensions/shortcuts`.
- **Clean Whole Messages:** Paste a text in the same popup to get it back with the original links.
- **Under Your Control:** Turn off the automatic skip whenever you want Microsoft to check a link.
- **Completely Private:** Runs entirely locally in your browser. It does not track, store, or transmit your link history anywhere.

<img src="docs/popup.png" alt="The popup of the extension, with a message and its original links" width="340" />

---

## 🚀 How to Install and Use (Locally)

You can load this extension manually into your Google Chrome browser in less than a minute:

1. Download `skip-microsoft-safelinks.zip` from the [latest release](https://github.com/mattiamalonni/skip-microsoft-safe-links/releases/latest) and unzip it.
2. Open Google Chrome and navigate to: `chrome://extensions/`
3. Turn on the **Developer mode** toggle switch in the top-right corner.
4. Click the **Load unpacked** button in the top-left corner.
5. Select the unzipped folder.

The extension is now active! Any Teams or Outlook safe link you click will open instantly.

---

## ⚠️ Before You Use It

Safe Links checks every link against Microsoft's list of malicious sites. Skipping that page also skips the check, so use this extension only if you are comfortable judging links yourself and your organization allows it.

## 🔑 Permissions

| Permission                  | Why                                                                              |
| --------------------------- | -------------------------------------------------------------------------------- |
| Safe Links pages            | To skip them. The extension does not run in the other pages                      |
| `contextMenus`              | To add "Copy original link" to the menu                                          |
| `activeTab` and `scripting` | To copy a link or replace the ones of the current page, only when you ask for it |
| `clipboardWrite`            | To copy the links. The extension cannot read what you have copied                |
| `storage`                   | To remember whether to skip the pages                                            |

## 🛠️ Development

```bash
npm install
npm test
npm run build # creates the extension in dist/
```

Publishing a new GitHub release builds the extension and attaches the `.zip` file to it.

---

## ⚖️ License

[MIT](LICENSE)
