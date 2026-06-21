import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';
import { SEED_DATA } from '../constants';
import { useTranslation } from '../hooks/useTranslation';
import { useAuth } from '../hooks/useAuth';
import { Check, Calendar as CalendarIcon, Users, MapPin, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import DatePicker from '../components/DatePicker';
import GuestReviews from '../components/GuestReviews';

export default function AccommodationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, lang } = useTranslation();
  const { user } = useAuth();
  
  const [accommodation, setAccommodation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState(0);
  
  // Helper to get local date string in YYYY-MM-DD format
  const getTodayString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Booking state
  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [guests, setGuests] = useState(1);
  const [isMobileBookSheetOpen, setIsMobileBookSheetOpen] = useState(false);

  const [bookingError, setBookingError] = useState("");
  const [headerRating, setHeaderRating] = useState({ rating: 4.9, count: 12 });

  useEffect(() => {
    if (!id) return;
    const q = query(collection(db, 'reviews'), where('accommodationId', '==', id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs;
      if (docs.length > 0) {
        const sum = docs.reduce((acc, curr) => acc + (curr.data().rating || 0), 0);
        setHeaderRating({
          rating: parseFloat((sum / docs.length).toFixed(1)),
          count: docs.length
        });
      } else {
        setHeaderRating({ rating: 5.0, count: 0 });
      }
    }, (err) => {
      console.warn("Reviews live rating sync error:", err);
    });
    return () => unsubscribe();
  }, [id]);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const docRef = doc(db, 'accommodations', id!);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setAccommodation({ id: docSnap.id, ...docSnap.data() });
        } else {
          // Fallback to seed data for demo
          const seed = SEED_DATA.find(s => s.id === id);
          if (seed) {
            setAccommodation(seed);
          } else {
            setAccommodation(null);
          }
        }
      } catch (err) {
        console.warn("Firestore fetch failed, falling back to seed data", err);
        const seed = SEED_DATA.find(s => s.id === id);
        if (seed) {
          setAccommodation(seed);
        } else {
          // Only throw if we don't have seed data either
          handleFirestoreError(err, OperationType.GET, `accommodations/${id}`);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const isCabin = accommodation?.type === 'a-frame';
  const timeWindow = isCabin ? "14:00 - 12:00" : "08:00 - 20:00";
  const priceUnit = isCabin ? "day" : "day"; // Keeping both as day per previous request, but we could change cabin to night if needed.

  const handleBook = () => {
    if (!selectedDate) {
      setBookingError(lang === 'ru' ? "Пожалуйста, выберите дату заезда" : lang === 'kz' ? "Күнді таңдаңыз" : "Please select a check-in date");
      // If we are on mobile, let's open the config sheet so they can select it
      setIsMobileBookSheetOpen(true);
      return;
    }
    
    setBookingError("");
    
    // Calculate checkout. If it's a cabin and standard stay, maybe it's next day? 
    // But user said 14:00 - 12am. 12am is midnight. So same day or next day?
    // Usually 12am is the very start of the next day.
    const checkIn = new Date(selectedDate);
    const checkOut = new Date(checkIn);
    if (isCabin) {
      // 14:00 to 12:00 next day is standard. 14:00 to 00:00 is same day.
      // Given user said "12am", which is 00:00.
      checkOut.setDate(checkOut.getDate() + 1);
    } else {
       checkOut.setDate(checkOut.getDate() + 1);
    }

    // Pass booking data to checkout
    navigate('/checkout', { 
      state: { 
        accommodationId: id,
        accommodationTitle: accommodation.title[lang],
        price: accommodation.price,
        checkIn: selectedDate,
        checkOut: checkOut.toISOString().split('T')[0],
        guests,
        timeWindow
      } 
    });
  };

  if (loading) return <div className="h-screen flex items-center justify-center font-serif text-3xl text-resort-dark">Loading Experience...</div>;
  if (!accommodation) return <div className="h-screen flex items-center justify-center">Stay not found.</div>;

  return (
    <div className="pt-24 pb-32 lg:pb-20 bg-white">
      {/* Gallery Section */}
      <section className="px-6 mb-12">
        <div className="max-w-7xl mx-auto">
          <div className="relative aspect-[21/9] rounded-[40px] overflow-hidden mb-4 group shadow-2xl">
            <img 
              src={accommodation.images[selectedImg]} 
              alt={accommodation.title[lang]} 
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-black/10" />
            
            <button 
              onClick={() => setSelectedImg(prev => (prev > 0 ? prev - 1 : accommodation.images.length - 1))}
              className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white hover:text-resort-dark transition-all opacity-0 group-hover:opacity-100"
            >
              <ChevronLeft />
            </button>
            <button 
              onClick={() => setSelectedImg(prev => (prev < accommodation.images.length - 1 ? prev + 1 : 0))}
              className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white hover:text-resort-dark transition-all opacity-0 group-hover:opacity-100"
            >
              <ChevronRight />
            </button>
          </div>
          <div className="flex space-x-4 overflow-x-auto pb-4 scrollbar-hide">
            {accommodation.images.map((img: string, i: number) => (
              <button 
                key={i} 
                onClick={() => setSelectedImg(i)}
                className={`w-32 aspect-video rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all ${selectedImg === i ? 'border-resort-gold scale-105' : 'border-transparent opacity-60'}`}
              >
                <img src={img} alt="thumb" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Content Section */}
      <section className="px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-16">
          {/* Left: Info */}
          <div className="lg:col-span-2 space-y-12">
            <div>
              <div className="flex items-center space-x-2 text-resort-gold uppercase tracking-widest text-xs font-bold mb-4">
                <MapPin className="w-3 h-3" />
                <span>Turgen Gorge, Sector A</span>
              </div>
              <h1 className="text-4xl md:text-6xl mb-6">{accommodation.title[lang]}</h1>
              <div className="flex items-center space-x-8 text-resort-dark/60 border-y border-resort-dark/10 py-6">
                <div className="flex items-center space-x-2">
                  <Users className="w-5 h-5 text-resort-gold" />
                  <span>Up to {accommodation.capacity} guests</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Star className="w-4 h-4 text-resort-gold fill-resort-gold" />
                  <span className="font-medium text-sm text-resort-dark">
                    {headerRating.rating} <span className="text-resort-dark/40 font-normal">({headerRating.count} {lang === 'ru' ? 'отзывов' : lang === 'kz' ? 'пікір' : 'reviews'})</span>
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-serif mb-6">Experience the nature</h3>
              <p className="text-resort-dark/70 text-lg font-light leading-relaxed">
                {accommodation.description[lang]}
              </p>
            </div>

            <div>
              <h3 className="text-2xl font-serif mb-8">{t('common.amenities')}</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6">
                {accommodation.amenities.map((amenity: string, i: number) => (
                  <div key={i} className="flex items-center space-x-3 text-resort-dark/70">
                    <div className="w-2 h-2 rounded-full bg-resort-gold" />
                    <span className="text-sm font-medium">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Real verified guest reviews and trust metrics */}
            <GuestReviews accommodationId={accommodation.id} />
          </div>

          {/* Right: Booking Card */}
          <div className="relative">
            <div className="sticky top-32 bg-resort-cream rounded-[40px] p-8 shadow-xl border border-resort-dark/5">
              <div className="mb-8">
                <span className="text-3xl font-medium">{accommodation.price.toLocaleString()} KZT</span>
                <span className="text-resort-dark/40 ml-2">/ {priceUnit} ({timeWindow})</span>
              </div>

              {bookingError && (
                <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-xs font-bold border border-red-100">
                  ⚠️ {bookingError}
                </div>
              )}

              <div className="space-y-4 mb-8">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-resort-dark/60 px-1">Stay Date ({timeWindow})</label>
                  <DatePicker 
                    selectedDate={selectedDate}
                    onChange={(date) => {
                      setSelectedDate(date);
                      setBookingError("");
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-resort-dark/60 px-1">Guests</label>
                  <select 
                    className="w-full bg-white border border-resort-dark/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-resort-gold/20"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                  >
                    {[...Array(accommodation.capacity)].map((_, i) => (
                      <option key={i} value={i + 1}>{i + 1} Guests</option>
                    ))}
                  </select>
                </div>
              </div>

              <button 
                onClick={handleBook}
                className="w-full bg-resort-dark text-white py-5 rounded-[20px] font-bold uppercase tracking-widest text-xs hover:bg-resort-gold hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg"
              >
                {t('common.bookNow')}
              </button>

              <p className="text-center text-resort-dark/40 text-[10px] mt-6 leading-relaxed">
                No payment will be charged yet. You will confirm your reservation details in the next step.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Bottom Bar for Mobile Booking Access */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-resort-dark/10 p-4 pb-6 flex items-center justify-between lg:hidden shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
        <div>
          <span className="text-xl font-extrabold text-resort-dark block leading-none">
            {accommodation.price.toLocaleString()} KZT
          </span>
          <span className="text-[10px] text-resort-dark/40 mt-1 block uppercase tracking-wider font-extrabold">/ {priceUnit}</span>
        </div>
        <button
          onClick={() => {
            if (selectedDate) {
              handleBook();
            } else {
              setIsMobileBookSheetOpen(true);
            }
          }}
          className="bg-resort-dark text-white px-7 py-4.5 rounded-2xl font-extrabold uppercase tracking-widest text-[11px] hover:bg-resort-gold active:scale-95 transition-all shadow-md"
        >
          {selectedDate ? t('common.bookNow') : (lang === 'ru' ? "Выбрать дату" : lang === 'kz' ? "Дат таңдау" : "Select Date")}
        </button>
      </div>

      {/* Mobile Booking Bottom Drawer */}
      <AnimatePresence>
        {isMobileBookSheetOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileBookSheetOpen(false)}
              className="fixed inset-0 bg-black/60 z-50 lg:hidden backdrop-blur-xs"
            />
            {/* Drawer Panel */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed bottom-0 left-0 right-0 bg-resort-cream rounded-t-[40px] z-50 p-6 space-y-6 lg:hidden border-t border-resort-dark/10 shadow-[0_-15px_40px_rgba(0,0,0,0.15)] pb-8"
            >
              {/* Grab Indicator handle */}
              <div className="w-12 h-1 bg-resort-dark/15 rounded-full mx-auto" onClick={() => setIsMobileBookSheetOpen(false)} />
              
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-serif text-lg text-resort-dark">
                    {lang === 'ru' ? 'Выбор бронирования' : lang === 'kz' ? 'Броньды конфигурациялау' : 'Reserve Stay'}
                  </h3>
                  <p className="text-[10px] uppercase font-bold text-resort-gold tracking-wider mt-0.5">{accommodation.title[lang]}</p>
                </div>
                <button 
                  onClick={() => setIsMobileBookSheetOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/80 border border-resort-dark/5 flex items-center justify-center text-resort-dark/40 hover:text-resort-dark text-xs font-bold"
                >
                  ✕
                </button>
              </div>

              {bookingError && (
                <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs font-bold border border-red-100">
                  ⚠️ {bookingError}
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-resort-dark/60 block px-1">Stay Date ({timeWindow})</label>
                  <DatePicker 
                    selectedDate={selectedDate}
                    onChange={(date) => {
                      setSelectedDate(date);
                      setBookingError("");
                    }}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-resort-dark/60 block px-1">Guests</label>
                  <select 
                    className="w-full bg-white border border-resort-dark/10 rounded-2xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-resort-gold/20 font-medium"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                  >
                    {[...Array(accommodation.capacity)].map((_, i) => (
                      <option key={i} value={i + 1}>{i + 1} Guests</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <button 
                  onClick={() => {
                    if (!selectedDate) {
                      setBookingError(lang === 'ru' ? "Пожалуйста, выберите дату заезда" : lang === 'kz' ? "Күнді таңдаңыз" : "Please select a check-in date");
                      return;
                    }
                    setIsMobileBookSheetOpen(false);
                    handleBook();
                  }}
                  className="w-full bg-resort-dark text-white py-4.5 rounded-2xl font-extrabold uppercase tracking-widest text-[11px] hover:bg-resort-gold active:scale-[0.98] transition-all shadow-md flex items-center justify-center space-x-2"
                >
                  <span>{t('common.bookNow')}</span>
                  <span className="opacity-60">•</span>
                  <span>{accommodation.price.toLocaleString()} KZT</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
