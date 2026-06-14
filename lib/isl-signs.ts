import type { ISLSign, SupportedLanguage } from "@/types";

/**
 * Indian Sign Language (ISL) signs dictionary.
 * Each sign contains label, description, and translations.
 *
 * The landmark-based classifier maps gesture feature vectors
 * to these sign labels.
 */
export const ISL_SIGNS: Record<string, ISLSign> = {
  // ─── Alphabet ───────────────────────────────────────────────────────────────
  A: {
    id: "A",
    label: "A",
    description: "Closed fist with thumb to the side",
    translations: { en: "A", hi: "अ", bn: "অ" },
    category: "alphabet",
  },
  B: {
    id: "B",
    label: "B",
    description: "Four fingers up, thumb tucked",
    translations: { en: "B", hi: "ब", bn: "ব" },
    category: "alphabet",
  },
  C: {
    id: "C",
    label: "C",
    description: "Curved hand like letter C",
    translations: { en: "C", hi: "च", bn: "চ" },
    category: "alphabet",
  },
  D: {
    id: "D",
    label: "D",
    description: "Index up, others curved",
    translations: { en: "D", hi: "द", bn: "দ" },
    category: "alphabet",
  },
  E: {
    id: "E",
    label: "E",
    description: "Fingers bent at second joint",
    translations: { en: "E", hi: "ए", bn: "এ" },
    category: "alphabet",
  },
  F: {
    id: "F",
    label: "F",
    description: "Thumb and index touching, others up",
    translations: { en: "F", hi: "फ", bn: "ফ" },
    category: "alphabet",
  },
  G: {
    id: "G",
    label: "G",
    description: "Index pointing sideways, thumb out",
    translations: { en: "G", hi: "ग", bn: "গ" },
    category: "alphabet",
  },
  H: {
    id: "H",
    label: "H",
    description: "Two fingers pointing sideways",
    translations: { en: "H", hi: "ह", bn: "হ" },
    category: "alphabet",
  },
  I: {
    id: "I",
    label: "I",
    description: "Pinky finger raised",
    translations: { en: "I", hi: "इ", bn: "ই" },
    category: "alphabet",
  },
  J: {
    id: "J",
    label: "J",
    description: "Pinky raised with J motion",
    translations: { en: "J", hi: "ज", bn: "জ" },
    category: "alphabet",
  },
  K: {
    id: "K",
    label: "K",
    description: "Index and middle up, thumb out",
    translations: { en: "K", hi: "क", bn: "ক" },
    category: "alphabet",
  },
  L: {
    id: "L",
    label: "L",
    description: "L-shape with index and thumb",
    translations: { en: "L", hi: "ल", bn: "ল" },
    category: "alphabet",
  },
  M: {
    id: "M",
    label: "M",
    description: "Three fingers over thumb",
    translations: { en: "M", hi: "म", bn: "ম" },
    category: "alphabet",
  },
  N: {
    id: "N",
    label: "N",
    description: "Two fingers over thumb",
    translations: { en: "N", hi: "न", bn: "ন" },
    category: "alphabet",
  },
  O: {
    id: "O",
    label: "O",
    description: "All fingers form a circle",
    translations: { en: "O", hi: "ओ", bn: "ও" },
    category: "alphabet",
  },
  P: {
    id: "P",
    label: "P",
    description: "Like K but pointing down",
    translations: { en: "P", hi: "प", bn: "প" },
    category: "alphabet",
  },
  Q: {
    id: "Q",
    label: "Q",
    description: "Index and thumb pointing down",
    translations: { en: "Q", hi: "क्व", bn: "ক্ব" },
    category: "alphabet",
  },
  R: {
    id: "R",
    label: "R",
    description: "Index and middle crossed",
    translations: { en: "R", hi: "र", bn: "র" },
    category: "alphabet",
  },
  S: {
    id: "S",
    label: "S",
    description: "Closed fist, thumb over fingers",
    translations: { en: "S", hi: "स", bn: "স" },
    category: "alphabet",
  },
  T: {
    id: "T",
    label: "T",
    description: "Thumb between index and middle",
    translations: { en: "T", hi: "त", bn: "ত" },
    category: "alphabet",
  },
  U: {
    id: "U",
    label: "U",
    description: "Index and middle up together",
    translations: { en: "U", hi: "उ", bn: "উ" },
    category: "alphabet",
  },
  V: {
    id: "V",
    label: "V",
    description: "Index and middle spread in V",
    translations: { en: "V", hi: "व", bn: "ভ" },
    category: "alphabet",
  },
  W: {
    id: "W",
    label: "W",
    description: "Three fingers up, spread",
    translations: { en: "W", hi: "व्", bn: "ওয়" },
    category: "alphabet",
  },
  X: {
    id: "X",
    label: "X",
    description: "Index finger hooked",
    translations: { en: "X", hi: "क्स", bn: "ক্স" },
    category: "alphabet",
  },
  Y: {
    id: "Y",
    label: "Y",
    description: "Pinky and thumb extended",
    translations: { en: "Y", hi: "य", bn: "য" },
    category: "alphabet",
  },
  Z: {
    id: "Z",
    label: "Z",
    description: "Index finger draws Z",
    translations: { en: "Z", hi: "ज़", bn: "জ" },
    category: "alphabet",
  },

  // ─── Common phrases ──────────────────────────────────────────────────────────
  HELLO: {
    id: "HELLO",
    label: "Hello",
    description: "Open palm wave",
    translations: { en: "Hello", hi: "नमस्ते", bn: "হ্যালো" },
    category: "greeting",
  },
  THANK_YOU: {
    id: "THANK_YOU",
    label: "Thank You",
    description: "Flat hand from chin forward",
    translations: { en: "Thank you", hi: "धन्यवाद", bn: "ধন্যবাদ" },
    category: "greeting",
  },
  YES: {
    id: "YES",
    label: "Yes",
    description: "Fist nodding up and down",
    translations: { en: "Yes", hi: "हाँ", bn: "হ্যাঁ" },
    category: "common",
  },
  NO: {
    id: "NO",
    label: "No",
    description: "Index and middle tap thumb",
    translations: { en: "No", hi: "नहीं", bn: "না" },
    category: "common",
  },
  PLEASE: {
    id: "PLEASE",
    label: "Please",
    description: "Circular motion on chest",
    translations: { en: "Please", hi: "कृपया", bn: "অনুগ্রহ করে" },
    category: "common",
  },
  SORRY: {
    id: "SORRY",
    label: "Sorry",
    description: "Fist circular on chest",
    translations: { en: "Sorry", hi: "माफ करें", bn: "দুঃখিত" },
    category: "common",
  },
  HELP: {
    id: "HELP",
    label: "Help",
    description: "Fist lifted by flat hand",
    translations: { en: "Help", hi: "मदद", bn: "সাহায্য" },
    category: "common",
  },
  WATER: {
    id: "WATER",
    label: "Water",
    description: "W hand taps chin",
    translations: { en: "Water", hi: "पानी", bn: "জল" },
    category: "common",
  },
  FOOD: {
    id: "FOOD",
    label: "Food",
    description: "Flat fingers tap mouth",
    translations: { en: "Food", hi: "खाना", bn: "খাবার" },
    category: "common",
  },
  GOOD: {
    id: "GOOD",
    label: "Good",
    description: "Flat hand from chin outward",
    translations: { en: "Good", hi: "अच्छा", bn: "ভালো" },
    category: "emotion",
  },
  BAD: {
    id: "BAD",
    label: "Bad",
    description: "Fingers fling down",
    translations: { en: "Bad", hi: "बुरा", bn: "খারাপ" },
    category: "emotion",
  },
  I_LOVE_YOU: {
    id: "I_LOVE_YOU",
    label: "I Love You",
    description: "Pinky, index, thumb extended",
    translations: { en: "I love you", hi: "मैं तुमसे प्यार करता हूँ", bn: "আমি তোমাকে ভালোবাসি" },
    category: "emotion",
  },
};

/**
 * Returns the translation of a sign for the given language.
 */
export function getSignTranslation(
  signId: string,
  language: SupportedLanguage
): string {
  const sign = ISL_SIGNS[signId];
  if (!sign) return signId;
  return sign.translations[language] ?? sign.translations.en;
}

/**
 * Returns all sign IDs grouped by category.
 */
export function getSignsByCategory(): Record<string, ISLSign[]> {
  const groups: Record<string, ISLSign[]> = {};
  Object.values(ISL_SIGNS).forEach((sign) => {
    if (!groups[sign.category]) groups[sign.category] = [];
    groups[sign.category].push(sign);
  });
  return groups;
}
