// transliterate.js
// Convert yakthung text to nepali text

const kubung_suk = {
  ᤀ: "अ",
  ᤀᤠ: "आ",
  ᤀᤡ: "इ",
  ᤀᤢ: "उ",
  ᤀᤣ: "ए",
  ᤀᤤ: "ऐ",
  ᤀᤥ: "ओ",
  ᤀᤦ: "औ",
  ᤀᤧ: "ए़",
  ᤀᤨ: "अ",
};

const suk_nam = {
  "ᤠ": "ा",
  "ᤡ": "ि",
  "ᤢ": "ु",
  "ᤣ": "े",
  "ᤤ": "ै",
  "ᤥ": "ो",
  "ᤦ": "ौ",
  "ᤧ": "े",
  "ᤨ": "",
};

const yakthung_dict = {
  ᤀ: "अ",
  ᤁ: "क",
  ᤂ: "ख",
  ᤃ: "ग",
  ᤄ: "घ",
  ᤅ: "ङ",
  ᤆ: "च",
  ᤇ: "छ",
  ᤈ: "ज",
  ᤉ: "झ",
  ᤊ: "ञ",
  ᤋ: "त",
  ᤌ: "थ",
  ᤍ: "द",
  ᤎ: "ध",
  ᤏ: "न",
  ᤐ: "प",
  ᤑ: "फ",
  ᤒ: "ब",
  ᤓ: "भ",
  ᤔ: "म",
  ᤕ: "य",
  ᤖ: "र",
  ᤗ: "ल",
  ᤘ: "व",
  ᤙ: "ष",
  ᤚ: "श",
  ᤛ: "स",
  ᤜ: "ह",
  ᤝ: "ज्ञ",
  ᤞ: "त्र",
};

const kedumba_suk = {
  "ᤰ": "क्",
  "ᤱ": "ङ्",
  "ᤳ": "त्",
  "ᤴ": "न्",
  "ᤵ": "प्",
  "ᤶ": "म्",
  "ᤷ": "र्",
  "ᤸ": "ल्",
};

const ektum_suk = {
  "ᤩ": "य",
  "ᤪᤪ": "र",
  "ᤫ": "व",
};

const kusek_suk = {
  "᤹": "ॽ",
  "᤺": "ः",
  "᤻": "्",
};

const takpe = {
  "᥅": "?",
  "॥": "।",
  "᥄": "!",
};

const khanin = {
  "᥆": "हो:प्",
  "᥇": "थिक्",
  "᥈": "नेत्",
  "᥉": "सुम्",
  "᥊": "लि",
  "᥋": "ङा",
  "᥌": "तुक्",
  "᥍": "नु",
  "᥎": "येत्",
  "᥏": "फाङ्",
};

// Main function to convert yakthung text to nepali text
export function yakthungToNepali(yakthungWord) {
  const nepaliParts = [];
  const lenWord = yakthungWord.length;
  let i = 0;

  while (i < lenWord) {
    const char = yakthungWord[i];
    const twoChar = i + 1 < lenWord ? yakthungWord.substring(i, i + 2) : null;

    // 1. Check for multi-character independent vowels first.
    if (twoChar && twoChar in kubung_suk) {
      nepaliParts.push(kubung_suk[twoChar]);
      i += 2;
    }
    // Handle two-character medial 'ra'
    else if (twoChar && twoChar in ektum_suk) {
      if (nepaliParts.length === 0) {
        // Medial consonant at start of word, invalid.
        i += 2;
        continue;
      }
      const prevYakthungChar = yakthungWord[i - 1];
      if (prevYakthungChar in suk_nam) {
        if (nepaliParts.length < 2) {
          i += 2;
          continue;
        }
        const vowelPart = nepaliParts.pop();
        const consonantPart = nepaliParts.pop();
        nepaliParts.push(consonantPart, "्", ektum_suk[twoChar], vowelPart);
      } else {
        nepaliParts.push("्", ektum_suk[twoChar]);
      }
      i += 2;
    }
    // 2. Check for consonants.
    else if (char in yakthung_dict) {
      nepaliParts.push(yakthung_dict[char]);
      i += 1;
    }
    // 3. Check for single-character medial consonants
    else if (char in ektum_suk) {
      if (nepaliParts.length === 0) {
        // Medial consonant at start of word, invalid.
        i += 1;
        continue;
      }
      const prevYakthungChar = yakthungWord[i - 1];
      if (prevYakthungChar in suk_nam) {
        if (nepaliParts.length < 2) {
          i += 1;
          continue;
        }
        const vowelPart = nepaliParts.pop();
        const consonantPart = nepaliParts.pop();
        nepaliParts.push(consonantPart, "्", ektum_suk[char], vowelPart);
      } else {
        nepaliParts.push("्", ektum_suk[char]);
      }
      i += 1;
    }
    // 4. Check for vowel diacritics.
    else if (char in suk_nam) {
      nepaliParts.push(suk_nam[char]);
      i += 1;
    }
    // 5. Handle other single-character tokens.
    else if (char in kedumba_suk) {
      nepaliParts.push(kedumba_suk[char]);
      i += 1;
    } else if (char in kusek_suk) {
      nepaliParts.push(kusek_suk[char]);
      i += 1;
    } else if (char in takpe) {
      nepaliParts.push(takpe[char]);
      i += 1;
    } else if (char in khanin) {
      nepaliParts.push(khanin[char]);
      i += 1;
    } else {
      // Append unknown characters as-is.
      nepaliParts.push(char);
      i += 1;
    }
  }
  return nepaliParts.join("");
}
