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
    try { localStorage.setItem("hsd-intro-seen", "1"); } catch (e) {}
    intro.classList.add("is-end", "is-done");
    setTimeout(() => {
      running = false; cancelAnimationFrame(rafId); clearInterval(tcTimer);
      root.classList.remove("intro-on");
      intro.remove();
    }, 950);
  }

  // Kurgu
  at(500, () => glitch(90));
  at(1100, () => glitch(140));
  at(1500, () => { level = 0.38; intro.classList.add("is-present"); glitch(180); });
  at(2300, () => glitch(80));
  at(2900, () => glitch(120));
  at(3150, () => glitch(60));
  at(3700, () => intro.classList.add("is-off"));          // TV kapanır
  at(4350, () => { running = false; intro.classList.add("is-logo"); }); // ışık açılır, logo gelir
  at(7000, () => intro.classList.add("is-end"));          // şeritler açılır
  at(7400, finish);

  document.getElementById("introSkip").addEventListener("click", finish);
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") finish(); });
})();
