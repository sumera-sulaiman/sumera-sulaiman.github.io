// ---------- Sky-to-watercolour scene ----------

// twinkling stars
const starField = document.querySelector("#stars");
for (let i = 0; i < 60; i++) {
  const star = document.createElement("span");
  star.style.left = Math.random() * 100 + "%";
  star.style.top = Math.random() * 100 + "%";
  star.style.setProperty("--d", (2 + Math.random() * 4).toFixed(1) + "s");
  star.style.setProperty("--delay", (-Math.random() * 5).toFixed(1) + "s");
  if (Math.random() < 0.15) {
    star.style.width = "3px";
    star.style.height = "3px";
  }
  starField.appendChild(star);
}

// northern lights grow brighter as you scroll down
function updateAurora() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  document.body.style.setProperty("--aurora", (0.25 + progress * 0.65).toFixed(2));
  // landscape / waves rise from below as you scroll
  const rise = Math.min(Math.max((progress - 0.05) / 0.9, 0), 1);
  document.body.style.setProperty("--rise", rise.toFixed(3));
}

// the closing line appears softly when it comes into view
const sceneLine = document.querySelector(".scene-line");
if ("IntersectionObserver" in window) {
  new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) sceneLine.classList.add("seen");
    });
  }, { threshold: 0.6 }).observe(sceneLine);
} else {
  sceneLine.classList.add("seen");
}
window.addEventListener("scroll", updateAurora);
updateAurora();

// ---------- Calm generated music ----------
const soundButton = document.querySelector("#sound-toggle");
let audio = null;
let soundOn = false;

function createImpulse(ctx, seconds) {
  const length = ctx.sampleRate * seconds;
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
    }
  }
  return buffer;
}

function setupAudio() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const master = ctx.createGain();
  master.gain.value = 0;

  const reverb = ctx.createConvolver();
  reverb.buffer = createImpulse(ctx, 4);
  const wet = ctx.createGain();
  wet.gain.value = 0.6;
  const dry = ctx.createGain();
  dry.gain.value = 0.5;
  master.connect(dry).connect(ctx.destination);
  master.connect(reverb).connect(wet).connect(ctx.destination);

  const dayBus = ctx.createGain();
  const nightBus = ctx.createGain();
  dayBus.connect(master);
  nightBus.connect(master);

  // gentle sea for the night: soft brown noise that swells and fades
  const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const noise = noiseBuffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < noise.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    noise[i] = last * 3.5;
  }
  const sea = ctx.createBufferSource();
  sea.buffer = noiseBuffer;
  sea.loop = true;
  const seaFilter = ctx.createBiquadFilter();
  seaFilter.type = "lowpass";
  seaFilter.frequency.value = 500;
  const seaGain = ctx.createGain();
  seaGain.gain.value = 0.22;
  const swell = ctx.createOscillator();
  swell.frequency.value = 0.12;
  const swellDepth = ctx.createGain();
  swellDepth.gain.value = 0.18;
  swell.connect(swellDepth).connect(seaGain.gain);
  sea.connect(seaFilter).connect(seaGain).connect(nightBus);
  sea.start();
  swell.start();

  return { ctx, master, dayBus, nightBus };
}

function playChord(frequencies, bus, duration) {
  const ctx = audio.ctx;
  const now = ctx.currentTime;
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0, now);
  envelope.gain.linearRampToValueAtTime(0.16, now + 3);
  envelope.gain.linearRampToValueAtTime(0, now + duration);
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  envelope.connect(filter).connect(bus);

  frequencies.forEach(function (frequency) {
    ["sine", "triangle"].forEach(function (type, index) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = frequency;
      osc.detune.value = index ? 6 : -6;
      const level = ctx.createGain();
      level.gain.value = index ? 0.2 : 0.45;
      osc.connect(level).connect(envelope);
      osc.start(now);
      osc.stop(now + duration + 0.1);
    });
  });
}

function chirp() {
  const ctx = audio.ctx;
  let time = ctx.currentTime;
  const notes = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < notes; i++) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    const start = 2400 + Math.random() * 800;
    osc.frequency.setValueAtTime(start, time);
    osc.frequency.exponentialRampToValueAtTime(start * 1.45, time + 0.08);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.035, time + 0.02);
    gain.gain.linearRampToValueAtTime(0, time + 0.1);
    osc.connect(gain).connect(audio.dayBus);
    osc.start(time);
    osc.stop(time + 0.12);
    time += 0.14 + Math.random() * 0.08;
  }
}

const dayChords = [
  [261.63, 329.63, 392.0, 493.88],
  [220.0, 261.63, 329.63, 392.0],
  [174.61, 220.0, 261.63, 329.63],
  [196.0, 246.94, 293.66, 329.63]
];
const nightChords = [
  [110.0, 164.81, 220.0, 261.63],
  [87.31, 130.81, 174.61, 220.0],
  [130.81, 196.0, 261.63, 329.63],
  [82.41, 123.47, 164.81, 246.94]
];
let chordIndex = 0;

function nextChord() {
  playChord(dayChords[chordIndex], audio.dayBus, 9);
  playChord(nightChords[chordIndex], audio.nightBus, 9);
  chordIndex = (chordIndex + 1) % dayChords.length;
}

function birdsLater() {
  setTimeout(function () {
    if (soundOn && !document.body.classList.contains("dark")) {
      chirp();
    }
    birdsLater();
  }, 3000 + Math.random() * 5000);
}

function matchMode() {
  if (!audio) return;
  const dark = document.body.classList.contains("dark");
  const now = audio.ctx.currentTime;
  audio.dayBus.gain.setTargetAtTime(dark ? 0 : 1, now, 1.5);
  audio.nightBus.gain.setTargetAtTime(dark ? 1 : 0, now, 1.5);
}

function setSound(on) {
  soundOn = on;
  if (on && !audio) {
    audio = setupAudio();
    matchMode();
    nextChord();
    setInterval(nextChord, 7000);
    birdsLater();
  }
  if (audio) {
    audio.ctx.resume();
    audio.master.gain.setTargetAtTime(on ? 0.3 : 0, audio.ctx.currentTime, 1.2);
  }
  soundButton.textContent = on ? "♪ Sound: on" : "♪ Sound: off";
  soundButton.setAttribute("aria-pressed", on ? "true" : "false");
}

soundButton.addEventListener("click", function () {
  setSound(!soundOn);
});

// start softly when the visitor presses "Press to scan"
document.querySelector("#scan-button").addEventListener("click", function () {
  setSound(true);
});

// follow day / night mode
new MutationObserver(matchMode).observe(document.body, { attributes: true, attributeFilter: ["class"] });
