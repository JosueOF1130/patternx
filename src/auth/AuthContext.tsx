import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

// Keep this shape the same when you swap in Firebase, so no view has to change.
export type AppUser = { uid: string; email: string };

type AuthState = {
  user: AppUser | null;
  loading: boolean; // true until we know if someone is signed in
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  isAdmin?: boolean; // TODO: read from the profile doc's role field
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO(firebase): replace with onAuthStateChanged(auth, (fbUser) => {
    //   setUser(fbUser ? { uid: fbUser.uid, email: fbUser.email! } : null);
    //   setLoading(false);
    // }) and return its unsubscribe.
    setLoading(false);
  }, []);

  // TODO(firebase): signInWithEmailAndPassword(auth, email, password)
  async function signIn(email: string, _password: string) {
    setUser({ uid: "mock-uid", email });
  }

  // TODO(firebase): createUserWithEmailAndPassword(auth, email, password)
  async function signUp(email: string, _password: string) {
    setUser({ uid: "mock-uid", email });
  }

  // TODO(firebase): firebaseSignOut(auth)
  async function signOut() {
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}