
import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { Instagram, ShieldAlert, Target, Siren, Clock, Calendar, ChevronRight, Hash, Terminal, MapPin } from 'lucide-react';
import { STORES, CAMPAIGN_START } from './constants';
import { TimeLeft } from './types';

// --- Custom Brand Icons ---

/**
 * High-Fidelity WhatsApp Icon
 * Uses separate paths for bubble and handset to prevent rendering artifacts.
 */
const WhatsAppIcon: React.FC<{ size?: number; className?: string }> = ({ size = 24, className = "" }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Clean Bubble Path */}
    <path d="M12.036 2C6.49 2 2 6.49 2 12.036c0 1.765.457 3.486 1.325 5L2 22l5.087-1.335c1.464.798 3.116 1.218 4.793 1.218h.004c5.545 0 10.035-4.49 10.035-10.035C21.919 6.49 17.581 2 12.036 2zM12.036 20.37h-.003c-1.503 0-2.977-.404-4.264-1.168l-.306-.182-3.172.831.846-3.097-.2-.319a8.312 8.312 0 0 1-1.275-4.4c.002-4.595 3.738-8.332 8.336-8.332 2.227 0 4.32.868 5.894 2.44 1.574 1.573 2.44 3.666 2.44 5.892-.002 4.597-3.74 8.333-8.336 8.333z" />
    {/* Handset Path - Separate to ensure no fill artifacts */}
    <path d="M15.474 13.567c-.189-.095-1.118-.552-1.291-.615-.173-.063-.3-.095-.426.095-.126.189-.488.615-.598.741-.11.126-.22.142-.41.047-.189-.095-.798-.294-1.52-.938-.561-.501-.94-1.118-1.05-1.308-.11-.189-.012-.292.083-.386.086-.085.189-.22.284-.33.095-.11.126-.189.189-.315.063-.126.032-.236-.016-.331-.047-.095-.426-1.024-.583-1.402-.153-.367-.309-.318-.426-.324-.11-.005-.236-.006-.363-.006-.126 0-.33.047-.504.236-.173.189-.661.646-.661 1.575 0 .93.677 1.828.772 1.954.095.126 1.332 2.033 3.226 2.851.45.195.802.311 1.076.398.453.144.865.124 1.191.075.363-.054 1.118-.457 1.275-.898.158-.44.158-.819.11-1.024-.047-.078-.173-.126-.362-.22z" />
  </svg>
);

// --- HUD Decorative Elements ---

const CornerBracket: React.FC<{ className?: string }> = ({ className = "" }) => (
  <div className={`absolute w-4 h-4 pointer-events-none ${className}`}>
    <div className="absolute top-0 left-0 w-full h-[1px] bg-[#22FF2F]/40" />
    <div className="absolute top-0 left-0 w-[1px] h-full bg-[#22FF2F]/40" />
  </div>
);

const TacticalFrame: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => (
  <div className={`relative ${className}`}>
    <CornerBracket className="top-0 left-0" />
    <CornerBracket className="top-0 right-0 rotate-90" />
    <CornerBracket className="bottom-0 left-0 -rotate-90" />
    <CornerBracket className="bottom-0 right-0 rotate-180" />
    {children}
  </div>
);

// --- Animation Variants ---

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

// --- Utility Components ---

const GlowButton: React.FC<{ children: React.ReactNode; className?: string; onClick?: () => void }> = ({ children, className = '', onClick }) => (
  <motion.button 
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`group relative px-10 py-5 bg-[#22FF2F] text-black font-black uppercase tracking-[0.2em] transition-all duration-300 shadow-[0_0_20px_rgba(34,255,47,0.3)] hover:shadow-[0_0_40px_rgba(34,255,47,0.6)] flex items-center justify-center gap-3 overflow-hidden w-fit ${className}`}
    style={{ clipPath: 'polygon(5% 0, 100% 0, 100% 75%, 95% 100%, 0 100%, 0 25%)' }}
  >
    <span className="relative z-10 flex items-center justify-center gap-2 text-sm">
      {children}
    </span>
    <div className="absolute inset-0 bg-white/30 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 ease-in-out" />
  </motion.button>
);

