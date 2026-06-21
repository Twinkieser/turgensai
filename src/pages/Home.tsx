import React from 'react';
import { motion } from 'motion/react';
import { useTranslation } from '../hooks/useTranslation';
import { Link } from 'react-router-dom';
import { ChevronRight, Wind, MapPin, Coffee, Shield, Anchor, Target } from 'lucide-react';
import { SERVICES_DATA } from '../constants';

export default function Home() {
  const { t, lang } = useTranslation();

  React.useEffect(() => {
    // Handle hash on initial load
    if (window.location.hash) {
      const id = window.location.hash.substring(1);
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 300);
      }
    }
  }, []);

  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image / Video Placeholder */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&q=80&w=2670" 
            alt="Turgen Gorge nature" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-black/40 luxury-gradient" />
        </div>

        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <span className="text-white/80 uppercase tracking-[0.4em] text-xs font-medium mb-6 block">
              {t('common.location')}
            </span>
            <h1 className="text-5xl md:text-8xl text-white font-serif mb-8 leading-tight">
              {t('common.welcome')}
            </h1>
            <p className="text-lg md:text-xl text-white/90 font-light mb-12 max-w-2xl mx-auto leading-relaxed">
              {t('common.heroSub')}
            </p>
            <div className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-6">
              <Link 
                to="/catalog" 
                className="bg-resort-gold text-white px-10 py-4 rounded-full text-sm uppercase tracking-widest font-semibold transition-all hover:bg-white hover:text-resort-dark hover:scale-105 active:scale-95"
              >
                {t('common.bookNow')}
              </Link>
              <Link 
                to="/catalog" 
                className="bg-white/10 backdrop-blur-md text-white border border-white/30 px-10 py-4 rounded-full text-sm uppercase tracking-widest font-semibold transition-all hover:bg-white/20"
              >
                {t('common.explore')}
              </Link>
            </div>
          </motion.div>
        </div>

        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/50"
        >
          <div className="w-[1px] h-12 bg-white/30 mx-auto" />
        </motion.div>
      </section>

      {/* Experience Section */}
      <section id="reviews" className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <span className="text-resort-gold uppercase tracking-widest text-xs font-bold">The Turgensai Experience</span>
            <h2 className="text-4xl md:text-6xl text-resort-dark leading-tight">
              A sanctuary where <br /> <span className="italic">heritage</span> meets <span className="italic">harmony.</span>
            </h2>
            <p className="text-resort-dark/70 leading-relaxed text-lg font-light">
              Located in the pristine Turgen Gorge, our resort offers a reconnection with the wild without compromising on the comforts of modern luxury. From authentic Saka steam baths to star-gazing from our premium yurts.
            </p>
            <div className="grid grid-cols-2 gap-6 pt-4">
              <div className="flex items-start space-x-3">
                <Wind className="w-6 h-6 text-resort-gold mt-1" />
                <div>
                  <h4 className="font-bold text-sm uppercase tracking-wide">Pure Air</h4>
                  <p className="text-xs text-resort-dark/60 mt-1">1600m above sea level</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Shield className="w-6 h-6 text-resort-gold mt-1" />
                <div>
                  <h4 className="font-bold text-sm uppercase tracking-wide">Privacy</h4>
                  <p className="text-xs text-resort-dark/60 mt-1">Secluded A-frame villas</p>
                </div>
              </div>
            </div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="aspect-[4/5] rounded-[40px] overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1510312521199-8cf07310327f?auto=format&fit=crop&q=80&w=2670" 
                alt="Luxury yurt interior" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-8 -left-8 w-48 h-48 rounded-[30px] overflow-hidden border-8 border-white shadow-2xl hidden md:block">
               <img 
                src="https://images.unsplash.com/photo-1444131470579-081af04b3cfc?auto=format&fit=crop&q=80&w=2670" 
                alt="Mountains" 
                className="w-full h-full object-cover hover:scale-110 transition-transform"
                referrerPolicy="no-referrer"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Stays */}
      <section className="py-24 bg-resort-dark text-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <span className="text-resort-gold uppercase tracking-widest text-xs font-bold mb-4 block">Refined Lodging</span>
              <h2 className="text-4xl md:text-6xl">Discover your stay</h2>
            </div>
            <Link to="/catalog" className="flex items-center space-x-2 text-resort-gold hover:text-white transition-colors group">
              <span className="uppercase tracking-widest text-xs font-bold">View all accommodations</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: t('rooms.type_yurt'), desc: "Authentic felt dwellings with premium amenities.", img: "https://images.unsplash.com/photo-1541842603094-1a22f7cc82df?auto=format&fit=crop&q=80&w=2670" },
              { title: t('rooms.type_aframe'), desc: "Modern architectural gems deep in the forest.", img: "https://images.unsplash.com/photo-1449156001931-7443422b314e?auto=format&fit=crop&q=80&w=2670" },
              { title: t('rooms.type_bathhouse'), desc: "Rejuvenating traditional Saka steam treatments.", img: "https://images.unsplash.com/photo-1515224526905-51c7d77c7bb8?auto=format&fit=crop&q=80&w=2670" }
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="group cursor-pointer"
              >
                <div className="aspect-[4/3] rounded-3xl overflow-hidden mb-6 relative">
                  <img src={item.img} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors" />
                </div>
                <h3 className="text-xl mb-2">{item.title}</h3>
                <p className="text-white/60 text-sm font-light leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Activities & Additional Services */}
      <section className="py-24 bg-white px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-resort-gold uppercase tracking-widest text-xs font-bold mb-4 block">Day Activities</span>
            <h2 className="text-4xl md:text-6xl font-serif text-resort-dark">Experience the Gorge</h2>
          </div>
          
          <div className="divide-y divide-resort-dark/10 border-y border-resort-dark/10">
            {SERVICES_DATA.map((service) => (
              <motion.div 
                key={service.id}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="py-12 flex flex-col md:flex-row md:items-start justify-between gap-8 group"
              >
                <div className="max-w-md">
                  <h3 className="text-3xl mb-4 group-hover:text-resort-gold transition-colors">{service.title[lang]}</h3>
                  <div className="space-y-3">
                    {service.items.map((sub, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span className="text-resort-dark/60">{sub.name[lang]}</span>
                        <span className="font-medium">{sub.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="text-right flex flex-col items-end">
                  <span className="text-2xl font-serif text-resort-gold mb-2">{service.price}</span>
                  <span className="text-xs uppercase tracking-widest text-resort-dark/40 font-bold">Standard rate</span>
                  <div className="mt-6 flex items-center space-x-2 text-resort-dark md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                    <span className="text-xs font-bold uppercase tracking-widest cursor-pointer">Inquire at reception</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer / Map Section */}
      <section id="contact" className="py-24 bg-resort-cream px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16">
          <div className="space-y-8">
             <h2 className="text-4xl font-serif">Visit Turgen Gorge</h2>
             <div className="space-y-6">
               <div className="flex items-center space-x-4">
                 <div className="w-10 h-10 rounded-full bg-resort-gold/10 flex items-center justify-center text-resort-gold">
                   <MapPin className="w-5 h-5" />
                 </div>
                 <p className="text-resort-dark/80">60km from Almaty City, Kazakhstan</p>
               </div>
               <div className="flex items-center space-x-4">
                 <div className="w-10 h-10 rounded-full bg-resort-gold/10 flex items-center justify-center text-resort-gold">
                   <Wind className="w-5 h-5" />
                 </div>
                 <p className="text-resort-dark/80">Open all seasons (Best: May - October)</p>
               </div>
             </div>
             <div className="pt-8 grid grid-cols-2 gap-8 border-t border-resort-dark/10">
               <div>
                  <h4 className="text-xs uppercase tracking-widest font-bold mb-4">Contact</h4>
                  <p className="text-sm text-resort-dark/60 font-medium">+7 (700) 123 45 67</p>
                  <p className="text-sm text-resort-dark/60 font-medium">hello@turgensai.kz</p>
               </div>
               <div>
                  <h4 className="text-xs uppercase tracking-widest font-bold mb-4">Follow</h4>
                  <p className="text-sm text-resort-dark/60 font-medium">@turgensai_resort</p>
               </div>
             </div>
          </div>
          <div className="h-96 rounded-[40px] overflow-hidden shadow-2xl bg-resort-dark/10 relative">
            <div className="absolute inset-0 flex items-center justify-center text-resort-dark/40 font-serif italic text-xl">
              [ Interactive Map Coming Soon ]
            </div>
            {/* Real map iframe could go here if requested, but description-only for now */}
          </div>
        </div>
      </section>
    </div>
  );
}
