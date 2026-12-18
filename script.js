// =========================================================
// HSD Kulübü - Etkileşimler
// =========================================================

// Başvuruların iletileceği WhatsApp numarası (ülke koduyla, boşluksuz).
const KULUP_WHATSAPP = "905322383211";

// ---------- Menü ----------
const nav = document.querySelector(".nav");
const toggle = document.querySelector(".nav__toggle");
const links = document.querySelector(".nav__links");

toggle.addEventListener("click", () => {
  const open = links.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", open);
});
links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    links.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  })
);
window.addEventListener("scroll", () => {
  nav.classList.toggle("is-scrolled", window.scrollY > 10);
}, { passive: true });

// Aktif menü bağlantısı
const sections = [...document.querySelectorAll("section[id]")];
const navLinks = [...links.querySelectorAll("a:not(.btn)")];
const activeObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      navLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + e.target.id));
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
sections.forEach((s) => activeObs.observe(s));

// ---------- Etkileşimli terminal ----------
const typed = document.getElementById("typed");
const termBody = document.getElementById("termBody");
const termForm = document.getElementById("termForm");
const termInput = document.getElementById("termInput");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function esc(s) { return s.replace(/[&<>]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[m])); }

const intro = [
  { t: "$ hsd fikir --yeni", c: "p" },
  { t: "✓ Bölüm: fark etmez", c: "ok" },
  { t: "$ hsd ekip --kur", c: "p" },
  { t: "✓ 14 yazılımcı hazır (web · oyun · mobil)", c: "ok" },
  { t: "$ hsd yarisma --hedef TEKNOFEST,TUBITAK", c: "p" },
  { t: "✓ Başvuru hazır. Bol şans! 🚀", c: "ok" },
  { t: "", c: "dim" },
  { t: "Bu terminal gerçek, bir komut yaz ya da aşağıdan seç 👇", c: "dim" },
];

function print(lines) {
  typed.insertAdjacentHTML("beforeend", lines.map((l) => `<span class="${l.c || ""}">${l.html || esc(l.t)}</span>`).join("\n") + "\n");
  termBody.scrollTop = termBody.scrollHeight;
}

const commands = {
  yardim: () => [
    { t: "Kullanılabilir komutlar:", c: "w" },
    { t: "  ekipler      teknik ve proje ekiplerimiz", c: "dim" },
    { t: "  yarismalar   hedeflediğimiz yarışmalar", c: "dim" },
    { t: "  surec        fikirden yarışmaya 5 adım", c: "dim" },
    { t: "  iletisim     bize nasıl ulaşırsın", c: "dim" },
    { t: "  basvur       başvuru formuna git", c: "dim" },
    { t: "  neden        neden HSD?", c: "dim" },
    { t: "  temizle      ekranı temizle", c: "dim" },
  ],
  ekipler: () => [
    { t: "teknik/", c: "w" },
    { t: "  ├── web/  web siteleri ve uygulamalar", c: "ok" },
    { t: "  ├── oyun/ oyun prototipleri, game jam", c: "ok" },
    { t: "  └── mobil/ Android & iOS uygulamaları", c: "ok" },
    { t: "proje/", c: "w" },
    { t: "  └── fikir analizi · takvim · rapor · sunum", c: "ok" },
    { t: "→ toplam 14 yazılımcı", c: "dim" },
  ],
  yarismalar: () => [
    { t: "[1] TEKNOFEST", c: "ok" },
    { t: "[2] TÜBİTAK 2204 (lise)", c: "ok" },
    { t: "[3] TÜBİTAK 2209 (üniversite)", c: "ok" },
    { t: "[4] Huawei ICT Competition", c: "ok" },
    { t: "[5] Hackathon & Game Jam", c: "ok" },
    { t: "→ hangisi sana uygun? 'eslestir' yaz", c: "dim" },
  ],
  surec: () => [
    { t: "01 fikrini getir → 02 değerlendirme → 03 ekip kurulumu", c: "ok" },
    { t: "→ 04 geliştirme → 05 yarışma 🏆", c: "ok" },
  ],
  iletisim: () => [
    { t: "telefon   0532 238 32 11", c: "ok" },
    { html: 'whatsapp  <a href="https://wa.me/905322383211" target="_blank" rel="noopener">wa.me/905322383211</a>', c: "ok" },
    { t: "→ ya da 'basvur' yazıp formu doldur", c: "dim" },
  ],
  basvur: () => { setTimeout(() => document.getElementById("basvuru").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }), 500); return [{ t: "Başvuru formuna yönlendiriliyorsun...", c: "ok" }]; },
  eslestir: () => { setTimeout(() => document.getElementById("eslestir").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }), 500); return [{ t: "Yarışma eşleştiriciye gidiliyor...", c: "ok" }]; },
  neden: () => [
    { t: "Çünkü en iyi fikirler farklı bölümlerin buluştuğu yerde doğar.", c: "ok" },
    { t: "Sen fikri getir, gerisini birlikte yaparız. 🤝", c: "ok" },
  ],
  sudo: () => [{ t: "Bu kulüpte herkes eşit, sudo'ya gerek yok 😄", c: "dim" }],
};
const aliases = { help: "yardim", "?": "yardim", clear: "temizle", ekip: "ekipler", yarisma: "yarismalar", iletisim: "iletisim", basvuru: "basvur", hsd: "neden", ls: "ekipler", contact: "iletisim" };

