// ==========================================================
// Sumera's Passport · script.js
// ==========================================================

// ---------- Accessibility settings (saved in this browser only) ----------
const a11yOptions = ["calm", "big", "easy"];
const osReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let a11ySaved = {};
try {
  a11ySaved = JSON.parse(localStorage.getItem("a11y") || "{}") || {};
} catch (error) {}

// calm mode starts on by itself for people who turned off animations on their device
if (!("calm" in a11ySaved) && osReducedMotion) {
  a11ySaved.calm = true;
}

a11yOptions.forEach(function (name) {
  document.body.classList.toggle(name, a11ySaved[name] === true);
});

const reduceMotion = document.body.classList.contains("calm");

// ---------- Who's visiting? Boarding passes ----------
const greetings = {
  recruiter: "Welcome aboard! Results first, then the skills behind them.",
  phd: "Welcome aboard! My thesis comes first, then the projects behind my methods.",
  nerd: "Hej, fellow nerd! Straight to the data. Every sheet links to its GitHub repo."
};

const orders = {
  recruiter: ["projects", "skills", "record", "thesis"],
  phd: ["thesis", "projects", "skills", "record"],
  nerd: ["projects", "skills", "thesis", "record"]
};

const passes = document.querySelectorAll("#visitor button[data-visitor]");
const greeting = document.querySelector("#greeting");

function chooseVisitor(visitor, scroll) {
  greeting.textContent = greetings[visitor];

  passes.forEach(function (pass) {
    pass.classList.toggle("active", pass.dataset.visitor === visitor);
    pass.setAttribute("aria-pressed", pass.dataset.visitor === visitor ? "true" : "false");
  });

  orders[visitor].forEach(function (id, index) {
    document.getElementById(id).style.order = index + 1;
  });

  if (scroll) {
    setTimeout(function () {
      document.getElementById(orders[visitor][0]).scrollIntoView({ behavior: "smooth" });
    }, 700);
  }
}

passes.forEach(function (pass) {
  pass.setAttribute("aria-pressed", "false");
  pass.addEventListener("click", function () {
    chooseVisitor(pass.dataset.visitor, true);
  });
});

