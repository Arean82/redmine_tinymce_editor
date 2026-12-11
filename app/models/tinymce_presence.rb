# Tracks which users are currently viewing an issue.
class TinymcePresence < ApplicationRecord
  belongs_to :issue
  belongs_to :user
end
