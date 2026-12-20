/* Sycove Unified Pre-Seed Interactive Blueprint Controller */
(function () {
  var params = new URLSearchParams(window.location.search);
  var state = {
    lang: params.get("lang") === "en" ? "en" : "zh",
    tab: "overview",
    palette: "iridescent",
    organ: "all",
    stageIdx: 0,
    planIdx: 1,
    openQa: 0
  };

  function el(id) { return document.getElementById(id); }

  function showToast(msg) {
    var t = el("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }

  function data() { return window.SYCOVE_DATA[state.lang] || window.SYCOVE_DATA.zh; }

  function syncUrlHash() {
    var url = new URL(window.location.href);
    if (state.lang === "en") url.searchParams.set("lang", "en");
    else url.searchParams.delete("lang");
    url.hash = state.tab;
    window.history.replaceState(null, "", url.toString());
  }

  function renderNav() {
    var d = data();
    el("brand-name").textContent = d.brand;
    el("brand-sub").textContent = d.tagline;
    el("btn-copy-summary").textContent = d.copyBtn;
    document.documentElement.lang = state.lang === "en" ? "en" : "zh-Hant";

    document.querySelectorAll(".lang-btn").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-lang") === state.lang);
    });

    var nav = el("index-nav");
    nav.innerHTML = d.nav.map(function (item) {
      var active = item.id === state.tab ? " active" : "";
      return '<button type="button" class="idx-btn' + active + '" data-tab="' + item.id + '">' +
        '<span class="code">' + item.code + '</span><span>' + item.label + '</span></button>';
    }).join("");

    nav.querySelectorAll(".idx-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setTab(btn.getAttribute("data-tab"));
      });
    });
  }

  function renderOverview() {
    var h = data().hero;
    var pills = h.palettes.map(function (p) {
      var cls = "pill" + (p.id === "aris" ? " amber" : "") + (p.id === state.palette ? " active" : "");
      return '<button type="button" class="' + cls + '" data-palette="' + p.id + '">' + p.label + '</button>';
    }).join("");

    var kpis = h.kpis.map(function (k) {
      return '<div class="kpi-item"><span class="kpi-val">' + k.val + '</span><span class="kpi-label">' + k.label + '</span></div>';
    }).join("");

    var p = el("panel-overview");
    p.innerHTML =
      '<div class="hero-grid">' +
        '<div>' +
          '<span class="eyebrow">' + h.eyebrow + '</span>' +
          '<h1 class="hero-title">' + h.titlePre + '<span class="accent">' + h.titleAccent + '</span></h1>' +
          '<p class="hero-sub">' + h.subtitle + '</p>' +
          '<div class="cores-stack">' +
            '<div class="core-card"><span class="core-tag">' + h.core1Tag + '</span><div class="core-text">' + h.core1Text + '</div></div>' +
            '<div class="core-card core-2"><span class="core-tag">' + h.core2Tag + '</span><div class="core-text">' + h.core2Text + '</div></div>' +
          '</div>' +
          '<div class="cta-row">' +
            '<button type="button" class="btn btn-primary" data-goto="funding">' + h.ctaPrimary + '</button>' +
            '<button type="button" class="btn" data-goto="wheel">' + h.ctaSecondary + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="cat-stage" id="cat-stage" data-palette="' + state.palette + '">' +
          '<div class="cat-controls">' + pills + '</div>' +
          '<img class="cat-img" id="cat-img" src="./assets/sycove-cat-cutout-1024.png" alt="Sycove Pastel 3D Skull-Cat" />' +
          '<div class="cat-ripple" id="cat-ripple"></div>' +
          '<div class="cat-hint">' + h.catHint + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="kpi-strip">' + kpis + '</div>';

    p.querySelectorAll("[data-goto]").forEach(function (btn) {
      btn.addEventListener("click", function () { setTab(btn.getAttribute("data-goto")); });
    });

    p.querySelectorAll("[data-palette]").forEach(function (btn) {
      btn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        state.palette = btn.getAttribute("data-palette");
        el("cat-stage").setAttribute("data-palette", state.palette);
        p.querySelectorAll("[data-palette]").forEach(function (x) {
          x.classList.toggle("active", x.getAttribute("data-palette") === state.palette);
        });
        boopCat();
      });
    });

    var stage = el("cat-stage");
    var img = el("cat-img");
    stage.addEventListener("click", boopCat);
    stage.addEventListener("mousemove", function (e) {
      var r = stage.getBoundingClientRect();
      var x = ((e.clientX - r.left) / r.width - 0.5) * 14;
      var y = ((e.clientY - r.top) / r.height - 0.5) * -10;
      img.style.transform = "perspective(700px) rotateY(" + x.toFixed(1) + "deg) rotateX(" + y.toFixed(1) + "deg)";
    });
    stage.addEventListener("mouseleave", function () {
      img.style.transform = "";
    });
  }

  function boopCat() {
    var img = el("cat-img");
    var rip = el("cat-ripple");
    if (!img || !rip) return;
    img.animate([
      { transform: "scale(1, 1)" },
      { transform: "scale(1.12, 0.86)" },
      { transform: "scale(0.95, 1.06)" },
      { transform: "scale(1, 1)" }
    ], { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    rip.classList.remove("pulse");
    void rip.offsetWidth;
    rip.classList.add("pulse");
  }

  function renderWheel() {
    var w = data().wheel;
    var toolbar = w.organs.map(function (o) {
      var cls = "stage-tab" + (o.id === state.organ ? " active" : "");
      return '<button type="button" class="' + cls + '" data-organ="' + o.id + '">' + o.label + '</button>';
    }).join("");

    var cards = w.slots.map(function (s) {
      var match = state.organ === "all" || s.organ === state.organ;
      var cls = "slot-card " + s.tier + (match ? " highlight" : " dim");
      var badge = s.tier === "paid" ? w.paidLabel : w.freeLabel;
      return '<article class="' + cls + '">' +
        '<div class="slot-top"><span class="slot-code">' + s.code + '</span><span class="tier-badge ' + s.tier + '">' + badge + '</span></div>' +
        '<h3>' + s.name + '</h3>' +
        '<p class="slot-meta">' + s.now + '</p>' +
        '<p class="slot-alt">↔ ' + s.alt + '</p>' +
        '<p class="slot-why">' + s.why + '</p>' +
      '</article>';
    }).join("");

    var p = el("panel-wheel");
    p.innerHTML =
      '<span class="eyebrow">' + w.eyebrow + '</span>' +
      '<h2 class="sec-title">' + w.title + '</h2>' +
      '<p class="sec-sub">' + w.sub + '</p>' +
      '<div class="wheel-toolbar">' + toolbar + '</div>' +
      '<div class="wheel-grid">' + cards + '</div>';

    p.querySelectorAll("[data-organ]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.organ = btn.getAttribute("data-organ");
        renderWheel();
      });
    });
  }

  function renderFlywheel() {
    var f = data().flywheel;
    var layers = f.layers.map(function (l) {
      return '<article class="layer-card">' +
        '<span class="layer-num">' + l.num + '</span>' +
        '<span class="layer-tier">' + l.tier + '</span>' +
        '<h3>' + l.title + '</h3>' +
        '<p>' + l.desc + '</p>' +
      '</article>';
    }).join("");

    var elim = f.eliminated.map(function (e) {
      return '<div class="elim-card"><strong>✕ ' + e.item + '</strong><span>' + e.why + '</span></div>';
    }).join("");

    el("panel-flywheel").innerHTML =
      '<span class="eyebrow">' + f.eyebrow + '</span>' +
      '<h2 class="sec-title">' + f.title + '</h2>' +
      '<p class="sec-sub">' + f.sub + '</p>' +
      '<div class="layer-grid">' + layers + '</div>' +
      '<h3 class="subhead">' + f.elimTitle + '</h3>' +
      '<div class="elim-grid">' + elim + '</div>';
  }

  function renderArch() {
    var a = data().arch;
    var st = a.stages[state.stageIdx] || a.stages[0];

    var tabs = a.stages.map(function (s, idx) {
      return '<button type="button" class="stage-tab' + (idx === state.stageIdx ? " active" : "") + '" data-stage="' + idx + '">' + s.label + '</button>';
    }).join("");

    function nCls(id, paid) {
      return "arch-node" + (paid ? " paid" : "") + (st.activeNodes.indexOf(id) >= 0 ? " active" : "");
    }

    var metrics = st.metrics.map(function (m) {
      return '<div class="tel-card">' +
        '<span class="tel-label">' + m.label + '</span>' +
        '<span class="tel-val">' + m.value + '</span>' +
        '<div class="tel-bar"><div class="tel-fill" style="width:' + m.pct + '%"></div></div>' +
      '</div>';
    }).join("");

    var p = el("panel-arch");
    p.innerHTML =
      '<span class="eyebrow">' + a.eyebrow + '</span>' +
      '<h2 class="sec-title">' + a.title + '</h2>' +
      '<p class="sec-sub">' + a.sub + '</p>' +
      '<div class="stage-tabs">' + tabs + '</div>' +
      '<p class="stage-summary">' + st.summary + '</p>' +
      '<div class="arch-box">' +
        '<svg class="arch-svg" viewBox="0 0 840 190" role="img" aria-label="Sycove Architecture Diagram">' +
          '<defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 8 5 L 0 9 z" fill="#34473F"/></marker></defs>' +
          '<line x1="145" y1="55" x2="210" y2="95" stroke="#34473F" stroke-width="1.5" marker-end="url(#arr)"/>' +
          '<line x1="145" y1="135" x2="210" y2="95" stroke="#34473F" stroke-width="1.5" marker-end="url(#arr)"/>' +
          '<line x1="355" y1="95" x2="415" y2="55" stroke="#34473F" stroke-width="1.5" marker-end="url(#arr)"/>' +
          '<line x1="355" y1="95" x2="415" y2="135" stroke="#34473F" stroke-width="1.5" marker-end="url(#arr)"/>' +
          '<line x1="560" y1="55" x2="625" y2="55" stroke="#34473F" stroke-width="1.5" marker-end="url(#arr)"/>' +
          '<line x1="560" y1="135" x2="625" y2="135" stroke="#34473F" stroke-width="1.5" marker-end="url(#arr)"/>' +
          '<g class="' + nCls("n-cloud") + '"><rect x="15" y="30" width="130" height="50" rx="8"/><text x="80" y="60" text-anchor="middle">' + a.nodes.cloud + '</text></g>' +
          '<g class="' + nCls("n-voice") + '"><rect x="15" y="110" width="130" height="50" rx="8"/><text x="80" y="140" text-anchor="middle">' + a.nodes.voice + '</text></g>' +
          '<g class="' + nCls("n-gg") + '"><rect x="210" y="68" width="145" height="54" rx="8"/><text x="282" y="100" text-anchor="middle">' + a.nodes.gg + '</text></g>' +
          '<g class="' + nCls("n-guard") + '"><rect x="415" y="30" width="145" height="50" rx="8"/><text x="487" y="60" text-anchor="middle">' + a.nodes.guard + '</text></g>' +
          '<g class="' + nCls("n-mem") + '"><rect x="415" y="110" width="145" height="50" rx="8"/><text x="487" y="140" text-anchor="middle">' + a.nodes.mem + '</text></g>' +
          '<g class="' + nCls("n-eye", true) + '"><rect x="625" y="30" width="195" height="50" rx="8"/><text x="722" y="60" text-anchor="middle">' + a.nodes.eye + '</text></g>' +
          '<g class="' + nCls("n-gov", true) + '"><rect x="625" y="110" width="195" height="50" rx="8"/><text x="722" y="140" text-anchor="middle">' + a.nodes.gov + '</text></g>' +
        '</svg>' +
      '</div>' +
      '<div class="telemetry-grid">' + metrics + '</div>';

    p.querySelectorAll("[data-stage]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.stageIdx = Number(btn.getAttribute("data-stage"));
        renderArch();
      });
    });
  }

  function renderEvidence() {
    var ev = data().evidence;
    var rows = ev.assets.map(function (a) {
      var link = a.url ? ' <a class="inline-link" href="' + a.url + '" target="_blank" rel="noopener">' + a.urlLabel + ' ↗</a>' : "";
      return '<tr>' +
        '<td><strong>' + a.name + '</strong></td>' +
        '<td><code>' + a.ver + '</code></td>' +
        '<td><span class="badge-ok">' + a.badge + '</span></td>' +
        '<td>' + a.desc + link + '</td>' +
      '</tr>';
    }).join("");

    var papers = ev.papers.map(function (p) {
      return '<a class="paper-card" href="' + p.url + '" target="_blank" rel="noopener">' +
        '<span class="paper-stat">' + p.stat + '</span>' +
        '<span class="paper-label">' + p.label + '</span>' +
        '<span class="paper-title">' + p.title + '</span>' +
        '<span class="paper-org">' + p.org + ' · ' + p.code + '</span>' +
      '</a>';
    }).join("");

    el("panel-evidence").innerHTML =
      '<span class="eyebrow">' + ev.eyebrow + '</span>' +
      '<h2 class="sec-title">' + ev.title + '</h2>' +
      '<p class="sec-sub">' + ev.sub + '</p>' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>' + ev.colName + '</th><th>' + ev.colVer + '</th><th>' + ev.colBadge + '</th><th>' + ev.colDesc + '</th></tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table></div>' +
      '<h3 class="subhead">' + ev.papersTitle + '</h3>' +
      '<div class="papers-grid">' + papers + '</div>';
  }

  function renderFunding() {
    var f = data().funding;
    var pl = f.plans[state.planIdx] || f.plans[0];

    var tabs = f.plans.map(function (x, i) {
      return '<button type="button" class="stage-tab' + (i === state.planIdx ? " active" : "") + '" data-plan="' + i + '">' + x.label + '</button>';
    }).join("");

    var bar = pl.alloc.map(function (a) {
      return '<div class="' + a.cls + '" style="width:' + a.p + '%"></div>';
    }).join("");

    var legend = pl.alloc.map(function (a) {
      return '<div class="alloc-row"><span><i class="alloc-dot ' + a.cls + '"></i>' + a.k + '</span><strong>' + a.p + '%</strong></div>';
    }).join("");

    var qas = f.qa.map(function (item, idx) {
      var open = idx === state.openQa ? " open" : "";
      return '<div class="qa-item' + open + '">' +
        '<button type="button" class="qa-q" data-qa="' + idx + '"><span>' + item.q + '</span><span>' + (open ? "−" : "+") + '</span></button>' +
        '<div class="qa-a">' + item.a + '</div>' +
      '</div>';
    }).join("");

    var p = el("panel-funding");
    p.innerHTML =
      '<span class="eyebrow">' + f.eyebrow + '</span>' +
      '<h2 class="sec-title">' + f.title + '</h2>' +
      '<p class="sec-sub">' + f.sub + '</p>' +
      '<div class="fund-header">' +
        '<div><span class="fund-usd">' + pl.usd + '</span><span class="fund-meta">' + pl.meta + '</span></div>' +
        '<div class="stage-tabs">' + tabs + '</div>' +
      '</div>' +
      '<div class="stacked-bar">' + bar + '</div>' +
      '<div class="alloc-grid">' + legend + '</div>' +
      '<p class="fund-milestone">' + pl.milestone + '</p>' +
      '<h3 class="subhead">' + f.qaTitle + '</h3>' +
      '<div class="qa-list">' + qas + '</div>';

    p.querySelectorAll("[data-plan]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.planIdx = Number(btn.getAttribute("data-plan"));
        renderFunding();
      });
    });

    p.querySelectorAll("[data-qa]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = Number(btn.getAttribute("data-qa"));
        state.openQa = state.openQa === idx ? -1 : idx;
        renderFunding();
      });
    });
  }

  function renderAll() {
    renderNav();
    renderOverview();
    renderWheel();
    renderFlywheel();
    renderArch();
    renderEvidence();
    renderFunding();
    updateActivePanel();
  }

  function updateActivePanel() {
    document.querySelectorAll(".panel").forEach(function (p) {
      p.classList.toggle("active", p.getAttribute("data-panel") === state.tab);
    });
    document.querySelectorAll(".idx-btn").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-tab") === state.tab);
    });
  }

  function setTab(tab) {
    var valid = ["overview", "wheel", "flywheel", "arch", "evidence", "funding"];
    if (valid.indexOf(tab) < 0) return;
    state.tab = tab;
    updateActivePanel();
    syncUrlHash();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Init bindings
  el("brand-home").addEventListener("click", function () { setTab("overview"); });
  document.querySelectorAll(".lang-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      state.lang = b.getAttribute("data-lang");
      renderAll();
      syncUrlHash();
    });
  });

  el("btn-copy-summary").addEventListener("click", function () {
    var text = data().summaryText;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast(data().copiedToast); });
    } else {
      var ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(data().copiedToast);
    }
  });

  // Restore tab from URL hash
  var initialHash = (window.location.hash || "").replace("#", "");
  if (["overview", "wheel", "flywheel", "arch", "evidence", "funding"].indexOf(initialHash) >= 0) {
    state.tab = initialHash;
  }

  // Keyboard navigation across index tabs
  window.addEventListener("keydown", function (e) {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    var order = ["overview", "wheel", "flywheel", "arch", "evidence", "funding"];
    var idx = order.indexOf(state.tab);
    if (e.key === "ArrowRight" && idx < order.length - 1) setTab(order[idx + 1]);
    if (e.key === "ArrowLeft" && idx > 0) setTab(order[idx - 1]);
  });

  renderAll();
})();
