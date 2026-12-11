import { generatePassword } from "./generator.js";

const form = document.querySelector("#generator");
const field = (id) => document.getElementById(id);
const password = field("password");
const status = field("status");
const copy = field("copy");
const regenerate = field("regenerate");

function update() {
  const digits = field("digits").checked;
  const symbols = field("symbols").checked;
  field("min-digits").disabled = !digits;
  field("min-symbols").disabled = !symbols;
  field("symbol-set").disabled = !symbols;

  status.textContent = "";
  status.classList.remove("error");
  try {
    password.value = generatePassword({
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
  } catch (error) {
    password.value = "";
    status.classList.add("error");
    status.textContent = error instanceof RangeError
      ? error.message
      : "비밀번호를 생성할 수 없습니다.";
  }
  copy.disabled = regenerate.disabled = !password.value;
}

form.addEventListener("input", update);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!regenerate.disabled) update();
});

copy.addEventListener("click", async () => {
  const value = password.value;
  if (!value) return;

  try {
    await navigator.clipboard.writeText(value);
    if (password.value === value) status.textContent = "클립보드에 복사했습니다.";
  } catch {
    if (password.value !== value) return;
    password.focus();
    password.select();
    status.textContent = "자동 복사가 차단되었습니다. 선택된 비밀번호를 직접 복사하세요.";
  }
});

update();