// ---------- Circularity loop (replaces the old lifecycle bar) ----------
(function () {
  const loop = document.getElementById("loop");
  if (!loop) return;

  const arcs = loop.querySelectorAll(".arc");
  const centre = loop.querySelector(".loop-centre");
  const num = loop.querySelector(".loop-num");
  const name = loop.querySelector(".loop-name");
  const wrap = loop.closest(".loop-wrap");
  const steps = wrap.querySelectorAll(".loop-step");
  const toast = document.getElementById("loop-toast");

  const stages = [
    { n: "01", label: "Raw<br>material", text: "Raw material" },
    { n: "02", label: "Production", text: "Production" },
    { n: "03", label: "Use", text: "Use" },
    { n: "04", label: "End of<br>life", text: "End of life" }
  ];

  let current = -1;
  let closed = false;
  let loops = 0;

  function setCentre(n, label) {
    centre.classList.add("swap");
    setTimeout(function () {
      num.innerHTML = n;
      name.innerHTML = label;
      centre.classList.remove("swap");
    }, 180);
  }

  function update() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;

    // each arc fills its own quarter of the page
    arcs.forEach(function (arc, i) {
      const part = Math.min(Math.max((progress - i / 4) * 4, 0), 1);
      arc.style.setProperty("--p", (part * 100).toFixed(1));
      arc.classList.toggle("done", part >= 0.999);
    });

    const isClosed = progress >= 0.985;
    if (isClosed !== closed) {
      closed = isClosed;
      loop.classList.toggle("closed", closed);
      if (closed) {
        setCentre("↺", "Recycle");
        loop.setAttribute("aria-label", "Loop closed. Recycle: go back to the top.");
      } else {
        current = -1; // force the stage name back
      }
    }

    if (!closed) {
      const stage = Math.min(Math.floor(progress * 4), 3);
      if (stage !== current) {
        current = stage;
        setCentre(stages[stage].n, stages[stage].label);
        loop.setAttribute("aria-label", stages[stage].n + " " + stages[stage].text + ", a stage of the product life cycle. Scroll to move through it.");
        steps.forEach(function (s, i) {
          s.classList.toggle("now", i === stage);
        });
      }
    }
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    wrap.classList.add("recycling");
    setTimeout(function () {
      toast.classList.remove("show");
      wrap.classList.remove("recycling");
    }, 3200);
  }

  loop.addEventListener("click", function () {
    if (closed) {
      loops += 1;
      window.scrollTo({ top: 0, behavior: "smooth" });
      showToast(loops === 1
        ? "♻ Recycled · nothing wasted, back to raw material"
        : "♻ Recycled again · loop " + loops + ", circularity rate 100%");
    } else {
      // jump to the start of the next stage
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const next = Math.min(current + 1, 4) / 4;
      window.scrollTo({ top: max * next, behavior: "smooth" });
    }
  });

  // click a stage in the card to go straight there
  steps.forEach(function (step) {
    step.addEventListener("click", function () {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const i = Number(step.dataset.step);
      window.scrollTo({ top: max * (i / 4) + (i ? 2 : 0), behavior: "smooth" });
    });
  });

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();


// ---------- Night mode switch ----------
const themeToggle = document.querySelector("#theme-toggle");

function setTheme(dark) {
  document.body.classList.toggle("dark", dark);
  themeToggle.setAttribute("aria-pressed", dark ? "true" : "false");
}

let savedTheme = null;
try {
  savedTheme = localStorage.getItem("theme");
} catch (error) {}

setTheme(savedTheme === "dark");

themeToggle.addEventListener("click", function () {
  const dark = !document.body.classList.contains("dark");
  setTheme(dark);
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch (error) {}
});

// ---------- Swedish word of the day ----------
const swedishWords = [
  // from my booklet
  ["utsläpp", "emissions"],
  ["mål", "target"],
  ["värdekedja", "value chain"],
  ["väsentlighet", "materiality"],
  ["skyfall", "cloudburst"],
  ["koldioxidavtryck", "carbon footprint"],
  ["avfall", "waste"],
  ["cirkulär", "circular"],
  ["återbruk", "reuse"],
  ["delar", "parts"],
  ["kvalitet", "quality"],

  // sustainability terms
  ["hållbarhet", "sustainability"],
  ["hållbar utveckling", "sustainable development"],
  ["klimat", "climate"],
  ["klimatförändringar", "climate change"],
  ["växthusgaser", "greenhouse gases"],
  ["koldioxid", "carbon dioxide"],
  ["förnybar energi", "renewable energy"],
  ["energieffektivitet", "energy efficiency"],
  ["fossilfri", "fossil-free"],
  ["klimatneutral", "climate neutral"],
  ["vindkraft", "wind power"],
  ["solenergi", "solar energy"],
  ["cirkulär ekonomi", "circular economy"],
  ["återvinning", "recycling"],
  ["källsortering", "sorting waste at home"],
  ["pant", "deposit on bottles and cans"],
  ["miljö", "environment"],
  ["miljöpåverkan", "environmental impact"],
  ["biologisk mångfald", "biodiversity"],
  ["livscykelanalys", "life cycle assessment"],
  ["hållbarhetsrapport", "sustainability report"],
  ["översvämning", "flood"],
  ["allemansrätten", "the right to roam in nature"],

  // everyday Swedish
  ["hej", "hi"],
  ["tack", "thank you"],
  ["välkommen", "welcome"],
  ["god morgon", "good morning"],
  ["ha det bra", "take care"],
  ["ursäkta", "excuse me"],
  ["varsågod", "here you go"],
  ["självklart", "of course"],
  ["jättebra", "really good"],
  ["snart", "soon"],
  ["kaffe", "coffee"],
  ["fika", "a coffee break, but better"],
  ["lagom", "just the right amount"],
  ["mysig", "cosy"],
  ["kollega", "colleague"],
  ["möte", "meeting"],
  ["jobb", "job"],
  ["helg", "weekend"]
];

// a rough guide to saying each word, for anyone who can't play sound
const sayItLike = {
  "utsläpp": "OOT-slepp", "mål": "mohl", "värdekedja": "VAIR-deh-ched-ya",
  "väsentlighet": "veh-SENT-lee-hayt", "skyfall": "SHEE-fall",
  "koldioxidavtryck": "KOHL-dee-ox-eed-AHV-trick", "avfall": "AHV-fall",
  "cirkulär": "seer-koo-LAIR", "återbruk": "OH-ter-brook", "delar": "DAY-lar",
  "kvalitet": "kva-lee-TAYT", "hållbarhet": "HOLL-bar-hayt",
  "hållbar utveckling": "HOLL-bar OOT-veck-ling", "klimat": "klee-MAHT",
  "klimatförändringar": "klee-MAHT-fur-EN-dring-ar", "växthusgaser": "VEX-hoos-gah-ser",
  "koldioxid": "KOHL-dee-ox-eed", "förnybar energi": "FUR-nee-bar en-er-SHEE",
  "energieffektivitet": "en-er-SHEE-eff-eck-tee-vee-TAYT", "fossilfri": "fo-SEEL-free",
  "klimatneutral": "klee-MAHT-nev-TRAHL", "vindkraft": "VIND-kraft",
  "solenergi": "SOOL-en-er-shee", "cirkulär ekonomi": "seer-koo-LAIR eh-ko-no-MEE",
  "återvinning": "OH-ter-vin-ning", "källsortering": "SHELL-sor-tay-ring",
  "pant": "pant", "miljö": "mil-YUR", "miljöpåverkan": "mil-YUR-poh-ver-kan",
  "biologisk mångfald": "bee-o-LOH-gisk MONG-fald", "livscykelanalys": "LEEVS-sik-el-an-a-lees",
  "hållbarhetsrapport": "HOLL-bar-hayts-ra-port", "översvämning": "UR-ver-svem-ning",
  "allemansrätten": "AL-le-mans-ret-ten", "hej": "hey", "tack": "tack",
  "välkommen": "VEL-kom-men", "god morgon": "goo MOR-ron", "ha det bra": "hah deh brah",
  "ursäkta": "OOR-shek-ta", "varsågod": "VAR-sho-goo", "självklart": "SHELV-klart",
  "jättebra": "YET-teh-brah", "snart": "snart", "kaffe": "KAF-feh", "fika": "FEE-ka",
  "lagom": "LAH-gom", "mysig": "MEE-sig", "kollega": "ko-LAY-ga", "möte": "MUR-teh",
  "jobb": "yob", "helg": "hely"
};

const today = new Date();
const startOfYear = new Date(today.getFullYear(), 0, 0);
const dayOfYear = Math.floor((today - startOfYear) / 86400000);
const word = swedishWords[dayOfYear % swedishWords.length];

document.querySelector("#swedish-word").textContent = word[0];
document.querySelector("#swedish-meaning").textContent = word[1];
document.querySelector("#swedish-say").textContent = sayItLike[word[0]] || word[0];

// hear the word: uses the Swedish voice already on the visitor's device (nothing is downloaded or tracked)
(function () {
  const sayButton = document.querySelector("#sticky-say");
  if (!("speechSynthesis" in window) || !window.SpeechSynthesisUtterance) return;

  function swedishVoice() {
    const voices = window.speechSynthesis.getVoices();
    return voices.find(function (v) { return /^sv[-_]SE/i.test(v.lang); }) ||
           voices.find(function (v) { return /^sv/i.test(v.lang); });
  }

  function check() {
    sayButton.hidden = !swedishVoice();
  }

  check();
  window.speechSynthesis.addEventListener("voiceschanged", check);

  sayButton.addEventListener("click", function () {
    const voice = swedishVoice();
    if (!voice) return;
    window.speechSynthesis.cancel();
    const line = new SpeechSynthesisUtterance(word[0]);
    line.voice = voice;
    line.lang = voice.lang;
    line.rate = 0.8;
    line.onend = line.onerror = function () { sayButton.classList.remove("speaking"); };
    sayButton.classList.add("speaking");
    window.speechSynthesis.speak(line);
  });
})();

// the sticky note flips, and can be tucked away
(function () {
  const sticky = document.querySelector("#sticky");
  const card = document.querySelector("#sticky-card");
  const tuck = document.querySelector("#sticky-tuck");

  card.addEventListener("click", function () {
    card.classList.toggle("flipped");
  });

  function setTucked(tucked) {
    sticky.classList.toggle("tucked", tucked);
    tuck.setAttribute("aria-expanded", tucked ? "false" : "true");
    tuck.setAttribute("aria-label", tucked ? "sv note, show the Swedish word of the day" : "sv note, tuck it away");
  }

  let saved = null;
  try {
    saved = localStorage.getItem("sticky");
  } catch (error) {}

  // on phones and laptops the note starts tucked, so it never covers the page
  setTucked(saved ? saved === "tucked" : window.innerWidth < 1500);

  tuck.addEventListener("click", function () {
    const tucked = !sticky.classList.contains("tucked");
    setTucked(tucked);
    try {
      localStorage.setItem("sticky", tucked ? "tucked" : "open");
    } catch (error) {}
  });
})();

// ---------- Envelopes: the welcome letter and the departure card ----------
(function () {
  const envelopes = document.querySelectorAll("[data-envelope]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    envelopes.forEach(function (env) { env.classList.add("opened"); });
    return;
  }

  const visible = new Set();

  function open(env) {
    if (!env.classList.contains("sealed")) return;
    const paper = env.querySelector(".paper");

    // keep the envelope parts at the envelope's size, then let the letter unfold
    const startHeight = env.offsetHeight;
    env.style.setProperty("--env-h", startHeight + "px");
    env.style.height = startHeight + "px";
    env.classList.remove("sealed");
    env.classList.add("opening");

    const fullHeight = paper.offsetHeight;
    requestAnimationFrame(function () {
      env.style.transition = "height 1.1s cubic-bezier(0.3, 0.7, 0.2, 1) 0.45s";
      env.style.height = fullHeight + "px";
    });

    setTimeout(function () {
      env.classList.remove("opening");
      env.classList.add("opened");
      env.style.height = "";
      env.style.transition = "";
      env.style.removeProperty("--env-h");
    }, 1800);
  }

  function openVisible() {
    if (document.body.classList.contains("locked")) return;
    visible.forEach(function (env) {
      setTimeout(function () { open(env); }, 350);
    });
  }

  const watcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        visible.add(entry.target);
      } else {
        visible.delete(entry.target);
      }
    });
    openVisible();
  }, { threshold: 0.35 });

  envelopes.forEach(function (env) {
    env.classList.add("sealed");
    watcher.observe(env);
    env.querySelector(".env-open").addEventListener("click", function () { open(env); });
    env.querySelector(".env-front").addEventListener("click", function () { open(env); });
  });

  // the welcome letter waits until the passport has let the visitor in
  new MutationObserver(openVisible).observe(document.body, { attributes: true, attributeFilter: ["class"] });
})();

