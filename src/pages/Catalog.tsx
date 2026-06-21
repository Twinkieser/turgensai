import React, { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';
import { SEED_DATA } from '../constants';
import { useTranslation } from '../hooks/useTranslation';
import { Link } from 'react-router-dom';
import { Users, Wifi, Coffee, Filter, X, Calendar as CalendarIcon, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, isWithinInterval, areIntervalsOverlapping, parseISO } from 'date-fns';
import DatePicker from '../components/DatePicker';

interface Accommodation {
  id: string;
  type: string;
  category: string;
  title: Record<string, string>;
  description: Record<string, string>;
  price: number;
  capacity: number;
  quantity: number;
  amenities: string[];
  images: string[];
}

export default function Catalog() {
  const { t, lang } = useTranslation();
  const [accommodations, setAccommodations] = useState<Accommodation[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  // Helper to get local date string in YYYY-MM-DD format
  const getTodayString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [dates, setDates] = useState({
    selected: getTodayString()
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const accSnapshot = await getDocs(collection(db, 'accommodations'));
        let accData: Accommodation[] = [];
        if (accSnapshot.empty) {
          accData = SEED_DATA as any[];
        } else {
          accData = accSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Accommodation[];
        }
        setAccommodations(accData);

        try {
          const bookSnapshot = await getDocs(collection(db, 'bookings'));
          const bookData = bookSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setBookings(bookData);
        } catch (bookErr) {
          console.warn("Could not fetch bookings, availability checks may be limited.", bookErr);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'accommodations');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const isAvailable = (accId: string, totalQty: number) => {
    if (!dates.selected) return totalQty > 0;

    const targetDate = new Date(dates.selected);
    
    const activeBookings = bookings.filter(booking => {
      if (booking.accommodationId !== accId) return false;
      if (booking.status === 'cancelled') return false;

      const bookStart = booking.checkIn.toDate?.() || new Date(booking.checkIn);
      const bookEnd = booking.checkOut.toDate?.() || new Date(booking.checkOut);

      // Reset hours to compare dates only
      const target = new Date(targetDate.setHours(0,0,0,0));
      const start = new Date(bookStart.setHours(0,0,0,0));
      const end = new Date(bookEnd.setHours(0,0,0,0));

      return target >= start && target < end;
    });

    return activeBookings.length < totalQty;
  };

  const filtered = accommodations.filter(acc => filterType === 'all' || acc.type === filterType);

  return (
    <div className="pt-32 pb-24 px-6 bg-resort-cream min-h-screen">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl mb-6">Choose your sanctuary</h1>
            <p className="text-resort-dark/60 font-light">From traditional luxury yurts to modern A-frame cabins, find the perfect place to reconnect with nature.</p>
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 border border-resort-dark/20 px-6 py-3 rounded-full hover:bg-resort-dark hover:text-white transition-all self-start"
          >
            <Filter className="w-4 h-4" />
            <span className="uppercase tracking-widest text-xs font-bold">Filter</span>
          </button>
        </header>

        <AnimatePresence>
          {showFilters && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-b border-resort-dark/10 mb-12"
            >
              <div className="py-8 space-y-8">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-resort-dark/40 mb-4">Accommodation Type</h4>
                  <div className="flex flex-wrap gap-4">
                    {['all', 'yurt', 'a-frame', 'tapchan', 'bathhouse'].map((type) => (
                      <button
                        key={type}
                        onClick={() => setFilterType(type)}
                        className={`px-6 py-2 rounded-full border text-xs uppercase tracking-widest font-bold transition-all ${
                          filterType === type 
                            ? 'bg-resort-dark text-white border-resort-dark' 
                            : 'border-resort-dark/10 text-resort-dark hover:border-resort-dark'
                        }`}
                      >
                        {type === 'all' ? 'All Stays' : t(`common.${type.replace('-', '')}` as any)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-resort-dark/40 mb-4">Check Availability</h4>
                  <div className="flex flex-wrap gap-6">
                    <div className="flex flex-col space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-resort-dark/60 mb-1">Select Date</label>
                    <DatePicker 
                      className="w-56 sm:w-64"
                      selectedDate={dates.selected}
                      onChange={(date) => setDates({ selected: date })}
                    />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-16">
          {loading ? (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="animate-pulse border-b border-resort-dark/5 pb-12">
                <div className="aspect-[4/3] bg-resort-dark/5 rounded-[32px] mb-6" />
                <div className="h-6 bg-resort-dark/5 w-2/3 mb-2" />
                <div className="h-4 bg-resort-dark/5 w-1/3" />
              </div>
            ))
          ) : (
            filtered.map((acc) => {
              const available = isAvailable(acc.id, acc.quantity);
              
              return (
                <motion.div 
                  key={acc.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`group border-b border-resort-dark/5 pb-12 transition-opacity ${!available ? 'opacity-70' : 'opacity-100'}`}
                >
                  <Link to={`/accommodation/${acc.id}`}>
                    <div className="aspect-[4/3] rounded-[32px] overflow-hidden mb-6 relative shadow-lg group-hover:shadow-xl transition-all">
                      <img 
                        src={acc.images[0]} 
                        alt={acc.title[lang]} 
                        className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ${!available ? 'grayscale contrast-75' : ''}`}
                        referrerPolicy="no-referrer"
                      />
                      
                      {!available && (
                        <div className="absolute inset-0 bg-resort-dark/40 backdrop-blur-[2px] flex items-center justify-center p-6">
                          <div className="border border-white/40 px-8 py-4 rounded-full overflow-hidden relative group/stamp">
                            <div className="absolute inset-0 bg-white/10 group-hover/stamp:bg-white/20 transition-colors" />
                            <span className="text-white text-xs font-bold uppercase tracking-[0.3em] relative z-10">Fully Booked</span>
                          </div>
                        </div>
                      )}

                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest text-resort-dark">
                        {t(`common.${acc.type.replace('-', '')}` as any)}
                      </div>
                    </div>
                    <div className="flex justify-between items-start mb-2">
                      <h3 className={`text-2xl transition-colors ${available ? 'hover:text-resort-gold' : 'text-resort-dark/40'}`}>{acc.title[lang]}</h3>
                      <div className="flex items-center space-x-1 text-resort-dark/60 text-sm">
                        <Users className="w-4 h-4" />
                        <span>{acc.capacity}</span>
                      </div>
                    </div>
                    <p className="text-resort-dark/50 text-sm font-light mb-4 line-clamp-2">
                      {acc.description[lang]}
                    </p>
                    <div className="flex items-center justify-between pt-4 border-t border-resort-dark/10">
                      <span className={`text-lg font-medium ${available ? 'text-resort-dark' : 'text-resort-dark/30'}`}>
                        {acc.price.toLocaleString()} KZT <span className="text-xs text-resort-dark/40 font-normal">/ day</span>
                      </span>
                      <span className={`text-xs uppercase tracking-widest font-bold ${available ? 'text-resort-gold' : 'text-resort-dark/20'}`}>
                        {available ? 'View Details' : 'Sold Out'}
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
