(() => {
  const config = window.SITE_CONFIG || {};
  // Reverse so the newest product added at the end of PRODUCTS appears first.
  const products = Array.isArray(window.PRODUCTS) ? [...window.PRODUCTS].reverse() : [];

  const state = {
    query: "",
    category: "All"
  };

  const els = {
    avatar: document.getElementById("creator-avatar"),
    brandName: document.getElementById("brand-name"),
    handle: document.getElementById("creator-handle"),
    bio: document.getElementById("creator-bio"),
    socialLinks: document.getElementById("social-links"),
    searchInput: document.getElementById("search-input"),
    clearSearch: document.getElementById("clear-search"),
    categoryBar: document.getElementById("category-bar"),
    resultsCount: document.getElementById("results-count"),
    productGrid: document.getElementById("product-grid"),
    emptyState: document.getElementById("empty-state"),
    resetFilters: document.getElementById("reset-filters"),
    footerDisclosure: document.getElementById("footer-disclosure"),
    themeToggle: document.getElementById("theme-toggle"),
    themeIcon: document.getElementById("theme-icon")
  };

  function initTheme() {
    const saved = localStorage.getItem("theme");
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = saved || (prefersDark ? "dark" : "light");
    applyTheme(theme);

    els.themeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      localStorage.setItem("theme", next);
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    els.themeIcon.textContent = theme === "dark" ? "☀" : "☾";
  }

  function renderProfile() {
    const brand = config.brandName || "Creator Picks";
    document.title = `${brand} — Recommended Products`;
    els.brandName.textContent = brand;
    els.handle.textContent = config.handle || "";
    els.handle.hidden = !config.handle;
    els.bio.textContent = config.bio || "";
    els.footerDisclosure.textContent = config.footerDisclosure || "";

    if (config.avatarUrl) {
      els.avatar.textContent = "";
      const img = document.createElement("img");
      img.src = config.avatarUrl;
      img.alt = brand;
      els.avatar.appendChild(img);
    } else {
      els.avatar.textContent = config.avatarText || brand.slice(0, 2).toUpperCase();
    }

    const socials = config.socials || {};
    const socialEntries = [
      { key: "instagram", label: "Instagram" },
      { key: "youtube", label: "YouTube" }
    ];

    els.socialLinks.textContent = "";
    socialEntries.forEach(({ key, label }) => {
      const url = socials[key];
      if (!url) return;
      const link = document.createElement("a");
      link.className = "social-pill";
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = label;
      els.socialLinks.appendChild(link);
    });
  }

  function getCategories() {
    const unique = new Set();
    products.forEach((p) => {
      if (p.category && typeof p.category === "string") {
        unique.add(p.category.trim());
      }
    });
    return ["All", ...Array.from(unique)];
  }

  function renderCategories() {
    const categories = getCategories();
    els.categoryBar.textContent = "";

    categories.forEach((category) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `category-pill${state.category === category ? " active" : ""}`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(state.category === category));
      btn.textContent = category;
      btn.addEventListener("click", () => {
        state.category = category;
        renderCategories();
        renderProducts();
      });
      els.categoryBar.appendChild(btn);
    });
  }

  function matchesFilters(product) {
    if (state.category !== "All" && (product.category || "").trim() !== state.category) {
      return false;
    }

    const q = state.query.trim().toLowerCase();
    if (!q) return true;

    const haystack = [
      product.title,
      product.description,
      product.category,
      product.store,
      product.tag,
      product.price
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return q.split(/\s+/).every((term) => haystack.includes(term));
  }

  function createPlaceholderMedia(category) {
    const wrap = document.createElement("div");
    wrap.className = "card-placeholder";

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.6");

    const rect = document.createElementNS(svgNS, "rect");
    rect.setAttribute("x", "3");
    rect.setAttribute("y", "4");
    rect.setAttribute("width", "18");
    rect.setAttribute("height", "16");
    rect.setAttribute("rx", "2");

    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", "M8 14l2.5-2.5a1 1 0 0 1 1.4 0L16 15.5");

    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", "9");
    circle.setAttribute("cy", "9");
    circle.setAttribute("r", "1.3");

    svg.appendChild(rect);
    svg.appendChild(path);
    svg.appendChild(circle);

    const label = document.createElement("span");
    label.textContent = category || "Recommended Pick";

    wrap.appendChild(svg);
    wrap.appendChild(label);
    return wrap;
  }

  function createProductCard(product) {
    const card = document.createElement("article");
    card.className = "product-card";

    // Media
    const media = document.createElement("div");
    media.className = "card-media";

    if (product.image) {
      const img = document.createElement("img");
      img.src = product.image;
      img.alt = product.title || "Recommended product";
      img.loading = "lazy";
      img.addEventListener("error", () => {
        media.textContent = "";
        media.appendChild(createPlaceholderMedia(product.category));
      });
      media.appendChild(img);
    } else {
      media.appendChild(createPlaceholderMedia(product.category));
    }

    if (product.tag) {
      const tag = document.createElement("span");
      tag.className = "card-tag";
      tag.textContent = product.tag;
      media.appendChild(tag);
    }

    if (product.featured) {
      const feat = document.createElement("span");
      feat.className = "card-featured";
      feat.textContent = "Top Pick";
      media.appendChild(feat);
    }

    card.appendChild(media);

    // Body
    const body = document.createElement("div");
    body.className = "card-body";

    const topRow = document.createElement("div");
    topRow.className = "card-top-row";

    if (product.category) {
      const cat = document.createElement("span");
      cat.className = "card-category";
      cat.textContent = product.category;
      topRow.appendChild(cat);
    }

    if (product.price) {
      const price = document.createElement("span");
      price.className = "card-price";
      price.textContent = product.price;
      topRow.appendChild(price);
    }

    body.appendChild(topRow);

    const title = document.createElement("h2");
    title.className = "card-title";
    title.textContent = product.title || "Untitled Product";
    body.appendChild(title);

    if (product.description) {
      const desc = document.createElement("p");
      desc.className = "card-desc";
      desc.textContent = product.description;
      body.appendChild(desc);
    }

    const footer = document.createElement("div");
    footer.className = "card-footer";

    const store = document.createElement("span");
    store.className = "card-store";
    store.textContent = product.store ? `Via ${product.store}` : "Recommended Link";
    footer.appendChild(store);

    const cta = document.createElement("a");
    cta.className = "card-cta";
    cta.href = product.url || "#";
    cta.target = "_blank";
    cta.rel = "noopener noreferrer";
    cta.textContent = "View Product ↗";
    footer.appendChild(cta);

    body.appendChild(footer);
    card.appendChild(body);
    return card;
  }

  function renderProducts() {
    const filtered = products.filter(matchesFilters);
    els.productGrid.textContent = "";

    const total = products.length;
    const shown = filtered.length;
    els.resultsCount.textContent =
      shown === total
        ? `${total} ${total === 1 ? "product" : "products"}`
        : `Showing ${shown} of ${total} products`;

    if (shown === 0) {
      els.emptyState.hidden = false;
      return;
    }

    els.emptyState.hidden = true;
    const fragment = document.createDocumentFragment();
    filtered.forEach((product) => {
      fragment.appendChild(createProductCard(product));
    });
    els.productGrid.appendChild(fragment);
  }

  function bindEvents() {
    els.searchInput.addEventListener("input", (e) => {
      state.query = e.target.value;
      els.clearSearch.hidden = state.query.length === 0;
      renderProducts();
    });

    els.clearSearch.addEventListener("click", () => {
      state.query = "";
      els.searchInput.value = "";
      els.clearSearch.hidden = true;
      els.searchInput.focus();
      renderProducts();
    });

    els.resetFilters.addEventListener("click", () => {
      state.query = "";
      state.category = "All";
      els.searchInput.value = "";
      els.clearSearch.hidden = true;
      renderCategories();
      renderProducts();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement !== els.searchInput) {
        const tag = document.activeElement && document.activeElement.tagName;
        if (tag !== "INPUT" && tag !== "TEXTAREA") {
          e.preventDefault();
          els.searchInput.focus();
        }
      } else if (e.key === "Escape" && document.activeElement === els.searchInput && state.query) {
        state.query = "";
        els.searchInput.value = "";
        els.clearSearch.hidden = true;
        renderProducts();
      }
    });
  }

  initTheme();
  renderProfile();
  renderCategories();
  renderProducts();
  bindEvents();
})();
