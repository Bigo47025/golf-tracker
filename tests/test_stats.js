const assert = require("assert");
const { COURSES, totalYards } = require("../assets/js/courses.js");
const S = require("../assets/js/stats.js");

COURSES.forEach((c) => {
  const par = c.holesData.reduce((s, h) => s + h.par, 0);
  assert.strictEqual(par, c.par, c.name + " par");
  assert.strictEqual(c.holesData.length, c.holes, c.name + " holes");
  c.tees.forEach((t) => assert.ok(totalYards(c, t.name) > 0, c.name + " " + t.name));
});

const holes = Array.from({ length: 18 }, (_, i) => ({
  par: i % 9 === 2 || i % 9 === 6 ? 3 : i % 9 === 3 || i % 9 === 7 ? 5 : 4,
  strokes: 5, putts: 2, fir: true, gir: false
}));
assert.strictEqual(S.grossScore(holes), 90);
assert.deepStrictEqual(S.toPar(holes), { strokes: 90, par: 72, played: 18, rel: 18 });
assert.strictEqual(S.differential(90, 70.4, 124), 17.9);
assert.strictEqual(S.handicapIndex([18, 16]).index, null);
assert.strictEqual(S.handicapIndex([18, 16, 14, 15, 17, 13, 19, 12, 20, 11]).index, 12);

const cedar = [5,4,3,6,4,5,4,5,5, 4,3,5,6,4,5,3,5,5];
assert.strictEqual(cedar.reduce((s, n) => s + n, 0), 81);
console.log("test_stats.js ok");
