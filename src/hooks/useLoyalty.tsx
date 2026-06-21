import React, { createContext, useContext, useState, useEffect } from 'react';
import { doc, onSnapshot, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from './useAuth';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';

export interface LoyaltyHistoryItem {
  type: 'earn' | 'redeem' | 'bonus';
  amount: number;
  description: string;
  createdAt: string;
}

export interface LoyaltyProfile {
  uid: string;
  points: number;
  tier: 'Bronze' | 'Silver' | 'Gold';
  history: LoyaltyHistoryItem[];
  updatedAt?: any;
}

interface LoyaltyContextType {
  profile: LoyaltyProfile | null;
  loading: boolean;
  earnPoints: (amount: number, description: string) => Promise<void>;
  redeemPoints: (amount: number, description: string) => Promise<void>;
  tierDiscountRate: number; // For future perk extensions, say silver users get 5% discount, gold 10%
}

const LoyaltyContext = createContext<LoyaltyContextType | undefined>(undefined);

export function LoyaltyProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<LoyaltyProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const docRef = doc(db, 'loyalty_profiles', user.uid);

    const unsubscribe = onSnapshot(docRef, async (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        setProfile({
          uid: data.uid,
          points: data.points || 0,
          tier: data.tier || 'Bronze',
          history: data.history || [],
          updatedAt: data.updatedAt
        });
        setLoading(false);
      } else {
        // Automatically initialize loyalty profile with 200 point Welcome Bonus!
        try {
          const initialProfile: LoyaltyProfile = {
            uid: user.uid,
            points: 200,
            tier: 'Bronze',
            history: [
              {
                type: 'bonus',
                amount: 200,
                description: 'Welcome Bonus',
                createdAt: new Date().toISOString()
              }
            ]
          };
          await setDoc(docRef, initialProfile);
        } catch (err) {
          console.error("Error creating loyalty profile: ", err);
          handleFirestoreError(err, OperationType.CREATE, `loyalty_profiles/${user.uid}`);
        }
      }
    }, (error) => {
      console.error("Error listening to loyalty profile: ", error);
      handleFirestoreError(error, OperationType.GET, `loyalty_profiles/${user.uid}`);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Recalculates tier based on accumulated actions or points
  const evaluateTier = (pts: number): 'Bronze' | 'Silver' | 'Gold' => {
    if (pts >= 1500) return 'Gold';
    if (pts >= 500) return 'Silver';
    return 'Bronze';
  };

  const earnPoints = async (amount: number, description: string) => {
    if (!user || !profile) return;
    const docRef = doc(db, 'loyalty_profiles', user.uid);
    const newPoints = profile.points + amount;
    const newHistory: LoyaltyHistoryItem[] = [
      {
        type: 'earn',
        amount,
        description,
        createdAt: new Date().toISOString()
      },
      ...profile.history
    ].slice(0, 50); // Cap history at last 50 transactions

    try {
      await updateDoc(docRef, {
        points: newPoints,
        tier: evaluateTier(newPoints),
        history: newHistory,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `loyalty_profiles/${user.uid}`);
    }
  };

  const redeemPoints = async (amount: number, description: string) => {
    if (!user || !profile) return;
    if (profile.points < amount) throw new Error("Insufficient points for redemption.");
    
    const docRef = doc(db, 'loyalty_profiles', user.uid);
    const newPoints = profile.points - amount;
    const newHistory: LoyaltyHistoryItem[] = [
      {
        type: 'redeem',
        amount,
        description,
        createdAt: new Date().toISOString()
      },
      ...profile.history
    ].slice(0, 50);

    try {
      await updateDoc(docRef, {
        points: newPoints,
        tier: evaluateTier(newPoints),
        history: newHistory,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `loyalty_profiles/${user.uid}`);
    }
  };

  // Tier discount calculations
  const discountRateMap = {
    'Bronze': 0,
    'Silver': 0.05, // Silver members get extra 5% off stays as a perk
    'Gold': 0.10 // Gold members get extra 10% off stays as a perk
  };
  const tierDiscountRate = profile ? discountRateMap[profile.tier] : 0;

  return (
    <LoyaltyContext.Provider value={{ profile, loading, earnPoints, redeemPoints, tierDiscountRate }}>
      {children}
    </LoyaltyContext.Provider>
  );
}

export function useLoyalty() {
  const context = useContext(LoyaltyContext);
  if (!context) {
    throw new Error('useLoyalty must be used within a LoyaltyProvider');
  }
  return context;
}
