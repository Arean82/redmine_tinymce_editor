# Redmine TinyMCE Editor 1.0.1

Released: 2026-12-11
Redmine: 6.0+ / 7.0+ · TinyMCE: 8.12.0 · Ruby: 3.2+

## Highlights

- **CI/CD**: ESLint, mocha, RuboCop and Redmine plugin unit tests on every push
  and pull request, with per-step logs uploaded as workflow artifacts. CodeQL
  security scanning and weekly Dependabot updates included. Pushing a `v*` tag
  builds the plugin archive and publishes a GitHub release.
- **Localized editor UI**: 61 TinyMCE language packs, plus plugin strings
  translated in `en`, `de`, `fr`, `ja` and `cs` with English fallback.
- **Mention autocomplete that works**: suggestions now come from the plugin's
  own project-scoped `/editor/users` endpoint instead of a Redmine data source
  that no longer exists.
- **Canned responses**: `Title | Content` entries from the plugin settings are
  inserted from a toolbar menu.
- **Collaboration module**: presence (15 s) and read receipts (60 s refresh,
  30-day retention) with pause-on-hidden-tab, CSRF handling and i18n.

## Fixes

- Settings defaults, the optional-feature grid and `enabled_plugins` now take
  effect (the feature grid controls TinyMCE plugins and toolbar buttons).
- Sub-URI installs no longer break image upload (`/uploads.json` was hard-coded).
- The editor writes back to the Redmine textarea on form submit as well as on
  blur; clearing the editor no longer leaves stale markup.
- Wiki-link dialog moved off the legacy `listbox` dialog item; the Math button
  uses the icon that actually exists.
- `redmineformat` no longer rewrites `<pre>` blocks belonging to other editors,
  and its test suite is enabled again.
- Missing records return 404 instead of a blanket 403; authorisation failures
  are explicit.
- Mention notifications fire for description changes, skip users set to *No
  events*, and ignore `@` inside code blocks, inline code and e-mail addresses.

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

## Upgrade notes

- Restart Redmine after deploying. **No new migration** is required; a restart
  is enough for the collaboration cleanup and i18n changes to apply.
- If you run the plugin from source, run `npm install` once before `npm run
  eslint` / `npm test`; the JS suite now loads the vendored TinyMCE build.

## Compatibility

Adds no new dependencies and needs no `tinymce-rails` gem. Presence and read
receipts still require the plugin migrations from 1.0.0.
