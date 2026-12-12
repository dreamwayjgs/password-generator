const ambiguous = /[0O1Il|]/u;
const randomWord = new Uint32Array(1);
export const lowercaseLetters = "abcdefghijklmnopqrstuvwxyz";

export function randomIndex(size) {
  const range = 2 ** 32;
  const limit = range - (range % size);
  // Reject the uneven tail so every index is equally likely.
  do {
    crypto.getRandomValues(randomWord);
  } while (randomWord[0] >= limit);
  return randomWord[0] % size;
}

export function validateSymbolSet(symbolSet) {
  if (!/^[\p{P}\p{S}]+$/u.test(symbolSet)) {
    throw new RangeError("사용할 특수문자를 공백 없이 입력하세요.");
  }
}

export function generatePassword({ length, upper, lower, digits, symbols, minDigits,
  minSymbols, symbolSet, excludeAmbiguous }) {
  if (!Number.isInteger(length) || length < 5 || length > 128) {
    throw new RangeError("길이는 5~128 사이의 정수여야 합니다.");
  }

  const groups = [];
  if (upper) groups.push({ characters: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", minimum: 1 });
  if (lower) groups.push({ characters: lowercaseLetters, minimum: 1 });
  if (digits) groups.push({ characters: "0123456789", minimum: minDigits });
  if (symbols) {
    validateSymbolSet(symbolSet);
    groups.push({ characters: symbolSet, minimum: minSymbols });
  }
  if (!groups.length) {
    throw new RangeError("포함할 문자를 하나 이상 선택하세요.");
  }

  const password = [];
  const pool = [];
  for (const { characters, minimum } of groups) {
    if (!Number.isInteger(minimum) || minimum < 0 || minimum > length) {
      throw new RangeError("최소 개수는 0부터 비밀번호 길이까지의 정수여야 합니다.");
    }
    const allowed = [...new Set(characters)].filter(
      (character) => !excludeAmbiguous || !ambiguous.test(character),
    );
    if (!allowed.length) {
      throw new RangeError("모호한 문자를 제외하고 사용할 특수문자가 없습니다.");
    }
    if (password.length + minimum > length) {
      throw new RangeError("선택한 문자 종류별 최소 개수가 비밀번호 길이를 초과합니다.");
    }
    for (let index = 0; index < minimum; index++) {
      password.push(allowed[randomIndex(allowed.length)]);
    }
    pool.push(...allowed);
  }

  while (password.length < length) {
    password.push(pool[randomIndex(pool.length)]);
  }
  for (let index = password.length - 1; index > 0; index--) {
    const swap = randomIndex(index + 1);
    [password[index], password[swap]] = [password[swap], password[index]];
  }
  return password.join("");
}
