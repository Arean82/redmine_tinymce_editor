# Redmine TinyMCE Editor

[![Version](https://img.shields.io/badge/version-1.0.0-green.svg)](https://github.com/Arean82/redmine_tinymce_editor)
[![Redmine](https://img.shields.io/badge/redmine->=6.0.0-blue?logo=redmine&logoColor=%23B32024&labelColor=f0f0f0)](https://www.redmine.org)
[![Ruby](https://img.shields.io/badge/ruby->=3.2-red?logo=ruby&logoColor=white)](https://www.ruby-lang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

*Maintained and developed by **Arean Narrayan** (<arean@synorastudio.in>)*

---

## Overview

**Redmine TinyMCE Editor (`v1.0.0`)** is an enterprise-ready WYSIWYG rich-text editor plugin for **Redmine 6.0+ & 7.0+**. It upgrades Redmine's default Textile/Markdown textareas into a modern visual editing experience across issues, notes, and wiki pages—complete with instant mode-switching tabs, dark mode support, and per-project module permissions.

---

## Key Features

- **Visual Rich-Text Editing:** Clean WYSIWYG toolbar for formatting headings, lists, tables, code blocks, links, and inline images.
- **Mode-Switching Tabs:** Seamlessly toggle between Visual Editor and raw Redmine markup (Textile/Markdown) without losing content.
- **Dark Mode Support:** Built-in dark theme support for modern Redmine themes.
- **Per-Project Module & Permissions:** Enable or disable the **Visual Editor** module per project and control access via `use_visual_editor` role permissions.
- **Zero-Migration Setup:** Pure asset & hook integration—no database migrations required.

---

## Installation

1. Clone or place `redmine_tinymce_editor` in `/path/to/redmine/plugins/redmine_tinymce_editor`:
   ```bash
   cd /path/to/redmine/plugins
   git clone https://github.com/Arean82/redmine_tinymce_editor.git
   ```
2. Restart Redmine.
3. Enable **Visual Editor** under **Project → Settings → Modules**.
4. Configure global options (Mode Switch Tab, Dark Mode) under **Administration → Plugins → Redmine TinyMCE Editor plugin → Configure**.

---

## Configuration

| Setting | Description |
| :--- | :--- |
| **Mode Switch Tab** | Enables/disables the tab bar to switch between Visual and Markup modes. |
| **Dark Mode** | Applies the dark editor skin to match dark Redmine themes. |

---

## Author & Maintainer

- **Arean Narrayan** — [arean@synorastudio.in](mailto:arean@synorastudio.in)  
  GitHub: [@Arean82](https://github.com/Arean82/redmine_tinymce_editor)

---

## License

Distributed under the **MIT License**. See [LICENSE](LICENSE) for full details.
