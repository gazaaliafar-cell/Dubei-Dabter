import {onAuthStateChanged, signInWithPopup, User} from 'firebase/auth';
import {ReactNode, useEffect, useState} from 'react';
import {auth, provider} from '../lib/firebase';

export function AuthGate({children}: {children: ReactNode}) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(!auth);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setReady(true);
    });
  }, []);

  if (!auth || user) return <>{children}</>;
  if (!ready) return null;

  const signIn = async () => {
    setError('');
    try {
      await signInWithPopup(auth!, provider);
    } catch {
      setError('መግባት አልተቻለም። ኢንተርኔትህን አረጋግጠህ እንደገና ሞክር።');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 bg-slate-900 text-white text-center">
      <img src="/pwa-192x192.png" alt="" className="w-24 h-24 rounded-2xl" />
      <h1 className="text-2xl font-bold">ዱቤ ደብተር</h1>
      <button onClick={signIn} className="rounded-xl bg-white text-slate-900 font-semibold px-6 py-3">
        በGoogle ግባ / Sign in with Google
      </button>
      {error && <p className="text-red-300 text-sm">{error}</p>}
    </div>
  );
}
