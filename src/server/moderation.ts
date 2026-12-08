const URL_PATTERN = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|org|net|in|io|co|uk|dev|app|xyz)\b)/i;
const EMAIL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
const PHONE_PATTERN = /(?:\+?\d[\s().-]*){7,}/;

const PROFANITY_LIST = [
  "fuck",
  "shit",
  "bitch",
  "asshole",
  "bastard",
  "cunt",
  "dick",
  "slut",
  "whore",
  "spamlink",
];

export interface ModerationResult {
  allowed: boolean;
  reason?: string;
}

export function moderateBlessingText(text: string): ModerationResult {
  if (URL_PATTERN.test(text)) {
    return { allowed: false, reason: "Links and URLs are not permitted in blessings." };
  }
  if (EMAIL_PATTERN.test(text)) {
    return { allowed: false, reason: "Email addresses are not permitted in blessings." };
  }
  if (PHONE_PATTERN.test(text)) {
    return { allowed: false, reason: "Phone numbers are not permitted in blessings." };
  }
  const lower = text.toLowerCase();
  for (const word of PROFANITY_LIST) {
    const regex = new RegExp(`\\b${word}\\b`, "i");
    if (regex.test(lower)) {
      return { allowed: false, reason: "Please keep blessings warm and respectful." };
    }
  }
  return { allowed: true };
}
