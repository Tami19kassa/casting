/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { CastingProvider, useCasting } from "./context/CastingContext";
import { ActorPortal } from "./components/ActorPortal";
import { DirectorPortal } from "./components/DirectorPortal";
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
  Sliders
} from "lucide-react";

function MainAppShell() {
  const { role, setRole, dbStatus, actors, setCurrentActorId, createActor } = useCasting();
  const [activeLayout, setActiveLayout] = useState<"landing" | "actor" | "director">("landing");
  const [isResetting, setIsResetting] = useState(false);
  
  // Quick pre-filled simulations for the interactive credentials box
  const [directorEmail, setDirectorEmail] = useState("jordan.kael@elysiumcreative.com");
  const [actorEmail, setActorEmail] = useState("marcus.vance@agency.com");

  const loginAsDirector = () => {
    setRole("director");
    setActiveLayout("director");
  };

  const loginAsActor = () => {
    const existing = actors.find(a => a.email.toLowerCase() === actorEmail.toLowerCase());
    if (existing) {
      setCurrentActorId(existing.id);
    } else {
      const parts = actorEmail.split('@');
      let name = parts[0].replace(/\./g, ' ');
      name = name.charAt(0).toUpperCase() + name.slice(1);
      createActor({ name, email: actorEmail });
    }
    setRole("actor");
    setActiveLayout("actor");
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

  if (activeLayout === "landing") {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-amber-500/35 selection:text-white antialiased">
        
        {/* LANDING PLATFORM HEADER */}
        <header className="border-b border-zinc-800 bg-zinc-950/70 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center font-bold text-zinc-950 shadow-lg shadow-amber-500/10">
                <Clapperboard className="w-5.5 h-5.5" />
              </div>
              <div>
                <h1 className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5 leading-none">
                  CASTING WORKSPACE
                </h1>
                <span className="text-[10px] text-zinc-500 font-semibold font-mono uppercase tracking-widest mt-0.5 block">
                  AI-Powered Multi-Sided Talent Platform
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button 
                onClick={overrideReset}
                disabled={isResetting}
                className="text-[10px] uppercase font-mono font-bold text-red-500 border border-red-900/50 bg-red-950/20 px-2.5 py-1 rounded-full hover:bg-red-900/50 transition-colors disabled:opacity-50"
              >
                {isResetting ? "Resetting..." : "Reset System DB"}
              </button>
              {dbStatus?.isConnected ? (
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-amber-500 bg-amber-950/40 border border-amber-900 px-2.5 py-1 rounded-full font-mono uppercase whitespace-nowrap">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
                  TiDB Cloud Active
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-zinc-500 bg-zinc-900/40 border border-zinc-800 px-2.5 py-1 rounded-full font-mono uppercase whitespace-nowrap">
                  <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full" />
                  Local Resilient DB
                </span>
              )}
              <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-500 bg-emerald-950/40 border border-emerald-900 px-2.5 py-1 rounded-full font-mono uppercase">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                Secure Data Relay
              </span>
            </div>
          </div>
        </header>

        {/* HERO HERO SECTION */}
        <main className="flex-1 max-w-7xl mx-auto px-6 py-12 w-full flex flex-col gap-12">
          
          <div className="text-center max-w-3xl mx-auto flex flex-col items-center gap-4">
            <div className="inline-flex items-center gap-1.5 bg-zinc-900 border border-zinc-805 px-3 py-1 rounded-full text-xs text-amber-500 font-mono font-medium">
              <Sparkles className="w-3.5 h-3.5" /> Next-Gen AI Matching & Resume Ingestor
            </div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white gap-2">
              The Intelligent Bridge <br />
              <span className="bg-gradient-to-r from-amber-400 via-amber-250 to-amber-500 bg-clip-text text-transparent">
                Between Directors and Actors
              </span>
            </h2>
            <p className="text-zinc-400 text-sm md:text-base leading-relaxed max-w-2xl">
              An ecosystem engineered for high-speed casting recruitment. Paste screenplays to auto-extract candidate breakdowns, search dynamically with natural language, and inspect performance reels in synchronized telemetry.
            </p>
          </div>

          {/* TWO SIDE JOIN PORTAL SELECTORS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto w-full">
            
            {/* CARRIER 1: DIRECTORS COMMAND CENTER */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 hover:border-amber-500/30 transition-all flex flex-col justify-between group relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-amber-500/15 transition-all" />
              
              <div className="flex flex-col gap-5">
                <div className="w-12 h-12 bg-amber-500/10 group-hover:bg-amber-500/20 text-amber-500 rounded-2xl flex items-center justify-center transition-colors">
                  <Building className="w-6 h-6" />
                </div>
                
                <div>
                  <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                    Directors Command Center
                    <span className="bg-amber-950 text-amber-500 text-[9px] font-mono tracking-wider font-extrabold px-1.5 py-0.5 rounded-sm uppercase">
                      Workspace
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                    Source prime actors with custom physical metrics filter controls (height, look, training). Use advanced NL semantic queries to scan specialized accents and dispatch pre-selected sides instantly.
                  </p>
                </div>

                <div className="bg-zinc-950 border border-zinc-805 rounded-2xl p-4 flex flex-col gap-2.5">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider font-bold block mb-1">
                    Casting Officer Identity Check
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <input
                      type="text"
                      className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 outline-none"
                      value={directorEmail}
                      onChange={(e) => setDirectorEmail(e.target.value)}
                      placeholder="jordan.kael@elysiumcreative.com"
                    />
                    <span className="text-[9px] text-zinc-600 font-mono italic">
                      ✓ Automatically pre-filled with active Jordan Kael casting supervisor token.
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={loginAsDirector}
                className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold text-xs py-3.5 px-4 rounded-2xl mt-6 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20"
                id="btn-login-director"
              >
                Enter Director Suite <ArrowRight className="w-4 h-4 text-zinc-950" />
              </button>
            </div>

            {/* CARRIER 2: ACTORS PORTFOLIO CANVAS */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 hover:border-amber-500/30 transition-all flex flex-col justify-between group relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-amber-500/15 transition-all" />
              
              <div className="flex flex-col gap-5">
                <div className="w-12 h-12 bg-amber-500/10 group-hover:bg-amber-500/20 text-amber-500 rounded-2xl flex items-center justify-center transition-colors">
                  <User className="w-6 h-6" />
                </div>
                
                <div>
                  <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                    Actor Portfolio Canvas
                    <span className="bg-zinc-850 text-zinc-400 text-[9px] font-mono tracking-wider font-extrabold px-1.5 py-0.5 rounded-sm uppercase">
                      Profile setup
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                    Set up your professional showreel bookmarks, record and submit self-tapes, and import your PDF resume using the high-accuracy Gemini parser to auto-fill character grids.
                  </p>
                </div>

                <div className="bg-zinc-950 border border-zinc-805 rounded-2xl p-4 flex flex-col gap-2.5">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider font-bold block mb-1">
                    Talent Union Member Token
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <input
                      type="text"
                      className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 outline-none"
                      value={actorEmail}
                      onChange={(e) => setActorEmail(e.target.value)}
                      placeholder="marcus.vance@agency.com"
                    />
                    <span className="text-[9px] text-zinc-600 font-mono italic">
                      ✓ Pre-filled as Marcus Vance (SAG Member #48123A).
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={loginAsActor}
                className="w-full bg-zinc-800 hover:bg-zinc-700 hover:text-white text-zinc-250 font-extrabold text-xs py-3.5 px-4 rounded-2xl mt-6 transition-all flex items-center justify-center gap-2 cursor-pointer border border-zinc-705"
                id="btn-login-actor"
              >
                Enter Performer Canvas <ArrowRight className="w-4 h-4 text-zinc-300" />
              </button>
            </div>

          </div>

          {/* REALTIME SYSTEM STATISTICS CONTAINER */}
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 max-w-4xl mx-auto w-full">
            <h4 className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest text-center mb-4">
              CASTING NETWORK INDEX INTERMETRICS
            </h4>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
              <div>
                <span className="text-2xl font-black text-amber-500 block">142</span>
                <span className="text-[10px] text-zinc-500 uppercase font-bold">Vetted Performers</span>
              </div>
              <div>
                <span className="text-2xl font-black text-white block">18</span>
                <span className="text-[10px] text-zinc-500 uppercase font-bold">Active Productions</span>
              </div>
              <div>
                <span className="text-2xl font-black text-white block">395</span>
                <span className="text-[10px] text-zinc-500 uppercase font-bold">AI Matrix Matches</span>
              </div>
              <div>
                <span className="text-2xl font-black text-emerald-500 block">100%</span>
                <span className="text-[10px] text-zinc-500 uppercase font-bold">Secure Delivery</span>
              </div>
            </div>
          </div>

        </main>

        {/* PLATFORM LANDING FOOTER */}
        <footer className="border-t border-zinc-900 py-6 text-center text-xs text-zinc-500 bg-zinc-950 mt-12">
          <p>© 2026 Casting Workspace Inc. Protected by automated sandbox credential authorization layers.</p>
        </footer>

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
