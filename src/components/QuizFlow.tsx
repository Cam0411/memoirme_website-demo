import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, ArrowRight, ArrowLeft, Sparkles, Timer, Mic, Play, 
  CheckCircle2, ShieldCheck, Star, Gift, BookOpen, Download,
  History, AlertCircle, ChevronRight, MessageSquare, Clock, 
  Smile, Meh, Frown, AlertTriangle, Moon, Briefcase, Heart, 
  Users, Wallet, Activity, User, HelpCircle, Globe, Music, 
  Coffee, Dumbbell, Zap, Ghost, EyeOff, Share2, Save
} from 'lucide-react';
import { Language } from '../types';
import { translations } from '../App';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface QuizFlowProps {
  language: Language;
  onClose: () => void;
  onComplete: () => void;
}

const Confetti = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-[110]">
      {[...Array(50)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ 
            x: "50%", 
            y: "50%", 
            scale: 0,
            rotate: 0 
          }}
          animate={{ 
            x: `${Math.random() * 100}%`, 
            y: `${Math.random() * 100}%`,
            scale: [0, 1, 0.5, 0],
            rotate: 360,
            opacity: [0, 1, 1, 0]
          }}
          transition={{ 
            duration: 2 + Math.random() * 2,
            ease: "easeOut"
          }}
          className="absolute w-2 h-2 rounded-sm"
          style={{ 
            backgroundColor: ['#6366f1', '#ec4899', '#8b5cf6', '#fbbf24', '#10b981'][Math.floor(Math.random() * 5)]
          }}
        />
      ))}
    </div>
  );
};

