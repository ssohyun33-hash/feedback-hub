import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { UserRole } from '../types';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isCaptchaVerified, setIsCaptchaVerified] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCaptchaVerified) {
      setError('Please verify you are not a robot.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (response.ok) {
        window.location.href = '/'; 
        return;
      }

      setError("Invalid credentials. Try 'admin' / 'rat123' for management access.");
    } catch (err: any) {
      setError("Authentication service unavailable. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 bg-white rounded-2xl p-10 shadow-2xl border border-slate-200">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Rat Millo Guest Access</h1>
        <p className="text-slate-500 font-medium italic">Sign in to rate our signature dishes.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-orange-50 text-orange-800 rounded-xl text-sm font-bold border border-orange-100 flex items-center gap-2">
          <ShieldCheck size={18} />
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-6">
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2 ml-1">Username or Email</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-slate-50 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
              placeholder="e.g. Guest"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2 ml-1">Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-12 pr-12 py-3.5 bg-slate-50 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* reCAPTCHA Mock Implementation */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 p-3 rounded-lg">
            <button
              type="button"
              onClick={() => setIsCaptchaVerified(!isCaptchaVerified)}
              className={`w-6 h-6 border-2 rounded transition-all flex items-center justify-center ${
                isCaptchaVerified ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 bg-white'
              }`}
            >
              {isCaptchaVerified && <CheckCircle2 size={16} />}
            </button>
            <span className="text-sm text-slate-600 font-bold">I'm not a robot</span>
            <div className="ml-auto flex flex-col items-center opacity-40 grayscale">
              <ShieldCheck className="text-blue-600 h-6 w-6" />
              <span className="text-[8px] font-extrabold uppercase">reCAPTCHA</span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-blue-600 text-white rounded-xl font-extrabold hover:bg-blue-700 transition-all disabled:opacity-50 shadow-lg shadow-blue-500/20"
        >
          {loading ? 'Authenticating...' : 'Sign In'}
        </button>
      </form>

      <div className="mt-10 text-center space-y-4">
        <p className="text-slate-500 text-sm font-medium">
          New to Rat Millo?{' '}
          <Link to="/signup" className="text-blue-600 font-bold hover:underline underline-offset-4">
            Register Account
          </Link>
        </p>
        <div className="pt-4 border-t border-slate-100">
          <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">
            Temporary Admin Access: use 'admin' / 'rat123'
          </p>
        </div>
      </div>
    </div>
  );
}