function normalize(s) {
  return s.trim().toLocaleLowerCase("tr").replace(/^hsd\s+/, "")
    .replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").split(/\s+/)[0];
}

let busy = true;
function run(raw) {
  if (busy) return;
  const cmd = normalize(raw);
  print([{ html: `<span class="ps">hsd ~ $</span> ${esc(raw.trim())}`, c: "" }]);
  if (!cmd) return;
  const key = aliases[cmd] || cmd;
  if (key === "temizle") { typed.innerHTML = ""; return; }
  const fn = commands[key];
  print(fn ? fn() : [{ t: `'${cmd}' komutu bulunamadı. 'yardim' yazmayı dene.`, c: "err" }]);
}

termForm.addEventListener("submit", (e) => {
  e.preventDefault();
  run(termInput.value);
  termInput.value = "";
});
document.querySelectorAll(".terminal__chips button").forEach((b) =>
  b.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    termInput.value = "";
    for (const ch of b.dataset.cmd) { termInput.value += ch; await sleep(reduce ? 0 : 35); }
    busy = false;
    run(termInput.value);
    termInput.value = "";
  })
);
termBody.addEventListener("click", (e) => { if (!e.target.closest("a")) termInput.focus({ preventScroll: true }); });

async function typeIntro() {
  if (reduce) { print(intro); busy = false; return; }
  for (const l of intro) {
    const span = document.createElement("span");
    span.className = l.c;
    typed.appendChild(span);
    for (let i = 1; i <= l.t.length; i++) {
      span.textContent = l.t.slice(0, i);
      await sleep(l.c === "p" ? 32 : 12);
    }
    typed.appendChild(document.createTextNode("\n"));
    await sleep(l.c === "p" ? 220 : 320);
  }
  busy = false;
}
typeIntro();

// ---------- Sayaçlar ----------
const counters = document.querySelectorAll(".stat__num[data-count]");
const countObs = new IntersectionObserver((entries, obs) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const target = +el.dataset.count;
    const suffix = el.dataset.suffix || "";
    const start = performance.now();
    const dur = 1200;
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + (p === 1 ? suffix : "");
      if (p < 1) requestAnimationFrame(step);
    };
    reduce ? (el.textContent = target + suffix) : requestAnimationFrame(step);
    obs.unobserve(el);
  });
}, { threshold: 0.6 });
counters.forEach((c) => countObs.observe(c));

