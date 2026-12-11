/* ==========================================================================
   CampusConnect Reusable UI Component Builders
   ========================================================================== */

window.CampusComponents = (function () {
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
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
    const tagClass =
      resource.category === "notes"
        ? "tag-notes"
        : resource.category === "papers"
        ? "tag-papers"
        : "tag-discussions";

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

  function renderLatestNoteCard(note) {
    return `
      <article class="note-card reveal" data-resource-id="${escapeHtml(note.id)}">
        <div>
          <div class="note-card-head">
            <span class="pdf-badge">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              ${escapeHtml(note.pdfLabel)}
            </span>
            <span class="note-sem-tag">${escapeHtml(note.semester)}</span>
          </div>
          <span class="note-subject-chip">${escapeHtml(note.subject)}</span>
          <h3 class="note-card-title">${escapeHtml(note.title)}</h3>
          <p class="note-card-desc">${escapeHtml(note.description)}</p>
        </div>
        <div class="note-card-footer">
          <span class="note-author">By ${escapeHtml(note.author)}</span>
          <div class="note-card-actions">
            <button type="button" class="save-note-btn" data-save-note="${escapeHtml(note.id)}" aria-pressed="false">
              Save
            </button>
            <button type="button" class="card-action-btn" data-resource-id="${escapeHtml(note.id)}">
              Preview PDF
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

  function renderDiscussionCard(thread) {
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
          <span class="discussion-status">${escapeHtml(thread.status)}</span>
        </div>
        <h3 class="discussion-title">${escapeHtml(thread.title)}</h3>
        <p class="discussion-snippet">${escapeHtml(thread.snippet)}</p>
        <div class="discussion-footer">
          <span>${escapeHtml(thread.author)} • ${escapeHtml(thread.semester)}</span>
          <div class="discussion-actions">
            <button type="button" class="helpful-pill" data-helpful-id="${escapeHtml(thread.id)}" aria-pressed="false">
              Helpful?
            </button>
            <span class="resource-action">Read Thread &rarr;</span>
          </div>
        </div>
      </article>
    `;
  }

  function renderChatMessage(msg) {
    const variantClass =
      msg.variant === "self"
        ? "is-self"
        : msg.variant === "cobalt"
        ? "is-cobalt"
        : "";

    return `
      <div class="chat-msg ${variantClass}">
        <div class="chat-avatar" aria-hidden="true">${escapeHtml(msg.initials)}</div>
        <div class="chat-bubble">
          <div class="chat-sender">
            <strong>${escapeHtml(msg.name)}</strong>
            <span>${escapeHtml(msg.meta)}</span>
          </div>
          <p class="chat-text">${escapeHtml(msg.text)}</p>
        </div>
      </div>
    `;
  }

  function renderEmptySearchState(query) {
    const safeQuery = escapeHtml(query);
    return `
      <div class="empty-search-state">
        <h3>No matching campus drops found</h3>
        <p>Nothing matched "${safeQuery}". Try searching for "DSA", "Operating Systems", "DBMS", or reset filters.</p>
        <button type="button" class="btn btn-lime" id="resetSearchBtn">Show All Drops</button>
      </div>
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
            <input class="form-control" id="authCollege" type="text" placeholder="e.g., National Institute of Technology" required />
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

      <p class="modal-demo-note">
        Frontend UI Preview — Authentication &amp; college ID verification will connect in the backend phase.
      </p>
    `;
  }

  function renderResourceModal(resource) {
    const tagBadge = resource.tag || resource.duration || resource.year || "Sample Preview";
    const metaLine = resource.author
      ? `<p style="margin-top: 0.55rem;"><strong>Contributor:</strong> ${escapeHtml(resource.author)} (Verified Campus Member)</p>`
      : `<p style="margin-top: 0.55rem;"><strong>Department &amp; Exam:</strong> ${escapeHtml(resource.department || "")} • ${escapeHtml(resource.examType || "")} (${escapeHtml(resource.year || "")})</p>`;

    return `
      <h2 class="modal-title" id="modalTitle">${escapeHtml(resource.title)}</h2>
      <div class="resource-detail-meta">
        <span class="resource-tag tag-notes">${escapeHtml(resource.categoryLabel || "Resource")}</span>
        <span class="step-badge">${escapeHtml(resource.semester)}</span>
        <span class="step-badge">${escapeHtml(tagBadge)}</span>
      </div>
      <div class="resource-detail-box">
        <p><strong>Subject / Topics:</strong> ${escapeHtml(resource.subject)}</p>
        <p style="margin-top: 0.55rem;"><strong>Overview:</strong> ${escapeHtml(resource.summary)}</p>
        ${metaLine}
      </div>
      <a href="signup.html" class="btn btn-lime btn-full">
        Verify College ID to Open Full Resource
      </a>
      <p class="modal-demo-note">Sample preview for the CampusConnect homepage.</p>
    `;
  }

  function renderInfoModal(type) {
    if (type === "about") {
      return `
        <h2 class="modal-title" id="modalTitle">About CampusConnect</h2>
        <p class="modal-subtitle">A modern social-learning hub built exclusively for verified college students.</p>
        <div class="resource-detail-box">
          <p><strong>Why we built it:</strong> College notes, past exam papers, and subject help shouldn't be buried in messy chat folders.</p>
          <p style="margin-top: 0.6rem;"><strong>What happens inside:</strong> Verified classmates share PDFs, solve subject doubts, and chat in real campus spaces.</p>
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
        <p class="modal-demo-note">Frontend preview mode — hello@campusconnect.edu</p>
      `;
    }

    return `
      <h2 class="modal-title" id="modalTitle">Privacy Policy</h2>
      <p class="modal-subtitle">Built to keep every college community safe, private, and student-only.</p>
      <div class="resource-detail-box">
        <p><strong>1. Campus-Only Spaces:</strong> Notes, threads, and chat rooms are scoped to verified students from your college.</p>
        <p style="margin-top: 0.6rem;"><strong>2. Minimal Identity Data:</strong> Your institutional email or ID is used strictly for campus verification.</p>
        <p style="margin-top: 0.6rem;"><strong>3. Contributor Credit:</strong> Students retain credit for every note and paper they share.</p>
      </div>
      <button type="button" class="btn btn-lime btn-full" id="modalDoneBtn">Got It</button>
    `;
  }

  function renderAskDoubtModal() {
    return `
      <h2 class="modal-title" id="modalTitle">Ask a Campus Doubt</h2>
      <p class="modal-subtitle">Post a subject question to preview how threads appear in Student Discussions.</p>
      <form id="askDoubtForm">
        <div class="form-group">
          <label class="form-label" for="doubtSubject">Subject / Course</label>
          <input class="form-control" id="doubtSubject" type="text" placeholder="e.g., Operating Systems • Sem 4" required />
        </div>
        <div class="form-group">
          <label class="form-label" for="doubtTitle">Your Question</label>
          <textarea class="form-control" id="doubtTitle" rows="3" placeholder="e.g., Why does Belady's anomaly happen in FIFO page replacement?" required></textarea>
        </div>
        <button type="submit" class="btn btn-cobalt btn-full">Post Question Preview</button>
      </form>
      <p class="modal-demo-note">Frontend preview — adds your question to the live discussion feed on this page.</p>
    `;
  }

  return {
    renderStepCard,
    renderResourceCard,
    renderLatestNoteCard,
    renderRecentPaperCard,
    renderDiscussionCard,
    renderChatMessage,
    renderEmptySearchState,
    renderAuthModal,
    renderResourceModal,
    renderInfoModal,
    renderAskDoubtModal,
  };
})();
