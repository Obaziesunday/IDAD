{
// Ask Dad preview. Same text, icons and look as the real app.
// Logins are off here; answers are saved only in this browser.

const LANGS = [
  { code: "en", nativeName: "English", englishName: "English" },
  { code: "pg", nativeName: "Naijá (Pidgin)", englishName: "Nigerian Pidgin" },
  { code: "yo", nativeName: "Yorùbá", englishName: "Yoruba" },
  { code: "ig", nativeName: "Igbo", englishName: "Igbo" },
  { code: "ha", nativeName: "Hausa", englishName: "Hausa" },
  { code: "fr", nativeName: "Français", englishName: "French" },
];

const CATS = [
  { slug: "vehicles", icon: "Car", tile: "bg-sky-50 text-sky-700 border-sky-100", keywords: ["car","tyre","tire","flat","puncture","battery","jump","oil","bike","chain","motorbike","bulb"] },
  { slug: "furniture", icon: "Sofa", tile: "bg-amber-50 text-amber-700 border-amber-100", keywords: ["flat pack","ikea","shelf","picture","drill","chair","wardrobe","handle","wobbly"] },
  { slug: "appliances", icon: "WashingMachine", tile: "bg-violet-50 text-violet-700 border-violet-100", keywords: ["boiler","l2","f22","e119","error","code","washing","fridge","oven","kettle","hoover","vacuum","microwave","dryer","hot water","cold water"] },
  { slug: "gadgets", icon: "Smartphone", tile: "bg-indigo-50 text-indigo-700 border-indigo-100", keywords: ["phone","laptop","charging","wifi","internet","router","tv","printer","bluetooth","smart plug"] },
  { slug: "plumbing", icon: "Wrench", tile: "bg-cyan-50 text-cyan-700 border-cyan-100", keywords: ["radiator","bleed","sink","blocked","toilet","tap","drip","leak","shower","drain","stopcock","pressure","water"] },
  { slug: "electrics", icon: "Plug", tile: "bg-yellow-50 text-yellow-700 border-yellow-100", keywords: ["plug","fuse","bulb","light","socket","switch","power","electric"] },
  { slug: "garden", icon: "Leaf", tile: "bg-green-50 text-green-700 border-green-100", keywords: ["lawn","mow","mower","grass","hedge","fence","gutter","shed","weed","garden"] },
  { slug: "everyday", icon: "Hammer", tile: "bg-rose-50 text-rose-700 border-rose-100", keywords: ["button","sew","zip","shoe","glue","patch","glasses","bag","stain","iron","shirt"] },
];
const LEVELS = ["total_beginner", "know_a_little", "basic_stuff"];

// ---------- storage (may be blocked: never fail) ----------
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

// ---------- words ----------
const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
const merge = (base, over) => {
  const out = { ...base };
  for (const [k, v] of Object.entries(over)) if (k !== "_meta") out[k] = isObj(v) && isObj(base[k]) ? merge(base[k], v) : v;
  return out;
};
let locale = store.get("askdad_locale");
if (!LANGS.some((l) => l.code === locale)) locale = "en";
let M = {};
const loadWords = () => { M = locale === "en" ? DATA.messages.en : merge(DATA.messages.en, DATA.messages[locale]); document.documentElement.lang = locale; };
loadWords();
const raw = (key) => key.split(".").reduce((o, k) => (o == null ? o : o[k]), M);
const t = (key, vars) => String(raw(key) ?? key).replace(/\{(\w+)\}/g, (_, v) => (vars && v in vars ? vars[v] : ""));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ic = (name, cls = "") => `<span class="inline-flex shrink-0 ${cls}">${DATA.icons[name]}</span>`;
const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

function setLocale(code) {
  locale = code;
  store.set("askdad_locale", code);
  loadWords();
  render();
}

// ---------- saved setup (this browser only) ----------
const EMPTY_HOME = { property_type: null, country: "", boiler_make: "", boiler_model: "", car_make: "", car_model: "", car_year: "" };
const saved = store.get("askdad_setup") || {};
const setup = { level: saved.level || null, home: { ...EMPTY_HOME, ...(saved.home || {}) } };

// ---------- small pieces ----------
const brand = () => `<a href="#home" class="text-2xl font-black tracking-tight text-brand-700">${esc(t("app.name"))}</a>`;
const langSelect = () => `
  <label class="relative inline-flex items-center">
    <span class="sr-only">${esc(t("language.choose"))}</span>
    ${ic("Globe", "pointer-events-none absolute left-3 text-xl text-gray-500")}
    <select id="lang-select" class="min-h-[48px] appearance-none rounded-full border-2 border-gray-200 bg-white py-2 pl-10 pr-4 text-base font-semibold text-ink focus:border-brand-500 focus:outline-none">
      ${LANGS.map((l) => `<option value="${l.code}" ${l.code === locale ? "selected" : ""}>${esc(l.nativeName)}</option>`).join("")}
    </select>
  </label>`;
const langList = () => `
  <ul class="grid gap-3" role="radiogroup">
    ${LANGS.map((l) => {
      const on = l.code === locale;
      return `<li><button type="button" role="radio" aria-checked="${on}" data-lang="${l.code}"
        class="flex min-h-[60px] w-full items-center justify-between rounded-2xl border-2 px-5 text-left transition ${on ? "border-brand-500 bg-brand-50" : "border-gray-200 bg-white hover:border-gray-300"}">
        <span><span class="block text-lg font-bold">${esc(l.nativeName)}</span>
        ${l.nativeName !== l.englishName ? `<span class="block text-sm text-gray-500">${esc(l.englishName)}</span>` : ""}</span>
        ${on ? ic("Check", "text-2xl text-brand-600") : ""}</button></li>`;
    }).join("")}
  </ul>`;
const back = (label, href = "#home") => `<a href="${href}" class="-ml-2 mb-4 inline-flex min-h-[48px] items-center gap-2 rounded-full px-2 text-base font-semibold text-gray-600 hover:text-ink">${ic("ArrowLeft", "text-xl")}${esc(label)}</a>`;
const volunteerCard = (title, body) => `
  <a href="#volunteer" class="card mt-6 flex items-center gap-4 border-2 border-brand-100 bg-brand-50">
    <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl text-brand-700">${ic("HeartHandshake")}</span>
    <span class="flex-1"><span class="block text-lg font-bold">${esc(title)}</span><span class="block text-base text-gray-600">${esc(body)}</span></span>
    ${ic("ChevronRight", "text-2xl text-brand-700")}
  </a>`;
const notConnected = () => `
  <div class="flex gap-3 rounded-2xl border-2 border-amber-200 bg-amber-50 p-4 text-amber-900">
    ${ic("Info", "mt-0.5 text-2xl")}
    <div><p class="font-bold">${esc(t("auth.notConnectedTitle"))}</p><p class="text-base">${esc(t("auth.notConnectedBody"))}</p></div>
  </div>`;

// ---------- pages ----------
const pages = {
  home() {
    return `
      <header class="mb-5 flex items-center justify-between gap-3">${brand()}${langSelect()}</header>
      <h1 class="page-title">${esc(t("home.greeting"))}</h1>
      <p class="mt-2 text-lg text-gray-600">${esc(t("home.subtitle"))}</p>
      <form id="home-search" role="search" class="relative mt-5">
        ${ic("Search", "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-2xl text-gray-400")}
        <input id="home-q" type="search" placeholder="${esc(t("home.searchPlaceholder"))}" aria-label="${esc(t("home.searchPlaceholder"))}" class="input min-h-[60px] rounded-full pl-12 shadow-sm">
      </form>
      <h2 class="mb-3 mt-7 text-xl font-bold">${esc(t("home.pickCategory"))}</h2>
      <div class="grid grid-cols-2 gap-3">
        ${CATS.map((c) => `
          <a href="#category-${c.slug}" class="flex min-h-[132px] flex-col justify-between rounded-3xl border-2 p-4 transition active:scale-[0.97] ${c.tile}">
            <span class="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 text-3xl shadow-sm">${ic(c.icon)}</span>
            <span class="text-lg font-bold leading-snug text-ink">${esc(t(`categories.${c.slug}.name`))}</span>
          </a>`).join("")}
      </div>
      ${volunteerCard(t("home.volunteerTitle"), t("home.volunteerBody"))}`;
  },

  category(slug) {
    const c = CATS.find((x) => x.slug === slug);
    if (!c) return `${back(t("category.backHome"))}<p class="card text-lg">${esc(t("category.notFound"))}</p>`;
    return `
      ${back(t("category.backHome"))}
      <div class="flex items-center gap-4 rounded-3xl border-2 p-5 ${c.tile}">
        <span class="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-4xl shadow-sm">${ic(c.icon)}</span>
        <div><h1 class="text-2xl font-extrabold leading-tight text-ink">${esc(t(`categories.${c.slug}.name`))}</h1>
        <p class="text-base text-gray-700">${esc(t(`categories.${c.slug}.blurb`))}</p></div>
      </div>
      <h2 class="mb-3 mt-7 text-xl font-bold">${esc(t("category.examplesTitle"))}</h2>
      <ul class="grid gap-2">
        ${raw(`categories.${c.slug}.examples`).map((x) => `
          <li class="flex min-h-[56px] items-center gap-3 rounded-2xl border-2 border-gray-100 bg-gray-50 px-4 text-lg font-semibold text-gray-700">${ic("CheckCircle2", "text-2xl text-gray-300")}${esc(x)}</li>`).join("")}
      </ul>
      <div class="card mt-6 flex gap-4 border-2 border-brand-100 bg-brand-50">
        ${ic("Clock", "mt-1 text-3xl text-brand-700")}
        <div><p class="text-xl font-bold">${esc(t("category.comingSoonTitle"))}</p><p class="mt-1 text-base text-gray-700">${esc(t("category.comingSoonBody"))}</p></div>
      </div>`;
  },

  search() {
    return `
      <h1 class="page-title">${esc(t("search.title"))}</h1>
      <form id="search-form" role="search" class="relative mt-4">
        ${ic("Search", "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-2xl text-gray-400")}
        <input id="search-q" type="search" value="${esc(state.q)}" placeholder="${esc(t("search.placeholder"))}" aria-label="${esc(t("search.placeholder"))}" class="input min-h-[60px] rounded-full pl-12">
      </form>
      <p class="mt-2 text-base text-gray-500">${esc(t("search.hint"))}</p>
      <div id="results">${searchResults()}</div>`;
  },

  "need-dad"() {
    return `
      <div class="flex flex-col items-center pt-6 text-center">
        <span class="flex h-24 w-24 items-center justify-center rounded-full bg-brand-100 text-5xl text-brand-700">${ic("PhoneCall")}</span>
        <span class="mt-5 rounded-full bg-ink px-4 py-1 text-sm font-bold uppercase tracking-wide text-white">${esc(t("needDad.soonBadge"))}</span>
        <h1 class="page-title mt-3">${esc(t("needDad.title"))}</h1>
        <p class="mt-3 text-lg text-gray-600">${esc(t("needDad.body"))}</p>
        <p class="mt-2 text-lg text-gray-600">${esc(t("needDad.meanwhile"))}</p>
      </div>
      <a href="#home" class="btn-primary mt-8">${esc(t("nav.home"))}</a>
      <div class="mt-8 flex gap-3 rounded-2xl border-2 border-red-200 bg-red-50 p-4 text-red-900">
        ${ic("AlertTriangle", "mt-0.5 text-2xl")}
        <div><p class="text-lg font-bold">${esc(t("needDad.safetyTitle"))}</p><p class="text-base">${esc(t("needDad.safetyBody"))}</p></div>
      </div>`;
  },

  volunteer() {
    return `
      ${back(t("category.backHome"))}
      <span class="flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-100 text-5xl text-brand-700">${ic("HeartHandshake")}</span>
      <h1 class="page-title mt-4">${esc(t("volunteer.title"))}</h1>
      <p class="mt-3 text-lg text-gray-600">${esc(t("volunteer.body"))}</p>
      <ul class="mt-6 grid gap-3">
        ${[["LayoutGrid", "what1"], ["Languages", "what2"], ["Award", "what3"]].map(([i, k]) => `
          <li class="card flex items-center gap-4">${ic(i, "text-3xl text-brand-600")}<span class="text-lg font-semibold">${esc(t(`volunteer.${k}`))}</span></li>`).join("")}
      </ul>
      <p class="mt-6 rounded-2xl bg-gray-100 p-4 text-center text-lg font-semibold">${esc(t("volunteer.soon"))}</p>`;
  },

  profile() {
    const h = setup.home;
    const rows = [];
    const place = [h.property_type ? t(`onboarding.${h.property_type}`) : "", h.country].filter(Boolean).join(", ");
    if (place) rows.push(["Building2", t("profile.home"), place]);
    const boiler = [h.boiler_make, h.boiler_model].filter(Boolean).join(" ");
    if (boiler) rows.push(["Flame", t("profile.boiler"), boiler]);
    const car = [h.car_make, h.car_model, h.car_year].filter(Boolean).join(" ");
    if (car) rows.push(["Car", t("profile.car"), car]);
    return `
      <h1 class="page-title">${esc(t("profile.title"))}</h1>
      <section class="card mt-5">
        <p class="text-xl font-bold">${esc(t("profile.guest"))}</p>
        <p class="mt-1 text-base text-gray-600">${esc(t("profile.guestBody"))}</p>
        <div class="mt-4 grid gap-3">
          <a href="#signup" class="btn-primary">${esc(t("auth.goSignup"))}</a>
          <a href="#login" class="btn-secondary">${esc(t("auth.goLogin"))}</a>
        </div>
      </section>
      <section class="card mt-4">
        <div class="flex items-center gap-3">${ic("Gauge", "text-2xl text-gray-500")}
          <div><p class="text-sm font-semibold uppercase tracking-wide text-gray-500">${esc(t("profile.level"))}</p>
          <p class="text-lg font-bold">${esc(setup.level ? t(`levels.${setup.level}`) : t("profile.noLevel"))}</p></div></div>
        <hr class="my-4 border-gray-100">
        ${rows.length ? `<ul class="grid gap-3">${rows.map(([i, l, v]) => `
          <li class="flex items-center gap-3">${ic(i, "text-2xl text-gray-500")}
            <div><p class="text-sm font-semibold uppercase tracking-wide text-gray-500">${esc(l)}</p><p class="text-lg font-bold">${esc(v)}</p></div></li>`).join("")}</ul>`
          : `<p class="text-lg text-gray-600">${esc(t("profile.noHome"))}</p>`}
        <a href="#onboarding" class="btn-secondary mt-5">${ic("Pencil", "text-xl")}${esc(t("profile.editHome"))}</a>
      </section>
      <section class="mt-6"><h2 class="mb-3 text-xl font-bold">${esc(t("profile.language"))}</h2>${langList()}</section>
      ${volunteerCard(t("profile.volunteerTitle"), t("profile.volunteerBody"))}`;
  },

  login() { return authPage(false); },
  signup() { return authPage(true); },

  onboarding() {
    if (state.done) {
      return `
        <div class="flex min-h-[70vh] flex-col justify-center text-center">
          <span class="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-100 text-5xl text-green-700">${ic("PartyPopper")}</span>
          <h1 class="page-title mt-5">${esc(t("onboarding.doneTitle"))}</h1>
          <p class="mt-3 text-lg text-gray-600">${esc(t("onboarding.savedLocally"))}</p>
          <a href="#signup" class="btn-primary mt-6">${esc(t("onboarding.makeAccount"))}</a>
          <a href="#home" class="btn-secondary mt-3">${esc(t("onboarding.goHome"))}</a>
        </div>`;
    }
    const s = state.step, h = setup.home;
    const field = (key, ph, extra = "") => `
      <label><span class="field-label">${esc(t(`onboarding.${key}`))}</span>
      <input id="f-${key}" data-home="${snake(key)}" class="input" placeholder="${esc(t(`onboarding.${ph}`))}" value="${esc(h[snake(key)])}" ${extra}></label>`;
    let body = "";
    if (s === 1) body = `<h1 class="page-title">${esc(t("onboarding.languageTitle"))}</h1><p class="mb-5 mt-2 text-lg text-gray-600">${esc(t("onboarding.languageBody"))}</p>${langList()}`;
    if (s === 2) body = `<h1 class="page-title">${esc(t("onboarding.levelTitle"))}</h1><p class="mb-5 mt-2 text-lg text-gray-600">${esc(t("onboarding.levelBody"))}</p>
      <ul class="grid gap-3" role="radiogroup">${LEVELS.map((l) => {
        const on = setup.level === l;
        return `<li><button type="button" role="radio" aria-checked="${on}" data-level="${l}"
          class="flex min-h-[76px] w-full items-center justify-between gap-3 rounded-2xl border-2 px-5 py-3 text-left ${on ? "border-brand-500 bg-brand-50" : "border-gray-200 bg-white"}">
          <span><span class="block text-lg font-bold">${esc(t(`levels.${l}`))}</span><span class="block text-base text-gray-600">${esc(t(`levels.${l}_body`))}</span></span>
          ${on ? ic("Check", "text-2xl text-brand-600") : ""}</button></li>`;
      }).join("")}</ul>`;
    if (s === 3) body = `<h1 class="page-title">${esc(t("onboarding.homeTitle"))}</h1><p class="mb-5 mt-2 text-lg text-gray-600">${esc(t("onboarding.homeBody"))}</p>
      <fieldset><legend class="field-label">${esc(t("onboarding.propertyType"))}</legend>
        <div class="grid grid-cols-2 gap-3">${["flat", "house"].map((p) => {
          const on = h.property_type === p;
          return `<button type="button" aria-pressed="${on}" data-prop="${p}" class="flex min-h-[88px] flex-col items-center justify-center gap-1 rounded-2xl border-2 text-lg font-bold ${on ? "border-brand-500 bg-brand-50 text-brand-700" : "border-gray-200 bg-white"}">
            ${ic(p === "flat" ? "Building2" : "Home", "text-3xl")}${esc(t(`onboarding.${p}`))}</button>`;
        }).join("")}</div></fieldset>
      <div class="mt-5 grid gap-4">
        ${field("country", "countryPlaceholder")}${field("boilerMake", "boilerMakePlaceholder")}${field("boilerModel", "boilerModelPlaceholder")}
        ${field("carMake", "carMakePlaceholder")}${field("carModel", "carModelPlaceholder")}${field("carYear", "carYearPlaceholder", 'inputmode="numeric" maxlength="4"')}
      </div>`;
    return `
      <div class="mb-6 flex items-center justify-between gap-3">
        <span class="text-base font-semibold text-gray-500">${esc(t("onboarding.stepOf", { step: s, total: 3 }))}</span>
        <button type="button" id="ob-skip" class="min-h-[48px] rounded-full px-4 text-base font-semibold text-gray-600 underline">${esc(t("common.skip"))}</button>
      </div>
      <div class="mb-6 flex gap-2" aria-hidden="true">${[1, 2, 3].map((i) => `<span class="h-2 flex-1 rounded-full ${i <= s ? "bg-brand-500" : "bg-gray-200"}"></span>`).join("")}</div>
      ${body}
      <div class="mt-8 grid gap-3">
        <button type="button" id="ob-next" class="btn-primary">${esc(s < 3 ? t("common.next") : t("onboarding.finish"))}</button>
        ${s > 1 ? `<button type="button" id="ob-back" class="btn-secondary">${esc(t("common.back"))}</button>` : ""}
      </div>`;
  },
};

const snake = (k) => k.replace(/[A-Z]/g, (c) => "_" + c.toLowerCase());

function authPage(isSignup) {
  return `
    <div class="mb-6 flex items-center justify-between gap-3">${brand()}${langSelect()}</div>
    <h1 class="page-title">${esc(t(isSignup ? "auth.signupTitle" : "auth.loginTitle"))}</h1>
    <p class="mt-2 text-lg text-gray-600">${esc(t(isSignup ? "auth.signupSubtitle" : "auth.loginSubtitle"))}</p>
    <div class="mt-6">${notConnected()}</div>
    <p class="mt-6 text-center text-lg">${esc(t(isSignup ? "auth.haveAccount" : "auth.noAccount"))}
      <a href="${isSignup ? "#login" : "#signup"}" class="inline-block min-h-[48px] py-3 font-bold text-brand-700 underline">${esc(t(isSignup ? "auth.goLogin" : "auth.goSignup"))}</a></p>
    <a href="#home" class="btn-ghost mt-2">${esc(t("auth.browseInstead"))}</a>`;
}

function searchResults() {
  const q = norm(state.q);
  const en = DATA.messages.en.categories;
  let cats = CATS, jobs = [];
  if (q) {
    cats = CATS.filter((c) => [t(`categories.${c.slug}.name`), en[c.slug].name, ...c.keywords]
      .some((w) => norm(w).includes(q) || q.split(/\s+/).some((p) => p.length > 1 && norm(w).includes(p))));
    for (const c of CATS) raw(`categories.${c.slug}.examples`).forEach((title, i) => {
      if (norm(title).includes(q) || norm(en[c.slug].examples[i] || "").includes(q)) jobs.push([c, title]);
    });
  }
  const row = (c, title, sub) => `
    <li><a href="#category-${c.slug}" class="flex min-h-[60px] items-center gap-3 rounded-2xl border-2 border-gray-100 px-3 text-lg font-semibold">
      <span class="flex h-10 w-10 items-center justify-center rounded-xl border text-xl ${c.tile}">${ic(c.icon)}</span>
      <span class="flex-1">${esc(title)}${sub ? `<span class="block text-sm font-normal text-gray-500">${esc(sub)}</span>` : ""}</span>
      ${ic("ChevronRight", "text-2xl text-gray-400")}</a></li>`;
  if (q && !cats.length && !jobs.length) return `<p class="card mt-6 text-lg">${esc(t("search.noResults"))}</p>`;
  return (jobs.length ? `<section class="mt-6"><h2 class="mb-3 text-xl font-bold">${esc(t("search.jobsTitle"))}</h2><ul class="grid gap-2">${jobs.map(([c, title]) => row(c, title, t(`categories.${c.slug}.name`))).join("")}</ul></section>` : "")
    + (cats.length ? `<section class="mt-6"><h2 class="mb-3 text-xl font-bold">${esc(t("search.categoriesTitle"))}</h2><ul class="grid gap-2">${cats.map((c) => row(c, t(`categories.${c.slug}.name`))).join("")}</ul></section>` : "");
}

// ---------- bottom menu ----------
const NAV = [["home", "Home", "home"], ["search", "Search", "search"], ["need-dad", "PhoneCall", "needDad", true], ["profile", "User", "profile"]];
const nav = (page) => `
  <nav class="fixed inset-x-0 bottom-0 z-20 border-t border-gray-200 bg-white/95 backdrop-blur" style="padding-bottom:env(safe-area-inset-bottom)">
    <ul class="mx-auto grid max-w-[480px] grid-cols-4">
      ${NAV.map(([id, icon, key, hi]) => {
        const on = page === id;
        return `<li><a href="#${id}" ${on ? 'aria-current="page"' : ""} class="flex min-h-[64px] flex-col items-center justify-center gap-1 px-1 text-center text-xs font-semibold leading-tight ${on ? "text-brand-700" : "text-gray-500"}">
          <span class="flex h-9 w-9 items-center justify-center rounded-full text-[22px] ${hi ? "bg-brand-600 text-white" : on ? "bg-brand-100" : ""}">${ic(icon)}</span>${esc(t(`nav.${key}`))}</a></li>`;
      }).join("")}
    </ul>
  </nav>`;

// ---------- routing on #name ----------
const state = { q: "", step: 1, done: false, page: "home" };
function current() {
  const h = location.hash.slice(1);
  if (h.startsWith("category-")) return ["category", h.slice(9)];
  return [pages[h] ? h : "home"];
}
function render() {
  const [page, arg] = current();
  state.page = page;
  const noNav = ["onboarding", "login", "signup"].includes(page);
  document.getElementById("app").innerHTML = `
    <main class="mx-auto min-h-screen w-full max-w-[480px] bg-white px-5 pt-6 shadow-sm ${noNav ? "pb-10" : "pb-28"}">${pages[page](arg)}</main>
    ${noNav ? "" : nav(page)}`;
}
addEventListener("hashchange", () => {
  if (current()[0] === "onboarding") { state.step = 1; state.done = false; }
  render();
  scrollTo(0, 0);
});

function saveSetup() { store.set("askdad_setup", setup); }

// ---------- taps and typing ----------
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.lang) return setLocale(b.dataset.lang);
  if (b.dataset.level) { setup.level = b.dataset.level; saveSetup(); return render(); }
  if (b.dataset.prop) { setup.home.property_type = setup.home.property_type === b.dataset.prop ? null : b.dataset.prop; saveSetup(); return render(); }
  if (b.id === "ob-next") { if (state.step < 3) state.step++; else { saveSetup(); state.done = true; } render(); scrollTo(0, 0); }
  if (b.id === "ob-back") { state.step--; render(); scrollTo(0, 0); }
  if (b.id === "ob-skip") { saveSetup(); location.hash = "home"; }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "lang-select") setLocale(e.target.value);
});
document.addEventListener("input", (e) => {
  const el = e.target;
  if (el.id === "search-q") { state.q = el.value; document.getElementById("results").innerHTML = searchResults(); }
  if (el.dataset.home) {
    if (el.dataset.home === "car_year") el.value = el.value.replace(/\D/g, "").slice(0, 4);
    setup.home[el.dataset.home] = el.value;
    saveSetup();
  }
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.id === "home-search") { state.q = document.getElementById("home-q").value.trim(); location.hash = "search"; }
});

render();
}
