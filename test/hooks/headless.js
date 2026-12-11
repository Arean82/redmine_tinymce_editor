/*
 * Setup global variables for Node.js to match browser setup.
 */
if (typeof exports === 'object') {
  exports.mochaHooks = {
    async beforeAll() {
      var { JSDOM } = require('jsdom');
      var { window } = new JSDOM(
        '<!doctype html><html><head></head><body></body></html>', {
        url: 'https://example.org/',
      });

      global.chai = require('chai');

      global.window = window;
      global.document = window.document;
      global.DOMParser = window.DOMParser;

      global.MutationObserver = window.MutationObserver;
      global.Node = window.Node;
      global.NodeFilter = window.NodeFilter;

      window.matchMedia = () => ({
        matches: false,
        addListener: () => {},
        removeListener: () => {}
      });

      // jsdom does not implement CSS.escape, which TinyMCE uses for selectors.
      if (!window.CSS) window.CSS = {};
      if (typeof window.CSS.escape !== 'function') {
        window.CSS.escape = function (value) {
          return String(value).replace(/[^a-zA-Z0-9_\u00A0-\uFFFF-]/g, '\\$&');
        };
      }
      global.CSS = window.CSS;

      var jquery = require('jquery');
      var $ = (typeof jquery === 'function' && !jquery.fn) ? jquery(window) : jquery;

      global.$ = window.$ = $;
      global.jQuery = window.jQuery = $;

      var tinymce = require('../../assets/javascripts/tinymce/tinymce.js');
      global.tinymce = window.tinymce = tinymce;

      // Register the model and icon pack up front so TinyMCE does not try to
      // fetch them over HTTP, which jsdom cannot do.
      require('../../assets/javascripts/tinymce/models/dom/model.js');
      require('../../assets/javascripts/tinymce/icons/default/icons.js');

      global.RedmineTinymceEditor =
        require('../../assets/javascripts/RedmineTinymceEditor');

      require('../../assets/javascripts/RedmineFormatPlugin');

      // TinyMCE only fires the editor 'init' event once the document is ready.
      await new Promise(function (resolve) {
        if (window.document.readyState === 'complete') {
          resolve();
        } else {
          window.addEventListener('load', function () { resolve(); });
        }
      });
    },
    afterAll() {
      delete global.chai;
      delete global.window;
      delete global.document;
      delete global.DOMParser;
      delete global.tinymce;
      delete global.$;
      delete global.jQuery;
      delete global.MutationObserver;
      delete global.Node;
      delete global.NodeFilter;
      delete global.CSS;
      delete global.RedmineTinymceEditor;
    },
  };
}
