// firebaseConfig.ts
// 중요: 아래의 모든 'YOUR_...' 값을 실제 Firebase 프로젝트의 값으로 교체해야 합니다.
// 이 정보는 Firebase 콘솔의 '프로젝트 설정' > '일반' 탭의 '내 앱' 섹션에서 찾을 수 있습니다.

import * as firebaseApp from 'firebase/app';
import { getFirestore, Timestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDpqJ7q6Rs6T3NVHCSDTJFY80elrmYluXA", // 필수
  authDomain: "work-hope-program.firebaseapp.com", // 필수
  projectId: "work-hope-program", // 필수
  storageBucket: "work-hope-program.firebasestorage.app", // 선택 사항
  messagingSenderId: "1084638546098", // 선택 사항
  appId: "1:1084638546098:web:b729052485650021e6a1ab" // 선택 사항
};

// Firebase 앱 초기화
const app = firebaseApp.initializeApp(firebaseConfig);


// Firestore 인스턴스 가져오기
export const db = getFirestore(app);
export { Timestamp };
