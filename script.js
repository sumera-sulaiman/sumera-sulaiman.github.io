// What each visitor sees first
const greetings = {
  recruiter: "Welcome! Here are my results first, then a little about me.",
  phd: "Welcome! My master's thesis comes first, then the projects behind my methods.",
  nerd: "Hej, fellow nerd! Straight to the data. Every project links to its GitHub repo."
};

const orders = { recruiter: ["projects","skills","about","thesis"], phd: ["thesis","projects","skills","about"], nerd: ["projects","skills","thesis","about"] };

const buttons = document.querySelectorAll("#visitor button");
const greeting = document.querySelector("#greeting");

buttons.forEach(function (button) {
  button.addEventListener("click", function () {
    const visitor = button.dataset.visitor;

    // 1. Show the greeting
    greeting.textContent = greetings[visitor];

    // 2. Highlight the chosen button
    buttons.forEach(function (b) { b.classList.remove("active"); });
    button.classList.add("active");

    // 3. Rearrange the sections
    orders[visitor].forEach(function (id, index) {
      document.getElementById(id).style.order = index + 1;
    });

    // 4. Scroll to the first section for this visitor
    document.getElementById(orders[visitor][0]).scrollIntoView({ behavior: "smooth" });
  });
});

// ---------- Life-cycle scroll bar ----------
const fill = document.querySelector("#lifecycle-fill");
const stages = document.querySelectorAll("#lifecycle li");

function updateLifecycle() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  fill.style.width = (progress * 100) + "%";

  const current = Math.min(stages.length - 1, Math.floor(progress * stages.length));
  stages.forEach(function (stage, index) {
    stage.classList.toggle("current", index === current);
  });
}

window.addEventListener("scroll", updateLifecycle);
updateLifecycle();

// ---------- Night mode ----------
const themeToggle = document.querySelector("#theme-toggle");

function setTheme(dark) {
  document.body.classList.toggle("dark", dark);
  themeToggle.textContent = dark ? "☀ Day" : "☾ Night";
  themeToggle.setAttribute("aria-label", dark ? "Switch to day mode" : "Switch to night mode");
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

const today = new Date();
const startOfYear = new Date(today.getFullYear(), 0, 0);
const dayOfYear = Math.floor((today - startOfYear) / 86400000);
const word = swedishWords[dayOfYear % swedishWords.length];

document.querySelector("#swedish-word").innerHTML = "<em>" + word[0] + "</em>, " + word[1]; 

// ---------- Page-weight footer ----------
window.addEventListener("load", function () {
  setTimeout(function () {
    let bytes = 0;
    const entries = performance.getEntriesByType("navigation")
      .concat(performance.getEntriesByType("resource"));

    entries.forEach(function (entry) {
      if (entry.name.startsWith(location.origin)) {
        bytes += entry.encodedBodySize || entry.transferSize || 0;
      }
    });

    const weightLine = document.querySelector("#page-weight");

    if (bytes > 0) {
      const kilobytes = Math.round(bytes / 1024);
      weightLine.textContent = "Code weight · " + kilobytes + " KB · built light on purpose: no frameworks, no trackers";
    } else {
      weightLine.textContent = "Built light on purpose: no frameworks, no trackers";
    }
  }, 500);
});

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
  }, 1800);

  setTimeout(function () {
    landing.classList.add("opened");
    document.body.classList.remove("locked");

    if (chosenPurpose) {
      const visitorButton = document.querySelector('#visitor button[data-visitor="' + chosenPurpose + '"]');
      if (visitorButton) {
        visitorButton.click();
      }
    }
  }, 3000);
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