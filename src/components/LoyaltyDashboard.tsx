import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLoyalty } from '../hooks/useLoyalty';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../hooks/useTranslation';
import { Award, Gift, Calendar, Check, X, ArrowUpRight, ArrowDownLeft, ShieldAlert } from 'lucide-react';

interface LoyaltyDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LoyaltyDashboard({ isOpen, onClose }: LoyaltyDashboardProps) {
  const { profile, loading } = useLoyalty();
  const { user, login } = useAuth();
  const { lang, t } = useTranslation();

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'Gold':
        return 'text-amber-500 bg-amber-500/10 border-amber-500/30';
      case 'Silver':
        return 'text-slate-400 bg-slate-400/10 border-slate-400/30';
      default:
        return 'text-amber-700 bg-amber-700/10 border-amber-700/30';
    }
  };

  const getNextTierProgress = () => {
    if (!profile) return { current: 0, target: 500, percent: 0, next: 'Silver' };
    const pts = profile.points;
    if (pts >= 1500) {
      return { current: pts, target: pts, percent: 100, next: 'Max' };
    }
    if (pts >= 500) {
      const needed = 1500 - pts;
      const progress = pts - 500;
      const percent = Math.min(100, Math.max(0, (progress / 1000) * 100));
      return { current: pts, target: 1500, percent, next: 'Gold' };
    } else {
      const percent = Math.min(100, Math.max(0, (pts / 500) * 100));
      return { current: pts, target: 500, percent, next: 'Silver' };
    }
  };

  const progress = getNextTierProgress();

  // Localized dictionary for Loyalty dashboard
  const dict = {
    en: {
      title: "Loyalty Club",
      signInPrompt: "Join the Turgensai Club to earn points and claim awards.",
      signInBtn: "Login to Join",
      loading: "Loading profile...",
      balance: "Available Balance",
      pts: "Points",
      level: "Membership Level",
      nextMilestone: "Next level: {{next}} ({{current}}/{{target}} pts)",
      maxTier: "You have reached the ultimate Gold Tier!",
      perksTitle: "Your Tier Benefits",
      historyTitle: "Transaction History",
      noHistory: "No transactions recorded yet. Your first booking will earn points!",
      perkCashback: "Earning rate: 10 points per 1,000 KZT spent",
      perkRedemption: "Value rate: 1 Point = 10 KZT discount anytime",
      perkSilver: "Silver perk: Automatic 5% discount on all stays",
      perkGold: "Gold perk: Automatic 10% discount on all stays + upgrade options",
      upgradesList: "Room Upgrades redeemable at Reception",
      typeEarn: "Earned",
      typeRedeem: "Redeemed",
      typeBonus: "Bonus",
    },
    ru: {
      title: "Клуб лояльности",
      signInPrompt: "Присоединяйтесь к клубу Тургенсай, чтобы получать баллы.",
      signInBtn: "Войти в систему",
      loading: "Загрузка профиля...",
      balance: "Доступный баланс",
      pts: "баллов",
      level: "Уровень привилегий",
      nextMilestone: "До уровня {{next}}: {{current}}/{{target}} баллов",
      maxTier: "Вы достигли максимального уровня Gold!",
      perksTitle: "Ваши привилегии",
      historyTitle: "История начислений",
      noHistory: "История пока пуста. Забронируйте отдых, чтобы заработать баллы!",
      perkCashback: "Начисление: 10 баллов за каждые 1 000 тг брони",
      perkRedemption: "Скидка: 1 балл = 10 тенге скидки в любое время",
      perkSilver: "Уровень Silver: Автоматическая скидка 5% на все бронирования",
      perkGold: "Уровень Gold: Автоматическая скидка 10% + бесплатные улучшения",
      upgradesList: "Улучшения номеров доступны на ресепшн",
      typeEarn: "Начисление",
      typeRedeem: "Списание",
      typeBonus: "Бонус",
    },
    kz: {
      title: "Лояльділік клубы",
      signInPrompt: "Ұпай жинау үшін Түргенсай клубына қосылыңыз.",
      signInBtn: "Кіру",
      loading: "Профиль жүктелуде...",
      balance: "Қолжетімді теңгерім",
      pts: "ұпай",
      level: "Мүшелік деңгейі",
      nextMilestone: "{{next}} деңгейіне дейін: {{current}}/{{target}} ұпай",
      maxTier: "Сіз ең жоғарғы Gold деңгейіне жеттіңіз!",
      perksTitle: "Сіздің деңгей артықшылықтарыңыз",
      historyTitle: "Ұпайлар тарихы",
      noHistory: "Транзакциялар тарихы бос. Алғашқы броньдаудан ұпай алыңыз!",
      perkCashback: "Жинақтау: Жалпы соманың әр 1 000 теңгесіне 10 ұпай",
      perkRedemption: "Жеңілдік: 1 ұпай = 10 теңге жеңілдік",
      perkSilver: "Silver деңгейі: Барлық броньдарға автоматты түрде 5% жеңілдік",
      perkGold: "Gold деңгейі: Автоматты түрде 10% жеңілдік + тегін жақсартулар",
      upgradesList: "Бөлмені жақсарту қызметтері ресепшнде қолжетімді",
      typeEarn: "Жиналды",
      typeRedeem: "Жұмсалды",
      typeBonus: "Бонус",
    }
  };

  const local = dict[lang === 'kz' ? 'kz' : lang === 'ru' ? 'ru' : 'en'];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-resort-cream shadow-2xl z-50 overflow-y-auto border-l border-resort-dark/10 flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-resort-dark/5 bg-white flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-resort-gold/15 flex items-center justify-center text-resort-gold">
                  <Award size={22} className="stroke-[1.8]" />
                </div>
                <h2 className="font-serif text-2xl text-resort-dark">{local.title}</h2>
              </div>
              <button 
                onClick={onClose}
                className="w-10 h-10 rounded-full hover:bg-resort-cream flex items-center justify-center text-resort-dark/40 hover:text-resort-dark transition-all"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-grow p-6 space-y-8">
              {!user ? (
                /* Unauthenticated View */
                <div className="bg-white rounded-3xl p-8 text-center border border-resort-dark/5 space-y-6 shadow-sm">
                  <ShieldAlert className="w-16 h-16 text-resort-gold/60 mx-auto" />
                  <p className="text-resort-dark/70 font-light text-sm leading-relaxed">
                    {local.signInPrompt}
                  </p>
                  <button
                    onClick={() => { login(); onClose(); }}
                    className="w-full bg-resort-dark text-white py-4 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-resort-gold transition-all"
                  >
                    {local.signInBtn}
                  </button>
                </div>
              ) : loading ? (
                /* Loader */
                <div className="text-center py-12 text-resort-dark/40 font-bold uppercase tracking-widest text-xs">
                  {local.loading}
                </div>
              ) : (
                /* Authenticated Loyalty Profile */
                <>
                  {/* Score Card */}
                  <div className="bg-white rounded-[32px] p-8 border border-resort-dark/5 shadow-sm space-y-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs uppercase tracking-widest text-resort-dark/40 font-bold">
                          {local.balance}
                        </span>
                        <div className="flex items-baseline space-x-2 mt-1">
                          <span className="text-4xl font-serif font-semibold text-resort-gold">
                            {(profile?.points || 0).toLocaleString()}
                          </span>
                          <span className="text-sm font-semibold text-resort-dark/50">
                            {local.pts}
                          </span>
                        </div>
                      </div>

                      {/* Tier Badge */}
                      <span className={`px-4 py-1.5 rounded-full text-xs font-bold border ${getTierColor(profile?.tier || 'Bronze')}`}>
                        {profile?.tier || 'Bronze'}
                      </span>
                    </div>

                    {/* Progress to next Milestone */}
                    <div className="space-y-2 pt-2 border-t border-resort-dark/5">
                      <div className="flex justify-between text-xs text-resort-dark/60 font-medium">
                        {progress.next === 'Max' ? (
                          <span>{local.maxTier}</span>
                        ) : (
                          <span>
                            {local.nextMilestone
                              .replace('{{next}}', progress.next)
                              .replace('{{current}}', String(progress.current))
                              .replace('{{target}}', String(progress.target))}
                          </span>
                        )}
                        <span>{progress.percent.toFixed(0)}%</span>
                      </div>
                      <div className="w-full h-2 bg-resort-cream rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${progress.percent}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                          className="h-full bg-resort-gold rounded-full"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Program Benefits */}
                  <div className="space-y-4">
                    <h3 className="text-xs uppercase tracking-widest text-resort-dark/40 font-extrabold flex items-center space-x-2">
                      <Gift size={14} className="text-resort-gold" />
                      <span>{local.perksTitle}</span>
                    </h3>
                    
                    <div className="bg-white rounded-3xl p-5 border border-resort-dark/5 shadow-inner space-y-3.5 text-xs text-resort-dark/70 leading-relaxed">
                      <div className="flex items-start space-x-2.5">
                        <Check size={14} className="text-green-500 mt-0.5 flex-shrink-0" />
                        <span>{local.perkCashback}</span>
                      </div>
                      <div className="flex items-start space-x-2.5">
                        <Check size={14} className="text-green-500 mt-0.5 flex-shrink-0" />
                        <span>{local.perkRedemption}</span>
                      </div>
                      <div className={`flex items-start space-x-2.5 ${(profile?.tier === 'Silver' || profile?.tier === 'Gold') ? 'font-semibold text-resort-dark' : 'opacity-50'}`}>
                        <Check size={14} className={`${(profile?.tier === 'Silver' || profile?.tier === 'Gold') ? 'text-green-500' : 'text-resort-dark/20'} mt-0.5 flex-shrink-0`} />
                        <span>{local.perkSilver}</span>
                      </div>
                      <div className={`flex items-start space-x-2.5 ${profile?.tier === 'Gold' ? 'font-semibold text-resort-dark' : 'opacity-50'}`}>
                        <Check size={14} className={`${profile?.tier === 'Gold' ? 'text-green-500' : 'text-resort-dark/20'} mt-0.5 flex-shrink-0`} />
                        <span>{local.perkGold}</span>
                      </div>

                      {/* Standard upgrade perks reminder */}
                      <div className="mt-4 pt-3 border-t border-resort-dark/5 text-[10px] uppercase font-bold text-resort-gold tracking-widest flex items-center space-x-1.5 justify-center">
                        <span>✦ {local.upgradesList} ✦</span>
                      </div>
                    </div>
                  </div>

                  {/* Ledger Record History list */}
                  <div className="space-y-4">
                    <h3 className="text-xs uppercase tracking-widest text-resort-dark/40 font-extrabold flex items-center space-x-2">
                      <Calendar size={14} className="text-resort-gold" />
                      <span>{local.historyTitle}</span>
                    </h3>

                    {!profile?.history || profile.history.length === 0 ? (
                      <div className="bg-white rounded-3xl p-6 text-center border border-resort-dark/5 text-xs text-resort-dark/40 italic">
                        {local.noHistory}
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {profile.history.map((tx, idx) => (
                          <div 
                            key={idx}
                            className="bg-white rounded-2xl p-4 border border-resort-dark/5 flex items-center justify-between"
                          >
                            <div className="flex items-center space-x-3">
                              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                                tx.type === 'earn' ? 'bg-green-50 text-green-600' : 
                                tx.type === 'redeem' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'
                              }`}>
                                {tx.type === 'earn' ? <ArrowUpRight size={16} /> : <ArrowDownLeft size={16} />}
                              </div>
                              <div>
                                <h4 className="text-xs font-bold text-resort-dark uppercase tracking-wider">
                                  {tx.type === 'earn' ? local.typeEarn : tx.type === 'redeem' ? local.typeRedeem : local.typeBonus}
                                </h4>
                                <span className="text-[10px] text-resort-dark/40 font-medium">{tx.description}</span>
                              </div>
                            </div>

                            <div className="text-right">
                              <span className={`text-sm font-bold ${
                                tx.type === 'earn' ? 'text-green-600' : 
                                tx.type === 'redeem' ? 'text-amber-600' : 'text-blue-600'
                              }`}>
                                {tx.type === 'earn' ? '+' : tx.type === 'redeem' ? '-' : '+'}{tx.amount}
                              </span>
                              <p className="text-[9px] text-resort-dark/30 font-medium">
                                {new Date(tx.createdAt).toLocaleDateString(lang === 'ru' ? 'ru-RU' : lang === 'kz' ? 'kk-KZ' : 'en-US', { day: 'numeric', month: 'short' })}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
