/* ==========================================================================
   CampusConnect — Discord @me Workspace Controller
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const data = window.CampusData;
  const ui = window.CampusComponents;
  const storage = window.CampusStorage;

  if (!data || !ui) return;

  // Shell & Navigation DOM
  const dcNavCluster = document.getElementById("dcNavCluster");
  const dcDrawerBackdrop = document.getElementById("dcDrawerBackdrop");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const guildHomeBtn = document.getElementById("guildHomeBtn");
  const guildRailColleges = document.getElementById("guildRailColleges");
  const dcMeNav = document.getElementById("dcMeNav");
  const dcCollegeChannels = document.getElementById("dcCollegeChannels");
  const quickJumpSearchBtn = document.getElementById("quickJumpSearchBtn");

  // Server & User Labels
  const activeCollegeNameNav = document.getElementById("activeCollegeNameNav");
  const userPanelAvatar = document.getElementById("userPanelAvatar");
  const userPanelName = document.getElementById("userPanelName");
  const userPanelCollege = document.getElementById("userPanelCollege");
  const sidebarSavedBadge = document.getElementById("sidebarSavedBadge");
  const sidebarAlumniBadge = document.getElementById("sidebarAlumniBadge");
  const meAlumniBadge = document.getElementById("meAlumniBadge");
  const meSavedBadge = document.getElementById("meSavedBadge");
  const meConnectedAlumniList = document.getElementById("meConnectedAlumniList");

  // Topbar DOM
  const activeChannelIcon = document.getElementById("activeChannelIcon");
  const activeChannelTitle = document.getElementById("activeChannelTitle");
  const activeChannelTopic = document.getElementById("activeChannelTopic");
  const toggleMembersBtn = document.getElementById("toggleMembersBtn");
  const dcMembersPane = document.getElementById("dcMembersPane");
  const onlinePeersList = document.getElementById("onlinePeersList");
  const alumniMembersList = document.getElementById("alumniMembersList");
  const peersHeading = document.getElementById("peersHeading");
  const alumniSideHeading = document.getElementById("alumniSideHeading");

  // View Sections
  const viewChat = document.getElementById("viewChat");
  const viewNotes = document.getElementById("viewNotes");
  const viewPapers = document.getElementById("viewPapers");
  const viewAllDrops = document.getElementById("viewAllDrops");
  const viewSaved = document.getElementById("viewSaved");
  const viewDiscussions = document.getElementById("viewDiscussions");
  const viewAlumni = document.getElementById("viewAlumni");

  // Grids & Chat DOM
  const resourceResultsGrid = document.getElementById("resourceResultsGrid");
  const latestNotesGrid = document.getElementById("latestNotesGrid");
  const recentPapersGrid = document.getElementById("recentPapersGrid");
  const savedShelfGrid = document.getElementById("savedShelfGrid");
  const discussionsFeed = document.getElementById("discussionsFeed");
  const alumniGrid = document.getElementById("alumniGrid");
  const alumniSearchInput = document.getElementById("alumniSearchInput");
  const alumniCountBadge = document.getElementById("alumniCountBadge");

  const searchForm = document.getElementById("resourceSearchForm");
  const searchInput = document.getElementById("resourceSearchInput");
  const searchClearBtn = document.getElementById("searchClearBtn");
  const filterChips = document.querySelectorAll(".filter-chip");
  const notesFilterPills = document.querySelectorAll("[data-notes-filter]");

  const dcChatScroll = document.getElementById("dcChatScroll");
  const chatWelcomeHeading = document.getElementById("chatWelcomeHeading");
  const chatCollegeNameInline = document.getElementById("chatCollegeNameInline");
  const chatMessagesContainer = document.getElementById("chatMessagesContainer");
  const chatPreviewForm = document.getElementById("chatPreviewForm");
  const chatPreviewInput = document.getElementById("chatPreviewInput");

  // Modal & Toast
  const modalBackdrop = document.getElementById("appModal");
  const modalDialog = modalBackdrop ? modalBackdrop.querySelector(".modal-dialog") : null;
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const toastEl = document.getElementById("toast");

  let appState = storage ? storage.getState() : { activeCollegeId: "nit-trichy" };
  let isHomeMode = false;
  let activeChannel = "chat:campus-general";
  let activeChatRoomKey = "campus-general";
  let activeFilter = "all";
  let notesSubFilter = "all";
  let searchQuery = "";
  let alumniQuery = "";
  let toastTimer = null;
  let userUploads = [];
  let activePreviewObjectUrl = null;
  let lastUploadAuthor = "";

  // --------------------------------------------------------------------------
  // 1. College & Student State Helpers
  // --------------------------------------------------------------------------
  function getAllColleges() {
    const base = Array.isArray(data.colleges) ? data.colleges : [];
    const custom = Array.isArray(appState.customColleges) ? appState.customColleges : [];
    const map = new Map();
    [...base, ...custom].forEach((col) => {
      if (col && col.id && !map.has(col.id)) {
        map.set(col.id, col);
      }
    });
    return Array.from(map.values());
  }

  function getActiveCollege() {
    const colleges = getAllColleges();
    return (
      colleges.find((c) => c.id === appState.activeCollegeId) ||
      colleges[0] || {
        id: "nit-trichy",
        name: "NIT Trichy",
        shortName: "NIT Trichy",
        domain: "nitt.edu",
      }
    );
  }

  function getStudentDisplayName() {
    const profile = appState.studentProfile;
    if (profile && profile.fullName) return profile.fullName;
    if (lastUploadAuthor) return lastUploadAuthor;
    return "Campus Student";
  }

  function getStudentInitials() {
    const name = getStudentDisplayName();
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  }

  function persistState(patchOrUpdater) {
    if (!storage || typeof storage.saveState !== "function") return;
    appState = storage.saveState(patchOrUpdater);
  }

  function matchesActiveCollege(item) {
    const activeId = getActiveCollege().id;
    return !item.collegeId || item.collegeId === activeId;
  }

  function getSavedIdsSet() {
    return new Set(Array.isArray(appState.savedResourceIds) ? appState.savedResourceIds : []);
  }

  function getHelpfulIdsSet() {
    return new Set(Array.isArray(appState.helpfulThreadIds) ? appState.helpfulThreadIds : []);
  }

  function getThreadReplies(thread) {
    const base = Array.isArray(thread.replies) ? thread.replies : [];
    const customMap = appState.threadReplies || {};
    const extra = Array.isArray(customMap[thread.id]) ? customMap[thread.id] : [];
    return [...base, ...extra];
  }

  function getCollegeThreads() {
    const custom = Array.isArray(appState.customThreads) ? appState.customThreads : [];
    const base = Array.isArray(data.discussions) ? data.discussions : [];
    return [...custom, ...base].filter(matchesActiveCollege);
  }

  function getCollegeAlumni() {
    const custom = Array.isArray(appState.customAlumni) ? appState.customAlumni : [];
    const base = Array.isArray(data.alumni) ? data.alumni : [];
    return [...custom, ...base].filter(matchesActiveCollege);
  }

  function getAllCollegeResources() {
    const combined = [
      ...userUploads,
      ...(appState.customThreads || []),
      ...(data.sampleResources || []),
      ...(data.latestNotes || []),
      ...(data.recentPapers || []),
      ...(data.discussions || []),
    ].filter(matchesActiveCollege);

    const dedup = new Map();
    combined.forEach((item) => {
      if (item && item.id && !dedup.has(item.id)) {
        dedup.set(item.id, item);
      }
    });
    return Array.from(dedup.values());
  }

  // --------------------------------------------------------------------------
  // 2. Discord Guild Rail, Sidebar & Topbar Sync
  // --------------------------------------------------------------------------
  const CHANNEL_META = {
    "chat:campus-general": {
      icon: "#",
      title: "campus-general",
      getTopic: (col) => `Same-college student lounge for ${col.name} — share updates & coordinate with peers.`,
    },
    "chat:os-prep": {
      icon: "#",
      title: "os-exam-prep",
      getTopic: (col) => `${col.name} Operating Systems exam prep, numericals & unit doubts.`,
    },
    "chat:dbms-lab": {
      icon: "#",
      title: "dbms-lab-help",
      getTopic: (col) => `${col.name} DBMS SQL queries, ER diagrams & lab viva help.`,
    },
    "chat:project-squad": {
      icon: "#",
      title: "hackathon-team",
      getTopic: (col) => `Find mini-project & hackathon teammates inside ${col.name}.`,
    },
    "notes-vault": {
      icon: "#",
      title: "notes-and-study",
      getTopic: (col) => `Upload & browse lecture notes, study materials & assignments for ${col.name}.`,
    },
    "pyq-archive": {
      icon: "#",
      title: "previous-year-papers",
      getTopic: (col) => `MST & End-Semester previous year question papers for ${col.name}.`,
    },
    "all-drops": {
      icon: "#",
      title: "all-campus-drops",
      getTopic: (col) => `Search all notes, study materials, PYQs & threads in ${col.name}.`,
    },
    "saved-shelf": {
      icon: "★",
      title: "saved-study-shelf",
      getTopic: () => `Your bookmarked notes, study materials & papers for exam week.`,
    },
    discussions: {
      icon: "💬",
      title: "doubt-discussions",
      getTopic: (col) => `Forum threads & peer answers from classmates and seniors at ${col.name}.`,
    },
    alumni: {
      icon: "@",
      title: "alumni-linkedin",
      getTopic: (col) => `Browse ${col.name} alumni on LinkedIn and connect for mentorship or referrals.`,
    },
  };

  function renderGuildRail() {
    const colleges = getAllColleges();
    const activeId = getActiveCollege().id;

    if (guildHomeBtn) {
      guildHomeBtn.classList.toggle("is-active", isHomeMode);
    }

    if (guildRailColleges) {
      guildRailColleges.innerHTML = colleges
        .map((col) => ui.renderGuildButton(col, !isHomeMode && col.id === activeId))
        .join("");
    }
  }

  function updateSidebarAndLabels() {
    const college = getActiveCollege();
    const savedCount = getSavedIdsSet().size;
    const alumniList = getCollegeAlumni();
    const connections = appState.alumniConnections || {};

    if (activeCollegeNameNav) {
      activeCollegeNameNav.textContent = isHomeMode ? "CampusConnect @me" : college.name;
    }

    document.querySelectorAll(".js-college-name").forEach((el) => {
      el.textContent = college.name.toUpperCase();
    });

    if (userPanelAvatar) userPanelAvatar.textContent = getStudentInitials();
    if (userPanelName) userPanelName.textContent = getStudentDisplayName();
    if (userPanelCollege) {
      const dept =
        appState.studentProfile && appState.studentProfile.department
          ? ` • ${appState.studentProfile.department}`
          : "";
      userPanelCollege.textContent = `${college.shortName || college.name}${dept}`;
    }

    if (sidebarSavedBadge) sidebarSavedBadge.textContent = String(savedCount);
    if (meSavedBadge) meSavedBadge.textContent = String(savedCount);
    if (sidebarAlumniBadge) sidebarAlumniBadge.textContent = String(alumniList.length);
    if (meAlumniBadge) meAlumniBadge.textContent = String(alumniList.length);

    if (dcMeNav && dcCollegeChannels) {
      dcMeNav.hidden = !isHomeMode;
      dcCollegeChannels.hidden = isHomeMode;
    }

    if (meConnectedAlumniList) {
      if (alumniList.length === 0) {
        meConnectedAlumniList.innerHTML = `<p class="dc-dm-empty">No alumni added for ${college.name} yet.</p>`;
      } else {
        meConnectedAlumniList.innerHTML = alumniList
          .map((alum) => ui.renderMeDmAlumniRow(alum, Boolean(connections[alum.id])))
          .join("");
      }
    }

    document.querySelectorAll("[data-channel]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.channel === activeChannel);
    });

    const meta = CHANNEL_META[activeChannel] || CHANNEL_META["chat:campus-general"];
    if (activeChannelIcon) activeChannelIcon.textContent = meta.icon;
    if (activeChannelTitle) activeChannelTitle.textContent = meta.title;
    if (activeChannelTopic) activeChannelTopic.textContent = meta.getTopic(college);
  }

  function renderRightMembersPane() {
    const college = getActiveCollege();
    const alumni = getCollegeAlumni();

    // Derive active peers from college chat messages + current student
    const chatData = (data.chatRoomsByCollege && data.chatRoomsByCollege[college.id]) || {};
    const peerMap = new Map();
    peerMap.set(getStudentDisplayName(), {
      initials: getStudentInitials(),
      name: getStudentDisplayName(),
      meta: `${college.shortName || college.name} • You`,
    });

    Object.values(chatData).forEach((room) => {
      (room.messages || []).forEach((m) => {
        if (m.name && !peerMap.has(m.name)) {
          peerMap.set(m.name, {
            initials: m.initials || m.name.slice(0, 2).toUpperCase(),
            name: m.name,
            meta: m.meta || college.name,
          });
        }
      });
    });

    const peers = Array.from(peerMap.values());
    if (peersHeading) peersHeading.textContent = `COLLEGE PEERS — ${peers.length}`;
    if (onlinePeersList) {
      onlinePeersList.innerHTML = peers.map(ui.renderPeerMemberRow).join("");
    }

    if (alumniSideHeading) alumniSideHeading.textContent = `ALUMNI ON LINKEDIN — ${alumni.length}`;
    if (alumniMembersList) {
      alumniMembersList.innerHTML =
        alumni.length > 0
          ? alumni.map(ui.renderAlumniMemberRow).join("")
          : `<p class="dc-dm-empty">No alumni in ${college.name} yet.</p>`;
    }
  }

  function switchChannel(channelKey) {
    activeChannel = channelKey;

    const views = [viewChat, viewNotes, viewPapers, viewAllDrops, viewSaved, viewDiscussions, viewAlumni];
    views.forEach((v) => {
      if (v) v.hidden = true;
    });

    if (channelKey.startsWith("chat:")) {
      activeChatRoomKey = channelKey.replace("chat:", "");
      if (viewChat) viewChat.hidden = false;
      renderChatRoom(activeChatRoomKey);
    } else if (channelKey === "notes-vault") {
      if (viewNotes) viewNotes.hidden = false;
      renderNotesAndAssignmentsGrid();
    } else if (channelKey === "pyq-archive") {
      if (viewPapers) viewPapers.hidden = false;
      renderPapersGrid();
    } else if (channelKey === "all-drops") {
      if (viewAllDrops) viewAllDrops.hidden = false;
      renderResources();
    } else if (channelKey === "saved-shelf") {
      if (viewSaved) viewSaved.hidden = false;
      renderSavedShelf();
    } else if (channelKey === "discussions") {
      if (viewDiscussions) viewDiscussions.hidden = false;
      renderDiscussionsGrid();
    } else if (channelKey === "alumni") {
      if (viewAlumni) viewAlumni.hidden = false;
      renderAlumniDirectory();
    }

    updateSidebarAndLabels();
    setMobileDrawerOpen(false);
  }

  // --------------------------------------------------------------------------
  // 3. Render Channel Content Grids
  // --------------------------------------------------------------------------
  function renderNotesAndAssignmentsGrid() {
    if (!latestNotesGrid) return;
    const savedSet = getSavedIdsSet();
    const uploadedNotes = userUploads.filter(
      (item) =>
        matchesActiveCollege(item) &&
        (item.uploadType === "notes" ||
          item.uploadType === "study-material" ||
          item.uploadType === "assignment")
    );
    const sampleNotes = (data.latestNotes || []).filter(matchesActiveCollege);
    const combined = [...uploadedNotes, ...sampleNotes];
    const items =
      notesSubFilter === "all"
        ? combined
        : combined.filter((item) => item.category === notesSubFilter);

    if (items.length === 0) {
      latestNotesGrid.innerHTML = ui.renderEmptySearchState("", getActiveCollege().name);
      bindEmptyResetButton();
      return;
    }

    latestNotesGrid.innerHTML = items
      .map((item) => ui.renderLatestNoteCard(item, savedSet.has(item.id)))
      .join("");
  }

  function renderPapersGrid() {
    if (!recentPapersGrid) return;
    const uploadedPapers = userUploads.filter(
      (item) =>
        matchesActiveCollege(item) &&
        (item.uploadType === "mst-paper" || item.uploadType === "end-sem-paper")
    );
    const samplePapers = (data.recentPapers || []).filter(matchesActiveCollege);
    const items = [...uploadedPapers, ...samplePapers];

    if (items.length === 0) {
      recentPapersGrid.innerHTML = `
        <div class="empty-search-state">
          <h3>No question papers yet for ${getActiveCollege().name}</h3>
          <p>Upload an MST or End-Sem paper to start your college's PYQ archive.</p>
          <button type="button" class="btn btn-blurple" data-modal-open="upload" data-upload-type="mst-paper">
            + Upload First Question Paper
          </button>
        </div>
      `;
      return;
    }

    recentPapersGrid.innerHTML = items.map(ui.renderRecentPaperCard).join("");
  }

  function renderSavedShelf() {
    if (!savedShelfGrid) return;
    const savedSet = getSavedIdsSet();
    const allItems = getAllCollegeResources();
    const savedItems = allItems.filter((item) => savedSet.has(item.id));

    if (savedItems.length === 0) {
      savedShelfGrid.innerHTML = `
        <div class="empty-search-state">
          <h3>Your Saved Study Shelf is empty</h3>
          <p>Click "Save" on any note or study material in #notes-and-study to keep it pinned here for exam week.</p>
          <button type="button" class="btn btn-blurple" data-channel-jump="notes-vault">
            Browse Notes &amp; Study Materials
          </button>
        </div>
      `;
      return;
    }

    savedShelfGrid.innerHTML = savedItems
      .map((item) =>
        item.pdfLabel ? ui.renderLatestNoteCard(item, true) : ui.renderResourceCard(item)
      )
      .join("");
  }

  function renderDiscussionsGrid() {
    if (!discussionsFeed) return;
    const helpfulSet = getHelpfulIdsSet();
    const threads = getCollegeThreads();

    if (threads.length === 0) {
      discussionsFeed.innerHTML = `
        <div class="empty-search-state">
          <h3>No questions yet in ${getActiveCollege().name}</h3>
          <p>Start the first subject thread for your classmates and seniors.</p>
          <button type="button" class="btn btn-blurple" data-modal-open="ask-doubt">Ask the First Doubt</button>
        </div>
      `;
      return;
    }

    discussionsFeed.innerHTML = threads
      .map((thread) =>
        ui.renderDiscussionCard(thread, {
          replyCount: getThreadReplies(thread).length,
          isHelpful: helpfulSet.has(thread.id),
        })
      )
      .join("");
  }

  function renderAlumniDirectory() {
    if (!alumniGrid) return;
    const college = getActiveCollege();
    const connections = appState.alumniConnections || {};
    const q = alumniQuery.trim().toLowerCase();
    const allCollegeAlumni = getCollegeAlumni();

    const filtered = allCollegeAlumni.filter((alum) => {
      if (!q) return true;
      const haystack = `${alum.name} ${alum.company} ${alum.role} ${alum.branch} ${alum.batch} ${alum.location || ""} ${(alum.topics || []).join(" ")}`.toLowerCase();
      return haystack.includes(q);
    });

    if (alumniCountBadge) {
      alumniCountBadge.textContent = `${filtered.length} Alumni • ${college.name}`;
    }

    if (filtered.length === 0) {
      alumniGrid.innerHTML = `
        <div class="empty-search-state">
          <h3>${allCollegeAlumni.length === 0 ? `No alumni listed yet for ${college.name}` : "No matching alumni found"}</h3>
          <p>${
            allCollegeAlumni.length === 0
              ? `Add a graduate from ${college.name} with their LinkedIn URL so students can connect.`
              : `No alumni matched "${alumniQuery}". Try another company, name, or skill.`
          }</p>
          <button type="button" class="btn btn-blurple" data-modal-open="add-alumni">+ Add Alumni Profile</button>
        </div>
      `;
      return;
    }

    alumniGrid.innerHTML = filtered
      .map((alum) => ui.renderAlumniCard(alum, connections[alum.id]))
      .join("");
  }

  function findResourceById(id) {
    const pools = [
      userUploads,
      appState.customThreads || [],
      data.sampleResources || [],
      data.latestNotes || [],
      data.recentPapers || [],
      data.discussions || [],
    ];
    for (const pool of pools) {
      const found = pool.find((r) => r.id === id);
      if (found) return found;
    }
    return null;
  }

  function findAlumniById(id) {
    return getCollegeAlumni().find((a) => a.id === id) || null;
  }

  function renderAllCollegeViews() {
    renderGuildRail();
    renderRightMembersPane();
    renderNotesAndAssignmentsGrid();
    renderPapersGrid();
    renderDiscussionsGrid();
    renderResources();
    renderSavedShelf();
    renderChatRoom(activeChatRoomKey);
    renderAlumniDirectory();
    updateSidebarAndLabels();
  }

  if (storage && typeof storage.getAllUploads === "function") {
    storage.getAllUploads().then((saved) => {
      if (!Array.isArray(saved) || saved.length === 0) return;
      userUploads = saved;
      renderNotesAndAssignmentsGrid();
      renderPapersGrid();
      renderResources();
      renderSavedShelf();
    });
  }

  // --------------------------------------------------------------------------
  // 4. Toast Helper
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
  // 5. Search & Category Filtering
  // --------------------------------------------------------------------------
  function bindEmptyResetButton() {
    const resetBtn = document.getElementById("resetSearchBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        searchQuery = "";
        notesSubFilter = "all";
        if (searchInput) searchInput.value = "";
        if (searchClearBtn) searchClearBtn.hidden = true;
        notesFilterPills.forEach((p) => p.classList.toggle("active", p.dataset.notesFilter === "all"));
        setActiveFilter("all");
        renderNotesAndAssignmentsGrid();
      });
    }
  }

  function renderResources() {
    if (!resourceResultsGrid) return;

    const normalizedQuery = searchQuery.trim().toLowerCase();
    const searchableItems = getAllCollegeResources();
    const filtered = searchableItems.filter((item) => {
      const matchesCategory = activeFilter === "all" || item.category === activeFilter;
      if (!matchesCategory) return false;

      if (!normalizedQuery) return true;

      const haystack = `${item.title} ${item.subject} ${item.subjectCode || ""} ${item.semester} ${item.department || ""} ${item.categoryLabel} ${item.author || ""} ${item.collegeName || ""}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });

    if (filtered.length === 0) {
      resourceResultsGrid.innerHTML = ui.renderEmptySearchState(searchQuery, getActiveCollege().name);
      bindEmptyResetButton();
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
  }

  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      setActiveFilter(chip.dataset.filter || "all");
    });
  });

  notesFilterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      notesSubFilter = pill.dataset.notesFilter || "all";
      notesFilterPills.forEach((p) => p.classList.toggle("active", p === pill));
      renderNotesAndAssignmentsGrid();
    });
  });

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

  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      searchQuery = event.target.value;
      if (searchClearBtn) {
        searchClearBtn.hidden = searchQuery.length === 0;
      }
      renderResources();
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
    });
  }

  if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      renderResources();
    });
  }

  if (alumniSearchInput) {
    alumniSearchInput.addEventListener("input", (event) => {
      alumniQuery = event.target.value;
      renderAlumniDirectory();
    });
  }

  if (quickJumpSearchBtn) {
    quickJumpSearchBtn.addEventListener("click", () => {
      switchChannel("all-drops");
      if (searchInput) searchInput.focus();
    });
  }

  // --------------------------------------------------------------------------
  // 6. Same-College Student Chat (Persisted per College + Room)
  // --------------------------------------------------------------------------
  const ROOM_TITLES = {
    "campus-general": "#campus-general",
    "os-prep": "#os-exam-prep",
    "dbms-lab": "#dbms-lab-help",
    "project-squad": "#hackathon-team",
  };

  function getRoomMessages(collegeId, roomKey) {
    const college = getActiveCollege();
    const byCollege = data.chatRoomsByCollege || {};
    const presetRoom = byCollege[collegeId] && byCollege[collegeId][roomKey];
    const baseMessages = presetRoom
      ? presetRoom.messages
      : [
          {
            initials: "CC",
            name: "CampusConnect",
            meta: `${college.name} Room`,
            text: `Welcome to ${ROOM_TITLES[roomKey] || `#${roomKey}`} for ${college.name}! Start chatting with your college peers below.`,
            variant: "purple",
          },
        ];

    const storedCollegeChat = (appState.chatMessages && appState.chatMessages[collegeId]) || {};
    const extraMessages = Array.isArray(storedCollegeChat[roomKey]) ? storedCollegeChat[roomKey] : [];
    return [...baseMessages, ...extraMessages];
  }

  function renderChatRoom(roomKey) {
    if (!chatMessagesContainer) return;
    const college = getActiveCollege();
    activeChatRoomKey = ROOM_TITLES[roomKey] ? roomKey : "campus-general";
    const titleLabel = ROOM_TITLES[activeChatRoomKey] || `#${activeChatRoomKey}`;

    if (chatWelcomeHeading) {
      chatWelcomeHeading.textContent = `Welcome to ${titleLabel}!`;
    }
    if (chatCollegeNameInline) {
      chatCollegeNameInline.textContent = college.name;
    }
    if (chatPreviewInput) {
      chatPreviewInput.placeholder = `Message ${titleLabel} (${college.shortName || college.name})`;
    }

    const messages = getRoomMessages(college.id, activeChatRoomKey);
    chatMessagesContainer.innerHTML = messages.map(ui.renderChatMessage).join("");
    if (dcChatScroll) {
      dcChatScroll.scrollTop = dcChatScroll.scrollHeight;
    }
  }

  if (chatPreviewForm && chatPreviewInput) {
    chatPreviewForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = chatPreviewInput.value.trim();
      if (!text) return;

      pushChatMessage(text);
      chatPreviewInput.value = "";
    });
  }

  function pushChatMessage(text) {
    const college = getActiveCollege();
    const profile = appState.studentProfile;
    const meta =
      profile && profile.department
        ? `${profile.department} • ${college.shortName || college.name} • Just now`
        : `${college.shortName || college.name} • Just now`;

    const newMsg = {
      initials: getStudentInitials(),
      name: getStudentDisplayName(),
      meta,
      text,
      variant: "self",
    };

    persistState((prev) => {
      const chatMessages = { ...(prev.chatMessages || {}) };
      const collegeRooms = { ...(chatMessages[college.id] || {}) };
      const currentRoomMsgs = Array.isArray(collegeRooms[activeChatRoomKey])
        ? [...collegeRooms[activeChatRoomKey]]
        : [];
      currentRoomMsgs.push(newMsg);
      collegeRooms[activeChatRoomKey] = currentRoomMsgs;
      chatMessages[college.id] = collegeRooms;
      return { ...prev, chatMessages };
    });

    renderChatRoom(activeChatRoomKey);
  }

  document.querySelectorAll("[data-quick-reply]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const reply = btn.dataset.quickReply;
      if (reply) pushChatMessage(reply);
    });
  });

  // --------------------------------------------------------------------------
  // 7. Mobile Drawer & Right Members Sidebar Toggles
  // --------------------------------------------------------------------------
  function setMobileDrawerOpen(isOpen) {
    if (!dcNavCluster || !dcDrawerBackdrop) return;
    dcNavCluster.classList.toggle("is-open", isOpen);
    dcDrawerBackdrop.hidden = !isOpen;
    if (mobileMenuBtn) {
      mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    }
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", () => {
      const isOpen = dcNavCluster && dcNavCluster.classList.contains("is-open");
      setMobileDrawerOpen(!isOpen);
    });
  }

  if (dcDrawerBackdrop) {
    dcDrawerBackdrop.addEventListener("click", () => setMobileDrawerOpen(false));
  }

  if (toggleMembersBtn && dcMembersPane) {
    toggleMembersBtn.addEventListener("click", () => {
      const isSmallScreen = window.matchMedia("(max-width: 1080px)").matches;
      if (isSmallScreen) {
        const opened = dcMembersPane.classList.toggle("is-mobile-open");
        toggleMembersBtn.classList.toggle("is-active", opened);
        toggleMembersBtn.setAttribute("aria-pressed", String(opened));
      } else {
        const nextHidden = !dcMembersPane.hidden;
        dcMembersPane.hidden = nextHidden;
        toggleMembersBtn.classList.toggle("is-active", !nextHidden);
        toggleMembersBtn.setAttribute("aria-pressed", String(!nextHidden));
      }
    });
  }

  // Initial App Render
  renderAllCollegeViews();
  switchChannel("chat:campus-general");

  // --------------------------------------------------------------------------
  // 8. Modal Controller
  // --------------------------------------------------------------------------
  let lastFocusedElement = null;

  function revokePreviewUrl() {
    if (activePreviewObjectUrl) {
      URL.revokeObjectURL(activePreviewObjectUrl);
      activePreviewObjectUrl = null;
    }
  }

  function openModal(htmlContent, options = {}) {
    if (!modalBackdrop || !modalBody) return;
    revokePreviewUrl();
    lastFocusedElement = document.activeElement;
    if (modalDialog) {
      modalDialog.classList.toggle("modal-dialog-wide", Boolean(options.wide));
    }
    modalBody.innerHTML = htmlContent;
    modalBackdrop.hidden = false;
    bindModalInteractions();

    const firstInput = modalBody.querySelector("input:not([type='hidden']):not([type='file']), button, textarea");
    if (firstInput) firstInput.focus();
  }

  function openResourceModal(resource) {
    if (!resource) return;
    revokePreviewUrl();
    let previewUrl = null;
    if (resource.isUserUpload && resource.fileBlob instanceof Blob) {
      previewUrl = URL.createObjectURL(resource.fileBlob);
    }
    const useWide = Boolean(
      (previewUrl && (resource.fileType === "application/pdf" || (resource.fileType || "").startsWith("image/"))) ||
        resource.category === "discussions"
    );
    openModal(
      ui.renderResourceModal(resource, previewUrl, {
        replies: resource.category === "discussions" ? getThreadReplies(resource) : [],
      }),
      { wide: useWide }
    );
    activePreviewObjectUrl = previewUrl;
  }

  function closeModal() {
    if (!modalBackdrop) return;
    revokePreviewUrl();
    modalBackdrop.hidden = true;
    if (modalDialog) {
      modalDialog.classList.remove("modal-dialog-wide");
    }
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function switchCollegeAndRefresh(collegeId, customCollegeObj = null, studentName = "") {
    isHomeMode = false;
    persistState((prev) => {
      const customColleges = Array.isArray(prev.customColleges) ? [...prev.customColleges] : [];
      if (customCollegeObj && !getAllColleges().some((c) => c.id === customCollegeObj.id)) {
        customColleges.push(customCollegeObj);
      }
      const nextProfile = studentName
        ? {
            ...(prev.studentProfile || {}),
            fullName: studentName,
            collegeId,
            collegeName: (customCollegeObj && customCollegeObj.name) || getActiveCollege().name,
          }
        : prev.studentProfile;

      return {
        ...prev,
        activeCollegeId: collegeId,
        customColleges,
        studentProfile: nextProfile,
      };
    });

    renderAllCollegeViews();
    closeModal();
    showToast(`Switched to ${getActiveCollege().name}`);
  }

  function bindModalInteractions() {
    modalBody.querySelectorAll("[data-select-college]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.dataset.selectCollege;
        if (targetId) {
          switchCollegeAndRefresh(targetId);
        }
      });
    });

    const customCollegeForm = document.getElementById("customCollegeForm");
    if (customCollegeForm) {
      customCollegeForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const colName = document.getElementById("customCollegeName").value.trim();
        const stuName = document.getElementById("customStudentName").value.trim();
        if (colName.length < 2) return;

        const collegeId = storage
          ? storage.slugifyCollege(colName)
          : colName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const collegeObj = {
          id: collegeId,
          name: colName,
          shortName: colName,
          domain: `${collegeId.replace(/-/g, "")}.edu`,
          city: "Campus Hub",
        };
        switchCollegeAndRefresh(collegeId, collegeObj, stuName);
      });
    }

    const threadReplyForm = document.getElementById("threadReplyForm");
    if (threadReplyForm) {
      threadReplyForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const threadId = threadReplyForm.dataset.threadId;
        const replyInput = document.getElementById("threadReplyInput");
        const text = replyInput ? replyInput.value.trim() : "";
        if (!threadId || !text) return;

        const college = getActiveCollege();
        const newReply = {
          id: `reply-${Date.now()}`,
          author: getStudentDisplayName(),
          meta: `${college.shortName || college.name}`,
          text,
          createdAt: "Just now",
        };

        persistState((prev) => {
          const threadReplies = { ...(prev.threadReplies || {}) };
          const list = Array.isArray(threadReplies[threadId]) ? [...threadReplies[threadId]] : [];
          list.push(newReply);
          threadReplies[threadId] = list;
          return { ...prev, threadReplies };
        });

        const thread = findResourceById(threadId);
        const listEl = document.getElementById("threadRepliesList");
        if (thread && listEl) {
          const allReplies = getThreadReplies(thread);
          listEl.innerHTML = ui.renderThreadRepliesHtml(allReplies);
          const heading = modalBody.querySelector(".thread-replies-heading");
          if (heading) heading.textContent = `Peer Answers (${allReplies.length})`;
        }

        if (replyInput) replyInput.value = "";
        renderDiscussionsGrid();
        showToast("Reply posted to college thread!");
      });
    }

    const alumniConnectForm = document.getElementById("alumniConnectForm");
    if (alumniConnectForm) {
      alumniConnectForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const alumniId = alumniConnectForm.dataset.alumniId;
        const noteEl = document.getElementById("alumniConnectNote");
        const note = noteEl ? noteEl.value.trim() : "";
        if (!alumniId || !note) return;

        persistState((prev) => ({
          ...prev,
          alumniConnections: {
            ...(prev.alumniConnections || {}),
            [alumniId]: {
              note,
              sentAt: Date.now(),
              senderName: getStudentDisplayName(),
            },
          },
        }));

        renderAlumniDirectory();
        updateSidebarAndLabels();
        closeModal();
        showToast("Connection request sent! You can also message them on LinkedIn.");
      });
    }

    const addAlumniForm = document.getElementById("addAlumniForm");
    if (addAlumniForm) {
      addAlumniForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const college = getActiveCollege();
        const name = document.getElementById("alumName").value.trim();
        const batch = document.getElementById("alumBatch").value.trim();
        const branch = document.getElementById("alumBranch").value.trim();
        const company = document.getElementById("alumCompany").value.trim();
        const role = document.getElementById("alumRole").value.trim();
        const location = document.getElementById("alumLocation").value.trim() || "India";
        const linkedinUrl = document.getElementById("alumLinkedin").value.trim();
        const topicsRaw = document.getElementById("alumTopics").value.trim();
        const bio =
          document.getElementById("alumBio").value.trim() ||
          `Alumni of ${college.name}. Connect on LinkedIn for career advice and referrals.`;

        if (!name || !batch || !branch || !company || !role || !linkedinUrl) return;

        const parts = name.split(/\s+/);
        const initials =
          parts.length >= 2
            ? (parts[0][0] + parts[1][0]).toUpperCase()
            : name.slice(0, 2).toUpperCase();
        const topics = topicsRaw
          ? topicsRaw.split(",").map((t) => t.trim()).filter(Boolean)
          : ["Career Guidance", "Referrals"];

        const newAlumni = {
          id: `alum-user-${Date.now()}`,
          collegeId: college.id,
          collegeName: college.name,
          name,
          initials,
          batch,
          branch,
          role,
          company,
          location,
          avatarTone: "purple",
          topics,
          bio,
          linkedinUrl,
        };

        persistState((prev) => ({
          ...prev,
          customAlumni: [newAlumni, ...(prev.customAlumni || [])],
        }));

        renderAlumniDirectory();
        renderRightMembersPane();
        updateSidebarAndLabels();
        closeModal();
        showToast(`${name} added to ${college.name} Alumni Network!`);
      });
    }

    const contactForm = document.getElementById("contactPreviewForm");
    if (contactForm) {
      contactForm.addEventListener("submit", (event) => {
        event.preventDefault();
        closeModal();
        showToast("Message sent! Thanks for reaching out.");
      });
    }

    const askDoubtForm = document.getElementById("askDoubtForm");
    if (askDoubtForm) {
      askDoubtForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const subjectVal = document.getElementById("doubtSubject").value.trim();
        const titleVal = document.getElementById("doubtTitle").value.trim();
        if (!subjectVal || !titleVal) return;

        const college = getActiveCollege();
        const newThread = {
          id: `disc-user-${Date.now()}`,
          collegeId: college.id,
          collegeName: college.name,
          category: "discussions",
          categoryLabel: "Discussion",
          semester: college.shortName || college.name,
          subject: subjectVal,
          status: "Open Question",
          title: titleVal,
          snippet: `Asked by ${getStudentDisplayName()} — click to add the first peer answer.`,
          author: `Asked by ${getStudentDisplayName()}`,
          tag: "College Thread",
          summary: `Question posted inside ${college.name}'s student discussion board.`,
          replies: [],
        };

        persistState((prev) => ({
          ...prev,
          customThreads: [newThread, ...(prev.customThreads || [])],
        }));

        renderDiscussionsGrid();
        renderResources();
        closeModal();
        switchChannel("discussions");
        showToast(`Question posted to #doubt-discussions!`);
      });
    }

    const deleteUploadBtn = modalBody.querySelector("[data-delete-upload]");
    if (deleteUploadBtn) {
      deleteUploadBtn.addEventListener("click", async () => {
        const uploadId = deleteUploadBtn.dataset.deleteUpload;
        if (!uploadId) return;

        if (storage && typeof storage.deleteUpload === "function") {
          await storage.deleteUpload(uploadId);
        }
        userUploads = userUploads.filter((item) => item.id !== uploadId);
        renderNotesAndAssignmentsGrid();
        renderPapersGrid();
        renderResources();
        renderSavedShelf();
        closeModal();
        showToast("Upload deleted from your college vault");
      });
    }

    const uploadForm = document.getElementById("uploadResourceForm");
    if (uploadForm) {
      const MAX_FILE_BYTES = 15 * 1024 * 1024;
      const typeInput = document.getElementById("uploadTypeInput");
      const titleInput = document.getElementById("uploadTitle");
      const subjectInput = document.getElementById("uploadSubject");
      const subjectCodeInput = document.getElementById("uploadSubjectCode");
      const deptSelect = document.getElementById("uploadDepartment");
      const semSelect = document.getElementById("uploadSemester");
      const paperFields = document.getElementById("uploadPaperFields");
      const examYearInput = document.getElementById("uploadExamYear");
      const examDurationInput = document.getElementById("uploadExamDuration");
      const tagGroup = document.getElementById("uploadTagGroup");
      const tagLabel = document.getElementById("uploadTagLabel");
      const tagInput = document.getElementById("uploadTagInput");
      const authorInput = document.getElementById("uploadAuthor");
      const summaryInput = document.getElementById("uploadSummary");
      const fileInput = document.getElementById("uploadFileInput");
      const dropzone = document.getElementById("uploadDropzone");
      const dropzoneEmpty = document.getElementById("uploadDropzoneEmpty");
      const fileSelectedBox = document.getElementById("uploadFileSelected");
      const fileNameEl = document.getElementById("uploadFileName");
      const fileSizeEl = document.getElementById("uploadFileSize");
      const fileClearBtn = document.getElementById("uploadFileClearBtn");
      const errorEl = document.getElementById("uploadFormError");
      const submitBtn = document.getElementById("uploadSubmitBtn");

      let selectedFile = null;
      const defaultName =
        (appState.studentProfile && appState.studentProfile.fullName) || lastUploadAuthor;
      if (authorInput && defaultName) {
        authorInput.value = defaultName;
      }

      function showUploadError(msg) {
        if (!errorEl) return;
        errorEl.textContent = msg;
        errorEl.hidden = false;
      }

      function clearUploadError() {
        if (!errorEl) return;
        errorEl.hidden = true;
        errorEl.textContent = "";
      }

      function applyUploadTypeUI(typeKey) {
        const meta = ui.getUploadTypeMeta(typeKey);
        if (typeInput) typeInput.value = typeKey;
        if (titleInput) titleInput.placeholder = meta.titlePlaceholder;
        if (paperFields) paperFields.hidden = !meta.isPaper;
        if (tagGroup) tagGroup.hidden = meta.isPaper;
        if (tagLabel && meta.tagLabel) tagLabel.textContent = meta.tagLabel;
        if (tagInput && meta.tagPlaceholder) tagInput.placeholder = meta.tagPlaceholder;
        if (examDurationInput && meta.defaultDuration) {
          examDurationInput.placeholder = meta.defaultDuration;
        }

        uploadForm.querySelectorAll("[data-upload-choice]").forEach((btn) => {
          const isMatch = btn.dataset.uploadChoice === typeKey;
          btn.classList.toggle("is-active", isMatch);
          btn.setAttribute("aria-checked", String(isMatch));
        });
      }

      function setSelectedFile(file) {
        clearUploadError();
        if (!file) {
          selectedFile = null;
          if (fileInput) fileInput.value = "";
          if (dropzoneEmpty) dropzoneEmpty.hidden = false;
          if (fileSelectedBox) fileSelectedBox.hidden = true;
          return;
        }

        if (file.size > MAX_FILE_BYTES) {
          selectedFile = null;
          if (fileInput) fileInput.value = "";
          showUploadError("File exceeds the 15 MB limit. Please choose a smaller file.");
          return;
        }

        selectedFile = file;
        if (fileNameEl) fileNameEl.textContent = file.name;
        if (fileSizeEl) {
          fileSizeEl.textContent = storage
            ? storage.formatFileSize(file.size)
            : `${Math.max(1, Math.round(file.size / 1024))} KB`;
        }
        if (dropzoneEmpty) dropzoneEmpty.hidden = true;
        if (fileSelectedBox) fileSelectedBox.hidden = false;
      }

      uploadForm.querySelectorAll("[data-upload-choice]").forEach((btn) => {
        btn.addEventListener("click", () => {
          applyUploadTypeUI(btn.dataset.uploadChoice || "notes");
        });
      });

      if (fileInput) {
        fileInput.addEventListener("change", () => {
          const file = fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
          setSelectedFile(file);
        });
      }

      if (fileClearBtn) {
        fileClearBtn.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          setSelectedFile(null);
        });
      }

      if (dropzone) {
        dropzone.addEventListener("dragover", (event) => {
          event.preventDefault();
          dropzone.classList.add("is-dragover");
        });
        dropzone.addEventListener("dragleave", () => {
          dropzone.classList.remove("is-dragover");
        });
        dropzone.addEventListener("drop", (event) => {
          event.preventDefault();
          dropzone.classList.remove("is-dragover");
          const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
          if (file) setSelectedFile(file);
        });
      }

      uploadForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        clearUploadError();

        const college = getActiveCollege();
        const uploadType = typeInput ? typeInput.value : "notes";
        const meta = ui.getUploadTypeMeta(uploadType);
        const title = titleInput ? titleInput.value.trim() : "";
        const subject = subjectInput ? subjectInput.value.trim() : "";
        const subjectCode = subjectCodeInput ? subjectCodeInput.value.trim().toUpperCase() : "";
        const department = deptSelect ? deptSelect.value : "B.Tech CSE";
        const semester = semSelect ? semSelect.value : "Semester 3";
        const examYear = examYearInput ? examYearInput.value.trim() || "2026" : "2026";
        const examDuration = examDurationInput ? examDurationInput.value.trim() : "";
        const unitOrTag = tagInput ? tagInput.value.trim() : "";
        const author = authorInput ? authorInput.value.trim() || "Campus Student" : "Campus Student";
        const summary = summaryInput ? summaryInput.value.trim() : "";

        if (title.length < 3) {
          showUploadError("Please enter a clear title (at least 3 characters).");
          if (titleInput) titleInput.focus();
          return;
        }

        if (subject.length < 2) {
          showUploadError("Please enter the subject name.");
          if (subjectInput) subjectInput.focus();
          return;
        }

        if (!selectedFile) {
          showUploadError("Please attach a file (PDF, DOC, PPT, or image) to upload.");
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Uploading...";
        }

        lastUploadAuthor = author === "Campus Student" ? "" : author;

        const extMatch = selectedFile.name.split(".").pop();
        const fileExt = extMatch && extMatch !== selectedFile.name ? extMatch.toUpperCase() : "FILE";
        const fileSizeLabel = storage
          ? storage.formatFileSize(selectedFile.size)
          : `${Math.max(1, Math.round(selectedFile.size / 1024))} KB`;
        const shortSem = semester.replace("Semester ", "Sem ");
        const shortDept = department.replace("B.Tech ", "");
        const defaultDesc = `${meta.label} for ${subject}${subjectCode ? ` (${subjectCode})` : ""} • ${selectedFile.name} (${fileSizeLabel})`;
        const finalSummary = summary || defaultDesc;

        const record = {
          id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          isUserUpload: true,
          collegeId: college.id,
          collegeName: college.name,
          uploadType,
          category: meta.category,
          categoryLabel: meta.categoryLabel,
          pdfLabel: `${meta.badgeText} • ${fileExt}`,
          title,
          subject,
          subjectCode: subjectCode || "CAMPUS",
          department,
          semester: meta.isPaper ? semester : `${shortSem} • ${shortDept}`,
          examType: meta.examType || meta.label,
          year: examYear,
          duration: examDuration || meta.defaultDuration || fileSizeLabel,
          author,
          tag: meta.isPaper ? `${meta.examType} • ${examYear}` : unitOrTag || `${fileExt} • ${fileSizeLabel}`,
          description: finalSummary,
          summary: finalSummary,
          fileName: selectedFile.name,
          fileSize: selectedFile.size,
          fileSizeLabel,
          fileType: selectedFile.type || "",
          fileBlob: selectedFile,
          createdAt: Date.now(),
        };

        try {
          if (storage && typeof storage.saveUpload === "function") {
            await storage.saveUpload(record);
          }
          userUploads.unshift(record);
          renderNotesAndAssignmentsGrid();
          renderPapersGrid();
          renderResources();
          closeModal();
          switchChannel(meta.isPaper ? "pyq-archive" : "notes-vault");
          showToast(`${meta.label} "${title}" published to ${college.name}!`);
        } catch (err) {
          showUploadError("Could not save the upload locally. Please try a smaller file.");
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = `Publish to ${college.name}`;
          }
        }
      });
    }

    const doneBtn = document.getElementById("modalDoneBtn");
    if (doneBtn) {
      doneBtn.addEventListener("click", closeModal);
    }
  }

  // --------------------------------------------------------------------------
  // 9. Global Delegated Clicks & Keyboard Shortcuts
  // --------------------------------------------------------------------------
  document.addEventListener("click", (event) => {
    // Home (@me) button in guild rail
    if (event.target.closest("[data-guild-home]")) {
      isHomeMode = true;
      renderGuildRail();
      switchChannel("alumni");
      return;
    }

    // College guild button in rail
    const guildBtn = event.target.closest("[data-guild-college]");
    if (guildBtn) {
      const targetCollegeId = guildBtn.dataset.guildCollege;
      if (targetCollegeId) {
        isHomeMode = false;
        if (targetCollegeId !== getActiveCollege().id) {
          persistState({ activeCollegeId: targetCollegeId });
          renderAllCollegeViews();
          showToast(`Switched to ${getActiveCollege().name}`);
        } else {
          renderGuildRail();
          updateSidebarAndLabels();
        }
      }
      return;
    }

    // Channel switch buttons (sidebar or welcome chips)
    const channelBtn = event.target.closest("[data-channel], [data-channel-jump]");
    if (channelBtn) {
      const targetChannel = channelBtn.dataset.channel || channelBtn.dataset.channelJump;
      if (targetChannel) {
        switchChannel(targetChannel);
      }
      return;
    }

    const saveBtn = event.target.closest("[data-save-note]");
    if (saveBtn) {
      event.stopPropagation();
      const noteId = saveBtn.dataset.saveNote;
      const isSaved = saveBtn.classList.toggle("is-saved");
      saveBtn.setAttribute("aria-pressed", String(isSaved));
      saveBtn.textContent = isSaved ? "Saved ✓" : "Save";

      if (noteId) {
        persistState((prev) => {
          const set = new Set(prev.savedResourceIds || []);
          if (isSaved) set.add(noteId);
          else set.delete(noteId);
          return { ...prev, savedResourceIds: Array.from(set) };
        });
      }

      renderSavedShelf();
      updateSidebarAndLabels();
      showToast(isSaved ? "Saved to #saved-study-shelf" : "Removed from saved shelf");
      return;
    }

    const helpfulBtn = event.target.closest("[data-helpful-id]");
    if (helpfulBtn) {
      event.stopPropagation();
      const threadId = helpfulBtn.dataset.helpfulId;
      const isActive = helpfulBtn.classList.toggle("is-active");
      helpfulBtn.setAttribute("aria-pressed", String(isActive));
      helpfulBtn.textContent = isActive ? "Helpful ✓" : "Helpful?";

      if (threadId) {
        persistState((prev) => {
          const set = new Set(prev.helpfulThreadIds || []);
          if (isActive) set.add(threadId);
          else set.delete(threadId);
          return { ...prev, helpfulThreadIds: Array.from(set) };
        });
      }
      return;
    }

    const alumniConnectBtn = event.target.closest("[data-alumni-connect]");
    if (alumniConnectBtn) {
      event.stopPropagation();
      const alumni = findAlumniById(alumniConnectBtn.dataset.alumniConnect);
      if (alumni) {
        const connections = appState.alumniConnections || {};
        openModal(
          ui.renderAlumniConnectModal(
            alumni,
            connections[alumni.id],
            appState.studentProfile && appState.studentProfile.fullName
          )
        );
      }
      return;
    }

    const modalTrigger = event.target.closest("[data-modal-open]");
    if (modalTrigger) {
      setMobileDrawerOpen(false);
      const modalType = modalTrigger.dataset.modalOpen;
      const college = getActiveCollege();
      if (modalType === "college-switcher") {
        openModal(
          ui.renderCollegeSwitcherModal(getAllColleges(), college.id, appState.studentProfile),
          { wide: true }
        );
      } else if (modalType === "upload") {
        const uploadType = modalTrigger.dataset.uploadType || "notes";
        openModal(ui.renderUploadModal(uploadType, college.name), { wide: true });
      } else if (modalType === "ask-doubt") {
        openModal(ui.renderAskDoubtModal(college.name));
      } else if (modalType === "add-alumni") {
        openModal(ui.renderAddAlumniModal(college.name), { wide: true });
      } else if (modalType === "about" || modalType === "contact" || modalType === "privacy") {
        openModal(ui.renderInfoModal(modalType));
      }
      return;
    }

    const resourceCard = event.target.closest("[data-resource-id]");
    if (resourceCard) {
      const resource = findResourceById(resourceCard.dataset.resourceId);
      if (resource) {
        openResourceModal(resource);
      }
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
      const resource = findResourceById(card.dataset.resourceId);
      if (resource) {
        openResourceModal(resource);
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
});
