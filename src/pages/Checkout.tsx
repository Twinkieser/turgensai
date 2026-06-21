import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';
import { useTranslation } from '../hooks/useTranslation';
import { useAuth } from '../hooks/useAuth';
import { useLoyalty } from '../hooks/useLoyalty';
import { motion } from 'motion/react';
import { CreditCard, CheckCircle2, ChevronRight, Gift, Award, Plus, Coins } from 'lucide-react';
import { differenceInDays, parseISO } from 'date-fns';
import DatePicker from '../components/DatePicker';

export default function Checkout() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const { profile, earnPoints, redeemPoints, tierDiscountRate } = useLoyalty();
  
  const [formData, setFormData] = useState({
    name: user?.displayName || "",
    phone: "",
    email: user?.email || "",
    specialRequests: ""
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [pointsToRedeem, setPointsToRedeem] = useState(0);
  const [chosenUpgrade, setChosenUpgrade] = useState<string | null>(null);

  const upgrades = [
    { id: 'fireplace', name: 'VIP Hearth Fireplace Setup & Local Tea Tasting', cost: 200, icon: '🔥', enDesc: 'Includes premium firewood setup, local mountain dried herbs, and honey samovar.' },
    { id: 'view', name: 'Panoramic Mountain View Yurt Guarantee', cost: 400, icon: '🏔️', enDesc: 'Guarantees higher elevation accommodation position with direct sunrise scenic vantage.' },
    { id: 'bathhouse', name: 'Complimentary Private Saka Bathhouse Session', cost: 600, icon: '🧖', enDesc: '1-Hour fully private historic bath suite access with customized herbal infusions.' }
  ];

  if (!state) return <div className="pt-32 text-center">Invalid booking state.</div>;

  const { accommodationId, accommodationTitle, price, checkIn: initialCheckIn, checkOut: initialCheckOut, guests, timeWindow } = state;
  
  const [currentCheckIn, setCurrentCheckIn] = useState(initialCheckIn);
  const [currentCheckOut, setCurrentCheckOut] = useState(initialCheckOut);

  const handleDateChange = (newDate: string) => {
    setCurrentCheckIn(newDate);
    const checkInDate = new Date(newDate);
    const checkOutDate = new Date(checkInDate);
    checkOutDate.setDate(checkOutDate.getDate() + 1);
    setCurrentCheckOut(checkOutDate.toISOString().split('T')[0]);
  };

  const nights = differenceInDays(parseISO(currentCheckOut), parseISO(currentCheckIn)) || 1;
  const subtotal = price * nights;

  // Calculators
  const pointsToEarn = nights * 100;
  const tierDiscountValue = Math.round(subtotal * tierDiscountRate);

  // Maximum points you can redeem for cash discount (1Point = 10KZT, cannot exceed the cost of booking after tier discount)
  const leftoverAfterTier = subtotal - tierDiscountValue;
  const maxPointsAllowed = profile ? Math.min(profile.points, Math.floor(leftoverAfterTier / 10)) : 0;
  const activePointsToRedeem = Math.min(pointsToRedeem, maxPointsAllowed);
  const pointsDiscountValue = activePointsToRedeem * 10;

  // Upgrade selection checks
  const selectedUpgradeObj = upgrades.find(u => u.id === chosenUpgrade);
  const activeUpgradeCost = selectedUpgradeObj ? selectedUpgradeObj.cost : 0;

  // Total points needed (discount redemption points + room upgrade points)
  const totalPointsRedemptionCost = activePointsToRedeem + activeUpgradeCost;

  // Total payable price (KZT)
  const total = Math.max(0, subtotal - tierDiscountValue - pointsDiscountValue);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const bookingsRef = collection(db, 'bookings');
      const docRef = await addDoc(bookingsRef, {
        accommodationId,
        userId: user?.uid || "anonymous",
        checkIn: new Date(currentCheckIn),
        checkOut: new Date(currentCheckOut),
        guests,
        totalPrice: total,
        status: 'pending',
        createdAt: serverTimestamp()
      });

      // Save PII & Loyalty analytics log to private subcollection
      await addDoc(collection(docRef, 'private'), {
        customerInfo: {
          ...formData,
          loyaltyEarned: user ? pointsToEarn : 0,
          loyaltyRedeemedPoints: user ? activePointsToRedeem : 0,
          loyaltyRedeemedDiscountKZT: user ? pointsDiscountValue : 0,
          loyaltyUpgradeRedeemed: (user && selectedUpgradeObj) ? selectedUpgradeObj.name : null,
          memberTierApplied: user ? (profile?.tier || 'Bronze') : 'Guest'
        },
        createdAt: serverTimestamp()
      });

      // Execute points transactions for logged-in guests
      if (user) {
        if (activePointsToRedeem > 0) {
          await redeemPoints(activePointsToRedeem, `Redeemed cash discount for stay at ${accommodationTitle}`);
        }
        if (chosenUpgrade && selectedUpgradeObj) {
          await redeemPoints(activeUpgradeCost, `Redeemed upgrade: ${selectedUpgradeObj.name}`);
        }
        if (pointsToEarn > 0) {
          await earnPoints(pointsToEarn, `Earned points for staying at ${accommodationTitle}`);
        }
      }

      setSuccess(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'bookings');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="pt-40 pb-24 px-6 text-center max-w-2xl mx-auto">
        <motion.div
           initial={{ scale: 0 }}
           animate={{ scale: 1 }}
           className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8"
        >
          <CheckCircle2 size={48} />
        </motion.div>
        <h1 className="text-4xl mb-4">Reservation Confirmed</h1>
        <p className="text-resort-dark/60 font-light mb-12">
          Thank you for choosing Turgensai Eco Resort. We've sent a confirmation email to {formData.email}.
        </p>
        <button 
          onClick={() => navigate('/')}
          className="bg-resort-dark text-white px-8 py-4 rounded-full font-bold uppercase tracking-widest text-xs"
        >
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 px-6 bg-resort-cream min-h-screen">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Left: Form */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-12"
        >
          <header>
            <h1 className="text-4xl mb-6">Confirm Guest Details</h1>
            <p className="text-resort-dark/60">One step away from your mountain getaway.</p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-resort-dark/60">Full Name</label>
                <input 
                  required
                  type="text" 
                  className="w-full bg-white border border-resort-dark/10 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-resort-gold/20 outline-none"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-resort-dark/60">Phone Number</label>
                <input 
                  required
                  type="tel" 
                  className="w-full bg-white border border-resort-dark/10 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-resort-gold/20 outline-none"
                  placeholder="+7 (___) ___ __ __"
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-resort-dark/60">Email Address</label>
              <input 
                required
                type="email" 
                className="w-full bg-white border border-resort-dark/10 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-resort-gold/20 outline-none"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-resort-dark/60">Special Requests</label>
              <textarea 
                rows={4}
                className="w-full bg-white border border-resort-dark/10 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-resort-gold/20 outline-none"
                placeholder="Dietary requirements, shuttle service, extra bed..."
                value={formData.specialRequests}
                onChange={e => setFormData({...formData, specialRequests: e.target.value})}
              />
            </div>

            <div className="bg-white rounded-3xl p-8 border border-resort-dark/5 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                   <div className="w-10 h-10 rounded-xl bg-resort-gold/10 flex items-center justify-center text-resort-gold">
                      <CreditCard size={20} />
                   </div>
                   <span className="font-bold text-sm uppercase tracking-widest">Payment Method</span>
                </div>
                <span className="text-xs text-resort-gold font-bold">Pay via Kaspi / Card</span>
              </div>
              <button 
                disabled={loading}
                className="w-full bg-resort-dark text-white py-5 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-resort-gold transition-all"
              >
                {loading ? "Processing..." : "Complete Booking"}
              </button>
            </div>
          </form>
        </motion.div>

        {/* Right: Summary */}
        <motion.div 
           initial={{ opacity: 0, x: 20 }}
           animate={{ opacity: 1, x: 0 }}
        >
          <div className="sticky top-24 bg-white rounded-[45px] p-8 md:p-10 shadow-2xl border border-resort-dark/5 max-h-[88vh] overflow-y-auto">
            <h3 className="text-2xl font-serif mb-6 pb-6 border-b border-resort-dark/5 text-resort-dark flex items-center justify-between">
              <span>Reservation Summary</span>
              {user && (
                <span className="text-[11px] font-bold uppercase tracking-widest text-resort-gold px-2.5 py-1 bg-resort-gold/10 rounded-full">
                  ★ {profile?.tier || 'Bronze'} Tier
                </span>
              )}
            </h3>
            
            <div className="space-y-5 mb-6">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                   <p className="text-xs font-bold text-resort-dark/40 uppercase tracking-widest">Stay</p>
                   <p className="font-serif text-lg text-resort-dark">{accommodationTitle}</p>
                </div>
                <span className="bg-resort-cream px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest text-resort-dark/80">{guests} Guests</span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-end">
                <div className="space-y-1">
                   <p className="text-xs font-bold text-resort-dark/40 uppercase tracking-widest mb-1">Check-In Date</p>
                   <DatePicker
                     selectedDate={currentCheckIn}
                     onChange={(newDate) => handleDateChange(newDate)}
                   />
                </div>
                <div className="space-y-1">
                   <p className="text-xs font-bold text-resort-dark/40 uppercase tracking-widest mb-1.5">Check-Out Target</p>
                   <div className="bg-resort-cream/55 border border-resort-dark/10 rounded-2xl px-4 py-3.5 text-sm text-resort-dark/80 font-medium">
                     {currentCheckOut}
                   </div>
                </div>
              </div>
            </div>

            {/* Loyalty Integration Subsection */}
            <div className="p-5 rounded-3xl bg-resort-cream/40 border border-resort-dark/5 space-y-4 mb-6">
              {!user ? (
                /* Unauthenticated Guest Advert */
                <div className="space-y-2.5">
                  <div className="flex items-start space-x-2.5">
                    <Gift size={20} className="text-resort-gold mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-widest text-resort-dark">Join Our Loyalty Club</h4>
                      <p className="text-[11px] text-resort-dark/60 leading-relaxed mt-0.5">
                        Log in with Google to earn <span className="font-bold text-resort-gold">100 points per night</span> and immediately unlock cash discounts or room upgrades!
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                /* Fully Interactive Authenticated Member Block */
                <div className="space-y-4">
                  {/* Ledger summary header */}
                  <div className="flex items-center justify-between pb-3 border-b border-resort-dark/5">
                    <div className="flex items-center space-x-1.5">
                      <Award size={16} className="text-resort-gold stroke-[2]" />
                      <span className="text-[11px] font-extrabold uppercase tracking-widest text-resort-dark">Loyalty Club benefits</span>
                    </div>
                    <span className="text-xs font-bold text-resort-gold bg-white px-2.5 py-1 rounded-full border border-resort-gold/20 shadow-xs">
                      ★ {(profile?.points || 0).toLocaleString()} PTS
                    </span>
                  </div>

                  {/* Staying details indicator */}
                  <div className="flex items-center justify-between text-xs bg-white/70 p-2.5 rounded-xl border border-resort-dark/5">
                    <span className="text-resort-dark/60">Points earned from this stay:</span>
                    <span className="font-extrabold text-green-600">+{pointsToEarn} PTS</span>
                  </div>

                  {/* Cash point-redemption inputs */}
                  {maxPointsAllowed > 0 && (
                    <div className="space-y-2">
                      <label className="text-[10px] font-extrabold uppercase tracking-widest text-resort-dark/50 block">
                        Redeem points for discount (1 point = 10 KZT):
                      </label>
                      <div className="flex items-center space-x-2">
                        <div className="relative flex-grow">
                          <input
                            type="number"
                            min="0"
                            max={maxPointsAllowed}
                            value={pointsToRedeem}
                            onChange={(e) => {
                              const val = Math.max(0, Math.min(Math.floor(Number(e.target.value)), maxPointsAllowed));
                              setPointsToRedeem(val);
                            }}
                            className="w-full bg-white border border-resort-dark/10 rounded-xl px-3 py-2 pr-12 text-xs font-semibold text-resort-dark focus:outline-none focus:border-resort-gold"
                            placeholder="Points"
                          />
                          <span className="absolute right-3 top-2.5 text-[9px] font-bold text-resort-dark/40 uppercase">
                            /{maxPointsAllowed}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPointsToRedeem(maxPointsAllowed)}
                          className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider bg-resort-dark text-white rounded-xl hover:bg-resort-gold transition-colors"
                        >
                          Max
                        </button>
                        <button
                          type="button"
                          onClick={() => setPointsToRedeem(0)}
                          className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider bg-resort-cream border border-resort-dark/10 text-resort-dark rounded-xl hover:bg-red-50 hover:text-red-600 transition-colors"
                        >
                          Reset
                        </button>
                      </div>
                      {pointsToRedeem > 0 && (
                        <p className="text-[10px] font-medium text-green-600">
                          ✓ Saved {(pointsToRedeem * 10).toLocaleString()} KZT on total!
                        </p>
                      )}
                    </div>
                  )}

                  {/* Dynamic Upgrade selector list */}
                  <div className="space-y-2 pt-2 border-t border-resort-dark/5">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-resort-dark/50 block">
                      Redeem points for luxury upgrades:
                    </span>
                    <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                      {upgrades.map((upgrade) => {
                        const leftoverPointsForUpgrade = (profile?.points || 0) - pointsToRedeem;
                        const isAffordable = leftoverPointsForUpgrade >= upgrade.cost;
                        const isSelected = chosenUpgrade === upgrade.id;

                        return (
                          <button
                            key={upgrade.id}
                            type="button"
                            disabled={!isAffordable && !isSelected}
                            onClick={() => setChosenUpgrade(isSelected ? null : upgrade.id)}
                            className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-start justify-between ${
                              isSelected
                                ? 'bg-resort-gold/10 border-resort-gold text-resort-dark'
                                : isAffordable
                                ? 'bg-white border-resort-dark/5 text-resort-dark hover:border-resort-gold/30'
                                : 'bg-white/50 border-resort-dark/5 text-resort-dark/30 cursor-not-allowed opacity-60'
                            }`}
                          >
                            <div className="space-y-0.5 flex-grow pr-2">
                              <p className="text-[11px] font-bold flex items-center space-x-1.5">
                                <span>{upgrade.icon}</span>
                                <span>{upgrade.name}</span>
                              </p>
                              <p className="text-[9px] leading-relaxed text-resort-dark/60 font-light">
                                {upgrade.enDesc}
                              </p>
                            </div>
                            <span className={`text-[10px] font-bold flex-shrink-0 px-2 py-0.5 rounded-md ${
                              isSelected ? 'bg-resort-gold text-white' : 'bg-resort-cream text-resort-dark'
                            }`}>
                              {upgrade.cost} PTS {isSelected ? '✓' : ''}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Future Balance Summary projection */}
                  <div className="border-t border-resort-dark/5 pt-3 text-[10px] font-bold text-resort-dark/50 uppercase tracking-wider flex justify-between">
                    <span>Points balance forecast:</span>
                    <span className="text-resort-gold">
                      ✦ {Math.max(0, (profile?.points || 0) - totalPointsRedemptionCost + pointsToEarn).toLocaleString()} PTS
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3 border-t border-resort-dark/5 pt-6">
              <div className="flex justify-between text-xs text-resort-dark/60">
                <span>Subtotal ({price.toLocaleString()} KZT x {nights} day)</span>
                <span>{subtotal.toLocaleString()} KZT</span>
              </div>
              
              {tierDiscountValue > 0 && (
                <div className="flex justify-between text-xs text-green-600 font-medium">
                  <span>{profile?.tier} member perk ({tierDiscountRate * 100}% Off)</span>
                  <span>- {tierDiscountValue.toLocaleString()} KZT</span>
                </div>
              )}

              {pointsDiscountValue > 0 && (
                <div className="flex justify-between text-xs text-green-600 font-medium">
                  <span>Loyalty points discount ({activePointsToRedeem} PTS)</span>
                  <span>- {pointsDiscountValue.toLocaleString()} KZT</span>
                </div>
              )}

              {selectedUpgradeObj && (
                <div className="flex justify-between text-xs text-amber-600 font-semibold bg-amber-50/50 p-2 rounded-lg border border-amber-100">
                  <span>Selected room upgrade:</span>
                  <span>{selectedUpgradeObj.icon} {selectedUpgradeObj.cost} PTS</span>
                </div>
              )}

              <div className="flex justify-between text-lg font-extrabold pt-3 border-t border-resort-dark/5 text-resort-dark">
                <span>Total Due</span>
                <span className="text-resort-gold font-serif">{total.toLocaleString()} KZT</span>
              </div>
            </div>

            <div className="mt-8 bg-resort-cream/40 p-4 rounded-2xl border border-resort-dark/5">
              <p className="text-[10px] text-resort-dark/50 leading-relaxed italic text-center">
                Cancellations made up to 48 hours before check-in will receive a full refund. 
                Prices include all local taxes and service charges.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
