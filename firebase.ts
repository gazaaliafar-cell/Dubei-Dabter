import {initializeApp} from 'firebase/app';
import {getAuth, GoogleAuthProvider} from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'YOUR_API_KEY', // Firebase ላይ ያለውን ትክክለኛ apiKey አስገባ
  authDomain: 'with-ai-b83c2.firebaseapp.com',
  projectId: 'with-ai-b83c2',
  storageBucket: 'with-ai-b83c2.firebasestorage.app',
  messagingSenderId: '594573441318',
  appId: 'YOUR_APP_ID', // ትክክለኛ appId አስገባ
};

// ቁልፎቹ እስኪገቡ ድረስ መግቢያው ይዘለላል፣ አፑ አይቆለፍም
export const isConfigured =
  !firebaseConfig.apiKey.startsWith('YOUR_') && !firebaseConfig.appId.startsWith('YOUR_');

export const auth = isConfigured ? getAuth(initializeApp(firebaseConfig)) : null;
export const provider = new GoogleAuthProvider();
provider.setCustomParameters({prompt: 'select_account'});
