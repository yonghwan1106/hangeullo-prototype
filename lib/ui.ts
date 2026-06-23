// 클라이언트 공유 메타 (L1·레벨 옵션)
import { L1_PROFILES } from "./data/l1Errors";

export const L1_OPTIONS = L1_PROFILES.map((p) => ({
  code: p.l1Code,
  name: p.l1Name,
  flag: p.flag,
  native: p.nativeLabel,
}));

export const LEVELS = ["초급1", "초급2", "중급1", "중급2", "고급"] as const;
export type Level = (typeof LEVELS)[number];

export function l1Flag(code: string): string {
  return L1_OPTIONS.find((o) => o.code === code)?.flag ?? "🌐";
}
export function l1Name(code: string): string {
  return L1_OPTIONS.find((o) => o.code === code)?.name ?? code;
}
