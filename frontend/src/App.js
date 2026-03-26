import React, { useState, useEffect, useRef, createContext, useContext, useCallback } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useNavigate, Navigate } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster, toast } from "sonner";
import {
  Sparkles, Brain, Shield, Users, Baby, GraduationCap, Heart,
  MessageCircle, Mic, MicOff, Send, Settings, LogOut, Plus,
  ChevronRight, Star, Menu, X, Home, Moon, Volume2, Loader2, User,
  Zap, Globe, Play, Square, Activity, Gamepad2, BookOpen, Palette,
  ArrowRight, Check, Rocket, PartyPopper, Languages, ShieldCheck
} from "lucide-react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Badge } from "./components/ui/badge";
import { ScrollArea } from "./components/ui/scroll-area";
import { Switch } from "./components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Design Assets from design_guidelines.json
const ASSETS = {
  heroDreamCompanion: "https://static.prod-images.emergentagent.com/jobs/0772fa5d-a8ee-45a6-9cb5-0411aa2ff23b/images/2a400f767aeaaff4dfb3ed4a89d3d738b5a60da2699e6dc12ff045d15552b78d.png",
  dashboardBg: "https://static.prod-images.emergentagent.com/jobs/0772fa5d-a8ee-45a6-9cb5-0411aa2ff23b/images/c172e75dca26ba825227120bdbcc68c26afaf36ff60c601da990d45197aae602.png",
  voiceInteraction: "https://static.prod-images.emergentagent.com/jobs/0772fa5d-a8ee-45a6-9cb5-0411aa2ff23b/images/295900bd7f9e0820c09a945c2d979634c9894e138effb70cbd82685775d4c46d.png",
  companionCreation: "https://static.prod-images.emergentagent.com/jobs/0772fa5d-a8ee-45a6-9cb5-0411aa2ff23b/images/f70326a0d9f5cbd938a6be9ada86939a1c5cd543e5480779cacc7a4fca3d97b1.png",
  starrySky: "https://images.unsplash.com/photo-1696552004842-8c72b901e2a8?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzN8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMHN0YXJyeSUyMG5pZ2h0JTIwc2t5JTIwZGFyayUyMG1pbmltYWxpc218ZW58MHx8fHwxNzc0NTMzNTk4fDA&ixlib=rb-4.1.0&q=85",
  smartHome: "https://images.pexels.com/photos/4790278/pexels-photo-4790278.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
};

