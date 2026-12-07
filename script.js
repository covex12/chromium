const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const dateElement = document.getElementById("todayDate");
const notesInput = document.getElementById("notesInput");
const notesStatus = document.getElementById("notesStatus");
const notesCount = document.getElementById("notesCount");
const shieldToggle = document.getElementById("shieldToggle");
const shieldLabel = document.getElementById("shieldLabel");
const timerDisplay = document.getElementById("timerDisplay");
const timerCaption = document.getElementById("timerCaption");
const timerStart = document.getElementById("timerStart");
const toast = document.getElementById("toast");

function readSetting(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : value;
  } catch (error) {
    return fallback;
  }
}

function saveSetting(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    return false;
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(showToast.timeoutId);
  showToast.timeoutId = setTimeout(() => toast.classList.remove("visible"), 3200);
}

function updateDate() {
  const now = new Date();
  dateElement.textContent = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric"
  }).format(now);
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) {
    searchInput.focus();
    return;
  }
  window.location.assign(`https://www.google.com/search?q=${encodeURIComponent(query)}`);
});

document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
});

const savedNotes = readSetting("orbit-notes", "");
notesInput.value = savedNotes;
notesCount.textContent = `${savedNotes.length} / 1200`;

let notesSaveTimeout;
notesInput.addEventListener("input", () => {
  notesCount.textContent = `${notesInput.value.length} / 1200`;
  notesStatus.textContent = "Saving…";
  clearTimeout(notesSaveTimeout);
  notesSaveTimeout = setTimeout(() => {
    const saved = saveSetting("orbit-notes", notesInput.value);
    notesStatus.textContent = saved ? "Saved on this device" : "Could not save — storage unavailable";
  }, 250);
});

function setShield(enabled) {
  shieldToggle.setAttribute("aria-pressed", String(enabled));
  shieldLabel.textContent = enabled ? "Ad shield on" : "Ad shield off";
}

const shieldEnabled = readSetting("orbit-shield", "false") === "true";
setShield(shieldEnabled);
shieldToggle.addEventListener("click", () => {
  const enabled = shieldToggle.getAttribute("aria-pressed") !== "true";
  const saved = saveSetting("orbit-shield", String(enabled));
  setShield(enabled);
  showToast(saved
    ? "This preference is saved for this launch page. A webpage cannot block ads in other tabs."
    : "This is a page-only demo; browser storage is unavailable.");
});

const focusLength = 25 * 60;
let remainingSeconds = focusLength;
let timerInterval = null;

function renderTimer() {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  timerDisplay.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

timerStart.addEventListener("click", () => {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    timerStart.textContent = "Resume focus";
    timerCaption.textContent = "Paused. Pick it up when you’re ready.";
    return;
  }

  if (remainingSeconds === 0) remainingSeconds = focusLength;
  timerStart.textContent = "Pause";
  timerCaption.textContent = "You’re doing great. Stay with it.";
  timerInterval = setInterval(() => {
    remainingSeconds -= 1;
    renderTimer();
    if (remainingSeconds <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      timerStart.textContent = "Start again";
      timerCaption.textContent = "Focus session complete. Nice work!";
      showToast("Focus session complete. Take a short break.");
    }
  }, 1000);
});

document.getElementById("timerReset").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  remainingSeconds = focusLength;
  renderTimer();
  timerStart.textContent = "Start focus";
  timerCaption.textContent = "One thing at a time.";
});

updateDate();
renderTimer();
