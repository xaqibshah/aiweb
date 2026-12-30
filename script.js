(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------
     Toast Notification & Clipboard Helper
  --------------------------------------------- */
  const toastEl = document.getElementById("toast");
  const toastMsgEl = document.getElementById("toast-message");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl || !toastMsgEl) return;
    toastMsgEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  async function copyText(text, successMessage = "Copied to clipboard!") {
    if (!text) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement("textarea");
        temp.value = text;
        temp.setAttribute("readonly", "");
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      showToast(successMessage);
    } catch {
      showToast("Copy failed — please copy manually.");
    }
  }

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest(".copy-trigger");
    if (!trigger) return;
    const text = trigger.getAttribute("data-copy");
    const msg = trigger.getAttribute("data-toast") || "Copied to clipboard!";
    copyText(text, msg);
  });

  /* ---------------------------------------------
     Mobile Navigation Drawer
  --------------------------------------------- */
  const menuToggle = document.getElementById("menu-toggle");
  const menuClose = document.getElementById("menu-close");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const mobileBackdrop = document.getElementById("mobile-backdrop");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link");

  function setDrawerOpen(isOpen) {
    if (!mobileDrawer || !mobileBackdrop || !menuToggle) return;
    mobileDrawer.hidden = !isOpen;
    mobileBackdrop.hidden = !isOpen;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
    if (isOpen && menuClose) {
      menuClose.focus();
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!expanded);
    });
  }

  if (menuClose) {
    menuClose.addEventListener("click", () => setDrawerOpen(false));
  }

  if (mobileBackdrop) {
    mobileBackdrop.addEventListener("click", () => setDrawerOpen(false));
  }

  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => setDrawerOpen(false));
  });

  /* ---------------------------------------------
     Active Section Highlighting
  --------------------------------------------- */
  const navLinks = document.querySelectorAll(".nav-link");
  const observedSections = document.querySelectorAll("main section[id], footer[id]");

  if ("IntersectionObserver" in window && observedSections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            const matches = link.getAttribute("data-section") === id;
            link.classList.toggle("is-active", matches);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    observedSections.forEach((sec) => navObserver.observe(sec));
  }

  /* ---------------------------------------------
     Live Publishing Timer Simulation
  --------------------------------------------- */
  const timerEl = document.getElementById("publishing-timer");
  if (timerEl && !prefersReducedMotion) {
    let totalSeconds = 2 * 3600 + 14 * 60 + 14;
    window.setInterval(() => {
      totalSeconds += 1;
      const hrs = String(Math.floor(totalSeconds / 3600) % 24).padStart(2, "0");
      const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
      const secs = String(totalSeconds % 60).padStart(2, "0");
      timerEl.textContent = `${hrs}:${mins}:${secs}`;
    }, 1000);
  }

  /* ---------------------------------------------
     Two Channels Language Focus Filter
  --------------------------------------------- */
  const filterButtons = document.querySelectorAll("[data-channel-filter]");
  const channelCards = document.querySelectorAll(".channel-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-channel-filter");
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      channelCards.forEach((card) => {
        const lang = card.getAttribute("data-lang");
        const isAll = filter === "all";
        const isMatch = lang === filter;
        card.classList.toggle("is-dimmed", !isAll && !isMatch);
        card.classList.toggle("is-highlighted", !isAll && isMatch);
      });
    });
  });

  /* ---------------------------------------------
     Learning Paths Accessible Tabs
  --------------------------------------------- */
  const tabButtons = Array.from(document.querySelectorAll('[role="tab"]'));
  const tabPanels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

  function activateTab(targetTab) {
    tabButtons.forEach((tab) => {
      const selected = tab === targetTab;
      tab.setAttribute("aria-selected", String(selected));
      tab.classList.toggle("is-active", selected);
    });

    const targetPanelId = targetTab.getAttribute("aria-controls");
    tabPanels.forEach((panel) => {
      panel.hidden = panel.id !== targetPanelId;
    });
  }

  tabButtons.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));

    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const offset = event.key === "ArrowRight" ? 1 : -1;
      const nextIndex = (index + offset + tabButtons.length) % tabButtons.length;
      tabButtons[nextIndex].focus();
      activateTab(tabButtons[nextIndex]);
    });
  });

  /* ---------------------------------------------
     Product Modal Preview
  --------------------------------------------- */
  const PRODUCT_DATA = {
    ititype: {
      name: "iTiType",
      platform: "macOS / Desktop",
      desc: "Local-first voice typing utility engineered for developers. Dictate commit messages, docs, and prompts with zero cloud latency.",
      shareCmd: "brew install --cask ititype",
      specs: [
        { label: "Engine", value: "On-device Whisper" },
        { label: "Latency", value: "< 180 ms" },
        { label: "Privacy", value: "100% Offline" },
        { label: "Shortcut", value: "Global Fn + Space" }
      ]
    },
    vcam: {
      name: "VCam",
      platform: "macOS",
      desc: "Lightweight virtual camera driver for macOS with hardware-accelerated color LUTs, clean crop presets, and OBS-free simplicity.",
      shareCmd: "https://hitesh.dev/products/vcam",
      specs: [
        { label: "Resolution", value: "Up to 4K 60fps" },
        { label: "CPU Usage", value: "< 4% Apple Silicon" },
        { label: "Presets", value: "Studio & Desk LUTs" },
        { label: "Compatibility", value: "Zoom, Meet, Loom" }
      ]
    },
    dualshot: {
      name: "DualShot",
      platform: "iOS / Creator",
      desc: "Simultaneous front-and-rear reels camera built for educators recording live hardware demos and facecam commentary in a single pass.",
      shareCmd: "https://hitesh.dev/products/dualshot",
      specs: [
        { label: "Capture", value: "Dual 1080p60 Sync" },
        { label: "Layouts", value: "Split, PiP, Floating" },
        { label: "Export", value: "9:16 Vertical Ready" },
        { label: "Audio", value: "External Mic Lock" }
      ]
    },
    inapp: {
      name: "inApp",
      platform: "Web / Mobile",
      desc: "Smart deep-linking router that bypasses restrictive social media webviews and launches native YouTube, GitHub, and Notion apps.",
      shareCmd: "npx create-inapp-link@latest",
      specs: [
        { label: "Fallback", value: "Universal Links" },
        { label: "Redirect", value: "< 35 ms Edge" },
        { label: "Targets", value: "iOS & Android" },
        { label: "Analytics", value: "Privacy-first clicks" }
      ]
    },
    requestkit: {
      name: "RequestKit",
      platform: "Cross-Platform",
      desc: "Git-friendly API client built for teams who want fast REST, GraphQL, and WebSocket testing stored as plain YAML/JSON in their repo.",
      shareCmd: "npx requestkit@latest",
      specs: [
        { label: "Protocols", value: "REST, GraphQL, WS" },
        { label: "Storage", value: "Local Git Files" },
        { label: "Auth", value: "Zero Account Lock" },
        { label: "Import", value: "OpenAPI & Postman" }
      ]
    }
  };

  const modalEl = document.getElementById("product-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalPlatform = document.getElementById("modal-platform");
  const modalDesc = document.getElementById("modal-desc");
  const modalSpecs = document.getElementById("modal-specs");
  const modalClose = document.getElementById("modal-close");
  const modalDoneBtn = document.getElementById("modal-done-btn");
  const modalCopyBtn = document.getElementById("modal-copy-btn");
  let activeProductCmd = "";

  function openProductModal(key) {
    const item = PRODUCT_DATA[key];
    if (!item || !modalEl) return;

    modalTitle.textContent = item.name;
    modalPlatform.textContent = item.platform;
    modalDesc.textContent = item.desc;
    activeProductCmd = item.shareCmd;

    modalSpecs.innerHTML = item.specs
      .map(
        (spec) =>
          `<div class="spec-box"><span class="spec-label">${spec.label}</span><span class="spec-value">${spec.value}</span></div>`
      )
      .join("");

    modalEl.hidden = false;
    document.body.style.overflow = "hidden";
    if (modalClose) modalClose.focus();
  }

  function closeProductModal() {
    if (!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".product-card").forEach((card) => {
    card.addEventListener("click", () => {
      const key = card.getAttribute("data-product");
      openProductModal(key);
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeProductModal);
  if (modalDoneBtn) modalDoneBtn.addEventListener("click", closeProductModal);
  if (modalCopyBtn) {
    modalCopyBtn.addEventListener("click", () => {
      copyText(activeProductCmd, "Product link / CLI copied!");
    });
  }
  if (modalEl) {
    modalEl.addEventListener("click", (event) => {
      if (event.target === modalEl) closeProductModal();
    });
  }

  /* ---------------------------------------------
     Global Escape Key Handler
  --------------------------------------------- */
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (mobileDrawer && !mobileDrawer.hidden) {
      setDrawerOpen(false);
    }
    if (modalEl && !modalEl.hidden) {
      closeProductModal();
    }
  });

  /* ---------------------------------------------
     FreeAPI Mock Endpoint Explorer
  --------------------------------------------- */
  const MOCK_API_RESPONSES = {
    randomusers: {
      status: "200 OK",
      latency: "21 ms",
      payload: {
        statusCode: 200,
        success: true,
        data: {
          page: 1,
          limit: 2,
          users: [
            { id: 101, name: "Aarav Sharma", role: "Backend Engineer", country: "IN" },
            { id: 102, name: "Elena Rostova", role: "DevOps Lead", country: "DE" }
          ]
        }
      }
    },
    quotes: {
      status: "200 OK",
      latency: "16 ms",
      payload: {
        statusCode: 200,
        success: true,
        data: {
          id: 42,
          author: "Hitesh Choudhary",
          content: "Consistency with fundamentals beats chasing every new framework."
        }
      }
    },
    login: {
      status: "200 OK",
      latency: "38 ms",
      payload: {
        statusCode: 200,
        success: true,
        message: "User logged in successfully",
        data: {
          user: { username: "chai_dev", email: "dev@chaicode.com" },
          accessToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock"
        }
      }
    },
    products: {
      status: "200 OK",
      latency: "27 ms",
      payload: {
        statusCode: 200,
        success: true,
        data: [
          { sku: "CHAI-MUG-01", title: "Developer Ceramic Mug", price: 18, stock: 120 },
          { sku: "CHAI-TEE-02", title: "Dark Mode Hoodie", price: 45, stock: 42 }
        ]
      }
    },
    todos: {
      status: "200 OK",
      latency: "19 ms",
      payload: {
        statusCode: 200,
        success: true,
        data: [
          { _id: "t1", title: "Record Docker multi-stage tutorial", isComplete: true },
          { _id: "t2", title: "Review cohort PRs on MasterJi", isComplete: false }
        ]
      }
    }
  };

  const endpointButtons = document.querySelectorAll(".endpoint-item");
  const tryResponseBtn = document.getElementById("try-response-btn");
  const copyApiBtn = document.getElementById("copy-api-btn");
  const apiOutputEl = document.getElementById("api-output");
  const apiMetaEl = document.getElementById("api-meta");

  let selectedEndpoint = "randomusers";
  let lastJsonText = JSON.stringify(MOCK_API_RESPONSES.randomusers.payload, null, 2);

  function renderApiResponse(key) {
    const mock = MOCK_API_RESPONSES[key];
    if (!mock || !apiOutputEl || !apiMetaEl) return;
    lastJsonText = JSON.stringify(mock.payload, null, 2);
    apiOutputEl.textContent = lastJsonText;
    apiMetaEl.innerHTML = `<span class="status-pill status-ok">${mock.status}</span><span class="latency-pill">${mock.latency}</span>`;
  }

  endpointButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedEndpoint = btn.getAttribute("data-endpoint");
      endpointButtons.forEach((item) => item.classList.toggle("is-active", item === btn));
      renderApiResponse(selectedEndpoint);
    });
  });

  if (tryResponseBtn) {
    tryResponseBtn.addEventListener("click", () => {
      renderApiResponse(selectedEndpoint);
      showToast(`Tested /${selectedEndpoint} endpoint`);
    });
  }

  if (copyApiBtn) {
    copyApiBtn.addEventListener("click", () => {
      copyText(lastJsonText, "Mock JSON response copied!");
    });
  }

  /* ---------------------------------------------
     Lightweight Scroll Reveal (IntersectionObserver)
  --------------------------------------------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }
})();
