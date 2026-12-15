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