// ---------- Kaydırınca beliren öğeler ----------
const revealTargets = document.querySelectorAll(".section__head, .bento__card, .step, .team, .comp, .project, .faq details, .matcher, .apply, .contact, .matcher-intro, .faq-wrap > div:first-child, .apply-intro > h2");
revealTargets.forEach((el) => el.classList.add("reveal"));
const revealObs = new IntersectionObserver((entries, obs) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("is-visible");
      obs.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
revealTargets.forEach((el) => revealObs.observe(el));

// ---------- Yarışma eşleştirici ----------
const matcher = document.getElementById("matcher");
const matcherResult = document.getElementById("matcherResult");

matcher.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(matcher));
  const list = [];

  if (d.level === "lise") {
    list.push("TÜBİTAK 2204 Lise Öğrencileri Araştırma Projeleri");
    list.push("TEKNOFEST lise kategorileri");
  } else {
    list.push("TEKNOFEST teknoloji yarışmaları");
    if (d.stage === "fikir") list.push("TÜBİTAK 2209-A Üniversite Öğrencileri Araştırma Projeleri");
  }
  if (d.area === "ag") list.push("Huawei ICT Competition (Ağ / Bulut / Yapay Zekâ)");
  if (d.area === "yazilim" && d.level === "universite") list.push("Huawei ICT Competition (Innovation kategorisi)");
  if (d.area === "donanim") list.push("TEKNOFEST robotik ve insansız sistem kategorileri");
  if (d.area === "sosyal") list.push("TEKNOFEST İnsanlık Yararına Teknoloji / Sağlık / Eğitim kategorileri");
  if (d.stage === "prototip") list.push("Hackathon ve ideathonlar (prototipini hızlıca sahneye çıkar)");

  const unique = [...new Set(list)];
  matcherResult.innerHTML = `
    <h4>Sana uygun olabilecek yarışmalar:</h4>
    <ul>${unique.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
    <p class="muted" style="margin-top:.75rem;font-size:.9rem">Kesin karar için proje ekibimizle görüş. Başvuru tarihleri her yıl değişebilir.</p>
    <a href="#basvuru" class="btn btn--red btn--sm" style="margin-top:1rem">Projemi getir →</a>`;
});

// ---------- Proje filtreleri ----------
const filterBtns = document.querySelectorAll(".filter");
const projects = document.querySelectorAll(".project");
filterBtns.forEach((btn) =>
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
    const f = btn.dataset.filter;
    projects.forEach((p) => {
      const show = f === "all" || p.dataset.cat === f || p.dataset.cat === "all";
      p.classList.toggle("is-hidden", !show);
    });
  })
);

// ---------- Başvuru formu ----------
const applyForm = document.getElementById("applyForm");
const applyNote = document.getElementById("applyNote");

applyForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(applyForm));
  const konu = d.tur === "proje" ? "HSD - Proje Başvurusu" : "HSD - Ekip Başvurusu";
  const govde = `Ad Soyad: ${d.ad}\nBölüm: ${d.bolum}\nE-posta: ${d.eposta}\n\n${d.mesaj}`;

  const metin = `*${konu}*\n\n${govde}`;
  window.open(`https://wa.me/${KULUP_WHATSAPP}?text=${encodeURIComponent(metin)}`, "_blank", "noopener");
  applyNote.className = "apply__note ok";
  applyNote.textContent = "Teşekkürler! WhatsApp açıldı, mesajı göndermeyi unutma.";
  applyForm.reset();
});

