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
  Clock, TrendingUp, AlertTriangle, Volume2, VolumeX, Loader2, User
} from "lucide-react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Badge } from "./components/ui/badge";
import { ScrollArea } from "./components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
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

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-6">
          <a href="#features" className="text-sm font-medium hover:text-[#00A3FF] transition-colors">Özellikler</a>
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

        {/* Mobile Menu Button */}
        <Button variant="ghost" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          <Menu className="w-5 h-5" />
        </Button>
      </div>

      {/* Mobile Menu */}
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
    <section className="pt-24 pb-32 px-4">
      <div className="max-w-6xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Badge className="mb-6 bg-[#E6F3FF] text-[#00A3FF] border-0 px-4 py-2">
            <Sparkles className="w-4 h-4 mr-2" />
            Yeni Nesil AI Arkadaş
          </Badge>
          
          <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl mb-6 leading-tight">
            Hayat Boyu <span className="gradient-text">Zeka Arkadaşın</span>
          </h1>
          
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto mb-10">
            Bebeklikten yetişkinliğe seninle büyüyen, seni koruyan, 
            öğreten ve eğlendiren kişisel AI arkadaşın.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="btn-primary text-lg px-8 py-6" onClick={onGetStarted} data-testid="hero-cta-btn">
              Ücretsiz Arkadaşını Oluştur
              <ChevronRight className="ml-2 w-5 h-5" />
            </Button>
            <Button variant="outline" className="btn-secondary text-lg px-8 py-6">
              <Play className="mr-2 w-5 h-5" />
              Nasıl Çalışır?
            </Button>
          </div>
        </motion.div>

        {/* Hero Visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-16 relative"
        >
          <div className="relative w-64 h-64 mx-auto animate-float">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#00A3FF] to-[#FF8577] opacity-20 blur-3xl" />
            <div className="relative w-full h-full rounded-full bg-gradient-to-br from-[#00A3FF] to-[#FF8577] p-1 animate-pulse-glow">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                <Brain className="w-24 h-24 text-[#00A3FF]" />
              </div>
            </div>
          </div>
          
          {/* Floating Elements */}
          <div className="absolute top-10 left-1/4 neo-card p-3 hidden md:block animate-float" style={{ animationDelay: "1s" }}>
            <Baby className="w-6 h-6 text-purple-500" />
          </div>
          <div className="absolute top-20 right-1/4 neo-card p-3 hidden md:block animate-float" style={{ animationDelay: "2s" }}>
            <GraduationCap className="w-6 h-6 text-green-500" />
          </div>
          <div className="absolute bottom-10 left-1/3 neo-card p-3 hidden md:block animate-float" style={{ animationDelay: "1.5s" }}>
            <Shield className="w-6 h-6 text-blue-500" />
          </div>
          <div className="absolute bottom-20 right-1/3 neo-card p-3 hidden md:block animate-float" style={{ animationDelay: "0.5s" }}>
            <Heart className="w-6 h-6 text-red-500" />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// Features Section
const FeaturesSection = () => {
  const ageModes = [
    {
      id: "baby",
      name: "Bebek",
      age: "0-2 yaş",
      icon: Baby,
      color: "bg-purple-100 text-purple-600",
      features: ["Uyku takibi", "Beslenme programı", "Doktor randevuları", "Gelişim rehberi"]
    },
    {
      id: "child",
      name: "Çocuk",
      age: "3-12 yaş",
      icon: Gamepad2,
      color: "bg-green-100 text-green-600",
      features: ["Ödev yardımı", "AR oyunlar", "Güvenli internet", "Hayal arkadaşı"]
    },
    {
      id: "teen",
      name: "Genç",
      age: "13-18 yaş",
      icon: GraduationCap,
      color: "bg-yellow-100 text-yellow-600",
      features: ["Eğitim desteği", "Kariyer rehberliği", "Sosyal beceriler", "Siber güvenlik"]
    },
    {
      id: "adult",
      name: "Yetişkin",
      age: "18+ yaş",
      icon: Briefcase,
      color: "bg-blue-100 text-blue-600",
      features: ["İş yönetimi", "Sunum hazırlama", "Alışveriş asistanı", "Yaşam koçluğu"]
    }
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
            Seninle Birlikte Büyüyor
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto">
            MEAI, bebeklikten yetişkinliğe her aşamada yanınızda
          </p>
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

        {/* Safety Features */}
        <div className="mt-16 neo-card p-8 bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-shrink-0">
              <div className="w-20 h-20 rounded-full bg-white shadow-lg flex items-center justify-center">
                <Shield className="w-10 h-10 text-[#00A3FF]" />
              </div>
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="font-heading text-2xl mb-2">Aile Güvenlik Merkezi</h3>
              <p className="text-gray-600 mb-4">
                Siber zorbalık koruması, zararlı içerik filtreleme, ekran süresi takibi ve ebeveyn kontrolleri ile çocuklarınız güvende.
              </p>
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                <Badge variant="outline"><Lock className="w-3 h-3 mr-1" /> İçerik Filtresi</Badge>
                <Badge variant="outline"><Eye className="w-3 h-3 mr-1" /> Ebeveyn Modu</Badge>
                <Badge variant="outline"><AlertTriangle className="w-3 h-3 mr-1" /> Tehdit Algılama</Badge>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Pricing Section
const PricingSection = ({ onSelectPlan }) => {
  const plans = [
    {
      id: "starter",
      name: "Başlangıç",
      price: "0",
      period: "Ücretsiz",
      features: ["1 AI Arkadaş", "Günlük 10 mesaj", "Temel sohbet", "Web erişimi"],
      cta: "Ücretsiz Başla",
      popular: false
    },
    {
      id: "premium",
      name: "Premium",
      price: "99",
      period: "/ ay",
      features: ["3 AI Arkadaş", "Sınırsız mesaj", "Sesli komut", "AR oyunlar", "Alışveriş asistanı", "Öncelikli destek"],
      cta: "Premium'a Geç",
      popular: true
    },
    {
      id: "family",
      name: "Aile",
      price: "199",
      period: "/ ay",
      features: ["10 AI Arkadaş", "Tüm Premium özellikler", "Ebeveyn kontrolleri", "Güvenlik filtreleri", "Aile panosu", "Çoklu profil"],
      cta: "Aile Planı",
      popular: false
    },
    {
      id: "lifetime",
      name: "Ömür Boyu",
      price: "999",
      period: "Tek seferlik",
      features: ["Sınırsız AI Arkadaş", "Tüm özellikler", "Gelecek güncellemeler", "VIP destek", "Erken erişim", "Özel avatar"],
      cta: "Ömür Boyu Al",
      popular: false
    }
  ];

  return (
    <section id="pricing" className="py-24 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-[#FFF5D1] text-yellow-600 border-0">
            <Star className="w-4 h-4 mr-2" />
            Basit Fiyatlandırma
          </Badge>
          <h2 className="font-heading text-4xl sm:text-5xl mb-4">
            Hayalini Seç
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto">
            Her bütçeye uygun planlarla AI arkadaşını oluştur
          </p>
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
                data-testid={`select-plan-${plan.id}`}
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
const Footer = () => {
  return (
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
            © 2026 MEAI - Hayat Hayal Zeka Arkadaşı. Tüm hakları saklıdır.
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
};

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
      if (planId === "starter") {
        navigate("/dashboard");
      } else {
        navigate(`/dashboard?upgrade=${planId}`);
      }
    } else {
      setAuthModal({ open: true, mode: "register" });
    }
  };

  return (
    <div className="min-h-screen">
      <Navigation onAuthClick={(mode) => setAuthModal({ open: true, mode })} />
      <HeroSection onGetStarted={handleGetStarted} />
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

// Dashboard Components (Part 2 will continue in App.css imports)
// Export default App with routes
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

// Dashboard Page (Simplified for initial load)
const DashboardPage = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [companions, setCompanions] = useState([]);
  const [selectedCompanion, setSelectedCompanion] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [ageMode, setAgeMode] = useState("child");
  const chatEndRef = useRef(null);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchCompanions();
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

    const userMessage = {
      id: Date.now().toString(),
      role: "user",
      content: inputMessage,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setLoading(true);

    try {
      const response = await axios.post(`${API}/chat`, {
        companion_id: selectedCompanion.id,
        message: inputMessage
      }, { headers });

      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.data.response,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      toast.error("Mesaj gönderilemedi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF5]">
      {/* Dashboard Header */}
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
                <DropdownMenuItem disabled>
                  <span className="font-medium">{user?.name}</span>
                </DropdownMenuItem>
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
                          <p className="text-xs text-gray-500">Seviye {companion.level || 1}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* AI Passport */}
            {selectedCompanion && (
              <div className="glass-card p-4 bg-gradient-to-br from-blue-50 to-purple-50" data-testid="ai-passport">
                <p className="font-mono text-xs text-gray-500 mb-2">AI PASAPORT</p>
                <h4 className="font-heading text-lg">{selectedCompanion.name}</h4>
                <p className="font-mono text-xs text-[#00A3FF] mb-3">{selectedCompanion.passport_id}</p>
                <div className="flex gap-2 flex-wrap">
                  <Badge variant="outline" className="text-xs">{selectedCompanion.personality}</Badge>
                  <Badge variant="outline" className="text-xs">{selectedCompanion.age_mode}</Badge>
                </div>
              </div>
            )}
          </div>

          {/* Main Chat Area */}
          <div className="lg:col-span-6">
            <div className="neo-card h-[calc(100vh-180px)] flex flex-col">
              {selectedCompanion ? (
                <>
                  {/* Chat Header */}
                  <div className="p-4 border-b flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00A3FF] to-[#FF8577] flex items-center justify-center text-white font-bold">
                      {selectedCompanion.name[0]}
                    </div>
                    <div>
                      <p className="font-medium">{selectedCompanion.name}</p>
                      <p className="text-xs text-green-500">Çevrimiçi</p>
                    </div>
                  </div>

                  {/* Messages */}
                  <ScrollArea className="flex-1 p-4">
                    {messages.length === 0 ? (
                      <div className="text-center py-12">
                        <MessageCircle className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                        <p className="text-gray-500">Sohbete başla!</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {messages.map(msg => (
                          <div
                            key={msg.id}
                            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                          >
                            <div className={`max-w-[80%] p-4 ${msg.role === "user" ? "chat-user" : "chat-ai"}`}>
                              <p className="text-sm">{msg.content}</p>
                            </div>
                          </div>
                        ))}
                        {loading && (
                          <div className="flex justify-start">
                            <div className="chat-ai p-4">
                              <Loader2 className="w-4 h-4 animate-spin" />
                            </div>
                          </div>
                        )}
                        <div ref={chatEndRef} />
                      </div>
                    )}
                  </ScrollArea>

                  {/* Input */}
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

          {/* Right Sidebar - Features */}
          <div className="lg:col-span-3 space-y-4">
            {/* Age Mode Selector */}
            <div className="neo-card p-4">
              <h3 className="font-heading text-sm mb-3">Yaş Modu</h3>
              <div className="grid grid-cols-2 gap-2">
                {["baby", "child", "teen", "adult"].map(mode => (
                  <button
                    key={mode}
                    className={`p-2 rounded-lg text-xs font-medium transition-all ${
                      ageMode === mode ? "bg-[#1C1C1C] text-white" : "bg-gray-100 hover:bg-gray-200"
                    }`}
                    onClick={() => setAgeMode(mode)}
                  >
                    {mode === "baby" && "Bebek"}
                    {mode === "child" && "Çocuk"}
                    {mode === "teen" && "Genç"}
                    {mode === "adult" && "Yetişkin"}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Features */}
            <div className="neo-card p-4">
              <h3 className="font-heading text-sm mb-3">Hızlı Erişim</h3>
              <div className="space-y-2">
                <button className="w-full p-3 rounded-lg bg-purple-50 flex items-center gap-3 hover:bg-purple-100 transition-colors">
                  <Gamepad2 className="w-5 h-5 text-purple-500" />
                  <span className="text-sm font-medium">AR Oyunlar</span>
                </button>
                <button className="w-full p-3 rounded-lg bg-green-50 flex items-center gap-3 hover:bg-green-100 transition-colors">
                  <BookOpen className="w-5 h-5 text-green-500" />
                  <span className="text-sm font-medium">Ödev Yardımı</span>
                </button>
                <button className="w-full p-3 rounded-lg bg-blue-50 flex items-center gap-3 hover:bg-blue-100 transition-colors">
                  <ShoppingBag className="w-5 h-5 text-blue-500" />
                  <span className="text-sm font-medium">Alışveriş</span>
                </button>
                <button className="w-full p-3 rounded-lg bg-red-50 flex items-center gap-3 hover:bg-red-100 transition-colors">
                  <Shield className="w-5 h-5 text-red-500" />
                  <span className="text-sm font-medium">Güvenlik</span>
                </button>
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
    traits: []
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
                formData.personality === p.id
                  ? "border-[#00A3FF] bg-[#E6F3FF]"
                  : "border-gray-200 hover:border-gray-300"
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
                formData.age_mode === mode.id
                  ? "bg-[#1C1C1C] text-white"
                  : "bg-gray-100 hover:bg-gray-200"
              }`}
              onClick={() => setFormData({ ...formData, age_mode: mode.id })}
            >
              {mode.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
          İptal
        </Button>
        <Button type="submit" className="flex-1 btn-primary" data-testid="create-companion-submit">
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
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
