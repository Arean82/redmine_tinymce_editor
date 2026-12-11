# Tracks when a user last read an issue.
class TinymceReadReceipt < ApplicationRecord
  belongs_to :issue
  belongs_to :user
end
