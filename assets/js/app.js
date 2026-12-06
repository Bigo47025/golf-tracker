(function () {
  "use strict";

  var STORAGE_KEY = "golf-tracker-v1";
  var COURSES = window.GolfCourses.COURSES;
  var byId = window.GolfCourses.byId;
  var totalYards = window.GolfCourses.totalYards;
  var Stats = window.GolfStats;

  var state = loadState();
  var view = "home";
  var ui = {
    courseId: COURSES[0].id,
    customName: "",
    holeCount: 18,
    teeName: "White",
    date: todayISO(),
    rating: "",
    slope: "",
    customPars: null,
    playId: null,
    holeIndex: 0,
    toast: ""
  };

  function $(id) { return document.getElementById(id); }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { rounds: [], customCourses: [] };
      var data = JSON.parse(raw);
      return {
        rounds: Array.isArray(data.rounds) ? data.rounds : [],
        customCourses: Array.isArray(data.customCourses) ? data.customCourses : []
      };
    } catch (e) {
      return { rounds: [], customCourses: [] };
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDate(iso) {
    if (!iso) return "";
    var p = String(iso).split("-");
    if (p.length !== 3) return iso;
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function relLabel(n) {
    if (n === 0) return "E";
    return n > 0 ? "+" + n : String(n);
  }

  function findRound(id) {
    for (var i = 0; i < state.rounds.length; i++) {
      if (state.rounds[i].id === id) return state.rounds[i];
    }
    return null;
  }

  function selectedCourse() {
    if (ui.courseId === "custom") return null;
    return byId(ui.courseId);
  }

  function teesFor(course) {
    return course ? course.tees : [
      { name: "Tips", rating: "", slope: "" },
      { name: "White", rating: "", slope: "" },
      { name: "Forward", rating: "", slope: "" }
    ];
  }

  function currentTee(course) {
    var tees = teesFor(course);
    for (var i = 0; i < tees.length; i++) if (tees[i].name === ui.teeName) return tees[i];
    return tees[0];
  }

  function defaultPars(n) {
    if (n === 9) return [4, 3, 5, 4, 4, 3, 4, 5, 4];
    return [4, 4, 3, 5, 4, 4, 3, 5, 4, 4, 3, 4, 5, 4, 4, 3, 5, 4];
  }

  function showView(name) {
    view = name;
    ["home", "new", "play", "scorecard", "history", "stats", "data"].forEach(function (v) {
      var el = $("view-" + v);
      if (!el) return;
      var on = v === name;
      el.hidden = !on;
      el.classList.toggle("on", on);
    });
    document.querySelectorAll(".tabs button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-view") === name);
    });
    if (name === "home") renderHome();
    if (name === "new") renderNew();
    if (name === "play") renderPlay();
    if (name === "scorecard") renderScorecard();
    if (name === "history") renderHistory();
    if (name === "stats") renderStats();
    if (name === "data") renderData();
    updateHeader();
  }

  function updateHeader() {
    var el = $("header-status");
    var active = state.rounds.filter(function (r) { return !isComplete(r); })[0];
    if (view === "play" && ui.playId) {
      var r = findRound(ui.playId);
      var tp = r ? Stats.toPar(r.holes) : null;
      el.textContent = tp ? tp.strokes + "  " + relLabel(tp.rel) + "  thru " + tp.played : "On the course";
      return;
    }
    el.textContent = active ? "Round in progress" : (state.rounds.length ? state.rounds.length + " saved rounds" : "No rounds yet");
  }

  function isComplete(r) {
    if (!r || !r.holes) return false;
    return r.holes.every(function (h) { return h.strokes != null && h.strokes >= 1; });
  }

  function ensureHoleDefaults(round, idx) {
    var h = round.holes[idx];
    if (h.strokes == null) h.strokes = h.par;
    if (h.putts == null) h.putts = Math.min(2, h.strokes);
  }

  function startRound() {
    var course = selectedCourse();
    var holeCount = course ? course.holes : Number(ui.holeCount) || 18;
    if (holeCount !== 9 && holeCount !== 18) holeCount = 18;
    var tee = currentTee(course);
    var rating = ui.rating !== "" ? Number(ui.rating) : (tee && tee.rating) || (holeCount === 9 ? 36 : 72);
    var slope = ui.slope !== "" ? Number(ui.slope) : (tee && tee.slope) || 113;
    var name = course ? course.name : (ui.customName.trim() || "Custom course");
    var pars = course ? course.holesData.map(function (h) { return h.par; }) : (ui.customPars || defaultPars(holeCount)).slice(0, holeCount);
    var holes = [];
    for (var i = 0; i < holeCount; i++) {
      var src = course ? course.holesData[i] : null;
      var yards = src && src.yards ? src.yards[tee.name] : null;
      holes.push({
        n: i + 1,
        par: Number(pars[i]) || 4,
        yards: yards,
        strokes: null,
        putts: null,
        fir: null,
        gir: null
      });
    }
    var round = {
      id: "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      date: ui.date || todayISO(),
      courseId: course ? course.id : "custom",
      courseName: name,
      tees: tee ? tee.name : ui.teeName,
      rating: rating,
      slope: slope,
      holes: holes,
      notes: "",
      createdAt: new Date().toISOString()
    };
    state.rounds.unshift(round);
    saveState();
    ui.playId = round.id;
    ui.holeIndex = 0;
    ensureHoleDefaults(round, 0);
    saveState();
    showView("play");
  }

  function openRound(id, hole) {
    ui.playId = id;
    ui.holeIndex = typeof hole === "number" ? hole : 0;
    var r = findRound(id);
    if (r) ensureHoleDefaults(r, ui.holeIndex);
    saveState();
    showView("play");
  }

  function currentRound() { return findRound(ui.playId); }

  function bump(field, delta) {
    var r = currentRound();
    if (!r) return;
    var h = r.holes[ui.holeIndex];
    if (field === "strokes") {
      var next = (h.strokes == null ? h.par : h.strokes) + delta;
      h.strokes = Stats.clamp(next, 1, 15);
      if (h.putts != null && h.putts > h.strokes) h.putts = h.strokes;
    } else if (field === "putts") {
      var base = h.putts == null ? 0 : h.putts;
      h.putts = Stats.clamp(base + delta, 0, h.strokes == null ? 10 : h.strokes);
    }
    saveState();
    renderPlay();
    updateHeader();
  }

  function toggleMark(field) {
    var r = currentRound();
    if (!r) return;
    var h = r.holes[ui.holeIndex];
    if (field === "fir" && h.par <= 3) return;
    if (h[field] === true) h[field] = false;
    else h[field] = true;
    saveState();
    renderPlay();
  }

  function gotoHole(idx) {
    var r = currentRound();
    if (!r) return;
    ui.holeIndex = Stats.clamp(idx, 0, r.holes.length - 1);
    ensureHoleDefaults(r, ui.holeIndex);
    saveState();
    renderPlay();
  }

  /* ---------- views ---------- */

  function renderHome() {
    var active = state.rounds.filter(function (r) { return !isComplete(r); });
    var done = state.rounds.filter(isComplete);
    var summary = Stats.summarize(state.rounds);
    var html = "";
    if (active.length) {
      html += "<h2>In progress</h2>";
      html += '<div class="history-list">' + active.map(roundRow).join("") + "</div>";
    }
    html += '<div class="row-btns"><button type="button" class="btn primary" id="home-new">New round</button>';
    if (!state.rounds.length) html += '<button type="button" class="btn" id="load-sample">Load sample rounds</button>';
    html += "</div>";
    if (summary.rounds) {
      html += '<div class="metrics">';
      html += metric("Rounds", summary.rounds);
      html += metric("Scoring avg", summary.scoringAverage != null ? summary.scoringAverage : "—");
      html += metric("Best 18", summary.bestRound ? summary.bestRound.strokes + " (" + relLabel(summary.bestRound.rel) + ")" : "—");
      html += metric("Unofficial hc", summary.handicap.index != null ? summary.handicap.index : "—");
      html += "</div>";
    } else {
      html += '<p class="muted">Start a round on one of the sample courses, or build a custom 9 or 18. Your scores stay on this device.</p>' +
        '<ul class="home-intro">' +
        '<li><strong>On the course</strong><span>Strokes, putts, fairways and greens in regulation, with big buttons and a live score versus par.</span></li>' +
        '<li><strong>Scorecard and history</strong><span>A classic out and in card for every round, saved in this browser.</span></li>' +
        '<li><strong>Stats</strong><span>Scoring average, putts, FIR and GIR, your score mix and an unofficial handicap estimate.</span></li>' +
        '</ul>';
    }
    if (done.length && !active.length) {
      html += "<h2>Recent</h2><div class=\"history-list\">" + done.slice(0, 4).map(roundRow).join("") + "</div>";
    }
    $("view-home").innerHTML = html;
  }

  function metric(label, value) {
    return '<div class="metric"><span>' + escapeHtml(label) + "</span><strong>" + escapeHtml(String(value)) + "</strong></div>";
  }

  function roundRow(r) {
    var tp = Stats.toPar(r.holes);
    var right = tp ? (tp.strokes + "  " + relLabel(tp.rel) + " · " + tp.played + "/" + r.holes.length) : "Not started";
    return '<button type="button" class="round-row" data-open="' + escapeHtml(r.id) + '">' +
      "<div><strong>" + escapeHtml(r.courseName) + "</strong><span class=\"muted\">" +
      escapeHtml(formatDate(r.date)) + " · " + escapeHtml(r.tees) + " · " + r.holes.length + " holes</span></div>" +
      "<div><strong>" + escapeHtml(right) + "</strong></div></button>";
  }

  function renderNew() {
    var course = selectedCourse();
    var holeCount = course ? course.holes : Number(ui.holeCount) || 18;
    var tees = teesFor(course);
    if (!tees.some(function (t) { return t.name === ui.teeName; })) ui.teeName = tees[0].name;
    var tee = currentTee(course);
    var yards = course ? totalYards(course, ui.teeName) : 0;
    var parTotal = course ? course.par : defaultPars(holeCount).reduce(function (s, n) { return s + n; }, 0);

    var list = COURSES.map(function (c) {
      return '<button type="button" class="course-pick' + (ui.courseId === c.id ? " on" : "") + '" data-course="' + c.id + '">' +
        "<strong>" + escapeHtml(c.name) + "</strong>" +
        "<small>" + c.holes + " holes · par " + c.par + " · " + escapeHtml(c.blurb) + "</small></button>";
    }).join("") +
      '<button type="button" class="course-pick' + (ui.courseId === "custom" ? " on" : "") + '" data-course="custom">' +
      "<strong>Custom course</strong><small>Type a name and set par for each hole.</small></button>";

    var teeBtns = tees.map(function (t) {
      var extra = (t.rating || t.slope) ? " · " + t.rating + " / " + t.slope : "";
      return '<button type="button" class="tee' + (ui.teeName === t.name ? " on" : "") + '" data-tee="' + escapeHtml(t.name) + '">' +
        escapeHtml(t.name) + escapeHtml(extra) + "</button>";
    }).join("");

    var custom = "";
    if (!course) {
      var pars = ui.customPars || defaultPars(holeCount);
      custom = '<label class="field">Course name<input id="custom-name" value="' + escapeHtml(ui.customName) + '" placeholder="e.g. Saturday municipal"></label>';
      custom += '<label class="field">Holes<select id="hole-count"><option value="18"' + (holeCount === 18 ? " selected" : "") + '>18</option><option value="9"' + (holeCount === 9 ? " selected" : "") + ">9</option></select></label>";
      custom += "<p class=\"muted\">Par per hole</p><div class=\"tees\" id=\"par-edit\">";
      for (var i = 0; i < holeCount; i++) {
        custom += '<label class="field" style="margin:0">H' + (i + 1) + '<input type="number" min="3" max="6" data-par="' + i + '" value="' + (pars[i] || 4) + '"></label>';
      }
      custom += "</div>";
    }

    $("view-new").innerHTML =
      "<h2>New round</h2>" +
      '<label class="field">Date played<input type="date" id="round-date" value="' + escapeHtml(ui.date) + '"></label>' +
      "<p class=\"muted\">Sample courses are invented for this app. They are not real places.</p>" +
      '<div class="course-list" id="course-list">' + list + "</div>" +
      custom +
      "<h3>Tees</h3><div class=\"tees\" id=\"tee-list\">" + teeBtns + "</div>" +
      (yards ? "<p class=\"muted\">" + yards.toLocaleString() + " yards · par " + parTotal + "</p>" : "") +
      '<label class="field">Course rating (optional)<input type="number" step="0.1" id="rating" placeholder="' + (tee && tee.rating ? tee.rating : "defaults to par") + '" value="' + escapeHtml(ui.rating) + '"></label>' +
      '<label class="field">Slope (optional)<input type="number" id="slope" placeholder="' + (tee && tee.slope ? tee.slope : "113") + '" value="' + escapeHtml(ui.slope) + '"></label>' +
      '<button type="button" class="btn primary wide" id="start-round">Start round</button>';
  }

  function renderPlay() {
    var r = currentRound();
    if (!r) {
      $("view-play").innerHTML = '<p class="muted">No round is open.</p><div class="row-btns"><button type="button" class="btn primary" id="play-new">New round</button></div>';
      return;
    }
    var h = r.holes[ui.holeIndex];
    var tp = Stats.toPar(r.holes) || { strokes: 0, rel: 0, played: 0 };
    var vsClass = tp.rel < 0 ? " good" : tp.rel > 0 ? " bad" : "";
    var firLabel = h.fir === true ? "Fairway hit" : h.fir === false ? "Fairway missed" : "Fairway?";
    var girLabel = h.gir === true ? "Green in reg" : h.gir === false ? "Missed GIR" : "GIR?";
    var firClass = h.fir === true ? " on" : h.fir === false ? " miss" : "";
    var girClass = h.gir === true ? " on" : h.gir === false ? " miss" : "";
    var yards = h.yards ? " · " + h.yards + " yd" : "";
    $("view-play").innerHTML =
      '<div class="play-top"><div><p class="muted" style="margin:0">' + escapeHtml(r.courseName) + " · " + escapeHtml(r.tees) +
      '</p><h2 class="hole-n">Hole ' + h.n + " <span class=\"muted\">par " + h.par + escapeHtml(yards) + "</span></h2></div>" +
      '<p class="vs' + vsClass + '">' + escapeHtml(relLabel(tp.rel)) + '<span class="muted" style="display:block;font-size:0.85rem;font-family:DM Sans,sans-serif">thru ' +
      tp.played + " · " + tp.strokes + " strokes</span></p></div>" +
      '<div class="stepper"><button type="button" id="strokes-minus" aria-label="Fewer strokes">−</button>' +
      '<div class="mid"><span>Strokes</span><strong id="strokes-val">' + (h.strokes == null ? "—" : h.strokes) + "</strong></div>" +
      '<button type="button" id="strokes-plus" aria-label="More strokes">+</button></div>' +
      '<div class="stepper"><button type="button" id="putts-minus" aria-label="Fewer putts">−</button>' +
      '<div class="mid"><span>Putts</span><strong id="putts-val">' + (h.putts == null ? "—" : h.putts) + "</strong></div>" +
      '<button type="button" id="putts-plus" aria-label="More putts">+</button></div>' +
      '<div class="togs">' +
      '<button type="button" class="tog' + firClass + '" id="fir-btn"' + (h.par <= 3 ? " disabled" : "") + ">" + (h.par <= 3 ? "Par 3 · no FIR" : firLabel) + "</button>" +
      '<button type="button" class="tog' + girClass + '" id="gir-btn">' + girLabel + "</button>" +
      "</div>" +
      '<div class="nav-holes">' +
      '<button type="button" class="btn" id="prev-hole"' + (ui.holeIndex === 0 ? " disabled" : "") + ">Previous</button>" +
      '<button type="button" class="btn primary" id="next-hole">' + (ui.holeIndex === r.holes.length - 1 ? "Finish / review" : "Next hole") + "</button>" +
      "</div>" +
      '<div class="row-btns"><button type="button" class="btn" id="open-card">Scorecard</button>' +
      '<button type="button" class="btn" id="back-home">Home</button></div>';
  }

  function renderScorecard() {
    var r = currentRound();
    if (!r) {
      $("view-scorecard").innerHTML = '<p class="muted">Open a round to see its scorecard.</p>';
      return;
    }
    function table(from, to, label) {
      var holes = r.holes.slice(from, to);
      var head = "<tr><th class=\"lab\">" + label + "</th>" + holes.map(function (h) { return "<th>" + h.n + "</th>"; }).join("") + "<th>Tot</th></tr>";
      var par = "<tr><td class=\"lab\">Par</td>" + holes.map(function (h) { return "<td>" + h.par + "</td>"; }).join("") +
        "<td>" + holes.reduce(function (s, h) { return s + h.par; }, 0) + "</td></tr>";
      var scoreCells = holes.map(function (h) {
        if (h.strokes == null) return "<td>—</td>";
        var cls = h.strokes < h.par ? " birdie" : h.strokes > h.par ? " bogey" : "";
        return "<td class=\"" + cls.trim() + "\">" + h.strokes + "</td>";
      }).join("");
      var played = holes.filter(function (h) { return h.strokes != null; });
      var st = played.reduce(function (s, h) { return s + h.strokes; }, 0);
      var score = "<tr class=\"total\"><td class=\"lab\">Score</td>" + scoreCells + "<td>" + (played.length ? st : "—") + "</td></tr>";
      var puttCells = holes.map(function (h) { return "<td>" + (h.putts == null ? "—" : h.putts) + "</td>"; }).join("");
      var pt = holes.reduce(function (s, h) { return s + (h.putts || 0); }, 0);
      var putts = "<tr><td class=\"lab\">Putts</td>" + puttCells + "<td>" + pt + "</td></tr>";
      var fir = "<tr><td class=\"lab\">FIR</td>" + holes.map(function (h) {
        if (h.par <= 3) return "<td>·</td>";
        return "<td>" + (h.fir === true ? "✓" : h.fir === false ? "×" : "—") + "</td>";
      }).join("") + "<td></td></tr>";
      var gir = "<tr><td class=\"lab\">GIR</td>" + holes.map(function (h) {
        return "<td>" + (h.gir === true ? "✓" : h.gir === false ? "×" : "—") + "</td>";
      }).join("") + "<td></td></tr>";
      return '<div class="table-wrap"><table class="scorecard">' + head + par + score + putts + fir + gir + "</table></div>";
    }
    var tp = Stats.toPar(r.holes) || { strokes: 0, rel: 0, played: 0 };
    var html = "<h2>Scorecard</h2><p class=\"muted\">" + escapeHtml(r.courseName) + " · " + escapeHtml(formatDate(r.date)) +
      " · " + escapeHtml(r.tees) + " · rating " + r.rating + " / slope " + r.slope + "</p>";
    html += "<p class=\"vs" + (tp.rel < 0 ? " good" : tp.rel > 0 ? " bad" : "") + "\" style=\"font-size:1.8rem\">" +
      (tp.played ? tp.strokes + "  (" + relLabel(tp.rel) + ")" : "No scores yet") + "</p>";
    if (r.holes.length === 18) {
      html += table(0, 9, "Out") + table(9, 18, "In");
    } else {
      html += table(0, r.holes.length, "Holes");
    }
    html += '<div class="row-btns"><button type="button" class="btn primary" id="card-back-play">Back to holes</button>';
    html += '<button type="button" class="btn" id="card-home">Home</button></div>';
    $("view-scorecard").innerHTML = html;
  }

  function renderHistory() {
    var html = "<h2>Round history</h2>";
    if (!state.rounds.length) {
      html += '<p class="muted">No rounds saved yet.</p><div class="row-btns"><button type="button" class="btn" id="hist-sample">Load sample rounds</button></div>';
    } else {
      html += '<div class="history-list">' + state.rounds.map(roundRow).join("") + "</div>";
    }
    $("view-history").innerHTML = html;
  }

  function renderStats() {
    var s = Stats.summarize(state.rounds);
    var html = "<h2>Stats</h2>";
    if (!s.rounds) {
      html += '<p class="muted">Stats appear after you finish at least one round.</p>';
      html += '<div class="row-btns"><button type="button" class="btn" id="stats-sample">Load sample rounds</button></div>';
      $("view-stats").innerHTML = html;
      return;
    }
    html += '<div class="metrics">';
    html += metric("Rounds", s.rounds);
    html += metric("Scoring avg", s.scoringAverage != null ? s.scoringAverage : "—");
    html += metric("Best 18", s.bestRound ? s.bestRound.strokes + " (" + relLabel(s.bestRound.rel) + ")" : "—");
    html += metric("Putts / 18", s.puttsPerRound != null ? s.puttsPerRound : "—");
    html += metric("FIR", s.firPct != null ? s.firPct + "%" : "—");
    html += metric("GIR", s.girPct != null ? s.girPct + "%" : "—");
    html += metric("Unofficial hc", s.handicap.index != null ? s.handicap.index : "—");
    html += "</div>";
    if (s.bestRound) {
      html += "<p class=\"muted\">Best 18: " + escapeHtml(String(s.bestRound.strokes)) + " at " +
        escapeHtml(s.bestRound.course) + " on " + escapeHtml(formatDate(s.bestRound.date)) + ".</p>";
    }
    html += "<h3>Score mix</h3><div class=\"chart\">";
    var labels = { "eagle+": "Eagle or better", birdie: "Birdie", par: "Par", bogey: "Bogey", "double+": "Double or worse" };
    var max = 1;
    Object.keys(s.bins).forEach(function (k) { if (s.bins[k] > max) max = s.bins[k]; });
    ["eagle+", "birdie", "par", "bogey", "double+"].forEach(function (k) {
      var pct = Math.round(s.bins[k] / max * 100);
      html += '<div class="row" data-k="' + k + '"><span>' + labels[k] + '</span><div class="track"><i style="width:' + pct + '%"></i></div><span>' + s.bins[k] + "</span></div>";
    });
    html += "</div>";
    html += '<div class="note"><strong>Unofficial handicap estimate' +
      (s.handicap.index != null ? ": " + s.handicap.index : "") + ".</strong> ";
    if (s.handicap.index == null) html += escapeHtml(s.handicap.note || "");
    else {
      html += "Built from " + s.handicap.used + " of your last " + Math.min(20, s.handicap.available) +
        " 18-hole differentials (best ones), with a simple starting adjustment if you have only a few rounds. " +
        "This is not an official handicap index and is not issued by a golf association.";
    }
    html += " Scoring average treats a 9-hole score as doubled. FIR is fairways hit on par 4s and 5s. GIR is greens reached in regulation.</div>";
    $("view-stats").innerHTML = html;
  }

  function renderData() {
    $("view-data").innerHTML =
      "<h2>Export and import</h2>" +
      "<p class=\"muted\">Download everything as JSON, or a flat CSV of every hole. Import a file to merge rounds into this browser (existing IDs are skipped).</p>" +
      '<div class="row-btns">' +
      '<button type="button" class="btn primary" id="export-json">Export JSON</button>' +
      '<button type="button" class="btn" id="export-csv">Export CSV</button>' +
      "</div>" +
      '<label class="field">Import JSON or CSV<input type="file" id="import-file" accept=".json,.csv,application/json,text/csv"></label>' +
      '<p class="toast" id="data-toast">' + escapeHtml(ui.toast) + "</p>" +
      (state.rounds.length ? '<button type="button" class="btn danger" id="clear-all">Clear all rounds on this device</button>' : "") +
      (state.rounds.length ? "" : '<div class="row-btns"><button type="button" class="btn" id="data-sample">Load sample rounds</button></div>');
    ui.toast = "";
  }

  /* ---------- sample, export, import ---------- */

  function sampleHoles(courseId, teeName, scores, putts, firs, girs) {
    var c = byId(courseId);
    return c.holesData.map(function (h, i) {
      return {
        n: h.n,
        par: h.par,
        yards: h.yards[teeName],
        strokes: scores[i],
        putts: putts[i],
        fir: h.par <= 3 ? null : firs[i],
        gir: girs[i]
      };
    });
  }

  function loadSampleRounds() {
    if (state.rounds.length) return;
    var cedar = byId("cedar-hollow");
    var fox = byId("fox-creek");
    var oak = byId("oakridge-nine");
    var r1scores = [5,4,3,6,4,5,4,5,5, 4,3,5,6,4,5,3,5,5]; // 81, par 72, +9
    var r1putts  = [2,1,1,2,2,2,2,2,2, 2,2,2,2,1,2,1,2,2];
    var r1fir    = [0,1,0,1,1,0,0,1,0, 1,0,0,1,1,0,0,1,0].map(Boolean);
    var r1gir    = [0,1,1,0,1,0,0,1,0, 1,1,0,0,1,0,1,1,0].map(Boolean);
    var r2scores = [4,5,4,5,5,4,3,6,4, 5,4,4,5,4,4,4,6,4]; // 80, par 72, +8
    var r2putts  = [2,2,2,2,2,1,1,2,2, 2,2,1,2,2,2,2,2,1];
    var r2fir    = [1,0,0,1,0,1,0,1,1, 0,0,1,1,1,1,0,0,1].map(Boolean);
    var r2gir    = [1,0,0,1,0,1,1,0,1, 0,0,1,1,1,1,0,0,1].map(Boolean);
    var r3scores = [5,4,3,4,5,4,3,5,4, 4,3,5,5,4,3,4,4,5]; // 74, par 70, +4
    var r3putts  = [2,2,1,1,2,2,1,2,2, 2,1,2,2,2,1,2,1,2];
    var r3fir    = [0,1,0,1,1,0,0,1,1, 1,0,0,1,1,0,1,1,0].map(Boolean);
    var r3gir    = [0,1,1,1,0,1,1,1,1, 1,1,0,1,1,1,1,1,0].map(Boolean);
    var r4scores = [5,3,6,4,4,3,5,6,4]; // 40, par 36, +4
    var r4putts  = [2,1,2,2,2,1,2,2,2];
    var r4fir    = [0,0,1,1,1,0,0,1,1].map(Boolean);
    var r4gir    = [0,1,0,1,1,1,0,0,1].map(Boolean);

    function pack(id, date, course, tees, rating, slope, holes) {
      return {
        id: id, date: date, courseId: course.id, courseName: course.name, tees: tees,
        rating: rating, slope: slope, holes: holes, notes: "Sample round",
        createdAt: date + "T16:00:00"
      };
    }
    state.rounds = [
      pack("sample4", "2026-11-22", oak, "White", 35.2, 118, sampleHoles("oakridge-nine", "White", r4scores, r4putts, r4fir, r4gir)),
      pack("sample3", "2026-11-29", fox, "White", 69.1, 122, sampleHoles("fox-creek", "White", r3scores, r3putts, r3fir, r3gir)),
      pack("sample2", "2026-12-03", cedar, "White", 70.4, 124, sampleHoles("cedar-hollow", "White", r2scores, r2putts, r2fir, r2gir)),
      pack("sample1", "2026-12-06", cedar, "White", 70.4, 124, sampleHoles("cedar-hollow", "White", r1scores, r1putts, r1fir, r1gir))
    ];
    // Newest first
    state.rounds.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    saveState();
    showView(view === "play" ? "home" : view);
  }

  function download(filename, text, mime) {
    var blob = new Blob([text], { type: mime || "text/plain" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  }

  function exportJSON() {
    var payload = {
      exportedAt: new Date().toISOString(),
      app: "golf-tracker",
      rounds: state.rounds,
      customCourses: state.customCourses
    };
    download("golf-tracker-rounds.json", JSON.stringify(payload, null, 2), "application/json");
    ui.toast = "Downloaded JSON.";
    renderData();
  }

  function csvEscape(v) {
    var s = v == null ? "" : String(v);
    if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function exportCSV() {
    var cols = ["round_id","date","course","tees","rating","slope","hole","par","yards","strokes","putts","fir","gir"];
    var lines = [cols.join(",")];
    state.rounds.forEach(function (r) {
      r.holes.forEach(function (h) {
        lines.push([
          r.id, r.date, r.courseName, r.tees, r.rating, r.slope,
          h.n, h.par, h.yards, h.strokes, h.putts,
          h.fir == null ? "" : h.fir, h.gir == null ? "" : h.gir
        ].map(csvEscape).join(","));
      });
    });
    download("golf-tracker-rounds.csv", lines.join("\n"), "text/csv");
    ui.toast = "Downloaded CSV.";
    renderData();
  }

  function parseCSV(text) {
    var rows = [];
    var row = [], cell = "", i = 0, q = false;
    var s = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    while (i < s.length) {
      var ch = s[i];
      if (q) {
        if (ch === '"' && s[i + 1] === '"') { cell += '"'; i += 2; continue; }
        if (ch === '"') { q = false; i++; continue; }
        cell += ch; i++; continue;
      }
      if (ch === '"') { q = true; i++; continue; }
      if (ch === ",") { row.push(cell); cell = ""; i++; continue; }
      if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; i++; continue; }
      cell += ch; i++;
    }
    if (cell.length || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  function importPayload(text, filename) {
    var existing = {};
    state.rounds.forEach(function (r) { existing[r.id] = true; });
    var added = 0;
    if (/\.csv$/i.test(filename) || text.trim().indexOf("round_id") === 0) {
      var rows = parseCSV(text);
      if (!rows.length) throw new Error("empty");
      var header = rows[0].map(function (h) { return h.trim(); });
      var idx = {};
      header.forEach(function (h, i) { idx[h] = i; });
      if (idx.round_id == null || idx.hole == null) throw new Error("CSV needs round_id and hole columns.");
      var groups = {};
      rows.slice(1).forEach(function (row) {
        if (!row.length || row.every(function (c) { return !c; })) return;
        var id = row[idx.round_id];
        if (!id) return;
        if (!groups[id]) {
          groups[id] = {
            id: id,
            date: row[idx.date] || todayISO(),
            courseName: row[idx.course] || "Imported course",
            courseId: "custom",
            tees: row[idx.tees] || "White",
            rating: Number(row[idx.rating]) || 72,
            slope: Number(row[idx.slope]) || 113,
            holes: [],
            notes: "",
            createdAt: new Date().toISOString()
          };
        }
        function flag(v) {
          if (v === "" || v == null) return null;
          if (v === "true" || v === "TRUE" || v === "1") return true;
          if (v === "false" || v === "FALSE" || v === "0") return false;
          return null;
        }
        function num(v) { var n = Number(v); return v === "" || v == null || isNaN(n) ? null : n; }
        groups[id].holes.push({
          n: Number(row[idx.hole]) || groups[id].holes.length + 1,
          par: Number(row[idx.par]) || 4,
          yards: num(row[idx.yards]),
          strokes: num(row[idx.strokes]),
          putts: num(row[idx.putts]),
          fir: flag(row[idx.fir]),
          gir: flag(row[idx.gir])
        });
      });
      Object.keys(groups).forEach(function (id) {
        if (existing[id]) return;
        groups[id].holes.sort(function (a, b) { return a.n - b.n; });
        state.rounds.push(groups[id]);
        added += 1;
      });
    } else {
      var data = JSON.parse(text);
      var rounds = Array.isArray(data) ? data : (data.rounds || []);
      rounds.forEach(function (r) {
        if (!r || !r.id || existing[r.id] || !Array.isArray(r.holes)) return;
        state.rounds.push(r);
        added += 1;
      });
      if (data.customCourses && Array.isArray(data.customCourses)) {
        state.customCourses = state.customCourses.concat(data.customCourses);
      }
    }
    state.rounds.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    saveState();
    return added;
  }

  /* ---------- events ---------- */

  function onClick(e) {
    var t = e.target.closest("button, [data-open], [data-course]");
    if (!t) return;
    var id = t.id;
    if (t.getAttribute("data-view")) { showView(t.getAttribute("data-view")); return; }
    if (t.getAttribute("data-open")) { openRound(t.getAttribute("data-open"), 0); return; }
    if (t.getAttribute("data-course")) { ui.courseId = t.getAttribute("data-course"); renderNew(); return; }
    if (t.getAttribute("data-tee")) { ui.teeName = t.getAttribute("data-tee"); renderNew(); return; }

    if (id === "home-new" || id === "play-new") { showView("new"); return; }
    if (id === "load-sample" || id === "hist-sample" || id === "stats-sample" || id === "data-sample") { loadSampleRounds(); return; }
    if (id === "start-round") { startRound(); return; }
    if (id === "strokes-plus") { bump("strokes", 1); return; }
    if (id === "strokes-minus") { bump("strokes", -1); return; }
    if (id === "putts-plus") { bump("putts", 1); return; }
    if (id === "putts-minus") { bump("putts", -1); return; }
    if (id === "fir-btn") { toggleMark("fir"); return; }
    if (id === "gir-btn") { toggleMark("gir"); return; }
    if (id === "next-hole") {
      var r = currentRound();
      if (!r) return;
      if (ui.holeIndex >= r.holes.length - 1) showView("scorecard");
      else gotoHole(ui.holeIndex + 1);
      return;
    }
    if (id === "prev-hole") { gotoHole(ui.holeIndex - 1); return; }
    if (id === "open-card" || id === "open-card-2") { showView("scorecard"); return; }
    if (id === "card-back-play") { showView("play"); return; }
    if (id === "back-home" || id === "card-home") { showView("home"); return; }
    if (id === "export-json") { exportJSON(); return; }
    if (id === "export-csv") { exportCSV(); return; }
    if (id === "clear-all") {
      if (window.confirm("Delete every saved round on this device? This cannot be undone.")) {
        state.rounds = [];
        saveState();
        ui.toast = "All rounds cleared.";
        renderData();
        updateHeader();
      }
    }
  }

  function onChange(e) {
    var t = e.target;
    if (t.id === "round-date") ui.date = t.value;
    if (t.id === "custom-name") ui.customName = t.value;
    if (t.id === "rating") ui.rating = t.value;
    if (t.id === "slope") ui.slope = t.value;
    if (t.id === "hole-count") {
      ui.holeCount = Number(t.value);
      ui.customPars = defaultPars(ui.holeCount);
      renderNew();
    }
    if (t.getAttribute("data-par") != null) {
      var pars = ui.customPars || defaultPars(Number(ui.holeCount) || 18);
      pars[Number(t.getAttribute("data-par"))] = Stats.clamp(Number(t.value) || 4, 3, 6);
      ui.customPars = pars;
    }
    if (t.id === "import-file" && t.files && t.files[0]) {
      var file = t.files[0];
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var n = importPayload(String(reader.result), file.name);
          ui.toast = n ? ("Imported " + n + " new round" + (n === 1 ? "" : "s") + ".") : "No new rounds to import (IDs already present).";
        } catch (err) {
          ui.toast = "Could not import that file.";
        }
        renderData();
        updateHeader();
      };
      reader.readAsText(file);
    }
  }

  document.body.addEventListener("click", onClick);
  document.body.addEventListener("change", onChange);
  document.body.addEventListener("input", function (e) {
    if (e.target.id === "custom-name") ui.customName = e.target.value;
  });

  // Public hook used by the screenshot script.
  window.GolfApp = { loadSampleRounds: loadSampleRounds, showView: showView, openRound: openRound, startRound: startRound };

  showView("home");
})();
