import { useEffect, useRef, useState } from 'react';
import { auth } from '../firebase';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" />
      <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.3.8-4.7l-7.9-6.1C.9 16.4 0 20.100 0 24s.9 7.600 2.600 10.800l7.900-6.100z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.100 15.900-5.800l-7.400-5.700c-2.100 1.400-4.800 2.300-8.500 2.300-6.300 0-11.600-4.100-13.500-9.800l-7.900 6.100C6.500 42.600 14.600 48 24 48z" />
    </svg>
  );
}

export function AuthComponent() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Watch login state
  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Close dropdown on outside click / Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  // Auto-hide error after a few seconds
  useEffect(() => {
    if (!error) return;
    const id = window.setTimeout(() => setError(null), 4000);
    return () => window.clearTimeout(id);
  }, [error]);

  const handleSignIn = async () => {
    if (!auth) {
      setError('Authentication is currently unavailable.');
      return;
    }
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      setError(null);
    } catch (err) {
      console.error('Sign-in failed: ', err);
      setError('Failed to sign in with Google.');
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      setMenuOpen(false);
      setError(null);
    } catch (err) {
      console.error('Sign-out failed: ', err);
      setError('Failed to sign out.');
    }
  };

  if (loading) {
    // Reserve space so the header doesn't jump
    return <div className="w-9 h-9 shrink-0" aria-hidden="true" />;
  }

  const displayName = user?.displayName || 'User';
  const firstName = displayName.split(' ')[0];
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div ref={rootRef} className="relative shrink-0">
      {user ? (
        <>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Account menu"
            className="flex items-center gap-2 pl-1 pr-1 sm:pr-3 py-1 rounded-full border transition-colors hover:border-[var(--ac)]"
            style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
          >
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt=""
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover"
              />
            ) : (
              <span
                className="w-7 h-7 rounded-full grid place-items-center text-[0.8rem] font-semibold"
                style={{ backgroundColor: 'var(--ac2)', color: 'var(--ac)' }}
              >
                {initial}
              </span>
            )}
            <span className="hidden sm:inline text-[0.88rem] font-semibold max-w-[110px] truncate">
              {firstName}
            </span>
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-[calc(100%+8px)] w-64 rounded-xl border p-3 shadow-xl z-30"
              style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
            >
              <div className="flex items-center gap-3 pb-3 border-b" style={{ borderColor: 'var(--bd)' }}>
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <span
                    className="w-10 h-10 rounded-full grid place-items-center font-semibold"
                    style={{ backgroundColor: 'var(--ac2)', color: 'var(--ac)' }}
                  >
                    {initial}
                  </span>
                )}
                <div className="min-w-0 text-left">
                  <div className="font-semibold truncate">{displayName}</div>
                  <div className="text-[0.78rem] truncate" style={{ color: 'var(--mu)' }}>
                    {user.email}
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="menuitem"
                onClick={handleSignOut}
                className="mt-3 w-full px-3 py-2 rounded-[10px] font-semibold border transition-colors hover:border-[var(--ac)]"
                style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
              >
                Sign out
              </button>
            </div>
          )}
        </>
      ) : (
        <button
          type="button"
          onClick={handleSignIn}
          aria-label="Sign in with Google"
          className="flex items-center gap-2 px-3 py-2 rounded-[10px] font-semibold border transition-colors hover:border-[var(--ac)] whitespace-nowrap"
          style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
        >
          <GoogleIcon />
          <span className="hidden sm:inline">Sign in</span>
        </button>
      )}

      {error && (
        <div
          role="alert"
          className="absolute right-0 top-[calc(100%+8px)] w-56 px-3 py-2 rounded-xl text-[0.82rem] shadow-xl z-30"
          style={{ backgroundColor: 'var(--tx)', color: 'var(--bg)' }}
        >
          {error}
        </div>
      )}
    </div>
  );
}