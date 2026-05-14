/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from './lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import { UserProfile, UserRole } from './types';

// Components
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import RestaurantDetails from './pages/RestaurantDetails';
import AdminDashboard from './pages/AdminDashboard';
import LoadingScreen from './components/LoadingScreen';

export default function App() {
  const [user, loading] = useAuthState(auth);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    async function checkSession() {
      setProfileLoading(true);
      try {
        // First try our own session
        const sessRes = await fetch('/api/auth/me');
        if (sessRes.ok) {
          const sessData = await sessRes.json();
          if (sessData.user) {
            setUserProfile(sessData.user);
            setProfileLoading(false);
            return;
          }
        }

        // Fallback to Firebase
        if (user) {
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setUserProfile({ uid: user.uid, ...docSnap.data() } as UserProfile);
          }
        } else {
          setUserProfile(null);
        }
      } catch (error) {
        console.error("Session check error:", error);
      } finally {
        setProfileLoading(false);
      }
    }
    checkSession();
  }, [user]);

  if ((loading && !userProfile) || (profileLoading && !userProfile)) {
    return <LoadingScreen />;
  }

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white flex flex-col">
        <Navbar user={userProfile} />
        <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-10">
          <Routes>
            <Route path="/" element={<HomePage user={userProfile} />} />
            <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/" />} />
            <Route path="/signup" element={!user ? <SignupPage /> : <Navigate to="/" />} />
            <Route path="/restaurant/:id" element={<RestaurantDetails user={userProfile} />} />
            <Route 
              path="/admin" 
              element={userProfile?.role === UserRole.ADMIN ? <AdminDashboard /> : <Navigate to="/" />} 
            />
          </Routes>
        </main>
        <footer className="py-10 border-t border-slate-200 text-center text-slate-400 text-xs font-bold uppercase tracking-widest bg-white">
          &copy; {new Date().getFullYear()} Rat Millo Intelligence Systems &bull; Professional Edition
        </footer>
      </div>
    </Router>
  );
}
