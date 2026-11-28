class CreateTinymceTrackingTables < ActiveRecord::Migration[6.1]
  def change
    create_table :tinymce_presences do |t|
      t.integer :issue_id, null: false
      t.integer :user_id, null: false
      t.datetime :last_seen_at, null: false
    end
    add_index :tinymce_presences, [:issue_id, :user_id], unique: true

    create_table :tinymce_read_receipts do |t|
      t.integer :issue_id, null: false
      t.integer :user_id, null: false
      t.datetime :last_read_at, null: false
    end
    add_index :tinymce_read_receipts, [:issue_id, :user_id], unique: true
  end
end
