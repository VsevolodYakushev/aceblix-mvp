(() => {
"use strict";
const BASE = "/aceblix-mvp";
const MODULES = { "./content.js": function (module, exports, require) {
/* AceBlix MVP content: 66 SAT Math concepts, prerequisite links, question templates, short lessons.
   Every item is original. Numbers are generated from a seed, the key is computed by code, and `v` re-checks the
   key in a second way (usually by substituting it back). Run `node tools/test-content.js` after any edit.
   Markup inside strings: {a/b} = fraction, x^2 or x^(n+1) = superscript. The client renders both. */
"use strict";

/* ---------- helpers ---------- */
const rng = (seed) => {
  let s = seed >>> 0;
  const f = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const i = (a, b) => a + Math.floor(f() * (b - a + 1));
  const nz = (a, b) => { let x; do x = i(a, b); while (x === 0); return x; };
  const p = (arr) => arr[i(0, arr.length - 1)];
  const sh = (arr) => { const a = arr.slice(); for (let k = a.length - 1; k > 0; k--) { const j = i(0, k); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  return { f, i, nz, p, sh };
};
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const num = (n) => { const r = Math.round(n * 1e6) / 1e6; const s = Math.abs(r) >= 1000 ? Math.abs(r).toLocaleString("en-US") : String(Math.abs(r)); return (r < 0 ? "−" : "") + s; };
const fr = (n, d) => { if (!d || !Number.isFinite(n)) return null; if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? num(n) : (n < 0 ? "−" : "") + "{" + Math.abs(n) + "/" + d + "}"; };
const sg = (n) => (n < 0 ? "− " + num(-n) : "+ " + num(n));                       // "+ 5" / "− 5"
const co = (k, v = "x") => (k === 1 ? v : k === -1 ? "−" + v : num(k) + v);        // "3x", "x", "−x"
const lin = (m, b, v = "x") => (m === 0 ? num(b) : b === 0 ? co(m, v) : co(m, v) + " " + sg(b));
const tm = (k, v) => (k === 0 ? "" : (k < 0 ? " − " : " + ") + (Math.abs(k) === 1 ? v : num(Math.abs(k)) + v));
const quad = (a, b, c) => co(a, "x^2") + tm(b, "x") + (c === 0 ? "" : " " + sg(c));
const pi = (n, d = 1) => { const s = fr(n, d); return s === null ? null : s === "1" ? "π" : s + "π"; };
const par = (n) => (n < 0 ? "(" + num(n) + ")" : num(n));
const eq = (a, b) => Math.abs(a - b) < 1e-9;
const D = { F: "Foundations", A: "Algebra", M: "Advanced Math", P: "Problem-Solving & Data Analysis", G: "Geometry & Trigonometry" };
const TRI = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];

const concepts = [];
/* C(id, domain, name, difficulty 1-3, prerequisites, idea, common mistake, generator) */
const C = (id, dom, name, d, pre, idea, trap, gen) => concepts.push({ id, dom, name, d, pre, idea, trap, gen });

/* ---------- Foundations ---------- */
C("f1", "F", "Order of operations", 1, [], "Work in this order: parentheses, powers, multiplication and division, then addition and subtraction.", "Adding before multiplying because the addition comes first on the page.", (r) => {
  const A = r.i(2, 12), B = r.i(2, 6), d = r.i(1, 5), c = d + r.i(2, 4), k = c - d;
  return { q: `What is the value of ${A} + ${B} × (${c} − ${d})^2?`, a: num(A + B * k * k), w: [(A + B) * k * k, A + (B * k) ** 2, A + B * (c * c - d * d)].map(num), why: `(${c} − ${d})^2 = ${k * k}. Then ${B} × ${k * k} = ${B * k * k}, and ${A} + ${B * k * k} = ${num(A + B * k * k)}.`, v: A + B * (c - d) ** 2 === A + B * k * k };
});
C("f2", "F", "Operations with negative numbers", 1, [], "Subtracting a negative is the same as adding. A product of two negatives is positive.", "Dropping one of the two minus signs.", (r) => {
  const A = r.i(3, 15), B = r.i(2, 7), c = r.i(2, 7), a = -A + B * c;
  return { q: `What is the value of −${A} − (−${B}) × ${c}?`, a: num(a), w: [-A - B * c, (-A + B) * c, A + B * c, -a].map(num), why: `(−${B}) × ${c} = −${B * c}. Subtracting −${B * c} means adding ${B * c}: −${A} + ${B * c} = ${num(a)}.`, v: -A - -B * c === a };
});
C("f3", "F", "Adding and subtracting fractions", 1, [], "Rewrite both fractions with a common denominator, then add the numerators only.", "Adding the denominators too.", (r) => {
  const [b, d] = r.p([[3, 4], [2, 5], [4, 6], [3, 8], [5, 6], [4, 5], [3, 7]]), a = r.i(1, b - 1), c = r.i(1, d - 1), n = a * d + c * b;
  return { q: `What is the value of {${a}/${b}} + {${c}/${d}}?`, a: fr(n, b * d), w: [fr(a + c, b + d), fr(a + c, b * d), fr(n, b + d), fr(n + 1, b * d)], why: `Use ${b * d} as a common denominator: {${a * d}/${b * d}} + {${c * b}/${b * d}} = {${n}/${b * d}}${gcd(n, b * d) > 1 ? " = " + fr(n, b * d) : ""}.`, v: eq(a / b + c / d, n / (b * d)) };
});
C("f4", "F", "Multiplying and dividing fractions", 1, ["f3"], "To divide by a fraction, multiply by its reciprocal.", "Flipping the first fraction instead of the second.", (r) => {
  const b = r.i(3, 9), a = r.i(1, b - 1), d = r.i(3, 9), c = r.i(1, d - 1);
  return { q: `What is the value of {${a}/${b}} ÷ {${c}/${d}}?`, a: fr(a * d, b * c), w: [fr(a * c, b * d), fr(b * c, a * d), fr(a * d, b + c), fr(a + d, b + c)], why: `Multiply by the reciprocal: {${a}/${b}} × {${d}/${c}} = {${a * d}/${b * c}}${gcd(a * d, b * c) > 1 ? " = " + fr(a * d, b * c) : ""}.`, v: eq((a / b) / (c / d), (a * d) / (b * c)) };
});
C("f5", "F", "Fractions, decimals and percents", 1, ["f4"], "Percent means “out of 100”. Divide the fraction, then multiply by 100.", "Moving the decimal point one place instead of two.", (r) => {
  const d = r.p([4, 5, 8, 20, 25, 40]), n = r.i(1, d - 1), a = 100 * n / d;
  return { q: `Which percent is equal to {${n}/${d}}?`, a: num(a) + "%", w: [a / 10, n / d, a * 2, 100 - a, a + 10].map((x) => num(x) + "%"), why: `${n} ÷ ${d} = ${num(n / d)}, and ${num(n / d)} × 100 = ${num(a)}%.`, v: eq(a / 100 * d, n), ok: gcd(n, d) === 1 };
});
C("f6", "F", "Distributive property", 1, ["f1", "f2"], "Multiply the number outside by every term inside the parentheses, including its sign.", "Multiplying only the first term.", (r) => {
  const A = r.i(2, 7), B = r.i(2, 6), c = r.i(2, 9);
  return { q: `Which expression is equivalent to −${A}(${B}x − ${c})?`, a: lin(-A * B, A * c), w: [lin(-A * B, -A * c), lin(-A * B, -c), lin(A * B, -A * c)], why: `−${A} × ${B}x = −${A * B}x and −${A} × (−${c}) = +${A * c}.`, v: -A * (B * 3 - c) === -A * B * 3 + A * c };
});
C("f7", "F", "Combining like terms", 1, ["f2"], "Add the x-terms together and the plain numbers together. Never mix the two groups.", "Combining an x-term with a plain number.", (r) => {
  const A = r.i(3, 12), B = r.i(1, 12), c = r.i(2, 9), d = r.i(1, 12);
  return { q: `Which expression is equivalent to ${A}x + ${B} − ${c}x − ${d}?`, a: lin(A - c, B - d), w: [lin(A + c, B - d), lin(A - c, B + d), co(A - c + B - d), lin(A + c, B + d)], why: `x-terms: ${A}x − ${c}x = ${lin(A - c, 0)}. Numbers: ${B} − ${d} = ${num(B - d)}.`, v: A * 5 + B - c * 5 - d === (A - c) * 5 + B - d, ok: A !== c && B !== d && A - c + B - d !== 0 };
});
C("f8", "F", "Powers of whole numbers", 1, ["f1"], "A power is repeated multiplication: 4^3 = 4 × 4 × 4.", "Multiplying the base by the exponent.", (r) => {
  const A = r.i(3, 6), m = r.i(2, 3), B = r.i(2, 4), n = r.i(2, 3), a = A ** m - B ** n;
  return { q: `What is the value of ${A}^${m} − ${B}^${n}?`, a: num(a), w: [A * m - B * n, A ** m + B ** n, (A - B) ** m, A ** m - B * n].map(num), why: `${A}^${m} = ${A ** m} and ${B}^${n} = ${B ** n}, so the difference is ${num(a)}.`, v: Array(m).fill(A).reduce((x, y) => x * y) - Array(n).fill(B).reduce((x, y) => x * y) === a };
});
C("f9", "F", "Simplifying square roots", 1, ["f8"], "Split off the largest perfect square: √(k^2 · s) = k√s.", "Moving the perfect square out without taking its root.", (r) => {
  const k = r.i(2, 7), s = r.p([2, 3, 5, 6, 7]), N = k * k * s;
  return { q: `Which expression is equivalent to √${N}?`, a: `${k}√${s}`, w: [`${k * k}√${s}`, `${s}√${k}`, `${k + 1}√${s}`, `${2 * k}√${s}`].filter((x) => !eq(parseInt(x) * Math.sqrt(+x.split("√")[1]), Math.sqrt(N))), why: `${N} = ${k * k} × ${s}, and √${k * k} = ${k}. So √${N} = ${k}√${s}.`, v: eq(k * Math.sqrt(s), Math.sqrt(N)) };
});
C("f10", "F", "Substituting values", 1, ["f1", "f2"], "Put the value in parentheses first, then follow the order of operations.", "Squaring a negative and keeping the minus sign.", (r) => {
  const A = r.i(2, 6), B = r.i(2, 5), c = r.i(2, 9), a = B * A * A + c * A;
  return { q: `If x = −${A}, what is the value of ${B}x^2 − ${c}x?`, a: num(a), w: [-B * A * A + c * A, B * A * A - c * A, (B * A) ** 2 + c * A, -B * A * A - c * A].map(num), why: `${B}(−${A})^2 = ${B * A * A} and −${c}(−${A}) = +${c * A}. The sum is ${num(a)}.`, v: ((x) => B * x * x - c * x)(-A) === a };
});

/* ---------- Algebra ---------- */
C("a1", "A", "Two-step linear equations", 1, ["f2", "f10"], "Undo the addition first, then undo the multiplication. Do the same thing to both sides.", "Adding the constant instead of subtracting it.", (r) => {
  const x = r.nz(-9, 9), A = r.i(2, 9), B = r.nz(-12, 12), c = A * x + B;
  return { q: `If ${lin(A, B)} = ${num(c)}, what is the value of x?`, a: num(x), w: [fr(c + B, A), num(-x), num(c - B), num(x + 1)], why: `${B > 0 ? "Subtract " + B + " from" : "Add " + -B + " to"} both sides: ${co(A)} = ${num(c - B)}. Divide by ${A}: x = ${num(x)}.`, v: A * x + B === c };
});
C("a2", "A", "Equations with parentheses", 2, ["a1", "f6", "f7"], "Distribute, collect the x-terms on one side, then solve the two-step equation.", "Forgetting to multiply the second term in the parentheses.", (r) => {
  const x = r.nz(-8, 9), A = r.i(3, 7), B = r.i(2, 8), c = r.i(1, A - 1), d = A * (x - B) - c * x;
  return { q: `If ${A}(x − ${B}) = ${lin(c, d)}, what is the value of x?`, a: num(x), w: [fr(d + B, A - c), fr(d - A * B, A - c), fr(d + A * B, A + c), num(-x), num(x + 2)], why: `Distribute: ${A}x − ${A * B} = ${lin(c, d)}. Collect terms: ${co(A - c)} = ${num(d + A * B)}, so x = ${num(x)}.`, v: A * (x - B) === c * x + d };
});
C("a3", "A", "Variables on both sides", 1, ["a1", "f7"], "Move every x-term to one side and every number to the other.", "Adding the x-coefficients instead of subtracting them.", (r) => {
  const x = r.nz(-9, 9), c = r.i(1, 6), A = c + r.i(2, 6), B = r.nz(-12, 12), d = (A - c) * x + B;
  return { q: `If ${lin(A, B)} = ${lin(c, d)}, what is the value of x?`, a: num(x), w: [fr(d - B, A + c), fr(d + B, A - c), num(-x), num(x + 1)], why: `Subtract ${co(c)}: ${lin(A - c, B)} = ${num(d)}. Then ${co(A - c)} = ${num(d - B)} and x = ${num(x)}.`, v: A * x + B === c * x + d };
});
C("a4", "A", "Equations with fractions", 2, ["a1", "f4"], "Isolate the fraction term, then multiply both sides by its reciprocal.", "Multiplying by the fraction instead of its reciprocal.", (r) => {
  const b = r.p([3, 4, 5, 7]), a = r.p([2, 3, 4, 5, 6].filter((z) => gcd(z, b) === 1)), k = r.i(1, 6), x = b * k, c = r.i(1, 9), d = a * k - c;
  return { q: `If {${a}/${b}}x − ${c} = ${num(d)}, what is the value of x?`, a: num(x), w: [fr((d + c) * a, b), fr((d - c) * b, a), num((d + c) * b), num(d + c), num(x + b)], why: `Add ${c}: {${a}/${b}}x = ${d + c}. Multiply by {${b}/${a}}: x = ${x}.`, v: eq(a / b * x - c, d) };
});
C("a5", "A", "Writing equations from words", 1, ["a1"], "A fixed amount plus a rate times a quantity equals the total.", "Dividing the total by the rate and ignoring the fixed amount.", (r) => {
  const n = r.i(4, 15), M = r.p([8, 12, 15, 18, 20, 25]), F = r.p([20, 30, 35, 40, 50]), T = F + M * n;
  const t = r.p([`A gym charges a $${F} joining fee plus $${M} per month. A member has paid $${T} in total. For how many months has the member belonged to the gym?`, `A repair shop charges a $${F} inspection fee plus $${M} per hour of work. The total bill was $${T}. How many hours of work were billed?`, `A phone plan costs $${F} to activate and $${M} each month. After how many months is the total cost $${T}?`]);
  return { q: t, a: num(n), w: [n + 1, n - 1, Math.round(T / M) + 1, Math.round(T / (F + M)), n + 3].map(num), why: `${F} + ${M}n = ${T}, so ${M}n = ${T - F} and n = ${n}.`, v: F + M * n === T };
});
C("a6", "A", "Slope from two points", 1, ["f2", "f4"], "Slope is the change in y divided by the change in x, taken in the same order.", "Putting the change in x on top.", (r) => {
  const x1 = r.i(-5, 4), y1 = r.i(-6, 6), dx = r.i(1, 6), dy = r.nz(-9, 9), x2 = x1 + dx, y2 = y1 + dy;
  return { q: `What is the slope of the line through (${num(x1)}, ${num(y1)}) and (${num(x2)}, ${num(y2)})?`, a: fr(dy, dx), w: [fr(dx, dy), fr(-dy, dx), fr(y1 + y2, x1 + x2), fr(-dx, dy)], why: `Change in y: ${num(y2)} − ${par(y1)} = ${num(dy)}. Change in x: ${num(x2)} − ${par(x1)} = ${dx}. Slope = ${fr(dy, dx)}.`, v: eq(y1 + (dy / dx) * (x2 - x1), y2) };
});
C("a7", "A", "Slope-intercept form", 1, ["a6", "f10"], "In y = mx + b, m is the slope and b is the y-value where the line crosses the y-axis.", "Swapping the slope and the intercept.", (r) => {
  const m = r.nz(-5, 6), b = r.nz(-9, 9), k = r.i(2, 7), a = m * k + b;
  return { q: `A line has slope ${num(m)} and passes through (0, ${num(b)}). What is the y-coordinate of the point on the line where x = ${k}?`, a: num(a), w: [b * k + m, m * k - b, m * (k + b), m * k].map(num), why: `The equation is y = ${lin(m, b)}. At x = ${k}, y = ${num(m * k)} ${sg(b)} = ${num(a)}.`, v: eq((a - b) / k, m) };
});
C("a8", "A", "Meaning of slope and intercept", 1, ["a7"], "The number multiplied by the variable is the change per unit. The number alone is the starting value.", "Reading the starting value as the rate.", (r) => {
  const A = r.i(3, 18), B = r.i(20, 90), s = r.f() < 0.5;
  const [f, rate, start, tot, cnt] = r.p([
    [`C(t) = ${A}t + ${B} gives the cost, in dollars, of renting a bike for t hours`, "The cost added for each extra hour", "The cost before any hours are added", "The total cost for t hours", "The number of hours the bike is rented"],
    [`h(t) = ${A}t + ${B} gives the height, in centimeters, of a plant t weeks after it was bought`, "The growth in height each week", "The height when the plant was bought", "The height after t weeks", "The number of weeks since it was bought"],
    [`S(t) = ${A}t + ${B} gives the amount, in dollars, in an account after t weeks`, "The amount added each week", "The amount in the account at the start", "The amount after t weeks", "The number of weeks of saving"]]);
  return { q: `The function ${f}. What does the number ${s ? A : B} represent?`, a: s ? rate : start, w: [s ? start : rate, tot, cnt], why: s ? `${A} multiplies t, so the value rises by ${A} each time t goes up by 1.` : `When t = 0 the value is ${B}, so ${B} is the starting value.`, v: s ? (A * 6 + B) - (A * 5 + B) === A : A * 0 + B === B };
});
C("a9", "A", "Equation of a line through a point", 2, ["a7", "a1"], "Put the slope and the point into y = mx + b and solve for b.", "Using the y-coordinate of the point as the intercept.", (r) => {
  const m = r.nz(-5, 5), x1 = r.nz(-5, 5), y1 = r.i(-8, 8), b = y1 - m * x1, L = (k, c) => "y = " + lin(k, c);
  return { q: `Which equation represents the line that has slope ${num(m)} and passes through (${num(x1)}, ${num(y1)})?`, a: L(m, b), w: [L(m, y1), L(m, y1 + m * x1), L(-m, y1 + m * x1), L(m, x1), L(m, b + 1)].filter((z) => z !== L(m, b)), why: `${num(y1)} = ${num(m)} × ${par(x1)} + b, so b = ${num(b)}.`, v: m * x1 + b === y1, ok: !(-m * x1 + (y1 + m * x1) === y1 && L(-m, y1 + m * x1) === L(m, b)) };
});
C("a10", "A", "Parallel and perpendicular lines", 2, ["a6", "f4"], "Parallel lines have equal slopes. Perpendicular slopes are opposite reciprocals.", "Flipping the fraction but keeping the sign.", (r) => {
  const b = r.i(2, 7), a = r.p([1, 2, 3, 4, 5].filter((z) => z !== b && gcd(z, b) === 1)), s = r.p([1, -1]), c = r.nz(-9, 9), n = a * s;
  return { q: `Line k has equation y = ${fr(n, b)}x ${sg(c)}. Line n is perpendicular to line k. What is the slope of line n?`, a: fr(-b, n), w: [fr(b, n), fr(-n, b), fr(n, b)], why: `The slope of k is ${fr(n, b)}. Flip it and change the sign: ${fr(-b, n)}.`, v: eq((n / b) * (-b / n), -1) };
});
C("a11", "A", "Intercepts in standard form", 1, ["a7", "a1"], "For the x-intercept set y = 0. For the y-intercept set x = 0.", "Finding the y-intercept when the x-intercept is asked.", (r) => {
  const A = r.i(2, 9), B = r.i(2, 9), k = r.i(1, 6), c = A * B * k;
  return { q: `The graph of ${A}x + ${B}y = ${c} crosses the x-axis at (p, 0). What is the value of p?`, a: num(B * k), w: [A * k, -B * k, c, A + B, B * k + A].map(num), why: `Set y = 0: ${A}x = ${c}, so x = ${B * k}.`, v: A * (B * k) + B * 0 === c };
});
C("a12", "A", "Linear inequalities", 2, ["a1"], "Solve it like an equation, but reverse the sign when you multiply or divide by a negative.", "Not reversing the inequality sign.", (r) => {
  const t = r.nz(-8, 8), A = r.i(2, 7), B = r.nz(-12, 12), c = B - A * t;
  return { q: `Which inequality describes all solutions to ${lin(-A, B)} > ${num(c)}?`, a: `x < ${num(t)}`, w: [`x > ${num(t)}`, `x < ${num(-t)}`, `x > ${num(-t)}`], why: `−${A}x > ${num(c - B)}. Dividing by −${A} reverses the sign: x < ${num(t)}.`, v: -A * (t - 1) + B > c && !(-A * (t + 1) + B > c) && !(-A * t + B > c) };
});
C("a13", "A", "Systems by substitution", 2, ["a2", "a7"], "Replace one variable with an equal expression so only one variable is left.", "Solving for one variable and giving the other.", (r) => {
  const x = r.nz(-6, 8), M = r.i(2, 5), B = r.nz(-8, 8), y = M * x + B, A = r.i(1, 5), c = A * x + y;
  return { q: `y = ${lin(M, B)} and ${co(A)} + y = ${num(c)}. What is the value of x?`, a: num(x), w: [num(y), fr(c + B, A + M), num(-x), num(c - B), num(x + 1)], why: `Substitute: ${co(A)} + ${lin(M, B)} = ${num(c)}, so ${co(A + M)} = ${num(c - B)} and x = ${num(x)}.`, v: M * x + B === y && A * x + y === c };
});
C("a14", "A", "Systems by elimination", 2, ["a3", "f7"], "Add or subtract the equations so one variable disappears.", "Adding the left sides but not the right sides.", (r) => {
  const x = r.nz(-7, 8), y = r.nz(-7, 8), A = r.i(2, 6), B = r.i(1, 5), c = r.i(1, 6), e = A * x + B * y, f = c * x - B * y;
  return { q: `${co(A)} + ${co(B, "y")} = ${num(e)} and ${co(c)} − ${co(B, "y")} = ${num(f)}. What is the value of x?`, a: num(x), w: [num(y), num(x + y), num(-x), fr(e, A + c), num(e + f)], why: `Add the equations: ${co(A + c)} = ${num(e + f)}, so x = ${num(x)}.`, v: A * x + B * y === e && c * x - B * y === f };
});
C("a15", "A", "Systems with no solution", 3, ["a14", "a10"], "A system has no solution when the x and y coefficients are proportional but the constants are not (parallel lines).", "Matching the coefficients without using the multiplier.", (r) => {
  const k = r.i(2, 9), B = r.i(2, 7), t = r.i(2, 4), c = r.i(1, 9), f = c * t + r.i(1, 6);
  return { q: `kx + ${B}y = ${c} and ${k * t}x + ${B * t}y = ${f}. The system has no solution. What is the value of k?`, a: num(k), w: [k * t, k * t * t, -k, k + t, k * t - B].map(num), why: `${B * t} is ${t} times ${B}, so ${k * t} must be ${t} times k. That gives k = ${k}. The constants do not follow the same ratio, so the lines are parallel.`, v: k * (B * t) === k * t * B && c * t !== f };
});
C("a16", "A", "Word problems with two unknowns", 2, ["a14", "a5"], "Write one equation for the count and one for the money, then solve the system.", "Answering with the other quantity.", (r) => {
  const A = r.i(9, 16), B = r.i(4, 8), x = r.i(8, 30), y = r.i(8, 30), N = x + y, T = A * x + B * y;
  return { q: `A theater sold ${N} tickets for a total of $${num(T)}. Adult tickets cost $${A} and student tickets cost $${B}. How many adult tickets were sold?`, a: num(x), w: [y, x + 2, x - 3, Math.round(T / (A + B)), x + 5].map(num), why: `If all ${N} were student tickets, the total would be $${num(B * N)}. The extra $${num(T - B * N)} comes from $${A - B} per adult ticket: ${num(T - B * N)} ÷ ${A - B} = ${x}.`, v: A * x + B * (N - x) === T, ok: x !== y };
});

/* ---------- Advanced Math ---------- */
C("m1", "M", "Exponent rules", 2, ["f8"], "Same base: add exponents to multiply, subtract them to divide, multiply them for a power of a power.", "Multiplying exponents when the powers are multiplied.", (r) => {
  const a = r.i(3, 9), b = r.i(2, 8), c = r.i(2, 6), n = a + b - c, X = (k) => `x^(${k})`;
  return { q: `For x ≠ 0, which expression is equivalent to {x^${a} · x^${b}/x^${c}}?`, a: X(n), w: [X(a * b - c), X(a + b + c), X(a * b), X(n + 1)], why: `Add, then subtract: ${a} + ${b} − ${c} = ${n}.`, v: eq(1.1 ** a * 1.1 ** b / 1.1 ** c, 1.1 ** n), ok: n > 1 };
});
C("m2", "M", "Rational exponents", 2, ["m1", "f9"], "The denominator of the exponent is a root and the numerator is a power.", "Multiplying the base by the fraction.", (r) => {
  const k = r.i(2, 5), n = r.i(2, 3), m = r.p(n === 2 ? [3] : [2, 4]), N = k ** n, a = k ** m;
  return { q: `What is the value of ${N}^(${m}/${n})?`, a: num(a), w: [fr(N * m, n), num(k * m), num(k ** (m + 1)), num(N * m), num(a + k)], why: `${n === 2 ? "√" : "The cube root of "}${N} ${n === 2 ? "= " : "is "}${k}, and ${k}^${m} = ${num(a)}.`, v: Math.abs(Math.pow(N, m / n) - a) < 1e-6 };
});
C("m3", "M", "Multiplying binomials", 1, ["f6", "f7"], "Multiply each term of the first binomial by each term of the second, then combine.", "Leaving out the two middle products.", (r) => {
  const a = r.nz(-9, 9), b = r.nz(-9, 9);
  return { q: `Which expression is equivalent to (${lin(1, a)})(${lin(1, b)})?`, a: quad(1, a + b, a * b), w: [quad(1, 0, a * b), quad(1, a * b, a + b), quad(1, a + b, -a * b), quad(1, -(a + b), a * b)], why: `The x-terms add to ${co(a + b)} and the constants multiply to ${num(a * b)}.`, v: (7 + a) * (7 + b) === 49 + (a + b) * 7 + a * b, ok: a + b !== 0 };
});
C("m4", "M", "Factoring trinomials", 2, ["m3"], "Find two numbers that multiply to the constant and add to the middle coefficient.", "Finding the right numbers with the wrong signs.", (r) => {
  const p = r.nz(-9, 9), q = r.nz(-9, 9), b = p + q, c = p * q, F = (z) => lin(1, z);
  return { q: `Which of the following is a factor of ${quad(1, b, c)}?`, a: F(p), w: [F(-p), F(-q), F(b), F(p + 1), F(-b)].filter((z) => z !== F(p) && z !== F(q) && z !== "x"), why: `${num(p)} and ${num(q)} multiply to ${num(c)} and add to ${num(b)}, so it factors as (${F(p)})(${F(q)}).`, v: p * p - b * p + c === 0, ok: b !== 0 && p !== q };
});
C("m5", "M", "Difference of squares", 2, ["m3"], "A^2 − B^2 = (A − B)(A + B).", "Writing it as (A − B)^2.", (r) => {
  const A = r.i(2, 7), B = r.i(2, 9);
  return { q: `Which expression is equivalent to ${A * A}x^2 − ${B * B}?`, a: `(${A}x − ${B})(${A}x + ${B})`, w: [`(${A}x − ${B})^2`, `(${A * A}x − ${B})(x + ${B})`, `(${A}x − ${B * B})(${A}x + 1)`], why: `${A * A}x^2 = (${A}x)^2 and ${B * B} = ${B}^2, so it is (${A}x − ${B})(${A}x + ${B}).`, v: (A * 3 - B) * (A * 3 + B) === A * A * 9 - B * B, ok: gcd(A, B) === 1 };
});
C("m6", "M", "Solving quadratics by factoring", 2, ["m4", "a1"], "Set the equation equal to 0, factor it, then set each factor equal to 0.", "Reading the numbers in the factors as the solutions.", (r) => {
  const s = r.nz(-9, 8), t = r.nz(-9, 9), hi = Math.max(s, t), lo = Math.min(s, t);
  return { q: `What is the greater solution to ${quad(1, -(s + t), s * t)} = 0?`, a: num(hi), w: [lo, -lo, -hi].map(num), why: `It factors as (${lin(1, -lo)})(${lin(1, -hi)}) = 0, so x = ${num(lo)} or x = ${num(hi)}. The greater one is ${num(hi)}.`, v: hi * hi - (s + t) * hi + s * t === 0 && lo < hi, ok: s !== t && s !== -t };
});
C("m7", "M", "Discriminant: number of solutions", 3, ["m6", "f9"], "Look at b^2 − 4ac: positive means two real solutions, zero means one, negative means none.", "Forgetting the sign of 4ac when c is negative.", (r) => {
  const kind = r.i(0, 2); let A, B, c;
  if (kind === 1) { const k = r.nz(-6, 6); A = r.i(1, 3); B = 2 * k * A; c = A * k * k; } else if (kind === 0) { A = r.i(1, 4); B = r.nz(-4, 4); c = r.i(4, 9); } else { A = r.i(1, 4); B = r.nz(-9, 9); c = -r.i(1, 9); }
  const d = B * B - 4 * A * c, names = ["Zero", "Exactly one", "Exactly two", "Infinitely many"], i = d > 0 ? 2 : d === 0 ? 1 : 0;
  return { q: `How many distinct real solutions does ${quad(A, B, c)} = 0 have?`, a: names[i], w: names.filter((_, k) => k !== i), why: `b^2 − 4ac = ${par(B)}^2 − 4(${A})(${num(c)}) = ${num(d)}, which is ${d > 0 ? "positive" : d === 0 ? "zero" : "negative"}.`, v: i === kind };
});
C("m8", "M", "Vertex of a parabola", 2, ["m3", "m6"], "The x-coordinate of the vertex of y = ax^2 + bx + c is −{b/2a}.", "Leaving out the minus sign.", (r) => {
  const h = r.nz(-6, 6), A = r.p([1, 2, 3, -1, -2]), B = -2 * A * h, c = r.nz(-9, 9);
  return { q: `What is the x-coordinate of the vertex of the graph of y = ${quad(A, B, c)}?`, a: num(h), w: [-h, 2 * h, B, c].map(num), why: `−b ÷ 2a = ${num(-B)} ÷ ${num(2 * A)} = ${num(h)}.`, v: eq(A * (h + 1) ** 2 + B * (h + 1), A * (h - 1) ** 2 + B * (h - 1)) };
});
C("m9", "M", "Minimum and maximum of a quadratic", 3, ["m8"], "Rewrite as a(x − h)^2 + k. The minimum or maximum value is k.", "Giving the x-value where the minimum happens.", (r) => {
  const h = r.nz(-7, 7), k = r.nz(-12, 12), b = -2 * h, c = h * h + k;
  return { q: `What is the minimum value of f(x) = ${quad(1, b, c)}?`, a: num(k), w: [c, h, c + h * h, -k].map(num), why: `f(x) = (${lin(1, -h)})^2 ${sg(k)}. The square is never below 0, so the minimum is ${num(k)}.`, v: h * h + b * h + c === k && (h + 1) ** 2 + b * (h + 1) + c > k, ok: h !== k };
});
C("m10", "M", "Sum and product of solutions", 3, ["m6"], "For ax^2 + bx + c = 0 the solutions add to −{b/a} and multiply to {c/a}.", "Using b over a without the minus sign.", (r) => {
  const A = r.i(2, 5), B = r.nz(-12, 12), c = -r.i(1, 12), d = B * B - 4 * A * c;
  return { q: `What is the sum of the solutions to ${quad(A, B, c)} = 0?`, a: fr(-B, A), w: [fr(B, A), fr(c, A), fr(-c, A), fr(-B, 2 * A)], why: `The sum is −b ÷ a = ${num(-B)} ÷ ${A} = ${fr(-B, A)}.`, v: eq((-B + Math.sqrt(d)) / (2 * A) + (-B - Math.sqrt(d)) / (2 * A), -B / A) };
});
C("m11", "M", "Function notation", 1, ["f10", "a1"], "f(3) means: replace x with 3. If f(x) = 10 is given, solve for x instead.", "Plugging the output in as the input.", (r) => {
  const A = r.i(2, 9), B = r.nz(-9, 9), x = r.nz(-8, 9), c = A * x + B;
  return { q: `The function f is defined by f(x) = ${lin(A, B)}. For what value of x is f(x) = ${num(c)}?`, a: num(x), w: [num(A * c + B), fr(c + B, A), num(-x), num(c - B), num(x + 1)], why: `Solve ${lin(A, B)} = ${num(c)}: ${co(A)} = ${num(c - B)}, so x = ${num(x)}.`, v: A * x + B === c };
});
C("m12", "M", "Shifted functions", 2, ["m11"], "g(x) = f(x + h): add h to the input first, then apply f.", "Adding h to the output instead of the input.", (r) => {
  const A = r.i(2, 6), B = r.nz(-9, 9), h = r.nz(-5, 5), t = r.i(1, 7), a = A * (t + h) + B;
  return { q: `f(x) = ${lin(A, B)} and g(x) = f(${lin(1, h)}). What is the value of g(${t})?`, a: num(a), w: [A * t + B + h, A * (t - h) + B, A * t + B, a + A].map(num), why: `g(${t}) = f(${num(t + h)}) = ${A} × ${par(t + h)} ${sg(B)} = ${num(a)}.`, v: ((x) => A * x + B)(t + h) === a };
});
C("m13", "M", "Exponential growth and decay", 2, ["m1", "p3"], "Amount after t periods = start × (1 ± rate)^t.", "Using the rate itself as the base.", (r) => {
  const P = r.i(2, 40) * 50, p = r.p([3, 4, 5, 6, 8, 12, 15]), up = r.f() < 0.5, b = (100 + (up ? p : -p)) / 100;
  const s = up ? `A town has ${num(P)} residents, and the number grows by ${p}% each year.` : `A machine is worth $${num(P)}, and its value falls by ${p}% each year.`, E = (z) => `${num(P)}(${num(z)})^t`;
  return { q: `${s} Which expression gives the ${up ? "number of residents" : "value, in dollars,"} after t years?`, a: E(b), w: [E(p / 100), E((100 - (up ? p : -p)) / 100), `${num(P)} ${up ? "+" : "−"} ${num(P * p / 100)}t`], why: `Each year ${up ? 100 + p : 100 - p}% is left, so multiply by ${num(b)} every year.`, v: eq(P * b, P + (up ? 1 : -1) * P * p / 100) };
});
C("m14", "M", "Rational equations", 2, ["a4", "a2"], "Multiply both sides by the denominator, then solve the linear equation.", "Forgetting the number subtracted in the denominator.", (r) => {
  const c = r.i(2, 9), k = r.i(2, 9), B = r.i(1, 9), A = c * k, x = B + k;
  return { q: `If {${A}/x − ${B}} = ${c}, what is the value of x?`, a: num(x), w: [k, k - B, B - k, A - B, x + 1].map(num), why: `${A} = ${c}(x − ${B}), so x − ${B} = ${k} and x = ${x}.`, v: eq(A / (x - B), c) };
});
C("m15", "M", "Radical equations", 2, ["f9", "a1"], "Isolate the square root, square both sides, then check the answer in the original equation.", "Squaring only one side.", (r) => {
  const B = r.i(3, 11), A = r.nz(-15, 15), x = B * B - A;
  return { q: `If √(${lin(1, A)}) = ${B}, what is the value of x?`, a: num(x), w: [B - A, B * B + A, 2 * B - A, (B - A) ** 2].map(num), why: `Square both sides: ${lin(1, A)} = ${B * B}, so x = ${num(x)}.`, v: eq(Math.sqrt(x + A), B) };
});
C("m16", "M", "Factors and zeros of polynomials", 3, ["m6", "m11"], "If x − r is a factor of p(x), then p(r) = 0.", "Substituting −r instead of r.", (r) => {
  const t = r.nz(-6, 6), b = r.nz(-9, 9), k = -(t * t + b * t);
  return { q: `If ${lin(1, -t)} is a factor of x^2${tm(b, "x")} + k, where k is a constant, what is the value of k?`, a: num(k), w: [-k, -(t * t - b * t), t * t - b * t, t + b].map(num), why: `The expression must be 0 at x = ${num(t)}: ${t * t} ${sg(b * t)} + k = 0, so k = ${num(k)}.`, v: t * t + b * t + k === 0, ok: k !== 0 };
});
C("m17", "M", "Line and parabola systems", 3, ["m6", "a13"], "Set the two expressions for y equal, move everything to one side, and solve the quadratic.", "Ignoring the line when forming the quadratic.", (r) => {
  const s = r.nz(-6, 6), t = r.nz(-6, 7), hi = Math.max(s, t), lo = Math.min(s, t), m = r.nz(-4, 4), d = r.nz(-6, 6), b = m - (s + t), c = d + s * t;
  return { q: `The graphs of y = ${quad(1, b, c)} and y = ${lin(m, d)} meet at two points. What is the greater of the two x-coordinates?`, a: num(hi), w: [lo, -lo, -hi].map(num), why: `Set them equal: ${quad(1, -(s + t), s * t)} = 0. The solutions are ${num(lo)} and ${num(hi)}.`, v: hi * hi + b * hi + c === m * hi + d && lo * lo + b * lo + c === m * lo + d, ok: s !== t && s !== -t };
});

/* ---------- Problem-Solving & Data Analysis ---------- */
C("p1", "P", "Ratios and proportions", 1, ["f4", "a1"], "Equal ratios scale by the same factor. Find the factor, then multiply.", "Adding the same amount instead of multiplying.", (r) => {
  const a = r.i(2, 7), b = r.i(2, 9), k = r.i(3, 9);
  return { q: `A paint mix uses ${a} cups of blue for every ${b} cups of white. How many cups of white are needed with ${a * k} cups of blue?`, a: num(b * k), w: [num(a * k + b - a), fr(a * a * k, b), num(b + k), num(a * k * b), num(b * k + b)], why: `${a * k} is ${k} times ${a}, so multiply ${b} by ${k}: ${b * k}.`, v: eq(a / b, (a * k) / (b * k)), ok: a !== b };
});
C("p2", "P", "Percent of a number", 1, ["f5"], "Turn the percent into a decimal and multiply.", "Dividing by the percent.", (r) => {
  const p = r.i(1, 19) * 5, N = r.i(2, 25) * 20, a = p * N / 100;
  return { q: `What is ${p}% of ${N}?`, a: num(a), w: [N - a, a * 10, a / 10, N + p, a + p].map(num), why: `${num(p / 100)} × ${N} = ${num(a)}.`, v: eq(a / N * 100, p), ok: p !== 50 };
});
C("p3", "P", "Percent change", 1, ["p2"], "Percent change = change ÷ original value × 100.", "Dividing by the new value.", (r) => {
  const p = r.i(1, 15) * 5, A = r.i(2, 15) * 20, up = r.f() < 0.6, B = A * (100 + (up ? p : -p)) / 100, ch = Math.abs(B - A);
  return { q: `The price of a jacket ${up ? "rises" : "falls"} from $${A} to $${num(B)}. What is the percent ${up ? "increase" : "decrease"}?`, a: p + "%", w: [Math.round(ch / B * 1000) / 10, ch, Math.round(B / A * 1000) / 10, p + 5, p + 10].map((z) => num(z) + "%"), why: `The change is $${num(ch)}. ${num(ch)} ÷ ${A} = ${num(ch / A)}, which is ${p}%.`, v: eq(A + (up ? 1 : -1) * A * p / 100, B) };
});
C("p4", "P", "Finding the original amount", 2, ["p3", "a1"], "Write: original × (1 − discount) = sale price. Then divide.", "Adding the percent back to the sale price.", (r) => {
  const p = r.p([10, 15, 20, 25, 30, 40]), O = r.i(2, 15) * 20, S = O * (100 - p) / 100, $ = (z) => "$" + num(Math.round(z * 100) / 100);
  return { q: `After a ${p}% discount, a pair of shoes costs ${$(S)}. What was the original price?`, a: $(O), w: [$(S * (100 + p) / 100), $(S + p), $(S * (100 - p) / 100), $(O + 10)], why: `${100 - p}% of the original is ${$(S)}. ${num(S)} ÷ ${num((100 - p) / 100)} = ${O}.`, v: eq(O - O * p / 100, S) };
});
C("p5", "P", "Unit rates and conversions", 1, ["p1"], "Convert to the same unit first, then scale the rate.", "Mixing minutes and hours.", (r) => {
  const m = r.p([2, 3, 4, 5, 6, 10]), n = r.i(3, 25), h = r.i(2, 6), a = n * 60 * h / m;
  return { q: `A machine fills ${n} bottles every ${m} minutes. At this rate, how many bottles does it fill in ${h} hours?`, a: num(a), w: [n * m * h, n * h, n * 60 * h, a / 2, a + 60].map(num), why: `${h} hours = ${60 * h} minutes, which is ${60 * h / m} groups of ${m} minutes. ${60 * h / m} × ${n} = ${num(a)}.`, v: eq(a / (h * 60), n / m) };
});
C("p6", "P", "Mean", 1, ["f1"], "Mean = sum of the values ÷ how many values there are.", "Giving the middle value instead of the mean.", (r) => {
  const L = [1, 2, 3, 4].map(() => r.i(4, 30)), M = r.i(8, 26), last = 5 * M - L.reduce((x, y) => x + y, 0), X = L.concat(last), so = X.slice().sort((x, y) => x - y);
  return { q: `What is the mean of ${X.join(", ")}?`, a: num(M), w: [num(so[2]), fr(5 * M, 4), num(Math.round((so[0] + so[4]) / 2)), num(M + 1), num(M - 2)], why: `The sum is ${5 * M}, and ${5 * M} ÷ 5 = ${M}.`, v: X.reduce((x, y) => x + (y - M), 0) === 0, ok: last > 0 && last < 45 };
});
C("p7", "P", "Median", 1, [], "Put the values in order first. The median is the middle one.", "Taking the middle value of the unsorted list.", (r) => {
  const X = r.sh(Array.from({ length: 36 }, (_, i) => i + 4)).slice(0, 7), so = X.slice().sort((x, y) => x - y), a = so[3];
  return { q: `What is the median of ${X.join(", ")}?`, a: num(a), w: [X[3], so[2], so[4], Math.round(X.reduce((x, y) => x + y) / 7)].map(num), why: `In order: ${so.join(", ")}. The middle (4th) value is ${a}.`, v: X.filter((z) => z < a).length === 3 && X.filter((z) => z > a).length === 3 };
});
C("p8", "P", "Missing value from a mean", 2, ["p6", "a1"], "Mean × count gives the total. Subtract the values you know.", "Averaging the known values.", (r) => {
  const L = [0, 0, 0].map(() => r.i(60, 98)), M = r.i(72, 92), s = L[0] + L[1] + L[2], a = 4 * M - s;
  return { q: `The mean of four test scores is ${M}. Three of the scores are ${L.join(", ")}. What is the fourth score?`, a: num(a), w: [M, Math.round(s / 3), a + 4, a - 3, 100 - (M - Math.round(s / 3))].map(num), why: `The total is 4 × ${M} = ${4 * M}. ${4 * M} − ${s} = ${a}.`, v: eq((s + a) / 4, M), ok: a >= 50 && a <= 100 };
});
C("p9", "P", "Basic probability", 1, ["f5"], "Probability = outcomes you want ÷ all outcomes.", "Dividing by the other outcomes instead of all of them.", (r) => {
  const R = r.i(2, 9), B = r.i(2, 9), G = r.i(2, 9), T = R + B + G;
  return { q: `A bag holds ${R} red, ${B} blue and ${G} green marbles. One marble is picked at random. What is the probability that it is not red?`, a: fr(B + G, T), w: [fr(R, T), fr(B, T), fr(R, B + G), fr(G, T)], why: `${B + G} of the ${T} marbles are not red: {${B + G}/${T}}${gcd(B + G, T) > 1 ? " = " + fr(B + G, T) : ""}.`, v: eq(1 - R / T, (B + G) / T) };
});
C("p10", "P", "Conditional probability from a table", 2, ["p9"], "“Given that” tells you which row or column is the new total.", "Dividing by the grand total.", (r) => {
  const a = r.i(8, 40), b = r.i(8, 40), c = r.i(8, 40), d = r.i(8, 40), T = a + b + c + d;
  return { q: "The table shows whether students play a sport. If a junior is chosen at random, what is the probability that the student plays a sport?", table: [["", "Plays a sport", "Does not", "Total"], ["Juniors", a, b, a + b], ["Seniors", c, d, c + d], ["Total", a + c, b + d, T]], a: fr(a, a + b), w: [fr(a, T), fr(a, a + c), fr(a + b, T), fr(b, a + b)], why: `Only juniors count, so the total is ${a + b}. ${a} of them play a sport: {${a}/${a + b}}${gcd(a, a + b) > 1 ? " = " + fr(a, a + b) : ""}.`, v: eq((a / T) / ((a + b) / T), a / (a + b)) };
});
C("p11", "P", "Estimating from a sample", 1, ["p1"], "Apply the sample proportion to the whole population.", "Reporting the sample count itself.", (r) => {
  const n = r.p([50, 80, 100, 120]), t = r.i(8, 25), k = r.i(Math.round(n * 0.15), Math.round(n * 0.8)), N = n * t;
  return { q: `In a random sample of ${n} students from a school of ${num(N)}, ${k} walk to school. What is the best estimate of the number of students in the school who walk?`, a: num(k * t), w: [N - k * t, k * 10 + n, Math.round(k * t * 1.3), k].map(num), why: `{${k}/${n}} of ${num(N)} = ${k} × ${t} = ${num(k * t)}.`, v: eq(k / n, (k * t) / N) };
});
C("p12", "P", "Line of best fit", 2, ["a7"], "The line gives the predicted value. Actual − predicted shows how far off it is.", "Giving the predicted value instead of the difference.", (r) => {
  const m = r.i(2, 9), b = r.i(5, 40), x = r.i(3, 12), P = m * x + b, e = r.i(2, 15), Y = P + e;
  return { q: `The line of best fit for a data set is y = ${m}x + ${b}. One data point is (${x}, ${Y}). How much greater is the actual y-value than the value predicted by the line?`, a: num(e), w: [P, Y, e + m, e + b].map(num), why: `Predicted: ${m} × ${x} + ${b} = ${P}. Actual minus predicted: ${Y} − ${P} = ${e}.`, v: Y - e === m * x + b };
});

/* ---------- Geometry & Trigonometry ---------- */
C("g1", "G", "Angles in a triangle", 1, ["a1"], "The three angles of a triangle add up to 180°.", "Splitting the remaining angle in half when the two angles are not equal.", (r) => {
  const c = r.i(15, 55), A = 180 - 3 * c;
  return { q: `In triangle ABC, angle A measures ${A}°. The measure of angle B is twice the measure of angle C. What is the measure of angle C?`, a: c + "°", w: [2 * c, (180 - A) / 2, 180 - A, c + 10].map((z) => num(z) + "°"), why: `B + C = ${180 - A}°. With B = 2C, 3C = ${180 - A}°, so C = ${c}°.`, v: A + 2 * c + c === 180 && A > 0 };
});
C("g2", "G", "Area of triangles and rectangles", 1, ["f1"], "Rectangle: base × height. Triangle: half of base × height.", "Forgetting the one half for a triangle.", (r) => {
  const b = r.i(2, 12) * 2, h = r.i(3, 15);
  return { q: `A triangle has a base of ${b} inches and a height of ${h} inches. What is its area, in square inches?`, a: num(b * h / 2), w: [b * h, b + h, 2 * (b + h), b * h / 2 + b].map(num), why: `{1/2} × ${b} × ${h} = ${num(b * h / 2)}.`, v: (b * h / 2) * 2 === b * h };
});
C("g3", "G", "Pythagorean theorem", 1, ["f9"], "In a right triangle leg^2 + leg^2 = hypotenuse^2. The hypotenuse is the longest side.", "Adding the squares when a leg is missing.", (r) => {
  const T = r.p(TRI), k = r.i(1, 3), [a, b, c] = T.map((z) => z * k);
  return { q: `A right triangle has a hypotenuse of length ${c} and one leg of length ${a}. What is the length of the other leg?`, a: num(b), w: [num(c - a), num(c + a), `√${num(c * c + a * a)}`, num(b + k)], why: `${c}^2 − ${a}^2 = ${num(c * c)} − ${num(a * a)} = ${num(b * b)}, and √${num(b * b)} = ${b}.`, v: a * a + b * b === c * c };
});
C("g4", "G", "Similar triangles", 2, ["p1", "g1"], "Matching sides of similar triangles have the same ratio.", "Adding the same length to each side.", (r) => {
  const a = r.i(3, 9), b = r.i(4, 14), k = r.i(2, 5);
  return { q: `Triangle ABC is similar to triangle DEF, with A matching D, B matching E and C matching F. AB = ${a}, BC = ${b} and DE = ${a * k}. What is the length of EF?`, a: num(b * k), w: [num(b + a * k - a), fr(b, k), num(a * k), num(b * k + a)], why: `The scale factor is ${a * k} ÷ ${a} = ${k}. EF = ${b} × ${k} = ${b * k}.`, v: eq(a / b, (a * k) / (b * k)), ok: a !== b };
});
C("g5", "G", "Sine, cosine and tangent", 2, ["g3", "g4"], "sin = opposite ÷ hypotenuse, cos = adjacent ÷ hypotenuse, tan = opposite ÷ adjacent.", "Mixing up the opposite and adjacent sides.", (r) => {
  const T = r.p(TRI), s = r.f() < 0.5, o = s ? T[0] : T[1], a = s ? T[1] : T[0], h = T[2], k = r.p(["sin", "cos", "tan"]);
  const V = { sin: [o, h], cos: [a, h], tan: [o, a] }, full = { sin: "opposite ÷ hypotenuse", cos: "adjacent ÷ hypotenuse", tan: "opposite ÷ adjacent" };
  return { q: `In a right triangle, the leg opposite angle A is ${o}, the leg adjacent to angle A is ${a}, and the hypotenuse is ${h}. What is the value of ${k} A?`, a: fr(...V[k]), w: ["sin", "cos", "tan"].filter((z) => z !== k).map((z) => fr(...V[z])).concat(fr(V[k][1], V[k][0])), why: `${k} A = ${full[k]} = ${fr(...V[k])}.`, v: Math.abs(Math[k](Math.atan2(o, a)) - V[k][0] / V[k][1]) < 1e-9 };
});
C("g6", "G", "Sine and cosine of complementary angles", 2, ["g5", "g1"], "sin(x°) = cos(90° − x°), because the two acute angles of a right triangle add up to 90°.", "Subtracting from 180 instead of 90.", (r) => {
  const p = r.p([12, 18, 22, 27, 31, 34, 38, 41, 52, 57, 63, 68, 74]);
  return { q: `If 0 < x < 90 and sin(${p}°) = cos(x°), what is the value of x?`, a: num(90 - p), w: [p, 180 - p, 90 + p, Math.abs(90 - 2 * p)].map(num), why: `The angles must add up to 90°: 90 − ${p} = ${90 - p}.`, v: Math.abs(Math.sin(p * Math.PI / 180) - Math.cos((90 - p) * Math.PI / 180)) < 1e-9 };
});
C("g7", "G", "Area and circumference of circles", 1, ["f8"], "Circumference = 2πr and area = πr^2. Find r first.", "Using the diameter as the radius.", (r) => {
  const R = r.i(3, 20);
  return { q: `A circle has a circumference of ${2 * R}π. What is the area of the circle?`, a: pi(R * R), w: [pi(4 * R * R), pi(2 * R), pi(R), pi(R * R + R)], why: `2πr = ${2 * R}π, so r = ${R}. Area = π × ${R}^2 = ${R * R}π.`, v: eq(2 * Math.PI * Math.sqrt(R * R), 2 * R * Math.PI) };
});
C("g8", "G", "Arc length and sector area", 3, ["g7", "p1"], "An arc is a part of the circle: angle ÷ 360. Multiply that part by the circumference.", "Multiplying the part by the area when the arc length is asked.", (r) => {
  const t = r.p([30, 45, 60, 72, 90, 120, 150]), R = r.i(3, 18);
  return { q: `A circle has a radius of ${R}. What is the length of an arc with a central angle of ${t}°?`, a: pi(2 * R * t, 360), w: [pi(R * R * t, 360), pi(R * t, 360), pi(2 * R), pi(4 * R * t, 360)], why: `The arc is {${t}/360} of the circumference ${2 * R}π, which is ${pi(2 * R * t, 360)}.`, v: eq((2 * R * t / 360) / (2 * R), t / 360) };
});
C("g9", "G", "Equation of a circle", 2, ["g3", "m3"], "(x − h)^2 + (y − k)^2 = r^2 has center (h, k) and radius r.", "Keeping the signs from inside the parentheses.", (r) => {
  const h = r.nz(-8, 8), k = r.nz(-8, 8), R = r.i(3, 11), S = (a, b, c) => `Center (${num(a)}, ${num(b)}), radius ${c}`;
  return { q: `A circle has equation (${lin(1, -h)})^2 + (${lin(1, -k, "y")})^2 = ${R * R}. What are its center and radius?`, a: S(h, k, R), w: [S(-h, -k, R), S(h, k, R * R), S(-h, -k, R * R)], why: `The center makes each bracket 0: x = ${num(h)}, y = ${num(k)}. The radius is √${R * R} = ${R}.`, v: (h + R - h) ** 2 + (k - k) ** 2 === R * R };
});
C("g10", "G", "Volume of cylinders and prisms", 2, ["g2", "g7"], "Volume = area of the base × height.", "Using the circumference of the base instead of its area.", (r) => {
  const R = r.i(2, 8), h = r.i(3, 14);
  return { q: `A cylinder has a radius of ${R} and a height of ${h}. What is its volume?`, a: pi(R * R * h), w: [pi(2 * R * h), pi(R * h), pi(4 * R * R * h), pi(R * R + h)], why: `Base area = ${R * R}π. Times the height ${h}: ${num(R * R * h)}π.`, v: eq((R * R * h) / h, R * R), ok: R !== 2 };
});
C("g11", "G", "Special right triangles", 3, ["g3"], "45-45-90 sides: s, s, s√2. 30-60-90 sides: s, s√3, 2s.", "Using √2 in a 30-60-90 triangle.", (r) => {
  const s = r.i(3, 14), t = r.f() < 0.5;
  return t ? { q: `In a 30°-60°-90° triangle, the shorter leg has length ${s}. What is the length of the longer leg?`, a: `${s}√3`, w: [`${s}√2`, num(2 * s), `${2 * s}√3`], why: `The longer leg is √3 times the shorter leg: ${s}√3.`, v: Math.abs(s * s + 3 * s * s - 4 * s * s) < 1e-9 }
    : { q: `Each leg of an isosceles right triangle has length ${s}. What is the length of the hypotenuse?`, a: `${s}√2`, w: [`${s}√3`, num(2 * s), `${2 * s}√2`], why: `The hypotenuse is √2 times a leg: ${s}√2.`, v: s * s + s * s === 2 * s * s };
});

/* ---------- build one multiple-choice item from a seed ---------- */
const byId = Object.fromEntries(concepts.map((c) => [c.id, c]));
const LET = ["A", "B", "C", "D"];
function make(cid, seed) {
  const c = byId[cid];
  for (let k = 0; k < 200; k++) {
    const r = rng(seed + k * 7919), g = c.gen(r);
    if (g.ok === false) continue;
    const opts = [g.a];
    for (const w of g.w) if (opts.length < 4 && w !== null && w !== undefined && !/NaN|undefined|Infinity/.test(w) && !opts.includes(w)) opts.push(w);
    if (opts.length < 4) continue;
    const o = r.sh(opts);
    return { c: cid, seed, q: g.q, table: g.table || null, o, a: o.indexOf(g.a), why: g.why, v: g.v };
  }
  throw new Error("no valid item for " + cid + " seed " + seed);
}

/* ---------- graph ---------- */
const anc = {}, des = {};
const up = (id) => anc[id] || (anc[id] = new Set(byId[id].pre.flatMap((p) => [p, ...up(p)])));
concepts.forEach((c) => { up(c.id); des[c.id] = new Set(); });
concepts.forEach((c) => anc[c.id].forEach((a) => des[a].add(c.id)));
const topo = []; { const seen = new Set(); const go = (id) => { if (seen.has(id)) return; seen.add(id); byId[id].pre.forEach(go); topo.push(id); }; concepts.forEach((c) => go(c.id)); }

module.exports = { concepts, byId, domains: D, make, anc, des, topo, LET, rng };

}, "./engine.js": function (module, exports, require) {
/* Adaptive logic: concept states, choice of the next question, root gap, study queue, plan, practice test.
   Pure functions over the student record, no I/O. */
"use strict";
const K = require("./content.js");
const { concepts, byId, anc, des, topo } = K;
const WEIGHT = { A: 1.3, M: 1.3, P: 0.8, G: 0.8, F: 1 };   // Digital SAT Math: Algebra ~35%, Advanced ~35%, PSDA ~15%, Geometry ~15%
const SCAN_LEN = 10;
const T = { min: 0, up: 1, down: 0, drill: 2, confirm: true };   // selection weights, tuned in tools/tune.js on simulated students

/* evidence per concept: +1 known, -1 gap, 0 mixed. Answers are {c, ok, src}. A passed check sets +1. */
function evidence(S) {
  const R = {};
  for (const a of S.answers) {
    if (a.src === "check") { R[a.c] = 1; continue; }        // only passed checks are stored here
    if (!(a.c in R)) R[a.c] = a.ok ? 1 : -1;
    else R[a.c] = a.ok ? Math.min(1, R[a.c] + 1) : Math.max(-1, R[a.c] - 1);
  }
  return R;
}
/* known / gap = answered directly. likely / risk = inferred through the links. open = not checked or mixed. */
function states(S) {
  const R = evidence(S), st = {};
  for (const c of concepts) {
    const r = R[c.id];
    if (r === 1) st[c.id] = "known";
    else if (r === -1) st[c.id] = "gap";
    else if (r === 0) st[c.id] = "open";
    else {
      const up = [...des[c.id]].some((x) => R[x] === 1), down = [...anc[c.id]].some((x) => R[x] === -1);
      st[c.id] = up && !down ? "likely" : down && !up ? "risk" : "open";
    }
  }
  return st;
}
const count = (st) => Object.values(st).reduce((m, s) => ((m[s] = (m[s] || 0) + 1), m), { known: 0, likely: 0, gap: 0, risk: 0, open: 0 });

/* Next question. 1) After a miss: go down to a prerequisite that is still unproven (at most 2 per gap).
   2) Otherwise: the unproven concept that settles the most others whichever way the answer goes. */
function nextConcept(S, n = SCAN_LEN) {
  const st = states(S), asked = {}, dom = {};
  S.answers.forEach((a) => { asked[a.c] = (asked[a.c] || 0) + 1; dom[byId[a.c].dom] = (dom[byId[a.c].dom] || 0) + 1; });
  const left = n - S.answers.length;
  const gaps = S.answers.filter((a) => st[a.c] === "gap").map((a) => a.c).reverse();
  for (const g of gaps) {
    const used = byId[g].pre.filter((p) => asked[p]).length;
    const cand = byId[g].pre.filter((p) => !asked[p] && st[p] !== "known" && st[p] !== "likely").sort((a, b) => des[b].size - des[a].size);
    if (cand.length && used < T.drill && left > 0) return { c: cand[0], why: "drill", from: g };
    /* nothing left to check below it: ask once more with new numbers, so one careless slip is not called a gap */
    if (T.confirm && asked[g] === 1 && ![...anc[g]].some((x) => st[x] === "gap")) return { c: g, why: "confirm", from: g };
  }
  const val = (id) => {
    const u = [...anc[id]].filter((x) => st[x] === "open" || st[x] === "risk").length, d = [...des[id]].filter((x) => st[x] === "open").length;
    return (Math.min(u, d) * T.min + u * T.up + d * T.down + 1) * WEIGHT[byId[id].dom] / (1 + (dom[byId[id].dom] || 0));
  };
  /* the first 3 questions are shown on the landing page: start with a familiar equation and keep the hardest concepts for later */
  if (!S.answers.length) return { c: "a2", why: "start" };
  let pool = concepts.filter((c) => !asked[c.id] && st[c.id] === "open" && (S.answers.length > 2 || c.d < 3));
  if (!pool.length) pool = concepts.filter((c) => !asked[c.id] && st[c.id] === "risk");
  if (!pool.length) pool = concepts.filter((c) => !asked[c.id]);
  if (!pool.length) pool = concepts.filter((c) => st[c.id] !== "known");
  if (!pool.length) return null;
  pool.sort((a, b) => val(b.id) - val(a.id));
  return { c: pool[0].id, why: "spread" };
}

/* Root gap: a confirmed gap with no confirmed gap below it; the one that the most concepts depend on comes first. */
function rootGap(st) {
  const g = concepts.filter((c) => st[c.id] === "gap" && ![...anc[c.id]].some((a) => st[a] === "gap"));
  g.sort((a, b) => (des[b.id].size + 1) * WEIGHT[b.dom] - (des[a.id].size + 1) * WEIGHT[a.dom]);
  return g.length ? g[0].id : null;
}
/* Study order: confirmed gaps first, then concepts at risk and not checked. A prerequisite always precedes what needs it. */
function queue(S) {
  const st = states(S), out = [], seen = new Set();
  const root = rootGap(st);
  const add = (id) => { if (seen.has(id) || st[id] === "known" || st[id] === "likely") return; byId[id].pre.forEach((p) => { if (st[p] === "gap") add(p); }); if (!seen.has(id)) { seen.add(id); out.push(id); } };
  if (root) add(root);
  const lev = (id) => (des[id].size + 1) * WEIGHT[byId[id].dom];
  topo.filter((id) => st[id] === "gap").sort((a, b) => lev(b) - lev(a)).forEach(add);
  topo.filter((id) => st[id] === "risk").forEach(add);
  topo.filter((id) => st[id] === "open").sort((a, b) => lev(b) - lev(a)).forEach(add);
  return out.map((id) => ({ id, name: byId[id].name, dom: byId[id].dom, state: st[id] }));
}

/* ---------- calendar ---------- */
const DAY = 86400000;
const ymd = (d) => new Date(d).toISOString().slice(0, 10);
const daysTo = (date, now = Date.now()) => (date ? Math.round((Date.parse(date) - Date.parse(ymd(now))) / DAY) : null);
/* Days with 1-3 concepts, a short practice test every 7th day and review on the last 3 days. */
function plan(S, now = Date.now()) {
  const q = queue(S), d = daysTo(S.date, now), horizon = d === null ? 84 : Math.max(0, d);
  if (horizon === 0) return { days: [], perDay: 0, fits: false, total: q.length, left: q.length, horizon };
  const review = Math.min(3, Math.floor(horizon / 4)), study = [];
  for (let i = 0; i < horizon - review; i++) if ((i + 1) % 7 !== 0) study.push(i);
  const need = Math.ceil(q.length / Math.max(1, study.length)), perDay = Math.min(3, Math.max(1, need));
  const days = []; let k = 0;
  for (let i = 0; i < horizon; i++) {
    const date = ymd(now + i * DAY);
    if (i >= horizon - review) days.push({ date, type: "review" });
    else if ((i + 1) % 7 === 0) days.push({ date, type: "test" });
    else if (k < q.length) { days.push({ date, type: "learn", items: q.slice(k, k + perDay) }); k += perDay; }
    else days.push({ date, type: "practice" });
  }
  return { days, perDay, fits: k >= q.length, total: q.length, left: Math.max(0, q.length - k), horizon };
}

/* ---------- adaptive practice test: two modules, the second depends on the first ---------- */
const MIX = { A: 0.35, M: 0.35, P: 0.15, G: 0.15 };
function moduleItems(len, level, used, rand) {
  const items = [], want = {}; let sum = 0;
  for (const d of Object.keys(MIX)) { want[d] = Math.floor(len * MIX[d]); sum += want[d]; }
  for (const d of ["A", "M", "P", "G"]) if (sum < len) { want[d]++; sum++; }
  for (const d of Object.keys(want)) {
    const fit = (c) => (level === "hard" ? c.d * 1.2 : level === "easy" ? (4 - c.d) * 1.2 : 1.5) + rand() * 2 - (used[c.id] || 0) * 10;
    const pool = concepts.filter((c) => c.dom === d).map((c) => [fit(c), c]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
    for (let i = 0; i < want[d]; i++) { const c = pool[i % pool.length]; used[c.id] = (used[c.id] || 0) + 1; items.push({ c: c.id, seed: Math.floor(rand() * 4294967295) }); }
  }
  return items.sort((a, b) => byId[a.c].d - byId[b.c].d);
}
const level2 = (right, len) => (right / len >= 0.6 ? "hard" : "easy");

module.exports = { T, SCAN_LEN, evidence, states, count, nextConcept, rootGap, queue, plan, daysTo, ymd, DAY, moduleItems, level2, WEIGHT };

}, "./topics.js": function (module, exports, require) {
/* Detailed topics: domain -> unit -> concept -> skills. Used by the dashboards and docs/study-plan.md.
   Skills describe what a concept covers. Answers are measured per concept, not per skill. Draft: a math teacher has not reviewed it yet. */
"use strict";
const units = [
  { id: "F1", dom: "F", name: "Numbers and fractions", ru: "Числа и дроби", c: ["f1", "f2", "f3", "f4", "f5"] },
  { id: "F2", dom: "F", name: "Expressions", ru: "Выражения", c: ["f6", "f7", "f10"] },
  { id: "F3", dom: "F", name: "Powers and roots", ru: "Степени и корни", c: ["f8", "f9"] },
  { id: "A1", dom: "A", name: "Linear equations", ru: "Линейные уравнения", c: ["a1", "a2", "a3", "a4", "a5"] },
  { id: "A2", dom: "A", name: "Lines and slope", ru: "Прямые и наклон", c: ["a6", "a7", "a8", "a9", "a10", "a11"] },
  { id: "A3", dom: "A", name: "Inequalities and systems", ru: "Неравенства и системы", c: ["a12", "a13", "a14", "a15", "a16"] },
  { id: "M1", dom: "M", name: "Quadratics", ru: "Квадратные выражения и уравнения", c: ["m3", "m4", "m5", "m6", "m7", "m8", "m9", "m10"] },
  { id: "M2", dom: "M", name: "Exponents, radicals and rational equations", ru: "Степени, корни и дробные уравнения", c: ["m1", "m2", "m14", "m15"] },
  { id: "M3", dom: "M", name: "Functions and models", ru: "Функции и модели", c: ["m11", "m12", "m13", "m16", "m17"] },
  { id: "P1", dom: "P", name: "Ratios, rates and percents", ru: "Отношения, скорости и проценты", c: ["p1", "p2", "p3", "p4", "p5"] },
  { id: "P2", dom: "P", name: "Data and statistics", ru: "Данные и статистика", c: ["p6", "p7", "p8", "p11", "p12"] },
  { id: "P3", dom: "P", name: "Probability", ru: "Вероятность", c: ["p9", "p10"] },
  { id: "G1", dom: "G", name: "Angles, area and volume", ru: "Углы, площадь и объём", c: ["g1", "g2", "g10"] },
  { id: "G2", dom: "G", name: "Triangles and trigonometry", ru: "Треугольники и тригонометрия", c: ["g3", "g4", "g5", "g6", "g11"] },
  { id: "G3", dom: "G", name: "Circles", ru: "Окружности", c: ["g7", "g8", "g9"] },
];
const skills = {
  f1: ["Work inside parentheses first", "Do powers before multiplying", "Go left to right with × and ÷"],
  f2: ["Add and subtract across zero", "Find the sign of a product or quotient", "Subtract a negative number"],
  f3: ["Find a common denominator", "Add and subtract unlike fractions", "Simplify the result"],
  f4: ["Multiply and cancel common factors", "Divide by multiplying by the reciprocal", "Use mixed numbers as fractions"],
  f5: ["Turn a fraction into a decimal", "Turn a decimal into a percent and back", "Compare values in different forms"],
  f6: ["Multiply every term in the parentheses", "Distribute a negative sign", "Factor out a common factor"],
  f7: ["Spot terms with the same variable and power", "Add coefficients with signs", "Simplify long expressions"],
  f8: ["Evaluate squares and cubes", "Tell (−3)² from −3²", "Recognize common perfect squares"],
  f9: ["Pull out perfect square factors", "Combine like radicals", "Check with a decimal estimate"],
  f10: ["Replace a variable with a number", "Use parentheses for negative values", "Evaluate a formula with two variables"],
  a1: ["Undo addition, then multiplication", "Keep both sides balanced", "Check by substituting back"],
  a2: ["Distribute before collecting terms", "Combine like terms on each side", "Handle a minus before parentheses"],
  a3: ["Move variables to one side", "Move numbers to the other side", "Recognize no solution and infinite solutions"],
  a4: ["Clear fractions with a common denominator", "Multiply every term", "Solve proportions"],
  a5: ["Name the unknown", "Translate “more than” and “per”", "Separate a fixed fee from a rate"],
  a6: ["Subtract in the same order", "Read slope from a graph or table", "Know zero and undefined slope"],
  a7: ["Read slope and y-intercept", "Rewrite an equation as y = mx + b", "Match an equation to a graph"],
  a8: ["Say what the slope means in context", "Say what the intercept means in context", "Attach the right units"],
  a9: ["Use a point and a slope", "Find the line through two points", "Find the missing constant"],
  a10: ["Give parallel lines equal slopes", "Use the negative reciprocal", "Compare lines in different forms"],
  a11: ["Set y to 0 for the x-intercept", "Set x to 0 for the y-intercept", "Find slope from Ax + By = C"],
  a12: ["Flip the sign when dividing by a negative", "Translate “at least” and “at most”", "Test whether a point is a solution"],
  a13: ["Isolate one variable", "Substitute the whole expression", "Return for the second variable"],
  a14: ["Multiply to match coefficients", "Add or subtract the equations", "Answer for the value that is asked"],
  a15: ["Compare slopes and intercepts", "Tell no solution from infinite solutions", "Find the constant that makes lines parallel"],
  a16: ["Define two variables", "Write a total equation and a value equation", "Answer the question in context"],
  m1: ["Add exponents when multiplying", "Multiply exponents for a power of a power", "Use zero and negative exponents"],
  m2: ["Read the denominator as a root", "Change between radical and exponent form", "Simplify powers with fraction exponents"],
  m3: ["Multiply every pair of terms", "Combine the middle terms", "Square a binomial correctly"],
  m4: ["Find two numbers by sum and product", "Choose signs", "Factor when the first coefficient is not 1"],
  m5: ["Recognize a² − b²", "Factor with a coefficient", "Use it to shorten a calculation"],
  m6: ["Move everything to one side", "Set each factor to 0", "Connect solutions to x-intercepts"],
  m7: ["Compute b² − 4ac", "Match its sign to 0, 1 or 2 solutions", "Find a constant for one solution"],
  m8: ["Read the vertex from vertex form", "Use x = −b / 2a", "Use the midpoint of the zeros"],
  m9: ["Tell a minimum from a maximum", "Find the value, not only its position", "Explain it in a word problem"],
  m10: ["Use −b / a for the sum", "Use c / a for the product", "Avoid solving when it is not needed"],
  m11: ["Evaluate f(a)", "Solve f(x) = k", "Read function values from a graph or table"],
  m12: ["Shift up and down", "Shift left and right", "Find the new vertex or intercept"],
  m13: ["Turn a percent into a growth factor", "Read the starting value", "Adjust for the time period"],
  m14: ["Multiply by the common denominator", "Solve the equation that is left", "Reject values that make a denominator 0"],
  m15: ["Isolate the radical", "Square both sides", "Check for an extra solution"],
  m16: ["Turn a zero into a factor", "Use f(a) = 0 to test a factor", "Match zeros to a graph"],
  m17: ["Substitute the line into the parabola", "Count the points of intersection", "Find both coordinates"],
  p1: ["Set up matching ratios", "Cross multiply", "Tell part-to-part from part-to-whole"],
  p2: ["Turn a percent into a multiplier", "Find the part or the percent", "Estimate to check"],
  p3: ["Divide by the original value", "Use multipliers for increase and decrease", "Combine two changes in a row"],
  p4: ["Write the equation for the original", "Divide by the multiplier", "Avoid taking the percent of the new value"],
  p5: ["Find the rate for one unit", "Cancel units", "Convert squared and compound units"],
  p6: ["Add and divide by the count", "Work back from the mean to the sum", "See what an outlier does"],
  p7: ["Order the values first", "Average the two middle values", "Find the median from a frequency table"],
  p8: ["Turn the mean into a total", "Subtract the known values", "Find a score needed for a target mean"],
  p9: ["Divide favorable by total outcomes", "Use the complement", "Read counts from a table"],
  p10: ["Find the right row or column total", "Read “given that”", "Keep the condition as the new total"],
  p11: ["Scale a sample to a population", "Use the margin of error", "Judge whether a sample is random"],
  p12: ["Predict from the line", "Explain its slope", "Compare actual and predicted values"],
  g1: ["Use a sum of 180°", "Use exterior angles", "Use equal angles in an isosceles triangle"],
  g2: ["Match the base and its height", "Split a shape into parts", "See how area scales"],
  g3: ["Identify the hypotenuse", "Find a missing leg", "Spot common triples"],
  g4: ["Match corresponding sides", "Set up the side ratio", "Use parallel lines to prove similarity"],
  g5: ["Name opposite, adjacent and hypotenuse", "Choose sine, cosine or tangent", "Find one ratio from another"],
  g6: ["Know sin x = cos(90° − x)", "Solve for the angle", "Use it inside a right triangle"],
  g7: ["Tell radius from diameter", "Choose area or circumference", "Work back to the radius"],
  g8: ["Use the central angle as a fraction of 360°", "Find arc length and sector area", "Convert degrees and radians"],
  g9: ["Read center and radius", "Watch the signs of the center", "Complete the square"],
  g10: ["Multiply base area by height", "Find a missing dimension", "See how volume scales"],
  g11: ["Use 45-45-90 side ratios", "Use 30-60-90 side ratios", "Find them inside squares and equilateral triangles"],
};
/* share of the Math section, from the digital SAT specification. Foundations are not a separate SAT domain. */
const share = { F: null, A: 35, M: 35, P: 15, G: 15 };
const ru = { F: "Основы", A: "Алгебра", M: "Продвинутая математика", P: "Задачи и анализ данных", G: "Геометрия и тригонометрия" };
const unitOf = Object.fromEntries(units.flatMap((u) => u.c.map((c) => [c, u])));
module.exports = { units, skills, share, ru, unitOf };

} };
const SERVER = function (require, process, __dirname, Buffer, setTimeout, clearTimeout) {
/* AceBlix MVP server: landing -> adaptive scan -> sign-up -> result -> lesson -> check -> paywall -> test checkout -> plan.
   Node only, no dependencies. Local build: no emails are sent, no money moves, no card fields exist.
   Start: node server.js   (PORT=5200, DATA_DIR=./data) */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const K = require("./content.js"), E = require("./engine.js"), U = require("./topics.js");
const PORT = +process.env.PORT || 5200, HOST = "127.0.0.1", PUB = path.join(__dirname, "public");
const DATA = process.env.DATA_DIR || path.join(__dirname, "data"), DB = path.join(DATA, "db.json"), EV = path.join(DATA, "events.ndjson");
fs.mkdirSync(DATA, { recursive: true });

/* ---------- storage ---------- */
const db = fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, "utf8")) : { salt: crypto.randomBytes(16).toString("hex"), n: 0, S: {}, links: {} };
let events = fs.existsSync(EV) ? fs.readFileSync(EV, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
let timer = null;
const flush = () => { timer = null; fs.writeFileSync(DB + ".tmp", JSON.stringify(db)); fs.renameSync(DB + ".tmp", DB); };
const save = () => { if (!timer) timer = setTimeout(flush, 100); };
["SIGINT", "SIGTERM"].forEach((s) => process.on(s, () => { if (timer) { clearTimeout(timer); flush(); } process.exit(0); }));
const ev = (S, e, p = {}) => { if (S.demo) return; const x = { t: Date.now(), s: S.id, v: S.v, e, p }; events.push(x); fs.appendFileSync(EV, JSON.stringify(x) + "\n"); };
const once = (S, e, p) => { if (!S.seen[e]) { S.seen[e] = Date.now(); ev(S, e, p); } };
const id = (n = 18) => crypto.randomBytes(n).toString("base64url");
const seed = () => crypto.randomBytes(4).readUInt32LE(0);
const hash = (e) => crypto.createHash("sha256").update(db.salt + e).digest("hex");

/* ---------- offer ---------- */
const PLANS = { pass: { id: "pass", name: "Test Date Pass", price: 100 }, month: { id: "month", name: "Monthly", price: 39 }, year: { id: "year", name: "12 months", price: 149 } };
const defaultPlan = (S) => { const d = E.daysTo(S.date); return d === null ? "pass" : d <= 28 ? "month" : d <= 125 ? "pass" : "year"; };
const until = (S, p) => { const now = Date.now(), d = E.daysTo(S.date); return p === "month" ? now + 30 * E.DAY : p === "year" ? now + 365 * E.DAY : d !== null && d > 0 ? Date.parse(S.date) + E.DAY - 1 : now + 125 * E.DAY; };
const paid = (S) => !!(S.access && S.access.until > Date.now());
function plansJson(S) {
  return { def: defaultPlan(S), days: E.daysTo(S.date), date: S.date, plans: ["pass", "month", "year"].map((k) => ({ ...PLANS[k], until: E.ymd(until(S, k)) })) };
}

/* ---------- helpers ---------- */
class Err extends Error { constructor(code, msg, extra) { super(msg); this.code = code; this.extra = extra; } }
const need = (c, code, msg, extra) => { if (!c) throw new Err(code, msg, extra); };
const pub = (it) => ({ c: it.c, concept: K.byId[it.c].name, q: it.q, table: it.table, o: it.o });   // never contains the key
const reveal = (it, choice) => ({ correct: choice === it.a, answer: it.a, why: it.why, trap: K.byId[it.c].trap });
const validChoice = (x) => Number.isInteger(x) && x >= -1 && x <= 3;                              // -1 = "I don't know"
const goodDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && E.daysTo(d) > 0 && E.daysTo(d) < 800;
const exams = () => ["2027-03-06", "2027-05-01", "2027-06-05", "2027-08-28", "2027-10-02"].filter((d) => E.daysTo(d) > 0);
function remember(S, c, sd) { if (!S.mist.some((m) => m.c === c && !m.done)) S.mist.push({ id: id(6), c, seed: sd, step: 0, due: Date.now() + E.DAY, done: false }); }
const due = (S) => S.mist.filter((m) => !m.done && m.due <= Date.now());

/* activity for the dashboards: what kind of question, on which concept, right or not */
const act = (S, k, c, ok, t = Date.now()) => { (S.log = S.log || []).push({ t, k, c, ok }); };

/* the concept of the free first lesson: the root gap, or the best next concept if the scan found no gap */
function firstConcept(S) {
  if (S.first) return S.first;
  const st = E.states(S), r = E.rootGap(st), q = E.queue(S);
  S.first = r || (q[0] ? q[0].id : "a1"); S.firstIsGap = !!r; return S.first;
}
const open = (S, c) => paid(S) || c === S.first;
function nextStep(S) {
  if (S.scan.done < E.SCAN_LEN) return { type: "scan", left: E.SCAN_LEN - S.scan.done };
  const f = firstConcept(S), L = S.les[f];
  if (!L || !L.passed) return { type: "lesson", c: f, name: K.byId[f].name };
  const q = E.queue(S);
  if (!q.length) return { type: "test" };
  if (!paid(S)) return { type: "paywall", c: q[0].id, name: q[0].name };
  return { type: "lesson", c: q[0].id, name: q[0].name, state: q[0].state };
}
const mapJson = (S) => { const st = E.states(S); return { count: E.count(st), cells: K.concepts.map((c) => ({ id: c.id, name: c.name, dom: c.dom, s: st[c.id] })), domains: K.domains }; };
function meJson(S) {
  return { email: !!S.email, name: S.name, date: S.date, days: E.daysTo(S.date), target: S.target, score: S.score, onboarded: S.ob, scan: { done: S.scan.done, of: E.SCAN_LEN }, next: nextStep(S), map: mapJson(S), paid: paid(S), access: S.access, closed: S.closed.map((x) => ({ c: x.c, name: K.byId[x.c].name, t: x.t })), due: due(S).length, tests: S.tests.filter((t) => t.end).map((t) => ({ id: t.id, t: t.end, right: t.right, of: t.of, lvl: t.lvl })), streak: streak(S), exams: exams(), v: S.v, demo: !!S.demo };
}
function streak(S) { let n = 0, d = Date.parse(E.ymd(Date.now())); const set = new Set(S.days); while (set.has(E.ymd(d))) { n++; d -= E.DAY; } return n; }
function touch(S) {
  const today = E.ymd(Date.now());
  if (!S.days.includes(today)) { S.days.push(today); if (S.email) ev(S, "session_start", { day_n: Math.round((Date.parse(today) - Date.parse(E.ymd(S.signed || S.t))) / E.DAY) }); save(); }
}
function newS(v, utm) {
  const S = { id: "u" + ++db.n, token: id(24), v, utm: utm || {}, t: Date.now(), seen: {}, email: null, signed: 0, name: "", date: null, target: null, score: null, ob: false, answers: [], scan: { done: 0, cur: null }, les: {}, chk: null, first: null, closed: [], mist: [], tests: [], access: null, buys: [], parent: null, days: [] };
  db.S[S.token] = S; save(); return S;
}

/* ---------- scan ---------- */
function scanItem(S) {
  if (!S.scan.cur) { const n = E.nextConcept(S); if (!n) return null; S.scan.cur = { c: n.c, seed: seed(), why: n.why }; save(); }
  return K.make(S.scan.cur.c, S.scan.cur.seed);
}
function scanJson(S, more) {
  if (!more && S.scan.done >= E.SCAN_LEN) return { done: true, map: mapJson(S) };
  if (S.scan.done >= 3 && !S.email) return { gate: "signup", n: S.scan.done, of: E.SCAN_LEN, map: mapJson(S) };
  if (S.scan.done >= 3 && !S.ob) return { gate: "onboarding", n: S.scan.done, of: E.SCAN_LEN, map: mapJson(S) };
  const it = scanItem(S); return { n: S.scan.done + 1, of: E.SCAN_LEN, why: S.scan.cur.why, item: pub(it), map: mapJson(S) };
}
function resultJson(S) {
  const st = E.states(S), f = firstConcept(S), c = K.byId[f], A = S.answers.filter((a) => a.src === "scan");
  return { right: A.filter((a) => a.ok).length, of: A.length, isGap: S.firstIsGap, c: f, name: c.name, dom: K.domains[c.dom], idea: c.idea, blocks: [...K.des[f]].map((d) => K.byId[d].name), gaps: K.concepts.filter((x) => st[x.id] === "gap").map((x) => x.name), map: mapJson(S), days: E.daysTo(S.date), log: A.map((a) => ({ name: K.byId[a.c].name, ok: a.ok, idk: a.idk })) };
}

/* ---------- practice test ---------- */
const curTest = (S) => S.tests.find((t) => !t.end);
function testJson(S, t) {
  const m = t.mod, M = t.mods[m];
  return { id: t.id, len: t.len, mod: m + 1, left: Math.max(0, Math.round((M.until - Date.now()) / 1000)), items: M.items.map((x) => pub(K.make(x.c, x.seed))).map(({ q, o, table }) => ({ q, o, table })), picked: M.items.map((x) => (x.pick === undefined ? null : x.pick)) };
}
function closeModule(S, t, now = Date.now()) {
  const M = t.mods[t.mod]; let right = 0;
  M.items.forEach((x) => { const it = K.make(x.c, x.seed); x.ok = x.pick === it.a; if (x.ok) right++; });
  M.right = right;
  if (t.mod === 0) {
    t.lvl = E.level2(right, t.len); t.mod = 1; const used = {}; M.items.forEach((x) => { used[x.c] = 1; });
    t.mods.push({ items: E.moduleItems(t.len, t.lvl, used, Math.random), until: now + t.sec * 1000 });
    ev(S, "test_module1", { right, of: t.len, next: t.lvl }); return;
  }
  t.end = now; t.right = t.mods[0].right + t.mods[1].right; t.of = 2 * t.len;
  /* skipped questions are not evidence of a gap: only answered ones update the map */
  for (const x of t.mods.flatMap((y) => y.items)) if (x.pick !== undefined) { S.answers.push({ c: x.c, ok: x.ok, src: "test", t: t.end }); act(S, "test", x.c, x.ok, t.end); if (!x.ok) remember(S, x.c, x.seed); }
  ev(S, "test_complete", { right: t.right, of: t.of, level: t.lvl });
}
function testResult(t) {
  const dom = {}, items = t.mods.flatMap((M, m) => M.items.map((x) => { const it = K.make(x.c, x.seed), c = K.byId[x.c], D = (dom[c.dom] = dom[c.dom] || { name: K.domains[c.dom], right: 0, of: 0 }); D.of++; if (x.ok) D.right++; return { mod: m + 1, ...pub(it), pick: x.pick === undefined ? null : x.pick, ...reveal(it, x.pick) }; }));
  return { id: t.id, right: t.right, of: t.of, lvl: t.lvl, m1: t.mods[0].right, m2: t.mods[1].right, len: t.len, dom: Object.values(dom), items };
}
const expire = (S) => { let t; while ((t = curTest(S)) && Date.now() > t.mods[t.mod].until + 15000) closeModule(S, t); };

/* ---------- purchase (test mode) ---------- */
function buy(S, plan, payer) {
  need(PLANS[plan], 422, "Choose a plan."); need(!paid(S), 409, "This student already has full access.");
  const p = PLANS[plan]; S.access = { plan, name: p.name, price: p.price, payer, t: Date.now(), until: until(S, plan) };
  S.buys.push({ plan, price: p.price, payer, t: Date.now(), refunded: false });
  ev(S, "purchase", { plan, value: p.price, payer, test_mode: true }); save(); return S.access;
}
function parentJson(S) {
  const D = dashJson(S), m = mapJson(S), n = nextStep(S), last = S.tests.filter((t) => t.end).slice(-1)[0];
  return { name: S.name || "Your student", date: S.date, days: E.daysTo(S.date), map: m, scan: S.scan.done, closed: S.closed.map((x) => ({ name: K.byId[x.c].name, t: x.t })), next: n.name || null, answered: S.answers.filter((a) => a.src !== "check").length, active: S.days.length, test: last ? { right: last.right, of: last.of, t: last.end } : null, paid: paid(S), access: S.access, ...plansJson(S),
    dash: { activity: D.activity, studied: D.active, closed14: D.closed14, total: D.total, count: D.count, domains: D.domains.map(({ name, share, count }) => ({ name, share, count })), tests: D.tests.map(({ t, right, of }) => ({ t, right, of })), week: (D.plan.weeks[0] || []).map((x) => ({ date: x.date, type: x.type, items: x.items.map((i) => i.name) })), focus: E.queue(S).filter((x) => x.state === "gap").slice(0, 3).map((x) => ({ name: x.name, unit: U.unitOf[x.id].name, skill: U.skills[x.id][0], opens: K.des[x.id].size })), tips: parentTips(S, D) } };
}

/* ---------- dashboards: the student sees everything, the parent sees progress without single answers ---------- */
function dashJson(S) {
  const st = E.states(S), now = Date.now(), log = S.log || S.answers.map((a) => ({ t: a.t, k: a.src, c: a.c, ok: a.ok })), p = E.plan(S), from = E.ymd(now - 13 * E.DAY);
  const days = Array.from({ length: 14 }, (x, i) => { const d = E.ymd(now - (13 - i) * E.DAY); return { date: d, n: log.filter((a) => E.ymd(a.t) === d).length }; });
  const weeks = []; for (let i = 0; i < p.days.length; i += 7) weeks.push(p.days.slice(i, i + 7).map((d) => ({ date: d.date, type: d.type, items: (d.items || []).map((x) => ({ id: x.id, name: x.name, state: x.state, unit: U.unitOf[x.id].name })) })));
  return {
    name: S.name, date: S.date, days: E.daysTo(S.date), streak: streak(S), paid: paid(S), next: nextStep(S), due: due(S).length, count: E.count(st), total: K.concepts.length,
    activity: days, active: days.filter((d) => d.n).length, asked: days.reduce((n, d) => n + d.n, 0),
    closed: S.closed.map((x) => ({ c: x.c, name: K.byId[x.c].name, t: x.t })).reverse(), closed14: S.closed.filter((x) => E.ymd(x.t) >= from).length,
    domains: Object.keys(K.domains).map((d) => ({ id: d, name: K.domains[d], share: U.share[d], count: E.count(Object.fromEntries(K.concepts.filter((c) => c.dom === d).map((c) => [c.id, st[c.id]]))), units: U.units.filter((u) => u.dom === d).map((u) => ({ id: u.id, name: u.name, cells: u.c.map((c) => ({ id: c, name: K.byId[c].name, s: st[c] })) })) })),
    plan: { weeks, fits: p.fits, total: p.total, left: p.left, horizon: p.horizon }, tests: S.tests.filter((t) => t.end).map((t) => ({ id: t.id, t: t.end, right: t.right, of: t.of, lvl: t.lvl })),
  };
}
/* one concept in depth: skills, results, the weak chain below it and what it opens */
function topicJson(S, c) {
  const st = E.states(S), k = K.byId[c], log = (S.log || []).filter((a) => a.c === c), chain = [], weak = (x) => st[x] === "gap" || st[x] === "risk"; let at = c;
  while (at) { chain.push({ id: at, name: K.byId[at].name, s: st[at] }); const pre = K.byId[at].pre; at = pre.find((x) => st[x] === "gap") || pre.find(weak); }
  const win = S.closed.find((x) => x.c === c);
  return { id: c, name: k.name, dom: K.domains[k.dom], unit: U.unitOf[c].name, s: st[c], skills: U.skills[c], chain, pre: k.pre.map((x) => ({ id: x, name: K.byId[x].name, s: st[x] })), opens: K.concepts.filter((x) => x.pre.includes(c)).map((x) => ({ id: x.id, name: x.name, s: st[x.id] })), right: log.filter((a) => a.ok).length, of: log.length, last: log.length ? Math.max(...log.map((a) => a.t)) : null, closed: win ? win.t : null, open: open(S, c) };
}
/* suggestions for a parent: about time and talk, never about talent or a score */
function parentTips(S, d) {
  const out = [], n = d.closed[0] && d.closed[0].name, test = (d.plan.weeks[0] || []).find((x) => x.type === "test");
  if (!S.date) out.push({ k: "date" }); else if (d.days > 21) out.push({ k: "register", date: S.date });
  if (n) out.push({ k: "explain", name: n });
  if (test && paid(S)) out.push({ k: "test", date: test.date });
  if (d.activity.slice(-3).every((x) => !x.n)) out.push({ k: "pause" });
  return out;
}

/* ---------- emails the product would send (preview only) ---------- */
function outbox(S) {
  if (!S.email) return [];
  const q = E.queue(S), f = S.first && K.byId[S.first].name, nx = q[0] && q[0].name, d = E.daysTo(S.date), won = S.closed[0], base = won ? won.t : S.signed, out = [];
  const add = (n, to, subj, body) => out.push({ day: "D" + n, when: base + n * E.DAY, to, subj, body });
  if (S.scan.done < E.SCAN_LEN) { add(1, "student", `${E.SCAN_LEN - S.scan.done} questions left on your map`, "Your answers are saved. Pick up where you stopped."); return out; }
  if (!won) { add(0, "student", `Your map is ready. Start with ${f}`, "One short lesson, then three questions."); add(2, "student", `${f}: 3 questions to close it`, "Your first lesson is free and still open."); return out; }
  add(0, "student", `You closed ${K.byId[won.c].name}`, `Next on your list: ${nx || "a practice test"}. You can share your report with a parent from your account.`);
  if (paid(S)) { add(1, "student", `Today: ${nx || "practice test"}`, "One lesson and a three-question check."); add(14, "parent, if they agreed", "Two-week progress report", "Gaps closed, practice test result, next step."); }
  else { add(1, "student", `Next gap: ${nx}`, "Your map stays free. Full access opens the next lesson."); add(3, "student", "Your map after three days", `${E.count(E.states(S)).known} concepts confirmed so far.`); add(7, "student", d ? `${Math.max(0, d - 7)} days to your SAT` : "Pick a test date", "Here is what is left on your plan."); }
  return out;
}

/* ---------- example on landing C: each step is a direct prerequisite of the one before it ---------- */
const EXAMPLES = [{ label: "Quadratics", seed: 11, steps: ["m6", "m4", "m3", "f6"] }, { label: "Systems of equations", seed: 12, steps: ["a13", "a2", "f6", "f1"] }, { label: "Exponential growth", seed: 13, steps: ["m13", "p3", "p2", "f5"] }];

/* ---------- sample students for direct links (local build): never counted in analytics ---------- */
const DEMO = { dashboard: [6, "/dashboard"], "parent-dashboard": [6, "/p/"], signup: [0, "/signup"], onboarding: [1, "/onboarding"], scan: [2, "/scan"], result: [3, "/result"], lesson: [3, "/lesson/"], check: [3, "/check/"], study: [4, "/study"], map: [4, "/map"], plan: [4, "/plan"], prices: [4, "/plans"], checkout: [4, "/checkout/pass"], share: [4, "/share"], parent: [4, "/p/"], review: [5, "/review"], paid: [5, "/study"], tests: [5, "/tests"], "test-result": [5, "/tests/"], account: [5, "/account"] };
function demoHistory(S, weak, now) {
  const START = 17, at = (d, min = 0) => now - d * E.DAY + min * 60000 - 3600000, first = S.first;
  S.t = S.signed = at(START); S.days = []; S.log = []; S.answers.forEach((a) => { a.t = at(START); act(S, a.src === "check" ? "check" : "scan", a.c, a.ok, a.t); });
  S.closed.forEach((x) => { x.t = at(START); }); Object.assign(S.les[first], { t: at(START), opened: at(START), passed: at(START) }); S.access.t = S.buys[0].t = at(START); weak.delete(first);
  for (let d = START; d >= 0; d--) {
    if ([14, 9, 8, 3].includes(d)) continue; S.days.push(E.ymd(now - d * E.DAY)); if (d === START || d === 0) continue;
    if (d === 11 || d === 1) {
      const t = { id: id(6), t: at(d), len: 10, sec: 960, mod: 0, lvl: null, mods: [{ items: E.moduleItems(10, "mid", {}, Math.random), until: at(d) + 960000 }] }; S.tests.push(t); const found = new Set(d === 1 ? ["p1", "g4"] : []);
      if (d === 1) [...found].forEach((c, i) => { t.mods[0].items[i] = { c, seed: seed() }; });
      for (let m = 0; m < 2; m++) { t.mods[m].items.forEach((x, i) => { const a = K.make(x.c, x.seed).a; x.pick = weak.has(x.c) || found.has(x.c) || (d === 11 && i % 4 === 3) ? (a + 1) % 4 : a; }); closeModule(S, t, at(d, 32)); } found.forEach((c) => { for (let i = 0; i < 2 && E.states(S)[c] !== "gap"; i++) { S.answers.push({ c, ok: false, src: "review", t: at(d, 40) }); act(S, "review", c, false, at(d, 40)); } }); continue;
    }
    const q = E.queue(S)[0]; if (!q) continue; const c = q.id, was = E.states(S)[c], miss = d % 5 === 0, tries = miss ? 2 : 1;
    for (let i = 0; i < 3 * tries; i++) act(S, "check", c, miss && i < 2 ? false : i % 3 !== 1 || d % 2 === 0, at(d, i));
    if (d % 3 === 1) S.mist.slice(0, 2).forEach((m, i) => act(S, "review", m.c, i === 0, at(d, 20 + i)));
    S.les[c] = { t: at(d), opened: at(d), tries, passed: at(d, 9), ex: [seed(), seed(), seed()] }; S.answers.push({ c, ok: true, src: "check", t: at(d, 9) }); S.closed.push({ c, t: at(d, 9), was }); weak.delete(c);
  }
  S.mist.forEach((m, i) => { m.due = i < 3 ? now - 1 : now + (i % 5 + 1) * E.DAY; });
}
function demo(stage) {
  need(Object.prototype.hasOwnProperty.call(DEMO, stage), 404, "No such demo page."); const [lv, url] = DEMO[stage], old = Object.values(db.S).filter((x) => x.demo); old.slice(0, Math.max(0, old.length - 30)).forEach((x) => { delete db.S[x.token]; });
  const S = newS("A", {}), weak = new Set(["m3", ...K.des.m3]), now = Date.now(); S.demo = true;
  const answer = (n) => { while (S.scan.done < n) { const it = scanItem(S), ok = !weak.has(it.c); S.answers.push({ c: it.c, ok, idk: false, src: "scan", t: now }); if (!ok) remember(S, it.c, it.seed); S.scan.cur = null; S.scan.done++; } };
  answer(3); if (lv >= 1) { S.email = "demo-" + S.id; S.signed = now; } if (lv >= 2) { S.ob = true; S.name = "Sam"; S.date = exams()[0] || null; S.target = 700; S.score = 580; answer(5); }
  if (lv >= 3) { answer(E.SCAN_LEN); firstConcept(S); } const f = S.first; if (stage === "check") S.les[f] = { t: now, opened: now, tries: 0, passed: false, ex: [seed(), seed(), seed()] };
  if (lv >= 4) { S.les[f] = { t: now, opened: now, tries: 1, passed: now, ex: [seed(), seed(), seed()] }; const was = E.states(S)[f]; S.answers.push({ c: f, ok: true, src: "check", t: now }); S.closed.push({ c: f, t: now, was }); }
  if (lv >= 5) { buy(S, "pass", "student"); S.mist.forEach((m) => { m.due = now - 1; }); }
  if (stage === "test-result") { const t = { id: id(6), t: now, len: 10, sec: 960, mod: 0, lvl: null, mods: [{ items: E.moduleItems(10, "mid", {}, Math.random), until: now + 960000 }] }; S.tests.push(t); for (let m = 0; m < 2; m++) { t.mods[m].items.forEach((x) => { const a = K.make(x.c, x.seed).a; x.pick = weak.has(x.c) ? (a + 1) % 4 : a; }); closeModule(S, t); } }
  if (lv >= 6) demoHistory(S, weak, now);
  if (stage === "parent" || stage === "parent-dashboard") S.parent = id(); save();
  return { token: S.token, url: url + ({ lesson: f, check: f, parent: S.parent, "parent-dashboard": S.parent, "test-result": (S.tests[0] || {}).id }[stage] || "") };
}

/* ---------- analytics ---------- */
const FUNNEL = [["lp_view", "Landing view"], ["scan_start", "First answer"], ["signup_view", "Sign-up screen"], ["sign_up", "Signed up"], ["onboarding_complete", "Onboarding done"], ["scan_complete", "10 questions done"], ["lesson_open", "Lesson opened"], ["gap_closed", "First gap closed"], ["paywall_view", "Saw prices"], ["checkout_start", "Opened checkout"], ["purchase", "Paid (test)"]];
function pql(S) {
  const d = E.daysTo(S.date), dn = S.days.map((x) => Math.round((Date.parse(x) - Date.parse(E.ymd(S.signed || S.t))) / E.DAY));
  const sig = [["10 questions done", 25, S.scan.done >= E.SCAN_LEN], ["First gap closed", 25, S.closed.length > 0], ["Came back on day 1-3", 15, dn.some((x) => x >= 1 && x <= 3)], ["SAT within 90 days", 15, d !== null && d > 0 && d <= 90], ["Target 50+ above last score", 10, !!(S.target && S.score && S.target - S.score >= 50)], ["Shared with a parent", 10, !!S.seen.parent_invite]];
  return { score: sig.reduce((n, s) => n + (s[2] ? s[1] : 0), 0), sig };
}
function admin() {
  const L = Object.values(db.S).filter((S) => S.seen.lp_view && !S.demo), by = {};
  for (const e of events) (by[e.e] = by[e.e] || new Set()).add(e.s);
  const buys = L.flatMap((S) => S.buys), net = buys.filter((b) => !b.refunded).reduce((n, b) => n + b.price, 0);
  return { funnel: FUNNEL.map(([e, name]) => ({ e, name, ...Object.fromEntries(VARS.map((v) => [v, L.filter((S) => S.v === v && by[e] && by[e].has(S.id)).length])) })), visits: L.length, buys: buys.length, refunds: buys.filter((b) => b.refunded).length, parent: buys.filter((b) => b.payer === "parent").length, net,
    users: L.slice(-200).reverse().map((S) => ({ id: S.id, v: S.v, t: S.t, src: S.utm.utm_source || "direct", step: [...FUNNEL].reverse().find(([e]) => by[e] && by[e].has(S.id))[1], days: E.daysTo(S.date), closed: S.closed.length, first: S.first ? K.byId[S.first].name : null, paid: paid(S), ...pql(S) })) };
}

/* ---------- routes ---------- */
const VARS = ["A", "B", "C"];   // landings: questions first, test date first, example first
const CLIENT = new Set(["lp_view", "lp_cta", "signup_view", "result_view", "paywall_view", "plan_select", "checkout_start"]);
const R = {
  "POST /api/start": (b) => { const u = {}; for (const k of ["utm_source", "utm_medium", "utm_campaign"]) if (b.utm && typeof b.utm[k] === "string") u[k] = b.utm[k].slice(0, 60); const v = VARS.includes(b.v) ? b.v : VARS[crypto.randomInt(VARS.length)]; const S = newS(v, u); return { token: S.token, v }; },
  "POST /api/login": (b) => { const S = Object.values(db.S).find((x) => x.email && x.email === hash(String(b.email || "").trim().toLowerCase())); need(S, 404, "We can't find an account with this email. Start with the free questions."); const k = id(); db.links[k] = { token: S.token, t: Date.now() }; save(); return { link: "/auth/" + k }; },
  "POST /api/auth": (b) => { const l = db.links[b.k]; need(l && Date.now() - l.t < 30 * 60000, 410, "This link has expired. Ask for a new one."); delete db.links[b.k]; const S = db.S[l.token]; once(S, "link_open"); save(); return { token: S.token, next: nextStep(S), onboarded: S.ob }; },
  "GET /api/admin": () => admin(),
  "GET /api/topics": () => Object.keys(K.domains).map((d) => ({ id: d, name: K.domains[d], ru: U.ru[d], share: U.share[d], units: U.units.filter((u) => u.dom === d).map((u) => ({ name: u.name, ru: u.ru, topics: u.c.map((c) => ({ name: K.byId[c].name, skills: U.skills[c], pre: K.byId[c].pre.map((x) => K.byId[x].name) })) })) })),
  "GET /api/example": () => EXAMPLES.map((x) => ({ label: x.label, q: K.make(x.steps[0], x.seed).q, steps: x.steps.map((c, i) => ({ c, name: K.byId[c].name, ok: i === x.steps.length - 1 })) })),
  "POST /api/demo": (b) => demo(b.stage),
  "GET /api/outbox": () => Object.values(db.S).filter((S) => S.email).slice(-20).reverse().map((S) => ({ id: S.id, name: S.name, mail: outbox(S) })),
};
const A = {   // need a session
  "POST /api/track": (S, b) => { need(CLIENT.has(b.e), 422, "Unknown event."); const p = {}; if (b.p && typeof b.p === "object") for (const k of ["plan", "from", "place"]) if (typeof b.p[k] === "string") p[k] = b.p[k].slice(0, 40); if (["lp_view", "signup_view", "result_view"].includes(b.e)) once(S, b.e, p); else { S.seen[b.e] = S.seen[b.e] || Date.now(); ev(S, b.e, p); } save(); return {}; },
  "GET /api/me": (S) => { touch(S); const r = meJson(S); save(); return r; },
  "GET /api/dash": (S) => { need(S.scan.done >= E.SCAN_LEN, 409, "Finish the 10 questions first."); return dashJson(S); },
  "GET /api/scan": (S) => scanJson(S),
  "POST /api/scan": (S, b) => {
    need(S.scan.cur && S.scan.done < E.SCAN_LEN, 409, "No open question."); need(S.scan.done < 3 || (S.email && S.ob), 403, "Save your map first."); need(validChoice(b.choice) && b.n === S.scan.done + 1, 422, "Choose an answer.");
    const it = scanItem(S), ok = b.choice === it.a; once(S, "scan_start");
    S.answers.push({ c: it.c, ok, idk: b.choice === -1, src: "scan", t: Date.now() }); if (!ok) remember(S, it.c, it.seed);
    act(S, "scan", it.c, ok); S.scan.cur = null; S.scan.done++; ev(S, "scan_answer", { n: S.scan.done, concept: it.c, ok, idk: b.choice === -1 });
    if (S.scan.done === E.SCAN_LEN) { const f = firstConcept(S); ev(S, "scan_complete", { right: S.answers.filter((a) => a.ok).length, root: S.firstIsGap ? f : null }); }
    save(); return scanJson(S);
  },
  "POST /api/signup": (S, b) => {
    const e = String(b.email || "").trim().toLowerCase(); need(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length < 120, 422, "Enter a valid email address."); need(b.age === true, 422, "You need to be 13 or older to create an account.");
    need(!S.email, 409, "This map is already saved."); const h = hash(e); need(!Object.values(db.S).some((x) => x.email === h), 409, "This email already has an account. Sign in instead.", { login: true });
    S.email = h; S.signed = Date.now(); ev(S, "sign_up"); const k = id(); db.links[k] = { token: S.token, t: Date.now() }; save(); return { link: "/auth/" + k };
  },
  "POST /api/onboarding": (S, b) => {
    need(S.email, 403, "Create an account first."); const n = String(b.name || "").trim(); need(n.length >= 1 && n.length <= 40, 422, "Enter your first name.");
    const sc = (x, m) => { if (x === null || x === "" || x === undefined) return null; x = +x; need(Number.isInteger(x) && x >= 200 && x <= 800 && x % 10 === 0, 422, m); return x; };
    if (b.date) need(goodDate(b.date), 422, "Choose a date in the future.");
    const t = sc(b.target, "Enter a Math score from 200 to 800, in steps of 10."), s = sc(b.score, "Enter a Math score from 200 to 800, in steps of 10.");
    S.name = n; S.date = b.date || null; S.target = t; S.score = s; if (!S.ob) ev(S, "onboarding_complete", { days: E.daysTo(S.date), target: t, score: s }); S.ob = true; save(); return { next: nextStep(S) };
  },
  "POST /api/goal": (S, b) => { need(!S.ob, 409, "Change the date in your account."); need(goodDate(b.date), 422, "Choose a date in the future."); S.date = b.date; save(); return {}; },
  "GET /api/result": (S) => { need(S.scan.done >= E.SCAN_LEN, 409, "Finish the 10 questions first."); return resultJson(S); },
  "GET /api/plan": (S) => { need(S.scan.done >= E.SCAN_LEN, 409, "Finish the 10 questions first."); const p = E.plan(S), full = paid(S); return { ...p, days: p.days.slice(0, 21).map((d, i) => ({ ...d, items: d.items && d.items.map((x) => ({ id: x.id, name: x.name, state: x.state })), locked: !full })), paid: full, date: S.date }; },
  "GET /api/plans": (S) => ({ ...plansJson(S), paid: paid(S), closed: S.closed.length, left: E.queue(S).length, next: (E.queue(S)[0] || {}).name, count: E.count(E.states(S)) }),
  "POST /api/checkout": (S, b) => { need(S.email, 403, "Create an account first."); const a = buy(S, b.plan, "student"); return { access: a, next: nextStep(S) }; },
  "POST /api/refund": (S) => { const x = S.buys[S.buys.length - 1]; need(paid(S) && x && !x.refunded, 409, "There is no payment to refund."); need(Date.now() - x.t <= 7 * E.DAY, 409, "The 7-day refund period is over."); x.refunded = true; S.access = null; ev(S, "refund", { plan: x.plan, value: x.price }); save(); return {}; },
  "POST /api/parent": (S) => { need(S.email && S.scan.done >= E.SCAN_LEN, 409, "Finish the 10 questions first."); if (!S.parent) S.parent = id(); once(S, "parent_invite"); save(); return { link: "/p/" + S.parent }; },
  "GET /api/mistakes": (S) => ({ due: due(S).map((m) => ({ id: m.id, item: pub(K.make(m.c, m.seed)), step: m.step })), later: S.mist.filter((m) => !m.done && m.due > Date.now()).map((m) => ({ name: K.byId[m.c].name, due: m.due })), done: S.mist.filter((m) => m.done).length }),
  "POST /api/mistakes": (S, b) => {   // repeats after 1, 3 and 7 days with new numbers; a miss starts over
    const m = S.mist.find((x) => x.id === b.id && !x.done); need(m && m.due <= Date.now(), 404, "This question is not due."); need(validChoice(b.choice), 422, "Choose an answer.");
    const it = K.make(m.c, m.seed), ok = b.choice === it.a; m.step = ok ? m.step + 1 : 0; m.done = m.step >= 3; m.due = Date.now() + [1, 3, 7][Math.min(m.step, 2)] * E.DAY; m.seed = seed(); act(S, "review", m.c, ok); ev(S, "mistake_review", { concept: m.c, ok, step: m.step }); save(); return reveal(it, b.choice);
  },
  "POST /api/test/start": (S, b) => {
    need(paid(S), 402, "Practice tests are part of full access."); expire(S); let t = curTest(S);
    if (!t) { const len = b.len === 22 ? 22 : 10, sec = len === 22 ? 35 * 60 : 16 * 60; t = { id: id(6), t: Date.now(), len, sec, mod: 0, lvl: null, mods: [{ items: E.moduleItems(len, "mid", {}, Math.random), until: Date.now() + sec * 1000 }] }; S.tests.push(t); ev(S, "test_start", { len }); save(); }
    return testJson(S, t);
  },
  "GET /api/test": (S) => { expire(S); const t = curTest(S); return t ? testJson(S, t) : { none: true, last: (S.tests[S.tests.length - 1] || {}).id || null }; },
  "POST /api/test/answer": (S, b) => { expire(S); const t = curTest(S); need(t && b.mod === t.mod + 1, 409, "This module has ended."); const x = t.mods[t.mod].items[b.i]; need(x && Number.isInteger(b.choice) && b.choice >= 0 && b.choice <= 3, 422, "Choose an answer."); x.pick = b.choice; save(); return {}; },
  "POST /api/test/submit": (S, b) => { expire(S); const t = curTest(S) || S.tests[S.tests.length - 1]; need(t, 404, "No test."); if (!t.end && b.mod === t.mod + 1) closeModule(S, t); save(); return t.end ? { end: true, id: t.id } : testJson(S, t); },
};
const X = [   // routes with a parameter
  ["GET", /^\/api\/topic\/(\w+)$/, (S, b, c) => { need(Object.prototype.hasOwnProperty.call(K.byId, c), 404, "No such topic."); need(S.scan.done >= E.SCAN_LEN, 409, "Finish the 10 questions first."); return topicJson(S, c); }],
  ["GET", /^\/api\/lesson\/(\w+)$/, (S, b, c) => {
    need(K.byId[c], 404, "No such lesson."); need(S.scan.done >= E.SCAN_LEN, 409, "Finish the 10 questions first."); firstConcept(S); need(open(S, c), 402, "This lesson is part of full access.");
    const L = (S.les[c] = S.les[c] || { t: Date.now(), tries: 0, passed: false, ex: [seed(), seed(), seed()] }); if (!L.opened) { L.opened = Date.now(); ev(S, "lesson_open", { concept: c }); } save();
    const k = K.byId[c], n = L.tries >= 2 ? 3 : L.tries + 1, st = E.states(S);
    return { c, name: k.name, dom: K.domains[k.dom], idea: k.idea, trap: k.trap, state: st[c], tries: L.tries, passed: L.passed, examples: L.ex.slice(0, n).map((s) => { const it = K.make(c, s); return { q: it.q, table: it.table, a: it.o[it.a], why: it.why }; }), pre: k.pre.map((p) => ({ id: p, name: K.byId[p].name, s: st[p], open: open(S, p) })), unlocks: K.concepts.filter((x) => x.pre.includes(c)).map((x) => x.name) };
  }],
  ["POST", /^\/api\/check\/(\w+)\/start$/, (S, b, c) => {
    need(K.byId[c] && S.les[c], 409, "Open the lesson first."); need(open(S, c), 402, "This lesson is part of full access.");
    if (!S.chk || S.chk.c !== c || S.chk.i >= 3) { S.chk = { c, seeds: [seed(), seed(), seed()], i: 0, ok: [] }; S.les[c].tries++; ev(S, "check_start", { concept: c, attempt: S.les[c].tries }); save(); }
    return { c, name: K.byId[c].name, i: S.chk.i, ok: S.chk.ok, item: pub(K.make(c, S.chk.seeds[S.chk.i])) };
  }],
  ["POST", /^\/api\/check\/(\w+)\/answer$/, (S, b, c) => {
    const k = S.chk; need(k && k.c === c && k.i < 3 && b.i === k.i, 409, "Start the check first."); need(validChoice(b.choice), 422, "Choose an answer.");
    const it = K.make(c, k.seeds[k.i]), ok = b.choice === it.a, before = E.states(S)[c]; act(S, "check", c, ok); k.ok.push(ok); k.i++; const r = { ...reveal(it, b.choice), i: k.i };
    if (k.i < 3) r.item = pub(K.make(c, k.seeds[k.i]));
    else {
      r.done = true; r.right = k.ok.filter(Boolean).length; r.passed = r.right >= 2; const L = S.les[c];
      if (r.passed) { const st0 = E.count(E.states(S)); S.answers.push({ c, ok: true, src: "check", t: Date.now() }); if (!L.passed) { L.passed = Date.now(); S.closed.push({ c, t: Date.now(), was: before }); ev(S, "gap_closed", { concept: c, was: before, attempts: L.tries, right: r.right }); } S.mist.forEach((m) => { if (m.c === c && m.step === 0 && !m.done) m.due = Math.max(m.due, Date.now() + E.DAY); }); r.was = before; r.freed = st0.risk - E.count(E.states(S)).risk; }
      else ev(S, "check_failed", { concept: c, attempt: L.tries, right: r.right });
      r.next = nextStep(S); r.count = E.count(E.states(S));
    }
    save(); return r;
  }],
  ["GET", /^\/api\/test\/([\w-]+)\/result$/, (S, b, t) => { const x = S.tests.find((y) => y.id === t && y.end); need(x, 404, "No result."); return testResult(x); }],
];
const P = [   // parent pages: the link itself is the key
  ["GET", /^\/api\/p\/([\w-]+)$/, (S) => { once(S, "parent_view"); save(); return parentJson(S); }],
  ["POST", /^\/api\/p\/([\w-]+)\/checkout$/, (S, b) => { ev(S, "checkout_start", { plan: String(b.plan).slice(0, 10), from: "parent" }); return { access: buy(S, b.plan, "parent") }; }],
];

/* ---------- http ---------- */
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml" };
const send = (res, code, body, type = "application/json; charset=utf-8") => { res.writeHead(code, { "content-type": type, "cache-control": "no-store", "x-robots-tag": "noindex, nofollow, noarchive", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "content-security-policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'" }); res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body)); };
const body = (req) => new Promise((ok, no) => { let s = ""; req.on("data", (c) => { s += c; if (s.length > 20000) { no(new Err(413, "Too large.")); req.destroy(); } }); req.on("end", () => { try { const j = s ? JSON.parse(s) : {}; ok(j && typeof j === "object" ? j : {}); } catch (e) { no(new Err(400, "Bad JSON.")); } }); });
const server = http.createServer(async (req, res) => {
  try {
    const p = new URL(req.url, "http://x").pathname, key = req.method + " " + p;
    if (p.startsWith("/api/")) {
      /* the MVP is local: refuse other hosts and cross-site writes */
      need(/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host || ""), 403, "Local only."); const o = req.headers.origin; need(!o || o === "http://" + req.headers.host, 403, "Cross-site request refused.");
      const b = req.method === "POST" ? await body(req) : {}, own = (T) => Object.prototype.hasOwnProperty.call(T, key);
      if (own(R)) return send(res, 200, R[key](b));
      for (const [m, re, fn] of P) { const x = req.method === m && re.exec(p); if (x) { const S = Object.values(db.S).find((y) => y.parent === x[1]); need(S, 404, "This link does not work."); return send(res, 200, fn(S, b)); } }
      const tok = (req.headers.authorization || "").replace(/^Bearer /, ""), S = Object.prototype.hasOwnProperty.call(db.S, tok) ? db.S[tok] : null; need(S, 401, "Start again from the home page.");
      if (own(A)) return send(res, 200, A[key](S, b));
      for (const [m, re, fn] of X) { const x = req.method === m && re.exec(p); if (x) return send(res, 200, fn(S, b, x[1])); }
      throw new Err(404, "Not found.");
    }
    if (req.method !== "GET") throw new Err(405, "Method not allowed.");
    const f = ["/app.js", "/app.css", "/admin.js", "/team.js", "/favicon.svg"].includes(p) ? p.slice(1) : ["/admin", "/links", "/research", "/insights", "/topics"].includes(p) ? p.slice(1) + ".html" : "index.html";
    return send(res, 200, fs.readFileSync(path.join(PUB, f)), MIME[path.extname(f)]);
  } catch (e) { if (!(e instanceof Err)) console.error(e); if (!res.headersSent) send(res, e.code > 399 && e.code < 600 ? e.code : 500, { error: e instanceof Err ? e.message : "Something went wrong. Try again.", ...(e.extra || {}) }); }
});
process.on("uncaughtException", (e) => console.error("uncaught", e));
server.listen(PORT, HOST, () => console.log(`AceBlix MVP: http://${HOST}:${PORT}  (admin: /admin)`));

};
/* Runs server.js inside the browser for the static GitHub Pages demo.
   Data stays in this browser (localStorage). server.js is booted again for every request, so open tabs do not overwrite each other.
   build-pages.js puts this after: const BASE = "...", MODULES = { "./content.js": fn, "./engine.js": fn }, SERVER = fn */
