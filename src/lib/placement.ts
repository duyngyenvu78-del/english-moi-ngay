import { PLACEMENT, type PlacementSkill } from "@/data/placement";
import { SKILL_NAMES } from "./learner-profile";
import { LEVELS, type Level } from "@/types";

export const PLACEMENT_SKILLS: Record<PlacementSkill, string> = SKILL_NAMES;

/** Correct answers out of 10 needed for each level above A1. */
const THRESHOLDS = [3, 5, 7, 9, 10];

export const levelFor = (correct: number): Level => LEVELS[THRESHOLDS.filter((t) => correct >= t).length];

export function scorePlacement(right: (boolean | null)[]) {
  const correct = right.filter((answer) => answer === true).length;
  const skills = (Object.keys(PLACEMENT_SKILLS) as PlacementSkill[]).map((skill) => {
    const mine = PLACEMENT.flatMap((q, i) => (q.skill === skill ? [right[i]] : []));
    return { skill, got: mine.filter((answer) => answer === true).length, max: mine.length, unknown: mine.filter((answer) => answer === null).length };
  });
  const ratio = (s: (typeof skills)[number]) => s.got / s.max;
  const strong = skills.filter((s) => ratio(s) >= 0.65).map((s) => PLACEMENT_SKILLS[s.skill]);
  const weak = skills.filter((s) => ratio(s) < 0.65).sort((a, b) => ratio(a) - ratio(b)).map((s) => PLACEMENT_SKILLS[s.skill]);
  return {
    correct,
    total: right.length,
    level: levelFor(correct),
    skills,
    summary: [
      strong.length ? `Điểm mạnh: ${strong.join(", ")}.` : "Bạn đang ở bước khởi đầu, chưa sao cả.",
      weak.length ? `Cần luyện thêm: ${weak.join(", ")}.` : "Cả ba phần đều ổn, hãy thử nội dung khó hơn.",
    ].join(" "),
  };
}
