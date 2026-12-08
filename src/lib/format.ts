import type { MalayalamText } from "@/config/wedding.schema";

const IS_DEV = process.env.NODE_ENV !== "production";

export interface ResolvedMalayalam {
  shouldRender: boolean;
  text: string;
  isUnverifiedDev: boolean;
}

export function resolveMalayalam(ml?: MalayalamText): ResolvedMalayalam {
  if (!ml) {
    return { shouldRender: false, text: "", isUnverifiedDev: false };
  }
  if (ml.verified) {
    return { shouldRender: true, text: ml.text, isUnverifiedDev: false };
  }
  if (IS_DEV) {
    return { shouldRender: true, text: ml.text, isUnverifiedDev: true };
  }
  return { shouldRender: false, text: "", isUnverifiedDev: false };
}
