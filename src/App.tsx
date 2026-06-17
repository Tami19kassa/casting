/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { CastingProvider, useCasting } from "./context/CastingContext";
import { ActorPortal } from "./components/ActorPortal";
import { DirectorPortal } from "./components/DirectorPortal";
import { ActorRegistrationWizard, DirectorRegistrationWizard } from "./components/RegistrationWizard";
import { OnboardingSplitScreen } from "./components/OnboardingSplitScreen";
import { 
  User, 
  Sparkles, 
  Building, 
  Video, 
  Clapperboard, 
  ShieldCheck, 
  Film, 
  Tv, 
  Activity, 
  ArrowRight, 
  LogOut,
  Sliders,
  Mail,
  Lock,
  Key,
  Send
} from "lucide-react";

function MainAppShell() {
  const { role, setRole, dbStatus, actors, setCurrentActorId, createActor, options } = useCasting();
  const [activeLayout, setActiveLayout] = useState<"landing" | "actor" | "director">("landing");
  const [isResetting, setIsResetting] = useState(false);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("payment") === "success") {
      setRole("director");
      setActiveLayout("director");
      // Clean query params so refresh doesn't trigger it again
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [setRole]);
  
  // Localized placeholders representing Ethiopian seed talents
  const [directorEmail, setDirectorEmail] = useState("jordan.kael@elysiumcreative.com");
  const [actorEmail, setActorEmail] = useState("selamawit.kebede@ethioagency.com");

  // Onboarding handles for the multi-step registration wizardry
  const [actorOnboardingEmail, setActorOnboardingEmail] = useState<string | null>(null);
  const [directorOnboardingEmail, setDirectorOnboardingEmail] = useState<string | null>(null);

  const loginAsDirector = () => {
    // If the email is the standard seeded Jordan Kael, bypass security and enter directly
    if (directorEmail.toLowerCase() === "jordan.kael@elysiumcreative.com") {
      setRole("director");
      setActiveLayout("director");
    } else {
      // Trigger multi-step verified onboarding for new director with Chapa paywall of 1999 ETB
      setDirectorOnboardingEmail(directorEmail);
    }
  };

  const loginAsActor = () => {
    const existing = actors.find(a => a.email.toLowerCase() === actorEmail.toLowerCase());
    if (existing) {
      setCurrentActorId(existing.id);
      setRole("actor");
      setActiveLayout("actor");
    } else {
      // Trigger multi-step performer registration
      setActorOnboardingEmail(actorEmail);
    }
  };

  const handleActorOnboardingComplete = (data: any) => {
    createActor({
      name: data.name,
      email: data.email,
      phone: data.phone,
      region: data.region,
      subCity: data.subCity,
      languages: data.languages,
      playableAgeMin: data.playableAgeMin,
      playableAgeMax: data.playableAgeMax,
      specialTalents: data.specialTalents
    });
    setActorOnboardingEmail(null);
    setRole("actor");
    setActiveLayout("actor");
  };

  const handleDirectorOnboardingComplete = (data: any) => {
    setDirectorOnboardingEmail(null);
    setRole("director");
    setActiveLayout("director");
  };

  const overrideReset = async () => {
    if (!confirm("Are you sure you want to clear all data? This cannot be undone.")) return;
    setIsResetting(true);
    try {
      await fetch("/api/db/reset", { method: "POST" });
      window.location.reload();
    } catch (e) {
      console.error(e);
      setIsResetting(false);
    }
  };

  // Rendering Onboarding Overlays
  if (actorOnboardingEmail || directorOnboardingEmail) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-start py-8 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(245,158,11,0.08),rgba(255,255,255,0))] overflow-y-auto">
        <OnboardingSplitScreen
          initialEmail={actorOnboardingEmail || directorOnboardingEmail || ""}
          initialRole={actorOnboardingEmail ? "actor" : "director"}
          onCompleteActor={handleActorOnboardingComplete}
          onCompleteDirector={handleDirectorOnboardingComplete}
          onCancel={() => {
            setActorOnboardingEmail(null);
            setDirectorOnboardingEmail(null);
          }}
        />
      </div>
    );
  }

  if (activeLayout === "landing") {
    // Determine which form the user is actively using based on local interaction
    const [focusedPortal, setFocusedPortal] = useState<"actor" | "director">("actor");

    const triggerSubmit = () => {
      if (focusedPortal === "actor") {
        loginAsActor();
      } else {
        loginAsDirector();
      }
    };

    return (
      <div className="min-h-screen relative overflow-hidden bg-[#0a0705] text-[#dcd6cd] flex flex-col font-sans select-none antialiased">
        
        {/* SECTION 1: DEEP ATMOSPHERIC BACKLIGHTS & AMBIENT SCULPTURES */}
        {/* Warm amber & bronze backlights */}
        <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-amber-900/10 blur-[130px] pointer-events-none" />
        <div className="absolute top-[35%] left-[-20%] w-[50%] h-[50%] rounded-full bg-amber-500/5 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[10%] w-[45%] h-[45%] rounded-full bg-[#cca673]/5 blur-[150px] pointer-events-none" />
        
        {/* Soft layout rings and star glows */}
        <div className="absolute top-[15%] right-[25%] w-60 h-60 border border-white/[0.015] rounded-full pointer-events-none" />
        <div className="absolute bottom-[25%] left-[20%] w-[450px] h-[450px] border border-[#cca673]/[0.015] rounded-full pointer-events-none" />

        {/* Ambient Greek renaissance sculptures positioned exactly like the screenshot layout */}
        {/* Upper Left background statue */}
        <img 
          src="https://images.unsplash.com/photo-1614713570265-223de12970a0?q=80&w=600&auto=format&fit=crop" 
          alt="Classical Silhouette Handwork Decorative Backdrop"
          className="absolute left-[-5%] top-[5%] w-[45%] max-w-[420px] object-contain opacity-[0.22] mix-blend-lighten pointer-events-none filter contrast-125 brightness-75 select-none"
          referrerPolicy="no-referrer"
        />

        {/* Bottom Left background statues (The cuddling classic statues) */}
        <img 
          src="https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?q=80&w=600&auto=format&fit=crop" 
          alt="Classical Art Antiquity Backdrop Group"
          className="absolute left-[1%] bottom-[-5%] w-[33%] max-w-[340px] object-contain opacity-[0.25] mix-blend-lighten pointer-events-none filter hue-rotate-15 contrast-[1.1] selection:bg-transparent"
          referrerPolicy="no-referrer"
        />

        {/* Giant background text on the right side */}
        <div className="absolute right-[-4%] bottom-[8%] text-[10rem] md:text-[13rem] font-serif font-black text-white/[0.015] uppercase tracking-widest select-none pointer-events-none origin-bottom rotate-90 leading-none">
          Antique
        </div>

        {/* SECTION 2: TOP HEADER NAV (MOCKUP HEADER BAR AS IN IMAGES) */}
        <header className="relative w-full max-w-7xl mx-auto px-8 py-6 z-10 flex flex-col sm:flex-row justify-between items-center gap-4 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.5),rgba(0,0,0,0))]">
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
            <h2 className="font-serif font-semibold text-2xl tracking-wide text-[#e8dfd3] select-none uppercase">
              Etop Parian
            </h2>
            <span className="text-[9px] text-[#cca673]/60 tracking-widest font-mono uppercase block mt-1.5">
              Ethiopia's Premier AI-Augmented Casting Network • Parian Standard.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 md:gap-8 text-[11px] font-mono tracking-widest text-[#cca673]/75 uppercase">
            <button onClick={() => setFocusedPortal("actor")} className={`hover:text-white transition-all cursor-pointer ${focusedPortal === "actor" ? "text-amber-400 font-extrabold" : ""}`}>
              IDERE
            </button>
            <span className="opacity-30 select-none">•</span>
            <span className="hover:text-white transition-all select-none">ABOUT US</span>
            <span className="opacity-30 select-none">•</span>
            <span className="hover:text-white transition-all select-none">ITEMS FOR SALE</span>
            <span className="opacity-30 select-none">•</span>
            <button onClick={() => { setRole("actor"); setActiveLayout("actor"); }} className="hover:text-white transition-all cursor-pointer">
              ACTOR PORTAL
            </button>
            <span className="opacity-30 select-none">•</span>
            <button onClick={() => { setRole("director"); setActiveLayout("director"); }} className="hover:text-white transition-all cursor-pointer">
              DIRECTER PORTAL
            </button>

            <div className="flex gap-2 ml-4">
              <button 
                onClick={() => { setRole("actor"); setActiveLayout("actor"); }}
                className="px-4 py-1.5 rounded-full border border-[#cca673]/40 text-[#cca673] hover:text-white hover:bg-[#cca673]/10 text-[10px] uppercase font-bold transition-all cursor-pointer"
              >
                LOGIN
              </button>
              <button 
                onClick={() => setFocusedPortal(focusedPortal === "actor" ? "director" : "actor")}
                className="px-4 py-1.5 rounded-full border border-transparent bg-[#cca673] hover:bg-[#ebd5b6] text-[#1a130b] text-[10px] uppercase font-black transition-all cursor-pointer"
              >
                REGISTER
              </button>
            </div>
          </div>
        </header>

        {/* MAIN BODY CONTENTS CONTAINER */}
        <div className="flex-1 w-full max-w-4xl mx-auto px-6 py-6 z-10 space-y-8 flex flex-col justify-center">

          {/* SECTION 3: THE UPPER HERO GLASS BOX (Etop Parian intro with classical circle bust) */}
          <div className="relative overflow-hidden rounded-[32px] p-8 md:p-12 border border-[#3e3428]/60 bg-gradient-to-br from-[#120f0c]/90 to-[#090706]/95 shadow-[0_20px_60px_rgba(0,0,0,0.8),0_0_40px_rgba(197,160,89,0.02)]">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              
              {/* Left text parameters */}
              <div className="md:col-span-7 space-y-6 text-left relative pl-4">
                {/* Tiny layout dot matrix mimics */}
                <div className="absolute left-[-16px] top-1/2 -translate-y-1/2 flex flex-col gap-2 opacity-50">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500/80" />
                  <span className="w-1 h-1 rounded-full bg-zinc-700" />
                  <span className="w-1 h-1 rounded-full bg-zinc-700" />
                  <span className="w-1 h-1 rounded-full bg-zinc-700" />
                  <span className="w-1 h-1 rounded-full bg-zinc-700" />
                </div>

                <div className="space-y-1">
                  <h1 className="text-4xl md:text-5xl font-serif text-white tracking-tight font-black uppercase">
                    Etop Parian
                  </h1>
                  <p className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase mt-0.5">
                    An intelligence matrix speciales in Abyssinia casting series
                  </p>
                </div>

                <p className="text-xs text-[#b5a999] leading-relaxed font-sans max-w-md antialiased">
                  Offering our premium casting instances and vetted high-fidelity actor profiles for production selections. Authentic backgrounds, verified regional dialect proficiencies, and elite cinematic orchestration.
                </p>

                <div className="pt-2">
                  <button 
                    onClick={() => {
                      const selection = document.getElementById("inputs-grid");
                      selection?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="group px-6 py-3 rounded-full text-[10px] uppercase tracking-widest font-mono font-bold bg-[#1d1610] hover:bg-[#2e2319] text-[#cca673] border border-[#cca673]/30 hover:border-[#cca673]/70 hover:shadow-[0_0_20px_rgba(197,160,89,0.15)] transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <span>GO TO LIVE MATRIX</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform" />
                  </button>
                </div>
              </div>

              {/* Right classical circle backlit frame portrait */}
              <div className="md:col-span-5 flex items-center justify-center relative">
                {/* Gold backlights & halos */}
                <div className="absolute w-56 h-56 bg-[#cca673]/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute w-44 h-44 bg-[#cca673]/5 rounded-full blur-2xl animate-pulse pointer-events-none" />

                {/* Outer gradient circular backlit frame */}
                <div className="relative w-48 h-48 rounded-full p-[2px] bg-gradient-to-b from-[#cca673]/60 via-zinc-805/10 to-[#cca673]/30 shadow-[0_0_40px_rgba(197,160,89,0.12)] flex items-center justify-center">
                  <div className="relative w-full h-full rounded-full overflow-hidden bg-zinc-950/95 border border-zinc-900 flex items-center justify-center">
                    <img 
                      src="https://images.unsplash.com/photo-1608155686393-8fdd966d784d?q=80&w=400&h=400&fit=crop" 
                      alt="Apollo Marble Sculptural Bust Mirror Object"
                      className="w-full h-full object-cover opacity-85 hover:opacity-100 duration-500 scale-102 transition-opacity"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#120f0c]/60 via-transparent to-transparent pointer-events-none" />
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* FONTS REFERENCE WATERMARK LINE */}
          <div className="flex justify-center items-center gap-12 text-[10px] font-mono tracking-widest text-[#cca673]/35 uppercase select-none">
            <span>FONTS: EUCLID PLEX</span>
            <span className="text-zinc-800">•</span>
            <span>SOFIA PRO DISP</span>
            <span className="text-zinc-800">•</span>
            <span>AMHARIC SYLLABLE</span>
          </div>

          {/* SECTION 4: THE LOWER TWIN LOGIN / REGISTER CARDS WITH PORTAL METRICS */}
          <div 
            id="inputs-grid" 
            className="relative overflow-hidden rounded-[32px] p-6 md:p-10 border border-[#3e3428]/50 bg-gradient-to-b from-[#110e0a]/95 to-[#060504]/98 shadow-[0_30px_70px_rgba(0,0,0,0.9)]"
          >
            {/* Nav links styled above cards inside container */}
            <div className="flex justify-between items-center border-b border-[#3e3428]/30 pb-4 mb-8 select-none">
              <span className="text-[10px] font-mono font-bold tracking-widest text-[#cca673]">ANTIQUE PARIAN PORTAL</span>
              <div className="hidden sm:flex items-center gap-4 text-[9px] font-mono text-zinc-500 tracking-wider">
                <span>HOME</span>
                <span>•</span>
                <span>ABOUT US</span>
                <span>•</span>
                <span>ITEMS FOR SALE</span>
                <span>•</span>
                <span>ABOUT PORTION EARS</span>
                <span>•</span>
                <span>BUYING FROM US</span>
              </div>
            </div>

            {/* Side-by-Side Dual Portals Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Actor Login Panel (Left) */}
              <div 
                onClick={() => setFocusedPortal("actor")}
                className={`relative flex flex-col justify-between border rounded-[24px] p-6 transition-all duration-300 group cursor-pointer ${
                  focusedPortal === "actor" 
                    ? "border-[#cca673] bg-[#14110d]/90 shadow-[0_0_30px_rgba(197,160,89,0.06)] scale-[1.01]" 
                    : "border-zinc-800/60 bg-zinc-950/40 hover:border-zinc-700/80"
                }`}
              >
                {/* Active Indicator Spotlight Glow */}
                {focusedPortal === "actor" && <div className="absolute -inset-px rounded-[24px] bg-gradient-to-br from-[#cca673]/15 to-transparent pointer-events-none" />}

                <div className="space-y-4 text-left relative z-10">
                  <div className="flex justify-between items-center text-[10px] font-mono select-none">
                    <span className="font-bold text-[#cca673] tracking-wider uppercase">[ ACTOR LOGIN ]</span>
                    <span className="text-zinc-500 font-medium">etop.et • net</span>
                  </div>

                  <h3 className="text-3xl font-serif text-white font-black tracking-tight uppercase">
                    Login
                  </h3>

                  <div className="space-y-3 pt-2">
                    {/* Pre-filled Email Token */}
                    <div className="relative flex items-center">
                      <Mail className="absolute left-4 w-4 h-4 text-[#cca673]/60" />
                      <input 
                        type="email" 
                        value={actorEmail}
                        onChange={(e) => setActorEmail(e.target.value)}
                        placeholder="selamawit.kebede@ethioagency.com"
                        className="w-full bg-[#080706] border border-zinc-800 rounded-full py-3.5 pl-12 pr-6 text-xs text-white placeholder-zinc-650 outline-none focus:border-[#cca673] focus:ring-1 focus:ring-[#cca673]/20 transition-all font-mono"
                      />
                    </div>

                    {/* Masked Password */}
                    <div className="relative flex items-center">
                      <Lock className="absolute left-4 w-4 h-4 text-[#cca673]/60" />
                      <input 
                        type="password" 
                        defaultValue="•••••••••••••••••"
                        disabled
                        className="w-full bg-[#080706] border border-zinc-800 rounded-full py-3.5 pl-12 pr-6 text-xs text-zinc-550 cursor-not-allowed outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-6 text-left relative z-10 flex justify-between items-center">
                  <button 
                    type="button"
                    onClick={() => alert("Please proceed by submitting with your verified email token. Inputting a new email automatically triggers our step-by-step registration matrix.")}
                    className="text-[10px] text-zinc-500 hover:text-[#cca673] font-mono underline font-bold transition-colors cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                  {focusedPortal === "actor" && (
                    <span className="text-[9px] uppercase font-mono font-black text-amber-500 bg-amber-950/40 border border-amber-900/30 px-2 py-0.5 rounded animate-pulse">
                      Selected
                    </span>
                  )}
                </div>
              </div>

              {/* Director Register Panel (Right) */}
              <div 
                onClick={() => setFocusedPortal("director")}
                className={`relative flex flex-col justify-between border rounded-[24px] p-6 transition-all duration-300 group cursor-pointer ${
                  focusedPortal === "director" 
                    ? "border-[#cca673] bg-[#14110d]/90 shadow-[0_0_30px_rgba(197,160,89,0.06)] scale-[1.01]" 
                    : "border-zinc-800/60 bg-zinc-950/40 hover:border-zinc-700/80"
                }`}
              >
                {/* Active Indicator Spotlight Glow */}
                {focusedPortal === "director" && <div className="absolute -inset-px rounded-[24px] bg-gradient-to-br from-[#cca673]/15 to-transparent pointer-events-none" />}

                <div className="space-y-4 text-left relative z-10">
                  <div className="flex justify-between items-center text-[10px] font-mono select-none">
                    <span className="font-bold text-[#cca673] tracking-wider uppercase">[ DIRECTOR REGISTER ]</span>
                    <span className="text-zinc-500 font-medium">etop.et • net</span>
                  </div>

                  <h3 className="text-3xl font-serif text-white font-black tracking-tight uppercase">
                    Register
                  </h3>

                  <div className="space-y-3 pt-2">
                    {/* Pre-filled Email Token */}
                    <div className="relative flex items-center">
                      <Mail className="absolute left-4 w-4 h-4 text-[#cca673]/60" />
                      <input 
                        type="email" 
                        value={directorEmail}
                        onChange={(e) => setDirectorEmail(e.target.value)}
                        placeholder="jordan.kael@elysiumcreative.com"
                        className="w-full bg-[#080706] border border-zinc-800 rounded-full py-3.5 pl-12 pr-6 text-xs text-white placeholder-zinc-650 outline-none focus:border-[#cca673] focus:ring-1 focus:ring-[#cca673]/20 transition-all font-mono"
                      />
                    </div>

                    {/* Masked Password */}
                    <div className="relative flex items-center">
                      <Lock className="absolute left-4 w-4 h-4 text-[#cca673]/60" />
                      <input 
                        type="password" 
                        defaultValue="•••••••••••••••••"
                        disabled
                        className="w-full bg-[#080706] border border-zinc-800 rounded-full py-3.5 pl-12 pr-6 text-xs text-zinc-550 cursor-not-allowed outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-6 text-left relative z-10 flex justify-between items-center">
                  <span className="text-[10px] text-zinc-500 font-mono font-bold select-none">
                    Verified Chapa Billing Secured
                  </span>
                  {focusedPortal === "director" && (
                    <span className="text-[9px] uppercase font-mono font-black text-amber-500 bg-amber-950/40 border border-amber-900/30 px-2 py-0.5 rounded animate-pulse">
                      Selected
                    </span>
                  )}
                </div>
              </div>

            </div>

            {/* THE MAGNIFICENT GIANT GLOWING SUBMIT BUTTON */}
            <div className="w-full flex justify-center pt-10 pb-2 relative z-10">
              <button 
                onClick={triggerSubmit}
                className="w-full max-w-sm py-4 rounded-full bg-gradient-to-r from-[#cca673] via-[#e8dfd3] to-[#cca673] text-black font-sans font-black tracking-widest text-xs uppercase cursor-pointer hover:brightness-110 active:scale-[0.99] transition-all duration-300 shadow-[0_0_40px_rgba(197,160,89,0.35)]"
              >
                SUBMIT
              </button>
            </div>
          </div>

          {/* SECTION 5: REALTIME DB DIAGNOSTIC CONTROLS (Floating cleanly at footer) */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-zinc-950/50 backdrop-blur-xs border border-[#3e3428]/25 rounded-2xl p-4 text-[10px] font-mono tracking-wider text-zinc-500 mt-4 leading-none select-none">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 text-[#cca673] bg-[#c5a059]/15 border border-[#cca673]/20 px-2.5 py-1 rounded-sm uppercase whitespace-nowrap">
                <span className="w-1.5 h-1.5 bg-[#cca673] rounded-full animate-pulse" />
                Abyssinia Casting Ledger 2026 Verified
              </span>
              <button 
                onClick={overrideReset}
                disabled={isResetting}
                className="hover:text-red-400 border border-red-950 bg-red-950/10 px-2.5 py-1 rounded-sm text-[9px] font-bold text-red-500 cursor-pointer uppercase transition-colors"
              >
                {isResetting ? "Resetting DB..." : "Reset System DB"}
              </button>
            </div>

            <div className="flex gap-4 items-center">
              {dbStatus?.isConnected ? (
                <span className="text-amber-500 bg-amber-950/10 border border-amber-900/30 px-2.5 py-1 rounded-sm uppercase">
                  TiDB Database Active
                </span>
              ) : (
                <span className="text-zinc-500 bg-zinc-900/20 border border-zinc-800 px-2.5 py-1 rounded-sm uppercase">
                  Local Resilient Sandbox
                </span>
              )}
              <span className="uppercase text-zinc-650">EMA APPROVED ACCESSORIES</span>
            </div>
          </div>

          {/* SECTION 6: THE ICONIC RUSSIAN TELEGRAM MARKETING BADGE FROM SCREENSHOT */}
          <div className="bg-black/40 backdrop-blur-md border border-[#3e3428]/30 rounded-2xl px-8 py-3.5 max-w-sm mx-auto text-zinc-300 flex flex-col items-center gap-1.5 shadow-xl select-none mt-2">
            <div className="flex items-center gap-2 text-xs font-mono tracking-wider font-semibold text-[#ebd7bf]">
              <span>nedigital.ru</span>
              <Send className="w-3.5 h-3.5 text-sky-400 fill-sky-400 animate-pulse" />
              <span>@nedigital</span>
            </div>
            <p className="text-[10px] text-zinc-500 font-mono font-medium uppercase tracking-wide">
              Бесплатный прототип сайта в подарок
            </p>
          </div>

        </div>

      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-amber-500/35 selection:text-white antialiased">
      
      {/* GLOBAL SYSTEM HEADER */}
      <header className="bg-zinc-900 text-white sticky top-0 z-40 selection:bg-amber-500/40 shrink-0 border-b border-zinc-800 shadow-xl">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
          
          {/* Casting Workspace Logo & Title */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setActiveLayout("landing")}
              className="w-10 h-10 bg-amber-500 hover:bg-amber-400 text-zinc-950 rounded-xl flex items-center justify-center font-bold shadow-md shadow-amber-500/10 cursor-pointer"
            >
              <Clapperboard className="w-5.5 h-5.5" />
            </button>
            <div className="text-left">
              <h1 className="font-extrabold text-sm tracking-tight text-white flex items-center gap-1.5 leading-none">
                CASTING WORKSPACE
              </h1>
              <span className="text-[10px] text-zinc-500 font-bold font-mono tracking-wider uppercase">
                {activeLayout === "actor" ? "TALENT PANEL" : "CASTING PORTAL"}
              </span>
            </div>
          </div>

          {/* Double-Sided Role / Action Workspace Switcher Toggle */}
          <div className="flex items-center gap-3 bg-transparent border-none p-0">
            <div className="flex items-center bg-zinc-950 p-1 rounded-xl border border-zinc-800">
              <button
                onClick={() => {
                  setRole("actor");
                  setActiveLayout("actor");
                }}
                className={`flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeLayout === "actor"
                    ? "bg-amber-500 text-zinc-950 shadow-xs"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
                id="switch-actor-view"
              >
                <User className="w-3.5 h-3.5" /> Actor Canvas
              </button>
              <button
                onClick={() => {
                  setRole("director");
                  setActiveLayout("director");
                }}
                className={`flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeLayout === "director"
                    ? "bg-amber-500 text-zinc-950 shadow-xs"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
                id="switch-director-view"
              >
                <Building className="w-3.5 h-3.5" /> Director Suite
              </button>
            </div>

            {/* General Log Out button back to landing */}
            <button
              onClick={() => setActiveLayout("landing")}
              className="p-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-xl border border-zinc-750 cursor-pointer transition-colors"
              title="Return to Landing Authentication Entrance"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

        </div>
      </header>

      {/* PORTAL CONDITIONAL VIEWS MAIN SECTION */}
      <main className="flex-1 bg-zinc-950">
        {activeLayout === "actor" ? <ActorPortal /> : <DirectorPortal />}
      </main>

      {/* FOOTER */}
      <footer className="bg-zinc-900 border-t border-zinc-850 py-6 text-center text-xs text-zinc-500 shrink-0">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="font-semibold text-zinc-400">
            © 2026 Casting Workspace Inc. Connected via secure Agency Conduit.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 items-center font-bold text-zinc-500">
            {dbStatus?.isConnected ? (
              <span className="flex items-center gap-1.5 text-amber-500 bg-amber-950/20 border border-amber-900/50 px-2.5 py-1 rounded-sm text-[10px] font-mono tracking-tight">
                <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
                TiDB Cloud Active ({dbStatus.database})
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-zinc-400 bg-zinc-900/40 border border-zinc-850 px-2.5 py-1 rounded-sm text-[10px] font-mono tracking-tight">
                <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full" />
                Resilient Local DB mode
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
              Secure Data Relay Online
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <CastingProvider>
      <MainAppShell />
    </CastingProvider>
  );
}
