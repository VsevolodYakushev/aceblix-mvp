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
  return { q: `What is the value of ${A} + ${B} × (${c} − ${d})^2?`, a: num(A + B * k * k), w: [(A + B) * k * k, A + (B * k) ** 2, A + B * (c * c - d * d)].map(num), why: `(${c} − ${d})^2 = ${k * k}. Then ${B} × ${k * k} = ${B * k * k}, and ${A} + ${B * k * k} = ${num(A + B * k * k)}.`, v: Function(`return ${A}+${B}*(${c}-${d})**2`)() === A + B * k * k };
});
C("f2", "F", "Operations with negative numbers", 1, [], "Subtracting a negative is the same as adding. A product of two negatives is positive.", "Dropping one of the two minus signs.", (r) => {
  const A = r.i(3, 15), B = r.i(2, 7), c = r.i(2, 7), a = -A + B * c;
  return { q: `What is the value of −${A} − (−${B}) × ${c}?`, a: num(a), w: [-A - B * c, (-A + B) * c, A + B * c, -a].map(num), why: `(−${B}) × ${c} = −${B * c}. Subtracting −${B * c} means adding ${B * c}: −${A} + ${B * c} = ${num(a)}.`, v: Function(`return -${A}-(-${B})*${c}`)() === a };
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
