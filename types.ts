export interface TeachingExperienceEntry {
  yearInfo: string; // e.g., "2023년", "2020년~2022년"
  role: string; // e.g., "3학년 담임, 수학 교과"
}

export interface WorkExperienceEntry {
  yearInfo: string; // e.g., "2023년", "정보부장 (2년)"
  role: string; // e.g., "정보부장"
}

export interface UserData {
  id: string; // Unique identifier, can be user's name if unique
  currentGradeClass: string;
  name: string;
  teachingExperience: TeachingExperienceEntry[];
  workExperience: WorkExperienceEntry[]; // 업무 경력 (최근 4년)
}

export interface PreferenceData {
  gradePreferences: [string, string, string]; // 1~3순위 학년 희망
  workPreferences: [string, string, string]; // 1~3순위 업무 희망
  wantsSubjectSpecific: boolean; // 교과전담 희망 여부
  wantsDepartmentHead: boolean; // 부장 희망 여부
  personalNotes: string; // 개인 특이사항
}

export interface Submission {
  userData: UserData;
  preferenceData: PreferenceData;
  submissionTime: Date;
}

export interface ChartDataItem {
  name:string;
  value: number;
}

export interface GradeClassCount {
  grade: string;
  count: number;
}

export interface AlertThresholds {
  gradeHighCompetitionCount: number; 
  gradeLowInterestCount: number;     
  workHighCompetitionCount: number;  
  workLowInterestCount: number;      
}

export interface AdminSettings {
  definedWorkAssignments: string[];    
  uploadedPdfName: string | null;    
  uploadedPdfDataUrl: string | null; 
  gradeClassCounts: GradeClassCount[];
  alertThresholds: AlertThresholds;
  experienceYearPrompts: [string, string, string, string]; // Added for customizable experience year labels
  adminPassword?: string;
}

export type AppView = 'USER_FORM' | 'PREFERENCES_FORM' | 'DASHBOARD' | 'ADMIN_VIEW';