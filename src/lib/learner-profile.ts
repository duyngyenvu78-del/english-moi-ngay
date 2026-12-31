import type { LearnerLevel, LearnerProfile, LearnerSkill, SkillSnapshot } from "@/types";
import { dayKey } from "./date";

const SKILLS: LearnerSkill[] = ["vocab", "grammar", "listening", "speaking", "reflex"];
const emptySkill = (): SkillSnapshot => ({ score: 0, attempts: 0, correct: 0, consecutiveErrors: 0 });

export function createLearnerProfile(
  results: { skill: LearnerSkill; topic: string; correct: boolean | null }[],
): LearnerProfile {
  const skills = Object.fromEntries(SKILLS.map((skill) => [skill, emptySkill()])) as Record<LearnerSkill, SkillSnapshot>;
  const gaps: string[] = [];
  for (const result of results) {
    const snapshot = skills[result.skill];
    snapshot.attempts++;
    if (result.correct) snapshot.correct++;
    else if (!gaps.includes(result.topic)) gaps.push(result.topic);
    snapshot.score = Math.round((snapshot.correct / snapshot.attempts) * 100);
    snapshot.consecutiveErrors = result.correct ? 0 : snapshot.consecutiveErrors + 1;
  }
  const total = results.length;
  const correct = results.filter((result) => result.correct).length;
  const percentage = total ? (correct / total) * 100 : 0;
  const level: LearnerLevel = percentage < 20 ? "A0" : percentage < 40 ? "A1" : percentage < 60 ? "A2" : percentage < 75 ? "B1" : percentage < 90 ? "B2" : "C1";
  const masteredTopics = SKILLS.flatMap((skill) => {
    const skillResults = results.filter((result) => result.skill === skill);
    return skillResults.length && skillResults.every((result) => result.correct) ? skillResults.map((result) => result.topic) : [];
  });
  return {
    level,
    skills,
    masteredTopics: [...new Set(masteredTopics)],
    gaps,
    recallSpeed: 0,
    diagnosedOn: dayKey(),
  };
}

export function weakestSkill(profile: LearnerProfile | null): LearnerSkill {
  if (!profile) return "vocab";
  return [...SKILLS].sort((a, b) => profile.skills[a].score - profile.skills[b].score)[0];
}

export function recordCorrectRecall(profile: LearnerProfile | null, skill: LearnerSkill, topic?: string): LearnerProfile | null {
  if (!profile) return profile;
  const previous = profile.skills[skill];
  const attempts = previous.attempts + 1;
  const correct = previous.correct + 1;
  return {
    ...profile,
    skills: {
      ...profile.skills,
      [skill]: { ...previous, attempts, correct, consecutiveErrors: 0, score: Math.round((correct / attempts) * 100) },
    },
    masteredTopics: topic && !profile.masteredTopics.includes(topic) ? [...profile.masteredTopics, topic] : profile.masteredTopics,
    recallSpeed: Math.round(profile.recallSpeed * 0.8 + 20),
  };
}

export function recordSkillPerformance(profile: LearnerProfile | null, skill: LearnerSkill, score: number, topic: string): LearnerProfile | null {
  if (!profile) return profile;
  const previous = profile.skills[skill];
  const bounded = Math.max(0, Math.min(100, score));
  const attempts = previous.attempts + 1;
  const correct = previous.correct + bounded / 100;
  const consecutiveErrors = bounded >= 80 ? 0 : previous.consecutiveErrors + 1;
  const masteredTopics = bounded >= 80 && !profile.masteredTopics.includes(topic) ? [...profile.masteredTopics, topic] : profile.masteredTopics;
  const gaps = bounded < 80 && !profile.gaps.includes(topic) ? [topic, ...profile.gaps].slice(0, 30) : profile.gaps;
  return {
    ...profile,
    skills: {
      ...profile.skills,
      [skill]: { ...previous, attempts, correct, consecutiveErrors, score: Math.round((correct / attempts) * 100) },
    },
    masteredTopics,
    gaps,
    recallSpeed: skill === "vocab" ? Math.round(profile.recallSpeed * 0.8 + bounded * 0.2) : profile.recallSpeed,
  };
}

export const SKILL_NAMES: Record<LearnerSkill, string> = {
  vocab: "Từ vựng",
  grammar: "Ngữ pháp",
  listening: "Nghe",
  speaking: "Phát âm/Nói",
  reflex: "Phản xạ câu",
};
