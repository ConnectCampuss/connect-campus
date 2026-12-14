/* ==========================================================================
   CampusConnect — Login & Sign Up Client-Side UI Controller
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const storage = window.CampusStorage;
  const loginForm = document.getElementById("loginForm");
  const signupForm = document.getElementById("signupForm");
  const feedbackEl = document.getElementById("authFeedback");
  const toastEl = document.getElementById("toast");
  const forgotBtn = document.getElementById("forgotPasswordBtn");

  const signupPassword = document.getElementById("signupPassword");
  const strengthBarFill = document.getElementById("strengthBarFill");
  const strengthText = document.getElementById("strengthText");

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;

    if (toastTimer) {
      clearTimeout(toastTimer);
    }

    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3400);
  }

  function showFeedback(type, message, includeHubLink = false) {
    if (!feedbackEl) return;
    feedbackEl.className = `form-feedback ${type === "error" ? "is-error" : "is-success"}`;
    feedbackEl.textContent = message;
    if (includeHubLink) {
      const link = document.createElement("a");
      link.href = "index.html";
      link.className = "btn btn-lime btn-full";
      link.style.marginTop = "0.75rem";
      link.textContent = "Open Your College Hub →";
      feedbackEl.appendChild(link);
    }
    feedbackEl.hidden = false;
  }

  function clearFeedback() {
    if (!feedbackEl) return;
    feedbackEl.hidden = true;
    feedbackEl.textContent = "";
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function inferCollegeFromEmail(email) {
    const domain = (email.split("@")[1] || "").toLowerCase();
    if (domain.includes("nitt.edu")) return { id: "nit-trichy", name: "NIT Trichy", domain };
    if (domain.includes("vit")) return { id: "vit-vellore", name: "VIT Vellore", domain };
    if (domain.includes("dtu")) return { id: "dtu-delhi", name: "DTU Delhi", domain };
    if (domain.includes("bits")) return { id: "bits-pilani", name: "BITS Pilani", domain };
    return null;
  }

  // Password Show / Hide Toggle
  document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.togglePassword;
      const input = targetId ? document.getElementById(targetId) : null;
      if (!input) return;

      const isHidden = input.type === "password";
      input.type = isHidden ? "text" : "password";
      btn.textContent = isHidden ? "Hide" : "Show";
      btn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
    });
  });

  // Live Password Strength Indicator (Sign Up)
  if (signupPassword && strengthBarFill && strengthText) {
    signupPassword.addEventListener("input", () => {
      const val = signupPassword.value;
      let score = 0;
      if (val.length >= 6) score += 1;
      if (val.length >= 10) score += 1;
      if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score += 1;
      if (/\d/.test(val) || /[^A-Za-z0-9]/.test(val)) score += 1;

      const widths = ["0%", "28%", "55%", "80%", "100%"];
      const labels = [
        "Use 6+ characters with numbers",
        "Weak — add numbers or symbols",
        "Fair — getting stronger",
        "Good — solid campus password",
        "Strong — ready to go",
      ];
      const colors = ["#7c3aed", "#ef4444", "#f59e0b", "#1d4ed8", "#16a34a"];

      strengthBarFill.style.width = widths[score];
      strengthBarFill.style.backgroundColor = colors[score];
      strengthText.textContent = labels[score];
    });
  }

  // Forgot Password Preview
  if (forgotBtn) {
    forgotBtn.addEventListener("click", () => {
      const emailInput = document.getElementById("loginEmail");
      const email = emailInput ? emailInput.value.trim() : "";
      if (email && isValidEmail(email)) {
        showToast(`Reset link preview prepared for ${email}`);
      } else {
        showToast("Enter your college email above to preview password reset");
        if (emailInput) emailInput.focus();
      }
    });
  }

  // Login Form Submit
  if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clearFeedback();

      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value;

      if (!isValidEmail(email)) {
        showFeedback("error", "Please enter a valid college email address.");
        document.getElementById("loginEmail").focus();
        return;
      }

      if (password.length < 6) {
        showFeedback("error", "Password must be at least 6 characters long.");
        document.getElementById("loginPassword").focus();
        return;
      }

      if (storage && typeof storage.saveState === "function") {
        const current = storage.getState();
        const inferred = inferCollegeFromEmail(email);
        const existingProfile = current.studentProfile || {};
        const targetCollegeId = inferred
          ? inferred.id
          : existingProfile.collegeId || current.activeCollegeId || "nit-trichy";

        storage.saveState({
          activeCollegeId: targetCollegeId,
          studentProfile: {
            ...existingProfile,
            fullName: existingProfile.fullName || email.split("@")[0],
            email,
            collegeId: targetCollegeId,
            collegeName: (inferred && inferred.name) || existingProfile.collegeName || "NIT Trichy",
          },
        });
      }

      showFeedback("success", `Signed in as ${email}. Your college workspace is ready!`, true);
      showToast("Logged in to your college space");
    });
  }

  // Sign Up Form Submit
  if (signupForm) {
    signupForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clearFeedback();

      const fullName = document.getElementById("signupName").value.trim();
      const college = document.getElementById("signupCollege").value.trim();
      const department = document.getElementById("signupDepartment").value;
      const semester = document.getElementById("signupSemester").value;
      const email = document.getElementById("signupEmail").value.trim();
      const password = document.getElementById("signupPassword").value;
      const confirm = document.getElementById("signupConfirm").value;
      const agreed = document.getElementById("agreeTerms").checked;

      if (fullName.length < 2) {
        showFeedback("error", "Please enter your full name.");
        document.getElementById("signupName").focus();
        return;
      }

      if (college.length < 2) {
        showFeedback("error", "Please enter your college or university name.");
        document.getElementById("signupCollege").focus();
        return;
      }

      if (!department || !semester) {
        showFeedback("error", "Please select your department and current semester.");
        return;
      }

      if (!isValidEmail(email)) {
        showFeedback("error", "Please enter a valid college email address.");
        document.getElementById("signupEmail").focus();
        return;
      }

      if (password.length < 6) {
        showFeedback("error", "Password must be at least 6 characters long.");
        document.getElementById("signupPassword").focus();
        return;
      }

      if (password !== confirm) {
        showFeedback("error", "Passwords do not match. Please re-enter carefully.");
        document.getElementById("signupConfirm").focus();
        return;
      }

      if (!agreed) {
        showFeedback("error", "Please confirm the campus community guidelines checkbox.");
        return;
      }

      if (storage && typeof storage.saveState === "function") {
        const collegeId = storage.slugifyCollege(college);
        const presetIds = new Set(["nit-trichy", "vit-vellore", "dtu-delhi", "bits-pilani"]);
        storage.saveState((prev) => {
          const customColleges = Array.isArray(prev.customColleges) ? [...prev.customColleges] : [];
          if (!presetIds.has(collegeId) && !customColleges.some((c) => c.id === collegeId)) {
            customColleges.push({
              id: collegeId,
              name: college,
              shortName: college,
              domain: email.split("@")[1] || "college.edu",
              city: "Campus Hub",
            });
          }
          return {
            ...prev,
            activeCollegeId: collegeId,
            customColleges,
            studentProfile: {
              fullName,
              collegeId,
              collegeName: college,
              department,
              semester: `Semester ${semester}`,
              email,
            },
          };
        });
      }

      showFeedback(
        "success",
        `Welcome ${fullName}! Your ${college} workspace (${department}, Sem ${semester}) is active.`,
        true
      );
      showToast(`Joined ${college} workspace!`);
    });
  }
});
