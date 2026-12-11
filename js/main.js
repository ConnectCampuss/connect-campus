/* ==========================================================================
   CampusConnect Homepage Controller
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const data = window.CampusData;
  const ui = window.CampusComponents;

  if (!data || !ui) return;

  // DOM References
  const navbar = document.getElementById("navbar");
  const scrollProgress = document.getElementById("scrollProgress");
  const heroStage = document.querySelector(".hero-stage");
  const stageBoard = document.querySelector(".stage-board");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const navLinks = document.querySelectorAll(".nav-link");

  const resourceResultsGrid = document.getElementById("resourceResultsGrid");
  const latestNotesGrid = document.getElementById("latestNotesGrid");
  const recentPapersGrid = document.getElementById("recentPapersGrid");
  const discussionsFeed = document.getElementById("discussionsFeed");
  const stepsGrid = document.getElementById("stepsGrid");

  const searchForm = document.getElementById("resourceSearchForm");
  const searchInput = document.getElementById("resourceSearchInput");
  const searchClearBtn = document.getElementById("searchClearBtn");
  const filterChips = document.querySelectorAll(".filter-chip");

  const chatRoomPills = document.querySelectorAll("[data-chat-room]");
  const chatRoomTitle = document.getElementById("chatRoomTitle");
  const chatMessagesContainer = document.getElementById("chatMessagesContainer");
  const chatPreviewForm = document.getElementById("chatPreviewForm");
  const chatPreviewInput = document.getElementById("chatPreviewInput");

  const modalBackdrop = document.getElementById("appModal");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const toastEl = document.getElementById("toast");
  const yearEl = document.getElementById("currentYear");

  let activeFilter = "all";
  let searchQuery = "";
  let activeChatRoomKey = "os-prep";
  let toastTimer = null;

  // --------------------------------------------------------------------------
  // 1. Hydrate Expressive Sections
  // --------------------------------------------------------------------------
  if (latestNotesGrid && Array.isArray(data.latestNotes)) {
    latestNotesGrid.innerHTML = data.latestNotes.map(ui.renderLatestNoteCard).join("");
  }

  if (recentPapersGrid && Array.isArray(data.recentPapers)) {
    recentPapersGrid.innerHTML = data.recentPapers.map(ui.renderRecentPaperCard).join("");
  }

  if (discussionsFeed && Array.isArray(data.discussions)) {
    discussionsFeed.innerHTML = data.discussions.map(ui.renderDiscussionCard).join("");
  }

  if (stepsGrid && Array.isArray(data.steps)) {
    stepsGrid.innerHTML = data.steps.map(ui.renderStepCard).join("");
  }

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const allPreviewResources = [
    ...(data.sampleResources || []),
    ...(data.latestNotes || []),
    ...(data.recentPapers || []),
    ...(data.discussions || []),
  ];

  // --------------------------------------------------------------------------
  // 2. Toast Helper
  // --------------------------------------------------------------------------
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;

    if (toastTimer) {
      clearTimeout(toastTimer);
    }

    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
  }

  // --------------------------------------------------------------------------
  // 3. Search & Category Filtering
  // --------------------------------------------------------------------------
  function renderResources() {
    if (!resourceResultsGrid) return;

    const normalizedQuery = searchQuery.trim().toLowerCase();
    const filtered = data.sampleResources.filter((item) => {
      const matchesCategory = activeFilter === "all" || item.category === activeFilter;
      if (!matchesCategory) return false;

      if (!normalizedQuery) return true;

      const haystack = `${item.title} ${item.subject} ${item.semester} ${item.categoryLabel} ${item.author}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });

    if (filtered.length === 0) {
      resourceResultsGrid.innerHTML = ui.renderEmptySearchState(searchQuery);
      const resetBtn = document.getElementById("resetSearchBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          searchQuery = "";
          if (searchInput) searchInput.value = "";
          if (searchClearBtn) searchClearBtn.hidden = true;
          setActiveFilter("all");
        });
      }
      return;
    }

    resourceResultsGrid.innerHTML = filtered.map(ui.renderResourceCard).join("");
  }

  function setActiveFilter(filterName) {
    activeFilter = filterName;
    filterChips.forEach((chip) => {
      const isMatch = chip.dataset.filter === filterName;
      chip.classList.toggle("active", isMatch);
      chip.setAttribute("aria-selected", String(isMatch));
    });
    renderResources();

  // Quick search prompt chips
  document.querySelectorAll("[data-quick-search]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const term = chip.dataset.quickSearch || "";
      searchQuery = term;
      if (searchInput) {
        searchInput.value = term;
      }
      if (searchClearBtn) {
        searchClearBtn.hidden = term.length === 0;
      }
      setActiveFilter("all");
    });
  });
  }

  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      setActiveFilter(chip.dataset.filter || "all");
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      searchQuery = event.target.value;
      if (searchClearBtn) {
        searchClearBtn.hidden = searchQuery.length === 0;
      }
      renderResources();

  // Quick search prompt chips
  document.querySelectorAll("[data-quick-search]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const term = chip.dataset.quickSearch || "";
      searchQuery = term;
      if (searchInput) {
        searchInput.value = term;
      }
      if (searchClearBtn) {
        searchClearBtn.hidden = term.length === 0;
      }
      setActiveFilter("all");
    });
  });
    });
  }

  if (searchClearBtn) {
    searchClearBtn.addEventListener("click", () => {
      searchQuery = "";
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      searchClearBtn.hidden = true;
      renderResources();

  // Quick search prompt chips
  document.querySelectorAll("[data-quick-search]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const term = chip.dataset.quickSearch || "";
      searchQuery = term;
      if (searchInput) {
        searchInput.value = term;
      }
      if (searchClearBtn) {
        searchClearBtn.hidden = term.length === 0;
      }
      setActiveFilter("all");
    });
  });
    });
  }

  if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      renderResources();

  // Quick search prompt chips
  document.querySelectorAll("[data-quick-search]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const term = chip.dataset.quickSearch || "";
      searchQuery = term;
      if (searchInput) {
        searchInput.value = term;
      }
      if (searchClearBtn) {
        searchClearBtn.hidden = term.length === 0;
      }
      setActiveFilter("all");
    });
  });
      if (resourceResultsGrid) {
        resourceResultsGrid.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  renderResources();

  // Quick search prompt chips
  document.querySelectorAll("[data-quick-search]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const term = chip.dataset.quickSearch || "";
      searchQuery = term;
      if (searchInput) {
        searchInput.value = term;
      }
      if (searchClearBtn) {
        searchClearBtn.hidden = term.length === 0;
      }
      setActiveFilter("all");
    });
  });

  // --------------------------------------------------------------------------
  // 4. Interactive Private Student Chat Preview
  // --------------------------------------------------------------------------
  function renderChatRoom(roomKey) {
    const room = data.chatRooms && data.chatRooms[roomKey];
    if (!room || !chatMessagesContainer || !chatRoomTitle) return;

    activeChatRoomKey = roomKey;
    chatRoomTitle.textContent = room.title;
    chatMessagesContainer.innerHTML = room.messages.map(ui.renderChatMessage).join("");

    chatRoomPills.forEach((pill) => {
      const isActive = pill.dataset.chatRoom === roomKey;
      pill.classList.toggle("active", isActive);
      pill.setAttribute("aria-selected", String(isActive));
    });
  }

  chatRoomPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      renderChatRoom(pill.dataset.chatRoom || "os-prep");
    });
  });

  if (chatPreviewForm && chatPreviewInput) {
    chatPreviewForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = chatPreviewInput.value.trim();
      if (!text) return;

      pushChatPreviewMessage(text);
      chatPreviewInput.value = "";
    });
  }

  function pushChatPreviewMessage(text) {
    const room = data.chatRooms && data.chatRooms[activeChatRoomKey];
    if (!room) return;

    room.messages.push({
      initials: "YOU",
      name: "You (Preview)",
      meta: "Just now",
      text,
      variant: "self",
    });

    renderChatRoom(activeChatRoomKey);
    showToast("Preview message added to room");
  }

  document.querySelectorAll("[data-quick-reply]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const reply = btn.dataset.quickReply;
      if (reply) pushChatPreviewMessage(reply);
    });
  });

  renderChatRoom(activeChatRoomKey);

  // --------------------------------------------------------------------------
  // 5. Navbar Scroll State, Scroll Progress & Hero 3D Tilt
  // --------------------------------------------------------------------------
  function updateNavbarScroll() {
    if (navbar) {
      navbar.classList.toggle("is-scrolled", window.scrollY > 12);
    }
    if (scrollProgress) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      scrollProgress.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    }
  }

  window.addEventListener("scroll", updateNavbarScroll, { passive: true });
  updateNavbarScroll();

  if (heroStage && stageBoard && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    heroStage.addEventListener("mousemove", (event) => {
      const rect = heroStage.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      stageBoard.style.setProperty("--tilt-x", `${(-y * 5).toFixed(2)}deg`);
      stageBoard.style.setProperty("--tilt-y", `${(x * 6).toFixed(2)}deg`);
    });

    heroStage.addEventListener("mouseleave", () => {
      stageBoard.style.setProperty("--tilt-x", "0deg");
      stageBoard.style.setProperty("--tilt-y", "0deg");
    });
  }

  function setMobileMenuOpen(isOpen) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    mobileDrawer.classList.toggle("is-open", isOpen);
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", () => {
      const expanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!expanded);
    });
  }

  document.addEventListener("click", (event) => {
    const jumpEl = event.target.closest("[data-filter-jump]");
    if (jumpEl) {
      const targetFilter = jumpEl.dataset.filterJump;
      if (targetFilter) {
        setActiveFilter(targetFilter);
      }
      setMobileMenuOpen(false);
    }

    const navEl = event.target.closest(".nav-link, .mobile-nav-link");
    if (navEl) {
      if (navEl.classList.contains("nav-link")) {
        navLinks.forEach((link) => link.classList.remove("active"));
        navEl.classList.add("active");
      }
      setMobileMenuOpen(false);
    }
  });

  // --------------------------------------------------------------------------
  // 6. Modal Controller
  // --------------------------------------------------------------------------
  let lastFocusedElement = null;

  function openModal(htmlContent) {
    if (!modalBackdrop || !modalBody) return;
    lastFocusedElement = document.activeElement;
    modalBody.innerHTML = htmlContent;
    modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    bindModalInteractions();

    const firstInput = modalBody.querySelector("input, button, textarea");
    if (firstInput) firstInput.focus();
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function bindModalInteractions() {
    const authTabs = modalBody.querySelectorAll("[data-switch-auth]");
    authTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        openModal(ui.renderAuthModal(tab.dataset.switchAuth));
      });
    });

    const authForm = document.getElementById("authPreviewForm");
    if (authForm) {
      authForm.addEventListener("submit", (event) => {
        event.preventDefault();
        closeModal();
        showToast("Preview ready — backend auth will connect in the next phase.");
      });
    }

    const contactForm = document.getElementById("contactPreviewForm");
    if (contactForm) {
      contactForm.addEventListener("submit", (event) => {
        event.preventDefault();
        closeModal();
        showToast("Message preview sent! Thanks for reaching out.");
      });
    }

    const askDoubtForm = document.getElementById("askDoubtForm");
    if (askDoubtForm) {
      askDoubtForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const subjectVal = document.getElementById("doubtSubject").value.trim();
        const titleVal = document.getElementById("doubtTitle").value.trim();
        if (!subjectVal || !titleVal) return;

        const newThread = {
          id: `disc-user-${Date.now()}`,
          categoryLabel: "Discussion",
          semester: "Your Campus",
          subject: subjectVal,
          status: "Just Posted (Preview)",
          title: titleVal,
          snippet: "Waiting for classmate & senior replies — preview thread added locally.",
          author: "Asked by You",
          tag: "New Thread",
          summary: "Live frontend preview of your posted campus question.",
        };

        data.discussions.unshift(newThread);
        allPreviewResources.unshift(newThread);

        if (discussionsFeed) {
          discussionsFeed.innerHTML = data.discussions.map(ui.renderDiscussionCard).join("");
          discussionsFeed.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
        }

        closeModal();
        showToast("Question added to discussion preview!");
      });
    }

    const doneBtn = document.getElementById("modalDoneBtn");
    if (doneBtn) {
      doneBtn.addEventListener("click", closeModal);
    }
  }

  document.addEventListener("click", (event) => {
    const saveBtn = event.target.closest("[data-save-note]");
    if (saveBtn) {
      event.stopPropagation();
      const isSaved = saveBtn.classList.toggle("is-saved");
      saveBtn.setAttribute("aria-pressed", String(isSaved));
      saveBtn.textContent = isSaved ? "Saved ✓" : "Save";
      showToast(isSaved ? "Saved to your preview shelf" : "Removed from saved shelf");
      return;
    }

    const helpfulBtn = event.target.closest("[data-helpful-id]");
    if (helpfulBtn) {
      event.stopPropagation();
      const isActive = helpfulBtn.classList.toggle("is-active");
      helpfulBtn.setAttribute("aria-pressed", String(isActive));
      helpfulBtn.textContent = isActive ? "Helpful ✓" : "Helpful?";
      return;
    }

    const modalTrigger = event.target.closest("[data-modal-open]");
    if (modalTrigger) {
      setMobileMenuOpen(false);
      const modalType = modalTrigger.dataset.modalOpen;
      if (modalType === "auth") {
        const tab = modalTrigger.dataset.authTab || "login";
        openModal(ui.renderAuthModal(tab));
      } else if (modalType === "ask-doubt") {
        openModal(ui.renderAskDoubtModal());
      } else if (modalType === "about" || modalType === "contact" || modalType === "privacy") {
        openModal(ui.renderInfoModal(modalType));
      }
      return;
    }

    const resourceCard = event.target.closest("[data-resource-id]");
    if (resourceCard) {
      const resource = allPreviewResources.find((r) => r.id === resourceCard.dataset.resourceId);
      if (resource) {
        openModal(ui.renderResourceModal(resource));
      }
      return;
    }

    const toastTrigger = event.target.closest("[data-toast]");
    if (toastTrigger) {
      event.preventDefault();
      showToast(toastTrigger.dataset.toast);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modalBackdrop && !modalBackdrop.hidden) {
      closeModal();
      return;
    }

    if ((event.key === "Enter" || event.key === " ") && event.target.closest("[data-resource-id]")) {
      const card = event.target.closest("[data-resource-id]");
      if (card.tagName === "BUTTON") return;
      event.preventDefault();
      const resource = allPreviewResources.find((r) => r.id === card.dataset.resourceId);
      if (resource) {
        openModal(ui.renderResourceModal(resource));
      }
    }
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeModal);
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (event) => {
      if (event.target === modalBackdrop) {
        closeModal();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 7. Scroll Reveal Observer
  // --------------------------------------------------------------------------
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = Number(entry.target.dataset.delay || 0);
            setTimeout(() => {
              entry.target.classList.add("is-visible");
            }, delay);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -28px 0px" }
    );

    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }
});