const PRE = "aceblix_mvp:", mem = {};
const files = {
  get: (k) => { try { const v = localStorage.getItem(PRE + k); return v === null ? (k in mem ? mem[k] : null) : v; } catch (e) { return k in mem ? mem[k] : null; } },
  set: (k, v) => { try { localStorage.setItem(PRE + k, v); delete mem[k]; } catch (e) { mem[k] = v; } },
  del: (k) => { delete mem[k]; try { localStorage.removeItem(PRE + k); } catch (e) { /* storage is off */ } },
};
const fs = {
  mkdirSync() {}, existsSync: (f) => files.get(f) !== null, readFileSync: (f) => files.get(f), writeFileSync: (f, s) => files.set(f, s),
  renameSync: (a, b) => { files.set(b, files.get(a)); files.del(a); }, appendFileSync: (f, s) => files.set(f, (files.get(f) || "") + s),
};
const path = { join: (...a) => a.filter(Boolean).join("/"), extname: (f) => (/\.\w+$/.exec(f) || [""])[0] };

function sha256(text) {
  const primes = []; for (let n = 2; primes.length < 64; n++) if (primes.every((p) => n % p)) primes.push(n);
  const frac = (x) => ((x - Math.floor(x)) * 4294967296) >>> 0, K = primes.map((p) => frac(Math.cbrt(p))), H = primes.slice(0, 8).map((p) => frac(Math.sqrt(p)));
  const m = [...new TextEncoder().encode(text)], bits = m.length * 8; m.push(128); while (m.length % 64 !== 56) m.push(0);
  for (let i = 7; i >= 0; i--) m.push(Math.floor(bits / 2 ** (8 * i)) & 255);
  const rot = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < m.length; o += 64) {
    const w = []; for (let i = 0; i < 16; i++) w[i] = (m[o + 4 * i] << 24) | (m[o + 4 * i + 1] << 16) | (m[o + 4 * i + 2] << 8) | m[o + 4 * i + 3];
    for (let i = 16; i < 64; i++) { const a = w[i - 15], b = w[i - 2]; w[i] = (w[i - 16] + (rot(a, 7) ^ rot(a, 18) ^ (a >>> 3)) + w[i - 7] + (rot(b, 17) ^ rot(b, 19) ^ (b >>> 10))) | 0; }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    [a, b, c, d, e, f, g, h].forEach((x, i) => { H[i] = (H[i] + x) | 0; });
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
}
const cryptoShim = {
  randomBytes: (n) => {
    const b = crypto.getRandomValues(new Uint8Array(n));
    return { readUInt32LE: () => new DataView(b.buffer).getUint32(0, true), toString: (f) => (f === "hex" ? [...b].map((x) => x.toString(16).padStart(2, "0")).join("") : btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")) };
  },
  randomInt: (n) => Math.floor(Math.random() * n),
  createHash: () => { let s = ""; const h = { update: (x) => { s += x; return h; }, digest: () => sha256(s) }; return h; },
};

const cache = {};
function load(name) { if (!cache[name]) { const m = { exports: {} }; cache[name] = m; MODULES[name](m, m.exports, load); } return cache[name].exports; }
function request(method, url, headers, text) {
  let handler, pending = null;
  const need = { http: { createServer: (h) => { handler = h; return { listen() {} }; } }, fs, path, crypto: cryptoShim };
  SERVER((n) => need[n] || load(n), { env: {}, on() {}, exit() {} }, "", { isBuffer: () => false }, (fn) => { pending = fn; return 1; }, () => {});
  return new Promise((ok) => {
    const req = { method, url, headers: { ...headers, host: "localhost" }, destroy() {}, on: (e, fn) => { if (e === "data" && text) fn(text); if (e === "end") fn(); } };
    const res = { headersSent: false, writeHead(code) { res.code = code; res.headersSent = true; }, end(body) { if (pending) pending(); ok({ ok: res.code < 400, status: res.code, text: async () => body, json: async () => JSON.parse(body) }); } };
    handler(req, res);
  });
}
/* one request at a time: each one reads the saved data and writes it back, so two in parallel would erase each other */
let queue = Promise.resolve();
const inTurn = (fn) => { const r = queue.then(fn); queue = r.catch(() => {}); return r; };
const realFetch = window.fetch && window.fetch.bind(window);
window.fetch = (u, o = {}) => (typeof u === "string" && u.startsWith("/api/") ? inTurn(() => request(o.method || "GET", u, o.headers || {}, o.body)) : realFetch(u, o));
window.BASE = BASE;

/* the app writes links as /path: add the folder of the project site */
const fix = () => document.querySelectorAll('a[href^="/"]').forEach((a) => { const h = a.getAttribute("href"); if (h !== BASE && !h.startsWith(BASE + "/")) a.setAttribute("href", BASE + h); });
if (window.MutationObserver) new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true });
})();
