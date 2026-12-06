(function (root) {
  "use strict";

  // Unofficial estimate inspired by the World Handicap System idea:
  // a score differential from rating and slope, then an average of the
  // best recent differentials. This is not an official handicap index.

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  function netDoubleBogey(par, strokesReceived) {
    return par + 2 + (strokesReceived || 0);
  }

  function adjustedGross(holes, extrasPerHole) {
    extrasPerHole = extrasPerHole || 0;
    var total = 0;
    for (var i = 0; i < holes.length; i++) {
      var h = holes[i];
      if (h.strokes == null || h.strokes < 1) return null;
      var cap = netDoubleBogey(h.par, extrasPerHole);
      total += Math.min(h.strokes, cap);
    }
    return total;
  }

  function grossScore(holes) {
    var total = 0;
    for (var i = 0; i < holes.length; i++) {
      if (holes[i].strokes == null || holes[i].strokes < 1) return null;
      total += holes[i].strokes;
    }
    return total;
  }

  function toPar(holes) {
    var s = 0, p = 0, played = 0;
    holes.forEach(function (h) {
      if (h.strokes != null && h.strokes >= 1) {
        s += h.strokes;
        p += h.par;
        played += 1;
      }
    });
    return played ? { strokes: s, par: p, played: played, rel: s - p } : null;
  }

  function differential(adjusted, rating, slope) {
    if (adjusted == null || !rating || !slope) return null;
    return Math.round(((adjusted - rating) * 113 / slope) * 10) / 10;
  }

  // How many differentials to use, plus a starting adjustment, based on
  // the number of available 18-hole scores (simplified WHS-style table).
  function useTable(n) {
    if (n < 3) return null;
    if (n === 3) return { use: 1, adj: -2 };
    if (n === 4) return { use: 1, adj: -1 };
    if (n === 5) return { use: 1, adj: 0 };
    if (n === 6) return { use: 2, adj: -1 };
    if (n <= 8) return { use: 2, adj: 0 };
    if (n <= 11) return { use: 3, adj: 0 };
    if (n <= 14) return { use: 4, adj: 0 };
    if (n <= 16) return { use: 5, adj: 0 };
    if (n <= 18) return { use: 6, adj: 0 };
    if (n === 19) return { use: 7, adj: 0 };
    return { use: 8, adj: 0 };
  }

  function handicapIndex(diffs) {
    var vals = (diffs || []).filter(function (d) { return typeof d === "number" && !isNaN(d); });
    var rule = useTable(vals.length);
    if (!rule) return { index: null, used: 0, available: vals.length, note: "Play at least three 18-hole rounds for an estimate." };
    var best = vals.slice().sort(function (a, b) { return a - b; }).slice(0, rule.use);
    var avg = best.reduce(function (s, n) { return s + n; }, 0) / best.length;
    var idx = Math.round((avg + rule.adj) * 10) / 10;
    return { index: idx, used: best.length, available: vals.length, adj: rule.adj, best: best };
  }

  function holeResult(strokes, par) {
    if (strokes == null || strokes < 1) return null;
    var d = strokes - par;
    if (d <= -2) return "eagle+";
    if (d === -1) return "birdie";
    if (d === 0) return "par";
    if (d === 1) return "bogey";
    return "double+";
  }

  function summarize(rounds) {
    var completed = (rounds || []).filter(function (r) {
      return r.holes && toPar(r.holes) && toPar(r.holes).played === r.holes.length;
    });
    var scores = [];
    var putts = [];
    var firHit = 0, firAtt = 0, girHit = 0, girAtt = 0;
    var bins = { "eagle+": 0, birdie: 0, par: 0, bogey: 0, "double+": 0 };
    var diffs = [];
    var best = null;

    completed.forEach(function (r) {
      var tp = toPar(r.holes);
      var eighteenEq = r.holes.length === 9 ? tp.strokes * 2 : tp.strokes;
      scores.push(eighteenEq);
      if (r.holes.length === 18) {
        if (!best || tp.strokes < best.strokes) best = { strokes: tp.strokes, rel: tp.rel, date: r.date, course: r.courseName };
        var adj = adjustedGross(r.holes, 0);
        var diff = differential(adj, r.rating, r.slope);
        if (diff != null) diffs.push(diff);
      } else if (r.holes.length === 9 && (!best || (tp.strokes * 2) < (best.eighteenEq || 999))) {
        // keep 18-hole best preferred; only set nine if no 18 yet — handled below
      }
      var p = 0, pKnown = true;
      r.holes.forEach(function (h) {
        var res = holeResult(h.strokes, h.par);
        if (res) bins[res] += 1;
        if (h.putts == null || h.putts < 0) pKnown = false;
        else p += h.putts;
        if (h.par >= 4 && (h.fir === true || h.fir === false)) {
          firAtt += 1;
          if (h.fir === true) firHit += 1;
        }
        if (h.gir === true || h.gir === false) {
          girAtt += 1;
          if (h.gir === true) girHit += 1;
        }
      });
      if (pKnown) putts.push(r.holes.length === 9 ? p * 2 : p);
    });

    // Best 18-hole round; if only 9-hole rounds exist, skip official best or show 9-hole best separately
    if (!best) {
      completed.forEach(function (r) {
        if (r.holes.length !== 18) return;
        var tp = toPar(r.holes);
        if (!best || tp.strokes < best.strokes) best = { strokes: tp.strokes, rel: tp.rel, date: r.date, course: r.courseName };
      });
    }

    var avg = scores.length ? Math.round((scores.reduce(function (s, n) { return s + n; }, 0) / scores.length) * 10) / 10 : null;
    var puttAvg = putts.length ? Math.round((putts.reduce(function (s, n) { return s + n; }, 0) / putts.length) * 10) / 10 : null;
    var hc = handicapIndex(diffs.slice(-20));

    return {
      rounds: completed.length,
      scoringAverage: avg,
      scoringNote: "18-hole equivalent (9-hole scores are doubled).",
      bestRound: best,
      puttsPerRound: puttAvg,
      firPct: firAtt ? Math.round(firHit / firAtt * 1000) / 10 : null,
      girPct: girAtt ? Math.round(girHit / girAtt * 1000) / 10 : null,
      firHit: firHit, firAtt: firAtt, girHit: girHit, girAtt: girAtt,
      bins: bins,
      handicap: hc,
      differentials: diffs
    };
  }

  var api = {
    clamp: clamp,
    adjustedGross: adjustedGross,
    grossScore: grossScore,
    toPar: toPar,
    differential: differential,
    handicapIndex: handicapIndex,
    holeResult: holeResult,
    summarize: summarize,
    useTable: useTable
  };
  if (typeof module === "object" && module.exports) module.exports = api;
  root.GolfStats = api;
})(typeof self !== "undefined" ? self : this);
