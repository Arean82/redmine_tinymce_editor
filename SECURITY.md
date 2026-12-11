# Security Policy

## Supported versions

| Version | Supported |
| ------- | --------- |
| 1.0.x   | ✅        |
| < 1.0   | ❌        |

The `1.0.x` line is exercised by CI against both Redmine `6.0-stable` and
`7.0-stable`.

## Reporting a vulnerability

Please **do not** open a public issue for security problems.

- Email: [arean@synorastudio.in](mailto:arean@synorastudio.in)
- Or use GitHub's *Report a vulnerability* form on the repository's **Security**
  tab (private advisory).

Include the affected version, the Redmine version, reproduction steps and the
impact you observed. You can expect an acknowledgement within 7 days and a
remediation plan within 30 days. Credit is given in the release notes unless you
ask to stay anonymous.

## Scope

The plugin runs inside a Redmine application; Redmine itself is out of scope.
In scope:

- The `/editor/*` endpoints (`users`, `projects`, `wikis`, `presence`,
  `read_receipt`) and their authorisation.
- The HTML sanitisation applied to pasted clipboard content.
- The JavaScript that renders editor content, dialogs and the collaboration bar.
- Mention parsing and notification delivery.

## Security controls in this plugin

- Every collaboration request resolves the issue through `Issue.visible`, so
  presence and read receipts never disclose activity on issues the caller
  cannot read.
- The user autocomplete endpoint only returns active, visible members of the
  requested project.
- All collaboration requests are POSTs carrying the Rails CSRF token.
- Clipboard HTML is sanitised against a whitelist before being inserted.
- Locale strings injected into inline JavaScript are escaped with `j`, and JSON
  payloads are emitted with HTML-escaped entities.
- Mention logins are validated against Redmine's allowed login characters, and
  notifications skip users whose preference is *No events*.
- No secrets, API keys or credentials are stored in the repository; the editor
  uses TinyMCE's `license_key: 'gpl'`.

## Dependency and code scanning

- CodeQL runs on every push to `main`, on pull requests and weekly.
- Dependabot proposes updates for npm, Bundler and GitHub Actions.
- CI runs ESLint, RuboCop and the JavaScript/Ruby test suites.

Security-relevant changes are listed under the **Security** heading of
[CHANGELOG.md](CHANGELOG.md).