// ---------- Projects: sheets from the assembly manual ----------
(function () {
  const carousel = document.querySelector("#carousel");
  const stage = document.querySelector("#stage");
  const slides = Array.from(stage.querySelectorAll(".slide"));
  const specs = Array.from(document.querySelectorAll(".spec"));
  const pips = document.querySelector("#pips");
  const frameNote = document.querySelector("#guide-frame");
  const sheetNote = document.querySelector("#guide-sheet");
  const viewer = document.querySelector("#sheet-view");
  const viewerImg = document.querySelector("#sheet-view-img");
  let current = 0;

  slides.forEach(function (slide, i) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = String(i + 1).padStart(2, "0");
    b.setAttribute("aria-label", b.textContent + ", " + specs[i].querySelector("h3").textContent);
    b.addEventListener("click", function () { go(i); });
    li.appendChild(b);
    pips.appendChild(li);
  });
  const pipButtons = pips.querySelectorAll("button");

  function layout() {
    const narrow = window.innerWidth < 600;
    slides.forEach(function (slide, i) {
      const d = i - current;
      const a = Math.abs(d);
      const x = d * (narrow ? 70 : 46);
      const z = -a * (narrow ? 140 : 200);
      const r = Math.max(-50, Math.min(50, -d * 38));
      slide.style.transform = "translateX(" + x + "%) translateZ(" + z + "px) rotateY(" + r + "deg)";
      slide.style.zIndex = String(20 - a);
      slide.style.opacity = a > 2 ? "0" : "1";
      slide.style.visibility = a > 2 ? "hidden" : "visible";
      slide.style.filter = a === 0 ? "none" : "brightness(" + (1 - a * 0.12) + ") saturate(0.8)";
      slide.style.pointerEvents = a > 2 ? "none" : "auto";
      slide.classList.toggle("current", a === 0);
      slide.setAttribute("aria-hidden", a === 0 ? "false" : "true");
    });

    specs.forEach(function (spec, i) {
      spec.classList.toggle("current", i === current);
    });

    pipButtons.forEach(function (b, i) {
      b.setAttribute("aria-current", i === current ? "true" : "false");
    });

    const spec = specs[current];
    carousel.style.setProperty("--sdg", spec.style.getPropertyValue("--sdg"));
    const sdg = spec.querySelector(".kicker").textContent.match(/SDG \d+/);
    frameNote.textContent = "Frame " + String(current + 1).padStart(2, "0") + (sdg ? " · " + sdg[0] : "");
    sheetNote.textContent = "Sheet " + slides[current].dataset.sheet + " / 15";
  }

  function go(i) {
    current = Math.max(0, Math.min(slides.length - 1, i));
    layout();
  }

  document.querySelector("#c-prev").addEventListener("click", function () { go(current - 1); });
  document.querySelector("#c-next").addEventListener("click", function () { go(current + 1); });

  carousel.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") { go(current - 1); event.preventDefault(); }
    if (event.key === "ArrowRight") { go(current + 1); event.preventDefault(); }
  });

  // drag or swipe
  let startX = null;
  let moved = false;

  stage.addEventListener("pointerdown", function (event) {
    startX = event.clientX;
    moved = false;
    stage.classList.add("dragging");
  });

  window.addEventListener("pointerup", function (event) {
    if (startX === null) return;
    const dx = event.clientX - startX;
    stage.classList.remove("dragging");
    startX = null;
    if (Math.abs(dx) > 50) {
      moved = true;
      go(current + (dx < 0 ? 1 : -1));
    }
  });

  // click a side sheet to bring it forward, click the front sheet to open it
  slides.forEach(function (slide, i) {
    slide.addEventListener("click", function () {
      if (moved) return;
      if (i !== current) {
        go(i);
      } else if (viewer && viewer.showModal) {
        const img = slide.querySelector("img");
        viewerImg.src = img.src;
        viewerImg.alt = img.alt;
        viewer.showModal();
      }
    });
  });

  document.querySelector("#sheet-close").addEventListener("click", function () { viewer.close(); });
  viewer.addEventListener("click", function (event) {
    if (event.target === viewer) viewer.close();
  });

  window.addEventListener("resize", layout);
  layout();
})();

