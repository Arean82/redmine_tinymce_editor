# Changelog

All notable changes to **Redmine TinyMCE Editor** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - 2026-12-11

### Added

- **CI/CD pipeline** (`.github/workflows/ci.yml`): ESLint, mocha, RuboCop and
  the plugin's Redmine tests, the latter against **both `6.0-stable` and
  `7.0-stable`** via a matrix. Every command tees its output to a `.log` file
  that is uploaded as a workflow artifact, so a red build can be diagnosed from
  the run without re-running it.
- **Release automation** (`.github/workflows/release.yml`): pushing a `v*` tag
  builds the plugin archive and publishes a GitHub release whose notes are
  extracted from this changelog.
- **CodeQL scanning** for JavaScript on push, pull request and a weekly
  schedule, plus Dependabot updates for npm, Bundler and GitHub Actions.
- **Localized editor UI**: 61 TinyMCE language packs are vendored and selected
  from the Redmine interface language; every plugin-authored string is
  translated through Redmine i18n (`en`, `de`, `fr`, `ja`, `cs`).
- **Canned response menu**: `Title | Content` entries configured in the plugin
  settings are now inserted from a toolbar menu.
- **Ruby tests**: mention parsing (`test/unit/tinymce_mention_test.rb`) and
  collaboration endpoints (`test/unit/editor_collaboration_test.rb`), the latter
  covering visibility scoping, anonymous access, unknown issues and
  member-scoped user autocomplete.
- **Collaboration module** (`RedmineTinymceEditor.Collab`) for presence and read
  receipts, with i18n strings, CSRF handling and pause-on-hidden-tab.

### Changed

- Paste cleaning is now a whitelist sanitiser (Word, Office, Outlook, Google
  Docs and generic web pages) that preserves paragraphs, lists, links, tables
  and image dimensions.
- Mention notifications are delivered through Active Job (`deliver_later`),
  matching Redmine's own mailer behaviour.
- The JavaScript test harness loads the **vendored** TinyMCE build, so tests and
  production can no longer drift apart; the npm `tinymce` dependency was
  dropped and the lockfile kept consistent.
- `package.json` / `package-lock.json` metadata now match the plugin (name,
  author, repository).
- Plugin models inherit `ApplicationRecord`.
- Legacy `tinymce-5`/`tinymce-5-dark` skins and per-skin TypeScript sources were
  removed from the vendored tree; IE11-specific code was dropped.
- Checklist output is formatter-aware: `- [ ]` for CommonMark, `☐` for
  Textile/Markdown where the formatter has no task-list support.
- Collaboration cleanup no longer runs a table-wide `DELETE` on every poll:
  expired rows are purged for the current issue each time and the whole tables
  at most once per hour, tracked through `Rails.cache`.
- Lint gems live only in `gemfiles/ci.gemfile`; the plugin `Gemfile` stays
  comment-only so Redmine's root Gemfile (which evals every
  `plugins/*/Gemfile`) cannot pick up conflicting pins.

### Fixed

- Settings defaults used `settings_*` keys that never matched the stored keys,
  so the mode-switch-tab and dark-mode defaults were ignored.
- The optional feature grid now actually controls TinyMCE plugins and toolbar
  buttons instead of only presence and read receipts.
- `enabled_plugins` was read with a string key in the ERB template, which meant
  presence and read receipts never started.
- Image upload used hard-coded `/uploads.json` and `/attachments/download/...`
  URLs that broke installations served from a sub-URI.
- The Math button requested a non-existent `math` icon.
- The editor textarea is now written back on form submit as well as on blur,
  and clearing the editor no longer leaves stale markup behind.
- The in-editor Save button syncs the content before submitting.
- The wiki-link dialog no longer uses the legacy `listbox` dialog item.
- The table-of-contents notification and all toolbar/dialog strings are now
  translated instead of hard-coded English.
- `@` mention autocomplete now works on Redmine versions that no longer expose
  a `users` auto-complete data source; suggestions come from the plugin's own
  project-scoped endpoint.
- The `redmineformat` plugin no longer normalises `<pre>` blocks belonging to
  other editors on the page, and its test suite is enabled again.
- Ruby error handling no longer converts every exception into a `403`; missing
  records surface as `404` and authorisation failures are explicit.
- Read receipts are purged after 30 days and both collaboration tables are
  deleted together with their issue or user.
- Mention notifications now also fire when the issue description changes, skip
  users whose notification preference is *No events*, and ignore `@` inside
  code blocks, inline code and e-mail addresses.
- **The editor could stay hidden.** Building the preview URL dereferenced
  `attr('onclick')` without a null check, so a page whose preview anchor had no
  inline handler threw a `TypeError` before the step that makes the toolbar
  visible. The lookup now checks the preview tab, the anchor's `onclick` and the
  form's own preview tab in turn, and the whole initialiser is wrapped so any
  unexpected failure restores the plain markup editor instead of hiding it.
- A malformed attachment token aborted attachment collection; such tokens are
  skipped, and attachment ids are parsed with an explicit radix.
- The upload-success handler no longer dereferences the response match or
  `settings.data.name` without guards.
- Removed the obsolete `.travis.yml`, which ran `bundle exec rubocop` against a
  plugin `Gemfile` that declares no gems, and removed a stray `Gemfile.lock`.

### Security

- `POST /editor/presence` and `POST /editor/read_receipt` now resolve the issue
  through `Issue.visible`, so they can no longer disclose who is viewing or
  reading an issue the caller is not allowed to see, and they no longer accept
  arbitrary issue ids.
- The user autocomplete endpoint is restricted to active, visible members of the
  requested project (previously public projects searched all users).
- Clipboard HTML is sanitised before it reaches the editor: scripts, styles,
  Office namespace elements, comments and non-whitelisted inline styles are
  removed.
- Locale strings are escaped when injected into inline JavaScript, and mention
  logins are validated against Redmine's allowed login character set.
- All collaboration requests carry the Rails CSRF token.
- `accept_api_auth` was removed from the editor controller: the `/editor/*`
  endpoints are internal, session-authenticated JSON endpoints, not Redmine's
  REST API, and no longer accept API-key authentication.

## [1.0.0] - 2026-11-28

### Added

- Initial release: TinyMCE 8.12.0 vendored editor with visual/markup mode
  switching, Textile and Markdown conversion, attachment and image handling,
  wiki-link dialog, draft autosave, `@` mentions, `#`/`##` issue references,
  presence, read receipts, dark mode and per-project enabling.
