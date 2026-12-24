// What each visitor sees first
const greetings = {
  recruiter: "Welcome! Here are my results first, then a little about me.",
  phd: "Welcome! My master's thesis comes first, then the projects behind my methods.",
  nerd: "Hej, fellow nerd! Straight to the data. Every project links to its GitHub repo."
};

const orders = {
  recruiter: ["projects", "about", "thesis"],
  phd: ["thesis", "projects", "about"],
  nerd: ["projects", "thesis", "about"]
};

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
// ---------- Scan-to-open landing ----------
const landing = document.querySelector("#landing");
const openButton = document.querySelector("#open-passport");

document.body.classList.add("locked");

openButton.addEventListener("click", function () {
  landing.classList.add("opened");
  document.body.classList.remove("locked");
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