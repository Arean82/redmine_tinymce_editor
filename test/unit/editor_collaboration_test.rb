require File.expand_path('../test_helper', __dir__)

# Covers the authorisation rules of the collaboration endpoints: a user may
# only record and read activity for issues they are allowed to see.
class EditorCollaborationTest < Redmine::ControllerTest
  def setup
    super
    User.current = nil
  end

  def json_body
    ActiveSupport::JSON.decode(response.body)
  end

  def test_presence_records_for_visible_issue
    @request.session[:user_id] = 2 # jsmith, member of the public project

    post :presence, params: { issue_id: 1 }

    assert_response :success
    assert_equal 'application/json', response.media_type
    assert TinymcePresence.exists?(issue_id: 1, user_id: 2)
  end

  def test_presence_ignores_issue_from_invisible_private_project
    @request.session[:user_id] = 3 # dlopper, not a member of the private project

    post :presence, params: { issue_id: 4 }

    assert_response :success
    assert_equal [], json_body['users']
    assert_not TinymcePresence.exists?(issue_id: 4)
  end

  def test_presence_returns_empty_for_anonymous_user
    post :presence, params: { issue_id: 1 }

    assert_response :success
    assert_equal [], json_body['users']
    assert_equal 0, TinymcePresence.where(issue_id: 1).count
  end

  def test_presence_returns_empty_for_unknown_issue
    @request.session[:user_id] = 2

    post :presence, params: { issue_id: 0 }

    assert_response :success
    assert_equal [], json_body['users']
  end

  def test_presence_lists_other_viewers_only
    @request.session[:user_id] = 2
    TinymcePresence.create!(issue_id: 1, user_id: 3, last_seen_at: Time.current)
    TinymcePresence.create!(issue_id: 1, user_id: 1, last_seen_at: Time.current)

    post :presence, params: { issue_id: 1 }

    assert_response :success
    assert_equal [1, 3], json_body['users'].map { |u| u['id'] }.sort
  end

  def test_read_receipt_records_for_visible_issue
    @request.session[:user_id] = 2

    post :read_receipt, params: { issue_id: 1 }

    assert_response :success
    assert_equal 'application/json', response.media_type
    assert TinymceReadReceipt.exists?(issue_id: 1, user_id: 2)
  end

  def test_read_receipt_ignores_issue_from_invisible_private_project
    @request.session[:user_id] = 3

    post :read_receipt, params: { issue_id: 4 }

    assert_response :success
    assert_equal [], json_body['readers']
    assert_not TinymceReadReceipt.exists?(issue_id: 4)
  end

  def test_read_receipt_returns_empty_for_anonymous_user
    post :read_receipt, params: { issue_id: 1 }

    assert_response :success
    assert_equal [], json_body['readers']
  end

  def test_users_autocomplete_is_limited_to_project_members
    @request.session[:user_id] = 2

    get :users, params: { project: 1, q: '' }

    assert_response :success
    ids = ActiveSupport::JSON.decode(response.body).map { |u| u['id'].to_i }

    # Members of the project are returned ...
    assert_includes ids, 3
    # ... the administrator, who is not a member, is not.
    assert_not_includes ids, 1
  end

  def test_users_autocomplete_requires_project_visibility
    @request.session[:user_id] = 3

    get :users, params: { project: 2, q: '' }

    assert_response :forbidden
  end
end
