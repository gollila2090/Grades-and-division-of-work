
export const MAX_TEACHING_EXPERIENCE_YEARS = 4;
export const MAX_WORK_EXPERIENCE_YEARS = 4;

// TEACHING_YEAR_DESCRIPTIONS and WORK_YEAR_DESCRIPTIONS are removed as year input is now flexible.
// The number of fields is determined by MAX_..._YEARS constants.

export const GRADE_LEVEL_OPTIONS: string[] = [
  "1학년", "2학년", "3학년", "4학년", "5학년", "6학년", "도움반"
];

export const WORK_ASSIGNMENT_OPTIONS: string[] = [
  "교무기획부", "연구정보부", "학생생활부", "방과후교육부", "환경건강부", "학년부", "기타", "희망 없음"
];

export const PREFERENCE_RANKS: string[] = ["1순위", "2순위", "3순위"];

export const YES_NO_OPTIONS = {
  YES: "예",
  NO: "아니오",
};

export const CHART_COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#3b82f6', '#22c55e', '#f97316', '#e11d48'];

export const DEFAULT_ALERT_THRESHOLDS: import('./types').AlertThresholds = {
  gradeHighCompetitionCount: 5, // If 5+ users select a grade as 1st preference
  gradeLowInterestCount: 0,     // If a grade with >0 classes has 0 1st preference users
  workHighCompetitionCount: 3,  // If 3+ users select a work assignment as 1st preference
  workLowInterestCount: 0,      // If a defined work assignment has 0 1st preference users
};

export const DEFAULT_EXPERIENCE_YEAR_PROMPTS: [string, string, string, string] = [
  "최근 경력 1", "최근 경력 2", "최근 경력 3", "최근 경력 4"
];

export const DEFAULT_ADMIN_PASSWORD = "admin";