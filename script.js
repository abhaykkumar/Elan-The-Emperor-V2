(() => {
  "use strict";

  // NAVRANG REALTY: frontend lead + Google Ads configuration.
  // Add the deployed Apps Script /exec URL and the exact Google Ads conversion
  // ID/label supplied by Google Ads. Do not put private credentials here.
  const config = {
    googleScriptUrl: "", // https://script.google.com/macros/s/DEPLOYMENT_ID/exec
    whatsappNumber: "918272827226",
    googleAdsConversionId: "", // AW-XXXXXXXXX
    googleAdsConversionLabel: ""
  };
  window.NAVRANG_CONFIG = config;

  // Load the Google tag from this JavaScript file; no separate config.js needed.
  if (/^AW-[0-9]+$/.test(config.googleAdsConversionId)) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", config.googleAdsConversionId);
    const googleTag = document.createElement("script");
    googleTag.async = true;
    googleTag.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(config.googleAdsConversionId);
    document.head.appendChild(googleTag);
  }

  const WHATSAPP_NUMBER = config.whatsappNumber || "918272827226";
  const SCRIPT_URL = config.googleScriptUrl || "";
  const PROJECT_NAME = "Elan The Emperor";
  const THANK_YOU_URL = "thank-you.html";
  const ATTR_KEYS = [
    "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
    "gclid", "gbraid", "wbraid", "campaign_id", "adgroup_id",
    "keyword", "matchtype", "device", "network"
  ];

  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".main-nav");

  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navigation.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });
    navigation.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
      navigation.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
    }));
  }

  function getAttribution() {
    const params = new URLSearchParams(window.location.search);
    const data = {};
    ATTR_KEYS.forEach((key) => {
      const current = params.get(key);
      const saved = sessionStorage.getItem(`nr_${key}`);
      data[key] = current || saved || "";
      if (current) sessionStorage.setItem(`nr_${key}`, current);
    });
    data.landing_page = window.location.href;
    return data;
  }

  function getField(form, name) {
    const field = form.elements.namedItem(name);
    return field ? String(field.value || "").trim() : "";
  }

  function validateForm(form) {
    const name = getField(form, "name");
    const phone = getField(form, "phone").replace(/\D/g, "");
    const error = form.querySelector(".form-error, .luxury-form-error");
    form.querySelectorAll(".invalid").forEach((field) => field.classList.remove("invalid"));
    if (error) error.textContent = "";

    if (name.length < 2) return showError(form, "name", "Please enter your full name.");
    if (!/^[6-9]\d{9}$/.test(phone)) return showError(form, "phone", "Please enter a valid 10-digit Indian mobile number.");
    return { name, phone, configuration: getField(form, "configuration"), message: getField(form, "message") };
  }

  function showError(form, fieldName, message) {
    const field = form.elements.namedItem(fieldName);
    const error = form.querySelector(".form-error, .luxury-form-error");
    if (field) {
      field.classList.add("invalid");
      field.focus();
    }
    if (error) error.textContent = message;
    return null;
  }

  function makeWhatsAppUrl(lead) {
    const message = [
      "Hello Navrang Realty,",
      "",
      `I am interested in ${PROJECT_NAME}, Sector 106 Gurgaon.`,
      "",
      "My Details:",
      `Name: ${lead.name}`,
      `Phone: +91${lead.phone}`,
      `Configuration: ${lead.configuration || "Not specified"}`,
      "",
      "Please share the project details, pricing, floor plans, brochure and availability.",
      "",
      "Thank you."
    ].join("\n");
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function trackConversion() {
    if (typeof window.gtag === "function" && config.googleAdsConversionId && config.googleAdsConversionLabel) {
      window.gtag("event", "conversion", {
        send_to: `${config.googleAdsConversionId}/${config.googleAdsConversionLabel}`
      });
    }
    if (typeof window.dataLayer !== "undefined") {
      window.dataLayer.push({ event: "generate_lead", project_name: PROJECT_NAME });
    }
  }

  async function submitLead(form, lead, whatsappTab) {
    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton ? submitButton.textContent : "";
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Submitting...";
      submitButton.setAttribute("aria-busy", "true");
    }

    try {
      // If the Apps Script URL has not been configured yet, do not trap the
      // visitor on the form. Continue to WhatsApp + thank-you page, while
      // clearly marking that the Google Sheet save is still pending setup.
      if (!SCRIPT_URL || !/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(SCRIPT_URL)) {
        const whatsappUrl = makeWhatsAppUrl(lead);
        sessionStorage.setItem("nr_whatsapp_after_submit", whatsappUrl);
        sessionStorage.setItem("nr_lead_submitted", "1");
        sessionStorage.setItem("nr_lead_saved", "0");
        sessionStorage.setItem("nr_floorplans_unlocked", "1");
        trackConversion();
        if (whatsappTab && !whatsappTab.closed) {
          whatsappTab.location.href = whatsappUrl;
        } else {
          sessionStorage.setItem("nr_open_whatsapp_on_thankyou", "1");
        }
        window.location.assign(THANK_YOU_URL);
        return;
      }

      const payload = {
        name: lead.name,
        phone: lead.phone,
        message: [lead.message, lead.configuration ? `Configuration: ${lead.configuration}` : "", `Form: ${form.id || form.className || "website enquiry"}`].filter(Boolean).join(" | "),
        ...getAttribution()
      };
      const body = new URLSearchParams();
      Object.entries(payload).forEach(([key, value]) => body.append(key, String(value ?? "")));

      const response = await fetch(SCRIPT_URL, {
        method: "POST",
        body,
        redirect: "follow",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" }
      });

      if (!response.ok) throw new Error("We could not submit your enquiry. Please try again.");
      let result;
      try { result = await response.json(); }
      catch { throw new Error("The lead service did not return a readable confirmation. Please contact us by phone or WhatsApp."); }
      if (result.status !== "success") throw new Error(result.message || "Your enquiry could not be saved. Please try again.");

      const whatsappUrl = makeWhatsAppUrl(lead);
      sessionStorage.setItem("nr_whatsapp_after_submit", whatsappUrl);
      sessionStorage.setItem("nr_lead_submitted", "1");
      sessionStorage.setItem("nr_lead_saved", "1");
      sessionStorage.setItem("nr_floorplans_unlocked", "1");
      trackConversion();

      if (whatsappTab && !whatsappTab.closed) {
        whatsappTab.location.href = whatsappUrl;
      } else {
        sessionStorage.setItem("nr_open_whatsapp_on_thankyou", "1");
      }
      window.location.assign(THANK_YOU_URL);
    } catch (error) {
      if (whatsappTab && !whatsappTab.closed) whatsappTab.close();
      const errorNode = form.querySelector(".form-error, .luxury-form-error");
      if (errorNode) errorNode.textContent = error.message || "Something went wrong. Please try again.";
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalText || "Send Message";
        submitButton.removeAttribute("aria-busy");
      }
    }
  }

  document.querySelectorAll("[data-lead-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      // Honeypot: silently ignore automated spam without exposing lead handling.
      if (getField(form, "website")) return;
      const lead = validateForm(form);
      if (!lead) return;
      // Open synchronously from the submit gesture to avoid popup blocking.
      const whatsappTab = window.open("about:blank", "_blank");
      submitLead(form, lead, whatsappTab);
    });
  });

  // Reusable on-page enquiry modal. Floor-plan CTAs open it in place and carry
  // the selected configuration into the lead record and WhatsApp message.
  const popup = document.querySelector("#lead-popup");
  const popupForm = popup && popup.querySelector("[data-lead-form]");
  const popupTitle = popup && popup.querySelector("#popup-title");
  const popupIntro = popup && popup.querySelector(".popup-intro");
  let lastPopupTrigger = null;
  let visitorHasStartedForm = false;

  // Once a visitor interacts with any enquiry form, never interrupt that task
  // with the automatic timed popup. Manually opened enquiry modals still work.
  document.querySelectorAll("[data-lead-form]").forEach((form) => {
    ["focusin", "input", "change"].forEach((eventName) => {
      form.addEventListener(eventName, () => { visitorHasStartedForm = true; }, { once: true });
    });
  });

  function openLeadPopup(configuration = "", trigger = null) {
    if (!popup || !popupForm) return;
    lastPopupTrigger = trigger || document.activeElement;
    const configField = popupForm.elements.namedItem("configuration");
    if (configField) configField.value = configuration;
    if (popupTitle) popupTitle.textContent = configuration ? "Get Elan The Emperor Price List" : "Get Elan The Emperor Price List";
    if (popupIntro) {
      popupIntro.textContent = configuration
        ? `4 & 5 BHK | Sector 106 | 25% Booking Plan — ${configuration}`
        : "4 & 5 BHK | Sector 106 | 25% Booking Plan";
    }
    popup.classList.add("open");
    popup.setAttribute("aria-hidden", "false");
    document.body.classList.add("popup-open");
    const first = popup.querySelector('input[name="name"]');
    if (first) window.setTimeout(() => first.focus(), 80);
  }

  function closeLeadPopup(rememberDismissal = false) {
    if (!popup) return;
    popup.classList.remove("open");
    popup.setAttribute("aria-hidden", "true");
    document.body.classList.remove("popup-open");
    if (rememberDismissal) sessionStorage.setItem("nr_popup_dismissed", "1");
    if (lastPopupTrigger && typeof lastPopupTrigger.focus === "function") lastPopupTrigger.focus();
  }

  document.querySelectorAll(".check-price-button").forEach((button) => {
    button.addEventListener("click", () => openLeadPopup(button.dataset.configuration || "", button));
  });

  document.querySelectorAll(".brochure-button, [data-enquire]").forEach((button) => {
    button.addEventListener("click", () => openLeadPopup("", button));
  });

  if (popup) {
    popup.querySelectorAll("[data-popup-close]").forEach((button) => {
      button.addEventListener("click", () => closeLeadPopup(true));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && popup.classList.contains("open")) closeLeadPopup(true);
    });
  }

  // Footer call action: open the thank-you page and let the native tel: link
  // launch the visitor's phone dialer/calling app from the same user gesture.
  document.querySelectorAll("[data-footer-call]").forEach((footerCallLink) => {
    footerCallLink.addEventListener("click", () => {
      window.open(THANK_YOU_URL, "_blank");
    });
  });

  // Gallery lightbox with keyboard and swipe navigation.
  const galleryCards = [...document.querySelectorAll(".gallery-card")];
  const lightbox = document.querySelector("#gallery-lightbox");
  if (lightbox && galleryCards.length) {
    const image = lightbox.querySelector("img");
    const caption = lightbox.querySelector("figcaption");
    let current = 0;
    const show = (index) => {
      current = (index + galleryCards.length) % galleryCards.length;
      const card = galleryCards[current];
      image.src = card.dataset.full;
      image.alt = card.querySelector("img").alt;
      caption.textContent = card.dataset.title;
    };
    const close = () => {
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };
    galleryCards.forEach((card, index) => card.addEventListener("click", () => {
      show(index);
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      lightbox.querySelector(".lightbox-close").focus();
    }));
    lightbox.querySelector(".lightbox-close").addEventListener("click", close);
    lightbox.querySelector(".lightbox-prev").addEventListener("click", () => show(current - 1));
    lightbox.querySelector(".lightbox-next").addEventListener("click", () => show(current + 1));
    document.addEventListener("keydown", (event) => {
      if (!lightbox.classList.contains("open")) return;
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") show(current - 1);
      if (event.key === "ArrowRight") show(current + 1);
    });
    let touchX = 0;
    lightbox.addEventListener("touchstart", (event) => { touchX = event.changedTouches[0].screenX; }, { passive: true });
    lightbox.addEventListener("touchend", (event) => {
      const delta = event.changedTouches[0].screenX - touchX;
      if (Math.abs(delta) > 45) show(current + (delta < 0 ? 1 : -1));
    }, { passive: true });
  }

  // Floor plan modal.
  const planLightbox = document.querySelector("#plan-lightbox");
  if (planLightbox) {
    const planImage = planLightbox.querySelector("img");
    const planCaption = planLightbox.querySelector("figcaption");
    const closePlan = () => {
      planLightbox.classList.remove("open");
      planLightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };
    const floorPlansUnlocked = () => sessionStorage.getItem("nr_floorplans_unlocked") === "1";
    const syncFloorPlanAccess = () => {
      document.body.classList.toggle("floor-plans-locked", !floorPlansUnlocked());
    };
    syncFloorPlanAccess();

    document.querySelectorAll(".floor-plan-image").forEach((button) => button.addEventListener("click", () => {
      if (!floorPlansUnlocked()) {
        openLeadPopup(`Unlock ${button.dataset.title} Floor Plan`, button);
        return;
      }
      planImage.src = button.dataset.plan;
      planImage.alt = button.querySelector("img").alt;
      planCaption.textContent = button.dataset.title;
      planLightbox.classList.add("open");
      planLightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }));
    planLightbox.querySelector(".plan-lightbox-close").addEventListener("click", closePlan);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && planLightbox.classList.contains("open")) closePlan();
    });
  }

  // Amenity selector.
  const amenityMainImage = document.querySelector(".amenities-main-image");
  document.querySelectorAll(".amenity-card").forEach((card) => card.addEventListener("click", () => {
    document.querySelectorAll(".amenity-card").forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-pressed", "false");
    });
    card.classList.add("active");
    card.setAttribute("aria-pressed", "true");
    if (!amenityMainImage) return;
    amenityMainImage.classList.add("fade");
    window.setTimeout(() => {
      amenityMainImage.src = card.dataset.image;
      amenityMainImage.alt = card.dataset.alt;
      amenityMainImage.classList.remove("fade");
    }, 180);
  }));

  // Accessible single-open FAQ accordion.
  const faqItems = [...document.querySelectorAll(".faq-item")];
  faqItems.forEach((item) => {
    const button = item.querySelector(".faq-question");
    if (!button) return;
    button.addEventListener("click", () => {
      const wasOpen = item.classList.contains("open");
      faqItems.forEach((faq) => {
        faq.classList.remove("open");
        faq.querySelector(".faq-question").setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        item.classList.add("open");
        button.setAttribute("aria-expanded", "true");
      }
    });
  });

  // Timed popup: show once after 15 seconds unless already dismissed/submitted.
  // The modal remains manually available from Check Price / brochure buttons.
  if (popup && !sessionStorage.getItem("nr_popup_dismissed") && !sessionStorage.getItem("nr_lead_submitted")) {
    window.setTimeout(() => {
      const activeElement = document.activeElement;
      const visitorIsFillingForm = Boolean(activeElement && activeElement.closest && activeElement.closest("[data-lead-form]"));
      if (!visitorHasStartedForm && !visitorIsFillingForm && !sessionStorage.getItem("nr_popup_dismissed") && !sessionStorage.getItem("nr_lead_submitted")) {
        openLeadPopup("", null);
      }
    }, 15000);
  }

  // Keep conversion attribution on successful redirect only; don't claim a lead was saved client-side.

  // Premium scroll reveal motion for the overview and enquiry sections.
  // Motion is progressively enhanced: content stays visible when JS/Observer is unavailable.
  const motionGroups = [
    [".project-card", "up"],
    [".project-overview", "left"],
    [".highlights-column", "right"],
    [".detailed-description", "left"],
    [".additional-highlights", "right"],
    [".luxury-copy", "left"],
    [".luxury-enquiry-card", "right"],
    [".gallery-card", "up"],
    [".resource-grid a", "up"],
    [".amenities-feature", "left"],
    [".amenity-card", "right"]
  ];
  const motionTargets = [];
  motionGroups.forEach(([selector, direction]) => {
    document.querySelectorAll(selector).forEach((element, index) => {
      element.setAttribute("data-reveal", direction);
      if ([".project-card", ".gallery-card", ".resource-grid a", ".amenity-card"].includes(selector)) {
        element.style.setProperty("--reveal-delay", `${index * 55}ms`);
      }
      motionTargets.push(element);
    });
  });

  if (motionTargets.length && "IntersectionObserver" in window &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("js-motion");
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    motionTargets.forEach((element) => revealObserver.observe(element));
  } else {
    motionTargets.forEach((element) => element.classList.add("is-visible"));
  }

})();


