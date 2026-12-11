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
    plain.scan(/(?<![A-Za-z0-9_.@-])@([A-Za-z0-9_.-]+)/) do |match|
      login = match.first.sub(/[.-]+\z/, '')
      logins << login unless login.empty?
    end
    logins.uniq
  end
end

# Mixins that delete collaboration rows together with the owning record.
# Defined in this file on purpose: the plugin's lib directory is registered as
# a Zeitwerk root, so a separate lib/redmine_tinymce_editor/associations.rb
# would have to define RedmineTinymceEditor::Associations and eager loading
# fails when the constant does not match the path.
module TinymceEditor
  # Removes collaboration rows when the owning issue is destroyed.
  module IssueAssociations
    def self.included(base)
      base.class_eval do
        has_many :tinymce_presences, dependent: :delete_all, inverse_of: :issue
        has_many :tinymce_read_receipts, dependent: :delete_all, inverse_of: :issue
      end
    end
  end

  # Removes collaboration rows when the owning user is destroyed.
  module UserAssociations
    def self.included(base)
      base.class_eval do
        has_many :tinymce_presences, dependent: :delete_all, inverse_of: :user
        has_many :tinymce_read_receipts, dependent: :delete_all, inverse_of: :user
      end
    end
  end
end

Rails.configuration.to_prepare do
  Issue.include(TinymceEditor::IssueAssociations) unless Issue.include?(TinymceEditor::IssueAssociations)
  User.include(TinymceEditor::UserAssociations) unless User.include?(TinymceEditor::UserAssociations)
end
