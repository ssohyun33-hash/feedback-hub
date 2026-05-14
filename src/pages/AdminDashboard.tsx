import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, onSnapshot, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { UserProfile, UserRole } from '../types';
import { Users, Trash2, Shield, User, Search, Settings2, MoreVertical } from 'lucide-react';
import { motion } from 'motion/react';

export default function AdminDashboard() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
      setUsers(docs);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const handleToggleAdmin = async (userId: string, currentRole: UserRole) => {
    if (!window.confirm("Change user permissions?")) return;
    try {
      const newRole = currentRole === UserRole.ADMIN ? UserRole.USER : UserRole.ADMIN;
      await updateDoc(doc(db, 'users', userId), { role: newRole });
    } catch (error) {
      console.error("Error managing user:", error);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm("DANGER: This will delete the user profile from the database. (Note: Auth account remains until deleted from Console)")) return;
    try {
      await deleteDoc(doc(db, 'users', userId));
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const filteredUsers = users.filter(u => 
    u.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
        <div>
          <div className="flex items-center gap-2 mb-2 text-blue-600 font-bold text-xs uppercase tracking-widest">
            <Shield className="w-4 h-4" />
            <span>Admin Management Environment</span>
          </div>
          <h1 className="text-4xl font-extrabold text-slate-800">Master Controls</h1>
        </div>
        
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Filter by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12 pr-4 py-3.5 bg-white rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none w-full md:w-96 transition-all font-medium text-sm shadow-sm"
          />
        </div>
      </header>

      {/* Stats Cluster */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl border border-slate-800 relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform duration-500">
            <Users size={120} />
          </div>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-2 flex items-center gap-2">
            <div className="w-1 h-1 bg-blue-500 rounded-full" />
            Registered Accounts
          </p>
          <div className="text-5xl font-extrabold tracking-tight">{users.length}</div>
        </div>
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mb-2 flex items-center gap-2">
            <div className="w-1 h-1 bg-orange-500 rounded-full" />
            Privileged Roles
          </p>
          <div className="text-5xl font-extrabold text-slate-800 tracking-tight">{users.filter(u => u.role === UserRole.ADMIN).length}</div>
        </div>
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mb-2 flex items-center gap-2">
            <div className="w-1 h-1 bg-green-500 rounded-full" />
            System Status
          </p>
          <div className="flex items-center gap-3">
            <div className="text-4xl font-extrabold text-slate-800 tracking-tight">Active</div>
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse mt-1" />
          </div>
        </div>
      </div>

      {/* Users Database Visual */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-8">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest text-slate-500">Identity</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest text-slate-500 hidden sm:table-cell">Contact info</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest text-slate-500">Privilege Level</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest text-slate-500 text-right">System Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredUsers.map((u) => (
                <tr key={u.uid} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-extrabold border ${u.role === UserRole.ADMIN ? 'bg-blue-600 border-blue-700 text-white shadow-md' : 'bg-slate-100 border-slate-200 text-slate-500'}`}>
                        {u.displayName.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-slate-800">{u.displayName}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 hidden sm:table-cell">
                    <span className="text-slate-400 group-hover:text-slate-600 transition-colors">{u.email}</span>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-widest border ${u.role === UserRole.ADMIN ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-slate-50 text-slate-500 border-slate-100'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleToggleAdmin(u.uid, u.role)}
                        className={`p-2 rounded-lg transition-all border ${u.role === UserRole.ADMIN ? 'bg-orange-50 text-orange-600 border-orange-100 hover:bg-orange-100' : 'bg-slate-50 text-slate-400 border-slate-100 hover:text-blue-600 hover:border-blue-200'}`}
                        title={u.role === UserRole.ADMIN ? "Demote to User" : "Promote to Admin"}
                      >
                        <Settings2 size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u.uid)}
                        className="p-2 bg-slate-50 text-slate-400 border border-slate-100 hover:bg-red-50 hover:text-red-500 hover:border-red-200 rounded-lg transition-all"
                        title="Evict User"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredUsers.length === 0 && (
          <div className="py-24 text-center">
            <Search className="mx-auto h-12 w-12 text-slate-100 mb-4" />
            <p className="text-slate-400 font-bold text-lg">No matching records located.</p>
          </div>
        )}
      </div>
    </div>
  );
}
