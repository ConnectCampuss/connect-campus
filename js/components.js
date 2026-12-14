/* ==========================================================================
   CampusConnect Reusable UI Component Builders
   ========================================================================== */

window.CampusComponents = (function () {
  const UPLOAD_TYPE_CONFIG = {
    notes: {
      label: "Notes",
      category: "notes",
      categoryLabel: "Notes",
      badgeText: "PDF NOTE",
      titlePlaceholder: "e.g., Data Structures Unit 3 — Trees & Graphs",
      tagLabel: "Unit / Topic Tag (optional)",
      tagPlaceholder: "e.g., Unit 1–3, Handwritten",
      isPaper: false,
    },
    "study-material": {
      label: "Study Material",
      category: "study-material",
      categoryLabel: "Study Material",
      badgeText: "STUDY MATERIAL",
      titlePlaceholder: "e.g., DBMS SQL Lab & Viva Formula Handbook",
      tagLabel: "Material Type / Module (optional)",
      tagPlaceholder: "e.g., Lab Manual, Formula Sheet, Guide",
      isPaper: false,
    },
    assignment: {
      label: "Assignment",
      category: "assignments",
      categoryLabel: "Assignment",
      badgeText: "ASSIGNMENT",
      titlePlaceholder: "e.g., DBMS Lab Assignment 4 — SQL Joins & Triggers",
      tagLabel: "Assignment No. / Lab Info (optional)",
      tagPlaceholder: "e.g., Assignment 4, Lab Sheet",
      isPaper: false,
    },
    "mst-paper": {
      label: "MST Paper",
      category: "papers",
      categoryLabel: "MST Paper",
      badgeText: "MST PAPER",
      examType: "MST Paper",
      titlePlaceholder: "e.g., Operating Systems MST-1 Question Paper",
      defaultDuration: "1.5 Hrs • 30 Marks",
      isPaper: true,
    },
    "end-sem-paper": {
      label: "End-Sem Paper",
      category: "papers",
      categoryLabel: "End-Sem Paper",
      badgeText: "END-SEM PAPER",
      examType: "End-Sem Paper",
      titlePlaceholder: "e.g., Computer Networks End-Sem Exam Paper",
      defaultDuration: "3 Hrs • 100 Marks",
      isPaper: true,
    },
  };

  function getUploadTypeMeta(uploadType) {
    return UPLOAD_TYPE_CONFIG[uploadType] || UPLOAD_TYPE_CONFIG.notes;
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeExternalUrl(url) {
    const raw = String(url || "").trim();
    if (/^https?:\/\//i.test(raw)) return raw;
    if (/^linkedin\.com\//i.test(raw) || /^www\.linkedin\.com\//i.test(raw)) {
      return `https://${raw}`;
    }
    return "https://www.linkedin.com";
  }

  function getTagClass(category) {
    if (category === "notes") return "tag-notes";
    if (category === "study-material") return "tag-study";
    if (category === "assignments") return "tag-assignments";
    if (category === "papers") return "tag-papers";
    return "tag-discussions";
  }

  function renderStepCard(step) {
    return `
      <article class="step-card reveal">
        <div class="step-header">
          <span class="step-number" aria-hidden="true">${escapeHtml(step.number)}</span>
          <span class="step-badge">${escapeHtml(step.badge)}</span>
        </div>
        <h3 class="step-title">${escapeHtml(step.title)}</h3>
        <p class="step-desc">${escapeHtml(step.description)}</p>
      </article>
    `;
  }

  function renderResourceCard(resource) {
    const tagClass = getTagClass(resource.category);

    return `
      <article
        class="resource-card"
        tabindex="0"
        role="button"
        aria-label="Preview ${escapeHtml(resource.title)}"
        data-resource-id="${escapeHtml(resource.id)}"
      >
        <div>
          <div class="resource-card-top">
            <span class="resource-tag ${tagClass}">${escapeHtml(resource.categoryLabel)}</span>
            <span class="resource-sem">${escapeHtml(resource.semester)}</span>
          </div>
          <h3 class="resource-title">${escapeHtml(resource.title)}</h3>
          <p class="resource-subject">${escapeHtml(resource.subject)}</p>
        </div>
        <div class="resource-card-footer">
          <span>${escapeHtml(resource.author)} • ${escapeHtml(resource.tag)}</span>
          <span class="resource-action">
            Open
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14"/>
              <path d="m12 5 7 7-7 7"/>
            </svg>
          </span>
        </div>
      </article>
    `;
  }

  function renderLatestNoteCard(note, isSaved = false) {
    const isAssignment = note.uploadType === "assignment" || note.category === "assignments";
    const isStudyMaterial =
      note.uploadType === "study-material" || note.category === "study-material";
    const badgeClass = isAssignment
      ? "pdf-badge badge-assignment"
      : isStudyMaterial
      ? "pdf-badge badge-study"
      : "pdf-badge";
    const actionText = note.isUserUpload ? "Open File" : "Preview PDF";

    return `
      <article class="note-card reveal" data-resource-id="${escapeHtml(note.id)}">
        <div>
          <div class="note-card-head">
            <span class="${badgeClass}">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              ${escapeHtml(note.pdfLabel)}
            </span>
            <span class="note-sem-tag">${escapeHtml(note.semester)}</span>
          </div>
          <span class="note-subject-chip">${escapeHtml(note.subject)}</span>
          ${note.isUserUpload ? `<span class="uploaded-chip">Your Upload</span>` : ""}
          <h3 class="note-card-title">${escapeHtml(note.title)}</h3>
          <p class="note-card-desc">${escapeHtml(note.description)}</p>
        </div>
        <div class="note-card-footer">
          <span class="note-author">By ${escapeHtml(note.author)}</span>
          <div class="note-card-actions">
            <button
              type="button"
              class="save-note-btn ${isSaved ? "is-saved" : ""}"
              data-save-note="${escapeHtml(note.id)}"
              aria-pressed="${String(Boolean(isSaved))}"
            >
              ${isSaved ? "Saved ✓" : "Save"}
            </button>
            <button type="button" class="card-action-btn" data-resource-id="${escapeHtml(note.id)}">
              ${actionText}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderRecentPaperCard(paper) {
    return `
      <article class="paper-card reveal" data-resource-id="${escapeHtml(paper.id)}">
        <div>
          <div class="paper-card-head">
            <span class="sem-pill">${escapeHtml(paper.semester)}</span>
            <span class="paper-year">${escapeHtml(paper.examType)} • ${escapeHtml(paper.year)}</span>
          </div>
          <h3 class="paper-card-title">${escapeHtml(paper.subject)}</h3>
          <p class="paper-card-meta">${escapeHtml(paper.title)}</p>
          <div class="paper-tags-row">
            <span class="paper-detail-pill">Code: ${escapeHtml(paper.subjectCode)}</span>
            <span class="paper-detail-pill">${escapeHtml(paper.duration)}</span>
          </div>
        </div>
        <div class="paper-card-footer">
          <span class="paper-dept">${escapeHtml(paper.department)}</span>
          <button type="button" class="card-action-btn" data-resource-id="${escapeHtml(paper.id)}">
            View Paper
          </button>
        </div>
      </article>
    `;
  }

  function renderDiscussionCard(thread, options = {}) {
    const replyCount = Number.isFinite(options.replyCount)
      ? options.replyCount
      : Array.isArray(thread.replies)
      ? thread.replies.length
      : 0;
    const isHelpful = Boolean(options.isHelpful);

    return `
      <article
        class="discussion-card reveal"
        tabindex="0"
        role="button"
        aria-label="Open discussion: ${escapeHtml(thread.title)}"
        data-resource-id="${escapeHtml(thread.id)}"
      >
        <div class="discussion-top">
          <span class="discussion-subject-pill">${escapeHtml(thread.subject)}</span>
          <span class="discussion-status">${escapeHtml(thread.status)} • ${replyCount} ${replyCount === 1 ? "Reply" : "Replies"}</span>
        </div>
        <h3 class="discussion-title">${escapeHtml(thread.title)}</h3>
        <p class="discussion-snippet">${escapeHtml(thread.snippet)}</p>
        <div class="discussion-footer">
          <span>${escapeHtml(thread.author)} • ${escapeHtml(thread.semester)}</span>
          <div class="discussion-actions">
            <button
              type="button"
              class="helpful-pill ${isHelpful ? "is-active" : ""}"
              data-helpful-id="${escapeHtml(thread.id)}"
              aria-pressed="${String(isHelpful)}"
            >
              ${isHelpful ? "Helpful ✓" : "Helpful?"}
            </button>
            <span class="resource-action">Reply &amp; Read &rarr;</span>
          </div>
        </div>
      </article>
    `;
  }

  function renderChatMessage(msg) {
    const isSelf = msg.variant === "self";
    const avatarTone = isSelf ? "is-self" : msg.variant === "cobalt" ? "is-cobalt" : "";

    return `
      <div class="dc-msg-row ${isSelf ? "is-self" : ""}">
        <div class="dc-msg-avatar ${avatarTone}" aria-hidden="true">${escapeHtml(msg.initials)}</div>
        <div class="dc-msg-body">
          <div class="dc-msg-header">
            <strong class="dc-msg-author">${escapeHtml(msg.name)}</strong>
            <span class="dc-msg-meta">${escapeHtml(msg.meta)}</span>
          </div>
          <p class="dc-msg-text">${escapeHtml(msg.text)}</p>
        </div>
      </div>
    `;
  }

  function getCollegeInitials(name) {
    const words = String(name || "CC").trim().split(/\s+/).filter(Boolean);
    if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    return String(name || "CC").slice(0, 2).toUpperCase();
  }

  function renderGuildButton(college, isActive) {
    const abbr = getCollegeInitials(college.shortName || college.name);
    return `
      <button
        type="button"
        class="dc-guild-btn ${isActive ? "is-active" : ""}"
        data-guild-college="${escapeHtml(college.id)}"
        title="${escapeHtml(college.name)}"
        aria-label="Switch to ${escapeHtml(college.name)}"
        role="listitem"
      >
        <span class="dc-guild-pill" aria-hidden="true"></span>
        <span>${escapeHtml(abbr)}</span>
      </button>
    `;
  }

  function renderPeerMemberRow(peer) {
    return `
      <button type="button" class="dc-member-row" data-channel-jump="chat:campus-general" title="Chat with ${escapeHtml(peer.name)}">
        <span class="dc-member-av" aria-hidden="true">
          ${escapeHtml(peer.initials)}
          <span class="dc-member-dot"></span>
        </span>
        <span class="dc-member-info">
          <strong>${escapeHtml(peer.name)}</strong>
          <span>${escapeHtml(peer.meta)}</span>
        </span>
      </button>
    `;
  }

  function renderAlumniMemberRow(alumni) {
    return `
      <button
        type="button"
        class="dc-member-row"
        data-alumni-connect="${escapeHtml(alumni.id)}"
        title="View ${escapeHtml(alumni.name)} (${escapeHtml(alumni.company)})"
      >
        <span class="dc-member-av is-linkedin" aria-hidden="true">
          ${escapeHtml(alumni.initials)}
          <span class="dc-member-dot"></span>
        </span>
        <span class="dc-member-info">
          <strong>${escapeHtml(alumni.name)}</strong>
          <span>${escapeHtml(alumni.role)} @ ${escapeHtml(alumni.company)}</span>
        </span>
      </button>
    `;
  }

  function renderMeDmAlumniRow(alumni, isConnected) {
    return `
      <button type="button" class="dc-channel-item" data-alumni-connect="${escapeHtml(alumni.id)}">
        <span class="dc-ch-icon">@</span>
        <span class="dc-ch-label">${escapeHtml(alumni.name)} • ${escapeHtml(alumni.company)}</span>
        ${isConnected ? `<span class="dc-ch-badge dc-badge-blurple">✓</span>` : ""}
      </button>
    `;
  }

  function renderEmptySearchState(query, collegeName) {
    const safeQuery = escapeHtml(query);
    const safeCollege = escapeHtml(collegeName || "your college");
    return `
      <div class="empty-search-state">
        <h3>No matching drops in ${safeCollege}</h3>
        <p>${
          safeQuery
            ? `Nothing matched "${safeQuery}". Try another keyword, reset filters, or upload the first resource for ${safeCollege}.`
            : `No items in this category yet for ${safeCollege}. Be the first student to upload notes, study material, or a PYQ!`
        }</p>
        <div class="empty-search-actions">
          <button type="button" class="btn btn-lime" id="resetSearchBtn">Show All Drops</button>
          <button type="button" class="btn btn-electric" data-modal-open="upload" data-upload-type="notes">+ Upload Resource</button>
        </div>
      </div>
    `;
  }

  function renderAlumniCard(alumni, connectionInfo) {
    const safeUrl = sanitizeExternalUrl(alumni.linkedinUrl);
    const isConnected = Boolean(connectionInfo);
    const avatarToneClass =
      alumni.avatarTone === "cobalt"
        ? "av-cobalt"
        : alumni.avatarTone === "lime"
        ? "av-lime"
        : "av-purple";

    return `
      <article class="alumni-card reveal" data-alumni-id="${escapeHtml(alumni.id)}">
        <div class="alumni-card-top">
          <div class="alumni-identity">
            <span class="alumni-avatar ${avatarToneClass}" aria-hidden="true">${escapeHtml(alumni.initials)}</span>
            <div>
              <h3 class="alumni-name">${escapeHtml(alumni.name)}</h3>
              <p class="alumni-batch">${escapeHtml(alumni.batch)} • ${escapeHtml(alumni.branch)}</p>
            </div>
          </div>
          <span class="alumni-company-pill">${escapeHtml(alumni.company)}</span>
        </div>

        <p class="alumni-role">${escapeHtml(alumni.role)} • ${escapeHtml(alumni.location || "India")}</p>
        <p class="alumni-bio">${escapeHtml(alumni.bio)}</p>

        <div class="alumni-topics" aria-label="Mentorship topics">
          ${(alumni.topics || [])
            .slice(0, 3)
            .map((topic) => `<span class="alumni-topic-chip">${escapeHtml(topic)}</span>`)
            .join("")}
        </div>

        <div class="alumni-card-actions">
          <a
            href="${escapeHtml(safeUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-cobalt alumni-linkedin-btn"
            aria-label="Open ${escapeHtml(alumni.name)}'s LinkedIn profile"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
            LinkedIn
          </a>
          <button
            type="button"
            class="btn ${isConnected ? "btn-lime" : "btn-outline"} alumni-connect-btn"
            data-alumni-connect="${escapeHtml(alumni.id)}"
          >
            ${isConnected ? "Request Sent ✓" : "Connect"}
          </button>
        </div>
      </article>
    `;
  }

  function renderAlumniConnectModal(alumni, existingConnection, activeStudentName) {
    const safeUrl = sanitizeExternalUrl(alumni.linkedinUrl);
    return `
      <h2 class="modal-title" id="modalTitle">Connect with ${escapeHtml(alumni.name)}</h2>
      <p class="modal-subtitle">
        ${escapeHtml(alumni.role)} at <strong>${escapeHtml(alumni.company)}</strong> • ${escapeHtml(alumni.collegeName)} (${escapeHtml(alumni.batch)})
      </p>

      <div class="resource-detail-box">
        <p><strong>Branch:</strong> ${escapeHtml(alumni.branch)} • <strong>Location:</strong> ${escapeHtml(alumni.location || "India")}</p>
        <p style="margin-top: 0.5rem;"><strong>Can help with:</strong> ${(alumni.topics || []).map(escapeHtml).join(", ")}</p>
        <p style="margin-top: 0.5rem;">${escapeHtml(alumni.bio)}</p>
      </div>

      <div class="modal-action-row" style="margin-bottom: 1.1rem;">
        <a
          href="${escapeHtml(safeUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-cobalt"
        >
          Open LinkedIn Profile &rarr;
        </a>
      </div>

      ${
        existingConnection
          ? `
        <div class="alumni-connected-banner">
          <strong>Connection Request Sent ✓</strong>
          <p>Your note ("${escapeHtml(existingConnection.note)}") was saved for ${escapeHtml(alumni.name)}. You can also reach out directly on LinkedIn above.</p>
        </div>
      `
          : `
        <form id="alumniConnectForm" data-alumni-id="${escapeHtml(alumni.id)}">
          <div class="form-group">
            <label class="form-label" for="alumniConnectNote">Quick Intro Message (Optional)</label>
            <textarea
              class="form-control"
              id="alumniConnectNote"
              rows="3"
              placeholder="Hi ${escapeHtml(alumni.name.split(" ")[0])}, I'm ${escapeHtml(activeStudentName || "a current student")} at ${escapeHtml(alumni.collegeName)}..."
              required
            ></textarea>
          </div>
          <button type="submit" class="btn btn-lime btn-full">
            Send Mentorship / Connect Request
          </button>
        </form>
      `
      }
    `;
  }

  function renderAddAlumniModal(activeCollegeName) {
    return `
      <h2 class="modal-title" id="modalTitle">Add College Alumni Profile</h2>
      <p class="modal-subtitle">List a senior or graduate from <strong>${escapeHtml(activeCollegeName)}</strong> with their LinkedIn profile so current students can connect.</p>

      <form id="addAlumniForm">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="alumName">Full Name *</label>
            <input class="form-control" id="alumName" type="text" placeholder="e.g., Karthik Subramanian" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="alumBatch">Graduation Batch *</label>
            <input class="form-control" id="alumBatch" type="text" placeholder="e.g., Class of 2023" required />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="alumBranch">Branch / Degree *</label>
            <input class="form-control" id="alumBranch" type="text" placeholder="e.g., B.Tech CSE" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="alumCompany">Current Company *</label>
            <input class="form-control" id="alumCompany" type="text" placeholder="e.g., Google, Swiggy" required />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="alumRole">Current Role *</label>
            <input class="form-control" id="alumRole" type="text" placeholder="e.g., Software Engineer" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="alumLocation">Location</label>
            <input class="form-control" id="alumLocation" type="text" placeholder="e.g., Bengaluru, India" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="alumLinkedin">LinkedIn Profile URL *</label>
          <input
            class="form-control"
            id="alumLinkedin"
            type="url"
            placeholder="https://www.linkedin.com/in/username"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label" for="alumTopics">Mentorship Topics (comma-separated)</label>
          <input class="form-control" id="alumTopics" type="text" placeholder="e.g., DSA Prep, Resume Review, Referrals" />
        </div>

        <div class="form-group">
          <label class="form-label" for="alumBio">Short Bio</label>
          <textarea class="form-control" id="alumBio" rows="2" placeholder="How can current students reach out to you?"></textarea>
        </div>

        <button type="submit" class="btn btn-electric btn-full">
          Publish Alumni Profile to ${escapeHtml(activeCollegeName)}
        </button>
      </form>
    `;
  }

  function renderCollegeSwitcherModal(colleges, activeCollegeId, studentProfile) {
    return `
      <h2 class="modal-title" id="modalTitle">Select Your College Space</h2>
      <p class="modal-subtitle">
        Notes, study materials, PYQs, student chat, and alumni LinkedIn profiles all stay scoped to the college you pick.
      </p>

      <div class="college-switch-grid" role="list" aria-label="Available colleges">
        ${colleges
          .map((col) => {
            const isActive = col.id === activeCollegeId;
            return `
              <button
                type="button"
                class="college-choice-card ${isActive ? "is-active" : ""}"
                data-select-college="${escapeHtml(col.id)}"
              >
                <div class="college-choice-top">
                  <strong>${escapeHtml(col.name)}</strong>
                  ${isActive ? `<span class="sticker-active">ACTIVE</span>` : ""}
                </div>
                <span class="college-choice-meta">${escapeHtml(col.city || "Campus Hub")} • @${escapeHtml(col.domain || "college.edu")}</span>
              </button>
            `;
          })
          .join("")}
      </div>

      <div class="college-custom-divider">OR JOIN / CREATE YOUR OWN COLLEGE</div>

      <form id="customCollegeForm">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="customCollegeName">Your College Name *</label>
            <input
              class="form-control"
              id="customCollegeName"
              type="text"
              placeholder="e.g., IIT Madras, Manipal University"
              required
            />
          </div>
          <div class="form-group">
            <label class="form-label" for="customStudentName">Your Name (for chat &amp; uploads)</label>
            <input
              class="form-control"
              id="customStudentName"
              type="text"
              value="${escapeHtml((studentProfile && studentProfile.fullName) || "")}"
              placeholder="e.g., Ananya Sharma"
            />
          </div>
        </div>
        <button type="submit" class="btn btn-electric btn-full">
          Enter College Workspace
        </button>
      </form>
    `;
  }

  function renderAuthModal(activeTab) {
    const isSignup = activeTab === "signup";
    return `
      <h2 class="modal-title" id="modalTitle">${isSignup ? "Join your campus community" : "Welcome back"}</h2>
      <p class="modal-subtitle">
        ${isSignup ? "Register with your college details to access notes, past papers, and verified student rooms." : "Sign in to your student profile to explore campus drops and chat rooms."}
      </p>

      <div class="modal-tabs" role="tablist" aria-label="Authentication mode">
        <button type="button" class="modal-tab ${!isSignup ? "active" : ""}" data-switch-auth="login" role="tab" aria-selected="${!isSignup}">Login</button>
        <button type="button" class="modal-tab ${isSignup ? "active" : ""}" data-switch-auth="signup" role="tab" aria-selected="${isSignup}">Sign Up</button>
      </div>

      <form id="authPreviewForm">
        ${
          isSignup
            ? `
          <div class="form-group">
            <label class="form-label" for="authFullName">Full Name</label>
            <input class="form-control" id="authFullName" type="text" placeholder="e.g., Ananya Sharma" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="authCollege">College / University</label>
            <input class="form-control" id="authCollege" type="text" placeholder="e.g., NIT Trichy" required />
          </div>
        `
            : ""
        }
        <div class="form-group">
          <label class="form-label" for="authEmail">College Email</label>
          <input class="form-control" id="authEmail" type="email" placeholder="you@college.edu" required />
        </div>
        <div class="form-group">
          <label class="form-label" for="authPassword">Password</label>
          <input class="form-control" id="authPassword" type="password" placeholder="••••••••" required />
        </div>
        <button type="submit" class="btn btn-electric btn-full">
          ${isSignup ? "Create Student Account" : "Login to CampusConnect"}
        </button>
      </form>
    `;
  }

  function renderThreadRepliesHtml(replies) {
    if (!Array.isArray(replies) || replies.length === 0) {
      return `<p class="thread-no-replies">No peer replies yet. Be the first student from your college to answer!</p>`;
    }
    return replies
      .map(
        (reply) => `
      <div class="thread-reply-item">
        <div class="thread-reply-head">
          <strong>${escapeHtml(reply.author)}</strong>
          <span>${escapeHtml(reply.meta || "Campus Peer")} • ${escapeHtml(reply.createdAt || "Just now")}</span>
        </div>
        <p class="thread-reply-text">${escapeHtml(reply.text)}</p>
      </div>
    `
      )
      .join("");
  }

  function renderResourceModal(resource, previewUrl, options = {}) {
    const tagClass = getTagClass(resource.category);
    const isDiscussion = resource.category === "discussions";
    const replies = Array.isArray(options.replies) ? options.replies : resource.replies || [];

    const tagBadge = resource.tag || resource.duration || resource.year || "Campus Drop";
    const metaLine = resource.isUserUpload
      ? `<p style="margin-top: 0.55rem;"><strong>Uploaded by:</strong> ${escapeHtml(resource.author || "Campus Student")}${resource.collegeName ? ` (${escapeHtml(resource.collegeName)})` : ""}${resource.department ? ` • ${escapeHtml(resource.department)}` : ""}${resource.subjectCode ? ` • Code: ${escapeHtml(resource.subjectCode)}` : ""}</p>
         <p style="margin-top: 0.4rem;"><strong>File:</strong> ${escapeHtml(resource.fileName || "Attached file")}${resource.fileSizeLabel ? ` (${escapeHtml(resource.fileSizeLabel)})` : ""}</p>`
      : resource.author
      ? `<p style="margin-top: 0.55rem;"><strong>Contributor:</strong> ${escapeHtml(resource.author)} • ${escapeHtml(resource.collegeName || "Verified Campus Member")}</p>`
      : `<p style="margin-top: 0.55rem;"><strong>College &amp; Exam:</strong> ${escapeHtml(resource.collegeName || "")} • ${escapeHtml(resource.department || "")} • ${escapeHtml(resource.examType || "")} (${escapeHtml(resource.year || "")})</p>`;

    let filePreviewBlock = "";
    if (resource.isUserUpload && previewUrl) {
      const mime = resource.fileType || "";
      if (mime === "application/pdf") {
        filePreviewBlock = `
          <div class="resource-preview-frame-wrap">
            <iframe class="resource-file-frame" src="${previewUrl}" title="${escapeHtml(resource.title)}"></iframe>
          </div>
        `;
      } else if (mime.startsWith("image/")) {
        filePreviewBlock = `
          <div class="resource-preview-frame-wrap">
            <img class="resource-file-image" src="${previewUrl}" alt="${escapeHtml(resource.title)}" />
          </div>
        `;
      }
    }

    let actionBlock = "";
    if (isDiscussion) {
      actionBlock = `
        <div class="thread-replies-box">
          <h3 class="thread-replies-heading">Peer Answers (${replies.length})</h3>
          <div class="thread-replies-list" id="threadRepliesList">
            ${renderThreadRepliesHtml(replies)}
          </div>
          <form class="thread-reply-form" id="threadReplyForm" data-thread-id="${escapeHtml(resource.id)}">
            <label class="form-label" for="threadReplyInput">Add Your Reply</label>
            <div class="thread-reply-row">
              <input
                type="text"
                id="threadReplyInput"
                class="form-control"
                placeholder="Share your explanation, formula, or resource hint..."
                required
              />
              <button type="submit" class="btn btn-electric">Reply</button>
            </div>
          </form>
        </div>
      `;
    } else if (resource.isUserUpload) {
      actionBlock = `
        <div class="modal-action-row">
          ${
            previewUrl
              ? `<a href="${previewUrl}" download="${escapeHtml(resource.fileName || "resource")}" class="btn btn-lime">Download File</a>`
              : ""
          }
          <button type="button" class="btn btn-outline btn-danger-outline" data-delete-upload="${escapeHtml(resource.id)}">
            Delete Upload
          </button>
        </div>
        <p class="modal-demo-note">Saved locally in your browser for ${escapeHtml(resource.collegeName || "your college")}.</p>
      `;
    } else {
      actionBlock = `
        <div class="modal-action-row">
          <button type="button" class="btn btn-lime" id="modalDoneBtn">Got It</button>
          <a href="signup.html" class="btn btn-outline">Verify College Email</a>
        </div>
      `;
    }

    return `
      <h2 class="modal-title" id="modalTitle">${escapeHtml(resource.title)}</h2>
      <div class="resource-detail-meta">
        <span class="resource-tag ${tagClass}">${escapeHtml(resource.categoryLabel || "Resource")}</span>
        ${resource.collegeName ? `<span class="step-badge">${escapeHtml(resource.collegeName)}</span>` : ""}
        <span class="step-badge">${escapeHtml(resource.semester)}</span>
        <span class="step-badge">${escapeHtml(tagBadge)}</span>
      </div>
      <div class="resource-detail-box">
        <p><strong>Subject / Topics:</strong> ${escapeHtml(resource.subject)}</p>
        <p style="margin-top: 0.55rem;"><strong>Overview:</strong> ${escapeHtml(resource.summary)}</p>
        ${metaLine}
      </div>
      ${filePreviewBlock}
      ${actionBlock}
    `;
  }

  function renderUploadModal(defaultType, activeCollegeName) {
    const selectedType = UPLOAD_TYPE_CONFIG[defaultType] ? defaultType : "notes";
    const meta = getUploadTypeMeta(selectedType);
    const typeOptions = Object.keys(UPLOAD_TYPE_CONFIG);

    return `
      <h2 class="modal-title" id="modalTitle">Upload to ${escapeHtml(activeCollegeName || "Your College")}</h2>
      <p class="modal-subtitle">Share notes, study materials, assignments, MST papers, or end-sem papers with peers at <strong>${escapeHtml(activeCollegeName || "your college")}</strong>.</p>

      <form id="uploadResourceForm" novalidate>
        <input type="hidden" id="uploadTypeInput" value="${escapeHtml(selectedType)}" />

        <div class="form-group">
          <span class="form-label">Resource Type</span>
          <div class="upload-type-grid" role="radiogroup" aria-label="Resource type">
            ${typeOptions
              .map((typeKey) => {
                const cfg = UPLOAD_TYPE_CONFIG[typeKey];
                const isActive = typeKey === selectedType;
                return `
                  <button
                    type="button"
                    class="upload-type-btn ${isActive ? "is-active" : ""}"
                    data-upload-choice="${escapeHtml(typeKey)}"
                    role="radio"
                    aria-checked="${String(isActive)}"
                  >
                    ${escapeHtml(cfg.label)}
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="uploadTitle">Title *</label>
          <input
            class="form-control"
            id="uploadTitle"
            type="text"
            placeholder="${escapeHtml(meta.titlePlaceholder)}"
            required
          />
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="uploadSubject">Subject Name *</label>
            <input
              class="form-control"
              id="uploadSubject"
              type="text"
              placeholder="e.g., Operating Systems"
              required
            />
          </div>
          <div class="form-group">
            <label class="form-label" for="uploadSubjectCode">Subject Code</label>
            <input
              class="form-control"
              id="uploadSubjectCode"
              type="text"
              placeholder="e.g., CS402"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="uploadDepartment">Department / Branch *</label>
            <select class="form-control" id="uploadDepartment" required>
              <option value="B.Tech CSE">B.Tech CSE</option>
              <option value="B.Tech IT">B.Tech IT</option>
              <option value="B.Tech ECE">B.Tech ECE</option>
              <option value="B.Tech AI & DS">B.Tech AI &amp; DS</option>
              <option value="B.Tech ME">B.Tech ME</option>
              <option value="All Branches">All Branches / Common</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="uploadSemester">Semester *</label>
            <select class="form-control" id="uploadSemester" required>
              <option value="Semester 1">Semester 1</option>
              <option value="Semester 2">Semester 2</option>
              <option value="Semester 3" selected>Semester 3</option>
              <option value="Semester 4">Semester 4</option>
              <option value="Semester 5">Semester 5</option>
              <option value="Semester 6">Semester 6</option>
              <option value="Semester 7">Semester 7</option>
              <option value="Semester 8">Semester 8</option>
            </select>
          </div>
        </div>

        <div class="form-row" id="uploadPaperFields" ${meta.isPaper ? "" : "hidden"}>
          <div class="form-group">
            <label class="form-label" for="uploadExamYear">Exam Year</label>
            <input
              class="form-control"
              id="uploadExamYear"
              type="number"
              min="2015"
              max="2030"
              value="2026"
            />
          </div>
          <div class="form-group">
            <label class="form-label" for="uploadExamDuration">Duration / Marks</label>
            <input
              class="form-control"
              id="uploadExamDuration"
              type="text"
              placeholder="${escapeHtml(meta.defaultDuration || "1.5 Hrs • 30 Marks")}"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group" id="uploadTagGroup" ${meta.isPaper ? "hidden" : ""}>
            <label class="form-label" for="uploadTagInput" id="uploadTagLabel">${escapeHtml(meta.tagLabel || "Unit / Tag (optional)")}</label>
            <input
              class="form-control"
              id="uploadTagInput"
              type="text"
              placeholder="${escapeHtml(meta.tagPlaceholder || "e.g., Unit 1–3")}"
            />
          </div>
          <div class="form-group">
            <label class="form-label" for="uploadAuthor">Your Name</label>
            <input
              class="form-control"
              id="uploadAuthor"
              type="text"
              placeholder="e.g., Ananya Sharma"
            />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="uploadSummary">Topics Covered / Notes</label>
          <textarea
            class="form-control"
            id="uploadSummary"
            rows="2"
            placeholder="Briefly list units, modules, or key questions included..."
          ></textarea>
        </div>

        <div class="form-group">
          <label class="form-label" for="uploadFileInput">Attach File (PDF, DOC, PPT, Image — max 15 MB) *</label>
          <div class="upload-dropzone" id="uploadDropzone" tabindex="0" role="button" aria-label="Choose a file or drag and drop here">
            <input
              type="file"
              id="uploadFileInput"
              class="upload-file-native"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.png,.jpg,.jpeg"
            />
            <div class="upload-dropzone-empty" id="uploadDropzoneEmpty">
              <strong>Drop your file here or click to browse</strong>
              <span>Supports PDF, DOC/DOCX, PPT/PPTX, TXT, PNG, JPG</span>
            </div>
            <div class="upload-file-selected" id="uploadFileSelected" hidden>
              <span class="upload-file-name" id="uploadFileName"></span>
              <span class="upload-file-size" id="uploadFileSize"></span>
              <button type="button" class="upload-file-clear" id="uploadFileClearBtn" aria-label="Remove selected file">Remove</button>
            </div>
          </div>
        </div>

        <p class="upload-form-error" id="uploadFormError" role="alert" hidden></p>

        <button type="submit" class="btn btn-electric btn-full" id="uploadSubmitBtn">
          Publish to ${escapeHtml(activeCollegeName || "Campus")}
        </button>
      </form>
    `;
  }

  function renderInfoModal(type) {
    if (type === "about") {
      return `
        <h2 class="modal-title" id="modalTitle">About CampusConnect</h2>
        <p class="modal-subtitle">A modern social-learning &amp; alumni network built exclusively for students of the same college.</p>
        <div class="resource-detail-box">
          <p><strong>1. Same-College Interaction:</strong> Chat rooms and subject discussions keep peers from your campus in one organized hub.</p>
          <p style="margin-top: 0.6rem;"><strong>2. Shared Academic Vault:</strong> Upload and browse notes, study materials, and previous year question papers.</p>
          <p style="margin-top: 0.6rem;"><strong>3. Alumni LinkedIn Directory:</strong> Discover graduates from your college, view their LinkedIn profiles, and connect for mentorship.</p>
        </div>
        <button type="button" class="btn btn-lime btn-full" id="modalDoneBtn">Back to Campus</button>
      `;
    }

    if (type === "contact") {
      return `
        <h2 class="modal-title" id="modalTitle">Contact CampusConnect</h2>
        <p class="modal-subtitle">Want to bring CampusConnect to your campus or department?</p>
        <form id="contactPreviewForm">
          <div class="form-group">
            <label class="form-label" for="contactEmail">Your College Email</label>
            <input class="form-control" id="contactEmail" type="email" placeholder="student@college.edu" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="contactMessage">Message</label>
            <textarea class="form-control" id="contactMessage" rows="3" placeholder="Tell us about your campus..." required></textarea>
          </div>
          <button type="submit" class="btn btn-electric btn-full">Send Message</button>
        </form>
        <p class="modal-demo-note">hello@campusconnect.edu</p>
      `;
    }

    return `
      <h2 class="modal-title" id="modalTitle">Privacy Policy</h2>
      <p class="modal-subtitle">Built to keep every college community safe, private, and student-only.</p>
      <div class="resource-detail-box">
        <p><strong>1. Campus-Only Spaces:</strong> Notes, study materials, threads, chat rooms, and alumni directories are scoped to your selected college.</p>
        <p style="margin-top: 0.6rem;"><strong>2. Minimal Identity Data:</strong> Your institutional email or ID is used strictly for campus verification.</p>
        <p style="margin-top: 0.6rem;"><strong>3. Alumni Consent:</strong> Alumni share public LinkedIn links voluntarily to mentor current students.</p>
      </div>
      <button type="button" class="btn btn-lime btn-full" id="modalDoneBtn">Got It</button>
    `;
  }

  function renderAskDoubtModal(activeCollegeName) {
    return `
      <h2 class="modal-title" id="modalTitle">Ask a Doubt in ${escapeHtml(activeCollegeName || "Your College")}</h2>
      <p class="modal-subtitle">Post a subject question so classmates and seniors at ${escapeHtml(activeCollegeName || "your college")} can reply.</p>
      <form id="askDoubtForm">
        <div class="form-group">
          <label class="form-label" for="doubtSubject">Subject / Course *</label>
          <input class="form-control" id="doubtSubject" type="text" placeholder="e.g., Operating Systems • Sem 4" required />
        </div>
        <div class="form-group">
          <label class="form-label" for="doubtTitle">Your Question *</label>
          <textarea class="form-control" id="doubtTitle" rows="3" placeholder="e.g., Why does Belady's anomaly happen in FIFO page replacement?" required></textarea>
        </div>
        <button type="submit" class="btn btn-cobalt btn-full">Post Question</button>
      </form>
    `;
  }

  return {
    getUploadTypeMeta,
    renderStepCard,
    renderResourceCard,
    renderLatestNoteCard,
    renderRecentPaperCard,
    renderDiscussionCard,
    renderChatMessage,
    renderGuildButton,
    renderPeerMemberRow,
    renderAlumniMemberRow,
    renderMeDmAlumniRow,
    renderEmptySearchState,
    renderAlumniCard,
    renderAlumniConnectModal,
    renderAddAlumniModal,
    renderCollegeSwitcherModal,
    renderAuthModal,
    renderThreadRepliesHtml,
    renderResourceModal,
    renderUploadModal,
    renderInfoModal,
    renderAskDoubtModal,
  };
})();
