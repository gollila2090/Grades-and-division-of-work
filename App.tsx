import React, { useState, useCallback, useEffect } from 'react';
import { UserData, PreferenceData, Submission, AppView, ChartDataItem, AdminSettings, GradeClassCount, AlertThresholds } from './types';
import UserForm from './components/UserForm';
import PreferencesForm from './components/PreferencesForm';
import CompetitionCharts from './components/CompetitionCharts';
import AdminView from './components/AdminView';
import AdminPasswordModal from './components/AdminPasswordModal';
import { GRADE_LEVEL_OPTIONS, WORK_ASSIGNMENT_OPTIONS, YES_NO_OPTIONS, MAX_TEACHING_EXPERIENCE_YEARS, MAX_WORK_EXPERIENCE_YEARS, DEFAULT_ALERT_THRESHOLDS, DEFAULT_EXPERIENCE_YEAR_PROMPTS, DEFAULT_ADMIN_PASSWORD } from './constants';
import { db, Timestamp } from './firebaseConfig';
import { collection, doc, onSnapshot, setDoc } from 'firebase/firestore';


// Icons
const UserIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" /></svg>;
const ClipboardIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.172AA48.649 48.649 0 0 0 12 4.5c-2.291 0-4.545.209-6.75.636A2.25 2.25 0 0 0 3 6.108V18.75c0 1.242 1.008 2.25 2.25 2.25h3.75M14.25 12h3.75M14.25 15h3.75M14.25 18h3.75M14.25 21.75h3.75" /></svg>;
const ChartBarIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2"><path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" /></svg>;
const ShieldCheckIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-1"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" /></svg>;
const CogIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2"><path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 0 1 1.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.108 1.204.165.397.505.71.93.78l.895.149c.542.09.94.56.94 1.11v1.093c0 .55-.398 1.02-.94 1.11l-.895.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 0 1-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.78.93l-.149.895c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.895c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527a1.125 1.125 0 0 1-1.45-.12l-.773-.774a1.125 1.125 0 0 1-.12-1.45l.527-.737c.25-.35.273-.806.108-1.204-.165-.397-.506-.71-.93-.78l-.894-.149c-.542-.09-.94-.56-.94-1.11v-1.094c0 .55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143.854-.108-1.204l-.526-.738a1.125 1.125 0 0 1 .12-1.45l.773-.773a1.125 1.125 0 0 1 1.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.93L10.343 3.94Z" /></svg>

