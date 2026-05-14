import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db, auth } from '../lib/firebase';
import { 
  doc, getDoc, collection, query, onSnapshot, 
  addDoc, deleteDoc, updateDoc, serverTimestamp, orderBy 
} from 'firebase/firestore';
import { Restaurant, Review, UserProfile, UserRole } from '../types';
import { Star, MapPin, Clock, Trash2, MessageSquare, Send, Camera, X, Utensils, MessageCircle, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface RestaurantDetailsProps {
  user: UserProfile | null;
}

export default function RestaurantDetails({ user }: RestaurantDetailsProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // New Review State
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Admin Reply State
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [adminReply, setAdminReply] = useState('');

  useEffect(() => {
    if (!id) return;

    // Fetch Restaurant
    const fetchRestaurant = async () => {
      const docRef = doc(db, 'restaurants', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setRestaurant({ id: docSnap.id, ...docSnap.data() } as Restaurant);
      } else {
        navigate('/');
      }
    };
    fetchRestaurant();

    // Subscribe to Reviews
    const q = query(collection(db, 'restaurants', id, 'reviews'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review));
      setReviews(docs);
      setLoading(false);
    });

    return unsubscribe;
  }, [id, navigate]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id || !restaurant) return;
    setIsSubmitting(true);

    try {
      const photos = photoUrl ? [photoUrl] : [];
      await addDoc(collection(db, 'restaurants', id, 'reviews'), {
        restaurantId: id,
        userId: user.uid,
        userName: user.displayName,
        rating,
        comment,
        photos,
        createdAt: serverTimestamp()
      });

      // Update avg rating (simple version)
      const newReviewCount = restaurant.reviewCount + 1;
      const newAvgRating = (restaurant.rating * restaurant.reviewCount + rating) / newReviewCount;

      await updateDoc(doc(db, 'restaurants', id), {
        rating: newAvgRating,
        reviewCount: newReviewCount
      });

      setComment('');
      setPhotoUrl('');
      setRating(5);
    } catch (error) {
      console.error("Error adding review:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminComment = async (reviewId: string) => {
    if (!id || !user || user.role !== UserRole.ADMIN) return;
    try {
      await updateDoc(doc(db, 'restaurants', id, 'reviews', reviewId), {
        adminComment: adminReply
      });
      setReplyingTo(null);
      setAdminReply('');
    } catch (error) {
      console.error("Error updating admin comment:", error);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!id || !user || !restaurant) return;
    if (!window.confirm("Are you sure you want to delete this review?")) return;

    try {
      const reviewToDelete = reviews.find(r => r.id === reviewId);
      if (!reviewToDelete) return;

      await deleteDoc(doc(db, 'restaurants', id, 'reviews', reviewId));

      // Re-calculate rating (roughly)
      const newReviewCount = Math.max(0, restaurant.reviewCount - 1);
      const newAverage = newReviewCount > 0 
        ? (restaurant.rating * restaurant.reviewCount - reviewToDelete.rating) / newReviewCount
        : 0;

      await updateDoc(doc(db, 'restaurants', id), {
        rating: newAverage,
        reviewCount: newReviewCount
      });
    } catch (error) {
      console.error("Error deleting review:", error);
    }
  };

  const handleDeleteRestaurant = async () => {
    if (!id || !user) return;
    if (!window.confirm("Remove this item from the signature menu?")) return;

    try {
      await deleteDoc(doc(db, 'restaurants', id));
      navigate('/');
    } catch (error) {
      console.error("Error deleting restaurant:", error);
    }
  };

  if (loading || !restaurant) {
    return <div className="h-96 flex items-center justify-center font-serif text-2xl animate-pulse">Gathering details...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
        <div>
          <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase tracking-widest mb-2">
            <Utensils className="w-4 h-4 fill-blue-600" />
            <span>Rat Millo Signature Dish</span>
          </div>
          <h1 className="text-4xl font-extrabold text-slate-800">{restaurant.name}</h1>
          <div className="flex items-center gap-2 mt-2 text-slate-500 font-medium italic">
            <span>Part of the Rat Millo Exclusive Menu</span>
          </div>
        </div>
        {user?.role === UserRole.ADMIN && (
          <button
            onClick={handleDeleteRestaurant}
            className="bg-red-50 text-red-600 px-4 py-2 rounded-lg font-bold text-sm hover:bg-red-100 transition-colors border border-red-100 flex items-center gap-2"
          >
            <Trash2 size={16} />
            <span>Remove Listing</span>
          </button>
        )}
      </div>

      {/* Hero / Cover */}
      <div className="relative h-[480px] rounded-2xl overflow-hidden shadow-xl border border-slate-200">
        <img 
          src={restaurant.imageUrl} 
          alt={restaurant.name}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
        <div className="absolute bottom-8 left-8 flex items-center gap-4">
          <div className="bg-white/95 backdrop-blur px-5 py-3 rounded-xl shadow-lg border border-slate-200 text-center">
            <div className="text-3xl font-extrabold text-slate-800 leading-none">{restaurant.rating.toFixed(1)}</div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Avg Rating</div>
          </div>
          <div className="bg-white/95 backdrop-blur px-5 py-3 rounded-xl shadow-lg border border-slate-200 text-center">
            <div className="text-3xl font-extrabold text-slate-800 leading-none">{restaurant.reviewCount}</div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Total reviews</div>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* About Section */}
          <section className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
              About this Dish
            </h2>
            <p className="text-slate-600 leading-relaxed font-medium text-lg italic bg-slate-50 p-6 rounded-xl border border-slate-100">
              "{restaurant.description}"
            </p>
          </section>

          {/* Feedback list */}
          <section className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-2xl font-bold text-slate-800">Community Reviews</h2>
              <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide">
                {reviews.length} Feedbacks
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {reviews.map((rev) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={rev.id} 
                  className="bg-white px-8 py-7 rounded-2xl border border-slate-200 shadow-sm group relative"
                >
                  <div className="flex justify-between items-start mb-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center font-extrabold text-slate-600 text-xl shadow-inner">
                        {rev.userName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 leading-none mb-1">{rev.userName}</p>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map(s => (
                            <Star 
                              key={s} 
                              size={12} 
                              className={s <= rev.rating ? 'text-yellow-500 fill-yellow-500' : 'text-slate-200'} 
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    { (user?.role === UserRole.ADMIN || user?.uid === rev.userId) && (
                      <button 
                        onClick={() => handleDeleteReview(rev.id)}
                        className="p-2 bg-slate-50 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all rounded-lg opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                  <p className="text-slate-600 leading-relaxed font-medium mb-6 px-1">
                    {rev.comment}
                  </p>

                  {/* Admin Comment Section */}
                  {rev.adminComment ? (
                    <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-5 mb-6 relative">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="bg-blue-600 p-1 rounded-md">
                          <ShieldCheck size={14} className="text-white" />
                        </div>
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-600">Official Admin Response</span>
                      </div>
                      <p className="text-slate-700 text-sm italic font-medium leading-relaxed">
                        "{rev.adminComment}"
                      </p>
                      {user?.role === UserRole.ADMIN && replyingTo !== rev.id && (
                        <button 
                          onClick={() => {
                            setReplyingTo(rev.id);
                            setAdminReply(rev.adminComment || '');
                          }}
                          className="absolute top-4 right-4 text-[10px] font-bold text-blue-400 hover:text-blue-600 underline"
                        >
                          Edit Response
                        </button>
                      )}
                    </div>
                  ) : (
                    user?.role === UserRole.ADMIN && replyingTo !== rev.id && (
                      <button 
                        onClick={() => setReplyingTo(rev.id)}
                        className="mb-6 flex items-center gap-2 text-xs font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        <MessageCircle size={14} />
                        Official Comment
                      </button>
                    )
                  )}

                  {/* Inline Admin Reply Input */}
                  {replyingTo === rev.id && (
                    <div className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <textarea
                        value={adminReply}
                        onChange={(e) => setAdminReply(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg p-3 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none h-24 mb-3"
                        placeholder="Type official admin response..."
                      />
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleAdminComment(rev.id)}
                          className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-blue-700 transition-colors"
                        >
                          Save Comment
                        </button>
                        <button 
                          onClick={() => {
                            setReplyingTo(null);
                            setAdminReply('');
                          }}
                          className="bg-white border border-slate-200 text-slate-500 px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-slate-100 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                  
                  {rev.photos && rev.photos.length > 0 && (
                    <div className="flex gap-3 overflow-x-auto pb-2 mb-4">
                      {rev.photos.map((p, i) => (
                        <div key={i} className="shrink-0 w-40 h-40 rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                          <img 
                            src={p} 
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" 
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-auto pt-6 border-t border-slate-100">
                    <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-widest">
                      <Clock size={12} />
                      <span>{rev.createdAt?.toDate().toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                    </div>
                    {user?.role === UserRole.ADMIN && (
                      <span className="text-[9px] bg-slate-900 text-white px-2 py-0.5 rounded font-bold uppercase tracking-tighter">ID: {rev.userId}</span>
                    )}
                  </div>
                </motion.div>
              ))}

              {reviews.length === 0 && (
                <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
                  <MessageSquare className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                  <p className="text-slate-400 font-bold text-lg">No reviews yet. Be the first to rate!</p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Sidebar Actions */}
        <div className="space-y-6">
          {user ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xl sticky top-24">
              <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Send className="text-blue-600" size={20} />
                Leave a Review
              </h3>
              <form onSubmit={handleSubmitReview} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-3 ml-1">Rating Value</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRating(s)}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all font-extrabold border ${
                          s <= rating 
                            ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-600/30' 
                            : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-3 ml-1">Your Honest Feedback</label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full px-4 py-4 bg-slate-50 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all h-36 resize-none font-medium text-sm"
                    placeholder="Describe your dining experience..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-3 ml-1">Attach Photo URL</label>
                  <div className="relative">
                    <Camera className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input
                      type="url"
                      value={photoUrl}
                      onChange={(e) => setPhotoUrl(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm font-medium"
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || !comment}
                  className="w-full py-4 bg-blue-600 text-white rounded-xl font-extrabold hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
                >
                  <Send size={18} />
                  {isSubmitting ? 'Submitting...' : 'Post Review'}
                </button>
              </form>
            </div>
          ) : (
            <div className="bg-slate-900 p-10 rounded-2xl text-white text-center sticky top-24 shadow-2xl">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl border-4 border-slate-800">
                <Utensils size={32} />
              </div>
              <h3 className="text-2xl font-bold mb-4">Want to Review?</h3>
              <p className="text-slate-400 mb-8 font-medium leading-relaxed">Join our community to share your honest reviews and food photography.</p>
              <button
                onClick={() => navigate('/login')}
                className="w-full py-4 bg-white text-slate-900 rounded-xl font-extrabold hover:bg-slate-100 transition-all shadow-lg"
              >
                Sign In Now
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
