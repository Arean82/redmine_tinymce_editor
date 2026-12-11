# Notifies users that they were mentioned in an issue.
class TinymceMentionMailer < Mailer
  def mention_notification(user, issue, author)
    @user = user
    @issue = issue
    @author = author
    @issue_url = url_for(controller: 'issues', action: 'show', id: issue)
    mail(
      to: user.mail,
      subject: "[#{issue.project.name} - #{issue.tracker.name} ##{issue.id}] You were mentioned by #{author.name}"
    )
  end
end
