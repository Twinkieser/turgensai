import React, { useState, useRef, useEffect } from 'react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  isBefore, 
  startOfDay, 
  addMonths, 
  subMonths,
  parseISO
} from 'date-fns';
import { ru as localeRu, enUS as localeEn, kk as localeKz } from 'date-fns/locale';
import { useTranslation } from '../hooks/useTranslation';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DatePickerProps {
  id?: string;
  selectedDate: string; // YYYY-MM-DD
  onChange: (date: string) => void;
  className?: string;
}

export default function DatePicker({ id, selectedDate, onChange, className = "" }: DatePickerProps) {
  const { lang, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  
  // Use parsed date or default to today for calendar view target
  const initialMonthDate = selectedDate ? parseISO(selectedDate) : new Date();
  const [currentMonth, setCurrentMonth] = useState<Date>(initialMonthDate);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync current calendar month if selectedDate changes externally
  useEffect(() => {
    if (selectedDate) {
      setCurrentMonth(parseISO(selectedDate));
    }
  }, [selectedDate]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const currentLocale = lang === 'ru' ? localeRu : lang === 'kz' ? localeKz : localeEn;

  // Month navigation helpers
  const handlePrevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentMonth(prev => subMonths(prev, 1));
  };

  const handleNextMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentMonth(prev => addMonths(prev, 1));
  };

  // Calendar structure generation
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 }); // Start week on Monday
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const dayCells = eachDayOfInterval({ start: startDate, end: endDate });

  const today = startOfDay(new Date());

  // Date selection triggers
  const handleSelectDay = (day: Date, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isBefore(startOfDay(day), today)) return; // Disable past days
    
    const formatted = format(day, 'yyyy-MM-dd');
    onChange(formatted);
    setIsOpen(false);
  };

  // Custom localized weekday labels
  const weekdays = lang === 'ru' 
    ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] 
    : lang === 'kz' 
    ? ['Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн', 'Жс'] 
    : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

  // Formatted display value for trigger button
  const getDisplayValue = () => {
    if (!selectedDate) {
      return lang === 'ru' ? 'Выберите дату' : lang === 'kz' ? 'Күнді таңдаңыз' : 'Select Stay Date';
    }
    try {
      return format(parseISO(selectedDate), 'd MMMM yyyy', { locale: currentLocale });
    } catch {
      return selectedDate;
    }
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`} id={id}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between bg-white border border-resort-dark/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-resort-gold/20 hover:border-resort-gold/50 transition-all text-left"
      >
        <span className={selectedDate ? "text-resort-dark font-medium" : "text-resort-dark/40"}>
          {getDisplayValue()}
        </span>
        <CalendarIcon className="w-5 h-5 text-resort-gold flex-shrink-0 ml-2" />
      </button>

      {/* Floating Dropdown Calendar */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 mt-2 bg-white rounded-3xl p-4 sm:p-5 shadow-2xl border border-resort-dark/5 w-[92vw] max-w-[320px] sm:max-w-[350px]"
          >
            {/* Calendar Header with Navigation */}
            <div className="flex items-center justify-between mb-4 border-b border-resort-dark/5 pb-3">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1 px-2 hover:bg-resort-cream rounded-lg text-resort-dark/60 hover:text-resort-dark transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              
              <span className="font-serif font-medium text-resort-dark text-base capitalize">
                {format(currentMonth, 'LLLL yyyy', { locale: currentLocale })}
              </span>

              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1 px-2 hover:bg-resort-cream rounded-lg text-resort-dark/60 hover:text-resort-dark transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Weekdays Row */}
            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {weekdays.map((wd, idx) => (
                <span 
                  key={idx} 
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    idx >= 5 ? 'text-resort-gold' : 'text-resort-dark/40'
                  }`}
                >
                  {wd}
                </span>
              ))}
            </div>

            {/* Monthly Grid */}
            <div className="grid grid-cols-7 gap-1">
              {dayCells.map((day, idx) => {
                const isSelected = selectedDate ? isSameDay(day, parseISO(selectedDate)) : false;
                const isCurrentMonth = isSameMonth(day, currentMonth);
                const isPast = isBefore(startOfDay(day), today);
                const isDayToday = isSameDay(day, new Date());

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isPast}
                    onClick={(e) => handleSelectDay(day, e)}
                    className={`
                      aspect-square rounded-xl text-xs font-semibold relative flex flex-col items-center justify-center transition-all cursor-pointer
                      ${!isCurrentMonth ? 'text-resort-dark/20' : ''}
                      ${isPast ? 'text-resort-dark/10 cursor-not-allowed bg-resort-cream/20' : 'hover:bg-resort-gold/10 hover:text-resort-dark'}
                      ${isSelected ? 'bg-resort-dark text-white hover:bg-resort-dark hover:text-white ring-2 ring-resort-gold/30' : ''}
                    `}
                  >
                    <span>{format(day, 'd')}</span>
                    {isDayToday && !isSelected && (
                      <span className="absolute bottom-1 w-1 h-1 rounded-full bg-resort-gold" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Helper Footer controls */}
            <div className="flex justify-between items-center mt-4 pt-3 border-t border-resort-dark/5 text-[10px] text-resort-dark/40 font-bold uppercase tracking-widest">
              <span>{t('common.location')}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(format(new Date(), 'yyyy-MM-dd'));
                  setIsOpen(false);
                }}
                className="text-resort-gold hover:underline"
              >
                {lang === 'ru' ? 'Сегодня' : lang === 'kz' ? 'Бүгін' : 'Today'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
