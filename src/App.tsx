/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  Volume2, 
  Award, 
  ShieldAlert, 
  Spade, 
  Star, 
  Home, 
  Calendar,
  History,
  Anchor,
  Wheat,
  MapPin,
  ChevronDown
} from 'lucide-react';
import { cn } from './lib/utils';
import { speakText } from './lib/gemini';

const STORY_TEXT = `Кузнецов Николай Андреевич — имя, которое в нашей семье произносят с особой гордостью. Родившись 14 ноября 1924 года в Калужской области, он посвятил всю жизнь служению народу. В разгар войны, в 1942 году, он ушел на фронт. Лейтенант Кузнецов воевал на Малой земле, защищал Анапу, Тамань и Керчь. За мужество при освобождении Новороссийска он был награжден медалью «За отвагу». После войны Николай Андреевич сменил меч на плуг. Возглавив в 1965 году отстающий совхоз имени Ленина, он за 25 лет превратил его в передовое хозяйство. За трудовую доблесть ему было присвоено звание Героя Социалистического Труда. Его девиз: «Главное — верность нашему делу, жизнь для народа».`;

interface SectionProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  id?: string;
}

const Section = ({ title, icon, children, className, id }: SectionProps) => (
  <motion.section 
    id={id}
    initial={{ opacity: 0, y: 50 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.8, ease: "easeOut" }}
    className={cn("py-20 px-6 max-w-4xl mx-auto border-b border-primary-gold/20 last:border-0", className)}
  >
    <div className="flex items-center gap-4 mb-8">
      <div className="p-3 bg-primary-gold/10 rounded-full text-primary-gold">
        {icon}
      </div>
      <h2 className="text-3xl md:text-4xl font-serif font-bold text-dark-sepia">
        {title}
      </h2>
    </div>
    <div className="text-lg md:text-xl leading-relaxed text-dark-sepia/80 space-y-6">
      {children}
    </div>
  </motion.section>
);

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);

  const stopSpeech = () => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current = null;
    }
    setIsPlaying(false);
  };

  const handleSpeech = async () => {
    if (isPlaying) {
      stopSpeech();
      return;
    }

    setIsLoading(true);
    const audioData = await speakText(STORY_TEXT);
    setIsLoading(false);

    if (audioData) {
      try {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        
        const audioContext = audioContextRef.current;
        const binaryString = window.atob(audioData);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        // Linear16 PCM to Float32
        const pcm16 = new Int16Array(bytes.buffer);
        const float32 = new Float32Array(pcm16.length);
        for (let i = 0; i < pcm16.length; i++) {
          float32[i] = pcm16[i] / 32768;
        }

        const audioBuffer = audioContext.createBuffer(1, float32.length, 24000);
        audioBuffer.getChannelData(0).set(float32);

        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        
        source.onended = () => {
          setIsPlaying(false);
          sourceNodeRef.current = null;
        };

        sourceNodeRef.current = source;
        source.start();
        setIsPlaying(true);
      } catch (err) {
        console.error("Audio playback error:", err);
        setIsPlaying(false);
      }
    }
  };

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  return (
    <div className="min-h-screen bg-warm-beige font-sans overflow-x-hidden selection:bg-primary-gold/30">
      {/* Hero Section */}
      <header className="relative h-screen flex flex-col items-center justify-center text-center px-4 overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2 }}
          className="absolute inset-0 z-0"
        >
          <img 
            src="https://picsum.photos/seed/history/1920/1080?blur=10" 
            alt="Historical Background" 
            className="w-full h-full object-cover opacity-20"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-warm-beige/0 via-warm-beige/50 to-warm-beige" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="relative z-10"
        >
          <div className="mb-6 inline-flex items-center gap-2 px-4 py-1 rounded-full border border-primary-gold/30 bg-primary-gold/5 text-primary-gold text-sm font-medium tracking-widest uppercase">
            <Star className="w-4 h-4" />
            Герой Социалистического Труда
          </div>
          <h1 className="text-5xl md:text-8xl font-serif font-bold text-dark-sepia mb-4 tracking-tight">
            Кузнецов <br />
            Николай Андреевич
          </h1>
          <p className="text-xl md:text-2xl font-serif italic text-dark-sepia/70 max-w-2xl mx-auto mb-10">
            «Главное — верность нашему делу, жизнь для народа»
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              id="listen-story-btn"
              onClick={handleSpeech}
              disabled={isLoading}
              className={cn(
                "group flex items-center gap-3 px-8 py-4 rounded-full transition-all duration-300 font-medium shadow-xl",
                isPlaying 
                  ? "bg-dark-sepia text-warm-beige hover:scale-105" 
                  : "bg-primary-gold text-white hover:bg-primary-gold/90 hover:scale-105 shadow-primary-gold/20"
              )}
            >
              {isLoading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                >
                  <History className="w-5 h-5 text-warm-beige" />
                </motion.div>
              ) : isPlaying ? (
                <Pause className="w-5 h-5 fill-current" />
              ) : (
                <Play className="w-5 h-5 fill-current" />
              )}
              <span>{isPlaying ? "Приостановить" : "Прослушать историю"}</span>
            </button>

            <a 
              href="#biography"
              className="flex items-center gap-3 px-8 py-4 rounded-full border border-dark-sepia/20 text-dark-sepia font-medium hover:bg-dark-sepia/5 transition-colors"
            >
              Читать далее
              <ChevronDown className="w-5 h-5 animate-bounce" />
            </a>
          </div>
        </motion.div>
      </header>

      {/* Main Content */}
      <main className="relative bg-warm-beige z-10 shadow-[0_-20px_50px_rgba(0,0,0,0.05)]">
        {/* Intro */}
        <Section id="biography" title="Пример мужества" icon={<History className="w-6 h-6" />}>
          <p>
            Кузнецов Николай Андреевич — имя, которое в нашей семье произносят с особой гордостью. Это мой прадедушка. Его жизнь — пример мужества, невероятной силы духа и преданности своему делу.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 bg-primary-gold/5 p-8 rounded-3xl border border-primary-gold/10">
             <div className="flex flex-col gap-2">
                <span className="text-primary-gold text-xs font-bold uppercase tracking-widest">Дата рождения</span>
                <span className="text-2xl font-serif">14 ноября 1924</span>
             </div>
             <div className="flex flex-col gap-2">
                <span className="text-primary-gold text-xs font-bold uppercase tracking-widest">Место рождения</span>
                <span className="text-2xl font-serif">д. Вороненка, Калужская обл.</span>
             </div>
          </div>
        </Section>

        {/* Military Path */}
        <Section title="Ратный путь" icon={<Anchor className="w-6 h-6" />}>
          <p>
            В июле 1942 года Черкасским военкоматом был призван в армию. В октябре 1942 года в составе 80 отдельного танко-истребительного батальона был направлен на фронт. 
          </p>
          <div className="relative pl-8 border-l-2 border-primary-gold/30 space-y-12 my-12">
            {[
              { year: "1942", title: "Начало пути", desc: "Воевал на Малой земле в составе 18-й армии под командованием полковника Брежнева." },
              { year: "1943", title: "Малая земля", desc: "Схватки с вражескими танками на подступах к Анапе, на Тамани и под Керчью." },
              { year: "1943", title: "Медаль «За отвагу»", desc: "Памятью об освобождении Новороссийска для него стала почетная медаль." },
              { year: "1944", title: "Демобилизация", desc: "Тяжелое ранение в боях за Крым. В мае 1944 года был демобилизован." }
            ].map((node, i) => (
              <motion.div 
                key={i}
                initial={{ x: -20, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="relative"
              >
                <div className="absolute -left-[41px] top-0 w-4 h-4 rounded-full bg-primary-gold border-4 border-warm-beige ring-1 ring-primary-gold/50" />
                <time className="text-primary-gold font-mono font-bold block mb-1">{node.year}</time>
                <h3 className="text-2xl font-serif font-bold mb-2">{node.title}</h3>
                <p className="text-dark-sepia/70">{node.desc}</p>
              </motion.div>
            ))}
          </div>
        </Section>

        {/* Agriculture */}
        <Section title="Трудовая доблесть" icon={<Wheat className="w-6 h-6" />}>
          <p>
            С 1950 года, после окончания Днепропетровского сельскохозяйственного института, Николай Андреевич сменил не одну должность. С 1965 года он возглавил совхоз им. Ленина в Запорожской области.
          </p>
          <blockquote className="border-l-4 border-primary-gold pl-6 py-4 italic text-2xl font-serif bg-white/50 rounded-r-2xl">
            «За 25 лет сложной, грамотной работы отстающий, утопающий в грязи совхоз стал передовым, обустроенным и известным за пределами района.»
          </blockquote>
          <p>
            Николай Андреевич — участник ВДНХ 1970, 1973, 1982 годов, где за успехи, достигнутые в развитии сельского хозяйства, был отмечен Серебряной медалью.
          </p>
        </Section>

        {/* Awards */}
        <Section title="Награды и признание" icon={<Award className="w-6 h-6" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              "Два ордена Ленина",
              "Орден Трудового Красного Знамени",
              "Орден Отечественной войны I степени",
              "Звание Героя Соц. Труда (1986)",
              "Медаль «За отвагу»",
              "Серебряная медаль ВДНХ",
              "Многочисленные боевые медали"
            ].map((award, i) => (
              <motion.div 
                key={i}
                whileHover={{ scale: 1.02 }}
                className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-primary-gold/10 shadow-sm"
              >
                <Star className="w-5 h-5 text-primary-gold shrink-0" />
                <span className="font-medium text-dark-sepia/90">{award}</span>
              </motion.div>
            ))}
          </div>
          <p className="mt-8">
            Указом Президиума Верховного Совета СССР от 7 июля 1986 г. за проявленную трудовую доблесть Николаю Андреевичу было присвоено высшее звание Героя Социалистического Труда.
          </p>
        </Section>

        {/* Legacy */}
        <Section title="Вечная память" icon={<MapPin className="w-6 h-6" />}>
          <p>
            В 1991 году мой прадед ушел из жизни, оставив о себе светлую память. Позднее, по инициативе жителей с. Благовещенка, была открыта мемориальная доска, а его именем названа главная улица села.
          </p>
          <div className="aspect-video w-full rounded-3xl overflow-hidden mt-8 shadow-2xl relative group">
            <img 
              src="https://picsum.photos/seed/legacy/800/450" 
              alt="Memorial" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-dark-sepia/60 to-transparent flex flex-col justify-end p-8">
               <span className="text-white/60 text-sm uppercase tracking-widest font-bold">Наследие</span>
               <h3 className="text-3xl text-white font-serif font-bold">Улица Николая Кузнецова</h3>
            </div>
          </div>
        </Section>

        {/* Quote Footer */}
        <footer className="py-32 px-6 text-center bg-dark-sepia text-warm-beige relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="h-full w-full bg-[radial-gradient(circle_at_center,_var(--color-primary-gold)_1px,_transparent_1px)] bg-[size:40px_40px]" />
          </div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative z-10 max-w-3xl mx-auto"
          >
            <div className="w-12 h-1 w-24 bg-primary-gold mx-auto mb-8 rounded-full" />
            <p className="text-4xl md:text-5xl font-serif italic mb-8 leading-tight">
              «Главное — верность нашему делу, <br className="hidden md:block" /> жизнь для народа»
            </p>
            <p className="text-primary-gold/60 uppercase tracking-widest font-bold text-sm">
              Завет потомкам от отца Николая Андреевича
            </p>
            
            <div className="mt-20 pt-10 border-t border-white/10 flex flex-col items-center gap-4">
              <div className="flex gap-6 opacity-40">
                <Award className="w-6 h-6" />
                <Star className="w-6 h-6" />
                <Wheat className="w-6 h-6" />
              </div>
              <p className="text-sm opacity-30">
                Создано в память о прадедушке, Кузнецове Николае Андреевиче (1924–1991)
              </p>
            </div>
          </motion.div>
        </footer>
      </main>

      {/* Persistent Audio Indicator */}
      <AnimatePresence>
        {isPlaying && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-8 right-8 z-50 bg-dark-sepia/90 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center gap-4 shadow-2xl"
          >
            <div className="flex items-center gap-1 h-8">
              {[0, 1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  animate={{ height: [8, 24, 12, 28, 8] }}
                  transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.1 }}
                  className="w-1 bg-primary-gold rounded-full"
                />
              ))}
            </div>
            <div className="flex flex-col">
              <span className="text-xs uppercase tracking-widest text-primary-gold font-bold">История звучит</span>
              <span className="text-sm text-white/80">О жизни Н.А. Кузнецова</span>
            </div>
            <button 
              onClick={() => {
                stopSpeech();
              }}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
            >
              <Pause className="w-4 h-4 text-white" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
