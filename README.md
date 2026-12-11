# Redmine TinyMCE Editor

[![Version](https://img.shields.io/badge/version-1.0.1-green.svg)](https://github.com/Arean82/redmine_tinymce_editor)
[![CI](https://github.com/Arean82/redmine_tinymce_editor/actions/workflows/ci.yml/badge.svg)](https://github.com/Arean82/redmine_tinymce_editor/actions/workflows/ci.yml)
[![CodeQL](https://github.com/Arean82/redmine_tinymce_editor/actions/workflows/codeql.yml/badge.svg)](https://github.com/Arean82/redmine_tinymce_editor/actions/workflows/codeql.yml)
[![TinyMCE](https://img.shields.io/badge/TinyMCE-8.12.0-blue.svg)](https://www.tiny.cloud/)
[![Redmine](https://img.shields.io/badge/redmine-%3E%3D6.0.0-blue?logo=redmine&logoColor=%23B32024&labelColor=f0f0f0)](https://www.redmine.org)
[![Ruby](https://img.shields.io/badge/ruby-3.3%20--%204.0-red?logo=ruby&logoColor=white)](https://www.ruby-lang.org)
[![License: GPL v2](https://img.shields.io/badge/License-GPL%20v2-blue.svg)](LICENSE)

*Maintained and developed by **Arean Narrayan** (<arean@synorastudio.in>)*

---

## Overview

**Redmine TinyMCE Editor (`v1.0.1`)** is a self-contained, enterprise-ready WYSIWYG rich-text editor plugin for **Redmine 6.0 and 7.0** (both branches are exercised by CI on every push) powered by **TinyMCE 8.12.0**. It upgrades Redmine's default Textile/Markdown textareas into a modern visual editing experience across issues, helpdesk tickets, notes, and wiki pages—with **zero Node.js/npm build steps required** on installation.

---

## Key Features

### Core Editing & Collaboration
- **Self-Contained TinyMCE 8.12.0:** Pre-built and vendored directly in `assets/javascripts/tinymce/`—end-users do not need `npm` or `bun`.
- **Localized Editor UI:** TinyMCE ships with 61 language packs in `assets/javascripts/tinymce/langs/` (TinyMCE 8.10.2 community set; strings introduced after that release fall back to English) selected from the Redmine interface language, and every plugin-authored string (toolbar tooltips, dialogs, notifications, collaboration bar) is translated through Redmine's i18n in `en`, `de`, `fr`, `ja` and `cs`, falling back to English for other locales.
- **@User Mentions + Email Notifications:** `@login` autocomplete in the editor paired with backend mention parsing and queued `TinymceMentionMailer` notifications on issue create and on note or description changes. Suggestions come from the plugin's own `/editor/users` endpoint, limited to active members of the current project. Mentions inside code blocks/inline code and e-mail addresses are ignored, and users whose notification preference is *No events* are skipped.
- **#Issue References:** `#` and `##` autocomplete querying Redmine's issue data source.
- **Draft Auto-Save (30s):** Automatically saves drafts to `localStorage` every 30 seconds, restores unsaved drafts on reload, and clears on form submit.
- **Real-Time Presence Indicator:** Polls every 15 seconds and shows who is currently viewing the same issue. Polling pauses while the tab is hidden, stops on page unload, and is scoped to the issue the viewer is allowed to read.
- **Read Receipts:** Records and displays the 10 most recent readers of an issue (60-second refresh, 30-day retention), scoped to viewers with read access.
- **Safe Mode Switching:** The visual editor writes back to the Redmine textarea on blur *and* on form submit, so the submitted markup is never stale.
- **Mode-Switching Tabs & Dark Mode:** Toggle between Visual and Markup (Textile/Markdown) modes with built-in `oxide-dark` theme support.
- **Fullscreen Zen Mode:** Distraction-free editing with `fullscreen`.

### Built-In Free Alternatives to Premium Plugins
- **External Paste Cleaning (PowerPaste Equivalent):** Sanitises clipboard HTML from Microsoft Word, Office, Outlook, Google Docs and web pages: drops `<meta>`, `<style>`, `<script>`, `<link>`, `<title>`, `<xml>`, `o:`/`w:`/`v:`/`st1:` elements and all HTML comments, strips `Mso*`/vendor classes and every inline style outside a safe whitelist (`color`, `background-color`, `text-align`, `font-weight`, `font-style`, `text-decoration`, `vertical-align`), removes `id`/`lang`/`dir`/`face`/`size`/`align`/`valign`/`role` and non-image `width`/`height`, unwraps Google Docs' `<b style="font-weight:normal">` wrapper, and unwraps empty `<span>`/`<font>` elements — while preserving paragraphs, lists, links, tables and image dimensions.
- **Checklist:** Inserts a task list — `- [ ]` items that Redmine renders as interactive checkboxes for CommonMark, and a `☐` bullet list for Textile/Markdown where the formatter has no task-list support.
- **Templates:** Ready-to-use **Bug Report**, **Helpdesk Response**, and **Meeting Notes** templates.
- **Canned Responses:** Admin-defined `Title | Content` replies from the plugin settings appear in a toolbar menu and insert their content at the cursor.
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
5. Configure global options (Mode Switch Tab, Dark Mode, feature grid, canned responses) under **Administration → Plugins → Redmine TinyMCE Editor plugin → Configure**.

**Upgrading:** no new migration and no gem changes — replace the plugin
directory and restart Redmine. If you deploy from a git checkout, run
`npm install` once only if you intend to run the JavaScript test suite.

### Compatibility

| Component | Supported | Verified by |
| :--- | :--- | :--- |
| Redmine 7.0.x | ✅ | CI job `Redmine 7.0-stable` |
| Redmine 6.0.x | ✅ | CI job `Redmine 6.0-stable` |
| Ruby 3.3 | ⚠️ | upstream **legacy maintenance** (EOL 2027-03-31 expected) — CI job `Redmine 6.0-stable` |
| Ruby 3.4 | ✅ | upstream normal maintenance — CI job `Redmine 7.0-stable` |
| Ruby 4.0 | ✅ | upstream normal maintenance; Redmine 7.0 requires `>= 3.2.0, < 4.1.0` and Redmine's own CI covers 4.0; **not yet in this plugin's CI matrix** |
| TinyMCE | 8.12.0 (vendored) | `RedmineTinymceEditor.js` |
| Database | any Redmine-supported adapter | plugin stores no adapter-specific SQL |

The plugin contains no version-specific Ruby code: it uses Active Record,
Active Job and Rails hooks only. Ruby 4.0 therefore runs on the same code path
as 3.4, but the compatibility claim for 4.0 rests on Redmine's constraint and
Redmine's own CI rather than on a plugin CI job.

Ruby 3.2 is deliberately not listed: it reached end-of-life on 2026-04-01 and
receives no fixes. Redmine 6.0's Gemfile still accepts `>= 3.2.0`, but the
plugin is only exercised on 3.3 and 3.4, so no support is claimed for 3.2.

---

## Configuration

| Setting | Description |
| :--- | :--- |
| **Mode Switch Tab** | Enables/disables the tab bar to switch between Visual and Markup modes. |
| **Dark Mode** | Applies the dark editor skin (`oxide-dark`) to match dark Redmine themes. |
| **Optional Feature Grid** | Each checkbox controls a real feature: the checked plugins are added to TinyMCE's plugin list and their toolbar buttons are registered. Unchecking `advlist`, `anchor`, `visualblocks`, `charmap`, `emoticons`, `insertdatetime` drops the plugin; unchecking `checklist`, `templates`, `toc`, `footnotes`, `math`, `casechange`, `formatpainter` drops the corresponding toolbar button. `presence` and `read_receipts` additionally gate their server-side polling. |
| **Canned Responses** | One entry per line as `Title \| HTML`. Every entry becomes an item in the editor's *Canned responses* toolbar menu and inserts its HTML at the cursor. |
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

The JS suite loads the `tinymce` engine from the vendored
`assets/javascripts/tinymce/` build, so tests always exercise the same
version that ships to users. Ruby tests live in `test/unit`:

| File | Covers |
| :--- | :--- |
| `tinymce_mention_test.rb` | `@login` parsing: allowed characters, e-mail and code-block exclusion, deduplication |
| `editor_controller_test.rb` | `/editor/*` authorisation: visibility scoping, anonymous and unknown-issue responses, member-scoped user autocomplete |

They run through Redmine's own harness, from the Redmine root:

```bash
cd $REDMINE_HOME
RAILS_ENV=test bin/rails test plugins/redmine_tinymce_editor/test/unit
```

Use the Ruby that Redmine's bundle was installed for; `bundle` from a different
Ruby will report `command not found: rails`.

---

## Continuous Integration & Release

| Workflow | Trigger | What it does |
| :--- | :--- | :--- |
| `CI` | every push / pull request | ESLint, mocha, RuboCop and the plugin's Redmine tests, the latter against **both Redmine 6.0-stable (Ruby 3.3) and 7.0-stable (Ruby 3.4)** (matrix). Each step tees its output to a `.log` file that is uploaded as a workflow artifact, so a failing run can be diagnosed after the fact. |
| `CodeQL` | push to `main`, pull requests, weekly | JavaScript security and quality analysis. |
| `Release` | pushing a `v*` tag | Builds `redmine_tinymce_editor-<version>.zip` and publishes a GitHub release using the matching `CHANGELOG.md` section. |
| Dependabot | weekly | npm, Bundler and GitHub Actions updates. |

To cut a release, update the version in `init.rb`, `package.json` and
`CHANGELOG.md` (and `RELEASE_NOTES.md`), then push an annotated tag:

```bash
git tag -a v1.0.1 -m "v1.0.1"
git push origin v1.0.1
```

---

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for the full history. Version 1.0.1 covers the
settings, localisation, editor-bootstrap, collaboration and security fixes.

## Security

See [SECURITY.md](SECURITY.md) for supported versions, the private reporting
channel and the controls implemented by this plugin.

---

## Author & Maintainer

- **Arean Narrayan** — [arean@synorastudio.in](mailto:arean@synorastudio.in)  
  GitHub: [@Arean82](https://github.com/Arean82/redmine_tinymce_editor)

---

## License

Distributed under the **GNU General Public License v2.0 (GPL-2.0)**. See [LICENSE](LICENSE) for full details.
