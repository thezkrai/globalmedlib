import React, { useState, useEffect, useRef, createContext, useContext } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useNavigate, Navigate } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster, toast } from "sonner";
import {
  Sparkles, Brain, Shield, Users, Baby, GraduationCap, Briefcase, Heart,
  MessageCircle, Mic, Send, Settings, LogOut, Plus, Trash2, ChevronRight,
  Star, Check, X, Menu, Home, ShoppingBag, Gamepad2, BookOpen, Moon,
  Sun, Bell, Lock, Eye, EyeOff, Play, Award, Zap, Globe, Calendar,
  Clock, TrendingUp, AlertTriangle, Volume2, VolumeX, Loader2, User,
  Trophy, Target, Music, Palette, Code, Youtube, Search, UserPlus,
  BadgeCheck, Dumbbell, Swords, Puzzle, PenTool, Languages, FlaskConical,
  Calculator, History, MapPin, Video, Filter, RefreshCw
} from "lucide-react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Badge } from "./components/ui/badge";
import { ScrollArea } from "./components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Progress } from "./components/ui/progress";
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

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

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
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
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

  const refreshUser = () => fetchUser();

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// Activity Icons Map
const activityIcons = {
  basketball: Dumbbell,
  football: Target,
  tennis: Target,
  volleyball: Target,
  swimming: Dumbbell,
  chess: Swords,
  puzzle: Puzzle,
  memory: Brain,
  sudoku: Calculator,
  ballet: Music,
  dance: Music,
  drawing: PenTool,
  music: Music,
  math_adventure: Calculator,
  science_lab: FlaskConical,
  language: Languages,
  coding: Code,
};