// ---------- Service record: visa pages full of stamps ----------
(function () {
  const section = document.querySelector("#record");
  const visa = document.querySelector("#visa");
  const detail = document.querySelector("#visa-detail");
  const viewSwitch = document.querySelector("#record-view");
  const entries = Array.from(section.querySelectorAll(".log-entry"));
  const pages = visa.querySelectorAll(".visa-page");

  // what each stamp looks like and where it lands (page, x, y, tilt)
  const looks = [
    { page: 0, shape: "rect",  ink: "#26476B", x: "30%", y: "27%", r: "-7deg", place: "Sverige · Tranås", org: "Bosch", role: "Thesis · R&D" },
    { page: 0, shape: "round", ink: "#B23A2E", x: "72%", y: "30%", r: "9deg",  place: "Tranås", org: "Bosch", role: "HSE intern" },
    { page: 0, shape: "oval",  ink: "#7A4E9A", x: "34%", y: "68%", r: "5deg",  place: "Linköping", org: "Navitas", role: "Volunteer" },
    { page: 0, shape: "tag",   ink: "#7A4E9A", x: "72%", y: "74%", r: "-11deg", place: "Linköping", org: "ESN", role: "PR coordinator" },
    { page: 1, shape: "round", ink: "#3F7E44", x: "28%", y: "24%", r: "8deg",  place: "India · Remote", org: "Abhyaz", role: "Civil eng. intern" },
    { page: 1, shape: "oval",  ink: "#7A4E9A", x: "70%", y: "22%", r: "-6deg", place: "India", org: "HSWS", role: "Volunteer" },
    { page: 1, shape: "tag",   ink: "#7A4E9A", x: "33%", y: "57%", r: "-12deg", place: "UAE · Dubai", org: "Dubai Cares", role: "Volunteer" },
    { page: 1, shape: "rect",  ink: "#26476B", x: "71%", y: "58%", r: "6deg",  place: "UAE · Sharjah", org: "Savills", role: "Intern" },
    { page: 1, shape: "round", ink: "#B23A2E", x: "48%", y: "84%", r: "-4deg", place: "UAE · Dubai", org: "RTA", role: "Traffic safety" }
  ];

  const stamps = entries.map(function (entry, i) {
    const look = looks[i];
    const date = entry.querySelector(".log-date").textContent.replace(/\//g, ".");
    const stamp = document.createElement("button");
    stamp.type = "button";
    stamp.className = "stamp " + look.shape;
    stamp.style.setProperty("--x", look.x);
    stamp.style.setProperty("--y", look.y);
    stamp.style.setProperty("--r", look.r);
    stamp.style.setProperty("--ink-c", look.ink);
    stamp.setAttribute("aria-label", entry.querySelector("h3").textContent + ", " + entry.querySelector(".log-where").textContent);
    stamp.innerHTML =
      '<span class="s-place"></span><span class="s-org"></span><span class="s-role"></span><span class="s-date"></span>';
    stamp.querySelector(".s-place").textContent = look.place;
    stamp.querySelector(".s-org").textContent = look.org;
    stamp.querySelector(".s-role").textContent = look.role;
    stamp.querySelector(".s-date").textContent = date;
    stamp.addEventListener("click", function () { show(i); });
    pages[look.page].appendChild(stamp);
    return stamp;
  });

  function show(i) {
    const entry = entries[i];
    detail.innerHTML = "";
    detail.appendChild(entry.querySelector(".log-date").cloneNode(true));
    detail.appendChild(entry.querySelector(".log-body").cloneNode(true));
    detail.appendChild(entry.querySelector(".log-chip").cloneNode(true));
    detail.classList.toggle("volunteer", entry.dataset.type === "volunteer");
    detail.style.setProperty("--ink-c", looks[i].ink);
    stamps.forEach(function (s, j) { s.classList.toggle("current", j === i); });
  }

  show(0);

  // the visa pages are for sighted visitors; screen readers get the list
  visa.setAttribute("aria-hidden", "false");
  visa.setAttribute("role", "group");
  visa.setAttribute("aria-label", "Visa pages with one stamp per role");

  // stamps land one by one when the pages come into view
  if (!reduceMotion && "IntersectionObserver" in window) {
    stamps.forEach(function (s) { s.classList.add("pending"); });
    new IntersectionObserver(function (items, observer) {
      if (!items[0].isIntersecting || document.body.classList.contains("locked")) return;
      observer.disconnect();
      stamps.forEach(function (s, i) {
        setTimeout(function () {
          s.classList.add("landed");
          s.classList.remove("pending");
        }, 250 + i * 170);
      });
    }, { threshold: 0.35 }).observe(visa);
  }

  // list view for anyone who'd rather read a plain list
  viewSwitch.addEventListener("click", function () {
    const list = !section.classList.contains("list-mode");
    section.classList.toggle("list-mode", list);
    viewSwitch.setAttribute("aria-pressed", list ? "true" : "false");
  });
})();

// ---------- Thesis: the cover opens ----------
(function () {
  const cover = document.querySelector("#tbook-cover");
  cover.addEventListener("click", function () {
    const open = !cover.classList.contains("open");
    cover.classList.toggle("open", open);
    document.querySelector("#tbook").classList.toggle("is-open", open);
    cover.setAttribute("aria-expanded", open ? "true" : "false");
    cover.setAttribute("aria-label", open ? "Close the thesis" : "Open the thesis");
  });
})();

// ---------- Contact: copy the email address ----------
(function () {
  const copy = document.querySelector("#copy-email");
  copy.addEventListener("click", function () {
    const text = copy.dataset.copy;
    function done() {
      copy.classList.remove("copied");
      void copy.offsetWidth;
      copy.classList.add("copied");
      setTimeout(function () { copy.classList.remove("copied"); }, 2200);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {
        window.location.href = "mailto:" + text;
      });
    } else {
      window.location.href = "mailto:" + text;
    }
  });
})();

