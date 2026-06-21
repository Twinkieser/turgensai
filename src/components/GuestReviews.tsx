import React, { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../hooks/useTranslation';
import { Star, MessageSquare, Trash2, Calendar, ShieldCheck, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Review {
  id: string;
  userId: string;
  accommodationId: string;
  rating: number;
  comment: string;
  userName: string;
  createdAt: any;
}

interface GuestReviewsProps {
  accommodationId: string;
}

const dict = {
  en: {
    reviews: "Guest Trust & Reviews",
    rating: "Overall Rating",
    verified: "Verified Stay",
    noReviews: "No reviews yet for this accommodation. Be the first to share your magic moment!",
    signIn: "Sign in with Google to post a verified review",
    submit: "Post Verified Review",
    ratingRequired: "Please select at least 1 star before posting.",
    commentRequired: "Please write a comment.",
    placeholder: "What made your stay special? Share details about the service, scenic views, or features...",
    by: "by",
    anonymous: "Anonymous",
    writeReview: "Share Your Experience",
    stars: "stars",
    errorAdd: "Could not publish your review. Please try again.",
    average: "Average Score",
    from: "Based on {{count}} real verified stays",
    characterCount: "characters",
    deleteConfirm: "Review deleted successfully",
    charactersLeft: "characters typical",
    ratingDistribution: "Rating distribution",
  },
  ru: {
    reviews: "Отзывы и Доверие Гостей",
    rating: "Общий Рейтинг",
    verified: "Проверенный Гость",
    noReviews: "Отзывов об этом домике еще нет. Станьте первым, кто поделится своими впечатлениями!",
    signIn: "Войдите через Google, чтобы оставить проверенный отзыв",
    submit: "Опубликовать отзыв",
    ratingRequired: "Пожалуйста, выберите оценку (хотя бы 1 звезду).",
    commentRequired: "Пожалуйста, напишите текст отзыва.",
    placeholder: "Что сделало ваш отдых особенным? Расскажите о сервисе, видах, удобствах...",
    by: "от",
    anonymous: "Аноним",
    writeReview: "Поделитесь вашим опытом",
    stars: "звезд",
    errorAdd: "Не удалось опубликовать отзыв. Пожалуйста, попробуйте еще раз.",
    average: "Средняя оценка",
    from: "На основе {{count}} реальных посещений",
    characterCount: "символов",
    deleteConfirm: "Отзыв успешно удален",
    charactersLeft: "символов осталось",
    ratingDistribution: "Распределение оценок",
  },
  kz: {
    reviews: "Қонақтардың Пікірлері мен Сенімі",
    rating: "Жалпы Рейтинг",
    verified: "Расталған Қонақ",
    noReviews: "Бұл орынға әлі пікір қалдырылмаған. Алғашқы болып әсеріңізбен бөлісіңіз!",
    signIn: "Тексерілген пікір қалдыру үшін Google арқылы кіріңіз",
    submit: "Пікірді жариялау",
    ratingRequired: "Кем дегенде 1 жұлдызды таңдаңыз.",
    commentRequired: "Пікір мәтінін жазыңыз.",
    placeholder: "Демалысыңызды не ерекше етті? Қызмет көрсету, көріністер, ыңғайлылық туралы айтыңыз...",
    by: "кімнен",
    anonymous: "Аноним",
    writeReview: "Өз әсеріңізбен бөлісіңіз",
    stars: "жұлдыздар",
    errorAdd: "Пікірді жариялау мүмкін болмады. Қайта көріңіз.",
    average: "Орташа баға",
    from: "{{count}} нақты расталған қонақтар негізінде",
    characterCount: "таңба",
    deleteConfirm: "Пікір сәтті жойылды",
    charactersLeft: "таңба қалды",
    ratingDistribution: "Бағалау жиілігі",
  }
};

export default function GuestReviews({ accommodationId }: GuestReviewsProps) {
  const { lang } = useTranslation();
  const { user, login } = useAuth();
  
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form hooks
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  
  const tLocal = (key: keyof typeof dict['en'], params?: Record<string, any>) => {
    let str = dict[lang]?.[key] || dict['ru'][key] || String(key);
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        str = str.replace(`{{${k}}}`, String(v));
      });
    }
    return str;
  };

  // Real-time listener for reviews
  useEffect(() => {
    setLoading(true);
    const reviewsRef = collection(db, 'reviews');
    const q = query(
      reviewsRef, 
      where('accommodationId', '==', accommodationId), 
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q, 
      (snapshot) => {
        const fetched = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Review[];
        setReviews(fetched);
        setLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `reviews/${accommodationId}`);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [accommodationId]);

  // Aggregate stats
  const totalReviewsCount = reviews.length;
  const averageRating = totalReviewsCount > 0 
    ? parseFloat((reviews.reduce((acc, curr) => acc + curr.rating, 0) / totalReviewsCount).toFixed(1))
    : 0;

  // Rating breakdown counts (5 down to 1)
  const distribution = [5, 4, 3, 2, 1].map(stars => {
    const count = reviews.filter(r => r.rating === stars).length;
    const percentage = totalReviewsCount > 0 ? Math.round((count / totalReviewsCount) * 100) : 0;
    return { stars, count, percentage };
  });

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (rating === 0) {
      setFormError(tLocal('ratingRequired'));
      return;
    }
    if (!comment.trim()) {
      setFormError(tLocal('commentRequired'));
      return;
    }

    setFormError("");
    setSubmitting(true);

    try {
      const reviewPayload = {
        accommodationId,
        rating,
        comment: comment.trim(),
        userId: user.uid,
        userName: user.displayName || user.email?.split('@')[0] || tLocal('anonymous'),
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'reviews'), reviewPayload);
      
      // Reset form
      setRating(0);
      setComment("");
    } catch (err) {
      console.error(err);
      setFormError(tLocal('errorAdd'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!window.confirm(lang === 'ru' ? 'Вы уверены, что хотите удалить этот отзыв?' : lang === 'kz' ? 'Бұл пікірді жойғыңыз келе ме?' : 'Are you sure you want to delete this review?')) return;
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
    }
  };

  const formatDate = (createdAt: any) => {
    if (!createdAt) return "";
    try {
      const date = createdAt.toDate ? createdAt.toDate() : new Date(createdAt);
      return date.toLocaleDateString(lang === 'ru' ? 'ru-RU' : lang === 'kz' ? 'kk-KZ' : 'en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return "";
    }
  };

  return (
    <div className="space-y-12">
      {/* Title with verified stats */}
      <div className="flex border-t border-resort-dark/10 pt-12 items-center justify-between">
        <h3 className="text-2xl md:text-3xl font-serif text-resort-dark tracking-tight flex items-center space-x-3">
          <MessageSquare className="text-resort-gold w-6 h-6 stroke-[1.5]" />
          <span>{tLocal('reviews')}</span>
        </h3>
        {totalReviewsCount > 0 && (
          <div className="flex items-center space-x-1 bg-green-50 text-green-700 px-3 py-1.5 rounded-full border border-green-100 text-[10px] md:text-xs font-bold uppercase tracking-wider">
            <ShieldCheck size={14} className="stroke-[2.5]" />
            <span>100% {tLocal('verified')}</span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-10">
          <div className="w-6 h-6 border-2 border-resort-gold border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Main Stats Left Panel */}
          <div className="bg-resort-cream/40 rounded-[30px] p-6 border border-resort-dark/5 flex flex-col justify-between space-y-6">
            <div>
              <p className="text-[10px] uppercase font-bold text-resort-dark/40 tracking-widest">{tLocal('average')}</p>
              <div className="flex items-baseline space-x-2 mt-2">
                <span className="text-5xl md:text-6xl font-serif text-resort-dark font-semibold">
                  {totalReviewsCount > 0 ? averageRating : "0.0"}
                </span>
                <span className="text-lg text-resort-dark/40">/ 5</span>
              </div>
              
              {/* Star icons banner */}
              <div className="flex items-center space-x-1 mt-3">
                {[...Array(5)].map((_, i) => {
                  const filled = totalReviewsCount > 0 ? (i + 1 <= Math.round(averageRating)) : false;
                  return (
                    <Star 
                      key={i} 
                      className={`w-5 h-5 ${filled ? 'fill-resort-gold text-resort-gold' : 'text-resort-dark/10'}`} 
                    />
                  );
                })}
              </div>
              <p className="text-xs text-resort-dark/50 font-normal mt-4">
                {tLocal('from', { count: totalReviewsCount })}
              </p>
            </div>

            {/* Distribution metrics listing */}
            <div className="space-y-2 border-t border-resort-dark/5 pt-5">
              <p className="text-[10px] uppercase font-bold text-resort-dark/40 tracking-widest mb-1">{tLocal('ratingDistribution')}</p>
              {distribution.map(({ stars, percentage, count }) => (
                <div key={stars} className="flex items-center text-xs text-resort-dark/65 space-x-3">
                  <span className="w-3 font-semibold text-right">{stars}</span>
                  <Star className="w-3 h-3 text-resort-gold fill-resort-gold" />
                  <div className="flex-grow bg-resort-dark/5 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-resort-gold h-full rounded-full transition-all duration-500" 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-resort-dark/40 text-[10px] font-medium">{percentage}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* List of Reviews & Feedback form in the rest columns */}
          <div className="md:col-span-2 space-y-10">
            {/* Reviews List */}
            <div className="space-y-6">
              {reviews.length === 0 ? (
                <div className="text-center py-12 px-6 rounded-3xl border border-dashed border-resort-dark/10 bg-white/50">
                  <p className="text-sm text-resort-dark/60 italic font-light">
                    {tLocal('noReviews')}
                  </p>
                </div>
              ) : (
                <div className="space-y-5 max-h-[500px] overflow-y-auto pr-2 custom-list-scrollbar">
                  <AnimatePresence initial={false}>
                    {reviews.map((review) => (
                      <motion.div
                        key={review.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-white rounded-3xl p-5 border border-resort-dark/5 shadow-sm space-y-3 relative group"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-full bg-resort-cream flex items-center justify-center border border-resort-dark/5 text-resort-dark">
                              <User size={18} className="stroke-[1.5]" />
                            </div>
                            <div>
                              <div className="flex items-center space-x-2">
                                <h4 className="text-xs font-extrabold uppercase tracking-wide text-resort-dark leading-tight">{review.userName}</h4>
                                <span className="bg-resort-gold/10 text-resort-gold text-[8px] font-extrabold uppercase tracking-widest px-1.5 py-0.5 rounded-md">
                                  {tLocal('verified')}
                                </span>
                              </div>
                              <div className="flex items-center space-x-1 mt-1 text-resort-dark/40 text-[10px] font-medium">
                                <Calendar size={11} />
                                <span>{formatDate(review.createdAt)}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-1.5">
                            {/* Stars rating badges */}
                            <div className="flex items-center space-x-0.5">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`w-3.5 h-3.5 ${i + 1 <= review.rating ? 'fill-resort-gold text-resort-gold' : 'text-resort-dark/10'}`} 
                                />
                              ))}
                            </div>

                            {/* Trash button if owner */}
                            {user && review.userId === user.uid && (
                              <button
                                onClick={() => handleDeleteReview(review.id)}
                                className="p-1 px-1.5 rounded-full text-resort-dark/30 hover:text-red-500 hover:bg-red-50 transition-colors ml-2 cursor-pointer touch-target-review"
                                title="Delete Review"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        </div>

                        <p className="text-sm text-resort-dark/75 font-normal leading-relaxed pl-1 whitespace-pre-line">
                          {review.comment}
                        </p>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Posting feedback form section */}
            <div className="bg-resort-cream/20 rounded-[35px] p-6 md:p-8 border border-resort-dark/5">
              <h4 className="font-serif text-lg text-resort-dark mb-4">{tLocal('writeReview')}</h4>
              
              {!user ? (
                <div className="bg-white rounded-3xl p-6 border border-resort-dark/5 text-center space-y-4 shadow-sm">
                  <p className="text-xs text-resort-dark/65 font-medium leading-relaxed">
                    {tLocal('signIn')}
                  </p>
                  <button
                    onClick={login}
                    className="mx-auto flex items-center space-x-2 bg-resort-dark text-white text-[11px] font-extrabold uppercase tracking-widest px-6 py-3.5 rounded-full hover:bg-resort-gold active:scale-95 transition-all shadow-md cursor-pointer"
                  >
                    <span>Google Sign In</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-5">
                  {formError && (
                    <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs font-bold border border-red-100">
                      ⚠️ {formError}
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-resort-dark/50 block">Your Rating</label>
                    <div className="flex items-center space-x-1.5">
                      {[1, 2, 3, 4, 5].map((starValue) => {
                        const active = hoverRating ? (starValue <= hoverRating) : (starValue <= rating);
                        return (
                          <button
                            key={starValue}
                            type="button"
                            onClick={() => setRating(starValue)}
                            onMouseEnter={() => setHoverRating(starValue)}
                            onMouseLeave={() => setHoverRating(0)}
                            className="p-1 cursor-pointer transition-transform hover:scale-115 text-resort-dark/10"
                            style={{ minWidth: 44, minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }} // Beautiful 44px touch targets!
                          >
                            <Star 
                              className={`w-8 h-8 transition-colors ${active ? 'fill-resort-gold text-resort-gold' : 'text-resort-dark/20'}`} 
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-resort-dark/50 block flex justify-between">
                      <span>{tLocal('writeReview')}</span>
                      <span className={`${comment.length > 950 ? 'text-red-500 font-bold' : 'text-resort-dark/40'}`}>
                        {comment.length} / 1000
                      </span>
                    </label>
                    <textarea
                      maxLength={1000}
                      rows={4}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder={tLocal('placeholder')}
                      className="w-full bg-white border border-resort-dark/10 rounded-2xl px-4 py-3 text-sm font-medium text-resort-dark focus:outline-none focus:ring-2 focus:ring-resort-gold/20 focus:border-resort-gold"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-resort-dark text-white py-4 rounded-2xl font-extrabold uppercase tracking-widest text-[11px] hover:bg-resort-gold active:scale-[0.98] transition-all shadow-md flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
                  >
                    <span>{submitting ? '...' : tLocal('submit')}</span>
                  </button>
                </form>
              )}
            </div>

          </div>

        </div>
      )}
    </div>
  );
}
