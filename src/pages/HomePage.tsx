import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, onSnapshot, addDoc, orderBy } from 'firebase/firestore';
import { Restaurant, UserProfile, UserRole } from '../types';
import { Link } from 'react-router-dom';
import { Plus, Star, MapPin, Search, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HomePageProps {
  user: UserProfile | null;
}

export default function HomePage({ user }: HomePageProps) {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Restaurant State
  const [newName, setNewName] = useState('');
  const [newAddr, setNewAddr] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newImage, setNewImage] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'restaurants'), orderBy('name'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Restaurant));
      setRestaurants(docs);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const handleAddRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      await addDoc(collection(db, 'restaurants'), {
        name: newName,
        address: newAddr,
        description: newDesc,
        imageUrl: newImage || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=60',
        rating: 0,
        reviewCount: 0,
        createdBy: user.uid
      });
      setShowAddModal(false);
      setNewName('');
      setNewAddr('');
      setNewDesc('');
      setNewImage('');
    } catch (error) {
      console.error("Error adding restaurant:", error);
    }
  };

  const filteredRestaurants = restaurants.filter(r => 
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Hero / Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-2">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-800 mb-2">Signature Highlights</h1>
          <p className="text-slate-500 max-w-md text-lg font-medium leading-tight">
            Explore the legendary tastes of Rat Millo. Rate our signature dishes and share your experience.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Filter menu..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 pr-4 py-3.5 bg-white rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none w-full md:w-80 transition-all font-medium text-sm shadow-sm"
            />
          </div>
          {user?.role === UserRole.ADMIN && (
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 text-white px-4 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-md shadow-blue-500/20"
            >
              <Plus size={20} />
              <span>Add Menu Item</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-white rounded-2xl h-80 animate-pulse border border-slate-100" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRestaurants.map((res) => (
            <Link 
              key={res.id} 
              to={`/restaurant/${res.id}`}
              className="group bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
            >
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img 
                  src={res.imageUrl} 
                  alt={res.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm">
                  <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                  <span className="font-bold text-xs text-slate-800">{res.rating > 0 ? res.rating.toFixed(1) : 'New'}</span>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-bold text-lg text-slate-800 group-hover:text-blue-600 transition-colors">{res.name}</h4>
                  <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">Active</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-4 font-medium italic">
                  <Utensils size={14} className="text-blue-400" />
                  <span className="truncate">{res.address || "Signature Main"}</span>
                </div>
                <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">({res.reviewCount} reviews)</span>
                  <div className="flex gap-2">
                    <div className="py-1.5 px-4 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                      View Details
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredRestaurants.length === 0 && (
        <div className="py-32 text-center bg-white rounded-3xl border border-dashed border-slate-300">
          <p className="text-slate-400 font-bold text-lg italic">No results match your current criteria.</p>
        </div>
      )}

      {/* Add Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="relative bg-white w-full max-w-lg rounded-2xl p-8 shadow-2xl border border-slate-200"
            >
              <h2 className="text-2xl font-bold mb-6 text-slate-800">Add Dish to Menu</h2>
              <form onSubmit={handleAddRestaurant} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2 ml-1">Dish Name</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                    placeholder="e.g. Gourmet Garden"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2 ml-1">Menu Section (e.g. Mains, Sides)</label>
                  <input
                    type="text"
                    value={newAddr}
                    onChange={(e) => setNewAddr(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                    placeholder="e.g. Mains"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2 ml-1">Brief Overview</label>
                  <textarea
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all h-24 resize-none font-medium"
                    placeholder="What makes this place special?"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2 ml-1">Cover Image URL</label>
                  <input
                    type="url"
                    value={newImage}
                    onChange={(e) => setNewImage(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 py-3 font-bold text-slate-400 hover:text-slate-600 transition-colors text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-500/10 text-sm"
                  >
                    Create Listing
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