const QuizFlow: React.FC<QuizFlowProps> = ({ language, onClose, onComplete }) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes timer
  const [showExitPopup, setShowExitPopup] = useState(false);
  const [showSavePopup, setShowSavePopup] = useState(false);
  const [microReward, setMicroReward] = useState<string | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);

  const t = {
    vi: {
      intro: {
        badge: "Khám phá bản thân",
        title: "3 phút để thấu hiểu",
        titleItalic: "tâm hồn bạn",
        desc: "Dành 3 phút mỗi ngày giúp giảm 30% căng thẳng. Bắt đầu hành trình chữa lành ngay bây giờ.",
        cta: "Bắt đầu trắc nghiệm",
        roi: "3 phút/ngày = 30% ít stress hơn"
      },
      steps: [
        {
          q: "Bạn cảm thấy thế nào HÔM NAY?",
          type: "emoji",
          options: [
            { label: "Vui", icon: <Smile className="w-8 h-8" />, emoji: "😊" },
            { label: "Bình thường", icon: <Meh className="w-8 h-8" />, emoji: "😐" },
            { label: "Buồn", icon: <Frown className="w-8 h-8" />, emoji: "😢" },
            { label: "Lo lắng", icon: <AlertTriangle className="w-8 h-8" />, emoji: "😰" },
            { label: "Mệt mỏi", icon: <Moon className="w-8 h-8" />, emoji: "😴" }
          ],
          reward: "Cảm ơn bạn đã trung thực với cảm xúc của mình!"
        },
        {
          q: "Câu nào giống bạn nhất?",
          type: "select",
          options: [
            "Mình đang quá tải",
            "Mình cảm thấy cô đơn",
            "Mình không biết mình muốn gì",
            "Mình ổn, chỉ hơi mệt"
          ],
          reward: "Nhìn nhận bản thân là bước đầu của sự thấu hiểu."
        },
        {
          q: "Điều gì đang ảnh hưởng bạn nhiều nhất?",
          sub: "(Cho chọn TỐI ĐA 3)",
          type: "multi",
          max: 3,
          options: [
            { label: "Công việc", icon: <Briefcase className="w-5 h-5" /> },
            { label: "Tình cảm", icon: <Heart className="w-5 h-5" /> },
            { label: "Gia đình", icon: <Users className="w-5 h-5" /> },
            { label: "Tài chính", icon: <Wallet className="w-5 h-5" /> },
            { label: "Sức khỏe", icon: <Activity className="w-5 h-5" /> },
            { label: "Bạn bè", icon: <Users className="w-5 h-5" /> },
            { label: "Tương lai", icon: <Zap className="w-5 h-5" /> },
            { label: "Bản thân", icon: <User className="w-5 h-5" /> },
            { label: "Khác", icon: <HelpCircle className="w-5 h-5" /> }
          ],
          reward: "Xác định nguồn gốc giúp bạn kiểm soát tốt hơn."
        },
        {
          q: "Bạn THƯỜNG cảm thấy vậy khi nào?",
          type: "time",
          options: [
            { label: "Sáng sớm (6-9h)", icon: <Clock className="w-5 h-5" /> },
            { label: "Giữa trưa (12-14h)", icon: <Clock className="w-5 h-5" /> },
            { label: "Chiều tối (17-20h)", icon: <Clock className="w-5 h-5" /> },
            { label: "Đêm khuya (21h+)", icon: <Clock className="w-5 h-5" /> },
            { label: "Không cố định", icon: <History className="w-5 h-5" /> }
          ],
          reward: "Nhận biết thói quen giúp bạn chuẩn bị tâm lý tốt hơn."
        },
        {
          q: "Khi cảm thấy vậy, bạn thường làm gì?",
          sub: "(Chọn tất cả đúng với bạn)",
          type: "multi",
          options: [
            { label: "Lên mạng", icon: <Globe className="w-5 h-5" /> },
            { label: "Nghe nhạc", icon: <Music className="w-5 h-5" /> },
            { label: "Ngủ", icon: <Moon className="w-5 h-5" /> },
            { label: "Nói chuyện", icon: <MessageSquare className="w-5 h-5" /> },
            { label: "Ăn uống", icon: <Coffee className="w-5 h-5" /> },
            { label: "Tập thể dục", icon: <Dumbbell className="w-5 h-5" /> },
            { label: "Làm việc", icon: <Briefcase className="w-5 h-5" /> },
            { label: "Im lặng", icon: <EyeOff className="w-5 h-5" /> }
          ],
          reward: "Mọi cách đối phó đều đáng trân trọng, hãy tìm cách lành mạnh nhất."
        }
      ],
      analyzing: "Đang phân tích dữ liệu tâm hồn...",
      result: {
        title: "Profile cảm xúc của bạn",
        badge: "Smart AI Analysis",
        timer: "Kết quả sẽ biến mất sau:",
        testimonial: "50,000 người đã lưu kết quả và bắt đầu hành trình",
        offer: "Món quà dành riêng cho bạn: 1 tháng dùng thử Premium MIỄN PHÍ",
        cta: "Nhận quà & Tải App ngay",
        chart: {
          work: "Công việc",
          relation: "Mối quan hệ",
          inner: "Nội tâm"
        },
        pattern: "Bạn thường cảm thấy {mood} vào {time}",
        insight: "{percent}% người giống bạn dùng {action} để đối phó"
      },
      savePopup: {
        title: "Muốn lưu kết quả này không?",
        download: "Tải về ảnh",
        save: "Lưu vào app"
      },
      exit: {
        title: "Bạn đã hoàn thành 80%!",
        desc: "Chỉ còn vài bước nữa để nhận món quà 1 tháng Premium và lộ trình cá nhân hóa. Bạn có muốn tiếp tục?",
        continue: "Tiếp tục ngay",
        save: "Lưu lại làm sau"
      }
    },
    en: {
      intro: {
        badge: "Self Discovery",
        title: "3 minutes to understand",
        titleItalic: "your soul",
        desc: "3 minutes a day helps reduce stress by 30%. Start your healing journey now.",
        cta: "Start Quiz",
        roi: "3 mins/day = 30% less stress"
      },
      steps: [
        {
          q: "How are you feeling TODAY?",
          type: "emoji",
          options: [
            { label: "Happy", icon: <Smile className="w-8 h-8" />, emoji: "😊" },
            { label: "Neutral", icon: <Meh className="w-8 h-8" />, emoji: "😐" },
            { label: "Sad", icon: <Frown className="w-8 h-8" />, emoji: "😢" },
            { label: "Anxious", icon: <AlertTriangle className="w-8 h-8" />, emoji: "😰" },
            { label: "Tired", icon: <Moon className="w-8 h-8" />, emoji: "😴" }
          ],
          reward: "Thank you for being honest with your feelings!"
        },
        {
          q: "Which statement fits you best?",
          type: "select",
          options: [
            "I'm feeling overwhelmed",
            "I'm feeling lonely",
            "I don't know what I want",
            "I'm okay, just a bit tired"
          ],
          reward: "Self-recognition is the first step to understanding."
        },
        {
          q: "What is affecting you the most?",
          sub: "(Select UP TO 3)",
          type: "multi",
          max: 3,
          options: [
            { label: "Work", icon: <Briefcase className="w-5 h-5" /> },
            { label: "Relationships", icon: <Heart className="w-5 h-5" /> },
            { label: "Family", icon: <Users className="w-5 h-5" /> },
            { label: "Finance", icon: <Wallet className="w-5 h-5" /> },
            { label: "Health", icon: <Activity className="w-5 h-5" /> },
            { label: "Friends", icon: <Users className="w-5 h-5" /> },
            { label: "Future", icon: <Zap className="w-5 h-5" /> },
            { label: "Self", icon: <User className="w-5 h-5" /> },
            { label: "Other", icon: <HelpCircle className="w-5 h-5" /> }
          ],
          reward: "Identifying sources helps you gain better control."
        },
        {
          q: "When do you USUALLY feel this way?",
          type: "time",
          options: [
            { label: "Early morning (6-9h)", icon: <Clock className="w-5 h-5" /> },
            { label: "Noon (12-14h)", icon: <Clock className="w-5 h-5" /> },
            { label: "Evening (17-20h)", icon: <Clock className="w-5 h-5" /> },
            { label: "Late night (21h+)", icon: <Clock className="w-5 h-5" /> },
            { label: "Irregular", icon: <History className="w-5 h-5" /> }
          ],
          reward: "Recognizing patterns helps you prepare better mentally."
        },
        {
          q: "What do you usually do when feeling this way?",
          sub: "(Select all that apply)",
          type: "multi",
          options: [
            { label: "Go online", icon: <Globe className="w-5 h-5" /> },
            { label: "Listen to music", icon: <Music className="w-5 h-5" /> },
            { label: "Sleep", icon: <Moon className="w-5 h-5" /> },
            { label: "Talk to someone", icon: <MessageSquare className="w-5 h-5" /> },
            { label: "Eat/Drink", icon: <Coffee className="w-5 h-5" /> },
            { label: "Exercise", icon: <Dumbbell className="w-5 h-5" /> },
            { label: "Work", icon: <Briefcase className="w-5 h-5" /> },
            { label: "Stay silent", icon: <EyeOff className="w-5 h-5" /> }
          ],
          reward: "Every coping mechanism is valid, find the healthiest one."
        }
      ],
      analyzing: "Analyzing your soul data...",
      result: {
        title: "Your Emotional Profile",
        badge: "Smart AI Analysis",
        timer: "Results disappear in:",
        testimonial: "50,000 people saved their results and started",
        offer: "Special Gift for You: 1 Month Premium Trial FREE",
        cta: "Claim Gift & Download Now",
        chart: {
          work: "Work",
          relation: "Relationships",
          inner: "Inner Self"
        },
        pattern: "You usually feel {mood} at {time}",
        insight: "{percent}% of people like you use {action} to cope"
      },
      savePopup: {
        title: "Want to save these results?",
        download: "Download image",
        save: "Save to app"
      },
      exit: {
        title: "You're 80% finished!",
        desc: "Only a few steps left to get your 1-month Premium gift and personalized roadmap. Continue?",
        continue: "Continue Now",
        save: "Save for later"
      }
    }
  }[language];

  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (showResult) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [showResult]);

  useEffect(() => {
    let interval: any;
    if (showResult && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showResult, timeLeft]);

  const handleNext = (answer: any) => {
    const newAnswers = { ...answers, [step]: answer };
    setAnswers(newAnswers);
    setSelectedOptions([]);
    
    // Show micro reward
    if (t.steps[step]?.reward) {
      setMicroReward(t.steps[step].reward);
      setTimeout(() => setMicroReward(null), 2000);
    }

    if (step < t.steps.length - 1) {
      setStep(step + 1);
    } else {
      startAnalysis();
    }
  };

  const toggleOption = (option: string, max?: number) => {
    if (selectedOptions.includes(option)) {
      setSelectedOptions(selectedOptions.filter(o => o !== option));
    } else {
      if (max && selectedOptions.length >= max) return;
      setSelectedOptions([...selectedOptions, option]);
    }
  };

  const startAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setShowResult(true);
    }, 3000);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
      setSelectedOptions([]);
    }
  };

  const stepColors = [
    'from-indigo-50/50 to-purple-50/50',
    'from-pink-50/50 to-rose-50/50',
    'from-amber-50/50 to-orange-50/50',
    'from-emerald-50/50 to-teal-50/50',
    'from-blue-50/50 to-cyan-50/50'
  ];

  const progress = ((step + 1) / t.steps.length) * 100;

  const chartData = [
    { name: t.result.chart.work, value: 35, color: '#6366f1' },
    { name: t.result.chart.relation, value: 40, color: '#ec4899' },
    { name: t.result.chart.inner, value: 25, color: '#8b5cf6' }
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
      {showConfetti && <Confetti />}
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`relative w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl overflow-hidden flex flex-col h-[650px] transition-all duration-1000 bg-gradient-to-br ${!showResult && !isAnalyzing ? stepColors[step] : 'from-white to-white'}`}
      >
        {/* Decorative Floating Glows */}
        {!showResult && !isAnalyzing && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <motion.div 
              animate={{ 
                x: [0, 100, 0], 
                y: [0, 50, 0],
                scale: [1, 1.2, 1]
              }}
              transition={{ duration: 10, repeat: Infinity }}
              className="absolute -top-20 -left-20 w-64 h-64 bg-brand-primary/5 rounded-full blur-3xl"
            />
            <motion.div 
              animate={{ 
                x: [0, -50, 0], 
                y: [0, 100, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ duration: 12, repeat: Infinity }}
              className="absolute -bottom-20 -right-20 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl"
            />
          </div>
        )}

        {/* Header / Progress / Close Button */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-4 flex-grow mr-8">
            {!showResult && !isAnalyzing && step > 0 && (
              <button 
                onClick={handleBack}
                className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white hover:shadow-md text-slate-400 hover:text-brand-primary transition-all active:scale-90"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            {!showResult && !isAnalyzing && (
              <div className="flex-grow">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    {language === 'vi' ? `Câu hỏi ${step + 1} / ${t.steps.length}` : `Question ${step + 1} / ${t.steps.length}`}
                  </span>
                  <span className="text-[10px] font-bold text-brand-primary">{Math.round(progress)}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-brand-primary shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                  />
                </div>
              </div>
            )}
            {(showResult || isAnalyzing) && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-brand-primary/10 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-brand-primary" />
                </div>
                <span className="text-xs font-bold text-slate-800 uppercase tracking-widest">
                  {isAnalyzing ? t.analyzing : t.result.badge}
                </span>
              </div>
            )}
          </div>
          <button 
            onClick={() => showResult ? onClose() : setShowExitPopup(true)}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white hover:shadow-md text-slate-400 hover:text-rose-500 transition-all active:scale-90"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-grow overflow-y-auto p-8 md:p-12 flex flex-col justify-center relative z-10">
          <AnimatePresence mode="wait">
            {!showResult && !isAnalyzing && (
              <motion.div
                key={step}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                className="space-y-8"
              >
                <div className="space-y-2">
                  <motion.h3 
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="text-3xl font-serif text-slate-800 leading-tight"
                  >
                    {t.steps[step].q}
                  </motion.h3>
                  {t.steps[step].sub && (
                    <motion.p 
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.2 }}
                      className="text-slate-400 text-sm font-light italic"
                    >
                      {t.steps[step].sub}
                    </motion.p>
                  )}
                </div>

                {t.steps[step].type === 'emoji' && (
                  <div className="grid grid-cols-5 gap-4">
                    {t.steps[step].options.map((opt: any, idx: number) => (
                      <motion.button
                        key={idx}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.1 * idx }}
                        onClick={() => handleNext(opt.label)}
                        className="flex flex-col items-center gap-3 p-4 rounded-3xl hover:bg-white hover:shadow-xl transition-all group"
                      >
                        <div className="w-16 h-16 bg-white/50 backdrop-blur-sm rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 group-hover:bg-white transition-all shadow-sm">
                          {opt.emoji}
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 group-hover:text-brand-primary">
                          {opt.label}
                        </span>
                      </motion.button>
                    ))}
                  </div>
                )}

                {t.steps[step].type === 'select' && (
                  <div className="grid grid-cols-1 gap-3">
                    {t.steps[step].options?.map((opt: string, idx: number) => (
                      <motion.button
                        key={idx}
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.1 * idx }}
                        onClick={() => handleNext(opt)}
                        className="p-6 text-left bg-white/80 backdrop-blur-sm border border-slate-200 rounded-2xl hover:border-brand-primary hover:bg-white hover:shadow-lg transition-all group flex items-center justify-between"
                      >
                        <span className="text-slate-700 font-medium group-hover:text-brand-primary">{opt}</span>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-brand-primary group-hover:translate-x-1 transition-all" />
                      </motion.button>
                    ))}
                  </div>
                )}

                {t.steps[step].type === 'multi' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {t.steps[step].options.map((opt: any, idx: number) => (
                        <motion.button
                          key={idx}
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: 0.05 * idx }}
                          onClick={() => toggleOption(opt.label, t.steps[step].max)}
                          className={`p-4 text-left border rounded-2xl transition-all flex items-center gap-3 ${
                            selectedOptions.includes(opt.label)
                              ? 'border-brand-primary bg-white shadow-lg text-brand-primary scale-105'
                              : 'border-slate-200 bg-white/50 backdrop-blur-sm text-slate-600 hover:border-brand-primary/30 hover:bg-white'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            selectedOptions.includes(opt.label) ? 'bg-brand-primary text-white' : 'bg-slate-50 text-slate-400'
                          }`}>
                            {opt.icon}
                          </div>
                          <span className="text-sm font-medium">{opt.label}</span>
                        </motion.button>
                      ))}
                    </div>
                    <motion.button 
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.5 }}
                      disabled={selectedOptions.length === 0}
                      onClick={() => handleNext(selectedOptions)}
                      className="w-full py-4 bg-brand-primary text-white rounded-2xl font-bold shadow-xl shadow-brand-primary/30 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 transition-all active:scale-95"
                    >
                      Tiếp theo
                    </motion.button>
                  </div>
                )}

                {t.steps[step].type === 'time' && (
                  <div className="grid grid-cols-1 gap-3">
                    {t.steps[step].options.map((opt: any, idx: number) => (
                      <motion.button
                        key={idx}
                        initial={{ x: 20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.1 * idx }}
                        onClick={() => handleNext(opt.label)}
                        className="p-5 text-left bg-white/80 backdrop-blur-sm border border-slate-200 rounded-2xl hover:border-brand-primary hover:bg-white hover:shadow-lg transition-all group flex items-center gap-4"
                      >
                        <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-brand-primary group-hover:text-white transition-all">
                          {opt.icon}
                        </div>
                        <span className="text-slate-700 font-medium group-hover:text-brand-primary">{opt.label}</span>
                      </motion.button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {isAnalyzing && (
              <motion.div
                key="analyzing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center space-y-6"
              >
                <div className="relative w-24 h-24 mx-auto">
                  <div className="absolute inset-0 border-4 border-brand-primary/20 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-brand-primary rounded-full border-t-transparent animate-spin"></div>
                  <Sparkles className="absolute inset-0 m-auto w-10 h-10 text-brand-primary animate-pulse" />
                </div>
                <p className="text-xl font-serif italic text-slate-600">{t.analyzing}</p>
              </motion.div>
            )}

            {showResult && (
              <motion.div
                key="result"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-serif text-slate-800">{t.result.title}</h3>
                  <button 
                    onClick={() => setShowSavePopup(true)}
                    className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="h-[200px] relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData}
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-2xl font-bold text-slate-800">100%</span>
                      <span className="text-[8px] uppercase tracking-widest text-slate-400">Emotional Balance</span>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {chartData.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                        <span className="text-sm text-slate-600 font-medium">{item.name}</span>
                        <span className="text-sm text-slate-400 ml-auto">{item.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-4">
                  <div className="flex items-center gap-3 text-brand-primary">
                    <Clock className="w-5 h-5" />
                    <p className="text-sm font-medium">
                      {t.result.pattern
                        .replace('{mood}', answers[0] || '...')
                        .replace('{time}', answers[3] || '...')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-slate-600">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    <p className="text-sm">
                      {t.result.insight
                        .replace('{percent}', '72')
                        .replace('{action}', Array.isArray(answers[4]) ? answers[4][0] : '...')
                      }
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <div className="flex items-center gap-2">
                    <Timer className="w-3 h-3" />
                    <span>{t.result.timer} {formatTime(timeLeft)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span>{t.result.testimonial}</span>
                  </div>
                </div>

                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="p-6 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl text-white relative overflow-hidden shadow-xl"
                >
                  <div className="relative z-10 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[8px] font-bold uppercase tracking-widest text-white/70">Special Offer</span>
                      <h5 className="font-bold text-sm leading-tight">{t.result.offer}</h5>
                    </div>
                    <a 
                      href="https://apps.apple.com/vn/app/memoirme/id1640973202"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-3 bg-white text-brand-primary rounded-xl font-bold text-xs hover:bg-slate-50 transition-all shadow-lg flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      {t.result.cta}
                    </a>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Micro Reward Toast */}
        <AnimatePresence>
          {microReward && (
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="absolute bottom-10 left-1/2 -translate-x-1/2 px-6 py-3 bg-slate-900 text-white rounded-full text-sm font-medium shadow-2xl flex items-center gap-2 z-50"
            >
              <Sparkles className="w-4 h-4 text-brand-primary" />
              {microReward}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Save Result Popup Overlay */}
        <AnimatePresence>
          {showSavePopup && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[70] bg-slate-900/95 backdrop-blur-xl flex items-center justify-center p-6"
            >
              {/* Animated Background Particles */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {[...Array(20)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ 
                      x: Math.random() * window.innerWidth, 
                      y: Math.random() * window.innerHeight,
                      opacity: 0 
                    }}
                    animate={{ 
                      y: [null, Math.random() * -500],
                      opacity: [0, 0.3, 0]
                    }}
                    transition={{ 
                      duration: Math.random() * 5 + 5, 
                      repeat: Infinity,
                      ease: "linear"
                    }}
                    className="absolute w-1 h-1 bg-brand-primary rounded-full"
                  />
                ))}
              </div>

              <motion.div
                initial={{ scale: 0.8, y: 40, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.8, y: 40, opacity: 0 }}
                className="bg-white w-full max-w-md rounded-[3.5rem] shadow-[0_32px_64px_-12px_rgba(99,102,241,0.3)] overflow-hidden relative"
              >
                {/* Close Button */}
                <button 
                  onClick={() => setShowSavePopup(false)}
                  className="absolute top-8 right-8 z-20 w-10 h-10 flex items-center justify-center bg-slate-100 text-slate-400 rounded-full hover:bg-brand-primary hover:text-white transition-all active:scale-90"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="p-10 space-y-8">
                  {/* Card Preview Mockup */}
                  <motion.div 
                    initial={{ rotate: -5, y: 20, opacity: 0 }}
                    animate={{ rotate: 0, y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="relative aspect-[4/5] bg-gradient-to-br from-indigo-500 via-brand-primary to-purple-600 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-brand-primary/40 overflow-hidden group"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-125 transition-transform duration-1000"></div>
                    
                    <div className="relative h-full flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/30">
                          <Sparkles className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">Emotional Insight</span>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-1">
                          <p className="text-xs opacity-60">Today's Pattern</p>
                          <h4 className="text-xl font-serif leading-tight">
                            {answers[0] || '...'} at {answers[3] || '...'}
                          </h4>
                        </div>
                        <div className="h-1 w-12 bg-white/30 rounded-full"></div>
                        <p className="text-[10px] leading-relaxed opacity-80 italic">
                          "Your soul is speaking. Listen to the whispers of your heart."
                        </p>
                      </div>

                      <div className="flex items-center gap-3 pt-4 border-t border-white/20">
                        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
                          <User className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-medium tracking-wide">MemoirME Analysis</span>
                      </div>
                    </div>
                  </motion.div>

                  <div className="text-center space-y-3">
                    <motion.h4 
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.4 }}
                      className="text-3xl font-serif text-slate-800"
                    >
                      {t.savePopup.title}
                    </motion.h4>
                    <motion.p 
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.5 }}
                      className="text-slate-400 text-sm leading-relaxed"
                    >
                      {language === 'vi' 
                        ? 'Đừng để những thấu hiểu này trôi qua. Lưu lại để theo dõi hành trình chữa lành của bạn.' 
                        : 'Don\'t let these insights fade away. Save them to track your healing journey.'}
                    </motion.p>
                  </div>

                  <motion.div 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="flex flex-col gap-4"
                  >
                    <button className="w-full py-5 bg-slate-50 text-slate-700 rounded-[1.5rem] font-bold hover:bg-slate-100 transition-all flex items-center justify-center gap-3 border border-slate-100 active:scale-95">
                      <Download className="w-5 h-5 text-brand-primary" />
                      {t.savePopup.download}
                    </button>
                    <a 
                      href="https://apps.apple.com/vn/app/memoirme/id1640973202"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-5 bg-brand-primary text-white rounded-[1.5rem] font-bold shadow-xl shadow-brand-primary/30 flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all active:scale-95 group"
                    >
                      <ShieldCheck className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      {t.savePopup.save}
                    </a>
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Exit Intent Popup */}
        <AnimatePresence>
          {showExitPopup && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[60] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-8"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-white p-8 rounded-[2.5rem] text-center space-y-6 max-w-sm"
              >
                <div className="w-16 h-16 bg-brand-primary/10 rounded-full flex items-center justify-center mx-auto">
                  <AlertCircle className="w-8 h-8 text-brand-primary" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-2xl font-serif text-slate-800">{t.exit.title}</h4>
                  <p className="text-slate-500 text-sm leading-relaxed">{t.exit.desc}</p>
                </div>
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={() => setShowExitPopup(false)}
                    className="w-full py-4 bg-brand-primary text-white rounded-2xl font-bold shadow-lg shadow-brand-primary/20"
                  >
                    {t.exit.continue}
                  </button>
                  <button 
                    onClick={onClose}
                    className="w-full py-4 text-slate-400 font-bold text-sm hover:text-slate-600"
                  >
                    {t.exit.save}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default QuizFlow;
