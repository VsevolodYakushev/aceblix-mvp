/* Checks every question template over many seeds. Usage: node tools/test-content.js [seedsPerConcept] */
"use strict";
const K = require("../content.js");
const N = +process.argv[2] || 500;
let bad = 0, total = 0; const pos = [0, 0, 0, 0];
const fail = (m) => { if (bad++ < 40) console.log("FAIL", m); };

const ids = new Set(K.concepts.map((c) => c.id));
if (ids.size !== K.concepts.length) fail("duplicate concept id");
for (const c of K.concepts) {
  for (const p of c.pre) if (!ids.has(p)) fail(c.id + " unknown prerequisite " + p);
  if (K.anc[c.id].has(c.id)) fail(c.id + " depends on itself");
  if (!c.idea || !c.trap) fail(c.id + " has no lesson text");
}
/* numeric value of an option, to catch two options that are equal but written differently */
const val = (s) => {
  const t = s.replace(/−/g, "-").replace(/,/g, "").replace(/[$%°]/g, "").trim();
  let m;
  if (/^-?[\d.]+$/.test(t)) return +t;
  if ((m = /^(-?)\{(\d+)\/(\d+)\}$/.exec(t))) return (m[1] ? -1 : 1) * m[2] / m[3];
  if ((m = /^([\d.]*)√(\d+)$/.exec(t))) return (m[1] ? +m[1] : 1) * Math.sqrt(+m[2]);
  if ((m = /^(-?)\{(\d+)\/(\d+)\}π$/.exec(t))) return (m[1] ? -1 : 1) * m[2] / m[3] * Math.PI;
  if ((m = /^(\d*)π$/.exec(t))) return (m[1] ? +m[1] : 1) * Math.PI;
  return null;
};
for (const c of K.concepts) {
  const texts = new Set();
  for (let i = 0; i < N; i++) {
    const seed = (i * 104729 + 17) >>> 0, at = c.id + " seed " + seed;
    let it; try { it = K.make(c.id, seed); } catch (e) { fail(e.message); break; }
    total++; pos[it.a]++; texts.add(it.q + JSON.stringify(it.table));
    if (it.v !== true) fail(at + " key not confirmed: " + it.q + " -> " + it.o[it.a]);
    if (new Set(it.o).size !== 4) fail(at + " repeated options " + it.o);
    const vs = it.o.map(val);
    vs.forEach((x, j) => { if (j !== it.a && x !== null && vs[it.a] !== null && Math.abs(x - vs[it.a]) < 1e-9) fail(at + " second correct option: " + it.o.join(" | ")); });
    const all = [it.q, it.why, ...it.o].join(" ");
    if (/NaN|undefined|null|Infinity|\[object/.test(all)) fail(at + " broken text: " + all);
    if (/\+ −|− −|\b1x\b|[xyk] [+−] 0\b|\b0x/.test(all)) fail(at + " ugly algebra: " + all);
    if (JSON.stringify(K.make(c.id, seed)) !== JSON.stringify(it)) fail(at + " not reproducible");
  }
  if (texts.size < 12) fail(c.id + " only " + texts.size + " different questions");
}
const share = pos.map((p) => Math.round(p / total * 1000) / 10);
if (share.some((s) => s < 22 || s > 28)) fail("answer position is skewed: " + share);
console.log(`${K.concepts.length} concepts, ${K.concepts.reduce((n, c) => n + c.pre.length, 0)} direct links, ${total} items checked`);
console.log("correct option A/B/C/D, %:", share.join(" / "));
console.log(bad ? bad + " PROBLEMS" : "ALL PASSED");
process.exit(bad ? 1 : 0);
