
import React, { useState, useEffect } from 'react';
import { UserData, TeachingExperienceEntry, WorkExperienceEntry } from '../types';
import { MAX_TEACHING_EXPERIENCE_YEARS, MAX_WORK_EXPERIENCE_YEARS } from '../constants';

interface UserFormProps {
  initialData?: Partial<UserData>;
  onSubmit: (data: UserData) => void;
  experienceYearPrompts: [string, string, string, string];
}

const UserForm: React.FC<UserFormProps> = ({ initialData, onSubmit, experienceYearPrompts }) => {
  const [name, setName] = useState(initialData?.name || '');
  const [currentGradeClass, setCurrentGradeClass] = useState(initialData?.currentGradeClass || '');
  
  const [teachingExperience, setTeachingExperience] = useState<TeachingExperienceEntry[]>([]);
  const [workExperience, setWorkExperience] = useState<WorkExperienceEntry[]>([]);
  const [error, setError] = useState<string>('');
  
  const [bonusPoints, setBonusPoints] = useState({
    total: 0,
    breakdown: {
      grade1Or6: { years: 0, points: 0 },
      inclusion: { years: 0, points: 0 },
      coTeacher: { years: 0, points: 0 },
      specialist: { years: 0, points: 0 },
      head: { years: 0, points: 0 },
    }
  });

  useEffect(() => {
    setName(initialData?.name || '');
    setCurrentGradeClass(initialData?.currentGradeClass || '');

    const mapInitialExperience = (
      initialExpArray: TeachingExperienceEntry[] | WorkExperienceEntry[] | undefined,
      prompts: [string, string, string, string],
      maxLength: number
    ): TeachingExperienceEntry[] | WorkExperienceEntry[] => {
      return Array.from({ length: maxLength }).map((_, i) => ({
        yearInfo: prompts[i] || `경력 ${i + 1}`,
        role: initialExpArray?.[i]?.role || '',
      }));
    };

    const initialTeachingExp = mapInitialExperience(initialData?.teachingExperience, experienceYearPrompts, MAX_TEACHING_EXPERIENCE_YEARS) as TeachingExperienceEntry[];
    const initialWorkExp = mapInitialExperience(initialData?.workExperience, experienceYearPrompts, MAX_WORK_EXPERIENCE_YEARS) as WorkExperienceEntry[];
    
    setTeachingExperience(initialTeachingExp);
    setWorkExperience(initialWorkExp);
    
  }, [initialData, experienceYearPrompts]);

  useEffect(() => {
    const calculatePoints = () => {
        let grade1Or6Years = 0;
        let inclusionYears = 0;
        let specialistYears = 0;
        let headYears = 0;
        let coTeacherYears = 0;

        const allExperienceRoles = [
            ...teachingExperience.map(exp => exp.role),
            ...workExperience.map(exp => exp.role)
        ];

        allExperienceRoles.forEach(role => {
            if (!role) return;
            const lowerRole = role.toLowerCase();
            if (lowerRole.includes('1학년') || lowerRole.includes('6학년')) {
                grade1Or6Years++;
            }
            if (lowerRole.includes('통합학급')) {
                inclusionYears++;
            }
            if (lowerRole.includes('코티처')) {
                coTeacherYears++;
            }
            if (lowerRole.includes('전담')) {
                specialistYears++;
            }
            if (lowerRole.includes('부장')) {
                headYears++;
            }
        });

        const grade1Or6Points = Math.min(grade1Or6Years, 2) * 0.5;
        const inclusionPoints = Math.min(inclusionYears, 2) * 0.5;
        const coTeacherPoints = Math.min(coTeacherYears, 2) * 0.5;
        const specialistPoints = Math.min(specialistYears, 2) * 1;
        const headPoints = Math.min(headYears, 2) * 1;

        const total = grade1Or6Points + inclusionPoints + coTeacherPoints + specialistPoints + headPoints;

        setBonusPoints({
            total,
            breakdown: {
                grade1Or6: { years: grade1Or6Years, points: grade1Or6Points },
                inclusion: { years: inclusionYears, points: inclusionPoints },
                coTeacher: { years: coTeacherYears, points: coTeacherPoints },
                specialist: { years: specialistYears, points: specialistPoints },
                head: { years: headYears, points: headPoints },
            }
        });
    };

    calculatePoints();
  }, [teachingExperience, workExperience]);

  const handleExperienceRoleChange = (
    setter: React.Dispatch<React.SetStateAction<TeachingExperienceEntry[] | WorkExperienceEntry[]>>,
    index: number,
    value: string
  ) => {
    setter(prev => {
      const newExperience = [...prev];
      if (newExperience[index]) {
        newExperience[index] = { ...newExperience[index], role: value };
      }
      return newExperience as any; 
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !currentGradeClass.trim()) {
      setError('이름과 현재 학년반은 필수 입력 항목입니다.');
      return;
    }
    setError('');
    const id = initialData?.id || name + Date.now(); 
    onSubmit({ id, name, currentGradeClass, teachingExperience, workExperience });
  };

  const inputClass = "mt-1 block w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1";
  const sectionTitleClass = "text-2xl font-bold text-gray-800 mb-6 pb-4 border-b border-gray-200";
  const subSectionTitleClass = "text-lg font-semibold text-gray-700 mb-4";

  const renderExperienceEntryInputs = (
    experienceArray: TeachingExperienceEntry[] | WorkExperienceEntry[],
    setter: React.Dispatch<React.SetStateAction<any[]>>,
    maxLength: number,
    typeLabel: string,
    placeholderText: string
  ) => (
    Array.from({ length: maxLength }).map((_, index) => (
      <div key={`${typeLabel}-exp-group-${index}`} className="p-4 border border-gray-200 rounded-lg bg-gray-50/50">
        <label htmlFor={`${typeLabel}-role-${index}`} className={`${labelClass} font-semibold`}>
          {experienceArray[index]?.yearInfo || `경력 ${index + 1}`}
        </label>
        <input
          type="text"
          id={`${typeLabel}-role-${index}`}
          value={experienceArray[index]?.role || ''}
          placeholder={placeholderText}
          onChange={(e) => handleExperienceRoleChange(setter, index, e.target.value)}
          className={`${inputClass} text-sm mt-1`}
          aria-label={`${experienceArray[index]?.yearInfo || `경력 ${index + 1}`} 담당 ${typeLabel}`}
        />
      </div>
    ))
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-10 p-2 sm:p-4">
      <h2 className={sectionTitleClass}>사용자 정보 입력</h2>
      
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 text-red-800 p-4 rounded-r-lg shadow" role="alert">
          <strong className="font-bold">오류: </strong>
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
        <div>
          <label htmlFor="name" className={labelClass}>이름</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            required
            aria-required="true"
          />
        </div>
        <div>
          <label htmlFor="currentGradeClass" className={labelClass}>현재 학년반</label>
          <input
            type="text"
            id="currentGradeClass"
            value={currentGradeClass}
            placeholder="예: 3학년 1반, 특수학급"
            onChange={(e) => setCurrentGradeClass(e.target.value)}
            className={inputClass}
            required
            aria-required="true"
          />
        </div>
      </div>

      <div>
        <h3 className={subSectionTitleClass}>최근 담임(전담) 경력</h3>
        <p className="text-sm text-gray-500 mb-4">관리자가 설정한 경력 항목에 따라 내용을 입력해주세요.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderExperienceEntryInputs(teachingExperience, setTeachingExperience as React.Dispatch<React.SetStateAction<any[]>>, MAX_TEACHING_EXPERIENCE_YEARS, "담임/전담", "예: 3학년 담임, 과학전담")}
        </div>
      </div>

      <div>
        <h3 className={subSectionTitleClass}>최근 업무 경력</h3>
        <p className="text-sm text-gray-500 mb-4">관리자가 설정한 경력 항목에 따라 내용을 입력해주세요.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderExperienceEntryInputs(workExperience, setWorkExperience as React.Dispatch<React.SetStateAction<any[]>>, MAX_WORK_EXPERIENCE_YEARS, "업무", "예: 출결, 연구부장")}
        </div>
      </div>
      
      <div>
        <h3 className={subSectionTitleClass}>예상 가산점 (최근 4년 기준)</h3>
        <div className="p-5 border border-indigo-200 bg-indigo-50 rounded-xl space-y-4 shadow-sm">
            <div className="flex justify-between items-center">
                <span className="text-xl font-bold text-indigo-800">총 예상 가산점</span>
                <span className="text-3xl font-bold text-indigo-600">{bonusPoints.total.toFixed(1)}점</span>
            </div>
            <div className="text-sm text-gray-700 border-t border-indigo-200 pt-4">
                <p className="font-semibold mb-2">가산점 상세 내역 (항목별 최대 2년):</p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                    <li>1/6학년 담임: <span className="font-bold">{bonusPoints.breakdown.grade1Or6.points.toFixed(1)}점</span> ({Math.min(bonusPoints.breakdown.grade1Or6.years, 2)}년)</li>
                    <li>통합학급 담임: <span className="font-bold">{bonusPoints.breakdown.inclusion.points.toFixed(1)}점</span> ({Math.min(bonusPoints.breakdown.inclusion.years, 2)}년)</li>
                    <li>코티처: <span className="font-bold">{bonusPoints.breakdown.coTeacher.points.toFixed(1)}점</span> ({Math.min(bonusPoints.breakdown.coTeacher.years, 2)}년)</li>
                    <li>전담교사: <span className="font-bold">{bonusPoints.breakdown.specialist.points.toFixed(1)}점</span> ({Math.min(bonusPoints.breakdown.specialist.years, 2)}년)</li>
                    <li>부장교사: <span className="font-bold">{bonusPoints.breakdown.head.points.toFixed(1)}점</span> ({Math.min(bonusPoints.breakdown.head.years, 2)}년)</li>
                </ul>
                <p className="mt-4 text-xs text-gray-500 italic">
                    * 경력 내용에 '1학년', '6학년', '통합학급', '코티처', '전담', '부장' 키워드가 포함되어야 자동 계산됩니다.
                </p>
            </div>
        </div>
      </div>

      <div className="pt-8 mt-6 flex justify-end">
        <button
          type="submit"
          className="w-full sm:w-auto px-10 py-3 bg-indigo-600 text-white font-bold text-base rounded-lg shadow-md hover:bg-indigo-700 hover:shadow-lg focus:bg-indigo-700 focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:bg-indigo-800 active:shadow-lg transition-all duration-200 ease-in-out"
        >
          다음 (희망 사항 입력)
        </button>
      </div>
    </form>
  );
};

export default UserForm;