const SectionTitle: React.FC<{ title: string; subtitle?: string }> = ({ title, subtitle }) => (
  <div className="mb-20 text-center relative">
    <motion.div
      initial={{ width: 0 }}
      whileInView={{ width: "100px" }}
      viewport={{ once: true }}
      className="h-[2px] bg-[#22FF2F] mx-auto mb-6"
    />
    <motion.h2 
      initial={{ opacity: 0, letterSpacing: "0.5em" }}
      whileInView={{ opacity: 1, letterSpacing: "-0.02em" }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
      className="text-5xl md:text-8xl font-black uppercase italic tracking-tighter text-white leading-none"
    >
      {title}
    </motion.h2>
    {subtitle && (
      <motion.p 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.4 }}
        className="mt-6 text-[#22FF2F]/80 font-mono uppercase tracking-[0.4em] text-xs max-w-xl mx-auto"
      >
        <span className="opacity-50 mr-2">[INFO]</span> {subtitle}
      </motion.p>
    )}
  </div>
);

// --- Page Sections ---

const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 w-full z-[100] transition-all duration-500 ${scrolled ? 'bg-black/95 backdrop-blur-xl border-b border-[#22FF2F]/20 py-4' : 'bg-transparent py-8'}`}>
      <div className="max-w-7xl mx-auto px-8 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 border border-[#22FF2F] flex items-center justify-center group cursor-pointer overflow-hidden">
            <Target className="text-[#22FF2F] group-hover:scale-125 transition-transform" size={20} />
          </div>
          <div className="flex flex-col">
            <span className="font-black italic text-xl tracking-tighter text-white leading-none">OPERAÇÃO</span>
            <span className="font-mono text-[10px] text-[#22FF2F] tracking-[0.3em] font-bold">PREÇOS BAIXOS</span>
          </div>
        </div>
        <div className="hidden md:flex gap-12 text-[10px] font-mono font-bold uppercase tracking-[0.3em] text-gray-500">
          {['Sobre', 'Lojas', 'Cronograma'].map((item) => (
            <a 
              key={item}
              href={`#${item === 'Lojas' ? 'lojas' : item.toLowerCase()}`} 
              className="relative group py-2 hover:text-white transition-colors"
            >
              {item}
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#22FF2F] group-hover:w-full transition-all duration-300" />
            </a>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <div className="w-2 h-2 rounded-full bg-[#22FF2F] animate-pulse shadow-[0_0_10px_#22FF2F]" />
          <span className="text-[9px] font-mono text-[#22FF2F] hidden sm:inline uppercase font-bold tracking-widest">STATUS: EM AÇÃO</span>
        </div>
      </div>
    </nav>
  );
};