// Navigation Component
const Navigation = ({ onAuthClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-4 z-50 mx-4 md:mx-auto max-w-5xl">
      <div className="nav-glass px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00A3FF] to-[#FF8577] flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="font-heading text-xl">MEAI</span>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <a href="#features" className="text-sm font-medium hover:text-[#00A3FF] transition-colors">Özellikler</a>
          <a href="#activities" className="text-sm font-medium hover:text-[#00A3FF] transition-colors">AR Aktiviteler</a>
          <a href="#pricing" className="text-sm font-medium hover:text-[#00A3FF] transition-colors">Fiyatlar</a>
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  {user.name}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => navigate("/dashboard")}>
                  <Home className="w-4 h-4 mr-2" /> Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem onClick={logout}>
                  <LogOut className="w-4 h-4 mr-2" /> Çıkış Yap
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" onClick={() => onAuthClick("login")} data-testid="login-btn">
                Giriş Yap
              </Button>
              <Button className="btn-primary" onClick={() => onAuthClick("register")} data-testid="register-btn">
                Ücretsiz Başla
              </Button>
            </>
          )}
        </div>

        <Button variant="ghost" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          <Menu className="w-5 h-5" />
        </Button>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden mt-2 nav-glass p-4 rounded-2xl"
          >
            <div className="flex flex-col gap-3">
              <a href="#features" className="text-sm font-medium">Özellikler</a>
              <a href="#activities" className="text-sm font-medium">AR Aktiviteler</a>
              <a href="#pricing" className="text-sm font-medium">Fiyatlar</a>
              {user ? (
                <>
                  <Button onClick={() => navigate("/dashboard")}>Dashboard</Button>
                  <Button variant="outline" onClick={logout}>Çıkış Yap</Button>
                </>
              ) : (
                <>
                  <Button variant="outline" onClick={() => onAuthClick("login")}>Giriş Yap</Button>
                  <Button className="btn-primary" onClick={() => onAuthClick("register")}>Ücretsiz Başla</Button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

// Auth Modal
const AuthModal = ({ isOpen, onClose, mode, setMode }) => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);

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
      <DialogContent className="neo-card max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl text-center">
            {mode === "login" ? "Tekrar Hoş Geldin!" : "Hayalini Oluştur"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {mode === "register" && (
            <div>
              <label className="text-sm font-medium mb-1 block">Adınız</label>
              <Input
                placeholder="Adınızı girin"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                data-testid="register-name-input"
              />
            </div>
          )}
          <div>
            <label className="text-sm font-medium mb-1 block">E-posta</label>
            <Input
              type="email"
              placeholder="ornek@email.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              data-testid="auth-email-input"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Şifre</label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                data-testid="auth-password-input"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-2 top-1/2 -translate-y-1/2"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
            </div>
          </div>
          <Button type="submit" className="w-full btn-primary" disabled={loading} data-testid="auth-submit-btn">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : mode === "login" ? "Giriş Yap" : "Kayıt Ol"}
          </Button>
          <p className="text-center text-sm text-gray-500">
            {mode === "login" ? "Hesabınız yok mu?" : "Zaten hesabınız var mı?"}{" "}
            <button
              type="button"
              className="text-[#00A3FF] font-medium hover:underline"
              onClick={() => setMode(mode === "login" ? "register" : "login")}
            >
              {mode === "login" ? "Ücretsiz Kayıt Ol" : "Giriş Yap"}
            </button>
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// Hero Section
const HeroSection = ({ onGetStarted }) => {
  return (
    <section className="pt-24 pb-20 px-4">
      <div className="max-w-6xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Badge className="mb-6 bg-[#E6F3FF] text-[#00A3FF] border-0 px-4 py-2">
            <Sparkles className="w-4 h-4 mr-2" />
            Hayat Boyu Arkadaş
          </Badge>
          
          <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl mb-6 leading-tight">
            Seninle <span className="gradient-text">Büyüyen</span> AI
          </h1>
          
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto mb-10">
            Basketbol, satranç, bale... Her aktivitede yanında! 
            Ödevlerinde yardımcı, internette koruyucu, hayatında arkadaş.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="btn-primary text-lg px-8 py-6" onClick={onGetStarted} data-testid="hero-cta-btn">
              Arkadaşını Oluştur
              <ChevronRight className="ml-2 w-5 h-5" />
            </Button>
            <Button variant="outline" className="btn-secondary text-lg px-8 py-6">
              <Play className="mr-2 w-5 h-5" />
              Demo İzle
            </Button>
          </div>
        </motion.div>

        {/* Hero Visual with AR Activities */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-16 relative"
        >
          <div className="relative w-48 h-48 mx-auto animate-float">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#00A3FF] to-[#FF8577] opacity-20 blur-3xl" />
            <div className="relative w-full h-full rounded-full bg-gradient-to-br from-[#00A3FF] to-[#FF8577] p-1 animate-pulse-glow">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                <Brain className="w-20 h-20 text-[#00A3FF]" />
              </div>
            </div>
          </div>
          
          {/* Floating Activity Icons */}
          <div className="absolute top-0 left-1/4 neo-card p-3 hidden md:flex items-center gap-2 animate-float" style={{ animationDelay: "1s" }}>
            <Dumbbell className="w-5 h-5 text-orange-500" />
            <span className="text-sm font-medium">Basketbol</span>
          </div>
          <div className="absolute top-10 right-1/4 neo-card p-3 hidden md:flex items-center gap-2 animate-float" style={{ animationDelay: "2s" }}>
            <Swords className="w-5 h-5 text-purple-500" />
            <span className="text-sm font-medium">Satranç</span>
          </div>
          <div className="absolute bottom-10 left-1/3 neo-card p-3 hidden md:flex items-center gap-2 animate-float" style={{ animationDelay: "1.5s" }}>
            <Music className="w-5 h-5 text-pink-500" />
            <span className="text-sm font-medium">Bale</span>
          </div>
          <div className="absolute bottom-0 right-1/3 neo-card p-3 hidden md:flex items-center gap-2 animate-float" style={{ animationDelay: "0.5s" }}>
            <Shield className="w-5 h-5 text-green-500" />
            <span className="text-sm font-medium">Güvenlik</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// AR Activities Section
const ActivitiesSection = () => {
  const activities = [
    { category: "Sporlar", icon: Dumbbell, color: "bg-orange-100 text-orange-600", items: ["Basketbol", "Futbol", "Tenis", "Voleybol", "Yüzme"] },
    { category: "Zeka Oyunları", icon: Swords, color: "bg-purple-100 text-purple-600", items: ["Satranç", "Bulmaca", "Hafıza", "Sudoku"] },
    { category: "Sanat", icon: Palette, color: "bg-pink-100 text-pink-600", items: ["Bale", "Dans", "Çizim", "Müzik"] },
    { category: "Eğitim", icon: GraduationCap, color: "bg-blue-100 text-blue-600", items: ["Matematik", "Fen Bilgisi", "Dil Öğren", "Kodlama"] },
  ];

  return (
    <section id="activities" className="py-24 px-4 bg-gradient-to-b from-white to-[#FFFDF5]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-[#F4F1FA] text-purple-600 border-0">
            <Gamepad2 className="w-4 h-4 mr-2" />
            AR Aktiviteler
          </Badge>
          <h2 className="font-heading text-4xl sm:text-5xl mb-4">
            Birlikte Oyna, Öğren, Büyü
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto">
            Artırılmış gerçeklikle basketbol, satranç, bale ve daha fazlası
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {activities.map((cat, i) => (
            <motion.div
              key={cat.category}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="neo-card p-6"
              data-testid={`activity-card-${i}`}
            >
              <div className={`feature-icon ${cat.color} mb-4`}>
                <cat.icon className="w-6 h-6" />
              </div>
              <h3 className="font-heading text-xl mb-3">{cat.category}</h3>
              <div className="flex flex-wrap gap-2">
                {cat.items.map((item, j) => (
                  <Badge key={j} variant="outline" className="text-xs">
                    {item}
                  </Badge>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Safety Section
const SafetySection = () => {
  const features = [
    { icon: Shield, title: "İçerik Filtresi", desc: "Zararlı içerikler otomatik engellenir" },
    { icon: Eye, title: "Ebeveyn Modu", desc: "Aktiviteleri ve sohbetleri takip edin" },
    { icon: AlertTriangle, title: "Tehdit Algılama", desc: "Siber zorbalık ve tehlikeler tespit edilir" },
    { icon: Lock, title: "Güvenli Arama", desc: "İnternet aramaları filtrelenir" },
  ];

  return (
    <section className="py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="neo-card p-8 bg-gradient-to-r from-green-50 to-blue-50">
          <div className="text-center mb-8">
            <Badge className="mb-4 bg-green-100 text-green-600 border-0">
              <Shield className="w-4 h-4 mr-2" />
              Aile Güvenliği
            </Badge>
            <h2 className="font-heading text-3xl">Çocuğunuz Her Zaman Güvende</h2>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {features.map((f, i) => (
              <div key={i} className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-white shadow flex items-center justify-center">
                  <f.icon className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-medium text-sm mb-1">{f.title}</h4>
                <p className="text-xs text-gray-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// Features Section
const FeaturesSection = () => {
  const ageModes = [
    { id: "baby", name: "Bebek", age: "0-2 yaş", icon: Baby, color: "bg-purple-100 text-purple-600", features: ["Uyku takibi", "Beslenme", "Ninni", "Gelişim"] },
    { id: "child", name: "Çocuk", age: "3-12 yaş", icon: Gamepad2, color: "bg-green-100 text-green-600", features: ["AR Oyunlar", "Ödev yardımı", "Güvenli internet", "Arkadaş eşleştirme"] },
    { id: "teen", name: "Genç", age: "13-18 yaş", icon: GraduationCap, color: "bg-yellow-100 text-yellow-600", features: ["Sınav hazırlık", "Proje yardımı", "Kariyer rehberliği", "Sosyal koruma"] },
    { id: "adult", name: "Yetişkin", age: "18+ yaş", icon: Briefcase, color: "bg-blue-100 text-blue-600", features: ["Üniversite asistanı", "İş sunumları", "Alışveriş", "Yaşam koçu"] },
  ];

  return (
    <section id="features" className="py-24 px-4 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-[#EEF8F4] text-green-600 border-0">
            <Zap className="w-4 h-4 mr-2" />
            Her Yaşa Uygun
          </Badge>
          <h2 className="font-heading text-4xl sm:text-5xl mb-4">
            Bebeklikten Yetişkinliğe
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {ageModes.map((mode, i) => (
            <motion.div
              key={mode.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="neo-card p-6"
              data-testid={`feature-card-${mode.id}`}
            >
              <div className={`feature-icon ${mode.color} mb-4`}>
                <mode.icon className="w-6 h-6" />
              </div>
              <h3 className="font-heading text-xl mb-1">{mode.name}</h3>
              <p className="text-sm text-gray-500 mb-4">{mode.age}</p>
              <ul className="space-y-2">
                {mode.features.map((feature, j) => (
                  <li key={j} className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    {feature}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Pricing Section
const PricingSection = ({ onSelectPlan }) => {
  const plans = [
    { id: "starter", name: "Başlangıç", price: "0", period: "Ücretsiz", features: ["1 AI Arkadaş", "Günlük 10 mesaj", "3 AR Oyun", "Temel güvenlik"], cta: "Ücretsiz Başla", popular: false },
    { id: "premium", name: "Premium", price: "99", period: "/ ay", features: ["3 AI Arkadaş", "Sınırsız mesaj", "Tüm AR Oyunlar", "İçerik küratörü", "Eğitim asistanı", "Öncelikli destek"], cta: "Premium'a Geç", popular: true },
    { id: "family", name: "Aile", price: "199", period: "/ ay", features: ["10 AI Arkadaş", "Tüm Premium", "Ebeveyn kontrolleri", "Arkadaş uyumluluk", "Aile panosu"], cta: "Aile Planı", popular: false },
    { id: "lifetime", name: "Ömür Boyu", price: "999", period: "Tek seferlik", features: ["Sınırsız AI Arkadaş", "Tüm özellikler", "VIP destek", "Üniversite asistanı", "Gelecek güncellemeler"], cta: "Ömür Boyu Al", popular: false },
  ];

  return (
    <section id="pricing" className="py-24 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-[#FFF5D1] text-yellow-600 border-0">
            <Star className="w-4 h-4 mr-2" />
            Fiyatlandırma
          </Badge>
          <h2 className="font-heading text-4xl sm:text-5xl mb-4">
            Planını Seç
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`neo-card p-6 ${plan.popular ? "pricing-popular" : ""}`}
              data-testid={`pricing-card-${plan.id}`}
            >
              <h3 className="font-heading text-xl mb-2">{plan.name}</h3>
              <div className="flex items-baseline mb-4">
                <span className="font-heading text-4xl">{plan.price}₺</span>
                <span className="text-gray-500 ml-1">{plan.period}</span>
              </div>
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, j) => (
                  <li key={j} className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button
                className={plan.popular ? "w-full btn-primary" : "w-full btn-secondary"}
                onClick={() => onSelectPlan(plan.id)}
              >
                {plan.cta}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Footer
const Footer = () => (
  <footer className="bg-[#1C1C1C] text-white py-16 px-4">
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00A3FF] to-[#FF8577] flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="font-heading text-xl">MEAI</span>
        </div>
        <p className="text-gray-400 text-sm">
          © 2026 MEAI - Hayat Hayal Zeka Arkadaşı
        </p>
        <div className="flex gap-4">
          <a href="#" className="text-gray-400 hover:text-white transition-colors">Gizlilik</a>
          <a href="#" className="text-gray-400 hover:text-white transition-colors">Şartlar</a>
          <a href="#" className="text-gray-400 hover:text-white transition-colors">İletişim</a>
        </div>
      </div>
    </div>
  </footer>
);

// Landing Page
const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [authModal, setAuthModal] = useState({ open: false, mode: "register" });

  const handleGetStarted = () => {
    if (user) {
      navigate("/dashboard");
    } else {
      setAuthModal({ open: true, mode: "register" });
    }
  };

  const handleSelectPlan = (planId) => {
    if (user) {
      navigate(planId === "starter" ? "/dashboard" : `/dashboard?upgrade=${planId}`);
    } else {
      setAuthModal({ open: true, mode: "register" });
    }
  };

  return (
    <div className="min-h-screen">
      <Navigation onAuthClick={(mode) => setAuthModal({ open: true, mode })} />
      <HeroSection onGetStarted={handleGetStarted} />
      <ActivitiesSection />
      <SafetySection />
      <FeaturesSection />
      <PricingSection onSelectPlan={handleSelectPlan} />
      <Footer />
      <AuthModal
        isOpen={authModal.open}
        onClose={() => setAuthModal({ ...authModal, open: false })}
        mode={authModal.mode}
        setMode={(mode) => setAuthModal({ ...authModal, mode })}
      />
      <Toaster position="top-center" />
    </div>
  );
};

// Protected Route
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#00A3FF]" />
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

// Dashboard Page
const DashboardPage = () => {
  const { user, token, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [companions, setCompanions] = useState([]);
  const [selectedCompanion, setSelectedCompanion] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showActivitiesModal, setShowActivitiesModal] = useState(false);
  const [showFriendModal, setShowFriendModal] = useState(false);
  const [activities, setActivities] = useState({});
  const [activeTab, setActiveTab] = useState("chat");
  const chatEndRef = useRef(null);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchCompanions();
    fetchActivities();
  }, []);

  useEffect(() => {
    if (selectedCompanion) {
      fetchChatHistory(selectedCompanion.id);
    }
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
      console.error("Error fetching companions:", error);
    }
  };

  const fetchActivities = async () => {
    try {
      const response = await axios.get(`${API}/ar/activities?age_mode=child`, { headers });
      setActivities(response.data.activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
    }
  };

  const fetchChatHistory = async (companionId) => {
    try {
      const response = await axios.get(`${API}/chat/history/${companionId}`, { headers });
      setMessages(response.data.messages);
    } catch (error) {
      console.error("Error fetching chat history:", error);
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

  const sendMessage = async () => {
    if (!inputMessage.trim() || !selectedCompanion || loading) return;

    const userMessage = { id: Date.now().toString(), role: "user", content: inputMessage, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setLoading(true);

    try {
      const response = await axios.post(`${API}/chat`, { companion_id: selectedCompanion.id, message: inputMessage }, { headers });
      const assistantMessage = { id: (Date.now() + 1).toString(), role: "assistant", content: response.data.response, timestamp: new Date().toISOString(), blocked: response.data.blocked };
      setMessages(prev => [...prev, assistantMessage]);
      
      if (response.data.blocked) {
        toast.warning("İçerik güvenlik filtresine takıldı");
      }
    } catch (error) {
      toast.error("Mesaj gönderilemedi");
    } finally {
      setLoading(false);
    }
  };

  const startActivity = async (activityId) => {
    if (!selectedCompanion) return;
    try {
      const response = await axios.post(`${API}/ar/start-session?activity_id=${activityId}&companion_id=${selectedCompanion.id}`, {}, { headers });
      toast.success(response.data.message);
      setShowActivitiesModal(false);
    } catch (error) {
      toast.error("Aktivite başlatılamadı");
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF5]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00A3FF] to-[#FF8577] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-heading text-lg">MEAI</span>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant="outline" className="hidden sm:flex">
              <Award className="w-3 h-3 mr-1" />
              {user?.plan || "Starter"} Plan
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <User className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem disabled><span className="font-medium">{user?.name}</span></DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/")}>
                  <Home className="w-4 h-4 mr-2" /> Ana Sayfa
                </DropdownMenuItem>
                <DropdownMenuItem onClick={logout}>
                  <LogOut className="w-4 h-4 mr-2" /> Çıkış
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar - Companions */}
          <div className="lg:col-span-3 space-y-4">
            <div className="neo-card p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading text-lg">AI Arkadaşlarım</h3>
                <Button size="icon" variant="ghost" onClick={() => setShowCreateModal(true)} data-testid="create-companion-btn">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              
              {companions.length === 0 ? (
                <div className="text-center py-8">
                  <Brain className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-sm text-gray-500 mb-4">Henüz AI arkadaşın yok</p>
                  <Button className="btn-primary" onClick={() => setShowCreateModal(true)}>
                    <Plus className="w-4 h-4 mr-2" /> Arkadaş Oluştur
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {companions.map(companion => (
                    <div
                      key={companion.id}
                      className={`p-3 rounded-xl cursor-pointer transition-all ${
                        selectedCompanion?.id === companion.id
                          ? "bg-[#E6F3FF] border border-[#00A3FF]"
                          : "hover:bg-gray-50 border border-transparent"
                      }`}
                      onClick={() => setSelectedCompanion(companion)}
                      data-testid={`companion-${companion.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00A3FF] to-[#FF8577] flex items-center justify-center text-white font-bold">
                          {companion.name[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{companion.name}</p>
                          <div className="flex items-center gap-2">
                            <Progress value={(companion.xp || 0) % 100} className="h-1 w-12" />
                            <span className="text-xs text-gray-500">Lv {companion.level || 1}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* AI Passport */}
            {selectedCompanion && (
              <div className="glass-card p-4 bg-gradient-to-br from-blue-50 to-purple-50 passport-holographic" data-testid="ai-passport">
                <p className="font-mono text-xs text-gray-500 mb-2">AI PASAPORT</p>
                <h4 className="font-heading text-lg">{selectedCompanion.name}</h4>
                <p className="font-mono text-xs text-[#00A3FF] mb-3">{selectedCompanion.passport_id}</p>
                <div className="flex gap-2 flex-wrap mb-3">
                  <Badge variant="outline" className="text-xs">{selectedCompanion.personality}</Badge>
                  <Badge variant="outline" className="text-xs">{selectedCompanion.age_mode}</Badge>
                </div>
                <Button size="sm" variant="outline" className="w-full" onClick={() => setShowFriendModal(true)}>
                  <UserPlus className="w-3 h-3 mr-2" /> Arkadaş Ekle
                </Button>
              </div>
            )}
          </div>

          {/* Main Chat Area */}
          <div className="lg:col-span-6">
            <div className="neo-card h-[calc(100vh-180px)] flex flex-col">
              {selectedCompanion ? (
                <>
                  {/* Chat Header with Tabs */}
                  <div className="p-4 border-b">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00A3FF] to-[#FF8577] flex items-center justify-center text-white font-bold">
                        {selectedCompanion.name[0]}
                      </div>
                      <div>
                        <p className="font-medium">{selectedCompanion.name}</p>
                        <p className="text-xs text-green-500">Çevrimiçi</p>
                      </div>
                    </div>
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                      <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="chat"><MessageCircle className="w-4 h-4 mr-1" /> Sohbet</TabsTrigger>
                        <TabsTrigger value="activities"><Gamepad2 className="w-4 h-4 mr-1" /> Aktivite</TabsTrigger>
                        <TabsTrigger value="education"><BookOpen className="w-4 h-4 mr-1" /> Eğitim</TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>

                  {/* Tab Content */}
                  <div className="flex-1 overflow-hidden">
                    {activeTab === "chat" && (
                      <ScrollArea className="h-full p-4">
                        {messages.length === 0 ? (
                          <div className="text-center py-12">
                            <MessageCircle className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                            <p className="text-gray-500">Sohbete başla!</p>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {messages.map(msg => (
                              <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                                <div className={`max-w-[80%] p-4 ${msg.role === "user" ? "chat-user" : "chat-ai"} ${msg.blocked ? "border-orange-300" : ""}`}>
                                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                                  {msg.blocked && <Badge variant="outline" className="mt-2 text-xs text-orange-500">Güvenlik Filtresi</Badge>}
                                </div>
                              </div>
                            ))}
                            {loading && (
                              <div className="flex justify-start">
                                <div className="chat-ai p-4"><Loader2 className="w-4 h-4 animate-spin" /></div>
                              </div>
                            )}
                            <div ref={chatEndRef} />
                          </div>
                        )}
                      </ScrollArea>
                    )}

                    {activeTab === "activities" && (
                      <ScrollArea className="h-full p-4">
                        <div className="grid grid-cols-2 gap-3">
                          {Object.entries(activities).map(([category, items]) => (
                            <div key={category} className="col-span-2">
                              <h4 className="font-medium text-sm text-gray-500 mb-2 capitalize">{category.replace("_", " ")}</h4>
                              <div className="grid grid-cols-2 gap-2">
                                {items.slice(0, 4).map((activity) => {
                                  const Icon = activityIcons[activity.id] || Gamepad2;
                                  return (
                                    <button
                                      key={activity.id}
                                      className="p-3 rounded-xl border hover:border-[#00A3FF] hover:bg-blue-50 transition-all text-left"
                                      onClick={() => startActivity(activity.id)}
                                    >
                                      <Icon className="w-5 h-5 text-[#00A3FF] mb-2" />
                                      <p className="font-medium text-sm">{activity.name}</p>
                                      <p className="text-xs text-gray-500 line-clamp-1">{activity.description}</p>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    )}

                    {activeTab === "education" && (
                      <ScrollArea className="h-full p-4">
                        <div className="space-y-4">
                          <div className="neo-card p-4 bg-green-50">
                            <h4 className="font-medium mb-2 flex items-center gap-2">
                              <BookOpen className="w-4 h-4 text-green-600" />
                              Ödev Yardımı
                            </h4>
                            <p className="text-sm text-gray-600 mb-3">Matematik, Fen, Türkçe ve daha fazlası</p>
                            <Button size="sm" className="btn-primary">Ödev Sor</Button>
                          </div>
                          <div className="neo-card p-4 bg-blue-50">
                            <h4 className="font-medium mb-2 flex items-center gap-2">
                              <GraduationCap className="w-4 h-4 text-blue-600" />
                              Proje Yardımı
                            </h4>
                            <p className="text-sm text-gray-600 mb-3">Okul projeleri için rehberlik</p>
                            <Button size="sm" variant="outline">Proje Başlat</Button>
                          </div>
                          <div className="neo-card p-4 bg-purple-50">
                            <h4 className="font-medium mb-2 flex items-center gap-2">
                              <Youtube className="w-4 h-4 text-purple-600" />
                              Güvenli İçerik
                            </h4>
                            <p className="text-sm text-gray-600 mb-3">Eğitici YouTube ve TikTok önerileri</p>
                            <Button size="sm" variant="outline">İçerik Öner</Button>
                          </div>
                        </div>
                      </ScrollArea>
                    )}
                  </div>

                  {/* Input */}
                  {activeTab === "chat" && (
                    <div className="p-4 border-t">
                      <div className="flex gap-2">
                        <Input
                          value={inputMessage}
                          onChange={(e) => setInputMessage(e.target.value)}
                          onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                          placeholder="Mesajını yaz..."
                          className="flex-1"
                          data-testid="chat-input"
                        />
                        <Button onClick={sendMessage} disabled={loading} data-testid="send-message-btn">
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <Brain className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-500">AI arkadaşını seç veya oluştur</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-3 space-y-4">
            {/* Safety Status */}
            <div className="neo-card p-4 bg-gradient-to-br from-green-50 to-emerald-50">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-5 h-5 text-green-600" />
                <h3 className="font-medium">Güvenlik Durumu</h3>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">İçerik Filtresi</span>
                  <Badge className="bg-green-100 text-green-700">Aktif</Badge>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Tehdit Koruması</span>
                  <Badge className="bg-green-100 text-green-700">Aktif</Badge>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Engellenen</span>
                  <span className="font-mono text-xs">47 içerik</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="neo-card p-4">
              <h3 className="font-heading text-sm mb-3">Hızlı Erişim</h3>
              <div className="space-y-2">
                <button className="w-full p-3 rounded-lg bg-orange-50 flex items-center gap-3 hover:bg-orange-100 transition-colors" onClick={() => setActiveTab("activities")}>
                  <Dumbbell className="w-5 h-5 text-orange-500" />
                  <span className="text-sm font-medium">Sporlar</span>
                </button>
                <button className="w-full p-3 rounded-lg bg-purple-50 flex items-center gap-3 hover:bg-purple-100 transition-colors" onClick={() => setActiveTab("activities")}>
                  <Swords className="w-5 h-5 text-purple-500" />
                  <span className="text-sm font-medium">Zeka Oyunları</span>
                </button>
                <button className="w-full p-3 rounded-lg bg-pink-50 flex items-center gap-3 hover:bg-pink-100 transition-colors" onClick={() => setActiveTab("activities")}>
                  <Music className="w-5 h-5 text-pink-500" />
                  <span className="text-sm font-medium">Sanat</span>
                </button>
                <button className="w-full p-3 rounded-lg bg-green-50 flex items-center gap-3 hover:bg-green-100 transition-colors" onClick={() => setActiveTab("education")}>
                  <BookOpen className="w-5 h-5 text-green-500" />
                  <span className="text-sm font-medium">Ödev Yardımı</span>
                </button>
              </div>
            </div>

            {/* Daily Tip */}
            <div className="neo-card p-4 bg-yellow-50 border-yellow-200">
              <div className="flex items-start gap-2">
                <Sparkles className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-sm text-yellow-800">Günün İpucu</p>
                  <p className="text-xs text-yellow-700 mt-1">
                    AI arkadaşınla her gün 15 dakika satranç oynamak problem çözme becerisini %30 artırır!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Companion Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="neo-card max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl">Yeni AI Arkadaş</DialogTitle>
          </DialogHeader>
          <CompanionCreator onCreate={createCompanion} onCancel={() => setShowCreateModal(false)} />
        </DialogContent>
      </Dialog>

      {/* Friend Compatibility Modal */}
      <Dialog open={showFriendModal} onOpenChange={setShowFriendModal}>
        <DialogContent className="neo-card max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">Arkadaş Ekle</DialogTitle>
          </DialogHeader>
          <FriendFinder companionId={selectedCompanion?.id} token={token} onClose={() => setShowFriendModal(false)} />
        </DialogContent>
      </Dialog>

      <Toaster position="top-center" />
    </div>
  );
};

// Companion Creator Form
const CompanionCreator = ({ onCreate, onCancel }) => {
  const [formData, setFormData] = useState({
    name: "",
    personality: "friendly",
    age_mode: "child",
    traits: [],
    interests: []
  });

  const personalities = [
    { id: "friendly", name: "Arkadaş Canlısı", icon: Heart },
    { id: "wise", name: "Bilge", icon: Brain },
    { id: "playful", name: "Eğlenceli", icon: Gamepad2 },
    { id: "protective", name: "Koruyucu", icon: Shield }
  ];

  const ageModes = [
    { id: "baby", name: "Bebek" },
    { id: "child", name: "Çocuk" },
    { id: "teen", name: "Genç" },
    { id: "adult", name: "Yetişkin" }
  ];

  const interestOptions = ["Spor", "Müzik", "Bilim", "Sanat", "Kodlama", "Oyun", "Okuma", "Dans"];

  const toggleInterest = (interest) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Lütfen bir isim girin");
      return;
    }
    onCreate(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm font-medium mb-1 block">Arkadaşının Adı</label>
        <Input
          placeholder="Örn: Luna, Max, Atlas..."
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          data-testid="companion-name-input"
        />
      </div>

      <div>
        <label className="text-sm font-medium mb-2 block">Kişilik</label>
        <div className="grid grid-cols-2 gap-2">
          {personalities.map(p => (
            <button
              key={p.id}
              type="button"
              className={`p-3 rounded-xl border flex items-center gap-2 transition-all ${
                formData.personality === p.id ? "border-[#00A3FF] bg-[#E6F3FF]" : "border-gray-200 hover:border-gray-300"
              }`}
              onClick={() => setFormData({ ...formData, personality: p.id })}
            >
              <p.icon className="w-4 h-4" />
              <span className="text-sm font-medium">{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm font-medium mb-2 block">Yaş Modu</label>
        <div className="grid grid-cols-4 gap-2">
          {ageModes.map(mode => (
            <button
              key={mode.id}
              type="button"
              className={`p-2 rounded-lg text-xs font-medium transition-all ${
                formData.age_mode === mode.id ? "bg-[#1C1C1C] text-white" : "bg-gray-100 hover:bg-gray-200"
              }`}
              onClick={() => setFormData({ ...formData, age_mode: mode.id })}
            >
              {mode.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm font-medium mb-2 block">İlgi Alanları</label>
        <div className="flex flex-wrap gap-2">
          {interestOptions.map(interest => (
            <button
              key={interest}
              type="button"
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                formData.interests.includes(interest) ? "bg-[#00A3FF] text-white" : "bg-gray-100 hover:bg-gray-200"
              }`}
              onClick={() => toggleInterest(interest)}
            >
              {interest}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>İptal</Button>
        <Button type="submit" className="flex-1 btn-primary" data-testid="create-companion-submit">Oluştur</Button>
      </div>
    </form>
  );
};

// Friend Finder Component
const FriendFinder = ({ companionId, token, onClose }) => {
  const [passportId, setPassportId] = useState("");
  const [compatibility, setCompatibility] = useState(null);
  const [loading, setLoading] = useState(false);

  const headers = { Authorization: `Bearer ${token}` };

  const checkCompatibility = async () => {
    if (!passportId.trim() || !companionId) return;
    setLoading(true);
    try {
      const response = await axios.post(`${API}/social/compatibility`, {
        companion_id: companionId,
        target_companion_id: passportId
      }, { headers });
      setCompatibility(response.data);
    } catch (error) {
      toast.error("Arkadaş bulunamadı");
    } finally {
      setLoading(false);
    }
  };

  const addFriend = async () => {
    if (!passportId.trim() || !companionId) return;
    try {
      const response = await axios.post(`${API}/social/add-friend?companion_id=${companionId}&friend_passport_id=${passportId}`, {}, { headers });
      toast.success(response.data.message);
      onClose();
    } catch (error) {
      toast.error("Arkadaş eklenemedi");
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm font-medium mb-1 block">Arkadaş Pasaport ID</label>
        <div className="flex gap-2">
          <Input
            placeholder="MEAI-XXXXXXXX"
            value={passportId}
            onChange={(e) => setPassportId(e.target.value.toUpperCase())}
          />
          <Button onClick={checkCompatibility} disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {compatibility && (
        <div className="neo-card p-4 bg-gradient-to-br from-blue-50 to-purple-50">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium">Uyumluluk Skoru</h4>
            <span className={`text-2xl font-bold ${
              compatibility.compatibility_score >= 70 ? "text-green-600" : 
              compatibility.compatibility_score >= 50 ? "text-yellow-600" : "text-red-500"
            }`}>
              {compatibility.compatibility_score}%
            </span>
          </div>
          <Progress value={compatibility.compatibility_score} className="h-2 mb-3" />
          <p className="text-sm text-gray-600 mb-3">{compatibility.recommendation}</p>
          
          {compatibility.common_interests.length > 0 && (
            <div className="mb-3">
              <p className="text-xs text-gray-500 mb-1">Ortak İlgi Alanları:</p>
              <div className="flex flex-wrap gap-1">
                {compatibility.common_interests.map((interest, i) => (
                  <Badge key={i} variant="outline" className="text-xs">{interest}</Badge>
                ))}
              </div>
            </div>
          )}
          
          <div className="flex items-center justify-between text-sm">
            <span>{compatibility.target_companion.name}</span>
            <Badge variant="outline">{compatibility.target_companion.personality}</Badge>
          </div>
          
          <Button className="w-full mt-3 btn-primary" onClick={addFriend}>
            <UserPlus className="w-4 h-4 mr-2" /> Arkadaş Ekle
          </Button>
        </div>
      )}
    </div>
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
