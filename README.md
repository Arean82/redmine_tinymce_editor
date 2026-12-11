# Redmine TinyMCE Editor

[![Version](https://img.shields.io/badge/version-1.0.0-green.svg)](https://github.com/Arean82/redmine_tinymce_editor)
[![TinyMCE](https://img.shields.io/badge/TinyMCE-8.12.0-blue.svg)](https://www.tiny.cloud/)
[![Redmine](https://img.shields.io/badge/redmine-%3E%3D6.0.0-blue?logo=redmine&logoColor=%23B32024&labelColor=f0f0f0)](https://www.redmine.org)
[![Ruby](https://img.shields.io/badge/ruby-%3E%3D3.3-red?logo=ruby&logoColor=white)](https://www.ruby-lang.org)
[![License: GPL v2](https://img.shields.io/badge/License-GPL%20v2-blue.svg)](LICENSE)

*Maintained and developed by **Arean Narrayan** (<arean@synorastudio.in>)*

---

## Overview

**Redmine TinyMCE Editor (`v1.0.0`)** is a self-contained, enterprise-ready WYSIWYG rich-text editor plugin for **Redmine 6.0+ & 7.0+** powered by **TinyMCE 8.12.0**. It upgrades Redmine's default Textile/Markdown textareas into a modern visual editing experience across issues, helpdesk tickets, notes, and wiki pages—with **zero Node.js/npm build steps required** on installation.

---

## Key Features

### Core Editing & Collaboration
- **Self-Contained TinyMCE 8.12.0:** Pre-built and vendored directly in `assets/javascripts/tinymce/`—end-users do not need `npm` or `bun`.
- **@User Mentions + Email Notifications:** `@login` autocomplete in the editor paired with backend mention parsing and `TinymceMentionMailer` email notifications on issue create/update.
- **#Issue References:** `#` and `##` autocomplete querying Redmine's issue data source.
- **Draft Auto-Save (30s):** Automatically saves drafts to `localStorage` every 30 seconds, restores unsaved drafts on reload, and clears on form submit.
- **Real-Time Presence Indicator:** 15-second polling shows who is currently viewing the same issue.
- **Read Receipts:** Tracks and displays who has read the issue.
- **Mode-Switching Tabs & Dark Mode:** Toggle between Visual and Markup (Textile/Markdown) modes with built-in `oxide-dark` theme support.
- **Fullscreen Zen Mode:** Distraction-free editing with `fullscreen`.

### Built-In Free Alternatives to Premium Plugins
- **External Paste Cleaning (PowerPaste Equivalent):** Strips Microsoft Word, Office, and Google Docs junk (`Mso*` classes, `mso-*` styles, `<meta>`, `<style>`, `<xml>`) while preserving clean paragraphs, lists, links, and tables.
- **Checklist:** Interactive `- [ ]` task lists for issues and wikis.
- **Templates:** Ready-to-use **Bug Report**, **Helpdesk Response**, and **Meeting Notes** templates.
- **Format Painter:** Copy and apply inline formatting across selections.
- **Table of Contents (`toc`):** Auto-generates an indented Table of Contents from `h1`–`h6` headings.
- **Case Change:** Convert selected text to `UPPERCASE`, `lowercase`, or `Title Case`.
- **Footnotes & Math:** Insert numbered footnotes and LaTeX/Math formulas (`$$...$$`).
- **Complex HTML Preservation:** Preserves `<u>`, `<sub>`, `<sup>`, `<details>`, `<summary>`, and merged-cell `<table>` elements during Markdown conversion.
- **Full GPL Plugin Suite:** Includes `advlist`, `autolink`, `autoresize`, `autosave`, `quickbars`, `searchreplace`, `wordcount`, `charmap`, `emoticons`, `insertdatetime`, `anchor`, `visualblocks`, `table`, `codesample`, and `fullscreen`.

---

## Installation

1. Clone `redmine_tinymce_editor` into `/path/to/redmine/plugins/redmine_tinymce_editor`:
   ```bash
   cd $REDMINE_HOME     # your Redmine home directory (or cd /path/to/redmine )
   git clone https://github.com/Arean82/redmine_tinymce_editor.git
   ```
2. Run plugin migrations (for Presence & Read Receipts; no extra gems or `tinymce-rails` needed):
   ```bash
   cd $REDMINE_HOME     # your Redmine home directory (or cd /path/to/redmine )
   bundle exec rake redmine:plugins:migrate RAILS_ENV=production
   ```
3. Restart Redmine:
   ```bash
   sudo systemctl restart redmine
   ```
4. Enable **Visual Editor** under **Project → Settings → Modules**.
5. Configure global options (Mode Switch Tab, Dark Mode) under **Administration → Plugins → Redmine TinyMCE Editor plugin → Configure**.

---

## Configuration

| Setting | Description |
| :--- | :--- |
| **Mode Switch Tab** | Enables/disables the tab bar to switch between Visual and Markup modes. |
| **Dark Mode** | Applies the dark editor skin (`oxide-dark`) to match dark Redmine themes. |
| **TinyMCE GPL Key** | `license_key: 'gpl'` is preconfigured in `RedmineTinymceEditor.js` for TinyMCE `8.12.0` (no Cloud API key required). |

---

## Development & Testing

For plugin developers running linting or JS unit tests:
```bash
cd $REDMINE_HOME     # your Redmine home directory (or cd /path/to/redmine )
cd plugins/redmine_tinymce_editor
npm install
npm run eslint
npm test
```

---

## Author & Maintainer

- **Arean Narrayan** — [arean@synorastudio.in](mailto:arean@synorastudio.in)  
  GitHub: [@Arean82](https://github.com/Arean82/redmine_tinymce_editor)

---

## License

Distributed under the **GNU General Public License v2.0 (GPL-2.0)**. See [LICENSE](LICENSE) for full details.