// ---------- Ending: "tack för besöket" writes itself ----------
(function () {
  const tack = document.querySelector("#tack");
  if (!("IntersectionObserver" in window)) {
    tack.classList.add("written");
    return;
  }
  // the hidden text can't be watched itself, so watch the line under it
  new IntersectionObserver(function (entries, observer) {
    if (entries[0].isIntersecting) {
      tack.classList.add("written");
      observer.disconnect();
    }
  }, { threshold: 1 }).observe(document.querySelector(".tack-meaning"));
})();

// ---------- This visit's footprint ----------
// An estimate with the Sustainable Web Design Model v4:
// data transferred × about 0.30 kWh per GB × 494 g CO2e per kWh (global grid average).
function updateFootprint() {
  let bytes = 0;
  const entries = performance.getEntriesByType("navigation")
    .concat(performance.getEntriesByType("resource"));

  entries.forEach(function (entry) {
    bytes += entry.transferSize || entry.encodedBodySize || 0;
  });

  const line = document.querySelector("#footprint");
  if (bytes > 0) {
    const kilobytes = Math.round(bytes / 1024);
    const grams = (bytes / 1e9) * 0.30 * 494;
    line.textContent = "About " + grams.toFixed(2) + " g CO₂e for " + kilobytes + " KB so far · estimated with the Sustainable Web Design Model";
  } else {
    line.textContent = "Kept light on purpose: small images, no frameworks";
  }
}

