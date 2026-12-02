/* =========================================================
   Shree Vinayak Vastralok — site interactions
   Vanilla JavaScript · no dependencies
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Configuration ---------- */
  var CONFIG = {
    whatsappNumber: "919984056762",
    instagramUrl: "https://www.instagram.com/shreevinayakvastralok/",
    mapsUrl: "https://maps.app.goo.gl/k4rXF4Hz2zKXKPe47",
    /* Add your newsletter provider endpoint here (e.g. Mailchimp/Formspree).
       Leave empty to keep the clearly-labelled frontend-only signup. */
    newsletterEndpoint: ""
  };

  var STORAGE = {
    wishlist: "svv_wishlist",
    bag: "svv_bag"
  };

  var CATEGORIES = {
    "Banarasi Sarees": {
      image: "assets/categories/banarasi-sarees.webp",
      alt: "Banarasi saree from the Shree Vinayak Vastralok collection",
      copy: "Rich weaves, intricate zari and timeless Banarasi craftsmanship for weddings, festivals and grand celebrations.",
      message: "Banarasi Sarees"
    },
    "Silk Sarees": {
      image: "assets/categories/silk-sarees.webp",
      alt: "Silk saree from the Shree Vinayak Vastralok collection",
      copy: "Graceful silk drapes with a luminous finish, chosen for their classic appeal and celebratory elegance.",
      message: "Silk Sarees"
    },
    "Bridal Wear": {
      image: "assets/categories/bridal-wear.webp",
      alt: "Bridal wear from the Shree Vinayak Vastralok collection",
      copy: "A special edit for your most memorable day — bridal drapes selected for their richness, detail and romance.",
      message: "your Bridal Collection"
    },
    "Designer Sarees": {
      image: "assets/categories/designer-sarees.webp",
      alt: "Designer saree from the Shree Vinayak Vastralok collection",
      copy: "Contemporary silhouettes and refined detailing for the modern celebration wardrobe.",
      message: "Designer Sarees"
    },
    "Festive Wear": {
      image: "assets/categories/festive-wear.webp",
      alt: "Festive wear from the Shree Vinayak Vastralok collection",
      copy: "Warm, celebratory styles for Diwali, weddings and every occasion in between.",
      message: "Festive Wear"
    },
    "Everyday Wear": {
      image: "assets/categories/everyday-wear.webp",
      alt: "Everyday wear from the Shree Vinayak Vastralok collection",
      copy: "Easy, elegant everyday wear for the whole family — comfort and tradition in equal measure.",
      message: "Everyday Wear"
    }
  };

  /* ---------- Small helpers ---------- */
  function $(selector, scope) { return (scope || document).querySelector(selector); }
  function $$(selector, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(selector)); }

  function safeParse(value) {
    try {
      var parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function loadState(key) {
    try { return safeParse(window.localStorage.getItem(key)); }
    catch (error) { return []; }
  }

  function saveState(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); }
    catch (error) { /* private mode — state stays in memory */ }
  }

  function whatsappLink(message) {
    return "https://wa.me/" + CONFIG.whatsappNumber + "?text=" + encodeURIComponent(message);
  }

  function genericMessage() {
    return "Hello Shree Vinayak Vastralok, I would like to inquire about your collection.";
  }

  function productMessage(name) {
    return "Hello Shree Vinayak Vastralok, I would like to inquire about the " + name + " from your featured collection.";
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function trapFocus(event, container) {
    if (event.key !== "Tab") return;
    var focusable = $$(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    ).filter(function (el) {
      return el.offsetParent !== null && el.getClientRects().length > 0;
    });
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  var toastTimer = null;
  function toast(message) {
    var el = $("[data-toast]");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.classList.remove("is-visible");
    }, 2800);
  }

  var lastFocused = null;
  function lockBody() { document.body.classList.add("is-locked"); }
  function unlockBodyIfClear() {
    if (!document.querySelector(".overlay-layer:not([hidden])") && !$(".mobile-nav.is-open")) {
      document.body.classList.remove("is-locked");
    }
  }
  function rememberFocus() {
    if (!lastFocused) lastFocused = document.activeElement;
  }
  function restoreFocus() {
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus({ preventScroll: true });
    }
    lastFocused = null;
  }

  /* ---------- Product catalogue from the DOM ---------- */
  var products = [];
  var productMap = {};

  function collectProducts() {
    products = $$(".product-card[data-product-id]").map(function (card) {
      var product = {
        id: card.getAttribute("data-product-id"),
        name: card.getAttribute("data-name"),
        category: card.getAttribute("data-category"),
        image: card.getAttribute("data-image"),
        alt: card.getAttribute("data-alt"),
        price: card.getAttribute("data-price"),
        mrp: card.getAttribute("data-mrp"),
        el: card
      };
      productMap[product.id] = product;
      return product;
    });

    $$("[data-wa-product]").forEach(function (link) {
      var product = productMap[link.getAttribute("data-wa-product")];
      if (product) link.href = whatsappLink(productMessage(product.name));
    });
  }

  /* ---------- Wishlist & enquiry bag ---------- */
  var wishlist = loadState(STORAGE.wishlist).filter(function (id) { return !!productMap[id]; });
  var bag = loadState(STORAGE.bag).filter(function (id) { return !!productMap[id]; });
  var currentDrawer = null;

  function saveLists() {
    saveState(STORAGE.wishlist, wishlist);
    saveState(STORAGE.bag, bag);
  }

  function syncCounts() {
    var wishCount = $("[data-wishlist-count]");
    var bagCount = $("[data-bag-count]");
    if (wishCount) {
      wishCount.textContent = String(wishlist.length);
      wishCount.hidden = wishlist.length === 0;
    }
    if (bagCount) {
      bagCount.textContent = String(bag.length);
      bagCount.hidden = bag.length === 0;
    }

    var wishButton = wishCount ? wishCount.closest("button") : null;
    var bagButton = bagCount ? bagCount.closest("button") : null;
    if (wishButton) {
      wishButton.setAttribute(
        "aria-label",
        wishlist.length
          ? "Open wishlist, " + wishlist.length + (wishlist.length === 1 ? " saved item" : " saved items")
          : "Open wishlist"
      );
    }
    if (bagButton) {
      bagButton.setAttribute(
        "aria-label",
        bag.length
          ? "Open enquiry bag, " + bag.length + (bag.length === 1 ? " item" : " items")
          : "Open enquiry bag"
      );
    }

    $$("[data-wishlist]").forEach(function (button) {
      var id = button.getAttribute("data-wishlist");
      var saved = wishlist.indexOf(id) !== -1;
      button.setAttribute("aria-pressed", saved ? "true" : "false");
      var card = button.closest("[data-product-id]");
      var name = card ? card.getAttribute("data-name") : "this style";
      button.setAttribute(
        "aria-label",
        (saved ? "Remove " : "Save ") + name + (saved ? " from" : " to") + " wishlist"
      );
    });
  }

  function toggleWishlist(id) {
    var product = productMap[id];
    if (!product) return;
    var index = wishlist.indexOf(id);
    if (index === -1) {
      wishlist.push(id);
      toast("Added to your wishlist");
    } else {
      wishlist.splice(index, 1);
      toast("Removed from your wishlist");
    }
    saveLists();
    syncCounts();
    if (currentDrawer === "wishlist") renderDrawer();
  }

  function addToBag(id) {
    var product = productMap[id];
    if (!product) return;
    if (bag.indexOf(id) !== -1) {
      toast("Already in your enquiry bag");
      return;
    }
    bag.push(id);
    saveLists();
    syncCounts();
    if (currentDrawer === "bag") renderDrawer();
    toast("Added to your enquiry bag");
  }

  function removeFromList(type, id) {
    if (type === "wishlist") {
      wishlist = wishlist.filter(function (item) { return item !== id; });
    } else {
      bag = bag.filter(function (item) { return item !== id; });
    }
    saveLists();
    syncCounts();
    renderDrawer();
    toast(type === "wishlist" ? "Removed from your wishlist" : "Removed from your enquiry bag");
  }

  function itemsMessage(list) {
    var names = list.map(function (id) {
      var product = productMap[id];
      if (!product) return "• " + id;
      return "• " + product.name + (product.price ? " — " + product.price : "");
    });
    return (
      "Hello Shree Vinayak Vastralok, I would like to enquire about these styles from your featured collection:\n" +
      names.join("\n") +
      "\n\nPlease confirm the best price and availability."
    );
  }

  function renderDrawer() {
    if (!currentDrawer) return;
    var layer = $("[data-drawer-layer]");
    var title = $("#drawerTitle");
    var eyebrow = $("[data-drawer-eyebrow]");
    var body = $("[data-drawer-body]");
    var foot = $("[data-drawer-foot]");
    if (!layer || !title || !body || !foot) return;

    var isWishlist = currentDrawer === "wishlist";
    var list = isWishlist ? wishlist.slice() : bag.slice();
    var valid = list.filter(function (id) { return !!productMap[id]; });

    title.textContent = isWishlist ? "Your Wishlist" : "Your Enquiry Bag";
    eyebrow.textContent = isWishlist ? "Saved for later" : "Ready to enquire";

    if (!valid.length) {
      body.innerHTML =
        '<div class="drawer-empty">' +
          '<span class="drawer-empty__icon"><svg class="icon" aria-hidden="true"><use href="#' +
            (isWishlist ? "i-heart" : "i-bag") +
          '"></use></svg></span>' +
          "<h3>" + (isWishlist ? "Your wishlist is empty" : "Your enquiry bag is empty") + "</h3>" +
          "<p>" +
            (isWishlist
              ? "Save the styles you love and find them here when you are ready."
              : "Add the styles you would like to ask about, then send one enquiry on WhatsApp.") +
          "</p>" +
          '<button class="btn btn--dark" type="button" data-drawer-browse>Explore Featured Styles</button>' +
        "</div>";
      foot.innerHTML = "";
      return;
    }

    body.innerHTML = valid.map(function (id) {
      var product = productMap[id];
      return (
        '<div class="drawer-item">' +
          '<img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.alt) + '" width="73" height="88" loading="lazy" decoding="async">' +
          '<div class="drawer-item__info">' +
            '<span class="drawer-item__cat">' + escapeHtml(product.category) + "</span>" +
            '<span class="drawer-item__name">' + escapeHtml(product.name) + "</span>" +
            '<span class="drawer-item__price">' + escapeHtml(product.price || "Price on Request") +
              (product.mrp ? ' <del>' + escapeHtml(product.mrp) + "</del>" : "") +
            "</span>" +
            '<button class="drawer-item__remove" type="button" data-remove-id="' + escapeHtml(id) + '" data-remove-type="' + currentDrawer + '">Remove</button>' +
          "</div>" +
        "</div>"
      );
    }).join("");

    foot.innerHTML =
      '<a class="btn btn--gold" href="' + whatsappLink(itemsMessage(valid)) + '" target="_blank" rel="noopener">' +
        '<svg class="icon icon--sm" aria-hidden="true"><use href="#i-whatsapp"></use></svg>' +
        (isWishlist ? "Enquire About Saved Styles" : "Send Enquiry on WhatsApp") +
      "</a>" +
      '<button class="btn btn--outline" type="button" data-drawer-browse>Continue Browsing</button>' +
      '<p class="drawer-note">No online payment is taken. Prices are indicative and we will confirm the final price and availability on WhatsApp.</p>';
  }

  function openDrawer(type) {
    currentDrawer = type;
    rememberFocus();
    var layer = $("[data-drawer-layer]");
    if (!layer) return;
    renderDrawer();
    layer.hidden = false;
    lockBody();
    var close = $("[data-close-drawer]", layer);
    if (close) window.setTimeout(function () { close.focus({ preventScroll: true }); }, 30);
  }

  function closeDrawer() {
    var layer = $("[data-drawer-layer]");
    if (!layer || layer.hidden) return;
    layer.hidden = true;
    currentDrawer = null;
    unlockBodyIfClear();
    restoreFocus();
  }

  /* ---------- Hero slider ---------- */
  function initHeroSlider() {
    var slider = $("[data-hero-slider]");
    if (!slider) return;
    var slides = $$("[data-hero-slide]", slider);
    var dots = $$("[data-hero-dot]", slider);
    var prev = $("[data-hero-prev]", slider);
    var next = $("[data-hero-next]", slider);
    if (slides.length < 2) return;

    var index = 0;
    var timer = null;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var touchStartX = 0;
    var touchStartY = 0;
    var touchActive = false;

    function goTo(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        var active = i === index;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", active ? "false" : "true");
        slide.inert = !active;
      });
      dots.forEach(function (dot, i) {
        var active = i === index;
        dot.classList.toggle("is-active", active);
        if (active) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
      });
    }

    function startAutoplay() {
      if (reduceMotion) return;
      stopAutoplay();
      timer = window.setInterval(function () { goTo(index + 1); }, 7200);
    }
    function stopAutoplay() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }
    function restartAutoplay() {
      stopAutoplay();
      startAutoplay();
    }

    if (prev) prev.addEventListener("click", function () { goTo(index - 1); restartAutoplay(); });
    if (next) next.addEventListener("click", function () { goTo(index + 1); restartAutoplay(); });

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        goTo(Number(dot.getAttribute("data-hero-dot")) || 0);
        restartAutoplay();
      });
    });

    slider.addEventListener("pointerenter", stopAutoplay);
    slider.addEventListener("pointerleave", startAutoplay);
    slider.addEventListener("focusin", stopAutoplay);
    slider.addEventListener("focusout", function (event) {
      if (!slider.contains(event.relatedTarget)) startAutoplay();
    });

    slider.addEventListener("pointerdown", function (event) {
      if (event.target.closest("button, a")) return;
      touchStartX = event.clientX;
      touchStartY = event.clientY;
      touchActive = true;
    });
    slider.addEventListener("pointerup", function (event) {
      if (!touchActive) return;
      touchActive = false;
      var dx = event.clientX - touchStartX;
      var dy = event.clientY - touchStartY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
        goTo(index + (dx < 0 ? 1 : -1));
        restartAutoplay();
      }
    });
    slider.addEventListener("pointercancel", function () { touchActive = false; });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopAutoplay();
      else startAutoplay();
    });

    goTo(0);
    startAutoplay();
  }

  /* ---------- Header, dropdown & mobile menu ---------- */
  function initHeader() {
    var header = $("[data-site-header]") || $("#siteHeader");
    var mobileToggle = $("[data-menu-toggle]");
    var mobileNav = $("#mobileNav");
    var dropdownItem = $("[data-nav-dropdown]");
    var dropdownButton = dropdownItem ? $(".nav-link--btn", dropdownItem) : null;

    function onScroll() {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 10);
      updateActiveNav();
    }
    window.addEventListener("scroll", onScroll, { passive: true });

    function updateActiveNav() {
      var links = $$(".nav-list .nav-link[href^='#']");
      if (!links.length) return;
      var offset = 140;
      var current = "#home";
      ["#home", "#collections", "#story", "#testimonials", "#visit"].forEach(function (id) {
        var section = $(id);
        if (section && section.getBoundingClientRect().top <= offset) current = id;
      });
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 4) current = "#visit";
      links.forEach(function (link) {
        var item = link.closest(".nav-item");
        if (item) item.classList.toggle("is-current", link.getAttribute("href") === current);
      });
    }

    if (dropdownItem && dropdownButton) {
      function setDropdown(open) {
        dropdownItem.classList.toggle("is-open", open);
        dropdownButton.setAttribute("aria-expanded", open ? "true" : "false");
      }
      dropdownButton.addEventListener("click", function (event) {
        event.stopPropagation();
        setDropdown(!dropdownItem.classList.contains("is-open"));
      });
      document.addEventListener("click", function (event) {
        if (!dropdownItem.contains(event.target)) setDropdown(false);
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") setDropdown(false);
      });
      $$(".dropdown__link", dropdownItem).forEach(function (button) {
        button.addEventListener("click", function () { setDropdown(false); });
      });
      var allLink = $(".dropdown__all", dropdownItem);
      if (allLink) allLink.addEventListener("click", function () { setDropdown(false); });
    }

    function closeMobile() {
      if (!mobileNav || !mobileToggle) return;
      mobileNav.classList.remove("is-open");
      mobileToggle.setAttribute("aria-expanded", "false");
      mobileToggle.setAttribute("aria-label", "Open menu");
      unlockBodyIfClear();
    }

    if (mobileToggle && mobileNav) {
      mobileToggle.addEventListener("click", function () {
        var opening = !mobileNav.classList.contains("is-open");
        mobileNav.classList.toggle("is-open", opening);
        mobileToggle.setAttribute("aria-expanded", opening ? "true" : "false");
        mobileToggle.setAttribute("aria-label", opening ? "Close menu" : "Open menu");
        if (opening) lockBody();
        else unlockBodyIfClear();
      });
      $$("a, [data-category]", mobileNav).forEach(function (link) {
        link.addEventListener("click", function () { closeMobile(); });
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeMobile();
      });
      window.addEventListener("resize", function () {
        if (window.innerWidth > 1180) closeMobile();
      });
    }

    onScroll();
  }

  /* ---------- Search ---------- */
  function initSearch() {
    var layer = $("[data-search-layer]");
    if (!layer) return;
    var input = $("[data-search-input]", layer);
    var results = $("[data-search-results]", layer);
    var form = $("[data-search-form]", layer);

    function renderResults(query) {
      var q = (query || "").trim().toLowerCase();
      var matches = products.filter(function (product) {
        return !q || (product.name + " " + product.category).toLowerCase().indexOf(q) !== -1;
      });

      if (!matches.length) {
        results.innerHTML =
          '<div class="search-empty">No styles matched your search. ' +
            '<a href="' + whatsappLink("Hello Shree Vinayak Vastralok, I am looking for a specific style. Could you help me find it?") + '" target="_blank" rel="noopener">Ask us on WhatsApp</a>.</div>';
        return;
      }

      results.innerHTML = matches.map(function (product) {
        return (
          '<button class="search-result" type="button" data-search-result="' + escapeHtml(product.id) + '">' +
            '<img src="' + escapeHtml(product.image) + '" alt="" width="68" height="51" loading="lazy" decoding="async">' +
            '<span class="search-result__info">' +
              '<span class="search-result__cat">' + escapeHtml(product.category) + "</span>" +
              '<span class="search-result__name">' + escapeHtml(product.name) + "</span>" +
            "</span>" +
            '<svg class="icon icon--sm search-result__arrow" aria-hidden="true"><use href="#i-arrow-right"></use></svg>' +
          "</button>"
        );
      }).join("");
    }

    function openSearch() {
      rememberFocus();
      layer.hidden = false;
      lockBody();
      renderResults("");
      window.setTimeout(function () { input.focus({ preventScroll: true }); }, 40);
    }

    function closeSearch() {
      if (layer.hidden) return;
      layer.hidden = true;
      unlockBodyIfClear();
      restoreFocus();
    }

    $$("[data-open-search]").forEach(function (button) {
      button.addEventListener("click", openSearch);
    });
    $$("[data-close-search]", layer).forEach(function (button) {
      button.addEventListener("click", closeSearch);
    });
    input.addEventListener("input", function () { renderResults(input.value); });
    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var first = $(".search-result", results);
        if (first) first.click();
      });
    }
    results.addEventListener("click", function (event) {
      var button = event.target.closest("[data-search-result]");
      if (!button) return;
      var id = button.getAttribute("data-search-result");
      var product = productMap[id];
      closeSearch();
      if (!product) return;
      window.setTimeout(function () {
        product.el.scrollIntoView({ behavior: "smooth", block: "center" });
        product.el.classList.add("is-highlighted");
        window.setTimeout(function () { product.el.classList.remove("is-highlighted"); }, 2600);
      }, 120);
    });
    layer.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeSearch();
      trapFocus(event, $(".search-panel", layer));
    });
  }

  /* ---------- Category collection modal ---------- */
  function initCategoryModal() {
    var layer = $("[data-category-layer]");
    if (!layer) return;
    var image = $("[data-category-image]", layer);
    var title = $("[data-category-title]", layer);
    var copy = $("[data-category-copy]", layer);
    var wa = $("[data-category-wa]", layer);

    function openCategory(name) {
      var category = CATEGORIES[name];
      if (!category) return;
      rememberFocus();
      if (title) title.textContent = name;
      if (copy) copy.textContent = category.copy;
      if (image) {
        image.src = category.image;
        image.alt = category.alt;
      }
      if (wa) wa.href = whatsappLink("Hello Shree Vinayak Vastralok, I would like to inquire about " + category.message + ".");
      layer.hidden = false;
      lockBody();
      var close = $("[data-close-category]", layer);
      if (close) window.setTimeout(function () { close.focus({ preventScroll: true }); }, 30);
    }

    function closeCategory() {
      if (layer.hidden) return;
      layer.hidden = true;
      unlockBodyIfClear();
      restoreFocus();
    }

    document.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-category]");
      if (!trigger) return;
      event.preventDefault();
      var mobileNav = $(".mobile-nav.is-open");
      if (mobileNav) {
        mobileNav.classList.remove("is-open");
        var toggle = $("[data-menu-toggle]");
        if (toggle) {
          toggle.setAttribute("aria-expanded", "false");
          toggle.setAttribute("aria-label", "Open menu");
        }
      }
      openCategory(trigger.getAttribute("data-category"));
    });

    $$("[data-close-category]", layer).forEach(function (button) {
      button.addEventListener("click", closeCategory);
    });
    layer.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeCategory();
      trapFocus(event, $(".category-modal", layer));
    });
  }

  /* ---------- Drawers & global list actions ---------- */
  function initDrawers() {
    $$("[data-open-wishlist]").forEach(function (button) {
      button.addEventListener("click", function () { openDrawer("wishlist"); });
    });
    $$("[data-open-bag]").forEach(function (button) {
      button.addEventListener("click", function () { openDrawer("bag"); });
    });

    var layer = $("[data-drawer-layer]");
    if (layer) {
      $$("[data-close-drawer]", layer).forEach(function (button) {
        button.addEventListener("click", closeDrawer);
      });
      layer.addEventListener("click", function (event) {
        var remove = event.target.closest("[data-remove-id]");
        if (remove) {
          removeFromList(remove.getAttribute("data-remove-type") || currentDrawer, remove.getAttribute("data-remove-id"));
          return;
        }
        var browse = event.target.closest("[data-drawer-browse]");
        if (browse) {
          closeDrawer();
          window.setTimeout(function () {
            var featured = $("#featured");
            if (featured) featured.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 80);
        }
      });
      layer.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeDrawer();
        trapFocus(event, $(".drawer", layer));
      });
    }

    document.addEventListener("click", function (event) {
      var wish = event.target.closest("[data-wishlist]");
      if (wish) {
        toggleWishlist(wish.getAttribute("data-wishlist"));
        return;
      }
      var add = event.target.closest("[data-bag]");
      if (add) {
        addToBag(add.getAttribute("data-bag"));
      }
    });
  }

  /* ---------- Testimonials carousel ---------- */
  function initTestimonials() {
    var viewport = $("[data-testimonial-viewport]");
    var track = $("[data-testimonial-track]");
    var dotsWrap = $("[data-testimonial-dots]");
    var prev = $("[data-testimonial-prev]");
    var next = $("[data-testimonial-next]");
    if (!viewport || !track) return;
    var cards = $$(".testimonial-card", track);
    if (!cards.length) return;

    var pageCount = 1;
    var activePage = 0;

    function metrics() {
      var style = window.getComputedStyle(track);
      var gap = parseFloat(style.columnGap || style.gap) || 0;
      var cardWidth = cards[0].getBoundingClientRect().width;
      var visible = Math.max(1, Math.round((viewport.clientWidth + gap) / (cardWidth + gap)));
      return {
        gap: gap,
        cardWidth: cardWidth,
        step: cardWidth + gap,
        visible: visible,
        maxPage: Math.max(1, cards.length - visible + 1)
      };
    }

    function buildDots() {
      if (!dotsWrap) return;
      var m = metrics();
      if (pageCount === m.maxPage && dotsWrap.children.length) return;
      pageCount = m.maxPage;
      dotsWrap.innerHTML = "";
      for (var i = 0; i < pageCount; i += 1) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "testimonial-dot";
        dot.setAttribute("aria-label", "Go to testimonial page " + (i + 1));
        if (i === 0) dot.setAttribute("aria-current", "true");
        dot.setAttribute("data-testimonial-dot", String(i));
        dotsWrap.appendChild(dot);
      }
    }

    function setActive(page) {
      activePage = page;
      if (!dotsWrap) return;
      $$(".testimonial-dot", dotsWrap).forEach(function (dot, i) {
        var active = i === page;
        dot.classList.toggle("is-active", active);
        if (active) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
      });
    }

    function goTo(page) {
      var m = metrics();
      var target = ((page % m.maxPage) + m.maxPage) % m.maxPage;
      viewport.scrollTo({ left: target * m.step, behavior: "smooth" });
      setActive(target);
    }

    function syncFromScroll() {
      var m = metrics();
      var page = Math.round(viewport.scrollLeft / m.step);
      page = Math.max(0, Math.min(m.maxPage - 1, page));
      if (page !== activePage) setActive(page);
    }

    if (prev) prev.addEventListener("click", function () { goTo(activePage - 1); });
    if (next) next.addEventListener("click", function () { goTo(activePage + 1); });
    if (dotsWrap) {
      dotsWrap.addEventListener("click", function (event) {
        var dot = event.target.closest("[data-testimonial-dot]");
        if (dot) goTo(Number(dot.getAttribute("data-testimonial-dot")) || 0);
      });
    }

    var raf = null;
    viewport.addEventListener("scroll", function () {
      if (raf) return;
      raf = window.requestAnimationFrame(function () {
        syncFromScroll();
        raf = null;
      });
    }, { passive: true });

    viewport.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(activePage + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(activePage - 1);
      }
    });

    window.addEventListener("resize", function () {
      var m = metrics();
      if (m.maxPage !== pageCount) {
        buildDots();
        goTo(Math.min(activePage, m.maxPage - 1));
      }
    });

    buildDots();
    setActive(0);
  }

  /* ---------- Newsletter (frontend placeholder by default) ---------- */
  function initNewsletter() {
    var form = $("[data-newsletter]");
    if (!form) return;
    var status = $("[data-newsletter-status]", form);
    var note = $("[data-newsletter-note]", form);
    var input = $("#newsletterEmail");
    var submit = $("button[type='submit']", form);

    function setStatus(message, isError) {
      if (!status) return;
      status.textContent = message;
      status.classList.toggle("is-error", !!isError);
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var email = input ? input.value.trim() : "";
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!valid) {
        setStatus("Please enter a valid email address.", true);
        if (input) input.focus();
        return;
      }

      if (!CONFIG.newsletterEndpoint) {
        setStatus(
          "Thank you for your interest! Online newsletter signup is not connected yet — follow @shreevinayakvastralok on Instagram for collection updates.",
          false
        );
        form.reset();
        return;
      }

      if (submit) {
        submit.disabled = true;
        submit.textContent = "Please wait…";
      }
      setStatus("Subscribing…", false);
      window.fetch(CONFIG.newsletterEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, source: "shree-vinayak-vastralok" })
      }).then(function (response) {
        if (!response.ok) throw new Error("Newsletter request failed");
        setStatus("Thank you — you are on the list.", false);
        form.reset();
        if (note) note.textContent = "You will hear from us about new collections and offers.";
      }).catch(function () {
        setStatus("Something went wrong. Please try again or message us on WhatsApp.", true);
      }).then(function () {
        if (submit) {
          submit.disabled = false;
          submit.textContent = "Subscribe";
        }
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    var items = $$(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach(function (item) { item.classList.add("is-visible"); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (item) { observer.observe(item); });
  }

  /* ---------- Escape key: close the top overlay ---------- */
  function initGlobalKeys() {
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      var searchLayer = $("[data-search-layer]");
      var categoryLayer = $("[data-category-layer]");
      var drawerLayer = $("[data-drawer-layer]");
      if (searchLayer && !searchLayer.hidden) {
        searchLayer.hidden = true;
        unlockBodyIfClear();
        restoreFocus();
      } else if (categoryLayer && !categoryLayer.hidden) {
        categoryLayer.hidden = true;
        unlockBodyIfClear();
        restoreFocus();
      } else if (drawerLayer && !drawerLayer.hidden) {
        closeDrawer();
      }
    });
  }

  /* ---------- Boot ---------- */
  function init() {
    collectProducts();
    syncCounts();
    initHeader();
    initHeroSlider();
    initSearch();
    initCategoryModal();
    initDrawers();
    initTestimonials();
    initNewsletter();
    initReveal();
    initGlobalKeys();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
