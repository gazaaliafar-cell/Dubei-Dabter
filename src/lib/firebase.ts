import {initializeApp} from 'firebase/app';
import {getAuth, GoogleAuthProvider} from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyBSi85OW3pPOqw3Ahs6bPRWQoMWa9sM0pA',
  authDomain: 'with-ai-b83c2.firebaseapp.com',
  projectId: 'with-ai-b83c2',
  storageBucket: 'with-ai-b83c2.firebasestorage.app',
  messagingSenderId: '594573441318',
  appId: '1:594573441318:web:cf8e5252fbe017c138a9e7',
};

export const auth = getAuth(initializeApp(firebaseConfig));
export const provider = new GoogleAuthProvider();
provider.setCustomParameters({prompt: 'select_account'});