window.addEventListener("load", function () {
  setTimeout(updateFootprint, 800);
});

// update again when the visitor reaches the end, after the sheets have loaded
(function () {
  if (!("IntersectionObserver" in window)) return;
  new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) updateFootprint();
  }).observe(document.querySelector(".product-label"));
})();

// ---------- Passport landing ----------
const landing = document.querySelector("#landing");
const cover = document.querySelector("#cover");
const coverBack = document.querySelector(".cover-back");
const scanButton = document.querySelector("#scan-button");
const scanStatus = document.querySelector("#scan-status");
const purposeChips = document.querySelectorAll(".purpose-chip");
let chosenPurpose = null;

document.body.classList.add("locked");

// today's date on the entry stamp
document.querySelector("#entry-date").textContent = "Entry · " +
  new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

cover.addEventListener("click", function () {
  landing.classList.add("is-open");
});

// purpose of visit
purposeChips.forEach(function (chip) {
  chip.addEventListener("click", function () {
    purposeChips.forEach(function (c) { c.classList.remove("chosen"); });
    chip.classList.add("chosen");
    chosenPurpose = chip.dataset.purpose;
  });
});

// hologram follows the cursor
landing.addEventListener("pointermove", function (event) {
  const percent = 120 - (event.clientX / window.innerWidth) * 140;
  coverBack.style.setProperty("--sheen", percent + "%");
});

