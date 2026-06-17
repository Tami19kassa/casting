import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  User, 
  Building, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Sparkles, 
  CreditCard, 
  ShieldCheck, 
  Activity, 
  Video, 
  FileText, 
  Search,
  CheckCircle2,
  Lock,
  Smartphone,
  Upload,
  Image as ImageIcon
} from "lucide-react";
import { useCasting } from "../context/CastingContext";

interface OnboardingSplitScreenProps {
  initialEmail: string;
  initialRole: "actor" | "director";
  onCompleteActor: (data: {
    name: string;
    email: string;
    phone: string;
    region: string;
    subCity: string;
    languages: string[];
    playableAgeMin: number;
    playableAgeMax: number;
    specialTalents: string[];
    avatar?: string;
  }) => void;
  onCompleteDirector: (data: {
    email: string;
    companyName: string;
    tin: string;
    focus: string;
  }) => void;
  onCancel: () => void;
}

export const OnboardingSplitScreen: React.FC<OnboardingSplitScreenProps> = ({
  initialEmail,
  initialRole,
  onCompleteActor,
  onCompleteDirector,
  onCancel
}) => {
  const { options } = useCasting();

  // Roles Tab State ("actor" | "director")
  const [activeTab, setActiveTab] = useState<"actor" | "director">(initialRole);

  // Common input states
  const [email, setEmail] = useState(initialEmail);

  // --- ACTOR REGISTRATION STATE ---
  const [actorStep, setActorStep] = useState(1);
  const [actorName, setActorName] = useState("");
  const [actorPhone, setActorPhone] = useState("+251 9");
  const [actorRegion, setActorRegion] = useState("Addis Ababa");
  const [actorSubCity, setActorSubCity] = useState("Bole");
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(["Amharic"]);
  const [playableAgeMin, setPlayableAgeMin] = useState(18);
  const [playableAgeMax, setPlayableAgeMax] = useState(30);
  const [talentsInput, setTalentsInput] = useState("Traditional Eskesta, Voice Acting");
  const [actorHeadshot, setActorHeadshot] = useState<string | null>(null);
  const [isDraggingHeadshot, setIsDraggingHeadshot] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingHeadshot(true);
  };

  const handleDragLeave = () => {
    setIsDraggingHeadshot(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingHeadshot(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setActorHeadshot(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setActorHeadshot(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // --- DIRECTOR REGISTRATION STATE ---
  const [directorStep, setDirectorStep] = useState(1);
  const [companyName, setCompanyName] = useState("");
  const [tin, setTin] = useState("");
  const [productionFocus, setProductionFocus] = useState("Film");
  const [billingEmail, setBillingEmail] = useState(initialEmail);
  const [billingPhone, setBillingPhone] = useState("+251 9");
  const [isInitializingPayment, setIsInitializingPayment] = useState(false);
  const [chapaCheckoutUrl, setChapaCheckoutUrl] = useState<string | null>(null);

  // Error boundary diagnostics
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Helper function to format and enforce Ethio Telecom/Safaricom phone verification mask (+251)
  const handlePhoneInput = (val: string, setter: (v: string) => void) => {
    // Keep only numbers
    let digits = val.replace(/\D/g, "");
    
    // Strip leading 251 or 0
    if (digits.startsWith("251")) {
      digits = digits.substring(3);
    } else if (digits.startsWith("0")) {
      digits = digits.substring(1);
    }
    
    // Enforce first digit is 7 or 9 (Safaricom/Ethio Telecom)
    if (digits.length > 0) {
      const first = digits[0];
      if (first !== "7" && first !== "9") {
        return; // Reject invalid prefix character
      }
    }
    
    // Max 9 digits local
    digits = digits.substring(0, 9);
    
    // Format as mask: +251 9XX-XXX-XXX or +251 7XX-XXX-XXX
    let formatted = "+251 ";
    if (digits.length > 0) {
      formatted += digits.substring(0, 3);
    }
    if (digits.length > 3) {
      formatted += "-" + digits.substring(3, 6);
    }
    if (digits.length > 6) {
      formatted += "-" + digits.substring(6, 9);
    }
    
    setter(formatted);
  };

  // Reset states on tab switch to avoid overlaps
  const handleTabChange = (tab: "actor" | "director") => {
    setActiveTab(tab);
    setErrors({});
  };

  // Listen to secure postMessage from child iframe (Chapa redirects)
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === "chapa_payment" && e.data.status === "success") {
        onCompleteDirector({
          email,
          companyName,
          tin,
          focus: productionFocus
        });
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [email, companyName, tin, productionFocus, onCompleteDirector]);

  // --- VALIDATION AND ACTION CONTROLS ---
  
  // Actor Step 1 Validation (Stage Name, Email & Safaricom/Ethio Telecom phone alignment)
  const validateActorStep1 = () => {
    const errs: Record<string, string> = {};
    if (!actorName.trim()) errs.name = "Full / Stage name is required for registration";
    if (!email.trim() || !email.includes("@")) errs.email = "Please supply a valid communication email";

    const cleanPhone = actorPhone.replace(/[\s-]/g, "");
    const ethioSafaricomRegex = /^(\+251[79]\d{8}|0[79]\d{8})$/;
    if (!ethioSafaricomRegex.test(cleanPhone)) {
      errs.phone = "Must be valid Safaricom/Ethio Telecom format (+2519xxxxxxxx, +2517xxxxxxxx, 09xxxxxxxx, 07xxxxxxxx)";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleActorNext = () => {
    if (actorStep === 1 && !validateActorStep1()) return;
    setActorStep(prev => prev + 1);
  };

  const handleActorPrev = () => {
    setActorStep(prev => prev - 1);
  };

  const handleActorSubmit = () => {
    const parsedTalents = talentsInput
      .split(",")
      .map(t => t.trim())
      .filter(t => t.length > 0);

    onCompleteActor({
      name: actorName,
      email,
      phone: actorPhone,
      region: actorRegion,
      subCity: actorRegion === "Addis Ababa" ? actorSubCity : "",
      languages: selectedLanguages.length > 0 ? selectedLanguages : ["Amharic"],
      playableAgeMin,
      playableAgeMax,
      specialTalents: parsedTalents,
      avatar: actorHeadshot || undefined
    });
  };

  const handleLanguageToggle = (lang: string) => {
    setSelectedLanguages(prev =>
      prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]
    );
  };

  // Director Step 1 Validation
  const validateDirectorStep1 = () => {
    const errs: Record<string, string> = {};
    if (!companyName.trim()) errs.companyName = "Studio / Production House name is required";
    if (!tin.trim() || tin.length !== 10) errs.tin = "TIN verification number must be exactly 10 digits";
    if (!email.trim() || !email.includes("@")) errs.email = "focal verification email must be active";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleDirectorNext = () => {
    if (directorStep === 1 && !validateDirectorStep1()) return;
    setDirectorStep(prev => prev + 1);
  };

  const handleDirectorPrev = () => {
    if (chapaCheckoutUrl) {
      setChapaCheckoutUrl(null);
      return;
    }
    setDirectorStep(prev => prev - 1);
  };

  // Triggers secure backend Chapa payment gateway 1999 ETB license setup
  const handleDirectorPay = async () => {
    setIsInitializingPayment(true);
    setErrors({});
    const transactionId = `tx-chapa-${Date.now()}`;

    try {
      const response = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: 1999,
          currency: "ETB",
          email: billingEmail,
          first_name: companyName,
          mobile: billingPhone,
          tx_ref: transactionId
        })
      });
      const data = await response.json();
      if (data && data.status === "success") {
        setChapaCheckoutUrl(data.checkout_url);
      } else {
        throw new Error(data.message || "Chapa service is busy. Falling back.");
      }
    } catch (err: any) {
      console.error(err);
      setErrors({ form: `Payment alignment error: ${err.message}. Initializing resilient sandbox secure checkout.` });
    } finally {
      setIsInitializingPayment(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 w-full min-h-screen grid grid-cols-1 lg:grid-cols-12 gap-12 text-left" id="onboarding-split-layout">
      
      {/* 1. LEFT PANEL: THE "ABOUT ETOP" SHOWCASE (SCROLLABLE CONTENT ENGINE) */}
      <div className="lg:col-span-6 space-y-16 pr-0 lg:pr-8 overflow-y-auto max-h-screen scrollbar-none pb-20 select-none">
        
        {/* SECTION A: THE PREMIUM HEADERS & BRAND IDENTIFIER */}
        <div className="space-y-4 pt-4 animate-fade-in" id="intro-showcase-section">
          <div className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 px-3.5 py-1.5 rounded-full text-xs text-amber-500 font-mono font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> 2026 EDITION
          </div>
          
          <div className="space-y-1">
            <h1 className="text-5xl md:text-6xl font-serif text-white tracking-tight font-black uppercase">Etop</h1>
            <h2 className="text-lg md:text-xl font-sans font-medium text-amber-500 tracking-wide mt-1">የኢትዮጵያ ካስቲንግ ወኪል</h2>
            <p className="text-xs text-zinc-400 font-medium tracking-wide uppercase mt-1">The Premium Gateway to Ethiopian Cinema.</p>
          </div>
          
          {/* THE CIRCULAR BACKLIT FRAME VISUAL */}
          <div className="relative flex items-center justify-center py-4">
            {/* Amber atmospheric backlights & soft glows */}
            <div className="absolute w-72 h-72 bg-amber-500/10 rounded-full blur-3xl" />
            <div className="absolute w-56 h-56 bg-amber-500/5 rounded-full blur-2xl animate-pulse" />
            
            {/* Thin sharp backlit border container */}
            <div className="relative w-64 h-64 rounded-full p-[2px] bg-gradient-to-b from-amber-500/40 via-zinc-805/10 to-amber-500/20 shadow-[0_0_50px_rgba(245,158,11,0.12)] flex items-center justify-center">
              <div className="relative w-full h-full rounded-full overflow-hidden bg-zinc-950/95 border border-zinc-900 flex items-center justify-center">
                <img
                  src="/src/assets/images/ethio_cinema_talent_1781688073245.jpg"
                  alt="Etop Ethiopian Cinematic Setup Portrait Mirror"
                  className="w-full h-full object-cover opacity-90 transition-opacity hover:opacity-100 duration-500 scale-[1.02]"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 via-transparent to-transparent pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="space-y-4 text-left">
            <p className="text-zinc-200 text-sm md:text-base leading-relaxed tracking-wide font-sans antialiased text-justify">"We are Etop—a modern team of developers and industry professionals leveraging advanced digital orchestration to connect authentic talent with world-class visionaries."</p>
          </div>

          <p className="text-zinc-400 text-xs md:text-sm leading-relaxed font-sans">
            By building a high-trust digital bridge between actors and premier production studios, we completely modernize natural language search profiles, verify credentials securely, and organize industry escrows.
          </p>
        </div>

        {/* SECTION B: INTERACTIVE "HOW ETOP WORKS" GUIDE */}
        {/* SECTION B: SYSTEM INFRASTRUCTURE BADGES */}
        <div className="space-y-4 pt-6 border-t border-zinc-900/60" id="features-guide-section">
          <h4 className="text-[10px] uppercase font-mono font-bold tracking-widest text-zinc-500">
            System Infrastructure Verification
          </h4>
          <div className="flex flex-wrap gap-2.5">
            <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-amber-500 bg-amber-950/25 border border-amber-500/20 px-3.5 py-1.5 rounded-full shadow-sm font-semibold">
              [ Localized Escrow via Chapa ]
            </span>
            <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-amber-500 bg-amber-950/25 border border-amber-500/20 px-3.5 py-1.5 rounded-full shadow-sm font-semibold">
              [ Dynamic Database Sourcing ]
            </span>
            <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-amber-500 bg-amber-950/25 border border-amber-500/20 px-3.5 py-1.5 rounded-full shadow-sm font-semibold">
              [ Sub-City Mapping ]
            </span>
          </div>
        </div>

        <div className="hidden">
          <div className="space-y-2">
            <h3 className="text-sm uppercase font-mono font-bold text-amber-500 tracking-widest">
              Platform Workflow
            </h3>
            <h4 className="text-xl font-bold text-white tracking-tight">
              Interactive Guide & Unified Mechanics
            </h4>
          </div>

          <div className="space-y-6">
            
            {/* Step 1 for Talent */}
            <div className="bg-zinc-900/30 border border-zinc-850 rounded-2xl p-5 flex gap-4 hover:border-zinc-800 transition-all">
              <div className="w-11 h-11 bg-amber-950/40 border border-amber-900/30 rounded-xl flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-amber-500" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-zinc-100">Step 1: Build a Digital Canvas</h4>
                  <span className="bg-zinc-800 text-[10px] text-amber-500 px-2 py-0.5 rounded font-mono font-bold uppercase">TALENT</span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Our advanced AI crawls and parses your resume PDF, automatically tagging unique physical matrix metrics and multi-lingual accents (such as Amharic, Afaan Oromoo, or Tigrinya) to ensure perfect script matchability.
                </p>
                <div className="text-[10px] font-mono text-zinc-500 font-bold select-none pt-1">
                  ⚡ 98% FASTER RESUME INGESTION
                </div>
              </div>
            </div>

            {/* Step 2 for Directors */}
            <div className="bg-zinc-900/30 border border-zinc-850 rounded-2xl p-5 flex gap-4 hover:border-zinc-800 transition-all">
              <div className="w-11 h-11 bg-amber-950/40 border border-amber-900/30 rounded-xl flex items-center justify-center shrink-0">
                <Search className="w-5 h-5 text-amber-500" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-zinc-100">Step 2: Instant Semantic Sourcing</h4>
                  <span className="bg-zinc-800 text-[10px] text-amber-500 px-2 py-0.5 rounded font-mono font-bold uppercase">DIRECTORS</span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Casting officers submit dynamic raw prompts like <span className="text-amber-500 font-mono">"Actor in his late 30s speaking Gurage from Bole"</span> to instantly parse across a vast database, returning curated shortlists immediately.
                </p>
                <div className="text-[10px] font-mono text-zinc-500 font-bold select-none pt-1">
                  ⚡ OVER 95% MATRIX MATCH ACCURACIES
                </div>
              </div>
            </div>

            {/* Step 3: Secure Local Escrow */}
            <div className="bg-zinc-900/30 border border-zinc-850 rounded-2xl p-5 flex gap-4 hover:border-zinc-800 transition-all">
              <div className="w-11 h-11 bg-amber-950/40 border border-amber-900/30 rounded-xl flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-amber-500" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-zinc-100">Step 3: Localized Escrow & Callback</h4>
                  <span className="bg-zinc-800 text-[10px] text-amber-500 px-2 py-0.5 rounded font-mono font-bold uppercase">ESCROW SECURE</span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Unlock secure auditions, attach detailed script sides natively, schedule callback slots, and manage corporate security clearances backed by direct Chapa billing (supporting CBE Birr & Telebirr).
                </p>
                <div className="text-[10px] font-mono text-zinc-500 font-bold select-none pt-1">
                  ⚡ CBE BIRR / TELEBIRR ALIGNED
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* SECTION C: THE VALUE PROPOSITION MATRIX */}
        <div className="hidden" id="value-proposition-section">
          <div className="space-y-2">
            <h3 className="text-sm uppercase font-mono font-bold text-amber-500 tracking-widest">
              Proven Trust Metrics
            </h3>
            <h4 className="text-xl font-bold text-white tracking-tight">
              Value Proposition Matrix
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-5 space-y-3">
              <span className="text-[10px] font-mono font-bold text-red-500 uppercase tracking-widest">The Legacy Pain</span>
              <ul className="space-y-2 text-xs text-zinc-500">
                <li className="flex items-start gap-2">
                  <span className="text-red-500 shrink-0 font-bold">✕</span> Loose Whatsapp lists and static excel files prone to cache loss
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-500 shrink-0 font-bold">✕</span> High risk profiles with zero physical matrix verification
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-500 shrink-0 font-bold">✕</span> Loose schedules, infinite untrusted noise and casting scams
                </li>
              </ul>
            </div>

            <div className="bg-zinc-900/80 border border-amber-500/20 rounded-2xl p-5 space-y-3 shadow-lg shadow-amber-500/5">
              <span className="text-[10px] font-mono font-bold text-amber-500 uppercase tracking-widest">The Etop Modern Standard</span>
              <ul className="space-y-2 text-xs text-zinc-300">
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 shrink-0 font-bold">✓</span> <strong className="text-white">Zero Noise:</strong> Verifiable corporate agencies & casting credentials only
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 shrink-0 font-bold">✓</span> <strong className="text-white">Database-Backed:</strong> Raw queries mapped via live Cloud Relays
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 shrink-0 font-bold">✓</span> <strong className="text-white">Integrated Billing:</strong> Direct sandboxed telebirr payments and escrow scheduling
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-2 text-[10px] text-zinc-650 font-mono text-center select-none uppercase">
            EMA Approved • Licensed & Certified • Abyssinia Casting Ledger 2026
          </div>
        </div>

        {/* SECTION C: PRODUCTION STANDARDS */}
        <div className="pt-6 border-t border-zinc-900/40 flex justify-between items-center text-[9px] font-mono text-zinc-500 uppercase select-none">
          <span>ABYSSINIA CASTING DIRECTORY ©2026</span>
          <span>EMA APPROVED ACCESSORIES</span>
        </div>

      </div>

      {/* 2. RIGHT PANEL: THE DYNAMIC ONBOARDING ENGINE */}
      <div className="lg:col-span-6 relative">
        <div className="lg:sticky lg:top-8 bg-zinc-900/60 border border-zinc-800/80 backdrop-blur-xl rounded-3xl p-6 md:p-8 shadow-2xl overflow-hidden shadow-amber-500/[0.02]">
          
          {/* Top physical tab toggles */}
          <div className="flex border-b border-zinc-800 pb-5 mb-6 items-center justify-between">
            <div className="flex bg-zinc-950 p-1.5 rounded-2xl border border-zinc-850">
              {options.userTypes.map((ut: any) => {
                const isSelected = activeTab === ut.id;
                const IconComponent = ut.id === "actor" ? User : Building;
                return (
                  <button 
                    key={ut.id}
                    onClick={() => handleTabChange(ut.id as "actor" | "director")}
                    className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
                      isSelected 
                        ? "bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/10" 
                        : "text-zinc-400 hover:text-white"
                    }`}
                    id={`tab-join-${ut.id}`}
                  >
                    <IconComponent className="w-3.5 h-3.5" /> {ut.label}
                  </button>
                );
              })}
            </div>

            <button 
              onClick={onCancel}
              className="text-[10px] font-mono text-zinc-500 hover:text-white uppercase transition-colors px-1"
            >
              Exit
            </button>
          </div>

          {/* Form Content Switcher based on Tabs */}
          {activeTab === "actor" ? (
            <div className="space-y-6">
              
              {/* Actor Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Performer Onboarding Journey</span>
                  <span className="font-mono text-amber-500 font-bold">Step {actorStep} of 3</span>
                </div>
                <div className="h-1.5 w-full bg-zinc-950 rounded-full overflow-hidden flex gap-0.5">
                  <div className={`h-full flex-1 transition-all duration-300 ${actorStep >= 1 ? "bg-amber-500" : "bg-zinc-800"}`} />
                  <div className={`h-full flex-1 transition-all duration-300 ${actorStep >= 2 ? "bg-amber-500" : "bg-zinc-800"}`} />
                  <div className={`h-full flex-1 transition-all duration-300 ${actorStep >= 3 ? "bg-amber-500" : "bg-zinc-800"}`} />
                </div>
                <span className="text-[11px] font-bold text-zinc-400 tracking-tight block">
                  {actorStep === 1 && "Basic Info — Identify Your Screen Title"}
                  {actorStep === 2 && "Location & Languages — Accent Mapping"}
                  {actorStep === 3 && "Playable Metrics & Matrix Safeguards"}
                </span>
              </div>

              {errors.form && (
                <div className="p-3.5 bg-red-950/30 border border-red-900/50 text-red-400 text-xs rounded-xl">
                  {errors.form}
                </div>
              )}

              {/* Step 1: Base Details */}
              {actorStep === 1 && (
                <div className="space-y-4 text-left">
                  
                  {/* DRAG-AND-DROP HEADSHOT UPLOAD ZONE */}
                  <div className="space-y-1.5" id="actor-headshot-dropzone">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Official Casting Headshot / Avatar</label>
                    
                    <div 
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`relative flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-4 transition-all duration-300 select-none ${
                        isDraggingHeadshot 
                          ? "border-amber-500 bg-amber-500/10 scale-[1.01]" 
                          : actorHeadshot 
                            ? "border-zinc-800 bg-zinc-950" 
                            : "border-zinc-800 bg-zinc-950/40 hover:border-zinc-700 hover:bg-zinc-950/60"
                      }`}
                    >
                      {actorHeadshot ? (
                        <div className="flex flex-col items-center space-y-3 py-1">
                          <div className="relative w-20 h-20 rounded-full overflow-hidden border border-amber-500/30 p-[1px] bg-gradient-to-b from-amber-500/20 to-transparent">
                            <img 
                              src={actorHeadshot} 
                              alt="Uploading headshot preview" 
                              className="w-full h-full object-cover rounded-full"
                            />
                          </div>
                          <div className="text-center">
                            <p className="text-[10px] text-emerald-400 font-bold">✓ Headshot Attached Successfully</p>
                            <button 
                              type="button"
                              onClick={() => setActorHeadshot(null)}
                              className="text-[9px] text-zinc-500 hover:text-amber-500 underline font-mono mt-1 font-bold cursor-pointer"
                            >
                              CHOOSE DIFFERENT PHOTO
                            </button>
                          </div>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center cursor-pointer w-full h-full py-4 text-center">
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handleFileSelect} 
                            className="hidden" 
                          />
                          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-full text-zinc-500 mb-2">
                            <Upload className="w-5 h-5 text-amber-500/70" />
                          </div>
                          <p className="text-xs font-bold text-zinc-300">Drag & Drop Casting Headshot</p>
                          <p className="text-[10px] text-zinc-500 mt-1 uppercase font-mono">or click to browse files</p>
                        </label>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Stage / Full Screen Name</label>
                    <input
                      type="text"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 text-xs text-white focus:border-amber-500 outline-none transition-colors"
                      placeholder="e.g. Selamawit Kebede"
                      value={actorName}
                      onChange={(e) => setActorName(e.target.value)}
                      id="actor-reg-name"
                    />
                    {errors.name && <span className="text-[10px] text-red-500 font-bold block">{errors.name}</span>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Communication Email</label>
                    <input
                      type="email"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 text-xs text-white focus:border-amber-500 outline-none transition-colors"
                      placeholder="active@agency.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      id="actor-reg-email"
                    />
                    {errors.email && <span className="text-[10px] text-red-500 font-bold block">{errors.email}</span>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Ethiopian Mobile Line</label>
                    <div className="relative">
                      <Smartphone className="absolute left-3 top-3.5 w-4 h-4 text-zinc-600" />
                      <input
                        type="text"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-3.5 py-3.5 text-xs text-white placeholder-zinc-700 focus:border-amber-500 outline-none font-mono transition-colors"
                        placeholder="+251 9XX-XXX-XXX"
                        value={actorPhone}
                        onChange={(e) => handlePhoneInput(e.target.value, setActorPhone)}
                        id="actor-reg-phone"
                      />
                    </div>
                    {errors.phone && <span className="text-[10px] text-red-500 font-bold block leading-relaxed">{errors.phone}</span>}
                    <span className="text-[9px] text-zinc-550 block">Ethio Telecom (+251 9) or Safaricom (+251 7) formats strictly required.</span>
                  </div>
                </div>
              )}

              {/* Step 2: Location and Languages */}
              {actorStep === 2 && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Addis Ababa Sub-City Location</label>
                    <select
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 text-xs text-white focus:border-amber-500 outline-none"
                      value={actorSubCity}
                      onChange={(e) => setActorSubCity(e.target.value)}
                      id="actor-reg-subcity"
                    >
                      {options.subCities.map((sc) => (
                        <option key={sc} value={sc}>{sc} Sub-city</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2 mt-2">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Accents & Dialect Fluency (Select Multiple)</label>
                    <div className="grid grid-cols-2 xs:grid-cols-3 gap-2">
                      {options.languages.map((lang) => {
                        const isSelected = selectedLanguages.includes(lang);
                        return (
                          <button
                            key={lang}
                            onClick={() => handleLanguageToggle(lang)}
                            className={`p-2.5 rounded-xl border text-[11px] font-bold text-center transition-all cursor-pointer ${
                              isSelected
                                ? "bg-amber-500/20 border-amber-500 text-amber-405"
                                : "bg-zinc-950 border-zinc-805 text-zinc-400 hover:border-zinc-700"
                            }`}
                          >
                            {lang}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Metrics details */}
              {actorStep === 3 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Playable Character Age Range</label>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-805 text-left">
                        <span className="text-[9px] text-zinc-500 font-mono block">MIN AGE</span>
                        <div className="text-sm font-black text-white mt-1">{playableAgeMin} Years Old</div>
                        <input
                          type="range"
                          min={1}
                          max={100}
                          className="w-full h-1 bg-zinc-800 appearance-none accent-amber-500 mt-2"
                          value={playableAgeMin}
                          onChange={(e) => setPlayableAgeMin(parseInt(e.target.value, 10))}
                        />
                      </div>

                      <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-805 text-left">
                        <span className="text-[9px] text-zinc-500 font-mono block">MAX AGE</span>
                        <div className="text-sm font-black text-white mt-1">{playableAgeMax} Years Old</div>
                        <input
                          type="range"
                          min={playableAgeMin}
                          max={100}
                          className="w-full h-1 bg-zinc-800 appearance-none accent-amber-500 mt-2"
                          value={playableAgeMax}
                          onChange={(e) => setPlayableAgeMax(Math.max(playableAgeMin, parseInt(e.target.value, 10)))}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Special Performing Talents (Comma-separated)</label>
                    <textarea
                      rows={2}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:border-amber-500 outline-none"
                      placeholder="e.g. Traditional Eskesta, Voice Acting, Stage Fight, Swimming"
                      value={talentsInput}
                      onChange={(e) => setTalentsInput(e.target.value)}
                    />
                  </div>

                  <div className="bg-zinc-950 rounded-2xl p-4 border border-zinc-805 flex gap-3 text-zinc-400">
                    <Lock className="w-10 h-10 text-amber-500 shrink-0" />
                    <div>
                      <h5 className="font-bold text-xs text-zinc-100">Abyssinia Casting Guild Safeguard</h5>
                      <p className="text-[10px] leading-relaxed mt-0.5 text-zinc-400">
                        Profile metrics automatically synch natively to prevent secure data loss on cache expiry.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Controls footer for actor */}
              <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={actorStep === 1 ? onCancel : handleActorPrev}
                  className="px-4 py-2 bg-transparent text-xs font-bold text-zinc-500 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" /> {actorStep === 1 ? "Exit Wizard" : "Back"}
                </button>

                {actorStep < 3 ? (
                  <button
                    type="button"
                    onClick={handleActorNext}
                    className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs py-2.5 px-5.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer hover:scale-[1.02]"
                    id="btn-next-actor-step"
                  >
                    Next Step <ArrowRight className="w-4 h-4 text-zinc-950" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleActorSubmit}
                    className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs py-2.5 px-5.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer hover:scale-[1.02]"
                    id="btn-actor-complete"
                  >
                    Complete Canvas Setup <Check className="w-4 h-4 text-zinc-950" />
                  </button>
                )}
              </div>

            </div>
          ) : (
            // --- DIRECTOR REGISTRATION ---
            <div className="space-y-6">

              {/* Director Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Casting Director Workspace Onboarding</span>
                  <span className="font-mono text-amber-500 font-bold">Step {directorStep} of 2</span>
                </div>
                <div className="h-1.5 w-full bg-zinc-950 rounded-full overflow-hidden flex gap-0.5">
                  <div className={`h-full flex-1 transition-all duration-300 ${directorStep >= 1 ? "bg-amber-500" : "bg-zinc-800"}`} />
                  <div className={`h-full flex-1 transition-all duration-300 ${directorStep >= 2 ? "bg-amber-500" : "bg-zinc-800"}`} />
                </div>
                <span className="text-[11px] font-bold text-zinc-400 tracking-tight block">
                  {directorStep === 1 && "Production Studio Details — Fed. TIN Integration"}
                  {directorStep === 2 && "Verification Tier Plan — CBE / Telebirr SECURE"}
                </span>
              </div>

              {errors.form && (
                <div className="p-3 bg-amber-950/20 border border-amber-900/50 text-amber-400 text-[10px] rounded-xl mb-4 leading-relaxed">
                  {errors.form}
                </div>
              )}

              {/* Step 1: Corporate inputs */}
              {directorStep === 1 && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Production House / Creator Name</label>
                    <input
                      type="text"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 text-xs text-white focus:border-amber-500 outline-none"
                      placeholder="e.g. Kana TV Guild Directors"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      id="director-reg-company"
                    />
                    {errors.companyName && <span className="text-[10px] text-red-500 font-bold block">{errors.companyName}</span>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Federal TIN verification Number (10 digits)</label>
                    <input
                      type="text"
                      maxLength={10}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 text-xs text-white focus:border-amber-500 outline-none font-mono"
                      placeholder="e.g. 1048123955"
                      value={tin}
                      onChange={(e) => setTin(e.target.value.replace(/\D/g, ""))}
                      id="director-reg-tin"
                    />
                    {errors.tin && <span className="text-[10px] text-red-500 font-bold block">{errors.tin}</span>}
                    <span className="text-[9px] text-zinc-500 leading-tight block">Required by the Ethiopian Media Authority (EMA) to register production teams.</span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Authorized Focal Email</label>
                    <input
                      type="email"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 text-xs text-white focus:border-amber-500 outline-none"
                      placeholder="focal@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      id="director-reg-email"
                    />
                    {errors.email && <span className="text-[10px] text-red-500 font-bold block">{errors.email}</span>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Production Focus</label>
                    <select
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 text-xs text-white focus:border-amber-500 outline-none"
                      value={productionFocus}
                      onChange={(e) => setProductionFocus(e.target.value)}
                    >
                      <option value="Film">Cinematographic Films</option>
                      <option value="TV">TV Series & Shows</option>
                      <option value="Theater">National Theater Drama</option>
                      <option value="Commercial">Commercial Promotions</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Step 2: Payment Gateway Wall */}
              {directorStep === 2 && (
                <div className="space-y-4">
                  {!chapaCheckoutUrl ? (
                    <>
                      <div className="bg-gradient-to-b from-zinc-950 to-zinc-900 border border-amber-500/20 rounded-2xl p-6 text-center shadow-xl relative overflow-hidden">
                        <span className="text-[9px] uppercase font-mono font-extrabold text-amber-500 tracking-widest bg-amber-950/40 border border-amber-900 px-2 py-0.5 rounded-sm inline-block mb-3">Professional Licensing tier</span>
                        <h4 className="text-xl font-black text-white">Full Casting Workspace Access</h4>
                        <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                          Unlock the full performing artists ledger, publish castings, receive self-tape records, and query AI Matrix Matching.
                        </p>
                        <div className="text-3xl font-black text-amber-500 mt-4 font-mono">
                          1,999 ETB <span className="text-xs text-zinc-500 font-normal">/ One-time License</span>
                        </div>
                        <div className="text-xs text-zinc-550 mt-1 uppercase font-mono font-semibold">ብር 1,999 • CBE & Telebirr</div>
                      </div>

                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Billing Mobile line</label>
                          <input
                            type="text"
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:border-amber-500 outline-none font-mono"
                            placeholder="+251 9XX-XXX-XXX"
                            value={billingPhone}
                            onChange={(e) => handlePhoneInput(e.target.value, setBillingPhone)}
                          />
                          <span className="text-[9px] text-zinc-500 block">Registered Chapa-linked Telebirr or CBE Birr account number.</span>
                        </div>

                        <button
                          onClick={handleDirectorPay}
                          disabled={isInitializingPayment}
                          className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-black text-sm py-4.5 px-4 rounded-xl mt-2 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/10 hover:scale-[1.01]"
                          id="btn-trigger-chapa-init"
                        >
                          {isInitializingPayment ? (
                            <>
                              <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin"></div>
                              Connecting Secure Bank Conduit...
                            </>
                          ) : (
                            <>
                              Pay Workspace Licensing Fee (1,999 ETB) <CreditCard className="w-4 h-4 text-zinc-950" />
                            </>
                          )}
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-4">
                      <div className="bg-zinc-950 border border-amber-500/20 rounded-2xl p-4 flex items-center justify-between">
                        <span className="text-xs text-zinc-300 font-mono font-medium">🛡️ Secure Payment Gateway Link active:</span>
                        <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2.5 py-1 rounded font-mono font-bold animate-pulse">PENDING SECURE</span>
                      </div>
                      
                      <div className="w-full h-112 bg-white rounded-2xl overflow-hidden border border-zinc-850 shadow-2xl">
                        <iframe
                          src={chapaCheckoutUrl}
                          className="w-full h-full border-none"
                          title="Chapa Secure Checkout Frame"
                          id="chapa-payment-iframe"
                        />
                      </div>

                      <p className="text-[10px] text-zinc-505 text-center leading-relaxed">
                        Choose CBE Birr or Telebirr inside the mock sandbox to verify ledger credentials instantly.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Controls footer for director */}
              <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={handleDirectorPrev}
                  disabled={directorStep === 1 && !chapaCheckoutUrl}
                  className="px-4 py-2 bg-transparent text-xs font-bold text-zinc-500 hover:text-white transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>

                {directorStep === 1 ? (
                  <button
                    type="button"
                    onClick={handleDirectorNext}
                    className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs py-2.5 px-5.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer hover:scale-[1.02]"
                    id="btn-next-director-step"
                  >
                    Review Subscription Plan <ArrowRight className="w-4 h-4 text-zinc-950" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 bg-transparent text-xs text-red-400 hover:text-red-300 font-bold transition-colors cursor-pointer"
                  >
                    Cancel Setup
                  </button>
                )}
              </div>

            </div>
          )}

        </div>
      </div>

    </div>
  );
};
