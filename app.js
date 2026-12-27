(function () {
  "use strict";

  var EMAIL = "founder@yunfeilabs.com";

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  function setupSwitcher() {
    var root = document.querySelector("[data-switcher]");
    if (!root) return;

    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[role="tabpanel"]'));

    function activate(tab) {
      tabs.forEach(function (item) {
        var selected = item === tab;
        item.classList.toggle("is-active", selected);
        item.setAttribute("aria-selected", selected ? "true" : "false");
        item.tabIndex = selected ? 0 : -1;
      });
      panels.forEach(function (panel) {
        var match = panel.getAttribute("aria-labelledby") === tab.id;
        panel.classList.toggle("is-active", match);
        panel.hidden = !match;
      });
    }

    tabs.forEach(function (tab, index) {
      tab.tabIndex = index === 0 ? 0 : -1;
      tab.addEventListener("click", function () {
        activate(tab);
      });
      tab.addEventListener("keydown", function (event) {
        var next = index;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabs.length - 1;
        else return;
        event.preventDefault();
        tabs[next].focus();
        activate(tabs[next]);
      });
    });
  }

  function selectedTracks() {
    return Array.prototype.slice
      .call(document.querySelectorAll(".pill[aria-pressed='true']"))
      .map(function (pill) {
        return pill.getAttribute("data-track");
      });
  }


  function setupInquiry() {
    var pills = Array.prototype.slice.call(document.querySelectorAll(".pill"));
    var preview = document.getElementById("inquiry-preview");
    var copyBtn = document.getElementById("copy-email");
    var status = document.getElementById("copy-status");

    function refresh() {
      if (!preview) return;
      var tracks = selectedTracks();
      preview.textContent = tracks.length
        ? "Selected · " + tracks.join(" · ")
        : "No track selected · general lab inquiry";
    }

    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        var pressed = pill.getAttribute("aria-pressed") === "true";
        pill.setAttribute("aria-pressed", pressed ? "false" : "true");
        pill.classList.toggle("is-active", !pressed);
        refresh();
      });
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var done = function () {
          if (status) status.textContent = "Copied " + EMAIL;
          copyBtn.textContent = "Copied";
          window.setTimeout(function () {
            copyBtn.textContent = "Copy email";
            if (status) status.textContent = "";
          }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(EMAIL).then(done).catch(function () {
            fallbackCopy(EMAIL, done);
          });
        } else {
          fallbackCopy(EMAIL, done);
        }
      });
    }

    var form = document.getElementById("inquiry-form");
    if (form) {

      var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      function setFieldError(id, msg) {
        var el = document.getElementById(id);
        var err = document.getElementById("err-" + id);
        if (el) { if (msg) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); }
        if (err) err.textContent = msg || "";
        return !msg;
      }
      function valOf(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }
      function validateInquiry() {
        var checks = [
          ["inquiry-name", valOf("inquiry-name") ? "" : "Please enter your name."],
          ["inquiry-email", EMAIL_RE.test(valOf("inquiry-email")) ? "" : "Please enter a valid email address."],
          ["inquiry-message", valOf("inquiry-message").length >= 10 ? "" : "Please add a few details (at least 10 characters)."]
        ];
        var firstBad = null;
        checks.forEach(function (c) { if (!setFieldError(c[0], c[1]) && !firstBad) firstBad = c[0]; });
        if (firstBad) { var el = document.getElementById(firstBad); if (el) el.focus(); }
        return !firstBad;
      }
      ["inquiry-name", "inquiry-email", "inquiry-message"].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.addEventListener("input", function () { setFieldError(id, ""); });
      });
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!validateInquiry()) {
          var st = document.getElementById("form-status");
          if (st) { st.className = "form-status is-error"; st.textContent = "Please fix the highlighted fields and try again."; }
          return;
        }
        var tracks = selectedTracks();
        var subject = tracks.length ? "Yunfei Labs inquiry — " + tracks.join(", ") : "Yunfei Labs inquiry";
        var fstatus = document.getElementById("form-status");
        var submitBtn = document.getElementById("inquiry-submit");
        function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }
        var payload = {
          name: val("inquiry-name"),
          email: val("inquiry-email"),
          service: tracks.length ? tracks.join(", ") : "General lab inquiry",
          message: val("inquiry-message"),
          _subject: subject,
          _template: "table",
          _captcha: "false",
          _honey: val("inquiry-honey")
        };
        if (val("inquiry-honey")) return;
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending…"; }
        if (fstatus) { fstatus.className = "form-status"; fstatus.textContent = "Sending your inquiry…"; }
        var controller = ("AbortController" in window) ? new AbortController() : null;
        var timeoutId = controller ? window.setTimeout(function () { controller.abort(); }, 12000) : null;
        fetch("https://formsubmit.co/ajax/" + EMAIL, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(payload),
          signal: controller ? controller.signal : undefined
        }).then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        }).then(function (data) {
          if (data && String(data.success).toLowerCase() === "false") throw new Error("FormSubmit rejected");
          if (fstatus) { fstatus.className = "form-status is-ok"; fstatus.textContent = "Inquiry sent. We reply from " + EMAIL + "."; }
          form.reset();
          pills.forEach(function (pill) {
            pill.setAttribute("aria-pressed", "false");
            pill.classList.remove("is-active");
          });
          refresh();
        }).catch(function () {
          if (fstatus) { fstatus.className = "form-status is-error"; fstatus.textContent = "Sending failed. Please email " + EMAIL + " directly, or use the Copy email button."; }
        }).finally(function () {
          if (timeoutId) window.clearTimeout(timeoutId);
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Send inquiry"; }
        });
      });
    }

    document.querySelectorAll("[data-walkthrough]").forEach(function (link) {
      link.addEventListener("click", function () {
        pills.forEach(function (pill) {
          var on = pill.getAttribute("data-track") === "Quant Execution";
          pill.setAttribute("aria-pressed", on ? "true" : "false");
          pill.classList.toggle("is-active", on);
        });
        var msg = document.getElementById("inquiry-message");
        if (msg && !msg.value) msg.value = "I would like a walkthrough of rise-maker-agent (methodology and log structure). ";
        refresh();
      });
    });

    refresh();
  }

  function fallbackCopy(text, done) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "absolute";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    document.body.removeChild(area);
    if (ok) {
      done();
    } else {
      var status = document.getElementById("copy-status");
      if (status) status.textContent = text;
    }
  }

  function setupTelemetry() {
    var log = document.getElementById("telemetry-log");
    if (!log) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var events = [
      ["intent", "policy accepted · dry-run mode"],
      ["agent", "plan drafted · awaiting guard check"],
      ["guard", "entry held · filter not aligned"],
      ["router", "maker quote staged · post-only"],
      ["review", "operator gate open · no live route"],
      ["telemetry", "event persisted · architectural preview"],
    ];
    var index = 0;
    var timer = null;

    function tick() {
      index = (index + 1) % events.length;
      var item = document.createElement("li");
      var key = document.createElement("span");
      key.className = "t-k";
      key.textContent = events[index][0];
      item.appendChild(key);
      item.appendChild(document.createTextNode(" " + events[index][1]));
      log.appendChild(item);
      while (log.children.length > 4) {
        log.removeChild(log.firstElementChild);
      }
    }

    function start() {
      if (!timer && !document.hidden) timer = window.setInterval(tick, 2400);
    }
    function stop() {
      if (timer) { window.clearInterval(timer); timer = null; }
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });
    start();
  }

  ready(function () {
    setupSwitcher();
    setupInquiry();
    setupTelemetry();
  });
})();
