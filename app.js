/* PINK NEST — page behaviour: language toggle, sticky header, reveal */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  /* ---------- KR / EN toggle ---------- */
  var META = {
    en: {
      title: "PINK NEST — All My AI, One Home.",
      description:
        "PINK NEST is a multi-agent AI workspace by Hyperpink Inc. Bring Claude, GPT, Gemini and your own agents into one room — with roles, shared memory and a human approval before anything leaves the nest.",
      label: "English"
    },
    ko: {
      title: "PINK NEST — 내 모든 AI가, 한 집에.",
      description:
        "PINK NEST는 주식회사 하이퍼핑크의 멀티 에이전트 AI 워크스페이스입니다. Claude, GPT, Gemini와 직접 만든 에이전트를 한 방에 모으고, 역할·공유 메모리·사람의 승인으로 일하게 합니다.",
      label: "한국어"
    }
  };

  var textNodes = Array.prototype.slice.call(document.querySelectorAll("[data-en]"));
  var phNodes = Array.prototype.slice.call(document.querySelectorAll("[data-ph-en], [data-ph-ko]"));
  var buttons = Array.prototype.slice.call(document.querySelectorAll(".lang button"));
  var metaDesc = document.querySelector('meta[name="description"]');

  function apply(lang, save) {
    var dict = META[lang] || META.en;

    textNodes.forEach(function (el) {
      var value = el.getAttribute("data-" + lang);
      if (value !== null) el.innerHTML = value;
    });

    phNodes.forEach(function (el) {
      var ph = el.getAttribute("data-ph-" + lang);
      if (ph !== null) el.setAttribute("placeholder", ph);
    });

    root.setAttribute("lang", lang === "ko" ? "ko" : "en");
    document.title = dict.title;
    if (metaDesc) metaDesc.setAttribute("content", dict.description);
    buttons.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });

    if (save) {
      try {
        localStorage.setItem("pinknest.lang", lang);
      } catch (e) {
        /* storage may be blocked; the toggle still works for this visit */
      }
    }
  }

  var initial = "en";
  try {
    var saved = localStorage.getItem("pinknest.lang");
    var fromUrl = new URLSearchParams(location.search).get("lang");
    if (saved === "ko" || saved === "en") initial = saved;
    if (fromUrl === "ko" || fromUrl === "en") initial = fromUrl;
  } catch (e) {
    /* ignore */
  }
  apply(initial, false);

  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      apply(b.getAttribute("data-lang"), true);
    });
  });

  /* ---------- sticky header shadow ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) {
      el.classList.add("in");
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  }
})();