// Gallery pagination: show three cards per page on desktop and mobile.
(() => {
  const grid = document.querySelector(".gallery-grid");
  const pagination = document.querySelector(".gallery-pagination");
  if (!grid || !pagination) return;

  const cards = Array.from(grid.querySelectorAll(".gallery-card"));
  const pageSize = 3;
  const totalPages = Math.ceil(cards.length / pageSize);
  const pageButtons = Array.from(pagination.querySelectorAll("[data-gallery-page]"));
  const prev = pagination.querySelector("[data-gallery-prev]");
  const next = pagination.querySelector("[data-gallery-next]");
  const status = pagination.querySelector(".gallery-page-status");
  let currentPage = 0;

  const renderPage = (page, moveToGallery = false) => {
    currentPage = Math.max(0, Math.min(page, totalPages - 1));
    cards.forEach((card, index) => {
      const visible = index >= currentPage * pageSize && index < (currentPage + 1) * pageSize;
      card.hidden = !visible;
      card.setAttribute("aria-hidden", String(!visible));
      if (visible) card.removeAttribute("tabindex");
      else card.setAttribute("tabindex", "-1");
    });
    pageButtons.forEach((button) => {
      const active = Number(button.dataset.galleryPage) === currentPage;
      button.classList.toggle("is-active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    if (status) status.innerHTML = `Page <strong>${currentPage + 1}</strong> of ${totalPages}`;
    if (prev) prev.disabled = currentPage === 0;
    if (next) next.disabled = currentPage === totalPages - 1;
    if (moveToGallery) {
      document.querySelector("#gallery")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  pageButtons.forEach((button) => button.addEventListener("click", () => {
    renderPage(Number(button.dataset.galleryPage), true);
  }));
  prev?.addEventListener("click", () => renderPage(currentPage - 1, true));
  next?.addEventListener("click", () => renderPage(currentPage + 1, true));
  renderPage(0);
})();


// Two-page interactive feature panel in the FAQ section.
(() => {
  const card = document.querySelector(".faq-benefits-card");
  if (!card) return;
  const pages = Array.from(card.querySelectorAll("[data-benefits-page]"));
  const controls = Array.from(card.querySelectorAll("[data-benefits-go]"));
  const count = card.querySelector(".benefits-page-count");
  const next = card.querySelector("[data-benefits-next]");
  let active = 0;

  const showPage = (index) => {
    active = Math.max(0, Math.min(index, pages.length - 1));
    pages.forEach((page, i) => {
      page.hidden = i !== active;
      page.classList.toggle("is-active", i === active);
    });
    controls.forEach((button, i) => {
      const selected = i === active;
      button.classList.toggle("is-active", selected);
      if (selected) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    if (count) count.textContent = `0${active + 1} / 0${pages.length}`;
    if (next) next.innerHTML = active === pages.length - 1 ? 'BACK <b>←</b>' : 'NEXT <b>→</b>';
  };

  controls.forEach((button) => button.addEventListener("click", () => showPage(Number(button.dataset.benefitsGo))));
  next?.addEventListener("click", () => showPage(active === pages.length - 1 ? 0 : active + 1));
  showPage(0);
})();
