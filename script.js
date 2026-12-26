
"use strict";

// ========================================
// LUNAR X ULTIMATE - MAIN SYSTEM
// ========================================

const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

const startTime = Date.now();

const state = {
  currentPage: "dashboard",
  secretNumber: Math.floor(Math.random() * 20) + 1,
  attempts: 0
};

// ========================================
// ACTIVITY LOG
// ========================================

function logActivity(message) {
  const log = $("#activityLog");
  if (!log) return;

  const entry = document.createElement("p");
  const time = new Date().toLocaleTimeString("fr-FR");

  entry.textContent = `[${time}] ${message}`;
  log.prepend(entry);

  while (log.children.length > 8) {
    log.lastElementChild.remove();
  }
}

// ========================================
// NAVIGATION
// ========================================

function navigate(page) {
  const target = document.getElementById(page);
  if (!target || !target.classList.contains("page")) return;

  $$(".page").forEach(section => {
    section.classList.remove("active");
  });

  target.classList.add("active");

  $$(".nav-item").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  state.currentPage = page;
  $("#sidebar").classList.remove("open");

  logActivity(`Module opened: ${page.toUpperCase()}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$$("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    navigate(button.dataset.page);
  });
});

$$("[data-open]").forEach(button => {
  button.addEventListener("click", () => {
    navigate(button.dataset.open);
  });
});

// ========================================
// SIDEBAR
// ========================================

$("#menuButton").addEventListener("click", () => {
  $("#sidebar").classList.toggle("open");
});

document.addEventListener("click", event => {
  const sidebar = $("#sidebar");
  const menu = $("#menuButton");

  if (
    window.innerWidth <= 650 &&
    !sidebar.contains(event.target) &&
    !menu.contains(event.target)
  ) {
    sidebar.classList.remove("open");
  }
});

// ========================================
// CLOCK
// ========================================

function updateClock() {
  $("#clock").textContent =
    new Date().toLocaleTimeString("fr-FR");
}

function updateSession() {
  const seconds = Math.floor((Date.now() - startTime) / 1000);
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  $("#sessionTime").textContent =
    `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

setInterval(updateClock, 1000);
setInterval(updateSession, 1000);

updateClock();
updateSession();

// ========================================
// TERMINAL
// ========================================

const terminalCommands = {
  help: () => [
    "AVAILABLE COMMANDS:",
    "help       - Show commands",
    "clear      - Clear terminal",
    "date       - Show date",
    "time       - Show time",
    "about      - About LUNAR X",
    "status     - System status",
    "modules    - List modules",
    "random     - Random number",
    "version    - Show version"
  ],

  date: () => [new Date().toLocaleDateString("fr-FR")],

  time: () => [new Date().toLocaleTimeString("fr-FR")],

  about: () => [
    "LUNAR X ULTIMATE",
    "Digital Universe Interface",
    "Created with HTML, CSS and JavaScript."
  ],

  status: () => [
    "CORE: ONLINE",
    "INTERFACE: OPERATIONAL",
    "STORAGE: LOCAL",
    "NETWORK: NOT REQUIRED"
  ],

  modules: () => [
    "Dashboard",
    "Terminal",
    "Code Editor",
    "Security Lab",
    "Tools",
    "Notes",
    "Games",
    "Settings"
  ],

  random: () => [
    "Random number: " + Math.floor(Math.random() * 1000)
  ],

  version: () => ["LUNAR X v1.0.0"]
};

function terminalPrint(message, type = "") {
  const output = $("#terminalOutput");
  const line = document.createElement("p");

  line.textContent = message;
  if (type) line.classList.add(type);

  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

$("#terminalForm").addEventListener("submit", event => {
  event.preventDefault();

  const input = $("#terminalCommand");
  const command = input.value.trim().toLowerCase();

  if (!command) return;

  terminalPrint("LUNAR@root:~$ " + command);

  if (command === "clear") {
    $("#terminalOutput").innerHTML = "";
  } else if (terminalCommands[command]) {
    terminalCommands[command]().forEach(line => {
      terminalPrint(line, "success");
    });
  } else {
    terminalPrint(
      "Unknown command. Type help.",
      "error"
    );
  }

  input.value = "";
});

// ========================================
// CODE EDITOR
// ========================================

$("#runCode").addEventListener("click", () => {
  const code = $("#codeEditor").value;
  const preview = $("#preview");

  preview.srcdoc = code;

  logActivity("HTML preview executed");
});

$("#clearCode").addEventListener("click", () => {
  $("#codeEditor").value = "";
  $("#preview").srcdoc = "";
});

// ========================================
// PASSWORD GENERATOR
// ========================================

function generatePassword(length = 20) {
  const chars =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*";

  const values = new Uint32Array(length);
  crypto.getRandomValues(values);

  return Array.from(
    values,
    value => chars[value % chars.length]
  ).join("");
}

$("#securityPassword").addEventListener("click", () => {
  const password = generatePassword();

  $("#securityResult").textContent = password;

  logActivity("Password generated locally");
});

// ========================================
// TEXT ANALYZER
// ========================================

$("#textAnalyzer").addEventListener("input", event => {
  const text = event.target.value;

  $("#characters").textContent = text.length;

  $("#words").textContent =
    text.trim() ? text.trim().split(/\s+/).length : 0;

  $("#lines").textContent =
    text ? text.split(/\r\n|\r|\n/).length : 0;
});

// ========================================
// RANDOM NUMBER
// ========================================

$("#randomNumber").addEventListener("click", () => {
  const min = Number($("#minNumber").value);
  const max = Number($("#maxNumber").value);

  if (
    !Number.isSafeInteger(min) ||
    !Number.isSafeInteger(max) ||
    min > max
  ) {
    $("#randomResult").textContent = "Invalid range";
    return;
  }

  const range = max - min + 1;

  if (range > 4294967296) {
    $("#randomResult").textContent = "Range too large";
    return;
  }

  const limit = Math.floor(4294967296 / range) * range;
  const buffer = new Uint32Array(1);
  let value;

  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);

  $("#randomResult").textContent = min + value % range;
});

// ========================================
// NOTES - LOCAL STORAGE
// ========================================

const NOTES_KEY = "lunar_x_notes";

$("#notesInput").value =
  localStorage.getItem(NOTES_KEY) || "";

$("#saveNotes").addEventListener("click", () => {
  localStorage.setItem(
    NOTES_KEY,
    $("#notesInput").value
  );

  $("#saveStatus").textContent = " ✓ Notes saved locally";
  logActivity("Notes saved");
});

// ========================================
// NUMBER GUESSING GAME
// ========================================

$("#guessButton").addEventListener("click", () => {
  const guess = Number($("#guessInput").value);
  const result = $("#guessResult");

  if (
    !Number.isInteger(guess) ||
    guess < 1 ||
    guess > 20
  ) {
    result.textContent = "Enter a number between 1 and 20.";
    return;
  }

  state.attempts++;

  if (guess === state.secretNumber) {
    result.textContent =
      `Correct! Found in ${state.attempts} attempts.`;
    result.style.color = "#40ed9b";
  } else if (guess < state.secretNumber) {
    result.textContent = "Too low! Try higher.";
    result.style.color = "#ff5555";
  } else {
    result.textContent = "Too high! Try lower.";
    result.style.color = "#ff5555";
  }
});

$("#resetGame").addEventListener("click", () => {
  state.secretNumber = Math.floor(Math.random() * 20) + 1;
  state.attempts = 0;

  $("#guessInput").value = "";
  $("#guessResult").textContent = "";

  logActivity("New game started");
});

// ========================================
// SETTINGS
// ========================================

const COLOR_KEY = "lunar_x_color";

function setAccent(color) {
  if (!/^#[0-9a-f]{6}$/i.test(color)) return;

  document.documentElement.style.setProperty(
    "--red",
    color
  );

  $("#accentColor").value = color;
  localStorage.setItem(COLOR_KEY, color);
}

setAccent(localStorage.getItem(COLOR_KEY) || "#ff3030");

$("#accentColor").addEventListener("input", event => {
  setAccent(event.target.value);
});

$("#resetSettings").addEventListener("click", () => {
  localStorage.removeItem(COLOR_KEY);
  setAccent("#ff3030");

  logActivity("Settings reset");
});

// ========================================
// INITIALIZATION
// ========================================

$("#moduleCount").textContent = $$(".nav-item").length;

logActivity("LUNAR CORE initialized");
logActivity("All modules loaded");

console.log(
  "%c LUNAR X ULTIMATE ",
  "background:#ff3030;color:#000;font-weight:bold;padding:10px"
);

console.log("System initialized successfully.");
