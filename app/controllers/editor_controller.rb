# Serves the JSON endpoints used by the editor JavaScript. These are internal
# session-authenticated endpoints, not part of Redmine's REST API.
class EditorController < ApplicationController
  AUTOCOMPLETE_NUM_MAX = 10
  AVATAR_SIZE = 16
  PRESENCE_TTL = 45.seconds
  READ_RECEIPT_TTL = 30.days
  READ_RECEIPT_LIMIT = 10
  GLOBAL_PURGE_INTERVAL = 1.hour
  GLOBAL_PURGE_CACHE_KEY = 'redmine_tinymce_editor/last_global_purge'.freeze

  def users
    project = Project.find(params[:project])
    return render_error(status: 403) unless authorized?(project)

    users = project.users.active.visible.sorted.like(params[:q].to_s)
                   .where.not(id: params[:exclude])
                   .limit(AUTOCOMPLETE_NUM_MAX).to_a

    render json: users.map { |user|
      {
        id: user.id.to_s,
        login: user.login.to_s,
        name: user.name.to_s,
        label: user.name.to_s,
        avatar: avatar_image_tag(user)
      }
    }
  end

  def projects
    render json: Project.visible.sorted.map { |proj|
      {
        id: proj.id.to_s,
        identifier: proj.identifier.to_s,
        name: proj.name.to_s
      }
    }
  end

  def wikis
    project = Project.find(params[:project_id])
    return render_error(status: 403) unless authorized?(project)

    wiki = project.wiki
    return render(json: []) unless wiki && User.current.allowed_to?(:view_wiki_pages, project)

    pages = wiki.pages.reorder("#{WikiPage.table_name}.title")

    render json: pages.map { |p|
      {
        title: p.title.to_s
      }
    }
  end

  def presence
    issue = visible_issue(params[:issue_id])
    return render(json: { users: [] }) unless issue

    now = Time.current
    record = TinymcePresence.find_or_initialize_by(issue_id: issue.id, user_id: User.current.id)
    record.last_seen_at = now
    record.save!

    TinymcePresence.where(issue_id: issue.id)
                   .where('last_seen_at < ?', now - PRESENCE_TTL).delete_all
    purge_expired_collaboration_rows(now)

    active = TinymcePresence.includes(:user).where(issue_id: issue.id).where.not(user_id: User.current.id)
    users = active.filter_map { |p| p.user ? { id: p.user.id, name: p.user.name } : nil }

    render json: { users: users }
  end

  def read_receipt
    issue = visible_issue(params[:issue_id])
    return render(json: { readers: [] }) unless issue

    now = Time.current
    record = TinymceReadReceipt.find_or_initialize_by(issue_id: issue.id, user_id: User.current.id)
    record.last_read_at = now
    record.save!

    TinymceReadReceipt.where(issue_id: issue.id)
                      .where('last_read_at < ?', now - READ_RECEIPT_TTL).delete_all
    purge_expired_collaboration_rows(now)

    receipts = TinymceReadReceipt.includes(:user)
                                 .where(issue_id: issue.id)
                                 .order(last_read_at: :desc)
                                 .limit(READ_RECEIPT_LIMIT)
    readers = receipts.filter_map do |r|
      r.user ? { id: r.user.id, name: r.user.name, last_read_at: r.last_read_at.iso8601 } : nil
    end

    render json: { readers: readers }
  end

  # Collaborators may only see (and record) activity on issues they can read.
  def visible_issue(issue_id)
    id = issue_id.to_i
    return nil if id <= 0 || User.current.anonymous?

    Issue.visible.find_by(id: id)
  end

  # Stale rows are removed for the current issue on every poll, and table-wide
  # at most once per GLOBAL_PURGE_INTERVAL so polling never turns into a
  # full-table DELETE on each request.
  def purge_expired_collaboration_rows(now = Time.current)
    last_run = Rails.cache.read(GLOBAL_PURGE_CACHE_KEY).to_i

    return if last_run.positive? && (now.to_i - last_run) < GLOBAL_PURGE_INTERVAL.to_i

    TinymcePresence.where('last_seen_at < ?', now - PRESENCE_TTL).delete_all
    TinymceReadReceipt.where('last_read_at < ?', now - READ_RECEIPT_TTL).delete_all
    Rails.cache.write(GLOBAL_PURGE_CACHE_KEY, now.to_i)
  end

  def authorized?(project)
    User.current.allowed_to?({ controller: 'projects', action: 'show' },
                             project)
  end

  def avatar_image_tag(user)
    avtr = view_context.avatar(user, size: AVATAR_SIZE.to_s)

    avtr.presence ||
      view_context.image_tag('default.png',
                             plugin: 'redmine_tinymce_editor',
                             size: AVATAR_SIZE.to_s, class: 'gravatar')
  end
end
