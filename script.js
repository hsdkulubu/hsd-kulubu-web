// =========================================================
// HSD Kulübü - Etkileşimler
// =========================================================

// Başvuru formunun gideceği kulüp e-posta adresi.
// Boş bırakılırsa form gönderilmez ve uyarı gösterilir.
const KULUP_EPOSTA = "";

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

// ---------- Terminal yazma animasyonu ----------
const lines = [
  { t: "$ hsd fikir --yeni", c: "p" },
  { t: "> Bölüm: fark etmez ✓", c: "ok" },
  { t: "> Proje ekibi fikri inceliyor...", c: "dim" },
  { t: "$ hsd ekip --kur", c: "p" },
  { t: "> Teknik ekipten yazılımcılar eklendi ✓", c: "ok" },
  { t: "$ hsd gelistir --prototip", c: "p" },
  { t: "> Derleniyor ████████████ 100%", c: "dim" },
  { t: "$ hsd yarisma --hedef TEKNOFEST,TUBITAK", c: "p" },
  { t: "> Başvuru hazır. Bol şans! 🚀", c: "ok" },
];
const typed = document.getElementById("typed");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function esc(s) { return s.replace(/[&<>]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[m])); }

function renderAll() {
  typed.innerHTML = lines.map((l) => `<span class="${l.c}">${esc(l.t)}</span>`).join("\n");
}

async function typeLines() {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  while (true) {
    let html = "";
    for (const l of lines) {
      for (let i = 1; i <= l.t.length; i++) {
        typed.innerHTML = html + `<span class="${l.c}">${esc(l.t.slice(0, i))}</span>`;
        await sleep(l.c === "p" ? 38 : 14);
      }
      html += `<span class="${l.c}">${esc(l.t)}</span>\n`;
      typed.innerHTML = html;
      await sleep(l.c === "p" ? 260 : 420);
    }
    await sleep(3500);
  }
}
reduce ? renderAll() : typeLines();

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
const revealTargets = document.querySelectorAll(".section h2, .values li, .step, .team, .comp, .project, .faq details, .matcher, .apply, .code-card");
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
    <a href="#basvuru" class="btn btn--red btn--sm" style="margin-top:1rem">Projemi getir</a>`;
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

  if (!KULUP_EPOSTA) {
    applyNote.className = "apply__note";
    applyNote.textContent = "Başvuru sistemi yakında aktif olacak. Şimdilik kulüp yönetimine doğrudan ulaşabilirsin.";
    return;
  }
  window.location.href = `mailto:${KULUP_EPOSTA}?subject=${encodeURIComponent(konu)}&body=${encodeURIComponent(govde)}`;
  applyNote.className = "apply__note ok";
  applyNote.textContent = "Teşekkürler! E-posta uygulaman açıldı, göndermeyi unutma.";
  applyForm.reset();
});

// ---------- Yıl ----------
document.getElementById("year").textContent = new Date().getFullYear();
