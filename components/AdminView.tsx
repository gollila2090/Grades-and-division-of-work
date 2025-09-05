
import React, { useRef, useState, useEffect } from 'react';
import { Submission, AdminSettings, GradeClassCount, AlertThresholds } from '../types';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { PREFERENCE_RANKS, YES_NO_OPTIONS, GRADE_LEVEL_OPTIONS, DEFAULT_ALERT_THRESHOLDS, DEFAULT_EXPERIENCE_YEAR_PROMPTS, MAX_TEACHING_EXPERIENCE_YEARS, DEFAULT_ADMIN_PASSWORD } from '../constants';

interface AdminViewProps {
  submissions: Submission[];
  adminSettings: AdminSettings;
  onAdminSettingsChange: (newSettings: AdminSettings) => void;
}

const FileUploadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.338-2.32 5.75 5.75 0 0 1 4.954 6.33A3.375 3.375 0 0 1 18.25 19.5H6.75Z" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 mr-1"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12.56 0c-.34-.059-.68-.114-1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>;
const PlusCircleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-1"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>;
const AlertTriangleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2 text-yellow-500"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>;
const InfoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2 text-blue-500"><path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" /></svg>;


const generateAdminAlerts = (submissions: Submission[], adminSettings: AdminSettings): string[] => {
  const alerts: string[] = [];
  if (!adminSettings.alertThresholds) return alerts;

  const { gradeHighCompetitionCount, gradeLowInterestCount, workHighCompetitionCount, workLowInterestCount } = adminSettings.alertThresholds;

  // Grade alerts
  const gradePreferencesCount: Record<string, number> = {};
  submissions.forEach(sub => {
    const firstPref = sub.preferenceData.gradePreferences[0];
    if (firstPref) {
      gradePreferencesCount[firstPref] = (gradePreferencesCount[firstPref] || 0) + 1;
    }
  });

  adminSettings.gradeClassCounts.forEach(gc => {
    if (gc.count > 0) { // Only consider grades that will have classes
      const currentCount = gradePreferencesCount[gc.grade] || 0;
      if (currentCount > gradeHighCompetitionCount) {
        alerts.push(`경쟁 높음: '${gc.grade}' 1순위 희망자가 ${currentCount}명입니다 (기준: ${gradeHighCompetitionCount}명 초과).`);
      }
      if (currentCount <= gradeLowInterestCount) {
        alerts.push(`관심 낮음: '${gc.grade}' 1순위 희망자가 ${currentCount}명입니다 (기준: ${gradeLowInterestCount}명 이하).`);
      }
    }
  });

  // Work alerts
  const workPreferencesCount: Record<string, number> = {};
  submissions.forEach(sub => {
    const firstPref = sub.preferenceData.workPreferences[0];
    if (firstPref && firstPref !== "희망 없음") {
      workPreferencesCount[firstPref] = (workPreferencesCount[firstPref] || 0) + 1;
    }
  });
  
  const activeWorkAssignments = adminSettings.definedWorkAssignments.filter(wa => wa !== "희망 없음");

  activeWorkAssignments.forEach(work => {
    const currentCount = workPreferencesCount[work] || 0;
    if (currentCount > workHighCompetitionCount) {
      alerts.push(`경쟁 높음: '${work}' 업무 1순위 희망자가 ${currentCount}명입니다 (기준: ${workHighCompetitionCount}명 초과).`);
    }
    if (currentCount <= workLowInterestCount) {
      alerts.push(`관심 낮음: '${work}' 업무 1순위 희망자가 ${currentCount}명입니다 (기준: ${workLowInterestCount}명 이하).`);
    }
  });
  
  return alerts;
};


