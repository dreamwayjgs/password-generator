import { generatePassword } from "./generator.js?v=short-phrases";
import { generatePassphrase } from "./passphrase.js?v=suffix-order";

const form = document.querySelector("#generator");
const field = (id) => document.getElementById(id);
const mode = form.elements.namedItem("mode");
const password = field("password");
const koreanPhrase = field("korean-phrase");
const englishLength = field("english-length");
const status = field("status");
const copy = field("copy");
const regenerate = field("regenerate");
const history = field("history");
const historyStatus = field("history-status");
const historyRow = field("history-row");
const historyLists = {
  password: field("history-list"),
  passphrase: field("passphrase-history-list"),
};
let activeHistory = historyLists.password;
const settings = form.querySelectorAll(".settings input, .settings select");
const settingsKey = "noriai.password-generator.settings";

if (location.protocol === "chrome-extension:") {
  document.body.classList.add("popup");
  document.querySelector(".brand a").target = "_blank";
  const manager = field("password-manager");
  const isEdge = navigator.userAgent.includes("Edg/");
  const url = isEdge ? "edge://settings/autofill/passwords" : "chrome://password-manager/passwords";
  if (isEdge) manager.textContent = "Microsoft 암호 관리자 열기 ↗";
  manager.hidden = false;
  manager.addEventListener("click", () => {
    chrome.tabs.create({ url });
  });
}

function restoreSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(settingsKey));
    if (typeof saved?.mode === "string") mode.value = saved.mode;
    for (const input of settings) {
      const value = saved?.[input.id];
      if (input.type === "checkbox" && typeof value === "boolean") {
        input.checked = value;
      } else if (input.type !== "checkbox" && typeof value === "string") {
        input.value = value;
        if (input.type === "select-one" && input.selectedIndex < 0) input.selectedIndex = 0;
      }
    }
  } catch {
    // Storage may be unavailable or contain unreadable settings.
  }
}

function generateRandomPassword() {
  const digits = field("digits").checked;
  const symbols = field("symbols").checked;
  field("min-digits").disabled = !digits;
  field("min-symbols").disabled = !symbols;
  field("symbol-set").disabled = !symbols;

  return generatePassword({
    length: field("length").valueAsNumber,
    upper: field("upper").checked,
    lower: field("lower").checked,
    digits,
    symbols,
    minDigits: field("min-digits").valueAsNumber,
    minSymbols: field("min-symbols").valueAsNumber,
    symbolSet: field("symbol-set").value,
    excludeAmbiguous: field("exclude-ambiguous").checked,
  });
}

function update() {
  if (password.value) rememberPassword(activeHistory, password.value, koreanPhrase.textContent);

  const isPassphrase = mode.value === "passphrase";
  activeHistory = historyLists[mode.value];
  historyLists.password.hidden = isPassphrase;
  historyLists.passphrase.hidden = !isPassphrase;
  history.hidden = !activeHistory.childElementCount;
  historyStatus.textContent = "";
  field("history-heading").textContent = isPassphrase ? "이전 패스프레이즈" : "이전 비밀번호";
  field("password-settings").hidden = isPassphrase;
  field("passphrase-settings").hidden = !isPassphrase;
  field("result-label").textContent = isPassphrase ? "두벌식 영타" : "생성된 비밀번호";
  copy.textContent = isPassphrase ? "영타 복사" : "클립보드 복사";

  koreanPhrase.textContent = "";
  status.textContent = "";
  status.classList.remove("error");
  try {
    if (isPassphrase) {
      const digits = field("phrase-digits").checked;
      const symbols = field("phrase-symbols").checked;
      field("phrase-min-digits").disabled = !digits;
      field("phrase-symbol-set").disabled = !symbols;
      field("phrase-symbol-count").disabled = !symbols;
      const { english, korean } = generatePassphrase({
        wordCount: field("word-count").valueAsNumber,
        separator: field("separator").value,
        capitalize: field("capitalize-phrase").checked,
        digits,
        minDigits: field("phrase-min-digits").valueAsNumber,
        symbols,
        symbolSet: field("phrase-symbol-set").value,
        symbolCount: field("phrase-symbol-count").valueAsNumber,
        addLetter: field("phrase-add-letter").checked,
      });
      password.value = english;
      koreanPhrase.textContent = korean;
    } else {
      password.value = generateRandomPassword();
    }
  } catch (error) {
    password.value = "";
    status.classList.add("error");
    status.textContent = error instanceof RangeError
      ? error.message
      : "비밀번호를 생성할 수 없습니다.";
  }
  koreanPhrase.hidden = !koreanPhrase.textContent;
  englishLength.hidden = !isPassphrase || !password.value;
  englishLength.textContent = `영문 길이: ${[...password.value].length}자`;
  copy.disabled = regenerate.disabled = !password.value;
}

function rememberPassword(list, value, korean) {
  const row = historyRow.content.firstElementChild.cloneNode(true);
  const input = row.querySelector(".history-password");
  const visibility = row.querySelector(".visibility");
  const koreanPreview = row.querySelector(".history-korean");
  input.value = value;
  koreanPreview.textContent = korean;

  function setVisible(visible) {
    input.type = visible ? "text" : "password";
    visibility.setAttribute("aria-pressed", String(visible));
    koreanPreview.hidden = !visible || !korean;
  }

  visibility.addEventListener("click", () => setVisible(input.type === "password"));
  row.querySelector(".history-copy").addEventListener("click", () => {
    copyPassword(input, historyStatus, () => setVisible(true));
  });

  list.prepend(row);
  if (list.childElementCount > 10) list.lastElementChild.remove();
}

form.addEventListener("input", () => {
  update();
  if (!password.value) return;

  try {
    const saved = { mode: mode.value };
    for (const input of settings) {
      saved[input.id] = input.type === "checkbox" ? input.checked : input.value;
    }
    localStorage.setItem(settingsKey, JSON.stringify(saved));
  } catch {
    // Generating a password does not depend on storage.
  }
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!regenerate.disabled) update();
});

async function copyPassword(input, feedback, reveal) {
  const value = input.value;
  if (!value) return;

  try {
    await navigator.clipboard.writeText(value);
    if (input.isConnected && input.value === value) feedback.textContent = "클립보드에 복사했습니다.";
  } catch {
    if (!input.isConnected || input.value !== value) return;
    reveal?.();
    input.focus();
    input.select();
    feedback.textContent = "자동 복사가 차단되었습니다. 선택된 비밀번호를 직접 복사하세요.";
  }
}

copy.addEventListener("click", () => copyPassword(password, status));

restoreSettings();
update();
