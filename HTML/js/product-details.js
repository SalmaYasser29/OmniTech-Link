(function (window, document) {
  'use strict';

  const catalogApi = window.OmniTechCatalog;

  function renderImageSlides(images, alt) {
    return images.map(function (src) {
      return (
        '<div class="swiper-slide">' +
          '<img src="' + catalogApi.escapeHtml(src) + '" width="1760" height="900" loading="lazy" alt="' + catalogApi.escapeHtml(alt) + '" />' +
        '</div>'
      );
    }).join('');
  }

  function renderNotFound(backUrl, heading, message) {
    const closeBtn = document.querySelector('.button-close');
    const metaList = document.querySelector('.post-meta');
    const titleEl = document.querySelector('.section-masthead h1');
    const codeWrap = document.querySelector('.figure-info');
    const sliderWrapper = document.querySelector('.js-slider-portfolio-item .swiper-wrapper');
    const descEl = document.querySelector('.section-info__quote h2');

    document.title = heading + ' – OmniTech';

    if (closeBtn) {
      closeBtn.setAttribute('href', backUrl);
    }
    if (metaList) {
      metaList.innerHTML = '<li><a href="products.html">Products</a></li>';
    }
    if (titleEl) {
      titleEl.textContent = heading;
    }
    if (codeWrap) {
      codeWrap.style.display = 'none';
    }
    if (sliderWrapper) {
      sliderWrapper.innerHTML = '';
    }
    if (descEl) {
      descEl.textContent = message;
    }
  }

  function init() {
    const titleEl = document.querySelector('.section-masthead h1');
    if (!titleEl) {
      return Promise.resolve();
    }

    const params = catalogApi.getParams();

    return catalogApi.loadCatalog().then(function (catalog) {
      const product = catalogApi.findProduct(catalog, params.productId);
      if (!product) {
        renderNotFound('products.html', 'Product Not Found', 'Please return to our products page to browse available items.');
        return;
      }

      const category = params.categoryId ? catalogApi.findCategory(product, params.categoryId) : null;
      if (params.categoryId && !category) {
        renderNotFound(
          catalogApi.buildCategoryUrl(product.id),
          'Category Not Found',
          'Please return to ' + product.name + ' to browse available categories.'
        );
        return;
      }

      const subcategory = category && params.subcategoryId
        ? catalogApi.findSubcategory(category, params.subcategoryId)
        : null;
      if (params.subcategoryId && !subcategory) {
        renderNotFound(
          catalogApi.buildCategoryUrl(product.id, category.id),
          'Category Not Found',
          'Please return to ' + category.name + ' to browse available categories.'
        );
        return;
      }

      const item = catalogApi.findItem(product, category, params.itemId, subcategory);
      if (!item) {
        let backFallback = catalogApi.buildCategoryUrl(product.id);
        if (subcategory) {
          backFallback = Array.isArray(subcategory.items) && subcategory.items.length > 1
            ? catalogApi.buildCategoryUrl(product.id, category.id, subcategory.id)
            : catalogApi.buildCategoryUrl(product.id, category.id);
        } else if (category && Array.isArray(category.items) && category.items.length > 1) {
          backFallback = catalogApi.buildCategoryUrl(product.id, category.id);
        }
        renderNotFound(
          backFallback,
          'Item Not Found',
          'Please return to the previous page to select an available item.'
        );
        return;
      }

      const productUrl = catalogApi.buildCategoryUrl(product.id);
      let backUrl = productUrl;
      if (subcategory) {
        backUrl = Array.isArray(subcategory.items) && subcategory.items.length > 1
          ? catalogApi.buildCategoryUrl(product.id, category.id, subcategory.id)
          : catalogApi.buildCategoryUrl(product.id, category.id);
      } else if (category && Array.isArray(category.items) && category.items.length > 1) {
        backUrl = catalogApi.buildCategoryUrl(product.id, category.id);
      }

      const closeBtn = document.querySelector('.button-close');
      const metaList = document.querySelector('.post-meta');
      const codeWrap = document.querySelector('.figure-info');
      const codeEl = document.querySelector('.figure-info__value');
      const sliderWrapper = document.querySelector('.js-slider-portfolio-item .swiper-wrapper');
      const descEl = document.querySelector('.section-info__quote h2');
      const metaDesc = document.querySelector('meta[name="description"]');

      document.title = item.name + ' – OmniTech';
      if (metaDesc && item.description) {
        metaDesc.setAttribute('content', item.description);
      }

      if (closeBtn) {
        closeBtn.setAttribute('href', backUrl);
      }

      if (metaList) {
        let metaHtml = '<li><a href="' + catalogApi.escapeHtml(productUrl) + '">' + catalogApi.escapeHtml(product.name) + '</a></li>';
        if (category && subcategory) {
          metaHtml += '<li><a href="' + catalogApi.escapeHtml(catalogApi.buildCategoryUrl(product.id, category.id)) + '">' + catalogApi.escapeHtml(category.name) + '</a></li>';
          metaHtml += '<li>' + catalogApi.escapeHtml(subcategory.name) + '</li>';
        } else if (category) {
          metaHtml += '<li>' + catalogApi.escapeHtml(category.name) + '</li>';
        }
        metaList.innerHTML = metaHtml;
      }

      titleEl.textContent = item.name;

      if (codeEl && codeWrap) {
        if (item.code) {
          codeEl.textContent = item.code;
          codeWrap.style.display = '';
        } else {
          codeWrap.style.display = 'none';
        }
      }

      if (sliderWrapper) {
        const images = Array.isArray(item.images) && item.images.length
          ? item.images
          : (item.thumbnail ? [item.thumbnail] : []);
        sliderWrapper.innerHTML = renderImageSlides(images, item.name);
      }

      if (descEl) {
        descEl.textContent = item.description || '';
      }
    }).catch(function (error) {
      renderNotFound('products.html', 'Unable to Load Item', 'Please make sure the site is served over HTTP so data/products.json can be loaded.');
      throw error;
    });
  }

  catalogApi.setReady(init());
})(window, document);
