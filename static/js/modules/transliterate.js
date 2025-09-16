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
  "᥇᥆": "थिबोङ्",
  "᥈᥆": "निबोङ्",
  "᥉᥆": "सुम्बोङ्",
  "᥊᥆": "लिबोङ्",
  "᥋᥆": "ङाबोङ्",
  "᥌᥆": "तुक्पोङ्",
  "᥍᥆": "नुबोङ्",
  "᥎᥆": "येत्पोङ्",
  "᥏᥆": "फाङ्बोङ्",
  "᥇᥆᥆": "किप्थिक्",
};

const sing = {
  "᥇": "नेन्छिङ्",
  "᥇᥆": "काप्सिङ्",
  "᥇᥆᥆": "नान्छिङ्",
  "᥇᥆᥆᥆": "हेन्छिङ्",
  "᥇᥆᥆᥆᥆": "पोसिङ्",
  "᥇᥆᥆᥆᥆᥆": "लाङे:न्छिङ्",
  "᥇᥆᥆᥆᥆᥆᥆": "थाङे:न्छिङ्",
  "᥇᥆᥆᥆᥆᥆᥆᥆": "तोसिङ्",
  "᥇᥆᥆᥆᥆᥆᥆᥆᥆": "युङ्सिङ्",
  "᥇᥆᥆᥆᥆᥆᥆᥆᥆᥆": "येप्सिङ्",
};

// Helper function to process a sequence of number characters
function processKhaninSequence(sequence) {
  const len = sequence.length;

  // If the sequence is multiple zeros (e.g., 00, 000), it represents nothing.
  if (len > 1 && sequence.split("").every((c) => c === "᥆")) {
    return "";
  }

  if (len === 0) {
    return "";
  }

  // Prioritize explicit mappings in `khanin` (e.g., for 10, 20, 100).
  if (sequence in khanin) {
    return khanin[sequence];
  }

  if (len === 1) {
    return khanin[sequence] || "";
  }

  if (len === 2) {
    const firstDigit = sequence[0];
    const secondDigit = sequence[1];
    // e.g., ᥇᥇ -> थिबोङ्थिक् (11)
    return (khanin[firstDigit + "᥆"] || "") + (khanin[secondDigit] || "");
  }

  // Handle larger numbers using 'sing' units
  // Find the largest applicable 'sing' unit for the number's length.
  const unitKey = "᥇" + "᥆".repeat(len - 1);
  if (unitKey in sing) {
    const multiplierDigit = sequence.substring(0, 1);
    const restOfSequence = sequence.substring(1);

    // Get the unit word (e.g., "henchhing" for thousand)
    const unitWord = sing[unitKey];
    // Recursively process the rest of the number
    const restOfWord = processKhaninSequence(restOfSequence);

    // If the leading digit is zero, it contributes nothing to the word.
    // We just process the rest of the number sequence.
    if (multiplierDigit === "᥆") {
      return restOfWord;
    }
    // For numbers like 1000 (᥇᥆᥆᥆), 10000, etc., where the multiplier is '1'
    // and the rest is zeros, we should only use the unit word (e.g., "हेन्छिङ्").
    if (multiplierDigit === "᥇" && restOfWord === "") {
      return unitWord;
    }
    // Get the multiplier word (e.g., "thik" for ᥇)
    const multiplierWord = khanin[multiplierDigit] || "";

    // Add a space if the rest of the word is not empty
    const separator = restOfWord ? " " : "";

    return multiplierWord + unitWord + separator + restOfWord;
  }

  // Fallback for numbers larger than the biggest unit in 'sing'.
  return ""; // Or handle as an error, as this case should ideally not be reached with comprehensive `sing` map.
}

// Main function to convert yakthung text to nepali text
export function yakthungToNepali(yakthungWord) {
  const nepaliParts = [];
  const lenWord = yakthungWord.length; // length of the word
  let i = 0;

  while (i < lenWord) {
    // Helper for handling medial consonants to avoid code duplication.
    // It has access to `i`, `nepaliParts`, and `yakthungWord` from the outer scope.
    const handleMedialConsonant = (medialToken, tokenLength) => {
      if (nepaliParts.length === 0) {
        // Medial consonant at start of word is invalid. Skip it.
        i += tokenLength;
        return;
      }
      const prevYakthungChar = yakthungWord[i - 1];
      // Check if the previous Yakthung character was a vowel sign.
      if (prevYakthungChar in suk_nam) {
        if (nepaliParts.length < 2) {
          i += tokenLength;
          return; // Not enough parts to rearrange.
        }
        // Reorder: [consonant, vowel] -> [consonant, halanta, medial, vowel]
        const vowelPart = nepaliParts.pop();
        const consonantPart = nepaliParts.pop();
        nepaliParts.push(consonantPart, "्", ektum_suk[medialToken], vowelPart);
      } else {
        // The previous part was a consonant, so just add the medial form.
        nepaliParts.push("्", ektum_suk[medialToken]);
      }
      i += tokenLength;
    };

    const char = yakthungWord[i];
    const twoChar = i + 1 < lenWord ? yakthungWord.substring(i, i + 2) : null;

    // 1. Detect a sequence of number characters and process them together
    if (char in khanin) {
      let j = i;
      while (j < lenWord && yakthungWord[j] in khanin) {
        j++;
      }
      const numberSequence = yakthungWord.substring(i, j);
      nepaliParts.push(processKhaninSequence(numberSequence));
      i = j;
      continue;
    }

    // 2. Check for multi-character independent vowels.
    if (twoChar && twoChar in kubung_suk) {
      nepaliParts.push(kubung_suk[twoChar]);
      i += 2;
    } else if (twoChar && twoChar in ektum_suk) {
      handleMedialConsonant(twoChar, 2);
    }
    // 3. Check for consonants.
    else if (char in yakthung_dict) {
      nepaliParts.push(yakthung_dict[char]);
      i += 1;
    }
    // 4. Check for single-character medial consonants.
    else if (char in ektum_suk) {
      handleMedialConsonant(char, 1);
    }
    // 5. Check for vowel diacritics.
    else if (char in suk_nam) {
      nepaliParts.push(suk_nam[char]);
      i += 1;
    }
    // 6. Handle other single-character tokens.
    else if (char in kedumba_suk) {
      nepaliParts.push(kedumba_suk[char]);
      i += 1;
    } else if (char in kusek_suk) {
      nepaliParts.push(kusek_suk[char]);
      i += 1;
    } else if (char in takpe) {
      nepaliParts.push(takpe[char]);
      i += 1;
    } else {
      // Append unknown characters as-is.
      nepaliParts.push(char);
      i += 1;
    }
  }
  return nepaliParts.join("");
}
