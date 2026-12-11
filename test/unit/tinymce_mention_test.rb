require File.expand_path('../test_helper', __dir__)

class TinymceMentionTest < ActiveSupport::TestCase
  def setup
    # Redmine hook listeners include Singleton, so #new is private.
    @hook = RedmineTinymceEditor.instance
  end

  def logins(text)
    @hook.send(:extract_mention_logins, text)
  end

  def test_extracts_plain_mention
    assert_equal %w[jsmith], logins('Hello @jsmith, please have a look')
  end

  def test_extracts_login_with_allowed_characters
    assert_equal %w[first.last-name_1], logins('cc @first.last-name_1.')
  end

  def test_ignores_email_addresses
    assert_equal [], logins('write to someone@example.com about it')
  end

  def test_ignores_inline_code
    assert_equal [], logins('use `@jsmith` literally')
  end

  def test_ignores_code_blocks
    assert_equal [], logins('<pre><code>@jsmith</code></pre>')
  end

  def test_ignores_double_at_sign
    assert_equal [], logins('@@jsmith')
  end

  def test_deduplicates_repeated_mentions
    assert_equal %w[jsmith], logins('@jsmith and @jsmith again')
  end

  def test_trims_trailing_punctuation
    assert_equal %w[jsmith], logins('ping @jsmith, thanks')
  end

  def test_returns_empty_for_plain_text
    assert_equal [], logins('no mentions here')
  end
end