// Auth Context
const AuthContext = createContext(null);
const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("meai_token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) fetchUser();
    else setLoading(false);
  }, [token]);

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
      setUser(response.data.user);
    } catch (error) {
      localStorage.removeItem("meai_token");
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await axios.post(`${API}/auth/login`, { email, password });
    localStorage.setItem("meai_token", response.data.token);
    setToken(response.data.token);
    setUser(response.data.user);
    return response.data;
  };

  const register = async (name, email, password) => {
    const response = await axios.post(`${API}/auth/register`, { name, email, password });
    localStorage.setItem("meai_token", response.data.token);
    setToken(response.data.token);
    setUser(response.data.user);
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem("meai_token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Voice Options
const VOICE_OPTIONS = {
  alloy: { name: "Alloy", description: "Nötr ve dengeli" },
  echo: { name: "Echo", description: "Derin ve güçlü" },
  fable: { name: "Fable", description: "Sıcak ve anlatıcı" },
  onyx: { name: "Onyx", description: "Derin ve otoriter" },
  nova: { name: "Nova", description: "Enerjik ve canlı" },
  shimmer: { name: "Shimmer", description: "Yumuşak ve nazik" },
};

const LANGUAGE_OPTIONS = {
  tr: { name: "Türkçe", flag: "🇹🇷" },
  en: { name: "English", flag: "🇬🇧" },
  de: { name: "Deutsch", flag: "🇩🇪" },
  fr: { name: "Français", flag: "🇫🇷" },
  es: { name: "Español", flag: "🇪🇸" },
  it: { name: "Italiano", flag: "🇮🇹" },
  ja: { name: "日本語", flag: "🇯🇵" },
  ko: { name: "한국어", flag: "🇰🇷" },
  zh: { name: "中文", flag: "🇨🇳" },
  ar: { name: "العربية", flag: "🇸🇦" },
};

// Starfield Background Component
const StarfieldBackground = () => (
  <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
    {/* Deep space gradient */}
    <div className="absolute inset-0 bg-gradient-to-b from-[#030305] via-[#050510] to-[#030305]" />
    
    {/* Ambient glow - top left */}
    <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-[#8A9CFF] opacity-[0.03] blur-[150px] rounded-full" />
    
    {/* Ambient glow - bottom right */}
    <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-[#FFD18A] opacity-[0.02] blur-[150px] rounded-full" />
    
    {/* Subtle stars */}
    <div className="absolute inset-0 opacity-40" style={{
      backgroundImage: `radial-gradient(1px 1px at 20px 30px, white, transparent),
                        radial-gradient(1px 1px at 40px 70px, rgba(255,255,255,0.8), transparent),
                        radial-gradient(1px 1px at 50px 160px, rgba(255,255,255,0.6), transparent),
                        radial-gradient(1px 1px at 90px 40px, white, transparent),
                        radial-gradient(1px 1px at 130px 80px, rgba(255,255,255,0.7), transparent),
                        radial-gradient(1.5px 1.5px at 160px 120px, white, transparent)`,
      backgroundSize: '200px 200px'
    }} />
  </div>
);

// Onboarding Tour Component
const ONBOARDING_STEPS = [
  {
    id: 'welcome',
    title: "MEAI'ye Hoş Geldin!",
    description: "Seninle birlikte büyüyecek yapay zeka arkadaşınla tanış. Hayallerini gerçeğe dönüştürmeye hazır mısın?",
    icon: PartyPopper,
    color: "#FFD18A"
  },
  {
    id: 'companion',
    title: "AI Arkadaşını Oluştur",
    description: "Kendi kişiliğine sahip bir AI arkadaş yarat. Bilge, eğlenceli, koruyucu veya arkadaş canlısı - seçim senin!",
    icon: Sparkles,
    color: "#8A9CFF"
  },
  {
    id: 'voice',
    title: "Sesli Sohbet Et",
    description: "Mikrofon butonuna bas ve konuş! 12 farklı dilde sesli sohbet edebilir, AI arkadaşının sesini duyabilirsin.",
    icon: Mic,
    color: "#A8E6CF"
  },
  {
    id: 'features',
    title: "Özellikleri Keşfet",
    description: "AR oyunlar, güvenli internet, eğitim asistanı ve daha fazlası. MEAI seninle her adımda!",
    icon: Rocket,
    color: "#FF9AA2"
  },
  {
    id: 'start',
    title: "Haydi Başlayalım!",
    description: "Artık hazırsın! İlk AI arkadaşını oluştur ve hayallerine başla.",
    icon: Star,
    color: "#FFD18A"
  }
];

const OnboardingTour = ({ isOpen, onClose, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const step = ONBOARDING_STEPS[currentStep];
  const isLastStep = currentStep === ONBOARDING_STEPS.length - 1;

  const handleNext = () => {
    if (isLastStep) {
      localStorage.setItem('meai_onboarding_completed', 'true');
      onComplete();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleSkip = () => {
    localStorage.setItem('meai_onboarding_completed', 'true');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
        
        {/* Floating particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-white/30"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -30, 0],
                opacity: [0.2, 0.6, 0.2],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>

        {/* Modal */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -20 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="relative w-full max-w-lg"
        >
          <div className="card-glass p-8 md:p-10 text-center">
            {/* Progress dots */}
            <div className="flex justify-center gap-2 mb-8">
              {ONBOARDING_STEPS.map((_, i) => (
                <motion.div
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === currentStep ? 'w-8 bg-white' : i < currentStep ? 'w-4 bg-white/50' : 'w-4 bg-white/20'
                  }`}
                />
              ))}
            </div>

            {/* Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center"
              style={{ 
                background: `${step.color}15`,
                border: `1px solid ${step.color}30`
              }}
            >
              <step.icon 
                className="w-10 h-10" 
                style={{ color: step.color }}
                strokeWidth={1.5}
              />
            </motion.div>

            {/* Content */}
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="font-heading text-2xl md:text-3xl font-light tracking-tight mb-4"
            >
              {step.title}
            </motion.h2>
            
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-white/50 leading-relaxed mb-8 max-w-sm mx-auto"
            >
              {step.description}
            </motion.p>

            {/* Feature highlights for specific steps */}
            {step.id === 'voice' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex flex-wrap justify-center gap-2 mb-8"
              >
                {['🇹🇷 Türkçe', '🇬🇧 English', '🇩🇪 Deutsch', '+9'].map((lang, i) => (
                  <span 
                    key={i}
                    className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-white/60"
                  >
                    {lang}
                  </span>
                ))}
              </motion.div>
            )}

            {step.id === 'features' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="grid grid-cols-2 gap-3 mb-8 max-w-xs mx-auto"
              >
                {[
                  { icon: Gamepad2, label: 'AR Oyunlar' },
                  { icon: ShieldCheck, label: 'Güvenli İnternet' },
                  { icon: BookOpen, label: 'Eğitim' },
                  { icon: Globe, label: '12 Dil' },
                ].map((item, i) => (
                  <div 
                    key={i}
                    className="flex items-center gap-2 p-2 rounded-lg bg-white/5 border border-white/5"
                  >
                    <item.icon className="w-4 h-4 text-white/40" strokeWidth={1.5} />
                    <span className="text-xs text-white/60">{item.label}</span>
                  </div>
                ))}
              </motion.div>
            )}

            {/* Buttons */}
            <div className="flex gap-3">
              {!isLastStep && (
                <Button
                  variant="ghost"
                  onClick={handleSkip}
                  className="flex-1 h-12 text-white/40 hover:text-white/70 hover:bg-white/5"
                  data-testid="onboarding-skip-btn"
                >
                  Atla
                </Button>
              )}
              <Button
                onClick={handleNext}
                className={`${isLastStep ? 'w-full' : 'flex-1'} h-12 btn-primary`}
                data-testid="onboarding-next-btn"
              >
                {isLastStep ? (
                  <>
                    <Rocket className="w-4 h-4 mr-2" />
                    Başlayalım!
                  </>
                ) : (
                  <>
                    İleri
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// Voice Visualizer Component
const VoiceVisualizer = ({ isActive }) => {
  const bars = 5;
  return (
    <div className="flex items-center justify-center gap-1 h-8">
      {[...Array(bars)].map((_, i) => (
        <motion.div
          key={i}
          className="w-1 bg-gradient-to-t from-[#8A9CFF]/50 to-[#8A9CFF] rounded-full"
          animate={{
            height: isActive ? [6, 20 + Math.random() * 12, 6] : 4,
            opacity: isActive ? [0.5, 1, 0.5] : 0.3,
          }}
          transition={{
            duration: 0.4 + Math.random() * 0.2,
            repeat: isActive ? Infinity : 0,
            delay: i * 0.08,
          }}
        />
      ))}
    </div>
  );
};

// Auth Modal - Apple Style
const AuthModal = ({ isOpen, onClose, mode, setMode }) => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "login") {
        await login(formData.email, formData.password);
        toast.success("Hoş geldiniz!");
      } else {
        await register(formData.name, formData.email, formData.password);
        toast.success("Hesabınız oluşturuldu!");
      }
      onClose();
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Bir hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#0A0A0F]/95 border border-white/10 backdrop-blur-2xl max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-heading font-light text-center text-white/90">
            {mode === "login" ? "Tekrar Hoş Geldin" : "Hayallerine Başla"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 mt-6">
          {mode === "register" && (
            <Input
              placeholder="Adınız"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="input-glass h-12 px-4"
              data-testid="register-name-input"
            />
          )}
          <Input
            type="email"
            placeholder="E-posta"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            className="input-glass h-12 px-4"
            data-testid="auth-email-input"
          />
          <Input
            type="password"
            placeholder="Şifre"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
            className="input-glass h-12 px-4"
            data-testid="auth-password-input"
          />
          <Button 
            type="submit" 
            className="w-full h-12 rounded-full bg-white text-black hover:bg-white/90 font-medium transition-all" 
            disabled={loading} 
            data-testid="auth-submit-btn"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : mode === "login" ? "Giriş Yap" : "Hesap Oluştur"}
          </Button>
          <p className="text-center text-sm text-white/50">
            {mode === "login" ? "Hesabınız yok mu?" : "Zaten hesabınız var mı?"}{" "}
            <button 
              type="button" 
              className="text-[#D0DFFF] hover:text-white transition-colors" 
              onClick={() => setMode(mode === "login" ? "register" : "login")}
            >
              {mode === "login" ? "Kayıt Ol" : "Giriş Yap"}
            </button>
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// Feature Card Component
const FeatureCard = ({ icon: Icon, title, description, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6, delay }}
    className="card-glass p-8 group"
  >
    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 group-hover:bg-white/10 transition-all">
      <Icon className="w-6 h-6 text-[#D0DFFF]" strokeWidth={1.5} />
    </div>
    <h3 className="font-heading text-xl font-medium text-white/90 mb-3">{title}</h3>
    <p className="text-white/50 leading-relaxed">{description}</p>
  </motion.div>
);

// Landing Page - Apple/Sony Inspired
const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [authModal, setAuthModal] = useState({ open: false, mode: "register" });
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <div className="min-h-screen bg-[#030305] text-white overflow-x-hidden">
      <StarfieldBackground />
      
      {/* Navigation - Floating Glass */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="nav-glass rounded-2xl px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8A9CFF]/20 to-[#FFD18A]/20 border border-white/10 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-[#D0DFFF]" strokeWidth={1.5} />
              </div>
              <div>
                <span className="font-heading text-xl font-medium tracking-tight">MEAI</span>
                <span className="hidden sm:inline text-xs text-white/40 ml-2">Hayal Arkadaşın</span>
              </div>
            </div>
            
            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-white/60 hover:text-white transition-colors">Özellikler</a>
              <a href="#about" className="text-sm text-white/60 hover:text-white transition-colors">Hakkında</a>
              {user ? (
                <Button 
                  onClick={() => navigate("/dashboard")} 
                  className="btn-primary text-sm"
                  data-testid="nav-dashboard-btn"
                >
                  Dashboard
                </Button>
              ) : (
                <div className="flex items-center gap-3">
                  <Button 
                    variant="ghost" 
                    onClick={() => setAuthModal({ open: true, mode: "login" })} 
                    className="text-sm text-white/70 hover:text-white hover:bg-white/5"
                    data-testid="nav-login-btn"
                  >
                    Giriş Yap
                  </Button>
                  <Button 
                    onClick={() => setAuthModal({ open: true, mode: "register" })} 
                    className="btn-primary text-sm"
                    data-testid="nav-register-btn"
                  >
                    Başla
                  </Button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2 text-white/70"
              onClick={() => setMobileMenu(!mobileMenu)}
            >
              {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {mobileMenu && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="md:hidden mt-2 nav-glass rounded-2xl p-4 space-y-3"
              >
                <a href="#features" className="block py-2 text-white/70">Özellikler</a>
                <a href="#about" className="block py-2 text-white/70">Hakkında</a>
                {user ? (
                  <Button onClick={() => navigate("/dashboard")} className="w-full btn-primary">Dashboard</Button>
                ) : (
                  <div className="space-y-2 pt-2">
                    <Button onClick={() => setAuthModal({ open: true, mode: "login" })} variant="outline" className="w-full btn-secondary">Giriş Yap</Button>
                    <Button onClick={() => setAuthModal({ open: true, mode: "register" })} className="w-full btn-primary">Başla</Button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 min-h-screen flex items-center px-6 pt-24">
        <div className="max-w-7xl mx-auto w-full">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left - Content */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-xl"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8"
              >
                <span className="w-2 h-2 rounded-full bg-[#8A9CFF] animate-pulse" />
                <span className="text-xs tracking-widest uppercase text-white/50">Yapay Zeka Arkadaşın</span>
              </motion.div>
              
              <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl font-light leading-[1.1] tracking-tight mb-8">
                Senin
                <br />
                <span className="text-gradient-primary">Hayal Arkadaşın</span>
              </h1>
              
              <p className="text-lg text-white/50 leading-relaxed mb-10 max-w-md">
                Doğumdan yetişkinliğe seninle büyüyen, seni dinleyen ve konuşan AI arkadaşın. 12 dilde sesli sohbet, AR aktiviteleri ve güvenli internet deneyimi.
              </p>

              <div className="flex flex-wrap gap-4">
                <Button 
                  size="lg" 
                  onClick={() => user ? navigate("/dashboard") : setAuthModal({ open: true, mode: "register" })}
                  className="btn-primary h-14 px-8 text-base"
                  data-testid="hero-cta-btn"
                >
                  Keşfetmeye Başla
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button 
                  size="lg"
                  variant="outline"
                  className="btn-secondary h-14 px-8 text-base"
                  onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
                >
                  <Play className="w-4 h-4 mr-2" />
                  Nasıl Çalışır
                </Button>
              </div>

              {/* Trust indicators */}
              <div className="flex items-center gap-6 mt-12 pt-8 border-t border-white/5">
                <div className="flex -space-x-2">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8A9CFF]/30 to-[#FFD18A]/30 border-2 border-[#030305]" />
                  ))}
                </div>
                <div>
                  <p className="text-sm text-white/70">10,000+ aile</p>
                  <p className="text-xs text-white/40">MEAI ile büyüyor</p>
                </div>
              </div>
            </motion.div>

            {/* Right - Hero Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="relative hidden lg:block"
            >
              <div className="relative w-full aspect-square max-w-lg mx-auto">
                {/* Outer glow ring */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-[#8A9CFF]/10 to-[#FFD18A]/10 blur-3xl animate-pulse-soft" />
                
                {/* Main visual container */}
                <div className="absolute inset-8 rounded-full overflow-hidden border border-white/10">
                  <img 
                    src={ASSETS.heroDreamCompanion} 
                    alt="MEAI Dream Companion" 
                    className="w-full h-full object-cover animate-glow-pulse"
                  />
                  
                  {/* Overlay gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#030305] via-transparent to-transparent opacity-60" />
                </div>

                {/* Floating elements */}
                <motion.div 
                  className="absolute top-10 right-10 glass p-3 rounded-2xl"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Mic className="w-5 h-5 text-[#D0DFFF]" />
                </motion.div>
                
                <motion.div 
                  className="absolute bottom-20 left-5 glass p-3 rounded-2xl"
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                >
                  <Globe className="w-5 h-5 text-[#FFD18A]" />
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative z-10 px-6 py-32">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <span className="text-xs tracking-[0.3em] uppercase text-white/40 mb-4 block">Özellikler</span>
            <h2 className="font-heading text-4xl sm:text-5xl font-light tracking-tight mb-6">
              Sınırsız Olasılıklar
            </h2>
            <p className="text-white/50 max-w-xl mx-auto">
              Yapay zeka teknolojisi ile hayallerinizi gerçeğe dönüştürün
            </p>
          </motion.div>

          {/* Features Grid - Bento Style */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard 
              icon={MessageCircle}
              title="Sesli Sohbet"
              description="12 farklı dilde doğal konuşma. Mikrofon ile konuş, AI seni dinlesin ve yanıt versin."
              delay={0}
            />
            <FeatureCard 
              icon={Gamepad2}
              title="AR Aktiviteleri"
              description="Basketbol, satranç, bale ve daha fazlası. Artırılmış gerçeklik ile eğlenceli öğrenme."
              delay={0.1}
            />
            <FeatureCard 
              icon={Shield}
              title="Güvenli İnternet"
              description="Zararlı içeriklerden otomatik koruma. Yaşa uygun içerik filtreleme ve ebeveyn kontrolleri."
              delay={0.2}
            />
            <FeatureCard 
              icon={BookOpen}
              title="Eğitim Asistanı"
              description="Ödev yardımı, proje desteği ve sınav hazırlığı. Her yaş grubuna özel eğitim içerikleri."
              delay={0.3}
            />
            <FeatureCard 
              icon={Users}
              title="Arkadaş Uyumluluğu"
              description="Yüz tanıma ve ilgi alanları ile arkadaş eşleştirme. Sağlıklı sosyal ilişkiler için rehberlik."
              delay={0.4}
            />
            <FeatureCard 
              icon={Home}
              title="Akıllı Ev Kontrolü"
              description="Evinizdeki akıllı cihazları sesli komutlarla kontrol edin. IoT entegrasyonu."
              delay={0.5}
            />
          </div>
        </div>
      </section>

      {/* Age Modes Section */}
      <section id="about" className="relative z-10 px-6 py-32">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <span className="text-xs tracking-[0.3em] uppercase text-white/40 mb-4 block">Yaş Modları</span>
            <h2 className="font-heading text-4xl sm:text-5xl font-light tracking-tight mb-6">
              Seninle Birlikte Büyür
            </h2>
            <p className="text-white/50 max-w-xl mx-auto">
              Bebeklikten yetişkinliğe, her aşamada yanınızda
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Baby, title: "Bebek", age: "0-2 yaş", features: ["Uyku takibi", "Ninni & müzik", "Gelişim rehberi"], color: "#FFD18A" },
              { icon: Palette, title: "Çocuk", age: "3-12 yaş", features: ["AR oyunlar", "Ödev yardımı", "Güvenli içerik"], color: "#8A9CFF" },
              { icon: GraduationCap, title: "Genç", age: "13-18 yaş", features: ["Sınav hazırlık", "Kariyer rehberi", "Proje desteği"], color: "#A8E6CF" },
              { icon: Zap, title: "Yetişkin", age: "18+ yaş", features: ["İş asistanı", "Sunum hazırlama", "Yaşam koçluğu"], color: "#FF9AA2" },
            ].map((mode, i) => (
              <motion.div
                key={mode.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card-glass p-8 text-center group"
              >
                <div 
                  className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center transition-all group-hover:scale-110"
                  style={{ background: `${mode.color}15`, border: `1px solid ${mode.color}30` }}
                >
                  <mode.icon className="w-8 h-8" style={{ color: mode.color }} strokeWidth={1.5} />
                </div>
                <h3 className="font-heading text-xl font-medium mb-2">{mode.title}</h3>
                <p className="text-sm text-white/40 mb-4">{mode.age}</p>
                <ul className="space-y-2">
                  {mode.features.map((f, j) => (
                    <li key={j} className="text-sm text-white/50 flex items-center justify-center gap-2">
                      <Check className="w-3 h-3 text-white/30" />
                      {f}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 px-6 py-32">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="card-glass p-12 md:p-20"
          >
            <h2 className="font-heading text-3xl sm:text-4xl font-light tracking-tight mb-6">
              Hayallerine Bugün Başla
            </h2>
            <p className="text-white/50 mb-10 max-w-md mx-auto">
              Ücretsiz başlayın, AI arkadaşınızı oluşturun ve sınırsız olasılıkları keşfedin.
            </p>
            <Button 
              size="lg"
              onClick={() => user ? navigate("/dashboard") : setAuthModal({ open: true, mode: "register" })}
              className="btn-primary h-14 px-10 text-base"
              data-testid="cta-btn"
            >
              Ücretsiz Başla
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 px-6 py-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-[#D0DFFF]" strokeWidth={1.5} />
            <span className="font-heading text-lg">MEAI</span>
          </div>
          <p className="text-sm text-white/30">
            © 2025 MEAI. Hayat Hayal Zeka Arkadaşı.
          </p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-sm text-white/40 hover:text-white/70 transition-colors">Gizlilik</a>
            <a href="#" className="text-sm text-white/40 hover:text-white/70 transition-colors">Koşullar</a>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={authModal.open}
        onClose={() => setAuthModal({ ...authModal, open: false })}
        mode={authModal.mode}
        setMode={(mode) => setAuthModal({ ...authModal, mode })}
      />
      <Toaster position="top-center" theme="dark" />
    </div>
  );
};

// Protected Route
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen bg-[#030305] flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4">
          <Loader2 className="w-6 h-6 animate-spin text-[#D0DFFF]" />
        </div>
        <p className="text-white/40 text-sm">Yükleniyor...</p>
      </div>
    </div>
  );
  if (!user) return <Navigate to="/" replace />;
  return children;
};

// Dashboard Page
const DashboardPage = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [companions, setCompanions] = useState([]);
  const [selectedCompanion, setSelectedCompanion] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // Onboarding state
  const [showOnboarding, setShowOnboarding] = useState(() => {
    return !localStorage.getItem('meai_onboarding_completed');
  });
  
  // Voice states
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [selectedVoice, setSelectedVoice] = useState("nova");
  const [selectedLanguage, setSelectedLanguage] = useState("tr");
  
  const chatEndRef = useRef(null);
  const audioRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchCompanions();
  }, []);

  useEffect(() => {
    if (selectedCompanion) fetchChatHistory(selectedCompanion.id);
  }, [selectedCompanion]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchCompanions = async () => {
    try {
      const response = await axios.get(`${API}/companions`, { headers });
      setCompanions(response.data.companions);
      if (response.data.companions.length > 0 && !selectedCompanion) {
        setSelectedCompanion(response.data.companions[0]);
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const fetchChatHistory = async (companionId) => {
    try {
      const response = await axios.get(`${API}/chat/history/${companionId}`, { headers });
      setMessages(response.data.messages);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const createCompanion = async (data) => {
    try {
      const response = await axios.post(`${API}/companions`, data, { headers });
      toast.success(`${data.name} oluşturuldu!`);
      setCompanions([...companions, response.data.companion]);
      setSelectedCompanion(response.data.companion);
      setShowCreateModal(false);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Bir hata oluştu");
    }
  };

  const playAudio = useCallback((base64Audio) => {
    if (!base64Audio) return;
    try {
      setIsSpeaking(true);
      const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
      audioRef.current = audio;
      audio.onended = () => setIsSpeaking(false);
      audio.onerror = () => setIsSpeaking(false);
      audio.play().catch(() => setIsSpeaking(false));
    } catch (error) {
      setIsSpeaking(false);
    }
  }, []);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsSpeaking(false);
  }, []);

  const sendMessage = async (text = inputMessage) => {
    if (!text.trim() || !selectedCompanion || loading) return;

    const userMsg = { id: Date.now().toString(), role: "user", content: text, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInputMessage("");
    setLoading(true);

    try {
      if (voiceEnabled && autoSpeak) {
        const response = await axios.post(`${API}/voice/chat`, {
          companion_id: selectedCompanion.id,
          message: text,
          voice: selectedVoice,
          language: selectedLanguage
        }, { headers });

        const assistantMsg = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: response.data.response,
          timestamp: new Date().toISOString(),
          hasAudio: !!response.data.audio
        };
        setMessages(prev => [...prev, assistantMsg]);

        if (response.data.audio) {
          playAudio(response.data.audio);
        }
      } else {
        const response = await axios.post(`${API}/chat`, {
          companion_id: selectedCompanion.id,
          message: text
        }, { headers });

        const assistantMsg = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: response.data.response,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, assistantMsg]);
      }
    } catch (error) {
      toast.error("Mesaj gönderilemedi");
    } finally {
      setLoading(false);
    }
  };

  const startListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        stream.getTracks().forEach(track => track.stop());
        
        const formData = new FormData();
        formData.append("file", audioBlob, "audio.webm");
        
        try {
          const response = await axios.post(`${API}/voice/stt?language=${selectedLanguage}`, formData, {
            headers: { ...headers, "Content-Type": "multipart/form-data" }
          });
          
          if (response.data.text) {
            sendMessage(response.data.text);
          }
        } catch (error) {
          toast.error("Ses tanıma hatası");
        }
      };

      mediaRecorder.start();
      setIsListening(true);
      toast.info("Dinliyorum... Konuşun!");

      setTimeout(() => {
        if (mediaRecorderRef.current?.state === "recording") {
          stopListening();
        }
      }, 10000);
    } catch (error) {
      toast.error("Mikrofon erişimi reddedildi");
    }
  };

  const stopListening = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    setIsListening(false);
  };

  const speakText = async (text) => {
    if (!voiceEnabled) return;
    try {
      setIsSpeaking(true);
      const response = await axios.post(`${API}/voice/tts`, {
        text,
        voice: selectedVoice
      }, { headers });
      if (response.data.audio) {
        playAudio(response.data.audio);
      }
    } catch (error) {
      setIsSpeaking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030305] text-white">
      <StarfieldBackground />
      
      {/* Top Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 nav-glass">
        <div className="px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-white/5 transition-colors lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8A9CFF]/20 to-[#FFD18A]/20 border border-white/10 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-[#D0DFFF]" strokeWidth={1.5} />
              </div>
              <span className="font-heading text-lg font-medium hidden sm:inline">MEAI</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Voice Status */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
              {isSpeaking ? (
                <><Volume2 className="w-4 h-4 text-[#8A9CFF] animate-pulse" /><span className="text-xs text-white/60 hidden sm:inline">Konuşuyor</span></>
              ) : isListening ? (
                <><Mic className="w-4 h-4 text-[#FF9AA2] animate-pulse" /><span className="text-xs text-white/60 hidden sm:inline">Dinliyor</span></>
              ) : (
                <><Activity className="w-4 h-4 text-[#A8E6CF]" /><span className="text-xs text-white/60 hidden sm:inline">Hazır</span></>
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8A9CFF]/30 to-[#FFD18A]/30 flex items-center justify-center">
                    <User className="w-4 h-4 text-white/70" />
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-[#0A0A0F]/95 border border-white/10 backdrop-blur-xl rounded-xl">
                <DropdownMenuItem disabled className="text-white/40 text-xs">{user?.email}</DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/")} className="text-white/70 cursor-pointer">
                  <Home className="w-4 h-4 mr-2" /> Ana Sayfa
                </DropdownMenuItem>
                <DropdownMenuItem onClick={logout} className="text-white/70 cursor-pointer">
                  <LogOut className="w-4 h-4 mr-2" /> Çıkış
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="flex pt-16">
        {/* Sidebar */}
        <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-72 pt-16 lg:pt-0 transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          <div className="h-full glass-strong border-r border-white/5 p-4 overflow-y-auto">
            {/* Companions List */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-white/50 tracking-wide">AI Arkadaşlar</h3>
                <Button 
                  size="icon" 
                  variant="ghost" 
                  onClick={() => setShowCreateModal(true)} 
                  className="w-8 h-8 rounded-lg hover:bg-white/5"
                  data-testid="create-companion-btn"
                >
                  <Plus className="w-4 h-4 text-white/50" />
                </Button>
              </div>
              
              {companions.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-8 h-8 text-white/20" />
                  </div>
                  <p className="text-sm text-white/40 mb-4">Henüz AI arkadaşınız yok</p>
                  <Button onClick={() => setShowCreateModal(true)} className="btn-primary text-sm">
                    <Plus className="w-4 h-4 mr-2" /> Oluştur
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {companions.map(companion => (
                    <motion.div
                      key={companion.id}
                      whileHover={{ x: 4 }}
                      className={`p-3 rounded-xl cursor-pointer transition-all ${
                        selectedCompanion?.id === companion.id
                          ? "bg-white/10 border border-white/20"
                          : "hover:bg-white/5 border border-transparent"
                      }`}
                      onClick={() => setSelectedCompanion(companion)}
                      data-testid={`companion-${companion.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8A9CFF]/30 to-[#FFD18A]/30 flex items-center justify-center text-white font-medium">
                          {companion.name[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{companion.name}</p>
                          <p className="text-xs text-white/40 truncate">{companion.passport_id}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Voice Settings */}
            <div className="border-t border-white/5 pt-6">
              <h4 className="text-sm font-medium text-white/50 mb-4 flex items-center gap-2">
                <Volume2 className="w-4 h-4" /> Ses Ayarları
              </h4>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/60">Sesli Yanıt</span>
                  <Switch checked={voiceEnabled} onCheckedChange={setVoiceEnabled} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/60">Otomatik Konuş</span>
                  <Switch checked={autoSpeak} onCheckedChange={setAutoSpeak} />
                </div>
                <div>
                  <label className="text-xs text-white/40 mb-2 block">Ses</label>
                  <Select value={selectedVoice} onValueChange={setSelectedVoice}>
                    <SelectTrigger className="input-glass h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0A0A0F] border-white/10">
                      {Object.entries(VOICE_OPTIONS).map(([id, opt]) => (
                        <SelectItem key={id} value={id} className="text-sm">
                          {opt.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-white/40 mb-2 block">Dil</label>
                  <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                    <SelectTrigger className="input-glass h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0A0A0F] border-white/10">
                      {Object.entries(LANGUAGE_OPTIONS).map(([id, opt]) => (
                        <SelectItem key={id} value={id} className="text-sm">
                          {opt.flag} {opt.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Overlay for mobile sidebar */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Chat Area */}
        <main className="flex-1 flex flex-col min-h-[calc(100vh-64px)]">
          {selectedCompanion ? (
            <>
              {/* Chat Header */}
              <div className="glass-strong border-b border-white/5 p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#8A9CFF]/30 to-[#FFD18A]/30 flex items-center justify-center text-white font-medium text-lg">
                    {selectedCompanion.name[0]}
                  </div>
                  <div>
                    <p className="font-medium">{selectedCompanion.name}</p>
                    <p className="text-xs text-white/40">
                      {LANGUAGE_OPTIONS[selectedLanguage]?.flag} {LANGUAGE_OPTIONS[selectedLanguage]?.name} • {VOICE_OPTIONS[selectedVoice]?.name}
                    </p>
                  </div>
                </div>
                <VoiceVisualizer isActive={isSpeaking} />
              </div>

              {/* Messages */}
              <ScrollArea className="flex-1 p-6">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center py-20">
                    <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6">
                      <MessageCircle className="w-10 h-10 text-white/20" />
                    </div>
                    <h3 className="font-heading text-xl font-light mb-2">Merhaba!</h3>
                    <p className="text-white/40 mb-6 max-w-sm">
                      {selectedCompanion.name} ile sohbete başla. Sesli veya yazılı mesaj gönderebilirsin.
                    </p>
                    <Button onClick={startListening} className="btn-primary" data-testid="start-voice-btn">
                      <Mic className="w-4 h-4 mr-2" /> Konuşmaya Başla
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4 max-w-3xl mx-auto">
                    {messages.map(msg => (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div className={`max-w-[80%] p-4 rounded-2xl ${
                          msg.role === "user" 
                            ? "bg-white/10 border border-white/10 rounded-br-md" 
                            : "bg-white/5 border border-white/5 rounded-bl-md"
                        }`}>
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                          {msg.role === "assistant" && voiceEnabled && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="mt-2 h-7 text-xs text-white/40 hover:text-white/70 px-2"
                              onClick={() => speakText(msg.content)}
                              data-testid="speak-message-btn"
                            >
                              <Volume2 className="w-3 h-3 mr-1" /> Dinle
                            </Button>
                          )}
                        </div>
                      </motion.div>
                    ))}
                    {loading && (
                      <div className="flex justify-start">
                        <div className="bg-white/5 border border-white/5 rounded-2xl rounded-bl-md p-4">
                          <Loader2 className="w-5 h-5 animate-spin text-white/40" />
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>
                )}
              </ScrollArea>

              {/* Input Area */}
              <div className="glass-strong border-t border-white/5 p-4">
                {/* Voice Control */}
                <div className="flex items-center justify-center gap-4 mb-4">
                  <Button
                    size="lg"
                    className={`rounded-full w-16 h-16 transition-all ${
                      isListening 
                        ? 'bg-[#FF9AA2] hover:bg-[#FF9AA2]/80 animate-pulse' 
                        : 'bg-white text-black hover:bg-white/90'
                    }`}
                    onClick={isListening ? stopListening : startListening}
                    disabled={loading}
                    data-testid="voice-toggle-btn"
                  >
                    {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                  </Button>
                  
                  {isSpeaking && (
                    <Button
                      size="lg"
                      variant="outline"
                      className="rounded-full w-12 h-12 border-white/10"
                      onClick={stopAudio}
                      data-testid="stop-audio-btn"
                    >
                      <Square className="w-5 h-5" />
                    </Button>
                  )}
                </div>
                
                {/* Text Input */}
                <div className="flex gap-3 max-w-3xl mx-auto">
                  <Input
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                    placeholder="Mesajınızı yazın veya mikrofona basın..."
                    className="input-glass h-12 flex-1"
                    data-testid="chat-input"
                  />
                  <Button 
                    onClick={() => sendMessage()} 
                    disabled={loading || !inputMessage.trim()} 
                    className="btn-primary h-12 px-6"
                    data-testid="send-message-btn"
                  >
                    <Send className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-24 h-24 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-6">
                  <Sparkles className="w-12 h-12 text-white/20" />
                </div>
                <h3 className="font-heading text-xl font-light mb-2">AI Arkadaş Seç</h3>
                <p className="text-white/40 mb-6">Sohbet etmek için bir AI arkadaş seçin veya yeni bir tane oluşturun</p>
                <Button onClick={() => setShowCreateModal(true)} className="btn-primary">
                  <Plus className="w-4 h-4 mr-2" /> Yeni Arkadaş Oluştur
                </Button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Create Companion Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="bg-[#0A0A0F]/95 border border-white/10 backdrop-blur-2xl max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-heading font-light text-center">Yeni AI Arkadaş</DialogTitle>
          </DialogHeader>
          <CompanionCreator onCreate={createCompanion} onCancel={() => setShowCreateModal(false)} />
        </DialogContent>
      </Dialog>

      {/* Onboarding Tour */}
      <OnboardingTour 
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        onComplete={() => {
          setShowOnboarding(false);
          // Auto-open create modal after onboarding
          if (companions.length === 0) {
            setTimeout(() => setShowCreateModal(true), 500);
          }
        }}
      />

      <Toaster position="top-center" theme="dark" />
    </div>
  );
};

// Companion Creator Component
const CompanionCreator = ({ onCreate, onCancel }) => {
  const [formData, setFormData] = useState({
    name: "",
    personality: "friendly",
    age_mode: "adult",
    traits: [],
    interests: []
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("İsim gerekli");
      return;
    }
    onCreate(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 mt-4">
      <Input
        placeholder="Arkadaşınızın adı (örn: Luna, Atlas)"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        className="input-glass h-12"
        data-testid="companion-name-input"
      />
      
      <div>
        <label className="text-sm text-white/50 mb-3 block">Kişilik</label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { id: "friendly", name: "Arkadaş Canlısı", icon: Heart },
            { id: "wise", name: "Bilge", icon: Brain },
            { id: "playful", name: "Eğlenceli", icon: Gamepad2 },
            { id: "protective", name: "Koruyucu", icon: Shield },
          ].map(p => (
            <button
              key={p.id}
              type="button"
              className={`p-4 rounded-xl border flex items-center gap-3 transition-all ${
                formData.personality === p.id
                  ? "border-white/30 bg-white/10"
                  : "border-white/5 hover:border-white/10 hover:bg-white/5"
              }`}
              onClick={() => setFormData({ ...formData, personality: p.id })}
            >
              <p.icon className="w-5 h-5 text-white/50" strokeWidth={1.5} />
              <span className="text-sm">{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="button" variant="outline" className="flex-1 btn-secondary h-12" onClick={onCancel}>
          İptal
        </Button>
        <Button type="submit" className="flex-1 btn-primary h-12" data-testid="create-companion-submit">
          Oluştur
        </Button>
      </div>
    </form>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