// ---------- Yıl ----------
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Açılış jeneriği (sinematik) ----------
(function () {
  const root = document.documentElement;
  const intro = document.getElementById("intro");
  if (!intro || !root.classList.contains("intro-on")) return;

  // VHS / CRT paraziti: WebGL ile tam çözünürlükte (desteklenmezse 2D yedek)
  const cvs = document.getElementById("introNoise");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let level = 1;           // parazit parlaklığı (0-1)
  let rafId, running = true;
  const tStart = performance.now();

  function fit() {
    cvs.width = Math.round(innerWidth * dpr);
    cvs.height = Math.round(innerHeight * dpr);
  }
  fit();
  window.addEventListener("resize", fit);

  const gl = cvs.getContext("webgl", { antialias: false, premultipliedAlpha: false }) || cvs.getContext("experimental-webgl");
  if (gl) {
    const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    const fs = `
precision highp float;
uniform vec2 res; uniform float t; uniform float lvl; uniform float dpr;
float h(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float h1(float x){ return fract(sin(x * 91.3458) * 47453.5453); }
float grain(vec2 px, float ft){ float k = mod(ft, 97.0); return h(floor(px / (1.25 * dpr)) + vec2(k * 131.7, k * 71.3)); }
void main(){
  vec2 uv = gl_FragCoord.xy / res;
  // CRT bombe (namlu) eğriliği
  vec2 cc = uv - 0.5;
  float d = dot(cc, cc);
  vec2 cuv = uv + cc * d * 0.22;
  vec2 edge = smoothstep(0.0, 0.012, cuv) * smoothstep(0.0, 0.012, 1.0 - cuv);
  float mask = edge.x * edge.y;
  float ft = floor(t * 30.0);                       // 30 fps parazit
  vec2 px = cuv * res;
  float line = floor(px.y / (2.0 * dpr));           // tarama satırı
  // yatay senkron kayması + ara sıra yırtılma bandı
  float jit = (h1(line + ft * 13.0) - 0.5) * 3.0 * dpr;
  float tearY = fract(h1(floor(t * 1.7)) + t * 0.08);
  float tear = smoothstep(0.035, 0.0, abs(cuv.y - tearY));
  jit += tear * (h1(ft) - 0.5) * 60.0 * dpr;
  float roll = fract(cuv.y * 0.6 - t * 0.12);      // yavaş kayan parlak bant
  float band = smoothstep(0.0, 0.08, roll) * smoothstep(0.22, 0.08, roll);
  // renk kayması: R ve B kanalları yatayda kayık örneklenir
  float ca = (2.5 + tear * 10.0) * dpr;
  float r = grain(px + vec2(jit + ca, 0.0), ft);
  float g = grain(px + vec2(jit, 0.0), ft);
  float b = grain(px + vec2(jit - ca, 0.0), ft);
  vec3 col = vec3(r, g, b);
  float lum = (r + g + b) / 3.0;
  col = mix(vec3(lum), col, 0.2);                  // hafif renkli kumlanma
  col = smoothstep(0.08, 0.98, col); col = pow(col, vec3(1.6)) * 1.25; // kontrast
  col += band * 0.22 + tear * 0.25;
  col *= 0.9 + 0.1 * h1(ft * 0.37);                 // parlaklık titremesi
  // tarama çizgileri
  float sl = 0.72 + 0.28 * sin(gl_FragCoord.y * 3.14159 / (1.5 * dpr));
  col *= sl;
  // fosfor ışıması ve vinyet
  float vig = pow(16.0 * cuv.x * cuv.y * (1.0 - cuv.x) * (1.0 - cuv.y), 0.28);
  col *= vig * lvl;
  col += vec3(0.02, 0.025, 0.03) * vig;             // camın soğuk parıltısı
  gl_FragColor = vec4(col * mask, 1.0);
}`;
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, mk(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "res"), uT = gl.getUniformLocation(prog, "t"),
          uL = gl.getUniformLocation(prog, "lvl"), uD = gl.getUniformLocation(prog, "dpr");
    let shown = 1;
    const draw = () => {
      if (!running) return;
      shown += (level - shown) * 0.06;               // yumuşak kararma
      gl.viewport(0, 0, cvs.width, cvs.height);
      gl.uniform2f(uRes, cvs.width, cvs.height);
      gl.uniform1f(uT, (performance.now() - tStart) / 1000);
      gl.uniform1f(uL, shown);
      gl.uniform1f(uD, dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      rafId = requestAnimationFrame(draw);
    };
    draw();
  } else {
    // Yedek: 2D canvas paraziti
    const ctx = cvs.getContext("2d");
    const W = 320, H = Math.round(320 * innerHeight / innerWidth) || 180;
    cvs.width = W; cvs.height = H;
    const img = ctx.createImageData(W, H), u32 = new Uint32Array(img.data.buffer);
    const draw = () => {
      if (!running) return;
      for (let i = 0; i < u32.length; i++) { const v = (Math.random() * 255 * level) | 0; u32[i] = (255 << 24) | (v << 16) | (v << 8) | v; }
      ctx.putImageData(img, 0, 0);
      rafId = requestAnimationFrame(draw);
    };
    draw();
  }

  // VHS zaman kodu
  const tc = document.getElementById("introTc");
  const t0 = performance.now();
  const tcTimer = setInterval(() => {
    const ms = performance.now() - t0;
    const f = Math.floor((ms % 1000) / 40), s = Math.floor(ms / 1000);
    tc.textContent = `00:00:${String(s).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
  }, 40);

  const timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const glitch = (dur) => { intro.classList.add("glitch"); at(dur, () => intro.classList.remove("glitch")); };
  let finished = false;

  function finish() {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    try { sessionStorage.setItem("hsd-intro-seen", "1"); } catch (e) {}
    intro.classList.add("is-end", "is-done");
    setTimeout(() => {
      running = false; codeOn = false; cancelAnimationFrame(rafId); cancelAnimationFrame(codeRaf); clearInterval(tcTimer);
      root.classList.remove("intro-on");
      intro.remove();
    }, 950);
  }

  // ---- Kod satırları → "MBB" harflerine dönüşen karakterler ----
  const code = document.getElementById("introCode");
  const cx = code.getContext("2d");
  const CW = Math.round(innerWidth * dpr), CH = Math.round(innerHeight * dpr);
  code.width = CW; code.height = CH;
  const snippets = [
    "const hsd = new Kulup({ bolum: '*' });", "if (fikir) ekip.kur(fikir);", "git commit -m 'ilk prototip'",
    "await proje.gelistir();", "</> web · oyun · mobil", "yarisma.basvur('TEKNOFEST');", "for (const dev of ekip) dev.kodla();",
    "npm run build && deploy", "return birlikte(gelistir, yarıs);", "export default HSD;", "while (!hazir) test();",
    "01001000 01010011 01000100", "tubitak.rapor.yaz();", "{ fikir: true, bolum: 'fark etmez' }", "sudo hsd --boot",
  ];
  const glyphs = "{}[]()<>/=;:+*01#$&%ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  const fs = Math.round(14 * dpr), lh = Math.round(22 * dpr);
  const monoFont = `500 ${fs}px "JetBrains Mono", ui-monospace, monospace`;
  cx.font = monoFont;
  const charW = cx.measureText("M").width;

  // Hedef noktalar: DOM'daki "MBB" yazısıyla aynı yere, aynı yazı tipiyle örneklenir
  function sampleTargets() {
    const el = document.querySelector(".present__name");
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const off = document.createElement("canvas");
    off.width = CW; off.height = CH;
    const o = off.getContext("2d");
    o.fillStyle = "#fff";
    o.font = `${cs.fontWeight} ${parseFloat(cs.fontSize) * dpr}px ${cs.fontFamily}`;
    o.textAlign = "center"; o.textBaseline = "middle";
    o.fillText("MBB", (r.left + r.width / 2) * dpr, (r.top + r.height / 2) * dpr + parseFloat(cs.fontSize) * dpr * 0.04);
    const data = o.getImageData(0, 0, CW, CH).data;
    const step = Math.max(4, Math.round(parseFloat(cs.fontSize) / 22)) * dpr;
    const pts = [];
    for (let y = 0; y < CH; y += step) for (let x = 0; x < CW; x += step)
      if (data[(y * CW + x) * 4 + 3] > 140) pts.push([x, y]);
    return pts;
  }

  let parts = [], codeOn = false, phase = "rain", phaseT = 0, codeAlpha = 0, codeRaf;
  function buildRows(targetCount) {
    const rows = [];
    const nRows = Math.ceil(CH / lh) + 2;
    for (let i = 0; i < nRows; i++) {
      let x = Math.random() * CW * 0.3 - CW * 0.05;
      const y = i * lh;
      while (x < CW) {
        const str = snippets[(Math.random() * snippets.length) | 0];
        for (const ch of str) {
          if (ch !== " " && x > -charW && x < CW) rows.push({ x, y, ch, red: Math.random() < 0.12 });
          x += charW;
        }
        x += charW * (2 + Math.random() * 10);
      }
    }
    // karıştır, ilk N tanesi hedefe uçacak
    for (let i = rows.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [rows[i], rows[j]] = [rows[j], rows[i]]; }
    return rows;
  }
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function drawCode(now) {
    if (!codeOn) return;
    const dt = now - phaseT;
    cx.clearRect(0, 0, CW, CH);
    cx.font = monoFont;
    cx.textBaseline = "top";
    codeAlpha = Math.min(1, codeAlpha + 0.04);
    const scroll = phase === "rain" ? dt * 0.03 * dpr : 0;
    for (const p of parts) {
      if (Math.random() < 0.02) p.ch = glyphs[(Math.random() * glyphs.length) | 0];
      let x = p.x, y = p.y, a = codeAlpha;
      if (phase === "rain") {
        y = ((p.y - scroll) % (CH + lh) + CH + lh) % (CH + lh) - lh;
        x += (Math.random() < 0.004 ? (Math.random() - 0.5) * 30 * dpr : 0); // kod satırında parazit sıçraması
        a *= p.red ? 0.9 : 0.55;
      } else if (phase === "gather") {
        const k = Math.min(1, Math.max(0, (dt - p.delay) / 1100));
        const e = ease(k);
        if (p.tx !== undefined) {
          x = p.sx + (p.tx - p.sx) * e;
          y = p.sy + (p.ty - p.sy) * e;
          a = 0.55 + 0.45 * e;
        } else {
          x = p.sx; y = p.sy - e * 40 * dpr;
          a = codeAlpha * 0.55 * (1 - Math.min(1, dt / 700));
        }
      } else if (phase === "fade") {
        if (p.tx === undefined) continue;
        x = p.tx; y = p.ty;
        a = Math.max(0, 1 - dt / 450);
      }
      if (a <= 0.01) continue;
      cx.globalAlpha = a;
      cx.fillStyle = p.red ? "#ff3b5c" : (phase === "gather" && p.tx !== undefined ? "#ffffff" : "#9ef0bd");
      cx.fillText(p.ch, x - charW / 2, y - fs / 2);
    }
    cx.globalAlpha = 1;
    codeRaf = requestAnimationFrame(drawCode);
  }

  function startRain() {
    parts = buildRows();
    codeOn = true; phase = "rain"; phaseT = performance.now();
    codeRaf = requestAnimationFrame(drawCode);
  }
  function startGather() {
    const now = performance.now();
    const scroll = (now - phaseT) * 0.03 * dpr;
    const targets = sampleTargets();
    // satırlardaki şu anki konumları sabitle
    for (const p of parts) { p.sx = p.x; p.sy = ((p.y - scroll) % (CH + lh) + CH + lh) % (CH + lh) - lh; }
    // her hedefe en yakın uygun karakter yerine rastgele bir karakter: uçuşlar ekranın her yerinden gelsin
    const n = Math.min(targets.length, parts.length);
    for (let i = 0; i < n; i++) {
      const p = parts[i];
      p.tx = targets[i][0]; p.ty = targets[i][1];
      p.red = false;
      p.delay = Math.random() * 420;
    }
    for (let i = n; i < targets.length; i++) { // karakter yetmezse yenisini kenardan getir
      const t = targets[i];
      parts.push({ ch: glyphs[(Math.random() * glyphs.length) | 0], sx: Math.random() * CW, sy: Math.random() < 0.5 ? -lh : CH + lh, tx: t[0], ty: t[1], delay: Math.random() * 420 });
    }
    phase = "gather"; phaseT = now;
  }
  function startFade() { phase = "fade"; phaseT = performance.now(); }

  // Kurgu
  const status = document.getElementById("introStatus");
  const boot = document.getElementById("introBoot");
  let bootPct = 0;
  const bootTimer = setInterval(() => { bootPct = Math.min(100, bootPct + 1 + Math.random() * 2.2); boot.textContent = "BOOT " + Math.floor(bootPct) + "%"; }, 55);
  timers.push(setTimeout(() => clearInterval(bootTimer), 6000));

  at(450, () => glitch(90));
  at(950, () => glitch(140));
  at(1300, () => { level = 0; startRain(); status.innerHTML = "<b>●</b> SİNYAL BULUNDU"; status.classList.add("ok"); glitch(160); });
  at(2500, () => { startGather(); status.innerHTML = "<b>●</b> DERLENİYOR"; });
  at(4050, () => { startFade(); intro.classList.add("is-present"); status.innerHTML = "<b>●</b> HAZIR"; });
  at(4500, () => glitch(110));
  at(5000, () => glitch(70));
  at(5250, () => glitch(120));
  at(5800, () => intro.classList.add("is-off"));          // ekran kapanır
  at(6450, () => { running = false; codeOn = false; cancelAnimationFrame(codeRaf); intro.classList.add("is-logo"); }); // ışık, logo
  at(9000, () => intro.classList.add("is-end"));
  at(9400, finish);

  document.getElementById("introSkip").addEventListener("click", finish);
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") finish(); });
})();
