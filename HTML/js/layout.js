(function (window, document) {
  'use strict';

  const PARTIALS = {
    header: 'header.html'
  };

  function loadPartial(placeholder) {
    const key = placeholder.getAttribute('data-include');
    const url = PARTIALS[key];

    if (!url) {
      return Promise.resolve();
    }

    return fetch(url)
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Failed to load ' + url + ' (HTTP ' + response.status + ')');
        }
        return response.text();
      })
      .then(function (html) {
        placeholder.outerHTML = html;
      })
      .catch(function (error) {
        console.error('[OmniTechLayout]', error);
      });
  }

  function init() {
    const placeholders = document.querySelectorAll('[data-include]');
    if (!placeholders.length) {
      return Promise.resolve();
    }

    const tasks = Array.prototype.map.call(placeholders, loadPartial);
    return Promise.all(tasks);
  }

  window.__layoutReady = init();
})(window, document);
