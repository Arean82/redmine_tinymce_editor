(function(root, factory) {
  if (typeof exports === 'object') {
    module.exports = factory(require('jquery'),
                             require('rwe-to-textile'),
                             require('turndown'),
                             require('rwe-turndown-plugin-gfm'),
                             {});
  } else {
    var tt = (typeof toTextile !== 'undefined') ? toTextile : null;
    var td = (typeof TurndownService !== 'undefined') ? TurndownService : null;
    var gfm = (typeof turndownPluginGfm !== 'undefined') ? turndownPluginGfm : null;

    root.RedmineTinymceEditor = factory($, tt, td, gfm, navigator);
  }
}(this, function($, toTextile, TurndownService, turndownPluginGfm, navigator) {

var RedmineTinymceEditor = function(jstEditor, previewUrl) {
  this._jstEditor = jstEditor;
  this._previewUrl = previewUrl;
  this._postInit = function() {};

  this._prefix = '/';
  this._format = 'textile';
  this._language = 'en';
  this._i18n = {
    textile: 'Textile',
    markdown: 'Markdown',
    visual: 'Visual editor',
    preview: 'Preview',
    project: 'Project',
    page: 'Page',
    text: 'Text',
    mainPage: 'Main page',
    insertWikiLink: 'Insert Wiki link',
    ok: 'OK',
    cancel: 'Cancel',
    insert: 'Insert',
    save: 'Submit / Save',
    code: 'Code',
    toc: 'Table of Contents',
    tocEmpty: 'No headings found to generate a table of contents.',
    caseChange: 'Case change',
    upperCase: 'UPPERCASE',
    lowerCase: 'lowercase',
    titleCase: 'Title Case',
    checklist: 'Checklist',
    taskItem: 'Task item',
    template: 'Insert template',
    templateBug: 'Bug report',
    templateHelpdesk: 'Helpdesk response',
    templateMeeting: 'Meeting notes',
    formatPainter: 'Format painter',
    footnote: 'Insert footnote',
    footnoteText: 'Footnote text',
    math: 'Insert math / formula',
    mathExpression: 'LaTeX / math expression',
    draftRestored: 'Restored unsaved draft from local auto-save.',
    cannedResponses: 'Canned responses'
  };

  this._project = {};

  this._attachment = {};
  this._attachmentUploader = function() { return false; };
  this._attachmentUploading = {};

  this._htmlTagAllowed = false;

  this._enabledPlugins = null;

  this._cannedResponses = [];

  this._defaultModeKey = 'redmine-tinymce-editor-mode';

  this._iOS = /iP(hone|(o|a)d)/.test(navigator.userAgent);

  this._cache = {};
};

RedmineTinymceEditor.prototype.setPostInitCallback = function(func) {
  this._postInit = func;
};

RedmineTinymceEditor.prototype.setPrefixPath = function(path) {
  this._prefix = path + (path.endsWith('/') ? '' : '/');
};

RedmineTinymceEditor.prototype.setFormat = function(format) {
  this._format = format;
};

RedmineTinymceEditor.prototype.setLanguage = function(lang) {
  var LANG_RM2TINY = {
    'ar': 'ar',
    'az': 'az',
    'bg': 'bg-BG',
    'bs': 'bs',
    'ca': 'ca',
    'cs': 'cs',
    'da': 'da',
    'de': 'de',
    'el': 'el',
    'es': 'es',
    'es-PA': 'es',
    'et': 'et',
    'eu': 'eu',
    'fa': 'fa',
    'fi': 'fi',
    'fr': 'fr-FR',
    'gl': 'gl',
    'he': 'he-IL',
    'hr': 'hr',
    'hu': 'hu-HU',
    'id': 'id',
    'it': 'it',
    'ja': 'ja',
    'ko': 'ko-KR',
    'lt': 'lt',
    'lv': 'lv',
    'nl': 'nl',
    'no': 'nb-NO',
    'pl': 'pl',
    'pt': 'pt-PT',
    'pt-BR': 'pt-BR',
    'ro': 'ro',
    'ru': 'ru',
    'sk': 'sk',
    'sl': 'sl-SI',
    'sq': 'sq',
    'sr': 'sr',
    'sr-YU': 'sr',
    'sv': 'sv-SE',
    'ta-IN': 'ta',
    'th': 'th-TH',
    'tr': 'tr',
    'uk': 'uk',
    'vi': 'vi',
    'zh': 'zh-CN',
    'zh-TW': 'zh-TW'
  };

  this._language = (lang in LANG_RM2TINY) ? LANG_RM2TINY[lang] : 'en';
};

RedmineTinymceEditor.prototype.setI18n = function(data) {
  var self = this;

  if (!data) return;

  Object.keys(data).forEach(function(key) {
    if (data[key] !== null && data[key] !== undefined && data[key] !== '') {
      self._i18n[key] = data[key];
    }
  });
};

RedmineTinymceEditor.prototype._i18nText = function(key, replacements) {
  var text = this._i18n[key] || key;

  Object.keys(replacements || {}).forEach(function(name) {
    text = text.split('%{' + name + '}').join(replacements[name]);
  });

  return text;
};

RedmineTinymceEditor.prototype.setAttachments = function(files) {
  var self = this;
  var attachment = {};

  files.forEach(function(file) {
    var id = self._attachment[file.name];

    if (!id || (file.id >= id)) attachment[file.name] = file.id;

    self._attachmentCallback(file.name, file.id);
  });

  self._attachment = attachment;
};

RedmineTinymceEditor.prototype.setAttachmentUploader = function(handler) {
  this._attachmentUploader = handler;
};

RedmineTinymceEditor.prototype.setHtmlTagAllowed = function(isAllowed) {
  this._htmlTagAllowed = isAllowed;
};

RedmineTinymceEditor.prototype.setProject = function(id, key) {
  this._project = {id: id, key: key};
};

RedmineTinymceEditor.prototype.setAutocomplete = function(enabled) {
  this._autocomplete = enabled;
};

RedmineTinymceEditor.prototype.setTabModeSwitch = function(isTab) {
  this._tabModeSwitch = isTab;
};

RedmineTinymceEditor.prototype.setDarkMode = function(isDarkMode) {
  this._darkMode = isDarkMode;
};

RedmineTinymceEditor.prototype.setEnabledPlugins = function(plugins) {
  this._enabledPlugins = Array.isArray(plugins) ? plugins : null;
};

RedmineTinymceEditor.prototype.setCannedResponses = function(responses) {
  this._cannedResponses = Array.isArray(responses) ? responses : [];
};

RedmineTinymceEditor.prototype.init = function(editorSetting) {
  var self = this;

  var container = self._jstEditor.parent();

  if (container.find('.wysiwyg-editor').length > 0) return false;

  var editorHtml = '<div class="wysiwyg-editor"><div></div></div>';

  var previewHtml = '<div class="wysiwyg-editor-preview wiki"></div>';

  var modeTabHtml = self._tabModeSwitch ? '' :
      '<div class="wysiwyg-editor-tab"><ul>' +
      '<li><a href="#" data-type="text" class="active">' +
      self._i18n[self._format] + '</a></li>' +
      '<li><a href="#" data-type="visual">' +
      self._i18n.visual + '</a></li>' +
      '<li><a href="#" data-type="preview">' +
      self._i18n.preview + '</a></li>' +
      '</ul></div>';

  self._jstEditorTextArea = self._jstEditor.find('textarea');

  self._jstEditorTextArea.after(previewHtml);
  self._jstEditor.after(editorHtml + modeTabHtml);

  self._visualEditor = container.find('.wysiwyg-editor').hide();
  self._preview = container.find('.wysiwyg-editor-preview').hide();
  self._modeTab = container.find('.wysiwyg-editor-tab');

  var jstTabs = container.find('.jstTabs');
  var jstElements = container.find('.jstElements');

  if (jstTabs.length > 0) {
    if (self._tabModeSwitch) {
      self._jstElements = jstElements;
      self._tabsUl = jstTabs[0].firstChild;
      self._tabsUl.removeChild(self._tabsUl.firstChild);
      self._tabsUl.removeChild(self._tabsUl.firstChild);

      /* global jsToolBar, jsTab */

      jsToolBar.strings['rwe-preview'] = self._i18n.preview;
      var prvtab = new jsTab('rwe-preview', false);
      prvtab.onclick = function(){
        self._changeMode('preview');
        return false;
      };
      self._tabsUl.insertBefore(prvtab, self._tabsUl.firstChild);

      jsToolBar.strings['rwe-visual'] = self._i18n.visual;
      var vistab = new jsTab('rwe-visual', false);
      vistab.onclick = function() {
        self._changeMode('visual');
        return false;
      };
       self._tabsUl.insertBefore(vistab, self._tabsUl.firstChild);

      jsToolBar.strings['rwe-text'] = self._i18n[self._format];
      var stdtab = new jsTab('rwe-text', true);
      stdtab.onclick = function() {
        self._changeMode('text');
        return false;
      };
      self._tabsUl.insertBefore(stdtab, self._tabsUl.firstChild);
    } else {
      $('#content .jstBlock .jstTabs ul li:not(.tab-elements)').hide();
      self._jstElements = jstTabs;
    }

    self._oldPreviewAccess = false;
    self._preview.addClass('wiki-preview');
  } else {
    self._jstElements = jstElements;
    self._oldPreviewAccess = true;
  }

  self._modeTab.on('click', 'li a', function(e) {
    e.preventDefault();
    self._changeMode($(this).data('type'));
  });

  self._defaultMode =
    (('localStorage' in window) && (window.localStorage !== null)) ? {
      get: function() {
        return localStorage.getItem(self._defaultModeKey) || 'text';
      },
      set: function(mode) {
        localStorage.setItem(self._defaultModeKey, mode);
      }
    } : {
      get: function() { return 'text'; },
      set: function() {}
    };

  self._initTinymce(editorSetting);

  var form = self._jstEditorTextArea[0] && self._jstEditorTextArea[0].form;
  if (form) {
    $(form).on('submit.redmineTinymceEditor', function() {
      if (self._editor && (self._mode === 'visual')) self._setTextContent();
    });
  }

  return true;
};

RedmineTinymceEditor.prototype.changeMode = function(mode) {
  var self = this;

  if (!self._editor) return false;

  if ((self._mode === 'visual') && (mode !== 'visual')) self._setTextContent();

  return self._changeMode(mode);
};

RedmineTinymceEditor.prototype._changeMode = function(mode) {
  var self = this;

  if (!self._editor) return false;

  if (self._tabModeSwitch) {
    for (var i = 0; i < 3; i++) {
      var thisTab = self._tabsUl.childNodes[i].firstChild;
      if (thisTab.classList.contains('tab-rwe-' + mode)) {
        thisTab.classList.add('selected');
      } else {
        thisTab.classList.remove('selected');
      }
    }
  } else {
    self._modeTab.find('li a').each(function() {
      if ($(this).data('type') === mode) $(this).addClass('active');
      else $(this).removeClass('active');
    });
  }

  switch (mode) {
  case 'visual':
    self._setVisualContent();
    self._visualEditor.show();

    self._jstElements.hide();
    self._jstEditor.hide();
    self._preview.hide();

    self._mode = mode;
    self._defaultMode.set(mode);
    break;
  case 'preview':
    // Note text content is set by blur event except for iOS.
    if (self._iOS && (self._mode === 'visual')) self._editor.fire('blur');
    self._setPreview();
    self._preview.show();
    self._jstEditor.show();

    self._jstElements.hide();
    self._jstEditorTextArea.hide();
    self._visualEditor.hide();

    self._mode = mode;
    break;
  default:
    // Note text content is set by blur event except for iOS.
    if (self._iOS) self._editor.fire('blur');
    self._jstElements.show();
    self._jstEditorTextArea.show();
    self._jstEditor.show();

    self._visualEditor.hide();
    self._preview.hide();

    self._mode = 'text';
    self._defaultMode.set('text');
    break;
  }

  return true;
};

RedmineTinymceEditor.prototype.updateVisualEditor = function() {
  var self = this;

  if (!self._editor) return false;

  if (self._mode === 'visual') {
    self._setTextContent();
    self._setVisualContent();
  }

  return true;
};

RedmineTinymceEditor.prototype.updateVisualContent = function() {
  var self = this;

  if (!self._editor) return false;

  if (self._mode === 'visual') self._setVisualContent();

  return true;
};

RedmineTinymceEditor.prototype._featureEnabled = function(name) {
  return (this._enabledPlugins === null) || (this._enabledPlugins.indexOf(name) !== -1);
};

RedmineTinymceEditor.prototype._pluginList = function() {
  var self = this;

  var plugins = [
    'redmineformat', 'link', 'image', 'lists', 'table',
    'codesample', 'fullscreen', 'autolink', 'autoresize', 'autosave',
    'quickbars', 'searchreplace', 'wordcount'
  ];

  ['advlist', 'anchor', 'visualblocks', 'charmap', 'emoticons', 'insertdatetime']
    .forEach(function(name) {
      if (self._featureEnabled(name)) plugins.push(name);
    });

  return plugins;
};

RedmineTinymceEditor.prototype._toolbar = function() {
  var self = this;

  var textile = (self._format === 'textile');
  var htmlTags = !!self._htmlTagAllowed;

  var style = ['styles', 'bold', 'italic', 'underline', 'strikethrough', 'code'];
  if (textile) style.push('forecolor', 'backcolor');
  style.push('removeformat');
  if (self._featureEnabled('casechange')) style.push('casechange');
  if (self._featureEnabled('formatpainter')) style.push('formatpainter');

  var insert = ['link', 'image', 'codesample', 'wiki', 'attachment'];

  var list = ['bullist', 'numlist'];
  if (self._featureEnabled('checklist')) list.push('checklist');
  list.push('blockquote');

  var align = (textile || htmlTags) ?
      ['alignleft', 'aligncenter', 'alignright'] : [];

  var indent = textile ? ['indent', 'outdent'] : [];

  var block = ['hr', 'table'];
  ['toc', 'templates', 'footnotes', 'math'].forEach(function(name) {
    if (self._featureEnabled(name)) block.push(name);
  });
  if (self._cannedResponses.length > 0) block.push('canned');

  var misc = ['searchreplace'];
  ['charmap', 'emoticons', 'insertdatetime', 'anchor', 'visualblocks']
    .forEach(function(name) {
      if (self._featureEnabled(name)) misc.push(name);
    });

  return [style, insert, list, align, indent, block, misc,
          ['undo', 'redo'], ['fullscreen', 'submitform']]
    .filter(function(group) { return group.length > 0; })
    .map(function(group) { return group.join(' '); })
    .join(' | ');
};

RedmineTinymceEditor.prototype._initTinymce = function(setting) {
  var self = this;

  var style = 'pre { padding: .5em 1em; background: #fafafa; border: 1px solid #e2e2e2; border-radius: 3px; width: auto; white-space: pre-wrap; }' +
      'code { padding: .1em .2em; background-color: rgba(0,0,0,0.04); border-radius: 3px; }' +
      'pre code { padding: 0; background: none; }' +
      'blockquote { color: #6c757d; margin: .5em 0; padding: 0 1em; border-left: 2px solid rgba(0,0,0,0.15); }' +
      'a.issue, a.version, a.attachment, a.changeset, a.source, a.project, a.user, a.mention { padding: .1em .2em; background-color: rgba(0,0,0,0.6); border-radius: 3px; color: white; text-decoration: none; font-size: 80%; }' +
      'a.version::before { content: "version:"; }' +
      'a.attachment::before { content: "attachment:"; }' +
      'a.project::before { content: "project:"; }' +
      'a.user::before { content: "@"; }' +
      'a.wiki-page { padding: .1em .4em; background-color: rgba(0,0,0,0.05); border-radius: 3px; text-decoration: none; font-size: 95%; }';

  var callback = function(editor) {
    self._control = self._toolbarControls();

    editor.on('blur', function() {
      self._setTextContent();
      self._enableUpdatingToolbar(false);
    }).on('focusout', function() {
      if (self._iOS) self._editor.fire('blur');
    }).on('focus', function() {
      self._enableUpdatingToolbar(true);
    }).on('paste', function(e) {
      self._pasteEventHandler(e);
      self._setChanged();
    }).on('dragover', function(e) {
      e.preventDefault();
    }).on('drop', function(e) {
      self._dropEventHandler(e);
      self._setChanged();
    }).on('keyup', function() {
      self._setChanged();
    });

    self._changeMode(self._defaultMode.get());

    self._postInit();
  };

  var setup = function(editor) {
    if (self._autocomplete) self._addAutocompleters(editor);

    self._editor = editor;

    editor.ui.registry.addButton('wiki', {
      icon: 'new-document',
      tooltip: self._i18n.insertWikiLink,
      onAction: () => {
        self._wikiLinkDialog();
      }
    });

    editor.ui.registry.addMenuButton('attachment', {
      icon: 'browse',
      fetch: (callback) => {
        const items = self._attachmentButtonMenuItems();
        callback(items);
      }
    });

    editor.ui.registry.addToggleButton('code', {
      icon: 'sourcecode',
      tooltip: self._i18nText('code'),
      onAction: () => {
        editor.execCommand('mceToggleFormat', false, 'code');
      }
    });

    if (self._featureEnabled('toc')) {
      editor.ui.registry.addButton('toc', {
        icon: 'toc',
        tooltip: self._i18nText('toc'),
        onAction: () => {
          self._insertTableOfContents(editor);
        }
      });
    }

    if (self._featureEnabled('casechange')) {
      editor.ui.registry.addMenuButton('casechange', {
        icon: 'change-case',
        tooltip: self._i18nText('caseChange'),
        fetch: (callback) => {
          callback([
            {
              type: 'menuitem',
              text: self._i18nText('upperCase'),
              onAction: () => { self._changeSelectionCase(editor, 'upper'); }
            },
            {
              type: 'menuitem',
              text: self._i18nText('lowerCase'),
              onAction: () => { self._changeSelectionCase(editor, 'lower'); }
            },
            {
              type: 'menuitem',
              text: self._i18nText('titleCase'),
              onAction: () => { self._changeSelectionCase(editor, 'title'); }
            }
          ]);
        }
      });
    }

    if (self._featureEnabled('checklist')) {
      editor.ui.registry.addButton('checklist', {
        icon: 'checklist',
        tooltip: self._i18nText('checklist'),
        onAction: () => {
          var task = self._i18nText('taskItem');
          var marker = (self._format === 'common_mark') ? '[ ] ' : '\u2610 ';

          editor.insertContent('<ul class="tox-checklist"><li>' + marker + task + '</li></ul>');
        }
      });
    }

    if (self._featureEnabled('templates')) {
      editor.ui.registry.addMenuButton('templates', {
        icon: 'template',
        tooltip: self._i18nText('template'),
        fetch: (callback) => {
          callback([
            {
              type: 'menuitem',
              text: self._i18nText('templateBug'),
              onAction: () => {
                editor.insertContent(
                  '<h3>Steps to Reproduce</h3><ol><li></li></ol>' +
                  '<h3>Expected Behavior</h3><p></p>' +
                  '<h3>Actual Behavior</h3><p></p>'
                );
              }
            },
            {
              type: 'menuitem',
              text: self._i18nText('templateHelpdesk'),
              onAction: () => {
                editor.insertContent(
                  '<p>Hello,</p><p>Thank you for contacting support.</p>' +
                  '<p><strong>Resolution:</strong> </p>' +
                  '<p>Please let us know if you need any further assistance.</p>'
                );
              }
            },
            {
              type: 'menuitem',
              text: self._i18nText('templateMeeting'),
              onAction: () => {
                editor.insertContent(
                  '<h3>Attendees</h3><ul><li></li></ul>' +
                  '<h3>Agenda</h3><ul><li></li></ul>' +
                  '<h3>Action Items</h3><ul><li>[ ] </li></ul>'
                );
              }
            }
          ]);
        }
      });
    }

    if (self._cannedResponses.length > 0) {
      editor.ui.registry.addMenuButton('canned', {
        icon: 'comment-add',
        tooltip: self._i18nText('cannedResponses'),
        fetch: (callback) => {
          callback(self._cannedResponses.map(function(item) {
            return {
              type: 'menuitem',
              text: item.label,
              onAction: function() {
                editor.insertContent(item.html);
              }
            };
          }));
        }
      });
    }

    var copiedStyle = null;
    if (self._featureEnabled('formatpainter')) {
      editor.ui.registry.addToggleButton('formatpainter', {
        icon: 'format-painter',
        tooltip: self._i18nText('formatPainter'),
        onAction: (api) => {
          if (!copiedStyle) {
            var node = editor.selection.getNode();
            var cs = window.getComputedStyle(node);
            copiedStyle = {
              fontWeight: cs.fontWeight,
              fontStyle: cs.fontStyle,
              textDecoration: cs.textDecorationLine,
              color: cs.color
            };
            api.setActive(true);
          } else {
            var selected = editor.selection.getContent({ format: 'html' });
            if (selected) {
              var styleStr = 'font-weight:' + copiedStyle.fontWeight +
                ';font-style:' + copiedStyle.fontStyle +
                ';text-decoration:' + copiedStyle.textDecoration +
                ';color:' + copiedStyle.color;
              editor.selection.setContent('<span style="' + styleStr + '">' + selected + '</span>');
            }
            copiedStyle = null;
            api.setActive(false);
          }
        }
      });
    }

    if (self._featureEnabled('footnotes')) {
      editor.ui.registry.addButton('footnotes', {
        icon: 'footnote',
        tooltip: self._i18nText('footnote'),
        onAction: () => {
          editor.windowManager.open({
            title: self._i18nText('footnote'),
            body: {
              type: 'panel',
              items: [{ type: 'input', name: 'note', label: self._i18nText('footnoteText') }]
            },
            buttons: [
              { type: 'cancel', text: self._i18nText('cancel') },
              { type: 'submit', text: self._i18nText('insert'), primary: true }
            ],
            onSubmit: (api) => {
              var data = api.getData();
              if (data.note) {
                var count = editor.getBody().querySelectorAll('.mce-footnote-ref').length + 1;
                editor.insertContent('<sup class="mce-footnote-ref"><a href="#fn-' + count + '">[' + count + ']</a></sup>');
                var current = editor.getContent();
                editor.setContent(current + '<p id="fn-' + count + '"><small>[' + count + '] ' +
                  $('<div>').text(data.note).html() + '</small></p>');
              }
              api.close();
            }
          });
        }
      });
    }

    if (self._featureEnabled('math')) {
      editor.ui.registry.addButton('math', {
        icon: 'math-equation',
        tooltip: self._i18nText('math'),
        onAction: () => {
          editor.windowManager.open({
            title: self._i18nText('math'),
            body: {
              type: 'panel',
              items: [{ type: 'input', name: 'expr', label: self._i18nText('mathExpression') }]
            },
            buttons: [
              { type: 'cancel', text: self._i18nText('cancel') },
              { type: 'submit', text: self._i18nText('insert'), primary: true }
            ],
            onSubmit: (api) => {
              var data = api.getData();
              if (data.expr) {
                editor.insertContent('<code class="language-math">$$' +
                  $('<div>').text(data.expr).html() + '$$</code> ');
              }
              api.close();
            }
          });
        }
      });
    }

    editor.ui.registry.addButton('submitform', {
      icon: 'save',
      tooltip: self._i18nText('save'),
      onAction: () => {
        var form = self._jstEditorTextArea[0] && self._jstEditorTextArea[0].form;
        if (form) {
          if (self._mode === 'visual') self._setTextContent();
          if (typeof form.requestSubmit === 'function') {
            form.requestSubmit();
          } else {
            $(form).find('input[type="submit"], button[type="submit"]').first().click();
          }
        }
      }
    });

    editor.ui.registry.addAutocompleter('redmine-slash-commands', {
      trigger: '/',
      minChars: 0,
      columns: 1,
      fetch: function(pattern) {
        var commands = [
          { type: 'autocompleteitem', value: '<h2>Heading</h2><p></p>', text: '/h2 — Heading 2' },
          { type: 'autocompleteitem', value: '<ul class="tox-checklist"><li>[ ] Task item</li></ul>', text: '/todo — Checklist' },
          { type: 'autocompleteitem', value: '<table><tbody><tr><th>Column 1</th><th>Column 2</th></tr><tr><td></td><td></td></tr></tbody></table><p></p>', text: '/table — 2x2 Table' },
          { type: 'autocompleteitem', value: '<pre class="language-markup"><code></code></pre><p></p>', text: '/code — Code Block' },
          { type: 'autocompleteitem', value: '<hr>', text: '/hr — Divider' }
        ];
        var q = (pattern || '').toLowerCase();
        return Promise.resolve(commands.filter(function(c) {
          return !q || c.text.toLowerCase().indexOf(q) !== -1;
        }));
      },
      onAction: function(api, rng, value) {
        editor.selection.setRng(rng);
        editor.insertContent(value);
        api.hide();
      }
    });

    self._initDraftAutosave(editor);
  };

  var toolbar = self._toolbar();

  var isObjectResizable = (self._format === 'textile') || self._htmlTagAllowed;

  var darkModeSetting = self._darkMode ? {
    content_css: 'dark',
    skin: 'oxide-dark'
  } : {};

  tinymce.init($.extend({
    // Configurable parameters
    license_key: 'gpl',
    language: self._language,
    content_style: style,
    height: Math.max(self._jstEditorTextArea.height() + 42, 280),
    branding: false,
    plugins: self._pluginList(),
    menubar: false,
    toolbar: toolbar,
    browser_spellcheck: true,
    convert_urls: false,
    invalid_styles: {
      'table': 'width height',
      'tr': 'width height',
      'th': 'width height',
      'td': 'width height'
    },
    table_appearance_options: false,
    table_advtab: false,
    table_cell_advtab: false,
    table_row_advtab: false,
    table_default_styles: {},
    codesample_languages: self._codeLanguages()
  }, darkModeSetting, setting, {
    // Mandatory parameters
    target: self._visualEditor.find('div')[0],
    init_instance_callback: callback,
    setup: setup,
    toolbar_mode: 'wrap',
    indentation : '1em',
    protect: [/<notextile>/g, /<\/notextile>/g],
    invalid_elements: 'fieldset,colgroup',
    object_resizing: isObjectResizable,
    image_dimensions: isObjectResizable,
    paste_data_images: true,
    images_upload_handler: function(blobInfo) {
      return new Promise(function(resolve, reject) {
        var csrfToken = $('meta[name="csrf-token"]').attr('content');
        var xhr = new window.XMLHttpRequest();
        xhr.open('POST', self._prefix + 'uploads.json?filename=' + encodeURIComponent(blobInfo.filename()));
        xhr.setRequestHeader('Content-Type', 'application/octet-stream');
        if (csrfToken) xhr.setRequestHeader('X-CSRF-Token', csrfToken);
        xhr.onload = function() {
          if (xhr.status >= 200 && xhr.status < 300) {
            var res = JSON.parse(xhr.responseText);
            if (res && res.upload && res.upload.token) {
              resolve(self._prefix + 'attachments/download/' + res.upload.id + '/' + encodeURIComponent(blobInfo.filename()));
            } else {
              reject('Invalid upload response');
            }
          } else {
            reject('HTTP Error: ' + xhr.status);
          }
        };
        xhr.onerror = function() { reject('Image upload failed'); };
        xhr.send(blobInfo.blob());
      });
    },
    paste_preprocess: function(plugin, args) {
      args.content = self._cleanPastedHtml(args.content);
    }
  }));
};

RedmineTinymceEditor.prototype._insertTableOfContents = function(editor) {
  var self = this;
  var body = editor.getBody();
  var headings = body.querySelectorAll('h1, h2, h3, h4, h5, h6');
  if (!headings.length) {
    editor.notificationManager.open({
      text: self._i18nText('tocEmpty'),
      type: 'info',
      timeout: 3000
    });
    return;
  }

  var items = [];
  for (var i = 0; i < headings.length; i++) {
    var h = headings[i];
    var text = (h.textContent || '').trim();
    if (!text) continue;
    if (!h.id) {
      h.id = 'toc-' + (i + 1);
    }
    var level = parseInt(h.tagName.substring(1), 10) || 1;
    var indent = (level - 1) * 16;
    items.push('<li style="margin-left:' + indent + 'px"><a href="#' + h.id + '">' +
      $('<div>').text(text).html() + '</a></li>');
  }

  if (items.length) {
    editor.insertContent('<div class="mce-toc"><ul>' + items.join('') + '</ul></div><p></p>');
  }
};

RedmineTinymceEditor.prototype._changeSelectionCase = function(editor, mode) {
  var text = editor.selection.getContent({ format: 'text' });
  if (!text) return;

  var result = text;
  if (mode === 'upper') {
    result = text.toUpperCase();
  } else if (mode === 'lower') {
    result = text.toLowerCase();
  } else if (mode === 'title') {
    var words = text.toLowerCase().split(' ');
    for (var i = 0; i < words.length; i++) {
      if (words[i].length > 0) {
        words[i] = words[i].charAt(0).toUpperCase() + words[i].slice(1);
      }
    }
    result = words.join(' ');
  }

  editor.selection.setContent($('<div>').text(result).html());
};

RedmineTinymceEditor._PASTE_KEEP_STYLES = {
  'color': true,
  'background-color': true,
  'text-align': true,
  'font-weight': true,
  'font-style': true,
  'text-decoration': true,
  'vertical-align': true
};

RedmineTinymceEditor.prototype._cleanPastedHtml = function(html) {
  if (!html || typeof window.DOMParser === 'undefined') {
    return html;
  }

  var doc = new window.DOMParser().parseFromString(html, 'text/html');
  var body = doc.body;

  var unwrap = function(el) {
    while (el.firstChild) {
      el.parentNode.insertBefore(el.firstChild, el);
    }
    if (el.parentNode) el.parentNode.removeChild(el);
  };

  var dropNodes = function(nodes) {
    Array.prototype.forEach.call(nodes, function(node) {
      if (node.parentNode) node.parentNode.removeChild(node);
    });
  };

  dropNodes(body.querySelectorAll('meta, style, script, link, title, xml'));

  Array.prototype.forEach.call(body.querySelectorAll('*'), function(el) {
    var name = el.tagName.toLowerCase();

    if (name.indexOf('o:') === 0 || name.indexOf('w:') === 0 ||
        name.indexOf('v:') === 0 || name.indexOf('st1:') === 0) {
      el.parentNode.removeChild(el);
    }
  });

  var walker = doc.createTreeWalker(body, 128, null);
  var comments = [];

  while (walker.nextNode()) {
    comments.push(walker.currentNode);
  }
  dropNodes(comments);

  Array.prototype.forEach.call(body.querySelectorAll('*'), function(el) {
    var tag = el.tagName.toLowerCase();

    if (!el.parentNode) return;

    if (el.hasAttribute('class')) {
      var classes = (el.getAttribute('class') || '').split(/\s+/).filter(function(name) {
        return name.indexOf('mce-') === 0 || name.indexOf('tox-') === 0;
      });

      if (classes.length > 0) el.setAttribute('class', classes.join(' '));
      else el.removeAttribute('class');
    }

    if (el.hasAttribute('style')) {
      var kept = [];

      (el.getAttribute('style') || '').split(';').forEach(function(part) {
        var pair = part.split(':');

        if (pair.length < 2) return;

        var property = pair[0].trim().toLowerCase();
        var value = pair.slice(1).join(':').trim();

        if (property && value && RedmineTinymceEditor._PASTE_KEEP_STYLES[property]) {
          kept.push(property + ': ' + value);
        }
      });

      if (kept.length > 0) el.setAttribute('style', kept.join('; '));
      else el.removeAttribute('style');
    }

    ['id', 'lang', 'dir', 'face', 'size', 'valign', 'align', 'role'].forEach(function(attr) {
      el.removeAttribute(attr);
    });

    if (tag !== 'img') {
      el.removeAttribute('width');
      el.removeAttribute('height');
    }

    // Google Docs wraps its content in <b style="font-weight:normal">.
    if ((tag === 'b' || tag === 'strong') && el.style && el.style.fontWeight === 'normal') {
      unwrap(el);
      return;
    }

    if ((tag === 'span' || tag === 'font') && el.attributes.length === 0) {
      unwrap(el);
    }
  });

  return body.innerHTML;
};

RedmineTinymceEditor.prototype._initDraftAutosave = function(editor) {
  var self = this;
  var areaId = self._jstEditorTextArea.attr('id') || 'editor';
  var storageKey = 'redmine_tinymce_draft:' + window.location.pathname + ':' + areaId;
  var timerId = null;

  editor.on('init', function() {
    try {
      var saved = window.localStorage.getItem(storageKey);
      if (saved && saved !== editor.getContent()) {
        editor.setContent(saved);
        editor.notificationManager.open({
          text: self._i18nText('draftRestored'),
          type: 'info',
          timeout: 5000
        });
      }
    } catch (_e) {
      // Ignore storage access errors in restricted environments
    }

    timerId = window.setInterval(function() {
      if (editor.removed) {
        window.clearInterval(timerId);
        return;
      }
      try {
        var content = editor.getContent();
        if (content) {
          window.localStorage.setItem(storageKey, content);
        }
      } catch (_e) {
        // Ignore quota/storage errors
      }
    }, 30000);
  });

  editor.on('remove', function() {
    if (timerId !== null) {
      window.clearInterval(timerId);
    }
  });

  var form = self._jstEditorTextArea[0] && self._jstEditorTextArea[0].form;
  if (form) {
    $(form).on('submit', function() {
      try {
        window.localStorage.removeItem(storageKey);
      } catch (_e) {
        // Ignore storage errors
      }
    });
  }
};

// Redmine no longer exposes a 'users' auto-complete data source, so mentions
// are served by this plugin's own endpoint.
RedmineTinymceEditor.prototype._userDataSource = function() {
  var self = this;
  var projectId = self._project && self._project.id;

  if (!projectId) return null;

  return self._prefix + 'editor/users?project=' +
    encodeURIComponent(projectId) + '&q=';
};

// Same data sources and syntax as Redmine's own textarea autocomplete
// (inlineAutoComplete in application-legacy.js).
RedmineTinymceEditor.prototype._addAutocompleters = function(editor) {
  var self = this;

  var dataSource = function(entity) {
    var rm = window.rm;
    var sources = rm && rm.AutoComplete && rm.AutoComplete.dataSources;

    if (sources && sources[entity]) return sources[entity];
    if (entity === 'users') return self._userDataSource();

    return null;
  };

  var fetcher = function(entity, toItem) {
    return function(pattern) {
      var url = dataSource(entity);

      if (!url) return Promise.resolve([]);

      return new Promise(function(resolve) {
        $.getJSON(url + encodeURIComponent(pattern))
          .done(function(data) { resolve(data.map(toItem)); })
          .fail(function() { resolve([]); });
      });
    };
  };

  var inserter = function(html) {
    return function(api, rng, value) {
      editor.selection.setRng(rng);
      editor.insertContent(html(value) + '&nbsp;');
      api.hide();
    };
  };

  var issueItem = function(issue) {
    return {type: 'autocompleteitem', value: issue.id.toString(),
      text: issue.label};
  };

  var issueLink = function(hashes) {
    return function(id) {
      return '<a class="issue">' + hashes + id + '</a>';
    };
  };

  // '##' must be registered first: TinyMCE tries triggers in registration
  // order, and '#' alone does not fire for '##' (not at start of a word).
  editor.ui.registry.addAutocompleter('redmine-issue-with-title', {
    trigger: '##',
    minChars: 1,
    columns: 1,
    fetch: fetcher('issues', issueItem),
    onAction: inserter(issueLink('##'))
  });

  editor.ui.registry.addAutocompleter('redmine-issue', {
    trigger: '#',
    minChars: 1,
    columns: 1,
    fetch: fetcher('issues', issueItem),
    onAction: inserter(issueLink('#'))
  });

  editor.ui.registry.addAutocompleter('redmine-user', {
    trigger: '@',
    minChars: 1,
    columns: 1,
    fetch: fetcher('users', function(user) {
      return {
        type: 'autocompleteitem',
        value: user.login || user.id,
        text: user.name || user.label
      };
    }),
    onAction: inserter(RedmineTinymceEditor._mentionHtml)
  });
};

// Redmine renders '##123' as 'Tracker #123: Subject'; returns '##123' for
// such a link text, null otherwise.
RedmineTinymceEditor._issueWithTitleRef = function(text) {
  var m = /^#/.test(text) ? null : text.match(/^.*? (#\d+\S*?): /);

  return m ? '#' + m[1] : null;
};

// Logins are limited to [a-z0-9_\-@.] by Redmine, so no escaping is needed.
RedmineTinymceEditor._mentionHtml = function(login) {
  return '<a class="mention" data-login="' + login +
    '" contenteditable="false">@' + login + '</a>';
};

RedmineTinymceEditor._isImageFile = function(name) {
  return /\.(jpeg|jpg|png|gif|bmp)$/i.test(name);
};

RedmineTinymceEditor.prototype._toolbarControls = function() {
  var self = this;

  var button = {};
  var container = self._editor.editorContainer;

  $('button.tox-tbtn', container).each((index, element) => {
    button[element.dataset.mceName] = element;
  });

  return button;
};

RedmineTinymceEditor.prototype._attachmentButtonMenuItems = function() {
  var self = this;

  var attachment = Object.keys(self._attachment).sort();

  var item = attachment.filter(function(name) {
    return RedmineTinymceEditor._isImageFile(name);
  }).map(function(name) {
    return {
      type: 'menuitem',
      icon: 'image',
      text: name,
      onAction: () => {
        self._insertImage(name, self._attachment[name]);
      }
    };
  });

  attachment.forEach(function(name) {
    item.push({
      type: 'menuitem',
      icon: 'link',
      text: name,
      onAction: () => {
        self._insertAttachment(name);
      }
    });
  });

  return item;
};

RedmineTinymceEditor.prototype._updateToolbar = function() {
  var self = this;

  // FIXME: Table insertion should also be disabled.
  var TARGETS =
      ['styles', 'codesample', 'numlist', 'bullist', 'blockquote', 'hr'];

  var isInTable = function(node) {
    while (node && (node.nodeName !== 'BODY')) {
      if (node.nodeName === 'TD') return true;

      node = node.parentNode;
    }

    return false;
  };

  var ctrl = self._control;
  var disabled = isInTable(self._editor.selection.getNode());

  TARGETS.forEach((x) => {
    if (!ctrl[x]) {
      // Workaround for:
      // https://github.com/taqueci/redmine_tinymce_editor/issues/199
      self._control = self._toolbarControls();
      ctrl = self._control;
    }

    if (ctrl[x]) {
      ctrl[x].disabled = disabled;
    } else {
      console.error(`Toolbar control not found for key: ${x}`);
    }
  });
};

RedmineTinymceEditor.prototype._enableUpdatingToolbar = function(enabled) {
  var self = this;
  var INTERVAL = 1000;

  if (!enabled) {
    clearInterval(self._toolbarIntervalId);
    self._toolbarIntervalId = null;
  } else if (!self._toolbarIntervalId) {
    self._toolbarIntervalId =
      setInterval(function() { self._updateToolbar(); }, INTERVAL);
  }
};

RedmineTinymceEditor._instantImageFileName = function() {
  var date = new Date();

  return date.getFullYear() +
    ('0' + (date.getMonth() + 1)).slice(-2) +
    ('0' + date.getDate()).slice(-2) +
    '-' +
    ('0' + date.getHours()).slice(-2) +
    ('0' + date.getMinutes()).slice(-2) +
    ('0' + date.getSeconds()).slice(-2) +
    '-' +
    ('00' + date.getMilliseconds()).slice(-3) +
    '.png';
};

RedmineTinymceEditor._fileClone = function(file, name, option) {
  var clone;

  // Note File constructor is unavailable in Edge and IE.
  try {
    clone = new File([file], name, option);
  } catch (_e) {
    return null;
  }

  return clone;
};

RedmineTinymceEditor.prototype._uploadAttachment = function(file, name) {
  var self = this;

  // Clones File object in order to go through `blob instanceof window.File`
  // in attachments.js. TinyMCE (iframe) may have its own internal class
  // (window.File).
  var clone = RedmineTinymceEditor._fileClone(file, name, {type: file.type});

  if (clone && self._attachmentUploader(clone)) {
    self._attachmentUploading[name] = true;

    return true;
  } else {
    return false;
  }
};

RedmineTinymceEditor.prototype._pasteEventHandler = function(e) {
  var self = this;

  var blockEventPropagation = function(event) {
    event.stopPropagation();
    event.preventDefault();
  };

  var pasteImage = function(dataTransferItem) {
    var name = RedmineTinymceEditor._instantImageFileName();
    var file;

    // Note DataTransferItem is unavailable in Safari and IE.
    try {
      file = dataTransferItem.getAsFile();
    } catch (_e) {
      return;
    }

    self._uploadAttachment(file, name);
  };

  var data = e.clipboardData;
  var isImage;

  if (data) {
    // Browse all data.items, because of some versions (chrome and chromium)
    // return 18 data.type
    for (var i = 0; i < data.items.length; i++) {
      var blob = data.items[i].getAsFile();
      isImage = blob && (data.items[i].type.indexOf('image') >= 0);

      if (isImage) {
        blockEventPropagation(e);
        pasteImage(data.items[i]);
      } else if (data.types.length === 0) {
        // Do nothing if file is pasted.
        blockEventPropagation(e);
      }
    }
  }
  else {
    // FIXME: Please tell me how to detect image or not in IE...
    isImage = (window.clipboardData.getData('Text') === null);

    if (isImage) {
      // Can not do anything against IE.
      blockEventPropagation(e);
    }
  }
};

RedmineTinymceEditor.prototype._dropEventHandler = function(e) {
  var self = this;

  e.stopPropagation();
  e.preventDefault();

  // Replaces special characters with '_'
  var fileName = function(name) {
    return name.replace(/["%*:<>?@[\\\]^|]/g, '_');
  };

  Array.prototype.forEach.call(e.dataTransfer.files, function(file) {
    self._uploadAttachment(file, fileName(file.name));
  });
};

RedmineTinymceEditor.prototype._setVisualContent = function() {
  var self = this;

  var previewData = function(textarea) {
    var params = [$.param($("input[name^='attachments']"))];

    var escapeTextile = function(data) {
      return data
        .replace(/&#([1-9][0-9]*);/g, '&$$#$1;')
        .replace(/<code>\n?/g, '<code>')
        .replace(/<notextile>/g, '<$$notextile><notextile>')
        .replace(/<\/notextile>/g, '</notextile><$$/notextile>')
        .replace(/\[(\d+)\]/g, '[$$$1]')
        .replace(/^fn(\d+)\.\s/mg, 'fn$$$1. ');
    };

    var escapeMarkdown = function(data) {
      return data;
    };

    var escapeText = (self._format === 'textile') ?
        escapeTextile : escapeMarkdown;

    var name = self._oldPreviewAccess ? textarea[0].name : 'text';

    var data = {};
    data[name] =
      escapeText(textarea[0].value.replace(/\$/g, '$$$$'))
      .replace(/\{\{/g, '{$${')
      .replace(/document:/g, 'document$$:')
      .replace(/forum:/g, 'forum$$:')
      .replace(/message:/g, 'message$$:')
      .replace(/news:/g, 'news$$:')
      .replace(/(^|[\s([])@(?=[A-Za-z0-9_])/gm, '$1@$$')
      + '\n\n&nbsp;'; // Append NBSP to suppress 'Nothing to preview'

    params.push($.param(data));

    return params.join('&');
  };

  var htmlContent = function(data) {
    // FIXME: Lost if exists in PRE.
    return data
      // Markers are HTML-escaped by Redmine >= 7.0
      .replace(/&lt;(\$\/?notextile)&gt;/g, '<$1>')
      .replace(/@\$([A-Za-z0-9_\-@.]*[A-Za-z0-9_])/g, function(m, login) {
        return RedmineTinymceEditor._mentionHtml(login);
      })
      .replace(/\$(.)/g, '$1')
      .replace(/<legend>.+<\/legend>/g, '')
      .replace(/<a name=.+?><\/a>/g, '')
      .replace(/<a href="#(?!note-\d+).+?>.+<\/a>/g, '');
  };

  $.ajax({
    type: 'POST',
    url: self._previewUrl,
    data: previewData(self._jstEditorTextArea),
    success: function(data) {
      var doc = new DOMParser().parseFromString(htmlContent(data), 'text/html');

      // Keep '##123' as typed instead of 'Tracker #123: Subject'
      $(doc.body).find('a.issue').each(function() {
        var ref = RedmineTinymceEditor._issueWithTitleRef(this.textContent);

        if (ref) this.textContent = ref;
      });

      self._editor.setContent(doc.body.innerHTML);
    }
  });
};

RedmineTinymceEditor.prototype._insertImage = function(name, id) {
  var self = this;

  if (!self._editor) return false;

  var url = self._prefix +
      ['attachments', 'download', id, encodeURIComponent(name)].join('/');

  self._editor.insertContent('<br><img src="' + url + '"><br>');
};

RedmineTinymceEditor.prototype._insertAttachment = function(name) {
  var self = this;

  if (!self._editor) return false;

  self._editor.insertContent(' <a class="attachment">' + name + '</a> ');
};

RedmineTinymceEditor.prototype._imageUrl = function(url) {
  var self = this;

  var encodedName = function(name) {
    return name
      .replace(/["%'*:<>?]/g, '_')
      .replace(/[ !&()+[\]]/g, function(c) {
        return '%' + c.charCodeAt(0).toString(16);
      });
  };

  var base = decodeURIComponent(url.replace(/^.+\//, ''));
  var dir = url.replace(/\/[^/]*$/, '');

  var m = dir.match(/\/attachments\/download\/(\d+)$/);
  var id = m ? parseInt(m[1]) : null;

  return (id && (self._attachment[base] === id)) ? encodedName(base) : url;
};

RedmineTinymceEditor.prototype._gluableContent = function(content, node, glue) {
  var ELEMENT_NODE = 1;
  var TEXT_NODE = 3;

  var c = [];

  var p = node.previousSibling;
  var n = node.nextSibling;

  // No glue where Redmine's link syntax allows it (parse_redmine_links):
  // after '(', ',', '-', '[' or '>', and before punctuation that is not
  // followed by a word character, e.g. '(#123), #123.'
  if (p && (((p.nodeType === TEXT_NODE) && /[^\s(,\-[>]$|\u00a0$/.test(p.nodeValue)) ||
            ((p.nodeType === ELEMENT_NODE) && (p.nodeName !== 'BR'))))
    c.push(glue);

  c.push(content);

  if (n && (((n.nodeType === TEXT_NODE) && /^[\S\u00a0]/.test(n.nodeValue) &&
             !/^[!-/:-@[-`{-~](?![A-Za-z0-9_/])/.test(n.nodeValue)) ||
            ((n.nodeType === ELEMENT_NODE) && (n.nodeName !== 'BR'))))
      c.push(glue);

  return c.join('');
};

RedmineTinymceEditor.prototype._setTextContent = function() {
  var self = this;

  var html = self._editor.getContent();
  var text = '';

  if (html) {
    text = (self._format === 'textile') ?
        self._toTextTextile(html) :
        self._toTextMarkdown(html);
  }

  self._jstEditorTextArea.val(text);
};

var gluableContent = RedmineTinymceEditor.prototype._gluableContent;
var qq = function(str) {
  return /[\s!&(),;[\]{}]/.test(str) ? '"' + str + '"' : str;
};

RedmineTinymceEditor._resorceLinkRule = [
  {
    key: 'issue',
    filter: function(node) {
      return (node.nodeName === 'A') && node.classList.contains('issue');
    },
    replacement: function(content, node) {
      var ref = RedmineTinymceEditor._issueWithTitleRef(content);

      return gluableContent(ref || content, node, ' ');
    }
  }, {
    key: 'version',
    filter: function(node) {
      return (node.nodeName === 'A') && node.classList.contains('version');
    },
    replacement: function(content, node) {
      // FIXME: Does not work with 'sandbox:version:1.0.0'
      return gluableContent('version:' + qq(content), node, ' ');
    }
  }, {
    key: 'attachment',
    filter: function(node) {
      return (node.nodeName === 'A') && node.classList.contains('attachment');
    },
    replacement: function(content, node) {
      return gluableContent('attachment:' + qq(content), node, ' ');
    }
  }, {
    key: 'changeset',
    filter: function(node) {
      return (node.nodeName === 'A') && node.classList.contains('changeset');
    },
    replacement: function(content, node) {
      if (/^(\w+:)?(\w+\|)?r[1-9][0-9]*$/.test(content)) {
        return gluableContent(content, node, ' ');
      } else {
        var m = content.match(/^(\w+:)?(\w+\|)?([0-9a-f]+)$/);

        var p = m[1] || ''; // Project
        var r = m[2] || ''; // Repository

        return gluableContent(p + 'commit:' + r + m[3], node, ' ');
      }
    }
  }, {
    key: 'source',
    filter: function(node) {
      return (node.nodeName === 'A') && node.classList.contains('source');
    },
    replacement: function(content, node) {
      return gluableContent(content, node, ' ');
    }
  }, {
    key: 'project',
    filter: function(node) {
      return (node.nodeName === 'A') && node.classList.contains('project');
    },
    replacement: function(content, node) {
      return gluableContent('project:' + qq(content), node, ' ');
    }
  }, {
    key: 'user',
    filter: function(node) {
      return (node.nodeName === 'A') && node.classList.contains('user');
    },
    replacement: function(content, node) {
      var m = node.getAttribute('href').match(/\/(\d+)$/);

      return gluableContent('user#' + m[1], node, ' ');
    }
  }, {
    key: 'mention',
    filter: function(node) {
      return (node.nodeName === 'A') && node.classList.contains('mention');
    },
    replacement: function(content, node) {
      return gluableContent('@' + node.getAttribute('data-login'), node, ' ');
    }
  }, {
    key: 'note',
    filter: function(node) {
      return (node.nodeName === 'A') &&
        /^#note-\d+/.test(node.getAttribute('href'));
    },
    replacement: function(content, node) {
      return node.getAttribute('href');
    }
  }
];

RedmineTinymceEditor.prototype._wikiLinkRule = function() {
  var self = this;

  // <a class="wiki-page" href="path/projects/PROJ/wiki/PAGE#ANCHOR">TEXT</a>
  // [[PROJ:PAGE#ANCHOR|TEXT]]
  return {
    filter: function(node) {
      return (node.nodeName === 'A') && node.classList.contains('wiki-page');
    },
    replacement: function(content, node) {
      var href = node.getAttribute('href');

      if (/^#/.test(href)) {
        return (href === content) ?
          ('[[' + href + ']]') :
          ('[[' + href + '|' + content + ']]');
      }

      var m = href.replace(/\?.+$/, '')
          .match(/\/projects\/([\w-]+)\/(?:[\w-]+)(?:\/([^,./?;:|]+)(#.+)?)?$/);

      var proj = m[1];
      var page = m[2] ? decodeURIComponent(m[2]) : null;
      var anchor = m[3] ? decodeURIComponent(m[3]) : null;

      var r = [];

      if ((proj !== self._project.key) || !page) r.push(proj + ':');
      if (page) r.push(page);
      if (anchor) r.push(anchor);
      if ((page !== content) && (proj !== content)) r.push('|' + content);

      return '[[' + r.join('') + ']]';
    }
  };
};

RedmineTinymceEditor.prototype._toTextTextile = function(content) {
  var self = this;

  var colorRgbToHex = function(str) {
    // RedCloth does not allow CSS function.
    return str
      .replace(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/g, function(s, r, g, b) {
        return '#' + [r, g, b].map(function(x) {
          return ('0' + parseInt(x).toString(16)).slice(-2);
        }).join('');
      });
  };

  var styles = function(node) {
    var attr = {};

    // Defined in redcloth3.rb
    var STYLES_RE = /^(color|width|height|border|background|padding|margin|font|float)(-[a-z]+)*:\s*((\d+%?|\d+px|\d+(\.\d+)?em|#[0-9a-f]+|[a-z]+)\s*)+$/i;

    // FIXME: Property cssText depends on the browser.
    colorRgbToHex(node.style.cssText)
      .split(/\s*;\s*/)
      .filter(function(value) {
        return STYLES_RE.test(value);
      }).forEach(function(str) {
        var val = str.split(/\s*:\s*/);

        attr[val[0]] = val[1];
      });

    return attr;
  };

  var styleAttr = function(node) {
    var attr = styles(node);

    // For image resizing
    ['width', 'height'].forEach(function(name) {
      var val = node.getAttribute(name);

      if (val) attr[name] = val + 'px';
    });

    var style = Object.keys(attr).map(function(key) {
      return key + ': ' + attr[key] + ';';
    }).sort().join(' ');

    return (style.length > 0) ? '{' + style + '}' : '';
  };

  var classAttr = function(node) {
    var classes = node.classList;

    return (classes.length > 0) ? '(' + classes.value.replace(/wiki-class-/g, '') + ')' : '';
  };

  var img = function(node) {
    var alt = node.alt ? '(' + node.alt + ')' : '';

    return '!' + styleAttr(node) + self._imageUrl(node.src) + alt + '!';
  };

  var tableCellOption = function(node) {
    var attr = [];

    if ((node.nodeName === 'TH') ||
        (node.parentNode.parentNode.nodeName === 'THEAD')) attr.push('_');

    if (node.colSpan > 1) attr.push('\\' + node.colSpan);
    if (node.rowSpan > 1) attr.push('/' + node.rowSpan);

    if (node.style.textAlign === 'center') attr.push('=');
    else if (node.style.textAlign === 'right') attr.push('>');
    else if (node.style.textAlign === 'left') attr.push('<');

    if (node.style.verticalAlign === 'top') attr.push('^');
    else if (node.style.verticalAlign === 'bottom') attr.push('~');

    var style = styleAttr(node);

    if (style.length > 0) attr.push(style);

    return (attr.length > 0) ? attr.join('') + '.' : '';
  };

  var NT = '<notextile></notextile>';

  var converters = [{
    filter: 'br',
    replacement: function(content) {
      return content + '\n';
    }
  }, {
    // Underline
    filter: function(node) {
      var name = node.nodeName;

      return (name === 'U') ||
        ((name === 'SPAN') && (node.style.textDecoration === 'underline'));
    },
    replacement: function(content, node) {
      return gluableContent('+' + styleAttr(node) + content + '+', node, NT);
    }
  }, {
    // Strike-through
    filter: function(node) {
      var name = node.nodeName;

      return (name === 'S') ||
        ((name === 'SPAN') && (node.style.textDecoration === 'line-through'));
    },
    replacement: function(content, node) {
      return gluableContent('-' + styleAttr(node) + content + '-', node, NT);
    }
  }, {
    // Span
    filter: 'span',
    replacement: function(content, node) {
      // Remove percentage value because RedCloth3 can't parse correctly.
      var attr = styleAttr(node).replace(/\s*\d+%/g, '');
      var classes = classAttr(node);

      if (((attr.length > 0) || (classes.length > 0)) &&
              (content.length > 0) &&
              (node.parentNode.nodeName !== 'SPAN')) {
        return gluableContent('%' + classes + attr + content + '%', node, NT);
      } else {
        return content;
      }
    }
  }, {
    // Bold
    filter: ['strong', 'b', 'mark'],
    replacement: function(content, node) {
      return gluableContent('*' + styleAttr(node) + content + '*', node, NT);
    }
  }, {
    // Italic
    filter: ['em', 'q'],
    replacement: function(content, node) {
      return gluableContent('_' + styleAttr(node) + content + '_', node, NT);
    }
  }, {
    // Image
    filter: 'img',
    replacement: function(content, node) {
      return gluableContent(img(node), node, ' ');
    }
  }, {
    // Image link
    filter: function(node) {
      return (node.nodeName === 'A') && node.firstChild &&
        (node.firstChild.nodeName === 'IMG');
    },
    replacement: function(content, node) {
      return gluableContent(img(node.firstChild) + ':' + node.href, node, ' ');
    }
  }, {
    // Anchor
    filter: function(node) {
      return (node.nodeName === 'A') && (node.textContent.length === 0);
    },
    replacement: function() {
      return '';
    }
  }, self._wikiLinkRule(), {
    // Link
    filter: function(node) {
      return (node.nodeName === 'A') && node.getAttribute('href');
    },
    replacement: function(content, node) {
      var href = node.getAttribute('href');

      var isAutoLink = href &&
          ((href === 'mailto:' + content) ||
           (/^(http|https|ftp|ftps):/.test(href) &&
            ((href === content) || (href === content + '/'))));

      if (isAutoLink && !node.title) {
        return gluableContent(content, node, ' ');
      } else {
        var titlePart = node.title ? ' (' + node.title + ')' : '';
        var c = '"' + content +  titlePart + '":' + href;

        return gluableContent(c, node, NT);
      }
    }
  } , {
    // Abbrev
    filter: 'abbr',
    replacement: function(content, node) {
      return content + '(' + node.title + ')';
    }
  }, {
    // Line
    filter: 'hr',
    replacement: function() {
      return '---';
    }
  }, {
    // Code
    filter: ['code', 'kbd', 'samp', 'tt', 'var'],
    replacement: function(content, node) {
      return (node.parentNode.nodeName === 'PRE') ?
        content : '@' + content + '@';
    }
  }, {
    // Preformatted
    filter: 'pre',
    replacement: function(content, node) {
      if (node.firstChild && (node.firstChild.nodeName === 'CODE')) {
        var code = node.firstChild.className;
        var lang = node.className.match(/language-(\S+)/);

        var klass = code ? code :
            lang ? lang[1] : null;

        var attr = klass ? ' class="' + klass + '"' : '';

        return '\n\n<pre><code' + attr + '>\n' +
          content.replace(/\s?$/, '\n') + '</code></pre>\n\n';
      }
      else {
        return '\n\n<pre>\n' + content + '</pre>\n\n';
      }
    }
  }, {
    // Quote
    filter: 'blockquote',
    replacement: function(content) {
      return content.trim().replace(/\n\n\n+/g, '\n\n').replace(/^/mg, '> ');
    }
  }, {
    // Table
    filter: ['table'],
    replacement: function(content, node) {
      var style = styleAttr(node);
      var attr = (style.length > 0) ? 'table' + style + '.\n' : '';

      return attr + content + '\n';
    }
  }, {
    // Table
    filter: ['thead', 'tbody', 'tfoot'],
    replacement: function(content) {
      return content;
    }
  }, {
    // Table
    filter: 'tr',
    replacement: function(content, node) {
      var style = styleAttr(node);
      var attr = (style.length > 0) ? style + '. ' : '';

      return attr + '|' + content + '\n';
    }
  }, {
    // Table
    filter: ['th', 'td'],
    replacement: function(content, node) {
      return tableCellOption(node) + ' ' +
        content.replace(/\n\n+/g, '\n') + ' |';
    }
  }, {
    // Paragraph in table
    filter: function(node) {
      return (node.nodeName === 'P') && ($(node).closest('table').length > 0);
    },
    replacement: function(content) {
      return content;
    }
  }, {
    // Block
    filter: [
      'div', 'address', 'article', 'aside', 'footer', 'header', 'nav',
      'section', 'dl', 'dt', 'figcaption', 'figure', 'label', 'legend',
      'option', 'progress', 'textarea', 'dialog', 'summary', 'center'
    ],
    replacement: function(content) {
      return content + '\n\n';
    }
  }, {
    // Content
    filter: [
      'hgroup', 'dd', 'main', 'bdi', 'bdo', 'cite', 'data', 'dfn',
      'ruby', 'small', 'time', 'audio', 'track', 'video', 'picture', 'caption',
      'button', 'datalist', 'fieldset', 'form', 'meter', 'optgroup', 'select',
      'details', 'big'
    ],
    replacement: function(content) {
      return content;
    }
  }, {
    // None
    filter: [
      'rp', 'rt', 'rtc', 'wbr', 'area', 'map', 'embed', 'object', 'param',
      'source', 'canvas', 'noscript', 'script', 'input', 'output'
    ],
    replacement: function() {
      return '';
    }
  }];

  return toTextile(content, {
    converters: RedmineTinymceEditor._resorceLinkRule.concat(converters),
    ignorePotentialOlTriggers: true
  });
};

RedmineTinymceEditor.prototype._toTextMarkdown = function(content) {
  var self = this;

  if (!self._markdown) self._markdown = self._initMarkdown();

  return self._markdown.turndown(content);
};

RedmineTinymceEditor.prototype._initMarkdown = function() {
  var self = this;

  var turndownService = new TurndownService({
    headingStyle: 'atx'
  });

  // Overrides the method to disable escaping.
  turndownService.escape = function(string) {
    return string;
  };

  if (self._format === 'common_mark')
    turndownService.use(turndownPluginGfm.gfm);
  else
    turndownService.use(turndownPluginGfm.tables);

  if (self._htmlTagAllowed) {
    turndownService.keep(['u', 'sub', 'sup', 'details', 'summary']);
    turndownService.addRule('complexTable', {
      filter: function(node) {
        return node.nodeName === 'TABLE' &&
          node.querySelector('[colspan], [rowspan]');
      },
      replacement: function(content, node) {
        return '\n\n' + node.outerHTML + '\n\n';
      }
    });
  }

  RedmineTinymceEditor._resorceLinkRule.forEach(function(x) {
    turndownService.addRule(x.key, x);
  });

  turndownService.addRule('wiki', self._wikiLinkRule());

  turndownService.addRule('br', {
    // Suppress appending two spaces at the end of the line.
    filter: 'br',
    replacement: function(content, node) {
      return ($(node).closest('table').length > 0) ?
        (self._htmlTagAllowed ? '<br>' : ' ') : '\n';
    }
  }).addRule('div', {
    filter: function(node) {
      return (node.nodeName === 'DIV') && node.style.cssText.length;
    },
    replacement: function(content, node) {
      return '<div style="' + node.style.cssText + '">\n' + content +
        '\n</div>\n';
    }
  }).addRule('p', {
    filter: function(node) {
      return (node.nodeName === 'P') && node.style.cssText.length;
    },
    replacement: function(content, node) {
      return '<p style="' + node.style.cssText + '">' + content + '</p>\n';
    }
  }).addRule('span', {
    filter: function(node) {
      return (node.nodeName === 'SPAN') && node.style.cssText.length;
    },
    replacement: function(content, node) {
      return '<span style="' + node.style.cssText + '">' + content + '</span>';
    }
  }).addRule('bold', {
    filter: ['strong', 'mark'],
    replacement: function(content) {
      return '**' + content + '**';
    }
  }).addRule('italic', {
    filter: ['em', 'q'],
    replacement: function(content) {
      return '*' + content + '*';
    }
  }).addRule('underline', {
    filter: function(node) {
      var name = node.nodeName;

      return (name === 'U') || (name === 'INS') ||
        ((name === 'SPAN') && (node.style.textDecoration === 'underline'));
    },
    replacement: function(content) {
      return '_' + content + '_';
    }
  }).addRule('strikethrough', {
    filter: function(node) {
      var name = node.nodeName;

      return (name === 'S') || (name === 'DEL') ||
        ((name === 'SPAN') && (node.style.textDecoration === 'line-through'));
    },
    replacement: function(content) {
      return '~~' + content + '~~';
    }
  }).addRule('del', {
    filter: 'del',
    replacement: function(content) {
      return '~~' + content + '~~';
    }
  }).addRule('code', {
    filter: ['kbd', 'samp', 'tt', 'var'],
    replacement: function(content) {
      return '`' + content + '`';
    }
  }).addRule('a', {
    filter: function(node) {
      var content = node.textContent;
      var href = node.getAttribute('href');

      return (node.nodeName === 'A') && href &&
        ((href === 'mailto:' + content) ||
         (/^(http|https|ftp|ftps):/.test(href) &&
          ((href === content) || (href === content + '/'))));
    },
    replacement: function(content, node) {
      return self._gluableContent(content, node, ' ');
    }
  }).addRule('table', {
    filter: 'table',
    replacement: function(content) {
      return content;
    }
  }).addRule('pTable', {
    // Paragraph in table
    filter: function(node) {
      return (node.nodeName === 'P') && ($(node).closest('table').length > 0);
    },
    replacement: function(content) {
      return content;
    }
  }).addRule('pre', {
    filter: 'pre',
    replacement: function(content, node) {
      var lang = node.className.match(/language-(\S+)/);

      var klass = lang ? lang[1] : null;

      var opt = klass ? ' ' + klass : '';

      return '~~~' + opt + '\n' + content.replace(/\n?$/, '\n') + '~~~\n\n';
    }
  }).addRule('blockquote', {
    filter: 'blockquote',
    replacement: function(content) {
      return content.trim().replace(/\n\n\n+/g, '\n\n').replace(/^/mg, '> ');
    }
  }).addRule('img', {
    filter: 'img',
    replacement: function(content, node) {
      return (self._htmlTagAllowed && (node.getAttribute('width') ||
                                       node.getAttribute('height'))) ?
        node.outerHTML :
        '![' + node.alt + '](' + self._imageUrl(node.src) + ')';
    }
  }).addRule('block', {
    filter: [
      'address', 'article', 'aside', 'footer', 'header', 'nav',
      'section', 'dl', 'dt', 'figcaption', 'figure', 'label', 'legend',
      'option', 'progress', 'textarea', 'dialog', 'summary', 'center'
    ],
    replacement: function(content) {
      return content + '\n\n';
    }
  }).addRule('content', {
    filter: [
      'hgroup', 'dd', 'main', 'bdi', 'bdo', 'cite', 'data', 'dfn',
      'ruby', 'small', 'time', 'audio', 'track', 'video', 'picture', 'caption',
      'button', 'datalist', 'fieldset', 'form', 'meter', 'optgroup', 'select',
      'details', 'big', 'abbr'
    ],
    replacement: function(content) {
      return content;
    }
  }).addRule('none', {
    filter: [
      'rp', 'rt', 'rtc', 'wbr', 'area', 'map', 'embed', 'object', 'param',
      'source', 'canvas', 'noscript', 'script', 'output'
    ],
    replacement: function() {
      return '';
    }
  }).keep(['sup', 'sub']);

  return turndownService;
};

RedmineTinymceEditor.prototype._setPreview = function() {
  var self = this;

  var previewData = function(textarea) {
    var params = [$.param($("input[name^='attachments']"))];

    var name = self._oldPreviewAccess ? textarea[0].name : 'text';

    var data = {};
    data[name] = textarea[0].value + ' ';

    params.push($.param(data));

    return params.join('&');
  };

  self._preview.css('min-height', self._visualEditor.height());

  $.ajax({
    type: 'POST',
    url: self._previewUrl,
    data: previewData(self._jstEditorTextArea),
    success: function(data) {
      self._preview.html(data);
    }
  });
};

RedmineTinymceEditor.prototype._codeLanguages = function() {
  var self = this;
  var languages = window.userHlLanguages
    ? window.userHlLanguages // Redmine 4.2+
    : self._oldPreviewAccess ? [
      // CodeRay (Redmine 3)
      'c', 'cpp', 'clojure', 'css', 'delphi', 'diff', 'erb', 'go', 'groovy',
      'haml', 'html', 'java', 'javascript', 'json', 'lua', 'php', 'python',
      'ruby', 'sass', 'sql', 'taskpaper', 'text', 'xml', 'yaml'
    ] : [
      // Rouge (Redmine 4)
      'c', 'cpp', 'csharp', 'css', 'diff', 'go', 'groovy', 'html', 'java',
      'javascript', 'objc', 'perl', 'php', 'python', 'r', 'ruby', 'sass',
      'scala', 'shell', 'sql', 'swift', 'xml', 'yaml',
    ];

  return languages.reduce(function (codeLanguages, value) {
    codeLanguages.push({ text: value, value: value});
    return codeLanguages;
  }, []);
};

RedmineTinymceEditor.prototype._attachmentCallback = function(name, id) {
  var self = this;

  if (self._attachmentUploading[name]) {
    if (RedmineTinymceEditor._isImageFile(name)) {
      self._insertImage(name, id);
    } else {
      self._insertAttachment(name);
    }

    self._attachmentUploading[name] = false;
  }
};

RedmineTinymceEditor.prototype._wikiLinkDialog = function() {
  var self = this;

  var insertLink = (data) => {
    var proj = data.project;
    var page = data.page;
    var text = data.text || ((page !== '?') ? page : proj);

    var h = ['projects', proj, 'wiki'];

    if (page !== '?') h.push(encodeURIComponent(page));

    var href = self._prefix + h.join('/');
    var c = '<a class="wiki-page" href="' + href + '">' +
        text.replace(/_/g, ' ') + '</a>';

    self._editor.insertContent(c);
  };

  var openDialog = function(key) {
    var arg = {
      title: self._i18n.insertWikiLink,
      body: {
        type: 'panel',
        items: [
          {
            type: 'selectbox',
            name: 'project',
            label: self._i18n.project,
            items: self._cache.wiki.project
          }, {
            type: 'selectbox',
            name: 'page',
            label: self._i18n.page,
            items: self._cache.wiki.page[key]
          }, {
            type: 'input',
            name: 'text',
            label: self._i18n.text,
          }
        ]
      },
      buttons: [
        {
          type: 'cancel',
          name: 'closeButton',
          text: self._i18nText('cancel')
        }, {
          type: 'submit',
          name: 'submitButton',
          text: self._i18nText('ok'),
          buttonType: 'primary'
        }
      ],
      initialData: {
        project: key
      },
      onChange: (api, detail) => {
        if (detail.name == 'project') {
          createDialog(api.getData().project);
          api.close();
        }
      },
      onSubmit: (api) => {
        insertLink(api.getData());
        api.close();
      }
    };

    self._editor.windowManager.open(arg);
  };

  var createDialog = function(key) {
    if (self._cache.wiki.page[key]) {
      openDialog(key);
    } else {
      var url = self._prefix + 'editor/projects/' + key + '/wikis';

      $.getJSON(url, {}).done(function(data) {
        var p = [{text: self._i18n.mainPage, value: '?'}];

        data.forEach(function(x) {
          p.push({text: x.title.replace(/_/g, ' '), value: x.title});
        });

        self._cache.wiki.page[key] = p;

        openDialog(key);
      });
    }
  };

  if (self._cache.wiki) {
    createDialog(self._project.key || self._cache.wiki.project[0].value);
  } else {
    var url = self._prefix + 'editor/projects';

    $.getJSON(url, {}).done(function(data) {
      var p = data.map(function(x) {
        return {text: x.name, value: x.identifier};
      }).sort(function(a, b) {
        return a.text.toUpperCase() > b.text.toUpperCase();
      });

      self._cache.wiki = {project: p, page: {}};

      createDialog(self._project.key || p[0].value);
    });
  }
};

RedmineTinymceEditor.prototype._setChanged = function() {
  var self = this;

  // Warn before leaving page with unsaved changes.
  self._jstEditorTextArea.data('changed', 'changed');
};

var RedmineTinymceEditorCollab = function(options) {
  options = options || {};

  this._issueId = options.issueId;
  this._presenceUrl = options.presenceUrl || null;
  this._readReceiptUrl = options.readReceiptUrl || null;
  this._i18n = options.i18n || {};
  this._presenceInterval = options.presenceInterval || 15000;
  this._readReceiptInterval = options.readReceiptInterval || 60000;
  this._presenceTimer = null;
  this._readReceiptTimer = null;
  this._bar = null;
};

RedmineTinymceEditorCollab.init = function(options) {
  var collab = new RedmineTinymceEditorCollab(options);

  collab.start();

  return collab;
};

RedmineTinymceEditorCollab.prototype.start = function() {
  var self = this;

  if (!self._issueId) return false;
  if (!self._presenceUrl && !self._readReceiptUrl) return false;
  if (!self._ensureBar()) return false;

  if (self._readReceiptUrl) {
    self._pollReadReceipt();
    self._readReceiptTimer = window.setInterval(function() {
      if (!self._isHidden()) self._pollReadReceipt();
    }, self._readReceiptInterval);
  }

  if (self._presenceUrl) {
    self._pollPresence();
    self._presenceTimer = window.setInterval(function() {
      if (!self._isHidden()) self._pollPresence();
    }, self._presenceInterval);
  }

  $(window).on('pagehide.redmineTinymceCollab', function() {
    self.stop();
  });

  return true;
};

RedmineTinymceEditorCollab.prototype.stop = function() {
  if (this._presenceTimer !== null) {
    window.clearInterval(this._presenceTimer);
    this._presenceTimer = null;
  }

  if (this._readReceiptTimer !== null) {
    window.clearInterval(this._readReceiptTimer);
    this._readReceiptTimer = null;
  }
};

RedmineTinymceEditorCollab.prototype._isHidden = function() {
  return (typeof document !== 'undefined') && (document.visibilityState === 'hidden');
};

RedmineTinymceEditorCollab.prototype._ensureBar = function() {
  if (this._bar) return true;

  var content = $('#content');

  if (content.length === 0) return false;

  this._bar = $('<div class="tinymce-collab-bar"></div>');

  var heading = content.find('h2').first();

  if (heading.length > 0) this._bar.insertAfter(heading);
  else this._bar.prependTo(content);

  return true;
};

RedmineTinymceEditorCollab.prototype._text = function(key, users) {
  var text = this._i18n[key] || key;

  return text.split('%{users}').join(users || '');
};

RedmineTinymceEditorCollab.prototype._post = function(url, onSuccess) {
  var self = this;
  var token = $('meta[name="csrf-token"]').attr('content');

  $.ajax({
    url: url,
    type: 'POST',
    dataType: 'json',
    data: {issue_id: self._issueId},
    headers: token ? {'X-CSRF-Token': token} : {}
  }).done(function(response) {
    onSuccess(response || {});
  });
};

RedmineTinymceEditorCollab.prototype._pollPresence = function() {
  var self = this;

  self._post(self._presenceUrl, function(response) {
    var names = (response.users || []).map(function(user) {
      return user.name;
    }).join(', ');

    self._bar.find('.tinymce-collab-presence').remove();

    if (names) {
      $('<span class="tinymce-collab-presence"></span>')
        .text(self._text('viewingNow', names))
        .prependTo(self._bar);
    }
  });
};

RedmineTinymceEditorCollab.prototype._pollReadReceipt = function() {
  var self = this;

  self._post(self._readReceiptUrl, function(response) {
    var names = (response.readers || []).map(function(reader) {
      return reader.name;
    }).join(', ');

    self._bar.find('.tinymce-collab-readers').remove();

    if (names) {
      $('<span class="tinymce-collab-readers"></span>')
        .text(self._text('readBy', names))
        .appendTo(self._bar);
    }
  });
};

RedmineTinymceEditor.Collab = RedmineTinymceEditorCollab;

return RedmineTinymceEditor;
}));
