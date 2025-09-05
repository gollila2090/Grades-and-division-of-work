
import React, { useState, useRef, useEffect } from 'react';

interface AdminPasswordModalProps {
  onClose: () => void;
  onSubmit: (password: string) => void;
  error?: string | null;
}

const KeyIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-gray-400 mb-4"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z" /></svg>


const AdminPasswordModal: React.FC<AdminPasswordModalProps> = ({ onClose, onSubmit, error: initialError }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Set error from parent prop if it exists
    if(initialError) {
        setError(initialError);
    }
  }, [initialError]);

  useEffect(() => {
    inputRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError('비밀번호를 입력해주세요.');
      inputRef.current?.focus();
      return;
    }
    // Clear local error and submit
    setError(null);
    onSubmit(password);
  };
  
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
    }
  };

  return (
    <div 
        className="fixed inset-0 bg-gray-900 bg-opacity-70 z-50 flex justify-center items-center p-4 transition-opacity duration-300"
        onClick={handleOverlayClick}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-modal-title"
    >
      <div 
        ref={modalRef}
        className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md transform transition-all scale-95 opacity-0 animate-fade-in-scale"
        style={{ animationFillMode: 'forwards', animationDuration: '0.2s' }}
      >
        <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-gray-100 mb-5">
                <KeyIcon />
            </div>
            <h2 id="admin-modal-title" className="text-2xl font-bold text-gray-800 mb-2">관리자 인증</h2>
            <p className="text-gray-500 mb-8">계속하려면 관리자 비밀번호를 입력하세요.</p>
        </div>
        
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4">
            <label htmlFor="admin-password" className="sr-only">비밀번호</label>
            <input
              ref={inputRef}
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null); // Clear error on new input
              }}
              placeholder="비밀번호"
              className={`mt-1 block w-full px-4 py-3 bg-gray-100 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:border-indigo-500 text-lg text-center transition-all ${error ? 'border-red-400 focus:ring-red-500' : 'focus:ring-indigo-500'}`}
              required
              aria-required="true"
              aria-invalid={!!error}
              aria-describedby="password-error"
            />
          </div>
          
          {error && (
            <p id="password-error" className="text-red-600 text-sm text-center mb-4" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-col sm:flex-row-reverse gap-3 mt-8">
            <button
              type="submit"
              className="w-full px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-150"
            >
              로그인
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full px-6 py-3 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition-all duration-150"
            >
              취소
            </button>
          </div>
        </form>
      </div>
      <style>{`
        @keyframes fade-in-scale {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-fade-in-scale {
          animation-name: fade-in-scale;
        }
      `}</style>
    </div>
  );
};

export default AdminPasswordModal;