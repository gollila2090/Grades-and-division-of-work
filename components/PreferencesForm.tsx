
import React, { useState, useEffect } from 'react';
import { PreferenceData, AdminSettings, Submission } from '../types';
import { GRADE_LEVEL_OPTIONS, PREFERENCE_RANKS, YES_NO_OPTIONS } from '../constants';

interface PreferencesFormProps {
  userName: string;
  initialData?: Partial<PreferenceData>;
  onSubmit: (data: PreferenceData) => void;
  availableWorkAssignments: string[]; 
  adminSettings: AdminSettings; 
  allSubmissions: Submission[]; // Added to check for high competition
}

const PdfIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m.75 12 3 3m0 0 3-3m-3 3v-6m-1.5-9H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>;


const PreferencesForm: React.FC<PreferencesFormProps> = ({ userName, initialData, onSubmit, availableWorkAssignments, adminSettings, allSubmissions }) => {

  const workOptionsForForm = availableWorkAssignments;

  const getDynamicDefaultPreferences = (): PreferenceData => {
    const defaultGradePrefs: [string, string, string] = [
        initialData?.gradePreferences?.[0] || GRADE_LEVEL_OPTIONS[0],
        initialData?.gradePreferences?.[1] || GRADE_LEVEL_OPTIONS[1] || GRADE_LEVEL_OPTIONS[0],
        initialData?.gradePreferences?.[2] || GRADE_LEVEL_OPTIONS[2] || GRADE_LEVEL_OPTIONS[0]
    ];
    
    const validInitialWorkPrefs = initialData?.workPreferences?.map(pref => 
        workOptionsForForm.includes(pref) ? pref : "희망 없음"
    ) as [string, string, string] | undefined;

    const defaultWorkPrefs: [string, string, string] = [
        validInitialWorkPrefs?.[0] || workOptionsForForm.find(opt => opt !== "희망 없음") || workOptionsForForm[0] || "희망 없음",
        validInitialWorkPrefs?.[1] || workOptionsForForm.filter(opt => opt !== (validInitialWorkPrefs?.[0] || "" )).find(opt => opt !== "희망 없음") || "희망 없음",
        validInitialWorkPrefs?.[2] || workOptionsForForm.filter(opt => opt !== (validInitialWorkPrefs?.[0] || "") && opt !== (validInitialWorkPrefs?.[1] || "")).find(opt => opt !== "희망 없음") || "희망 없음",
    ];
    
     if (defaultWorkPrefs[1] === defaultWorkPrefs[0] && defaultWorkPrefs[0] !== "희망 없음") {
        defaultWorkPrefs[1] = workOptionsForForm.find(opt => opt !== defaultWorkPrefs[0]) || "희망 없음";
    }
    if (defaultWorkPrefs[2] === defaultWorkPrefs[0] && defaultWorkPrefs[0] !== "희망 없음") {
        defaultWorkPrefs[2] = workOptionsForForm.find(opt => opt !== defaultWorkPrefs[0] && opt !== defaultWorkPrefs[1]) || "희망 없음";
    }
    if (defaultWorkPrefs[2] === defaultWorkPrefs[1] && defaultWorkPrefs[1] !== "희망 없음") {
       defaultWorkPrefs[2] = workOptionsForForm.find(opt => opt !== defaultWorkPrefs[0] && opt !== defaultWorkPrefs[1]) || "희망 없음";
    }

    return {
        gradePreferences: initialData?.gradePreferences || defaultGradePrefs,
        workPreferences: initialData?.workPreferences ? validInitialWorkPrefs || defaultWorkPrefs : defaultWorkPrefs,
        wantsSubjectSpecific: initialData?.wantsSubjectSpecific !== undefined ? initialData.wantsSubjectSpecific : false,
        wantsDepartmentHead: initialData?.wantsDepartmentHead !== undefined ? initialData.wantsDepartmentHead : false,
        personalNotes: initialData?.personalNotes || "",
    };
  };
  
  const [preferences, setPreferences] = useState<PreferenceData>(getDynamicDefaultPreferences());
  const [error, setError] = useState<string>('');

  useEffect(() => {
    setPreferences(getDynamicDefaultPreferences());
  }, [initialData, availableWorkAssignments]);

  const handlePreferenceChange = <K extends keyof PreferenceData>(
    field: K,
    value: PreferenceData[K]
  ) => {
    setPreferences(prev => ({ ...prev, [field]: value }));
  };

  const handleRankedPreferenceChange = (
    field: 'gradePreferences' | 'workPreferences',
    index: number,
    value: string
  ) => {
    setPreferences(prev => {
      const newPrefs = [...prev[field]] as [string, string, string];
      newPrefs[index] = value;
      return { ...prev, [field]: newPrefs };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const { gradePreferences, workPreferences, wantsSubjectSpecific, wantsDepartmentHead } = preferences;
    
    // User alert for high competition in GRADES
    const firstGradeChoice = gradePreferences[0];
    if (firstGradeChoice && adminSettings.alertThresholds && adminSettings.gradeClassCounts.find(gc => gc.grade === firstGradeChoice && gc.count > 0)) {
        const { gradeHighCompetitionCount } = adminSettings.alertThresholds;
        let gradeCompetitionCount = 0;
        allSubmissions.forEach(sub => {
            if (sub.userData.name !== userName && sub.preferenceData.gradePreferences[0] === firstGradeChoice) {
                gradeCompetitionCount++;
            }
        });

        if (gradeCompetitionCount >= gradeHighCompetitionCount) {
             if (!window.confirm(`현재 '${firstGradeChoice}' 학년에 이미 ${gradeCompetitionCount}명의 다른 희망자가 있어 경쟁률이 높습니다. 다른 학년을 고려해보시겠습니까? 이대로 제출하시려면 '확인'을, 변경하시려면 '취소'를 누르세요.`)) {
                return; // User cancelled submission
            }
        }
    }

    // User alert for high competition in WORK
    const firstWorkChoice = workPreferences[0];
    if (firstWorkChoice && firstWorkChoice !== "희망 없음" && adminSettings.alertThresholds) {
        const { workHighCompetitionCount } = adminSettings.alertThresholds;
        let workCompetitionCount = 0;
        allSubmissions.forEach(sub => {
            if (sub.userData.name !== userName && sub.preferenceData.workPreferences[0] === firstWorkChoice) {
                workCompetitionCount++;
            }
        });

        if (workCompetitionCount >= workHighCompetitionCount) {
             if (!window.confirm(`현재 '${firstWorkChoice}' 업무에 ${workCompetitionCount}명의 다른 희망자가 있어 경쟁률이 높습니다. 다른 부서를 고려해보시겠습니까? 이대로 제출하시려면 '확인'을, 변경하시려면 '취소'를 누르세요.`)) {
                return; // User cancelled submission
            }
        }
    }

    // Confirmation for submitting with no specific work-related preferences
    const noWorkPreference = workPreferences.every(p => p === "희망 없음" || p === "");
    const noSubjectSpecific = !wantsSubjectSpecific;
    const noDepartmentHead = !wantsDepartmentHead;

    if (noWorkPreference && noSubjectSpecific && noDepartmentHead) {
        if (!confirm("모든 업무 관련 희망 사항(업무, 전담, 부장)이 '희망 없음' 또는 '아니오'로 선택되었습니다. 이대로 제출하시겠습니까? (학년 희망은 별도)")) {
            return;
        }
    }
    
    setError('');
    onSubmit(preferences);
  };
  
  const inputClass = "mt-1 block w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1";
  const sectionTitleClass = "text-2xl font-bold text-gray-800 mb-6 pb-4 border-b border-gray-200";
  const subSectionTitleClass = "text-lg font-semibold text-gray-700 mb-4";

  const renderSelectGroup = (
    label: string, 
    currentPreferences: [string, string, string], 
    field: 'gradePreferences' | 'workPreferences',
    options: string[] 
  ) => (
    <div>
      <h3 className={subSectionTitleClass}>{label}</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-4">
        {PREFERENCE_RANKS.map((rank, index) => (
          <div key={`${field}-${index}`}>
            <label htmlFor={`${field}-${index}`} className={`${labelClass} text-gray-600 font-semibold`}>{rank}</label>
            <select
              id={`${field}-${index}`}
              value={currentPreferences[index]}
              onChange={(e) => handleRankedPreferenceChange(field, index, e.target.value)}
              className={inputClass}
            >
              {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              {field === 'workPreferences' && !options.includes("희망 없음") && <option value="희망 없음">희망 없음</option>}
            </select>
          </div>
        ))}
      </div>
    </div>
  );

  const renderBooleanGroup = (
    label: string,
    currentValue: boolean,
    field: 'wantsSubjectSpecific' | 'wantsDepartmentHead'
  ) => (
    <div>
      <h3 className={`${subSectionTitleClass} mb-3`}>{label}</h3>
      <div className="flex space-x-4 items-center mt-2">
        {(Object.keys(YES_NO_OPTIONS) as Array<keyof typeof YES_NO_OPTIONS>).map(key => (
             <label key={key} className="flex items-center space-x-2 cursor-pointer p-3 rounded-lg hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-colors">
                <input
                    type="radio"
                    name={field} 
                    checked={ (key === 'YES' && currentValue) || (key === 'NO' && !currentValue) }
                    onChange={() => handlePreferenceChange(field, key === 'YES')}
                    className="h-4 w-4 text-indigo-600 border-gray-400 focus:ring-indigo-500 transition duration-150"
                />
                <span className="text-sm font-medium text-gray-700">{YES_NO_OPTIONS[key]}</span>
            </label>
        ))}
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-10 p-2 sm:p-4">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <h2 className={sectionTitleClass}>
          <span className="font-extrabold text-indigo-600">{userName}</span> 선생님,<br/>새학년 희망 사항 입력
        </h2>
        {adminSettings.uploadedPdfDataUrl && adminSettings.uploadedPdfName && (
            <button
                type="button"
                onClick={async () => {
                  if (adminSettings.uploadedPdfDataUrl) {
                    try {
                      const response = await fetch(adminSettings.uploadedPdfDataUrl);
                      const blob = await response.blob();
                      const objectUrl = URL.createObjectURL(blob);
                      const newWindow = window.open(objectUrl, '_blank');
                      if (!newWindow) {
                        URL.revokeObjectURL(objectUrl);
                        alert("팝업이 차단되었습니다. 브라우저의 팝업 차단 설정을 확인해주세요.");
                      }
                    } catch (e) {
                      console.error("PDF 열기 오류:", e);
                      alert("PDF를 여는 중 오류가 발생했습니다. 관리자에게 문의하세요.");
                    }
                  } else {
                    alert("업무분장표 PDF 데이터가 존재하지 않습니다. 관리자에게 문의하세요.");
                  }
                }}
                className="w-full sm:w-auto flex-shrink-0 flex items-center justify-center px-5 py-2.5 bg-white border border-gray-300 text-gray-700 text-sm font-bold rounded-lg shadow-sm hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-150"
                title={`업무분장표 PDF 열기: ${adminSettings.uploadedPdfName}`}
            >
                <PdfIcon />
                업무분장표 확인
            </button>
        )}
      </div>
      
      {error && (
         <div className="bg-red-50 border-l-4 border-red-400 text-red-800 p-4 rounded-r-lg shadow" role="alert">
          <strong className="font-bold">오류: </strong>
          <span>{error}</span>
        </div>
      )}
      
      {!adminSettings.uploadedPdfDataUrl && (
        <div className="p-4 mb-4 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 rounded-r-lg text-sm" role="status">
            <p className="font-bold">참고</p>
            <p>관리자가 아직 업무분장 안내 PDF 파일을 첨부하지 않았습니다.
            { (adminSettings.definedWorkAssignments && adminSettings.definedWorkAssignments.length > 0) 
                ? " 관리자가 설정한 업무 목록에서 선택해주세요."
                : " 일반적인 업무 목록에서 선택해주세요."
            }
            </p>
        </div>
      )}

      {renderSelectGroup("학년 희망", preferences.gradePreferences, 'gradePreferences', GRADE_LEVEL_OPTIONS.filter(g => adminSettings.gradeClassCounts.find(gc => gc.grade === g && gc.count > 0) || initialData?.gradePreferences?.includes(g) ))}
      {renderSelectGroup("업무 희망", preferences.workPreferences, 'workPreferences', workOptionsForForm)}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8 pt-4">
        {renderBooleanGroup("교과 전담 희망", preferences.wantsSubjectSpecific, 'wantsSubjectSpecific')}
        {renderBooleanGroup("부장 희망", preferences.wantsDepartmentHead, 'wantsDepartmentHead')}
      </div>

      <div>
        <label htmlFor="personalNotes" className={`${subSectionTitleClass} mb-2`}>업무 분장 시 고려 사항</label>
        <textarea
          id="personalNotes"
          value={preferences.personalNotes}
          onChange={(e) => handlePreferenceChange('personalNotes', e.target.value)}
          rows={5}
          placeholder="개인적인 특이사항이나 업무 분장 시 특별히 고려되었으면 하는 내용을 입력해주세요. (예: 저학년 선호, 특정 업무 기피 사유 등)"
          className={`${inputClass} min-h-[120px]`}
        />
      </div>

      <div className="pt-8 flex justify-end">
        <button
          type="submit"
          className="w-full sm:w-auto px-10 py-3 bg-indigo-600 text-white font-bold text-base rounded-lg shadow-md hover:bg-indigo-700 hover:shadow-lg focus:bg-indigo-700 focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:bg-indigo-800 active:shadow-lg transition-all duration-200 ease-in-out"
        >
          제출 및 경쟁률 확인
        </button>
      </div>
    </form>
  );
};

export default PreferencesForm;