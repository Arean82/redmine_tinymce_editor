TINYMCE_EDITOR_DEFAULT_SETTINGS = {
  visual_editor_mode_switch_tab: '',
  visual_editor_dark_mode: '',
  canned_responses: [
    'Acknowledge Ticket | <p>Hello,</p>' \
    '<p>Thank you for reaching out. We have received your ticket and are looking into it.</p>',
    'Request More Info | <p>Hello,</p>' \
    '<p>Could you please share screenshots or steps to reproduce this issue?</p>',
    'Ticket Resolved | <p>Hello,</p>' \
    '<p>This issue has been resolved. Please let us know if you need anything else.</p>'
  ].join("\n"),
  enabled_plugins: %w[
    advlist checklist templates toc footnotes math anchor visualblocks
    presence read_receipts casechange formatpainter charmap emoticons insertdatetime
  ]
}.freeze

Redmine::Plugin.register :redmine_tinymce_editor do
  name 'Redmine TinyMCE Editor plugin'
  author 'Arean Narrayan'
  description 'Redmine TinyMCE / WYSIWYG text editor'
  version '1.0.1'
  url 'https://github.com/Arean82/redmine_tinymce_editor'
  author_url 'https://github.com/Arean82'
  requires_redmine version_or_higher: '6.0.0'

  project_module :visual_editor do
    permission :use_visual_editor, { redmine_tinymce_editor: [] },
               public: true, require: :member
  end

  settings default: TINYMCE_EDITOR_DEFAULT_SETTINGS, partial: 'redmine_tinymce_editor/setting'
end

require File.expand_path('lib/redmine_tinymce_editor', __dir__)
