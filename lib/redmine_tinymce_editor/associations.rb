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