const Hero: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const difference = CAMPAIGN_START.getTime() - now.getTime();

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative min-h-[110vh] flex items-center justify-center overflow-hidden py-32">
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#0B1F14] via-black to-black"></div>
      
      {/* HUD Background Decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-1/4 left-10 w-32 h-px bg-[#22FF2F]" />
        <div className="absolute top-1/4 left-10 h-32 w-px bg-[#22FF2F]" />
        <div className="absolute bottom-1/4 right-10 w-32 h-px bg-[#22FF2F]" />
        <div className="absolute bottom-1/4 right-10 h-32 w-px bg-[#22FF2F]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-[1px] border-[#22FF2F]/10 rounded-full w-[800px] h-[800px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-[1px] border-[#22FF2F]/5 rounded-full w-[1200px] h-[1200px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-4 px-10 py-4 border border-[#22FF2F]/60 bg-[#22FF2F]/10 rounded-full mb-12 shadow-[0_0_30px_rgba(34,255,47,0.3)] backdrop-blur-md"
        >
          <Siren size={20} className="text-[#22FF2F] animate-pulse" />
          <span className="text-xs md:text-sm font-mono font-black uppercase tracking-[0.5em] text-[#22FF2F]">Missão Tática Iniciada</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, ease: "circOut" }}
          className="w-full max-w-5xl mx-auto mb-12 relative px-4"
        >
          <img 
            src="https://i.ibb.co/8gZy7CdS/HEADER.png" 
            alt="Operação Preços Baixos" 
            className="w-full h-auto drop-shadow-[0_0_60px_rgba(34,255,47,0.4)] relative z-10"
          />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-[#22FF2F]/5 blur-[120px] rounded-full" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-lg md:text-3xl text-gray-300 mb-16 max-w-3xl mx-auto font-light leading-relaxed tracking-tight"
        >
          Os preços mais agressivos do ano em Saltos del Guairá. <br />
          <span className="font-black italic text-white">Prepare-se para o ataque iminente.</span>
        </motion.p>

        {/* Tactical Countdown */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10 max-w-4xl mx-auto mb-20">
          {[
            { label: 'DIAS', value: timeLeft.days, id: 'D' },
            { label: 'HORAS', value: timeLeft.hours, id: 'H' },
            { label: 'MIN', value: timeLeft.minutes, id: 'M' },
            { label: 'SEG', value: timeLeft.seconds, id: 'S' },
          ].map((unit, i) => (
            <motion.div 
              key={unit.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 + i * 0.1 }}
              className="relative p-8 bg-black/60 border border-[#22FF2F]/30 backdrop-blur-xl group hover:border-[#22FF2F] transition-all duration-500 overflow-hidden"
              style={{ clipPath: 'polygon(15% 0, 100% 0, 100% 85%, 85% 100%, 0 100%, 0 15%)' }}
            >
              <div className="absolute top-2 left-2 text-[8px] font-mono text-[#22FF2F]/40 font-bold uppercase">{unit.id}_BLOCK</div>
              <div className="text-4xl md:text-6xl font-black text-[#22FF2F] font-mono tracking-tighter">
                {unit.value.toString().padStart(2, '0')}
              </div>
              <div className="text-[10px] uppercase tracking-[0.4em] text-gray-500 mt-4 font-bold">{unit.label}</div>
              <div className="absolute bottom-0 right-0 w-12 h-12 bg-[#22FF2F]/5 -rotate-45 translate-x-1/2 translate-y-1/2 group-hover:bg-[#22FF2F]/10 transition-colors" />
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="flex justify-center"
        >
          <GlowButton onClick={() => document.getElementById('lojas')?.scrollIntoView()}>
            Explorar Lojas Parceiras <ChevronRight size={20} />
          </GlowButton>
        </motion.div>
      </div>

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-[#22FF2F]/30 animate-bounce cursor-pointer" onClick={() => document.getElementById('about')?.scrollIntoView()}>
        <Terminal size={32} />
      </div>
    </section>
  );
};

const About: React.FC = () => {
  return (
    <section id="about" className="py-32 relative overflow-hidden bg-black">
      {/* Moving Tape (Top) */}
      <div className="absolute top-0 left-0 w-full overflow-hidden h-24 pointer-events-none border-y border-[#22FF2F]/20 flex items-center bg-black/80 backdrop-blur-sm z-10">
        <div className="w-max flex items-center animate-[scroll_40s_linear_infinite]">
           {Array.from({length: 40}).map((_, i) => (
             <div key={i} className="flex items-center shrink-0">
               <div className="h-16 w-8 bg-[#22FF2F] -skew-x-[25deg] mx-10 shadow-[0_0_15px_rgba(34,255,47,0.5)]" />
               <span className="text-white font-black text-4xl italic tracking-widest drop-shadow-[0_0_15px_rgba(255,255,255,0.7)] uppercase">DESCONTOS TÁTICOS</span>
             </div>
           ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-8 text-center pt-48 pb-20">
        <SectionTitle title="Uma União Total" subtitle="Dossiê de Missão Oficial" />
        <div className="max-w-4xl mx-auto mb-20">
          <p className="text-2xl md:text-3xl text-white leading-relaxed font-light">
            Pela primeira vez em <span className="text-[#22FF2F] font-black italic">Saltos del Guairá</span>, as maiores potências do varejo se uniram sob um único comando tático. 
            A <span className="text-[#22FF2F] font-black">OPERAÇÃO PREÇOS BAIXOS</span> é uma ofensiva coordenada para redefinir o mercado.
          </p>
        </div>

        <motion.div 
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-10"
        >
          {[
            { icon: <ShieldAlert size={32} />, title: "Preços Bloqueados", desc: "Protocolos de negociação agressiva para garantir the menor valor final." },
            { icon: <Target size={32} />, title: "Alvos Selecionados", desc: "Curadoria de produtos premium com descontos de impacto imediato." },
            { icon: <Siren size={32} />, title: "Ação Imediata", desc: "Janela de oportunidade restrita com estoque de alta rotatividade." }
          ].map((item, i) => (
            <motion.div 
              key={i}
              variants={fadeInUp}
              whileHover={{ y: -8, borderColor: '#22FF2F' }}
              className="p-10 border border-[#22FF2F]/10 bg-[#0B1F14]/40 backdrop-blur-md rounded-2xl text-left relative group overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 opacity-10 font-mono text-4xl font-black italic">0{i+1}</div>
              <div className="text-[#22FF2F] mb-8 group-hover:scale-110 transition-transform origin-left">{item.icon}</div>
              <h3 className="text-xl font-black uppercase mb-4 text-white tracking-widest">{item.title}</h3>
              <p className="text-gray-400 font-medium leading-relaxed">{item.desc}</p>
              <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[#22FF2F] scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Moving Tape (Bottom) */}
      <div className="absolute bottom-0 left-0 w-full overflow-hidden h-24 pointer-events-none border-y border-[#22FF2F]/20 flex items-center bg-black/80 backdrop-blur-sm z-10">
        <div className="w-max flex items-center animate-[scroll-reverse_45s_linear_infinite]">
           {Array.from({length: 40}).map((_, i) => (
             <div key={i} className="flex items-center shrink-0">
               <div className="h-16 w-8 bg-[#22FF2F] -skew-x-[25deg] mx-10 shadow-[0_0_15px_rgba(34,255,47,0.5)]" />
               <span className="text-white font-black text-4xl italic tracking-widest drop-shadow-[0_0_15px_rgba(255,255,255,0.7)] uppercase">DESCONTOS</span>
             </div>
           ))}
        </div>
      </div>
      
      <style>{`
        @keyframes scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @keyframes scroll-reverse { 0% { transform: translateX(-50%); } 100% { transform: translateX(0); } }
      `}</style>
    </section>
  );
};

const Impact: React.FC = () => {
  return (
    <section className="py-40 bg-gradient-to-b from-black to-[#0B1F14] relative">
      <div className="max-w-7xl mx-auto px-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-20">
          <div className="flex-1 text-center lg:text-left">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="mb-6 font-mono text-[#22FF2F] font-bold tracking-[0.5em] uppercase text-xs"
            >
              [STATUS: IMPACTO MÁXIMO]
            </motion.div>
            <h2 className="text-8xl md:text-[10rem] font-black italic text-white tracking-tighter leading-[0.85] mb-8">
              ATÉ <br />
              <motion.span 
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="text-[#22FF2F] drop-shadow-[0_0_50px_rgba(34,255,47,0.7)]"
              >
                70% OFF
              </motion.span>
            </h2>
            <p className="text-gray-400 text-xl font-mono uppercase tracking-[0.3em] font-medium">Agressividade absoluta em todos os setores.</p>
          </div>
          <div className="grid grid-cols-2 gap-8">
            {[50, 60, 30, 40].map((val, i) => (
              <motion.div 
                key={val}
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1, type: "spring" }}
                viewport={{ once: true }}
                className="w-40 h-40 md:w-52 md:h-52 border-2 border-[#22FF2F]/20 flex flex-col items-center justify-center bg-black/40 backdrop-blur-xl group hover:border-[#22FF2F] transition-all duration-500 hover:shadow-[0_0_50px_rgba(34,255,47,0.3)] relative"
                style={{ clipPath: 'polygon(20% 0, 100% 0, 100% 80%, 80% 100%, 0 100%, 0 20%)' }}
              >
                <div className="absolute top-3 left-3 w-2 h-2 bg-[#22FF2F]/40" />
                <span className="text-4xl md:text-6xl font-black text-[#22FF2F] mb-1">{val}%</span>
                <span className="text-[10px] text-white uppercase font-black tracking-[0.2em]">DE DESCONTO</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const Stores: React.FC = () => {
  return (
    <section id="lojas" className="py-32 bg-black px-8">
      <div className="max-w-7xl mx-auto">
        <SectionTitle title="Unidades de Ataque" subtitle="Lojas Participantes Confirmadas" />
        <motion.div 
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {STORES.map((store) => (
            <motion.div 
              key={store.id}
              variants={fadeInUp}
              whileHover={{ 
                y: -12,
                boxShadow: "0 20px 60px rgba(0,0,0,0.8), 0 0 30px rgba(34,255,47,0.2)"
              }}
              className="group relative bg-[#0B1F14]/20 border border-white/5 p-8 transition-all duration-500 hover:border-[#22FF2F] overflow-hidden"
              style={{ clipPath: 'polygon(0 0, 100% 0, 100% 90%, 90% 100%, 0 100%)' }}
            >
              <div className="absolute top-2 right-4 text-[9px] font-mono text-[#22FF2F]/30 font-bold uppercase">ID_{store.id.padStart(3, '0')}</div>
              
              <div className="relative mb-8 overflow-hidden aspect-square border border-white/10 group-hover:border-[#22FF2F]/40 transition-colors">
                <img 
                  src={store.logo} 
                  alt={store.name} 
                  className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-110 group-hover:rotate-1"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              
              <h3 className="text-xl font-black text-white mb-2 group-hover:text-[#22FF2F] transition-colors uppercase tracking-tight leading-tight">{store.name}</h3>
              <div className="flex items-center gap-2 mb-8">
                <Hash size={12} className="text-[#22FF2F]" />
                <p className="text-[11px] text-gray-400 font-mono uppercase tracking-widest font-bold">{store.category}</p>
              </div>
              
              <div className="flex gap-4">
                {[
                  { icon: <Instagram size={18} />, url: `https://instagram.com/${store.instagram}` },
                  { icon: <WhatsAppIcon size={18} />, url: `https://wa.me/${store.whatsapp}` },
                  { icon: <MapPin size={18} />, url: store.location }
                ].map((social, idx) => (
                  <a 
                    key={idx}
                    href={social.url} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="w-12 h-12 flex items-center justify-center border border-white/10 hover:border-[#22FF2F] hover:bg-[#22FF2F] text-white hover:text-black transition-all duration-300"
                    style={{ clipPath: 'polygon(20% 0, 100% 0, 100% 80%, 80% 100%, 0 100%, 0 20%)' }}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>

              {/* HUD Corner Decor */}
              <div className="absolute bottom-0 right-0 w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute bottom-2 right-2 w-[1px] h-4 bg-[#22FF2F]" />
                <div className="absolute bottom-2 right-2 h-[1px] w-4 bg-[#22FF2F]" />
              </div>
            </motion.div>
          ))}
        </motion.div>
        
        <div className="mt-24 text-center">
          <motion.div 
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-[#22FF2F] font-mono uppercase tracking-[0.5em] text-xs font-black"
          >
            [CONECTE-SE DIRETAMENTE COM AS UNIDADES]
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const Details: React.FC = () => {
  return (
    <section id="cronograma" className="py-40 bg-[#0B1F14]/10 border-t border-white/5 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#22FF2F]/40 to-transparent" />
      <div className="max-w-5xl mx-auto px-8 text-center relative z-10">
        <SectionTitle title="Cronograma" subtitle="Janela de Operação Ativa" />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-32 items-center justify-center">
          <TacticalFrame className="p-10 bg-black/40 backdrop-blur-xl border border-white/5">
            <Calendar className="mx-auto mb-6 text-[#22FF2F]" size={48} />
            <p className="text-[10px] uppercase tracking-[0.5em] text-gray-500 font-mono mb-4 font-black">START_POINT</p>
            <h4 className="text-5xl md:text-7xl font-black text-white italic tracking-tighter">01/03</h4>
            <div className="mt-4 text-[#22FF2F] font-mono text-xs font-bold uppercase">MARÇO 2026</div>
          </TacticalFrame>
          
          <TacticalFrame className="p-10 bg-black/40 backdrop-blur-xl border border-white/5">
            <Clock className="mx-auto mb-6 text-[#22FF2F]" size={48} />
            <p className="text-[10px] uppercase tracking-[0.5em] text-gray-500 font-mono mb-4 font-black">END_POINT</p>
            <h4 className="text-5xl md:text-7xl font-black text-white italic tracking-tighter">12/04</h4>
            <div className="mt-4 text-[#22FF2F] font-mono text-xs font-bold uppercase">ABRIL 2026</div>
          </TacticalFrame>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          className="mt-32 p-10 border-2 border-dashed border-[#22FF2F]/30 inline-block"
        >
          <p className="text-4xl md:text-6xl font-black uppercase text-[#22FF2F] italic tracking-[0.1em] animate-pulse">
            NÃO FIQUE DE FORA!
          </p>
        </motion.div>
      </div>
    </section>
  );
};

const Footer: React.FC = () => {
  return (
    <footer className="pt-40 pb-20 bg-black relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-8">
        <div className="relative p-16 md:p-32 bg-[#0B1F14]/30 border border-[#22FF2F]/20 rounded-[3rem] overflow-hidden text-center group">
          <div className="absolute inset-0 bg-gradient-to-br from-[#22FF2F]/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
          
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-8xl font-black italic tracking-tighter text-white mb-12 leading-none"
          >
            É AGORA OU <br />
            <span className="text-[#22FF2F]">PAGA MAIS CARO.</span>
          </h2>
          <div className="flex justify-center">
            <GlowButton className="mx-auto">
              INICIAR OPERAÇÃO <Siren size={18} />
            </GlowButton>
          </div>
          
          <div className="absolute top-8 left-8 text-[10px] font-mono text-[#22FF2F]/30 uppercase tracking-[0.4em] font-black">[PROTOCOLO_FINAL_ATENDIDO]</div>
        </div>

        <div className="mt-40 pt-16 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 border-2 border-[#22FF2F] flex items-center justify-center">
              <Target className="text-[#22FF2F]" size={24} />
            </div>
            <div className="flex flex-col">
              <span className="font-black italic text-2xl tracking-tighter text-white">OPERAÇÃO</span>
              <span className="font-mono text-[10px] text-[#22FF2F] tracking-[0.4em] font-bold">PREÇOS BAIXOS</span>
            </div>
          </div>
          
          <div className="text-[10px] font-mono text-gray-600 uppercase tracking-[0.4em] font-black text-center">
            © 2026 MISSÃO SALTOS DEL GUAIRÁ // ALL RIGHTS RESERVED
          </div>
          
          <div className="flex gap-10">
            <motion.a whileHover={{ y: -5, color: '#22FF2F' }} href="#" className="text-gray-500 transition-colors">
              <Instagram size={24} />
            </motion.a>
            <motion.a whileHover={{ y: -5, color: '#22FF2F' }} href="#" className="text-gray-500 transition-colors">
              <WhatsAppIcon size={24} />
            </motion.a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default function App() {
  return (
    <div className="bg-black min-h-screen selection:bg-[#22FF2F] selection:text-black">
      <Navbar />
      <Hero />
      <About />
      <Impact />
      <Stores />
      <Details />
      <Footer />
    </div>
  );
}
