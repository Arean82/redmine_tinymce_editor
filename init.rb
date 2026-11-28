Redmine::Plugin.register :redmine_tinymce_editor do
  name 'Redmine TinyMCE Editor plugin'
  author 'Arean Narrayan'
  description 'Redmine TinyMCE / WYSIWYG text editor'
  version '1.0.0'
  url 'https://github.com/Arean82/redmine_tinymce_editor'
  author_url 'https://github.com/Arean82'
  requires_redmine version_or_higher: '6.0.0'

  project_module :visual_editor do
    permission :use_visual_editor, { redmine_tinymce_editor: [] },
               public: true, require: :member
  end

  settings default: {
             settings_visual_editor_mode_switch_tab: '',
             settings_visual_editor_dark_mode: '',
             enabled_plugins: %w[
               advlist checklist templates toc footnotes math anchor visualblocks
               presence read_receipts casechange formatpainter charmap emoticons insertdatetime
             ]
           },
           partial: 'redmine_tinymce_editor/setting'
end

require File.expand_path('lib/redmine_tinymce_editor', __dir__)