scanButton.addEventListener("click", function () {
  if (landing.classList.contains("scanning") || landing.classList.contains("verified-state")) {
    return;
  }

  landing.classList.add("scanning");
  scanStatus.textContent = "Scanning…";

  setTimeout(function () {
    landing.classList.remove("scanning");
    landing.classList.add("verified-state");
    scanStatus.textContent = "Verified · välkommen in";
  }, document.body.classList.contains("calm") ? 400 : 3200);

  setTimeout(function () {
    landing.classList.add("opened");
    document.body.classList.remove("locked");

    if (chosenPurpose) {
      chooseVisitor(chosenPurpose, false);
    }
  }, document.body.classList.contains("calm") ? 900 : 4700);
});

// ---------- Departure card ----------
const departureForm = document.querySelector("#departure-form");
const formStatus = document.querySelector("#form-status");

departureForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  formStatus.textContent = "Sending…";

  try {
    const response = await fetch(departureForm.action, {
      method: "POST",
      body: new FormData(departureForm),
      headers: { Accept: "application/json" }
    });

    if (response.ok) {
      departureForm.classList.add("sent");
      formStatus.textContent = "Thank you! Your card is on its way to me.";
      departureForm.reset();
    } else {
      formStatus.textContent = "Something went wrong. Please try again, or message me on LinkedIn.";
    }
  } catch (error) {
    formStatus.textContent = "Couldn't send right now. Please try again later.";
  }
});

