(function (window, document) {
  'use strict';

  const catalogApi = window.OmniTechCatalog;

  function renderSlide(title, href, image, alt) {
    return (
      '<div class="swiper-slide">' +
        '<div class="slider-fullscreen4__slide-wrapper-bg">' +
          '<header class="slider-fullscreen4__slide-header">' +
            '<div class="slider-fullscreen4__slide-headline"></div>' +
            '<h2>' + catalogApi.escapeHtml(title) + '</h2>' +
          '</header>' +
          '<a class="slider-fullscreen4__slide-button button-square" href="' + catalogApi.escapeHtml(href) + '">' +
            '<svg version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">' +
              '<g fill="none" fill-rule="evenodd">' +
                '<rect class="rect" width="100%" height="100%"></rect>' +
              '</g>' +
            '</svg>' +
            '<span>arrow_forward</span>' +
          '</a>' +
          '<img class="slider-fullscreen4__slide-bg of-cover" src="' + catalogApi.escapeHtml(image) + '" width="960" height="2160" loading="lazy" alt="' + catalogApi.escapeHtml(alt || title) + '" />' +
          '<div class="slider-fullscreen4__slide-overlay overlay"></div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderEmptyState(wrapper, title, href, fallbackImage) {
    document.title = title + ' – OmniTech';
    wrapper.innerHTML = renderSlide(title, href, fallbackImage || 'img/assets/products/cctv/img-1.jpeg', title);
  }

  function init() {
    const wrapper = document.querySelector('.js-slider-fullscreen4 .swiper-wrapper');
    if (!wrapper) {
      return Promise.resolve();
    }

    const params = catalogApi.getParams();

    return catalogApi.loadCatalog().then(function (catalog) {
      const product = catalogApi.findProduct(catalog, params.productId);

      if (!product) {
        renderEmptyState(wrapper, 'Product Not Found', 'products.html');
        return;
      }

      const hasCategories = Array.isArray(product.categories) && product.categories.length > 0;
      const hasDirectItems = Array.isArray(product.items) && product.items.length > 0;

      // Mode 1: Category selected -> show subcategories or items inside that category
      if (params.categoryId) {
        const category = catalogApi.findCategory(product, params.categoryId);
        if (!category) {
          renderEmptyState(
            wrapper,
            'Category Not Found',
            catalogApi.buildCategoryUrl(product.id),
            product.image
          );
          return;
        }

        // Mode 1a: Subcategory selected -> show items inside that subcategory
        if (params.subcategoryId) {
          const subcategory = catalogApi.findSubcategory(category, params.subcategoryId);
          if (!subcategory) {
            renderEmptyState(
              wrapper,
              'Category Not Found',
              catalogApi.buildCategoryUrl(product.id, category.id),
              category.image || product.image
            );
            return;
          }

          const subItems = Array.isArray(subcategory.items) ? subcategory.items : [];
          if (!subItems.length) {
            renderEmptyState(
              wrapper,
              'No Items Found',
              catalogApi.buildCategoryUrl(product.id, category.id),
              subcategory.image || category.image || product.image
            );
            return;
          }

          document.title = subcategory.name + ' | ' + category.name + ' | ' + product.name + ' – OmniTech';
          wrapper.innerHTML = subItems.map(function (item) {
            const title = item.slideTitle || item.name;
            const image = item.thumbnail || (Array.isArray(item.images) && item.images[0]) || subcategory.image || category.image || product.image;
            const href = catalogApi.buildDetailsUrl(product.id, category.id, item.id, subcategory.id);
            return renderSlide(title, href, image, item.name);
          }).join('');
          return;
        }

        // Mode 1b: Category has nested subcategories -> show subcategories
        const subcategories = Array.isArray(category.categories) ? category.categories : [];
        if (subcategories.length > 0) {
          document.title = category.name + ' | ' + product.name + ' – OmniTech';
          wrapper.innerHTML = subcategories.map(function (subcategory) {
            const subItems = Array.isArray(subcategory.items) ? subcategory.items : [];
            const href = subItems.length === 1
              ? catalogApi.buildDetailsUrl(product.id, category.id, subItems[0].id, subcategory.id)
              : catalogApi.buildCategoryUrl(product.id, category.id, subcategory.id);
            const image = subcategory.image || category.image || product.image;
            return renderSlide(subcategory.name, href, image, subcategory.name);
          }).join('');
          return;
        }

        // Mode 1c: Category has direct items -> show items
        const items = Array.isArray(category.items) ? category.items : [];
        if (!items.length) {
          renderEmptyState(
            wrapper,
            'No Items Found',
            catalogApi.buildCategoryUrl(product.id),
            category.image || product.image
          );
          return;
        }

        document.title = category.name + ' | ' + product.name + ' – OmniTech';
        wrapper.innerHTML = items.map(function (item) {
          const title = item.slideTitle || item.name;
          const image = item.thumbnail || (Array.isArray(item.images) && item.images[0]) || category.image || product.image;
          const href = catalogApi.buildDetailsUrl(product.id, category.id, item.id);
          return renderSlide(title, href, image, item.name);
        }).join('');
        return;
      }

      // Mode 2: Product with categories -> show categories
      if (hasCategories) {
        document.title = product.name + ' – OmniTech';
        wrapper.innerHTML = product.categories.map(function (category) {
          const items = Array.isArray(category.items) ? category.items : [];
          // If a category has only 1 item, open its details page directly
          const href = items.length === 1
            ? catalogApi.buildDetailsUrl(product.id, category.id, items[0].id)
            : catalogApi.buildCategoryUrl(product.id, category.id);
          const image = category.image || product.image;
          return renderSlide(category.name, href, image, category.name);
        }).join('');
        return;
      }

      // Mode 3: Product with direct items (no categories required, e.g. Smart Solutions)
      if (hasDirectItems) {
        document.title = product.name + ' – OmniTech';
        wrapper.innerHTML = product.items.map(function (item) {
          const title = item.slideTitle || item.name;
          const image = item.thumbnail || (Array.isArray(item.images) && item.images[0]) || product.image;
          const href = catalogApi.buildDetailsUrl(product.id, null, item.id);
          return renderSlide(title, href, image, item.name);
        }).join('');
        return;
      }

      renderEmptyState(wrapper, 'No Items Available', 'products.html', product.image);
    }).catch(function (error) {
      renderEmptyState(wrapper, 'Unable to Load Products', 'products.html');
      throw error;
    });
  }

  catalogApi.setReady(init());
})(window, document);
