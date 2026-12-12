import { randomIndex, validateSymbolSet } from "./generator.js?v=short-phrases";
import { koreanWords } from "./korean-words.js";

const syllables = [...new Set(koreanWords.join(""))];

// Two-set keyboard keys in Unicode Hangul jamo order (initial, vowel, final).
const initials = "r R s e E f a q Q t T d w W c z x v g".split(" ");
const vowels = "k o i O j p u P h hk ho hl y n nj np nl b m ml l".split(" ");
const finals = "r R rt s sw sg e f fr fa fq ft fx fv fg a q qt t T d w c z x v g".split(" ");

export function toTwoSetKeys(word) {
  return word.normalize("NFD")
    .replace(/[\u1100-\u1112]/gu, jamo => initials[jamo.charCodeAt(0) - 0x1100])
    .replace(/[\u1161-\u1175]/gu, jamo => vowels[jamo.charCodeAt(0) - 0x1161])
    .replace(/[\u11a8-\u11c2]/gu, jamo => finals[jamo.charCodeAt(0) - 0x11a8]);
}

export function generatePassphrase({ wordCount, separator, capitalize, digits, minDigits,
  symbols, symbolSet, symbolCount, addLetter }) {
  if (!Number.isInteger(wordCount) || wordCount < 1 || wordCount > 10) {
    throw new RangeError("단어 수는 1~10 사이의 정수여야 합니다.");
  }
  if (digits && (!Number.isInteger(minDigits) || minDigits < 1 || minDigits > 10)) {
    throw new RangeError("숫자 최소 개수는 1~10 사이의 정수여야 합니다.");
  }

  let suffix = digits ? Array.from({ length: minDigits }, () => randomIndex(10)).join("") : "";
  if (symbols) {
    if (!Number.isInteger(symbolCount) || symbolCount < 1 || symbolCount > 10) {
      throw new RangeError("특수문자 개수는 1~10 사이의 정수여야 합니다.");
    }
    validateSymbolSet(symbolSet);
    const characters = [...new Set(symbolSet)];
    suffix += Array.from({ length: symbolCount }, () => characters[randomIndex(characters.length)]).join("");
  }

  const words = Array.from({ length: wordCount }, () => koreanWords[randomIndex(koreanWords.length)]);
  const extraSyllable = addLetter ? syllables[randomIndex(syllables.length)] : "";
  const keys = words.map(toTwoSetKeys).join(separator) + suffix + toTwoSetKeys(extraSyllable);
  const english = capitalize ? keys[0].toUpperCase() + keys.slice(1) : keys;
  const korean = words.join(separator || " ") + suffix + extraSyllable;
  return { english, korean };
}
