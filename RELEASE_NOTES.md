# Redmine TinyMCE Editor 1.0.1

Released: 2026-12-11
Redmine: 6.0.x / 7.0.x (both checked by CI) · TinyMCE: 8.12.0 · Ruby: 3.2+

## Highlights

- **CI/CD**: ESLint, mocha, RuboCop and the plugin's Redmine tests on every push
  and pull request, the last against **both Redmine 6.0-stable and 7.0-stable**.
  Every step tees its output to a log that is uploaded as a workflow artifact.
  CodeQL security scanning and weekly Dependabot updates included. Pushing a
  `v*` tag builds the plugin archive and publishes a GitHub release.
- **Localized editor UI**: 61 TinyMCE language packs, plus plugin strings
  translated in `en`, `de`, `fr`, `ja` and `cs` with English fallback.
- **Mention autocomplete that works**: suggestions now come from the plugin's
  own project-scoped `/editor/users` endpoint instead of a Redmine data source
  that no longer exists.
- **Canned responses**: `Title | Content` entries from the plugin settings are
  inserted from a toolbar menu.
- **Collaboration module**: presence (15 s) and read receipts (60 s refresh,
  30-day retention) with pause-on-hidden-tab, CSRF handling and i18n.

## Fixed

- **The editor could stay hidden.** Building the preview URL dereferenced
  `attr('onclick')` without a null check, so a page whose preview anchor carries
  no inline handler threw a `TypeError` before the step that makes the toolbar
  visible. The lookup now tries the preview tab's `data-url`, then the anchor's
  `onclick`, then the form's own preview tab, and the whole initialiser is
  wrapped so an unexpected failure restores the plain markup editor.
- A malformed attachment token aborted attachment collection; such tokens are
  skipped and attachment ids are parsed with an explicit radix.
- The upload-success handler no longer dereferences the response match or
  `settings.data.name` without guards.
- Settings defaults, the optional-feature grid and `enabled_plugins` now take
  effect (the grid controls TinyMCE plugins and toolbar buttons; the ERB lookup
  used a string key, which is why presence never started).
- Sub-URI installs no longer break image upload (`/uploads.json` was hard-coded).
- The editor writes back to the Redmine textarea on form submit as well as on
  blur; clearing the editor no longer leaves stale markup.
- The in-editor Save button syncs the content before submitting.
- Wiki-link dialog moved off the legacy `listbox` dialog item; the Math button
  uses the icon that actually exists.
- `redmineformat` no longer rewrites `<pre>` blocks belonging to other editors
  and its test suite is enabled again.
- Missing records return 404 instead of a blanket 403; authorisation failures
  are explicit.
- Mention notifications fire for description changes, skip users set to *No
  events*, and ignore `@` inside code blocks, inline code and e-mail addresses.
- Removed the obsolete `.travis.yml` and a stray `Gemfile.lock`; the plugin
  `Gemfile` stays comment-only so Redmine's root Gemfile (which evals every
  `plugins/*/Gemfile`) cannot pick up conflicting pins.

## Changed

- Collaboration cleanup no longer runs a table-wide `DELETE` on every poll:
  expired rows are purged for the current issue each time and the whole tables
  at most once per hour, tracked through `Rails.cache`.

## Security

- `POST /editor/presence` and `POST /editor/read_receipt` resolve the issue via
  `Issue.visible`: they can no longer reveal who is viewing or reading an issue
  the caller may not see, and no longer accept arbitrary issue ids.
- The user autocomplete endpoint is limited to active, visible members of the
  requested project.
- Clipboard HTML is sanitised against a whitelist before it reaches the editor
  (scripts, styles, Office namespace elements, comments and unsafe inline
  styles are removed).
- Locale strings are escaped when injected into inline JavaScript; mention
  logins are validated against Redmine's allowed characters.
- `accept_api_auth` was removed: the `/editor/*` endpoints are internal,
  session-authenticated JSON endpoints, not Redmine's REST API.

## Upgrade notes

- Replace the plugin directory and restart Redmine.
- **No new migration** and no gem changes: the collaboration tables from 1.0.0
  are reused; only retention and scoping logic changed.
- If a page previously showed an empty editor area, it now falls back to the
  normal markup editor and logs the cause to the browser console
  (`redmine_tinymce_editor: init failed`).
- If you run the plugin from source, run `npm install` once before `npm run
  eslint` / `npm test`; the JS suite loads the vendored TinyMCE build.

## Compatibility

Adds no new dependencies and needs no `tinymce-rails` gem. Presence and read
receipts use the plugin migrations from 1.0.0.
