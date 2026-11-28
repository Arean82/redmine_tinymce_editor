# Redmine WYSIWYG Editor hook listener
class RedmineWysiwygEditor < Redmine::Hook::ViewListener
  render_on :view_layouts_base_html_head,
            partial: 'redmine_wysiwyg_editor/redmine_wysiwyg_editor_partial'

  def controller_issues_new_after_save(context = {})
    issue = context[:issue]
    return unless issue

    notify_mentions(issue.description, issue, User.current)
  end

  def controller_issues_edit_after_save(context = {})
    issue = context[:issue]
    journal = context[:journal]
    return unless issue

    text = journal ? journal.notes : issue.description
    notify_mentions(text, issue, User.current)
  end

  private

  def notify_mentions(text, issue, author)
    return if text.blank?

    logins = extract_mention_logins(text)
    return if logins.empty?

    User.active.where(login: logins).find_each do |user|
      next if user.id == author.id || user.mail.blank?

      TinymceMentionMailer.mention_notification(user, issue, author).deliver_now
    end
  end

  def extract_mention_logins(text)
    allowed = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_.-'
    logins = []
    parts = text.split('@')
    parts.drop(1).each do |part|
      login = +''
      part.each_char do |ch|
        break unless allowed.include?(ch)

        login << ch
      end
      logins << login unless login.empty?
    end
    logins.uniq
  end
end
