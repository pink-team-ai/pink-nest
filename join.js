/* PINK NEST — in-page early-access waitlist form.

   Delivery: the form posts to FormSubmit (formsubmit.co) using the alias key
   instead of the raw address, so the inbox cannot be scraped from the page.
   FormSubmit relays every request to the Hyperpink inbox, where the waitlist
   is stored.

   Confirmation: the POST is aimed at a hidden frame and FormSubmit is told to
   redirect back to sent.html on our own origin. Only when that same-origin
   page actually loads does the dialog switch to the thank-you state, so a
   request that never reached the service is never reported as saved. */
(function () {
  "use strict";

  var SENT_PATH = "/pink-nest/sent.html";
  var FALLBACK_MAIL = "mailto:viki77788@gmail.com?subject=PINK%20NEST%20early%20access";

  var modal = document.getElementById("join-modal");
  var form = document.getElementById("join-form");
  var sink = document.getElementById("join-sink");
  var done = document.getElementById("join-done");
  var errBox = document.getElementById("join-error");
  var submitBtn = document.getElementById("join-submit");
  var doneMail = document.getElementById("join-done-mail");
  var nameField = document.getElementById("jf-name");
  var emailField = document.getElementById("jf-email");
  var taskField = document.getElementById("jf-task");
  if (!modal || !form || !sink) return;

  var lastFocus = null;
  var waiting = false;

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
    window.setTimeout(function () {
      if (nameField && !form.hidden) nameField.focus();
    }, 40);
  }

  function close() {
    modal.hidden = true;
    document.body.classList.remove("join-open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    if (location.hash === "#join") {
      history.replaceState(null, "", location.pathname + location.search);
    }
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

  function showError() {
    errBox.innerHTML =
      T.failed[lang()] + '<a href="' + FALLBACK_MAIL + '">viki77788@gmail.com</a>' + T.afterMail[lang()];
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

  function showDone(email) {
    waiting = false;
    clearError();
    busy(false);
    form.hidden = true;
    done.hidden = false;
    doneMail.textContent = email;
    var card = modal.querySelector(".join-dialog");
    if (card) card.classList.add("is-done");
  }

  function sinkLanded() {
    /* readable only once the frame sits on our own origin (sent.html) */
    try {
      var url = sink.contentWindow.location.href;
      return url.indexOf("sent.html") !== -1;
    } catch (e) {
      return false;
    }
  }

  if (sink.addEventListener) {
    sink.addEventListener("load", function () {
      if (waiting && sinkLanded()) showDone(emailField.value.trim());
    });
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
      errBox.textContent = T.invalidName[lang()];
      errBox.hidden = false;
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      emailField.setAttribute("aria-invalid", "true");
      emailField.focus();
      errBox.textContent = T.invalidEmail[lang()];
      errBox.hidden = false;
      return;
    }
    if (form.querySelector('[name="_honey"]').value) return; /* bot */

    /* deliver FormSubmit the current values it needs */
    var subject = form.querySelector('[name="_subject"]');
    if (subject) subject.value = "PINK NEST 베타 대기 신청 — " + name;
    var reply = document.getElementById("jf-replyto");
    if (reply) reply.value = email;
    var langField = document.getElementById("jf-lang");
    if (langField) langField.value = lang();
    var pageField = form.querySelector('[name="page"]');
    if (pageField) pageField.value = location.href;

    if (!navigator.onLine) {
      showError();
      return;
    }

    busy(true);
    waiting = true;

    window.setTimeout(function () {
      if (!waiting) return;
      waiting = false;
      busy(false);
      showError();
    }, 25000);

    /* native submit so this handler does not run again */
    HTMLFormElement.prototype.submit.call(form);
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
