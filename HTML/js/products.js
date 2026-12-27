(function (window, document) {
  'use strict';

  const catalogApi = window.OmniTechCatalog;

  const LAYOUT_PRESETS = {
    'horizontal-right': {
      rowClass: 'justify-content-end figure-portfolio_horizontal figure-portfolio_right',
      linkClass: 'col col-lg-10',
      width: 1890,
      height: 1260
    },
    'vertical-left': {
      rowClass: 'justify-content-start figure-portfolio_vertical figure-portfolio_left',
      linkClass: 'col col-lg-5',
      width: 916,
      height: 1374
    },
    'vertical-right': {
      rowClass: 'justify-content-end figure-portfolio_vertical figure-portfolio_right',
      linkClass: 'col col-lg-5',
      width: 916,
      height: 1374
    },
    'horizontal-left': {
      rowClass: 'justify-content-start figure-portfolio_horizontal figure-portfolio_left',
      linkClass: 'col col-lg-10',
      width: 1890,
      height: 1260
    }
  };

  const DEFAULT_LAYOUT_ORDER = [
    'horizontal-right',
    'vertical-left',
    'vertical-right',
    'horizontal-left'
  ];

  function renderProductCard(product, index) {
    const layoutKey = product.layout && LAYOUT_PRESETS[product.layout]
      ? product.layout
      : DEFAULT_LAYOUT_ORDER[index % DEFAULT_LAYOUT_ORDER.length];
    const preset = LAYOUT_PRESETS[layoutKey];
    const width = product.imageWidth || preset.width;
    const height = product.imageHeight || preset.height;
    const href = catalogApi.buildCategoryUrl(product.id);
    const info = catalogApi.escapeHtml(product.info || 'Our Products');
    const name = catalogApi.escapeHtml(product.name);
    const image = catalogApi.escapeHtml(product.image || '');

    return (
      '<div class="section-portfolio__wrapper-item">' +
        '<div class="row figure-portfolio ' + preset.rowClass + '" data-os-animation="data-os-animation">' +
          '<a class="figure-portfolio__link ' + preset.linkClass + '" href="' + catalogApi.escapeHtml(href) + '">' +
            '<div class="figure-portfolio__wrapper-img overflow">' +
              '<div class="overflow__curtain bg-accent"></div>' +
              '<div class="overflow__content">' +
                '<img src="' + image + '" width="' + width + '" height="' + height + '" loading="lazy" alt="' + name + '" />' +
              '</div>' +
            '</div>' +
            '<div class="figure-portfolio__info">' + info + '</div>' +
            '<header class="figure-portfolio__header">' +
              '<div class="figure-portfolio__headline"></div>' +
              '<h2>' + name + '</h2>' +
            '</header>' +
          '</a>' +
        '</div>' +
      '</div>'
    );
  }

  function init() {
    const container = document.querySelector('.section-portfolio .container');
    if (!container) {
      return Promise.resolve();
    }

    return catalogApi.loadCatalog().then(function (catalog) {
      if (!catalog || !Array.isArray(catalog.products) || !catalog.products.length) {
        return;
      }

      container.innerHTML = catalog.products
        .map(renderProductCard)
        .join('');
    });
  }

  catalogApi.setReady(init());
})(window, document);