// ---------- Accessibility menu ----------
(function () {
  const access = document.querySelector("#access");
  const button = document.querySelector("#access-btn");
  const panel = document.querySelector("#access-panel");
  const options = panel.querySelectorAll(".a11y-option");

  function save() {
    const state = {};
    a11yOptions.forEach(function (name) {
      state[name] = document.body.classList.contains(name);
    });
    try {
      localStorage.setItem("a11y", JSON.stringify(state));
    } catch (error) {}
  }

  options.forEach(function (option) {
    const name = option.dataset.a11y;
    option.setAttribute("aria-pressed", document.body.classList.contains(name) ? "true" : "false");

    option.addEventListener("click", function () {
      const on = !document.body.classList.contains(name);
      document.body.classList.toggle(name, on);
      option.setAttribute("aria-pressed", on ? "true" : "false");
      // calm mode also stops the music
      if (name === "calm" && on && typeof setSound === "function" && soundOn) {
        setSound(false);
      }
      save();
    });
  });

  function setOpen(open) {
    panel.hidden = !open;
    button.setAttribute("aria-expanded", open ? "true" : "false");
  }

  button.addEventListener("click", function () {
    setOpen(panel.hidden);
  });

  // close with Escape or a click outside
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !panel.hidden) {
      setOpen(false);
      button.focus();
    }
  });

  document.addEventListener("click", function (event) {
    if (!panel.hidden && !access.contains(event.target)) setOpen(false);
  });
})();

// ---------- Skip link: straight past the passport to the content ----------
document.querySelector("#skip-link").addEventListener("click", function (event) {
  event.preventDefault();
  const landingEl = document.querySelector("#landing");
  landingEl.classList.add("is-open", "verified-state", "opened");
  document.body.classList.remove("locked");
  const content = document.querySelector("#content");
  content.focus();
  content.scrollIntoView();
});

// ---------- Load all booklet sheets once the visitor gets near the projects ----------
(function () {
  const sheets = document.querySelectorAll("#stage img");
  if (!("IntersectionObserver" in window)) return;
  const watcher = new IntersectionObserver(function (items) {
    if (!items[0].isIntersecting) return;
    sheets.forEach(function (img) { img.loading = "eager"; });
    watcher.disconnect();
  }, { rootMargin: "800px 0px" });
  watcher.observe(document.querySelector("#projects"));
})();
