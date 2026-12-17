const RATES = {
  interior: 950,
  design: 1650,
  tiling: 380,
  painting: 48,
  pavers: 280,
  repairs: 260,
  solar: 190
};
const FINISH = { standard: 1, premium: 1.35, luxury: 1.8 };
const PROPERTY = { apartment: 1, bungalow: 1.12, commercial: 1.2 };

const inr = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(n);

function quoteAmount(data) {
  const area = Math.max(0, Number(data.area) || 0);
  const raw =
    area *
    (RATES[data.service] || 950) *
    (FINISH[data.finish] || 1) *
    (PROPERTY[data.property] || 1);
  return Math.round(raw / 1000) * 1000;
}

function initNav() {
  const wrap = document.querySelector(".nav-wrap");
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".menu");
  if (wrap) {
    const onScroll = () => wrap.classList.toggle("is-stuck", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  document.querySelectorAll(".menu > li.has-sub > a").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (window.innerWidth > 980) return;
      const item = link.parentElement;
      if (!item.classList.contains("is-open")) {
        event.preventDefault();
        item.classList.add("is-open");
      }
    });
  });
}

function initSlider() {
  const slides = [...document.querySelectorAll(".slide")];
  const dots = [...document.querySelectorAll(".hero-dots button")];
  if (!slides.length) return;
  let index = Math.max(0, slides.findIndex((slide) => slide.classList.contains("is-on")));
  let timer;
  const show = (n) => {
    index = (n + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("is-on", i === index));
    dots.forEach((dot, i) => dot.classList.toggle("is-on", i === index));
  };
  const play = () => {
    clearInterval(timer);
    if (document.hidden) return;
    timer = setInterval(() => show(index + 1), 5000);
  };
  dots.forEach((dot, i) => dot.addEventListener("click", () => { show(i); play(); }));
  document.addEventListener("visibilitychange", play);
  show(index);
  play();
}

function initTabs() {
  const buttons = [...document.querySelectorAll(".tabs button")];
  if (!buttons.length) return;
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.tab;
      buttons.forEach((item) => item.classList.toggle("is-on", item === button));
      document.querySelectorAll(".tab-panel").forEach((panel) => {
        panel.classList.toggle("is-on", panel.id === id);
      });
    });
  });
}

function initFilter() {
  const buttons = [...document.querySelectorAll(".filters button")];
  const cards = [...document.querySelectorAll(".project-card")];
  if (!buttons.length) return;
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      buttons.forEach((item) => item.classList.toggle("is-on", item === button));
      cards.forEach((card) => {
        const show = filter === "all" || card.dataset.cat.split(" ").includes(filter);
        card.hidden = !show;
      });
    });
  });
}

function initModal() {
  const modal = document.querySelector("[data-modal]");
  if (!modal) return;
  const title = modal.querySelector("[data-modal-title]");
  const copy = modal.querySelector("[data-modal-copy]");
  const img = modal.querySelector("img");
  const cat = modal.querySelector("[data-modal-cat]");
  const close = () => modal.classList.remove("is-on");
  document.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("click", (event) => {
      event.preventDefault();
      title.textContent = card.dataset.title;
      copy.textContent = card.dataset.copy;
      cat.textContent = card.dataset.label;
      img.src = card.querySelector("img").src;
      img.alt = card.dataset.title;
      modal.classList.add("is-on");
    });
  });
  modal.querySelector(".modal-close").addEventListener("click", close);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });
}

function readEstimate(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  return quoteAmount(data);
}

function initEstimates() {
  document.querySelectorAll("[data-estimate]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const amount = readEstimate(form);
      const out = form.querySelector("[data-estimate-out]");
      const amountNode = form.querySelector("[data-amount]") || document.querySelector("[data-amount]");
      if (amountNode) amountNode.textContent = inr(amount);
      if (out) {
        out.classList.add("is-on");
        const strong = out.querySelector("strong");
        if (strong) strong.textContent = inr(amount);
      }
    });
  });
}

function initContact() {
  const form = document.querySelector("[data-contact]");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const notice = form.querySelector(".notice");
    if (notice) notice.classList.add("is-on");
    form.reset();
  });
}

function initCounters() {
  const nodes = [...document.querySelectorAll("[data-count]")];
  if (!nodes.length) return;
  const run = (node) => {
    const target = Number(node.dataset.count);
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / 900);
      node.textContent = Math.round(target * progress).toLocaleString("en-IN");
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const seen = new WeakSet();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !seen.has(entry.target)) {
        seen.add(entry.target);
        run(entry.target);
      }
    });
  }, { threshold: 0.6 });
  nodes.forEach((node) => observer.observe(node));
}

function initQuotes() {
  const quotes = [...document.querySelectorAll(".quote")];
  const dots = [...document.querySelectorAll(".quote-nav button")];
  if (quotes.length < 2) return;
  let index = 0;
  const show = (n) => {
    index = (n + quotes.length) % quotes.length;
    quotes.forEach((quote, i) => { quote.hidden = i !== index; });
    dots.forEach((dot, i) => dot.classList.toggle("is-on", i === index));
  };
  dots.forEach((dot, i) => dot.addEventListener("click", () => show(i)));
  show(0);
  setInterval(() => show(index + 1), 8000);
}

const SEARCH_LINKS = [
  ["Home", "index.html"],
  ["Interior renovation", "services.html#interior"],
  ["Design and build", "services.html#design"],
  ["Tiling and painting", "services.html#tiling"],
  ["Paver walkways", "services.html#pavers"],
  ["Household repairs", "services.html#repairs"],
  ["Solar systems", "services.html#solar"],
  ["Projects", "projects.html"],
  ["Our team", "team.html"],
  ["About", "about.html"],
  ["Blog", "blog.html"],
  ["Cost calculator", "estimate.html"],
  ["Contact", "contact.html"]
];

function initSearch() {
  const layer = document.querySelector("[data-search]");
  const openers = document.querySelectorAll("[data-open-search]");
  if (!layer) return;
  const input = layer.querySelector("input");
  const list = layer.querySelector(".search-hits");
  const render = () => {
    const q = input.value.trim().toLowerCase();
    const hits = SEARCH_LINKS.filter(([label]) => !q || label.toLowerCase().includes(q));
    list.innerHTML = hits.map(([label, href]) => `<li><a href="${href}">${label}</a></li>`).join("");
  };
  const open = () => { layer.classList.add("is-on"); input.focus(); render(); };
  const close = () => layer.classList.remove("is-on");
  openers.forEach((button) => button.addEventListener("click", open));
  layer.querySelector(".search-close").addEventListener("click", close);
  layer.addEventListener("click", (event) => { if (event.target === layer) close(); });
  input.addEventListener("input", render);
}

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initSlider();
  initTabs();
  initFilter();
  initModal();
  initEstimates();
  initContact();
  initCounters();
  initQuotes();
  initSearch();
});