const AdminView: React.FC<AdminViewProps> = ({ submissions, adminSettings: currentAdminSettings, onAdminSettingsChange }) => {
  const printRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [editableGradeClassCounts, setEditableGradeClassCounts] = useState<GradeClassCount[]>([]);
  const [editableDefinedWorkAssignments, setEditableDefinedWorkAssignments] = useState<string[]>([]);
  const [newWorkAssignment, setNewWorkAssignment] = useState('');
  const [uploadedPdfName, setUploadedPdfName] = useState<string | null>(null);
  const [uploadedPdfDataUrl, setUploadedPdfDataUrl] = useState<string | null>(null);
  const [editableAlertThresholds, setEditableAlertThresholds] = useState<AlertThresholds>(DEFAULT_ALERT_THRESHOLDS);
  const [editableExperienceYearPrompts, setEditableExperienceYearPrompts] = useState<[string, string, string, string]>(DEFAULT_EXPERIENCE_YEAR_PROMPTS);
  const [editableAdminPassword, setEditableAdminPassword] = useState('');
  const [confirmAdminPassword, setConfirmAdminPassword] = useState('');
  
  const systemAlerts = generateAdminAlerts(submissions, currentAdminSettings);

  useEffect(() => {
    const initialGradeCounts = GRADE_LEVEL_OPTIONS.map(gradeName => {
        const existing = currentAdminSettings.gradeClassCounts?.find(gc => gc.grade === gradeName);
        return { grade: gradeName, count: existing ? existing.count : 0 };
    });
    setEditableGradeClassCounts(initialGradeCounts);
    setEditableDefinedWorkAssignments(currentAdminSettings.definedWorkAssignments || []);
    setUploadedPdfName(currentAdminSettings.uploadedPdfName || null);
    setUploadedPdfDataUrl(currentAdminSettings.uploadedPdfDataUrl || null);
    setEditableAlertThresholds(currentAdminSettings.alertThresholds || DEFAULT_ALERT_THRESHOLDS);
    setEditableExperienceYearPrompts(currentAdminSettings.experienceYearPrompts || DEFAULT_EXPERIENCE_YEAR_PROMPTS);
    // Do not pre-fill password fields for security
    setEditableAdminPassword('');
    setConfirmAdminPassword('');
  }, [currentAdminSettings]);


  const handleGradeClassCountChange = (grade: string, countStr: string) => {
    const count = parseInt(countStr, 10);
    setEditableGradeClassCounts(
      editableGradeClassCounts.map(gc => 
        gc.grade === grade ? { ...gc, count: isNaN(count) || count < 0 ? 0 : count } : gc
      )
    );
  };

  const handleAddWorkAssignment = () => {
    if (newWorkAssignment.trim() && !editableDefinedWorkAssignments.includes(newWorkAssignment.trim())) {
      setEditableDefinedWorkAssignments([...editableDefinedWorkAssignments, newWorkAssignment.trim()]);
      setNewWorkAssignment('');
    } else if (editableDefinedWorkAssignments.includes(newWorkAssignment.trim())) {
      alert("이미 목록에 있는 업무명입니다.");
    }
  };

  const handleRemoveWorkAssignment = (assignmentToRemove: string) => {
    setEditableDefinedWorkAssignments(editableDefinedWorkAssignments.filter(wa => wa !== assignmentToRemove));
  };

  const handleAlertThresholdChange = (field: keyof AlertThresholds, value: string) => {
    const numValue = parseInt(value, 10);
    setEditableAlertThresholds(prev => ({
        ...prev,
        [field]: isNaN(numValue) || numValue < 0 ? 0 : numValue
    }));
  };

  const handleExperienceYearPromptChange = (index: number, value: string) => {
    setEditableExperienceYearPrompts(prev => {
        const newPrompts = [...prev] as [string, string, string, string];
        newPrompts[index] = value;
        return newPrompts;
    });
  };

  const handlePdfFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === "application/pdf") {
        if (file.size > 5 * 1024 * 1024) { 
            alert("PDF 파일 크기가 너무 큽니다. 5MB 이하의 파일만 업로드할 수 있습니다.");
            if(fileInputRef.current) fileInputRef.current.value = "";
            return;
        }
        const reader = new FileReader();
        reader.onload = (loadEvent) => {
          setUploadedPdfName(file.name);
          setUploadedPdfDataUrl(loadEvent.target?.result as string);
        };
        reader.onerror = () => {
          alert("PDF 파일을 읽는데 실패했습니다.");
          setUploadedPdfName(null);
          setUploadedPdfDataUrl(null);
          if(fileInputRef.current) fileInputRef.current.value = "";
        }
        reader.readAsDataURL(file);
      } else {
        alert("PDF 파일만 업로드할 수 있습니다.");
        if(fileInputRef.current) fileInputRef.current.value = "";
      }
    }
  };

  const handleRemovePdf = () => {
    setUploadedPdfName(null);
    setUploadedPdfDataUrl(null);
    if(fileInputRef.current) fileInputRef.current.value = "";
  };


  const handleSaveAdminSettings = () => {
    let finalAdminPassword = currentAdminSettings.adminPassword || DEFAULT_ADMIN_PASSWORD;
    let passwordChangedMessage = '';

    if (editableAdminPassword || confirmAdminPassword) {
      if (editableAdminPassword.length < 4) {
        alert("비밀번호 변경 실패: 새 비밀번호는 4자 이상이어야 합니다.");
        return;
      }
      if (editableAdminPassword !== confirmAdminPassword) {
        alert("비밀번호 변경 실패: 새 비밀번호가 일치하지 않습니다.");
        return;
      }
      finalAdminPassword = editableAdminPassword;
      passwordChangedMessage = '비밀번호가 성공적으로 변경되었습니다.';
    }

    onAdminSettingsChange({
      definedWorkAssignments: editableDefinedWorkAssignments,
      uploadedPdfName,
      uploadedPdfDataUrl,
      gradeClassCounts: editableGradeClassCounts,
      alertThresholds: editableAlertThresholds,
      experienceYearPrompts: editableExperienceYearPrompts,
      adminPassword: finalAdminPassword,
    });

    setEditableAdminPassword('');
    setConfirmAdminPassword('');
    alert(`관리자 설정이 저장되었습니다. ${passwordChangedMessage}`);
  };
  
  const handlePrintPdf = async () => {
    const elementToPrint = printRef.current;
    if (!elementToPrint) return;

    const originalSearchTerm = searchTerm;
    if (searchTerm) setSearchTerm(''); 

    const styleId = 'print-optimization-style';
    let styleElement = document.getElementById(styleId) as HTMLStyleElement;
    if (!styleElement) {
        styleElement = document.createElement('style');
        styleElement.id = styleId;
        styleElement.type = 'text/css';
        document.head.appendChild(styleElement);
    }
    
    // Adjusted CSS for portrait, smaller fonts, and fixed table layout
    styleElement.innerHTML = `
        .print-optimize-font {
            font-size: 6pt !important; 
            line-height: 1.0 !important;
        }
        .print-optimize-font h3 {
            font-size: 8pt !important;
            margin-top: 5px !important;
            margin-bottom: 2px !important;
        }
        .print-optimize-font table {
            border-collapse: collapse !important;
            table-layout: fixed !important; 
            width: 100% !important; 
        }
        .print-optimize-font th, .print-optimize-font td {
            font-size: 5pt !important; 
            padding: 1px 1px !important; 
            border: 0.5px solid #ccc !important;
            word-break: break-word !important;
            overflow-wrap: break-word !important;
            vertical-align: top; /* Align content to top for better readability if rows wrap */
        }
        /* Column width adjustments for portrait */
        .print-optimize-font th:nth-child(1), .print-optimize-font td:nth-child(1) { width: 45pt !important; } /* 이름 */
        .print-optimize-font th:nth-child(2), .print-optimize-font td:nth-child(2) { width: 45pt !important; } /* 현 학년반 */
        .print-optimize-font th:nth-child(3), .print-optimize-font td:nth-child(3) { width: 35pt !important; } /* 학년 1순위 */
        .print-optimize-font th:nth-child(4), .print-optimize-font td:nth-child(4) { width: 35pt !important; } /* 학년 2순위 */
        .print-optimize-font th:nth-child(5), .print-optimize-font td:nth-child(5) { width: 35pt !important; } /* 학년 3순위 */
        .print-optimize-font th:nth-child(6), .print-optimize-font td:nth-child(6) { width: 40pt !important; } /* 업무 1순위 */
        .print-optimize-font th:nth-child(7), .print-optimize-font td:nth-child(7) { width: 40pt !important; } /* 업무 2순위 */
        .print-optimize-font th:nth-child(8), .print-optimize-font td:nth-child(8) { width: 40pt !important; } /* 업무 3순위 */
        .print-optimize-font th:nth-child(9), .print-optimize-font td:nth-child(9) { width: 30pt !important; } /* 교과전담 */
        .print-optimize-font th:nth-child(10), .print-optimize-font td:nth-child(10) { width: 30pt !important; } /* 부장희망 */
        .print-optimize-font th:nth-child(11), .print-optimize-font td:nth-child(11) { width: auto !important; min-width: 60pt !important; } /* 고려사항 - remaining space */

        .print-optimize-font .min-w-\\[200px\\], .print-optimize-font .min-w-\\[150px\\], .print-optimize-font .sm\\:min-w-\\[200px\\] {
            min-width: auto !important;
        }
         .print-optimize-font .max-w-\\[350px\\], .print-optimize-font .max-w-\\[250px\\], .print-optimize-font .sm\\:max-w-\\[350px\\] {
            max-width: none !important; /* Allow natural flow within new fixed width */
        }
        .print-container { overflow: visible !important; } /* Ensure all content is visible to html2canvas */
    `;
    elementToPrint.classList.add('print-optimize-font');
    // Ensure the container itself doesn't clip content
    const tableContainer = elementToPrint.querySelector('.overflow-x-auto') as HTMLDivElement;
    if (tableContainer) tableContainer.style.overflowX = 'visible';


    await new Promise(resolve => setTimeout(resolve, 300)); // Allow styles to apply

    const canvas = await html2canvas(elementToPrint, {
        scale: 1.5, // Increased scale for potentially better quality before shrinking to PDF
        useCORS: true, 
        logging: false, 
        width: elementToPrint.scrollWidth, 
        height: elementToPrint.scrollHeight,
        windowWidth: elementToPrint.scrollWidth,
        windowHeight: elementToPrint.scrollHeight,
    });
    
    elementToPrint.classList.remove('print-optimize-font');
    if (tableContainer) tableContainer.style.overflowX = 'auto'; // Restore original style

    if (originalSearchTerm) setSearchTerm(originalSearchTerm);

    const imgData = canvas.toDataURL('image/png');
    // Initialize jsPDF with portrait orientation
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
    
    const pdfWidth = pdf.internal.pageSize.getWidth(); // Approx 595pt for A4 Portrait
    const pdfHeight = pdf.internal.pageSize.getHeight(); // Approx 842pt for A4 Portrait
    
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    
    // Calculate scale factor to fit the image within the PDF page dimensions
    let scaleFactor = 1;
    if (canvasWidth / pdfWidth > canvasHeight / pdfHeight) {
        scaleFactor = pdfWidth / canvasWidth; // Fit by width
    } else {
        scaleFactor = pdfHeight / canvasHeight; // Fit by height
    }

    const finalImgWidth = canvasWidth * scaleFactor;
    const finalImgHeight = canvasHeight * scaleFactor;
    
    const xOffset = (pdfWidth - finalImgWidth) / 2;
    const yOffset = (pdfHeight - finalImgHeight) / 2;

    pdf.addImage(imgData, 'PNG', xOffset, yOffset, finalImgWidth, finalImgHeight);
    
    // Open PDF in a new window/tab
    pdf.output('dataurlnewwindow');
    // pdf.save(`업무분장_신청결과_${new Date().toISOString().slice(0,10)}.pdf`); // Original save line
  };

  const filteredSubmissions = searchTerm
    ? submissions.filter(sub => sub.userData.name.toLowerCase().includes(searchTerm.toLowerCase()))
    : submissions;
  
  const inputClass = "block w-full px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150";
  const buttonClass = (color: string = "indigo") => `px-5 py-2.5 bg-${color}-600 text-white font-semibold text-xs leading-tight uppercase rounded-lg shadow-md hover:bg-${color}-700 hover:shadow-lg focus:bg-${color}-700 focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-${color}-500 focus:ring-offset-2 active:bg-${color}-800 active:shadow-lg transition-all duration-150 ease-in-out`;
  const smallButtonClass = (color: string = "gray") => `px-3 py-1.5 bg-${color}-600 text-white font-bold text-xs rounded-md shadow-sm hover:bg-${color}-700 focus:outline-none focus:ring-2 focus:ring-${color}-400 focus:ring-offset-1 transition-colors`;
  const cardClass = "bg-white/70 backdrop-blur-md border border-gray-200 p-6 sm:p-8 rounded-2xl shadow-lg mb-8";
  const subCardClass = "bg-gray-50/80 p-4 rounded-xl border border-gray-200";


  return (
    <div className="p-1 md:p-2 space-y-10">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h2 className="text-4xl font-extrabold text-indigo-700 tracking-tight">관리자 모드</h2>
        <button onClick={handlePrintPdf} className={`${buttonClass("blue")} w-full sm:w-auto flex items-center justify-center`} aria-label="결과 PDF로 인쇄/보기">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.221c-.635 0-1.15-.474-1.12-1.104a23.467 23.467 0 0 1 .329-3.72M6.75 18h10.5M6.75 12h10.5m-10.5 3H12m0 0h4.5m-4.5 0H9" /></svg>
          결과 PDF 보기
        </button>
      </div>

      {systemAlerts.length > 0 && (
        <div className={`${cardClass} border-l-4 border-yellow-400 bg-yellow-50/80`}>
          <h3 className="text-lg font-bold text-yellow-800 mb-3 flex items-center"><AlertTriangleIcon /> 주요 알림</h3>
          <ul className="list-disc list-inside space-y-1.5 text-sm text-yellow-900">
            {systemAlerts.map((alert, index) => (
              <li key={`alert-${index}`}>{alert}</li>
            ))}
          </ul>
        </div>
      )}
      
      <div className={cardClass}>
        <h3 className="text-xl font-bold text-gray-800 mb-4 pb-4 border-b border-gray-200">관리자 비밀번호 변경</h3>
        <div className={`${subCardClass} grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4`}>
          <div>
            <label htmlFor="new-password" className="block text-sm font-medium text-gray-700 mb-1">새 비밀번호 (4자 이상)</label>
            <input 
              type="password"
              id="new-password"
              value={editableAdminPassword}
              onChange={(e) => setEditableAdminPassword(e.target.value)}
              className={inputClass}
              placeholder="새 비밀번호 입력"
            />
          </div>
          <div>
            <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700 mb-1">새 비밀번호 확인</label>
            <input 
              type="password"
              id="confirm-password"
              value={confirmAdminPassword}
              onChange={(e) => setConfirmAdminPassword(e.target.value)}
              className={inputClass}
              placeholder="새 비밀번호 다시 입력"
            />
          </div>
        </div>
        <p className="mt-3 text-xs text-gray-500">
            비밀번호를 변경하려면 위 두 칸을 모두 입력한 후 '모든 설정 저장' 버튼을 누르세요.
        </p>
      </div>

      <div className={cardClass}>
        <h3 className="text-xl font-bold text-gray-800 mb-6 pb-4 border-b border-gray-200">새학년 설정</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          <div className={`${subCardClass} space-y-4`}>
            <h4 className="text-lg font-semibold text-gray-700">업무 목록 설정</h4>
            <div className="flex items-center gap-2">
              <input type="text" value={newWorkAssignment} onChange={(e) => setNewWorkAssignment(e.target.value)} placeholder="새 업무명 입력" className={`${inputClass} flex-grow !py-2`} aria-label="새 업무명"/>
              <button onClick={handleAddWorkAssignment} className={`${smallButtonClass("green")} flex-shrink-0 flex items-center !py-2.5`} title="업무명 추가"><PlusCircleIcon /> 추가</button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-2 border rounded-md p-2 bg-white">
              {editableDefinedWorkAssignments.length > 0 ? editableDefinedWorkAssignments.map(wa => (
                <div key={wa} className="flex justify-between items-center p-2 bg-white border border-gray-200 rounded-md text-sm">
                  <span className="text-gray-800 font-medium truncate" title={wa}>{wa}</span>
                  <button onClick={() => handleRemoveWorkAssignment(wa)} className={`${smallButtonClass("red")} flex items-center`} title={`${wa} 삭제`}><TrashIcon /></button>
                </div>
              )) : <p className="text-sm text-gray-500 text-center py-4">등록된 업무가 없습니다.</p>}
            </div>
            <p className="text-xs text-gray-500">사용자가 선택할 업무 목록입니다. PDF 내용과 일치하도록 관리해주세요.</p>
          </div>

          <div className={`${subCardClass} space-y-4`}>
            <h4 className="text-lg font-semibold text-gray-700">업무분장 안내 PDF 관리</h4>
            <div>
              <label htmlFor="pdfUpload" className="block text-sm font-medium text-gray-700 mb-1">안내 PDF 파일 (5MB 이하)</label>
              <input type="file" id="pdfUpload" accept=".pdf" ref={fileInputRef} onChange={handlePdfFileChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition-colors cursor-pointer" aria-describedby="pdf-file-description"/>
              <p id="pdf-file-description" className="mt-1 text-xs text-gray-500">업무 희망 시 참고할 PDF 파일입니다.</p>
            </div>
            {uploadedPdfName && (
              <div className="p-3 bg-white rounded-md border border-gray-200 text-sm flex justify-between items-center">
                <span className="text-gray-800 font-medium truncate" title={uploadedPdfName}>현재 파일: {uploadedPdfName}</span>
                <button onClick={handleRemovePdf} className={`${smallButtonClass("red")} flex-shrink-0 flex items-center`} title="첨부된 PDF 파일 삭제"><TrashIcon/> 삭제</button>
              </div>
            )}
            {!uploadedPdfName && (<p className="mt-3 text-sm text-gray-500">첨부된 PDF 파일이 없습니다.</p>)}
          </div>
        </div>

        <div className={`${subCardClass} mt-8`}>
            <h4 className="text-lg font-semibold text-gray-700 mb-4">학년별 학급 수 설정</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
              {editableGradeClassCounts.map(gc => (
                <div key={gc.grade} className="p-3 bg-white rounded-md border border-gray-200">
                  <label htmlFor={`count-${gc.grade}`} className="text-sm font-bold text-gray-700 block text-center">{gc.grade}</label>
                  <input type="number" id={`count-${gc.grade}`} value={gc.count} min="0" onChange={(e) => handleGradeClassCountChange(gc.grade, e.target.value)} className={`${inputClass} w-full !py-2 text-center mt-2`} aria-label={`${gc.grade} 학급 수`}/>
                </div>
              ))}
            </div>
          </div>
          
          <div className={`${subCardClass} mt-8`}>
            <h4 className="text-lg font-semibold text-gray-700 mb-4">경력 입력 항목명 설정</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-4">
                {editableExperienceYearPrompts.map((prompt, index) => (
                    <div key={`exp-prompt-${index}`}>
                        <label htmlFor={`exp-prompt-input-${index}`} className="block text-sm font-medium text-gray-700 mb-1">최근 경력 {index + 1}</label>
                        <input 
                            type="text" 
                            id={`exp-prompt-input-${index}`} 
                            value={prompt} 
                            onChange={(e) => handleExperienceYearPromptChange(index, e.target.value)} 
                            className={`${inputClass} !py-2`} 
                            placeholder={`예: ${DEFAULT_EXPERIENCE_YEAR_PROMPTS[index]}`}
                        />
                    </div>
                ))}
            </div>
            <p className="mt-3 text-xs text-gray-500">
                사용자 정보 입력 화면의 각 경력 항목에 표시될 이름입니다. (총 {MAX_TEACHING_EXPERIENCE_YEARS}개)
            </p>
          </div>

          <div className={`${subCardClass} mt-8`}>
            <h4 className="text-lg font-semibold text-gray-700 mb-4">알림 기준 설정</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-4">
                <div>
                    <label htmlFor="gradeHighCompetition" className="block text-sm font-medium text-gray-700 mb-1">학년 경쟁 과열 (명)</label>
                    <input type="number" id="gradeHighCompetition" value={editableAlertThresholds.gradeHighCompetitionCount} min="0" onChange={(e) => handleAlertThresholdChange('gradeHighCompetitionCount', e.target.value)} className={`${inputClass} !py-2`} />
                </div>
                <div>
                    <label htmlFor="gradeLowInterest" className="block text-sm font-medium text-gray-700 mb-1">학년 관심 저조 (명)</label>
                    <input type="number" id="gradeLowInterest" value={editableAlertThresholds.gradeLowInterestCount} min="0" onChange={(e) => handleAlertThresholdChange('gradeLowInterestCount', e.target.value)} className={`${inputClass} !py-2`} />
                </div>
                <div>
                    <label htmlFor="workHighCompetition" className="block text-sm font-medium text-gray-700 mb-1">업무 경쟁 과열 (명)</label>
                    <input type="number" id="workHighCompetition" value={editableAlertThresholds.workHighCompetitionCount} min="0" onChange={(e) => handleAlertThresholdChange('workHighCompetitionCount', e.target.value)} className={`${inputClass} !py-2`} />
                </div>
                <div>
                    <label htmlFor="workLowInterest" className="block text-sm font-medium text-gray-700 mb-1">업무 관심 저조 (명)</label>
                    <input type="number" id="workLowInterest" value={editableAlertThresholds.workLowInterestCount} min="0" onChange={(e) => handleAlertThresholdChange('workLowInterestCount', e.target.value)} className={`${inputClass} !py-2`} />
                </div>
            </div>
             <p className="mt-3 text-xs text-gray-500">
                1순위 희망자 수를 기준으로 알림이 표시됩니다. '경쟁 과열'은 해당 인원 초과 시, '관심 저조'는 해당 인원 이하 시 알립니다.
            </p>
          </div>
        
        <div className="mt-10 flex justify-end">
          <button onClick={handleSaveAdminSettings} className={`${buttonClass("indigo")} w-full sm:w-auto flex items-center justify-center !text-base !font-bold !py-3`}>
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
            모든 설정 저장
          </button>
        </div>
      </div>
      
      <div className={cardClass}>
        <h3 className="text-xl font-bold text-gray-800 mb-4 pb-4 border-b border-gray-200">전체 신청 현황</h3>
        <div className="mb-6 flex items-center space-x-2">
            <input type="text" placeholder="이름으로 신청내역 검색..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className={`${inputClass} w-full md:w-1/2`} aria-label="신청자 이름으로 검색"/>
            {searchTerm && (<button onClick={() => setSearchTerm('')} className="px-4 py-2 bg-gray-200 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-300" aria-label="검색어 지우기">전체 보기</button>)}
        </div>

        {filteredSubmissions.length === 0 && searchTerm ? (
            <div className="text-center py-12 text-gray-500">'{searchTerm}' 이름으로 검색된 결과가 없습니다.</div>
        ) : submissions.length === 0 ? (
            <div className="text-center py-12 text-gray-500">제출된 신청서가 없습니다.</div>
        ) : (
        <div ref={printRef} className="bg-white p-1 print-container">
            <h3 className="text-xl font-semibold text-slate-700 my-3 text-center print:my-2 print:text-lg" id="submissionResultsTableCaption">업무 분장 신청 결과 ({new Date().toLocaleDateString()})</h3>
            <p className="block md:hidden text-xs text-gray-500 text-center mb-2">표가 화면보다 넓으면 좌우로 스크롤하세요.</p>
            <div className="overflow-x-auto border border-gray-200 rounded-lg">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-100">
                <tr>
                    <th scope="col" className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">이름</th>
                    <th scope="col" className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">현 학년반</th>
                    {PREFERENCE_RANKS.map((rank, i) => <th scope="col" key={`gradeH-${i}`} className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider whitespace-nowrap">학년 {rank}</th>)}
                    {PREFERENCE_RANKS.map((rank, i) => <th scope="col" key={`workH-${i}`} className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider whitespace-nowrap">업무 {rank}</th>)}
                    <th scope="col" className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">교과전담</th>
                    <th scope="col" className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">부장희망</th>
                    <th scope="col" className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider min-w-[150px] sm:min-w-[200px] print:min-w-[150px]">고려사항</th>
                </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                {filteredSubmissions.map((sub, index) => (
                    <tr key={sub.userData.id || index} className="even:bg-gray-50/50 hover:bg-indigo-50/50 transition-colors">
                    <td className="px-3 py-3 whitespace-nowrap text-gray-800 font-medium">{sub.userData.name}</td>
                    <td className="px-3 py-3 whitespace-nowrap text-gray-700">{sub.userData.currentGradeClass}</td>
                    {sub.preferenceData.gradePreferences.map((pref, i) => <td key={`gradeD-${i}`} className="px-3 py-3 whitespace-nowrap text-gray-700">{pref}</td>)}
                    {sub.preferenceData.workPreferences.map((pref, i) => <td key={`workD-${i}`} className="px-3 py-3 whitespace-nowrap text-gray-700">{pref}</td>)}
                    <td className="px-3 py-3 whitespace-nowrap text-gray-700">{sub.preferenceData.wantsSubjectSpecific ? YES_NO_OPTIONS.YES : YES_NO_OPTIONS.NO}</td>
                    <td className="px-3 py-3 whitespace-nowrap text-gray-700">{sub.preferenceData.wantsDepartmentHead ? YES_NO_OPTIONS.YES : YES_NO_OPTIONS.NO}</td>
                    <td className="px-3 py-3 text-gray-700 break-words min-w-[150px] sm:min-w-[200px] max-w-[250px] sm:max-w-[350px] print:max-w-[250px]">{sub.preferenceData.personalNotes}</td>
                    </tr>
                ))}
                </tbody>
            </table>
            </div>
        </div> 
        )}
      </div>
    </div>
  );
};

export default AdminView;