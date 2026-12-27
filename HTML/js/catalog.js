(function (window) {
  'use strict';

  const DATA_URL = 'data/products.json';
  let catalogPromise = null;

  function loadCatalog() {
    if (!catalogPromise) {
      catalogPromise = fetch(DATA_URL).then(function (response) {
        if (!response.ok) {
          throw new Error('Failed to load ' + DATA_URL + ' (HTTP ' + response.status + ')');
        }
        return response.json();
      });
    }
    return catalogPromise;
  }

  function getParams() {
    const search = new URLSearchParams(window.location.search);
    return {
      productId: search.get('product'),
      categoryId: search.get('category'),
      subcategoryId: search.get('subcategory'),
      itemId: search.get('item')
    };
  }

  function findProduct(catalog, productId) {
    if (!catalog || !Array.isArray(catalog.products) || !productId) {
      return null;
    }
    return catalog.products.find(function (p) {
      return p.id === productId;
    }) || null;
  }

  function findCategory(product, categoryId) {
    if (!product || !Array.isArray(product.categories) || !categoryId) {
      return null;
    }
    return product.categories.find(function (c) {
      return c.id === categoryId;
    }) || null;
  }

  function findSubcategory(category, subcategoryId) {
    if (!category || !Array.isArray(category.categories) || !subcategoryId) {
      return null;
    }
    return category.categories.find(function (sc) {
      return sc.id === subcategoryId;
    }) || null;
  }

  function findItem(product, category, itemId, subcategory) {
    if (!itemId) {
      return null;
    }
    let list = [];
    if (subcategory) {
      list = Array.isArray(subcategory.items) ? subcategory.items : [];
    } else if (category) {
      list = Array.isArray(category.items) ? category.items : [];
    } else if (product) {
      list = Array.isArray(product.items) ? product.items : [];
    }

    return list.find(function (item) {
      return item.id === itemId;
    }) || null;
  }

  function buildCategoryUrl(productId, categoryId, subcategoryId) {
    const params = new URLSearchParams();
    params.set('product', productId);
    if (categoryId) {
      params.set('category', categoryId);
    }
    if (subcategoryId) {
      params.set('subcategory', subcategoryId);
    }
    return 'product-category.html?' + params.toString();
  }

  function buildDetailsUrl(productId, categoryId, itemId, subcategoryId) {
    const params = new URLSearchParams();
    params.set('product', productId);
    if (categoryId) {
      params.set('category', categoryId);
    }
    if (subcategoryId) {
      params.set('subcategory', subcategoryId);
    }
    params.set('item', itemId);
    return 'product-details.html?' + params.toString();
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function setReady(promise) {
    window.__catalogReady = Promise.resolve(promise).catch(function (error) {
      console.error('[OmniTechCatalog]', error);
    });
    return window.__catalogReady;
  }

  window.OmniTechCatalog = {
    DATA_URL: DATA_URL,
    loadCatalog: loadCatalog,
    getParams: getParams,
    findProduct: findProduct,
    findCategory: findCategory,
    findSubcategory: findSubcategory,
    findItem: findItem,
    buildCategoryUrl: buildCategoryUrl,
    buildDetailsUrl: buildDetailsUrl,
    escapeHtml: escapeHtml,
    setReady: setReady
  };
})(window);
