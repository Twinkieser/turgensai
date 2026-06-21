import React, { useState, useEffect } from 'react';
import { collection, getDocs, updateDoc, doc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { SEED_DATA } from '../constants';
import { Check, X, Clock, Settings, Package, Calendar as CalendarIcon, Users, RefreshCw, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isWithinInterval, addMonths, subMonths, isToday, areIntervalsOverlapping, differenceInDays } from 'date-fns';

// Helper functions for timeline positioning
const areIntervalsOverlap = (start1: Date, end1: Date, start2: Date, end2: Date) => {
  return areIntervalsOverlapping({ start: start1, end: end1 }, { start: start2, end: end2 });
};

const calculateDayOffset = (date: Date, monthStart: Date) => {
  const diff = differenceInDays(date, monthStart);
  return Math.max(0, diff);
};

const calculateDuration = (checkIn: Date, checkOut: Date, monthStart: Date, monthEnd: Date) => {
  const start = checkIn < monthStart ? monthStart : checkIn;
  const end = checkOut > monthEnd ? monthEnd : checkOut;
  // Use differenceInDays + 1 if we want to include the check-out day in the visual bar
  // Since it's 8am-8pm, a single day checkIn=checkOut (or checkOut=checkIn+1) should occupy 1 cell.
  const diff = differenceInDays(end, start);
  return Math.max(1, diff);
};

// Lane calculation for overlapping bookings
function getBookingLanes(rowBookings: any[]) {
  const lanes: any[][] = [];
  
  const sorted = [...rowBookings].sort((a, b) => {
    const startA = a.checkIn?.toDate?.() || new Date(a.checkIn);
    const startB = b.checkIn?.toDate?.() || new Date(b.checkIn);
    return startA.getTime() - startB.getTime();
  });

  sorted.forEach(booking => {
    const start = booking.checkIn?.toDate?.() || new Date(booking.checkIn);
    const end = booking.checkOut?.toDate?.() || new Date(booking.checkOut);
    
    let placed = false;
    for (let i = 0; i < lanes.length; i++) {
      const lane = lanes[i];
      const lastInLane = lane[lane.length - 1];
      const lastEnd = lastInLane.checkOut?.toDate?.() || new Date(lastInLane.checkOut);
      
      // If starts after the last one ends (no overlap)
      if (start >= lastEnd) {
        lane.push(booking);
        placed = true;
        break;
      }
    }
    
    if (!placed) {
      lanes.push([booking]);
    }
  });
  
  return lanes;
}

export default function AdminDashboard() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [accommodations, setAccommodations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'bookings' | 'stays' | 'calendar'>('bookings');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [filterType, setFilterType] = useState<string>('all');

  const categories = ['all', ...Array.from(new Set(accommodations.map(a => a.type)))];

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const q = collection(db, 'bookings');
      const snap = await getDocs(q);
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setBookings(data);
    } catch (err: any) {
      console.error(err);
      if (err.message && err.message.includes('permission')) {
        alert("You do not have sufficient permissions to view all bookings. Please ensure you are logged in with an admin account.");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchAccommodations = async () => {
    try {
      const q = collection(db, 'accommodations');
      const snap = await getDocs(q);
      if (snap.empty) {
        setAccommodations(SEED_DATA);
      } else {
        setAccommodations(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBookings();
    fetchAccommodations();
  }, []);

  const fetchDetails = async (booking: any) => {
    try {
      const q = collection(db, 'bookings', booking.id, 'private');
      const snap = await getDocs(q);
      if (!snap.empty) {
        const details = snap.docs[0].data();
        setBookings(prev => prev.map(b => b.id === booking.id ? { ...b, ...details } : b));
      }
    } catch (err: any) {
      if (err.message && err.message.includes('permission')) {
        // Silently skip if no permission for private details
        return;
      }
      console.error("Failed to fetch private details", err);
    }
  };

  useEffect(() => {
    if (bookings.length > 0) {
      bookings.forEach(b => {
        if (!b.customerInfo) fetchDetails(b);
      });
    }
  }, [bookings.length]);

  const updateStatus = async (bookingId: string, status: string) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), { status });
      fetchBookings();
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const syncData = async () => {
    if (!window.confirm("This will synchronize Firestore with the latest local SEED_DATA. Existing accommodations with matching IDs will be updated. Continue?")) return;
    setLoading(true);
    try {
      for (const item of SEED_DATA) {
        await setDoc(doc(db, 'accommodations', item.id), item);
      }
      alert("Database synchronized with latest local data!");
      fetchAccommodations();
    } catch (err) {
      console.error(err);
      alert("Synchronization failed. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    fetchBookings();
    fetchAccommodations();
  };

  return (
    <div className="pt-32 pb-24 px-6 bg-white min-h-screen">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <div>
            <h1 className="text-4xl font-serif mb-2">Resort Management</h1>
            <p className="text-resort-dark/40 uppercase tracking-widest text-xs font-bold">Admin Console / Turgensai Eco Resort</p>
          </div>
          <div className="flex space-x-4">
             <button 
               onClick={syncData}
               className="flex items-center space-x-2 bg-resort-cream text-resort-dark px-6 py-3 rounded-xl border border-resort-dark/10 hover:bg-resort-dark hover:text-white transition-all text-xs font-bold uppercase tracking-widest"
             >
                <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                <span>Sync Stays</span>
             </button>
             <button 
               onClick={refreshData}
               className="flex items-center space-x-2 bg-resort-dark text-white px-6 py-3 rounded-xl hover:bg-black transition-all text-xs font-bold uppercase tracking-widest"
             >
                <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                <span>Refresh</span>
             </button>
          </div>
        </header>

        {/* Tabs */}
        <div className="flex space-x-8 border-b border-resort-dark/10 mb-12">
          {['bookings', 'calendar', 'stays'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`pb-4 text-xs uppercase tracking-widest font-bold transition-all relative ${activeTab === tab ? 'text-resort-dark' : 'text-resort-dark/30 hover:text-resort-dark'}`}
            >
              {tab}
              {activeTab === tab && (
                <motion.div layoutId="underline" className="absolute bottom-0 left-0 w-full h-1 bg-resort-gold" />
              )}
            </button>
          ))}
        </div>

        {activeTab === 'calendar' && (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
               <div className="flex items-center space-x-6">
                 <button onClick={() => setCurrentDate(d => subMonths(d, 1))} className="p-2 hover:bg-resort-cream rounded-full transition-colors">
                   <ChevronLeft size={20} />
                 </button>
                 <h2 className="text-2xl font-serif min-w-[200px] text-center">{format(currentDate, 'MMMM yyyy')}</h2>
                 <button onClick={() => setCurrentDate(d => addMonths(d, 1))} className="p-2 hover:bg-resort-cream rounded-full transition-colors">
                   <ChevronRight size={20} />
                 </button>
               </div>

               <div className="flex items-center space-x-4 bg-resort-cream/30 p-1 rounded-full border border-resort-dark/5">
                 {categories.map((type) => (
                   <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`px-4 py-1.5 rounded-full text-[10px] uppercase font-bold tracking-widest transition-all ${filterType === type ? 'bg-resort-dark text-white' : 'text-resort-dark/40 hover:text-resort-dark'}`}
                   >
                     {type}
                   </button>
                 ))}
               </div>
            </div>

            <div className="bg-white border border-resort-dark/10 rounded-3xl overflow-hidden shadow-sm">
               <div className="overflow-x-auto">
                 <div className="min-w-[1200px]">
                    {/* Calendar Header (Days) */}
                    <div className="flex bg-resort-cream/50 border-b border-resort-dark/10">
                      <div className="w-64 flex-shrink-0 p-4 font-bold text-[10px] uppercase tracking-widest text-resort-dark/40 border-r border-resort-dark/10 bg-white sticky left-0 z-20">
                        Accommodation
                      </div>
                      <div className="flex flex-grow">
                        {eachDayOfInterval({ start: startOfMonth(currentDate), end: endOfMonth(currentDate) }).map((day) => (
                          <div 
                            key={day.toISOString()} 
                            className={`flex-1 min-w-[40px] p-2 text-center border-r border-resort-dark/5 last:border-r-0 ${isToday(day) ? 'bg-resort-gold/10' : ''}`}
                          >
                            <div className="text-[10px] text-resort-dark/40 mb-1">{format(day, 'EEE')}</div>
                            <div className={`text-xs font-bold ${isToday(day) ? 'text-resort-gold' : 'text-resort-dark'}`}>{format(day, 'd')}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Timeline Rows */}
                    <div className="divide-y divide-resort-dark/5">
                      {accommodations
                        .filter(acc => filterType === 'all' || acc.type === filterType)
                        .map((acc) => {
                          const monthStart = startOfMonth(currentDate);
                          const monthEnd = endOfMonth(currentDate);
                          const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
                          
                          const rowBookings = bookings.filter(b => b.accommodationId === acc.id && b.status !== 'cancelled');
                          const visibleBookings = rowBookings.filter(b => {
                            const checkIn = b.checkIn?.toDate?.() || new Date(b.checkIn);
                            const checkOut = b.checkOut?.toDate?.() || new Date(b.checkOut);
                            return areIntervalsOverlap(checkIn, checkOut, monthStart, monthEnd);
                          });

                          const lanes = getBookingLanes(visibleBookings);
                          const rowHeight = Math.max(1, lanes.length) * 48 + 16; // 48px per lane + padding

                          return (
                            <div key={acc.id} className="flex hover:bg-resort-cream/10 transition-colors">
                              <div className="w-64 flex-shrink-0 p-4 border-r border-resort-dark/10 bg-white sticky left-0 z-20 shadow-[4px_0_10px_-4px_rgba(0,0,0,0.05)] border-b border-resort-dark/5">
                                <div className="font-bold text-sm truncate">{acc.title.ru || acc.title.en}</div>
                                <div className="text-[10px] text-resort-dark/40 uppercase tracking-tighter">{acc.type} • Up to {acc.capacity} pers.</div>
                              </div>
                              <div className="flex flex-grow relative" style={{ height: `${rowHeight}px` }}>
                                {days.map((day) => (
                                  <div key={day.toISOString()} className="flex-1 min-w-[40px] border-r border-resort-dark/5 last:border-r-0" />
                                ))}

                                {/* Overlay Bookings in Lanes */}
                                {lanes.map((lane, laneIndex) => (
                                  <React.Fragment key={laneIndex}>
                                    {lane.map((booking) => {
                                      const checkIn = booking.checkIn?.toDate?.() || new Date(booking.checkIn);
                                      const checkOut = booking.checkOut?.toDate?.() || new Date(booking.checkOut);
                                      
                                      // Calculate display positions
                                      const startOffset = Math.max(0, calculateDayOffset(checkIn, monthStart));
                                      const totalDaysInMonth = days.length;
                                      const duration = calculateDuration(checkIn, checkOut, monthStart, monthEnd);
                                      
                                      const leftPercentage = (startOffset / totalDaysInMonth) * 100;
                                      const widthPercentage = (duration / totalDaysInMonth) * 100;

                                      return (
                                        <motion.div
                                          key={booking.id}
                                          initial={{ opacity: 0, scaleX: 0 }}
                                          animate={{ opacity: 1, scaleX: 1 }}
                                          className={`absolute h-10 rounded-xl flex items-center px-3 text-[10px] font-bold text-white shadow-sm border border-white/20 z-10 cursor-pointer overflow-hidden ${
                                            booking.status === 'confirmed' ? 'bg-resort-dark' : 'bg-resort-gold/80'
                                          }`}
                                          style={{ 
                                            top: `${laneIndex * 48 + 8}px`,
                                            left: `${leftPercentage}%`, 
                                            width: `${widthPercentage}%`,
                                            transformOrigin: 'left'
                                          }}
                                          title={`${booking.customerInfo?.name} (${format(checkIn, 'MMM d')} - ${format(checkOut, 'MMM d')})`}
                                        >
                                          <div className="flex flex-col truncate">
                                            <span className="truncate leading-tight">{booking.customerInfo?.name || 'Reserved'}</span>
                                            <span className="text-[8px] opacity-60 leading-none">
                                              {format(checkIn, 'd')}—{format(checkOut, 'd')}
                                            </span>
                                          </div>
                                        </motion.div>
                                      );
                                    })}
                                  </React.Fragment>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                 </div>
               </div>
            </div>
            
            <div className="flex items-center space-x-8 text-xs text-resort-dark/40 italic">
               <div className="flex items-center space-x-2">
                 <div className="w-3 h-3 rounded-full bg-resort-dark" />
                 <span>Confirmed Booking</span>
               </div>
               <div className="flex items-center space-x-2">
                 <div className="w-3 h-3 rounded-full bg-resort-gold/80" />
                 <span>Pending Reservation</span>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="space-y-6">
            {loading ? (
              <div className="py-20 text-center text-resort-dark/40 italic">Loading reservations...</div>
            ) : bookings.length === 0 ? (
              <div className="py-20 text-center text-resort-dark/40 italic">No reservations found.</div>
            ) : (
              bookings.map((booking) => (
                <div key={booking.id} className="bg-resort-cream/30 border border-resort-dark/5 rounded-3xl p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                  <div className="flex-grow space-y-4">
                    <div className="flex items-center space-x-4">
                       <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                         booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                         booking.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                         'bg-amber-100 text-amber-700'
                       }`}>
                         {booking.status}
                       </span>
                       <span className="text-xs text-resort-dark/40 font-mono">{booking.id}</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{booking.customerInfo?.name}</h3>
                      <p className="text-sm text-resort-dark/60">{booking.customerInfo?.phone} • {booking.customerInfo?.email}</p>
                    </div>
                    <div className="flex flex-wrap gap-6 text-sm text-resort-dark/80">
                       <div className="flex items-center space-x-2">
                          <CalendarIcon size={14} className="text-resort-gold" />
                          <span>{booking.checkIn?.toDate().toLocaleDateString()} — {booking.checkOut?.toDate().toLocaleDateString()}</span>
                       </div>
                       <div className="flex items-center space-x-2">
                          <Users size={14} className="text-resort-gold" />
                          <span>{booking.guests} Guests</span>
                       </div>
                    </div>
                  </div>

                  <div className="w-full md:w-auto flex flex-col items-end gap-4">
                     <div className="text-2xl font-bold text-resort-dark">{booking.totalPrice?.toLocaleString()} KZT</div>
                     <div className="flex space-x-2">
                        {booking.status === 'pending' && (
                          <>
                            <button 
                              onClick={() => updateStatus(booking.id, 'confirmed')}
                              className="p-3 bg-green-500 text-white rounded-xl hover:bg-green-600 shadow-md"
                            >
                              <Check size={18} />
                            </button>
                            <button 
                              onClick={() => updateStatus(booking.id, 'cancelled')}
                              className="p-3 bg-red-500 text-white rounded-xl hover:bg-red-600 shadow-md"
                            >
                              <X size={18} />
                            </button>
                          </>
                        )}
                        {booking.status === 'confirmed' && (
                           <button 
                              onClick={() => updateStatus(booking.id, 'cancelled')}
                              className="px-4 py-2 text-xs font-bold uppercase tracking-widest text-red-600 hover:bg-red-50"
                           >
                            Cancel Reservation
                           </button>
                        )}
                     </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'stays' && (
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {SEED_DATA.map((stay) => (
                <div key={stay.id} className="group border border-resort-dark/5 rounded-3xl p-6 flex items-start space-x-6 hover:bg-resort-cream/20 transition-colors">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0">
                    <img src={stay.images[0]} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-grow">
                    <h4 className="font-bold mb-1">{stay.title.ru}</h4>
                    <p className="text-xs text-resort-dark/40 mb-4">{stay.category.toUpperCase()} • {stay.quantity} units</p>
                    <div className="flex items-center justify-between">
                       <span className="font-bold text-resort-gold">{stay.price.toLocaleString()} KZT</span>
                       <button className="text-[10px] uppercase tracking-widest font-bold text-resort-dark/60 hover:text-resort-dark underline">Edit Pricing</button>
                    </div>
                  </div>
                </div>
              ))}
              <button className="border-2 border-dashed border-resort-dark/10 rounded-3xl p-6 flex flex-col items-center justify-center text-resort-dark/40 hover:border-resort-gold hover:text-resort-gold transition-all">
                 <Package size={32} className="mb-2" />
                 <span className="text-xs font-bold uppercase tracking-widest">Add New Unit</span>
              </button>
           </div>
        )}
      </div>
    </div>
  );
}
