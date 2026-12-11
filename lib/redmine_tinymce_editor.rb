require File.expand_path('redmine_tinymce_editor/associations', __dir__)

# Redmine WYSIWYG Editor hook listener
class RedmineTinymceEditor < Redmine::Hook::ViewListener
  render_on :view_layouts_base_html_head,
            partial: 'redmine_tinymce_editor/redmine_tinymce_editor_partial'

  def controller_issues_new_after_save(context = {})
    issue = context[:issue]
    return unless issue

    notify_mentions(issue.description, issue, User.current)
  end

  def controller_issues_edit_after_save(context = {})
    issue = context[:issue]
    return unless issue

    journal = context[:journal]
    texts = []
    texts << journal.notes if journal&.notes.present?
    texts << issue.description if issue.saved_change_to_description?

    notify_mentions(texts.join("\n\n"), issue, User.current)
  end

  private

  def notify_mentions(text, issue, author)
    return if text.blank? || author.nil?

    logins = extract_mention_logins(text)
    return if logins.empty?

    User.active.where(login: logins).find_each do |user|
      next if user.id == author.id
      next if user.mail.blank?
      next if user.mail_notification == 'none'

      TinymceMentionMailer.mention_notification(user, issue, author).deliver_later
    end
  end

  # Logins are limited to [A-Za-z0-9_.-] by Redmine. Mentions inside code
  # blocks, inline code or e-mail addresses are ignored.
  def extract_mention_logins(text)
    plain = text.gsub(%r{<(?:pre|code)\b[^>]*>.*?</(?:pre|code)>}m, ' ')
                .gsub(/`[^`\n]*`/, ' ')

    logins = []
    plain.scan(/(?<![A-Za-z0-9_.\-@])@([A-Za-z0-9_.\-]+)/) do |match|
      login = match.first.sub(/[.\-]+\z/, '')
      logins << login unless login.empty?
    end
    logins.uniq
  end
end

Rails.configuration.to_prepare do
  unless Issue.include?(TinymceEditor::IssueAssociations)
    Issue.include(TinymceEditor::IssueAssociations)
  end
  unless User.include?(TinymceEditor::UserAssociations)
    User.include(TinymceEditor::UserAssociations)
  end
end
