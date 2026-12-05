/* PINK NEST — in-page early-access waitlist form.
   Posts to FormSubmit (formsubmit.co, alias key instead of the raw email so
   the address cannot be scraped from the page), which relays each request to
   the Hyperpink inbox. Submissions are therefore stored in that mailbox;
   the page only shows success after the endpoint confirms it. */
(function () {
  "use strict";

  var ENDPOINT = "https://formsubmit.co/ajax/77cc3341bce969b0726460e63e513054";
  var FALLBACK_MAIL = "mailto:viki77788@gmail.com?subject=PINK%20NEST%20early%20access";

  var modal = document.getElementById("join-modal");
  var form = document.getElementById("join-form");
  var done = document.getElementById("join-done");
  var errBox = document.getElementById("join-error");
  var submitBtn = document.getElementById("join-submit");
  var doneMail = document.getElementById("join-done-mail");
  var nameField = document.getElementById("jf-name");
  var emailField = document.getElementById("jf-email");
  if (!modal || !form) return;

  var lastFocus = null;

  var T = {
    send: { ko: "대기 명단에 올리기", en: "Send my request" },
    sending: { ko: "보내는 중…", en: "Sending…" },
    invalidName: { ko: "이름 또는 닉네임을 적어 주세요.", en: "Please add a name or nickname." },
    invalidEmail: { ko: "이메일 주소를 정확히 적어 주세요.", en: "Please enter a valid email address." },
    failed: {
      ko: "지금은 접수가 되지 않았습니다. 잠시 뒤 다시 눌러 주시거나 ",
      en: "We could not save it just now. Please try again, or email "
    },
    afterMail: { ko: "로 보내 주세요.", en: " directly." }
  };

  function lang() {
    return document.documentElement.getAttribute("lang") === "ko" ? "ko" : "en";
  }

  function open() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("join-open");
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      /* no animation concerns */
    }
    window.setTimeout(function () {
      if (nameField) nameField.focus();
    }, 40);
  }

  function close() {
    modal.hidden = true;
    document.body.classList.remove("join-open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    var url = location.pathname + location.search;
    if (location.hash === "#join") history.replaceState(null, "", url);
  }

  document.addEventListener("click", function (e) {
    var opener = e.target.closest ? e.target.closest("[data-join-open]") : null;
    if (opener) {
      e.preventDefault();
      open();
      return;
    }
    var closer = e.target.closest ? e.target.closest("[data-join-close]") : null;
    if (closer && !modal.hidden) {
      e.preventDefault();
      close();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (modal.hidden) return;
    if (e.key === "Escape") {
      close();
      return;
    }
    if (e.key !== "Tab") return;
    var focusable = modal.querySelectorAll(
      'button, [href], input:not([type="hidden"]), textarea, select, [tabindex]:not([tabindex="-1"])'
    );
    var list = Array.prototype.filter.call(focusable, function (el) {
      return el.offsetParent !== null && !el.disabled;
    });
    if (!list.length) return;
    var first = list[0];
    var last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  function showError(html) {
    errBox.innerHTML = html;
    errBox.hidden = false;
  }

  function clearError() {
    errBox.hidden = true;
    errBox.textContent = "";
  }

  function busy(on) {
    submitBtn.setAttribute("aria-busy", on ? "true" : "false");
    submitBtn.disabled = on;
    var label = submitBtn.querySelector("span");
    if (label) label.textContent = T[on ? "sending" : "send"][lang()];
  }

  function done(email) {
    form.hidden = true;
    done.hidden = false;
    doneMail.textContent = email;
    var back = done.querySelector("[data-join-close]");
    if (back) back.focus();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearError();

    var name = (nameField.value || "").trim();
    var email = (emailField.value || "").trim();

    nameField.removeAttribute("aria-invalid");
    emailField.removeAttribute("aria-invalid");

    if (!name) {
      nameField.setAttribute("aria-invalid", "true");
      nameField.focus();
      showError(T.invalidName[lang()]);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      emailField.setAttribute("aria-invalid", "true");
      emailField.focus();
      showError(T.invalidEmail[lang()]);
      return;
    }

    if (form.querySelector('[name="_honey"]').value) return; /* bot */

    var tools = Array.prototype.map
      .call(form.querySelectorAll('input[name="ai"]:checked'), function (el) {
        return el.value;
      })
      .join(", ");

    var payload = {
      _subject: "PINK NEST 베타 대기 신청 — " + name,
      _template: "table",
      _captcha: "false",
      _replyto: email,
      name: name,
      email: email,
      ai_tools: tools || "(not answered)",
      first_task: (document.getElementById("jf-task").value || "").trim() || "(not answered)",
      language: lang(),
      page: location.href
    };

    busy(true);

    var timer = window.setTimeout(function () {
      busy(false);
      showError(T.failed[lang()] + '<a href="' + FALLBACK_MAIL + '">viki77788@gmail.com</a>' + T.afterMail[lang()]);
    }, 20000);

    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().catch(function () {
          throw new Error("bad-response");
        });
      })
      .then(function (json) {
        window.clearTimeout(timer);
        busy(false);
        if (json && String(json.success) === "true") {
          done(email);
          return;
        }
        throw new Error((json && json.message) || "rejected");
      })
      .catch(function () {
        window.clearTimeout(timer);
        busy(false);
        showError(T.failed[lang()] + '<a href="' + FALLBACK_MAIL + '">viki77788@gmail.com</a>' + T.afterMail[lang()]);
      });
  });

  /* deep link: /?join or /#join opens the form */
  try {
    var q = new URLSearchParams(location.search);
    if (q.get("join") !== null || location.hash === "#join") {
      window.setTimeout(open, 60);
    }
  } catch (err) {
    /* ignore */
  }
})();
