# Editor controller
class EditorController < ApplicationController
  accept_api_auth :users, :projects, :wikis, :presence, :read_receipt
  TERM_LEN_PUB_PROJ_MIN = 2
  AUTOCOMPLETE_NUM_MAX = 10
  AVATAR_SIZE = 16

  def users
    term = params[:q] || ''

    proj = Project.find(params[:project])

    raise unless authorized?(proj)

    is_public = proj.is_public && (term.length >= TERM_LEN_PUB_PROJ_MIN)
    scope = is_public ? User.all : proj.users

    users = scope.active.visible.sorted.like(term)
                 .where.not(id: params[:exclude])
                 .limit(AUTOCOMPLETE_NUM_MAX).to_a

    render json: users.map { |user|
      {
        label: user.name.to_s,
        id: user.id.to_s,
        avatar: avatar_image_tag(user)
      }
    }
  rescue StandardError
    render_error status: 403
  end

  def projects
    render json: Project.visible.sorted.map { |proj|
      {
        id: proj.id.to_s,
        identifier: proj.identifier.to_s,
        name: proj.name.to_s
      }
    }
  rescue StandardError
    render_error status: 403
  end

  def wikis
    proj = Project.find(params[:project_id])

    raise unless authorized?(proj)

    pages = proj.wiki.pages.reorder("#{WikiPage.table_name}.title")

    render json: pages.map { |p|
      {
        title: p.title.to_s
      }
    }
  rescue StandardError
    render_error status: 403
  end

  def presence
    issue_id = params[:issue_id].to_i
    return render(json: { users: [] }) if issue_id <= 0 || User.current.anonymous?

    now = Time.current
    record = TinymcePresence.find_or_initialize_by(issue_id: issue_id, user_id: User.current.id)
    record.last_seen_at = now
    record.save!

    TinymcePresence.where('last_seen_at < ?', now - 45.seconds).delete_all
    active = TinymcePresence.includes(:user).where(issue_id: issue_id).where.not(user_id: User.current.id)
    users = active.filter_map { |p| p.user ? { id: p.user.id, name: p.user.name } : nil }

    render json: { users: users }
  end

  def read_receipt
    issue_id = params[:issue_id].to_i
    return render(json: { readers: [] }) if issue_id <= 0 || User.current.anonymous?

    now = Time.current
    record = TinymceReadReceipt.find_or_initialize_by(issue_id: issue_id, user_id: User.current.id)
    record.last_read_at = now
    record.save!

    receipts = TinymceReadReceipt.includes(:user).where(issue_id: issue_id).order(last_read_at: :desc).limit(10)
    readers = receipts.filter_map do |r|
      r.user ? { id: r.user.id, name: r.user.name, last_read_at: r.last_read_at.iso8601 } : nil
    end

    render json: { readers: readers }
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