const App: React.FC = () => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  
  const initialTeachingExperience = Array.from({ length: MAX_TEACHING_EXPERIENCE_YEARS }, () => ({ yearInfo: '', role: '' }));
  const initialWorkExperience = Array.from({ length: MAX_WORK_EXPERIENCE_YEARS }, () => ({ yearInfo: '', role: '' }));

  const [currentUserData, setCurrentUserData] = useState<Partial<UserData>>({
    teachingExperience: initialTeachingExperience,
    workExperience: initialWorkExperience,
  });
  const [currentPreferenceData, setCurrentPreferenceData] = useState<Partial<PreferenceData>>({});
  const [currentUserName, setCurrentUserName] = useState<string | null>(null);
  
  const [activeView, setActiveView] = useState<AppView>('USER_FORM');
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [showAdminPasswordModal, setShowAdminPasswordModal] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string|null>(null);

  const [adminSettings, setAdminSettings] = useState<AdminSettings>({
    definedWorkAssignments: [],
    uploadedPdfName: null,
    uploadedPdfDataUrl: null,
    gradeClassCounts: GRADE_LEVEL_OPTIONS.map(g => ({ grade: g, count: 0 })),
    alertThresholds: DEFAULT_ALERT_THRESHOLDS,
    experienceYearPrompts: DEFAULT_EXPERIENCE_YEAR_PROMPTS,
    adminPassword: DEFAULT_ADMIN_PASSWORD,
  });

  // Load submissions from Firestore in real-time
  useEffect(() => {
    const submissionsCollectionRef = collection(db, 'submissions');
    const unsubscribe = onSnapshot(submissionsCollectionRef, (snapshot) => {
      const subs = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          submissionTime: (data.submissionTime as Timestamp).toDate(),
        } as Submission;
      });
      setSubmissions(subs.sort((a,b) => a.userData.name.localeCompare(b.userData.name)));
    }, (error) => {
        console.error("Failed to load submissions from Firestore:", error);
    });
    
    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  // Load admin settings from Firestore in real-time
  useEffect(() => {
    const settingsDocRef = doc(db, 'settings', 'main');
    const unsubscribe = onSnapshot(settingsDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const parsedSettings = docSnap.data() as Partial<AdminSettings>;
        const fullGradeClassCounts = GRADE_LEVEL_OPTIONS.map(gradeName => {
            const found = parsedSettings.gradeClassCounts?.find(gc => gc.grade === gradeName);
            return { grade: gradeName, count: found ? found.count : 0 };
        });
        setAdminSettings({
            definedWorkAssignments: parsedSettings.definedWorkAssignments || [],
            uploadedPdfName: parsedSettings.uploadedPdfName || null,
            uploadedPdfDataUrl: parsedSettings.uploadedPdfDataUrl || null,
            gradeClassCounts: fullGradeClassCounts,
            alertThresholds: { ...DEFAULT_ALERT_THRESHOLDS, ...(parsedSettings.alertThresholds || {}) },
            experienceYearPrompts: parsedSettings.experienceYearPrompts || DEFAULT_EXPERIENCE_YEAR_PROMPTS,
            adminPassword: parsedSettings.adminPassword || DEFAULT_ADMIN_PASSWORD,
        });
      } else {
         console.log("No settings document found, using defaults. Will create on save.");
         const defaultSettings: AdminSettings = {
          definedWorkAssignments: [],
          uploadedPdfName: null,
          uploadedPdfDataUrl: null,
          gradeClassCounts: GRADE_LEVEL_OPTIONS.map(g => ({ grade: g, count: 0 })),
          alertThresholds: DEFAULT_ALERT_THRESHOLDS,
          experienceYearPrompts: DEFAULT_EXPERIENCE_YEAR_PROMPTS,
          adminPassword: DEFAULT_ADMIN_PASSWORD,
        };
        setAdminSettings(defaultSettings);
        // Optionally create the default settings document in Firestore
        // setDoc(settingsDocRef, defaultSettings); 
      }
    }, (error) => {
      console.error("Failed to load admin settings from Firestore:", error);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const handleAdminSettingsChange = useCallback(async (newSettings: AdminSettings) => {
    try {
      const settingsDocRef = doc(db, 'settings', 'main');
      await setDoc(settingsDocRef, newSettings);
      // No need to call setAdminSettings here, the onSnapshot listener will handle it.
    } catch (error) {
      console.error("Failed to save admin settings to Firestore:", error);
      alert("관리자 설정 저장에 실패했습니다.");
    }
  }, []);

  const handleAdminLogin = useCallback((password: string) => {
    if (password === adminSettings.adminPassword) {
      setIsAdmin(true);
      setActiveView('ADMIN_VIEW');
      setShowAdminPasswordModal(false);
      setLoginError(null);
    } else {
      setLoginError('비밀번호가 올바르지 않습니다.');
    }
  }, [adminSettings.adminPassword]);
  
  const handleAdminLogout = useCallback(() => {
      setIsAdmin(false);
      if (activeView === 'ADMIN_VIEW') {
        setActiveView('USER_FORM');
      }
  }, [activeView]);

  const handleAdminButtonClick = useCallback(() => {
    if (isAdmin) {
      handleAdminLogout();
    } else {
      setLoginError(null);
      setShowAdminPasswordModal(true);
    }
  }, [isAdmin, handleAdminLogout]);


  const handleUserFormSubmit = useCallback((data: UserData) => {
    setCurrentUserData(data);
    setCurrentUserName(data.name); 
    
    const existingSubmission = submissions.find(s => s.userData.name === data.name);
    if (existingSubmission) {
      setCurrentPreferenceData(existingSubmission.preferenceData);
    } else {
      const defaultGradePrefs: [string, string, string] = [
        GRADE_LEVEL_OPTIONS[0], 
        GRADE_LEVEL_OPTIONS[1] || GRADE_LEVEL_OPTIONS[0], 
        GRADE_LEVEL_OPTIONS[2] || GRADE_LEVEL_OPTIONS[0]
      ];
      
      const currentWorkOptions = adminSettings.definedWorkAssignments && adminSettings.definedWorkAssignments.length > 0
        ? adminSettings.definedWorkAssignments
        : WORK_ASSIGNMENT_OPTIONS.filter(opt => opt !== "희망 없음");

      const defaultWorkPrefs: [string, string, string] = [
        currentWorkOptions[0] || "희망 없음",
        currentWorkOptions[1] || currentWorkOptions[0] || "희망 없음",
        currentWorkOptions[2] || currentWorkOptions[1] || currentWorkOptions[0] || "희망 없음"
      ];
      
      if (!currentWorkOptions.includes(defaultWorkPrefs[0])) defaultWorkPrefs[0] = "희망 없음";
      if (!currentWorkOptions.includes(defaultWorkPrefs[1])) defaultWorkPrefs[1] = "희망 없음";
      if (!currentWorkOptions.includes(defaultWorkPrefs[2])) defaultWorkPrefs[2] = "희망 없음";

      setCurrentPreferenceData({
        gradePreferences: defaultGradePrefs,
        workPreferences: defaultWorkPrefs,
        wantsSubjectSpecific: false,
        wantsDepartmentHead: false,
        personalNotes: '',
      });
    }

    setActiveView('PREFERENCES_FORM');
  }, [submissions, adminSettings.definedWorkAssignments]);


  const handlePreferencesFormSubmit = useCallback(async (data: PreferenceData) => {
    if (!currentUserData || !currentUserData.id) {
        console.error("User data is missing, cannot submit.");
        alert("사용자 정보가 없어 제출할 수 없습니다. 다시 시도해주세요.");
        return;
    }
    const newSubmission: Submission = {
      userData: currentUserData as UserData,
      preferenceData: data,
      submissionTime: new Date(),
    };
    
    try {
        const submissionDocRef = doc(db, 'submissions', currentUserData.id as string);
        await setDoc(submissionDocRef, newSubmission);
        setActiveView('DASHBOARD');
    } catch(error) {
        console.error("Failed to save submission to Firestore:", error);
        alert("제출에 실패했습니다. 인터넷 연결을 확인하고 다시 시도해주세요.");
    }
  }, [currentUserData]);
  
  const handleEditPreferences = useCallback(() => {
    setActiveView('PREFERENCES_FORM');
  }, []);
  
  const handleReturnToUserForm = useCallback(() => {
    setCurrentUserName(null);
    setCurrentUserData({
      teachingExperience: initialTeachingExperience,
      workExperience: initialWorkExperience,
    });
    setCurrentPreferenceData({});
    setActiveView('USER_FORM');
  }, [initialTeachingExperience, initialWorkExperience]);

  const calculateChartData = <T extends keyof PreferenceData>(
    submissions: Submission[],
    preferenceKey: T,
    options: string[] | readonly string[],
    index: number = 0,
    isBoolean: boolean = false
  ): ChartDataItem[] => {
      const counts: Record<string, number> = {};

      if (isBoolean) {
          counts[YES_NO_OPTIONS.YES] = 0;
          counts[YES_NO_OPTIONS.NO] = 0;
          submissions.forEach(sub => {
              if (sub.preferenceData[preferenceKey]) {
                  counts[YES_NO_OPTIONS.YES]++;
              } else {
                  counts[YES_NO_OPTIONS.NO]++;
              }
          });
          return [
              { name: YES_NO_OPTIONS.YES, value: counts[YES_NO_OPTIONS.YES] },
              { name: YES_NO_OPTIONS.NO, value: counts[YES_NO_OPTIONS.NO] }
          ];
      } else {
          options.forEach(opt => counts[opt] = 0);
          submissions.forEach(sub => {
              const pref = (sub.preferenceData[preferenceKey] as string[])?.[index];
              if (pref && counts.hasOwnProperty(pref)) {
                  counts[pref]++;
              }
          });
          return options.map(opt => ({ name: opt, value: counts[opt] }));
      }
  };

  const gradeData = calculateChartData(submissions, 'gradePreferences', adminSettings.gradeClassCounts.filter(gc => gc.count > 0).map(gc => gc.grade), 0);
  const workData = calculateChartData(submissions, 'workPreferences', adminSettings.definedWorkAssignments.length > 0 ? adminSettings.definedWorkAssignments : WORK_ASSIGNMENT_OPTIONS, 0);
  const subjectSpecificData = calculateChartData(submissions, 'wantsSubjectSpecific', [], 0, true);
  const departmentHeadData = calculateChartData(submissions, 'wantsDepartmentHead', [], 0, true);

  const navButtonClass = (view: AppView) => 
    `flex items-center justify-center px-3 py-2 sm:px-4 sm:py-2.5 rounded-lg text-sm sm:text-base font-semibold transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-400 ` +
    (activeView === view ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-gray-700 hover:bg-indigo-50 shadow-sm border border-gray-200');

  const adminButtonClass = 
      `ml-auto flex items-center px-3 py-2 sm:px-4 sm:py-2.5 rounded-lg text-sm sm:text-base font-semibold transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 ` +
      (isAdmin ? 'bg-red-500 text-white shadow-md hover:bg-red-600 focus:ring-red-400' : 'bg-gray-700 text-white shadow-sm hover:bg-gray-800 focus:ring-gray-500');

  const renderActiveView = () => {
    switch (activeView) {
      case 'USER_FORM':
        return <UserForm onSubmit={handleUserFormSubmit} experienceYearPrompts={adminSettings.experienceYearPrompts} />;
      case 'PREFERENCES_FORM':
        return <PreferencesForm
                  userName={currentUserName || ''}
                  initialData={currentPreferenceData}
                  onSubmit={handlePreferencesFormSubmit}
                  availableWorkAssignments={adminSettings.definedWorkAssignments.length > 0 ? adminSettings.definedWorkAssignments : WORK_ASSIGNMENT_OPTIONS}
                  adminSettings={adminSettings}
                  allSubmissions={submissions}
               />;
      case 'DASHBOARD':
        return <CompetitionCharts
                  gradeData={gradeData}
                  workData={workData}
                  subjectSpecificData={subjectSpecificData}
                  departmentHeadData={departmentHeadData}
                  onEditPreferences={handleEditPreferences}
                  adminSettings={adminSettings}
                />;
      case 'ADMIN_VIEW':
        return isAdmin ? (
          <AdminView
            submissions={submissions}
            adminSettings={adminSettings}
            onAdminSettingsChange={handleAdminSettingsChange}
          />
        ) : (
          <div className="text-center p-8">
            <h2 className="text-2xl font-bold text-red-600">접근 거부됨</h2>
            <p className="mt-4 text-gray-600">관리자만 이 페이지에 접근할 수 있습니다.</p>
          </div>
        );
      default:
        return <UserForm onSubmit={handleUserFormSubmit} experienceYearPrompts={adminSettings.experienceYearPrompts} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <h1 className="text-xl sm:text-2xl font-bold text-indigo-700">업무 및 학년 희망 프로그램</h1>
            <button onClick={handleAdminButtonClick} className={adminButtonClass} aria-label={isAdmin ? "관리자 모드 종료" : "관리자 모드 진입"}>
                <ShieldCheckIcon />
                <span className="hidden sm:inline ml-1">{isAdmin ? '관리자 모드 종료' : '관리자'}</span>
            </button>
          </div>
        </div>
      </header>

      {showAdminPasswordModal && (
        <AdminPasswordModal
          onClose={() => setShowAdminPasswordModal(false)}
          onSubmit={handleAdminLogin}
          error={loginError}
        />
      )}

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {!isAdmin && activeView !== 'ADMIN_VIEW' && (
          <nav className="mb-8 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 p-2 bg-gray-100 rounded-xl shadow-inner">
              <button onClick={() => activeView !== 'USER_FORM' && handleReturnToUserForm()} className={navButtonClass('USER_FORM')} disabled={activeView === 'USER_FORM'}>
                  <UserIcon /> 개인 정보 입력
              </button>
              <button onClick={() => activeView !== 'PREFERENCES_FORM' && setActiveView('PREFERENCES_FORM')} className={navButtonClass('PREFERENCES_FORM')} disabled={!currentUserName || activeView === 'PREFERENCES_FORM'}>
                  <ClipboardIcon /> 희망 사항 입력
              </button>
              <button onClick={() => activeView !== 'DASHBOARD' && setActiveView('DASHBOARD')} className={navButtonClass('DASHBOARD')} disabled={submissions.length === 0 || activeView === 'DASHBOARD'}>
                  <ChartBarIcon /> 경쟁률 확인
              </button>
          </nav>
        )}
        
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 lg:p-10 border border-gray-200/80">
          {renderActiveView()}
        </div>
        
        {activeView !== 'USER_FORM' && activeView !== 'ADMIN_VIEW' && (
           <div className="mt-8 text-center">
             <button
               onClick={handleReturnToUserForm}
               className="text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
             >
               다른 이름으로 새로 제출하기
             </button>
           </div>
        )}

      </main>
       <footer className="text-center py-6 mt-8">
          <p className="text-xs text-gray-500">
              © {new Date().getFullYear()} 업무 희망 프로그램. 모든 권리 보유.
          </p>
      </footer>
    </div>
  );
};

export default App;