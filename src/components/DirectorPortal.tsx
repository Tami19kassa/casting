/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useCasting } from "../context/CastingContext";
import {
  Search,
  SlidersHorizontal,
  Plus,
  Briefcase,
  ShieldAlert,
  FolderHeart,
  Calendar,
  MessageSquare,
  ChevronRight,
  User,
  ExternalLink,
  Check,
  ThumbsUp,
  X,
  PlusCircle,
  FileText,
  Clock,
  Play,
  Mail,
  Send,
  Sparkles,
  Award
} from "lucide-react";
import { SimpleModal, SimulatedAudioPlayer, InteractiveReelPlayer } from "./Common";
import { ActorProfile, Role, Project, Application } from "../types";

export const DirectorPortal: React.FC = () => {
  const {
    actors,
    projects,
    applications,
    messages,
    lightboxes,
    auditions,
    createProject,
    updateApplicationStatus,
    sendChatMessage,
    createLightbox,
    toggleActorInLightbox,
    scheduleAudition,
    updateAuditionStatus,
    addRolesToProject,
    isLoading
  } = useCasting();

  const [activeTab, setActiveTab] = useState<"search" | "projects" | "ats" | "lightboxes" | "calendar" | "chat">("search");
  const [successTip, setSuccessTip] = useState<string | null>(null);

  const showTip = (msg: string) => {
    setSuccessTip(msg);
    setTimeout(() => setSuccessTip(null), 3000);
  };

  // --- AI Platform Enhancements States ---
  const [selectedMatchRoleId, setSelectedMatchRoleId] = useState<string>("");
  const [aiMatches, setAiMatches] = useState<Record<string, { score: number; reasoning: string }>>({});
  const [isComputingMatches, setIsComputingMatches] = useState(false);
  const [activeMatchRationaleId, setActiveMatchRationaleId] = useState<string | null>(null);

  // Script Ingestion State
  const [scriptInputText, setScriptInputText] = useState("");
  const [isAnalyzingScript, setIsAnalyzingScript] = useState(false);
  const [ingestedCharacters, setIngestedCharacters] = useState<any[]>([]);
  const [selectedProjectIdForIngestion, setSelectedProjectIdForIngestion] = useState("");

  // Automated Outreach State
  const [outreachActor, setOutreachActor] = useState<ActorProfile | null>(null);
  const [outreachRole, setOutreachRole] = useState<Role | null>(null);
  const [outreachText, setOutreachText] = useState("");
  const [isWritingOutreach, setIsWritingOutreach] = useState(false);

  // Transcription Visual State
  const [selfTapeTranscriptSearch, setSelfTapeTranscriptSearch] = useState("");
  const [activeSelfTapeTime, setActiveSelfTapeTime] = useState("0:10");

  // --- 1. SEARCH FILTER ENGINE STATE ---
  const [filterAge, setFilterAge] = useState<number | "">("");
  const [filterUnion, setFilterUnion] = useState<string>("All");
  const [filterEthnicity, setFilterEthnicity] = useState<string>("All");
  const [filterRegion, setFilterRegion] = useState<string>("All");
  const [filterSubCity, setFilterSubCity] = useState<string>("All");
  const [filterHeightFt, setFilterHeightFt] = useState<number | "">("");
  const [filterSkillQuery, setFilterSkillQuery] = useState("");
  const [filterEyeColor, setFilterEyeColor] = useState("");
  const [filterHairColor, setFilterHairColor] = useState("");

  // Select Actor for Full Modal Preview
  const [selectedActorForPreview, setSelectedActorForPreview] = useState<ActorProfile | null>(null);

  // Send Direct Message from Card State
  const [activeChatActorId, setActiveChatActorId] = useState<string | null>(null);
  const [quickChatText, setQuickChatText] = useState("");

  // --- 2. PROJECT CREATOR STATE ---
  const [isProjModalOpen, setIsProjModalOpen] = useState(false);
  const [projForm, setProjForm] = useState({
    title: "",
    type: "Film" as "Film" | "TV" | "Theater" | "Commercial",
    description: "",
    productionCompany: "",
    castingDirector: "Jordan Kael"
  });
  
  // Single Role Setup line inside project creator
  const [roleForm, setRoleForm] = useState({
    name: "",
    characterAgeMin: 20,
    characterAgeMax: 40,
    genderLook: "Any" as "Male" | "Female" | "Any" | "Non-Binary",
    description: "",
    requiredSkills: "Stage Combat, Action",
    attachedSides: "SCENE 1 - INT. ROOM..."
  });

  const [createdRolesStack, setCreatedRolesStack] = useState<any[]>([]);

  // --- 3. AUDITION SCHEDULER STATE ---
  const [isAudModalOpen, setIsAudModalOpen] = useState(false);
  const [audForm, setAudForm] = useState({
    actorId: "",
    roleId: "",
    date: "2026-06-18",
    time: "11:00",
    durationMin: 30,
    notes: "Review monologue callbacks and physical poise during reading."
  });

  // --- 4. LIGHTBOX STATE ---
  const [isLightboxModalOpen, setIsLightboxModalOpen] = useState(false);
  const [newLightboxName, setNewLightboxName] = useState("");
  const [newLightboxDesc, setNewLightboxDesc] = useState("");

  // Target App for Self-Tape Video Popup
  const [activeSelfTapeApp, setActiveSelfTapeApp] = useState<Application | null>(null);

  // Active Chats for Chat Tab
  const [selectedChatActorId, setSelectedChatActorId] = useState<string>(actors[0]?.id || "");
  const [activeChatText, setActiveChatText] = useState("");

  // Filtering actor cards & sorting by AI Match scores
  const filteredActorsRaw = actors.filter((actor) => {
    if (filterAge !== "") {
      const matchAge = actor.stats.playableAgeMin <= filterAge && actor.stats.playableAgeMax >= filterAge;
      if (!matchAge) return false;
    }
    if (filterUnion !== "All") {
      if (actor.stats.unionStatus !== filterUnion) return false;
    }
    if (filterEthnicity !== "All") {
      if (actor.stats.ethnicity !== filterEthnicity) return false;
    }
    if (filterRegion !== "All") {
      if ((actor.stats.region || "Addis Ababa") !== filterRegion) return false;
    }
    if (filterRegion === "Addis Ababa" && filterSubCity !== "All") {
      if ((actor.stats.subCity || "Bole") !== filterSubCity) return false;
    }
    if (filterHeightFt !== "") {
      if (actor.stats.heightFt !== filterHeightFt) return false;
    }
    if (filterEyeColor.trim() !== "") {
      if (!actor.stats.eyeColor.toLowerCase().includes(filterEyeColor.toLowerCase())) return false;
    }
    if (filterHairColor.trim() !== "") {
      if (!actor.stats.hairColor.toLowerCase().includes(filterHairColor.toLowerCase())) return false;
    }
    if (filterSkillQuery.trim() !== "") {
      const q = filterSkillQuery.toLowerCase();
      const matchSkill = actor.stats.specialTalents.some((skill) => skill.toLowerCase().includes(q)) ||
                         actor.stats.accents.some((acc) => acc.toLowerCase().includes(q)) ||
                         actor.stats.languages.some((lan) => lan.toLowerCase().includes(q)) ||
                         actor.title.toLowerCase().includes(q);
      if (!matchSkill) return false;
    }
    return true;
  });

  const filteredActors = [...filteredActorsRaw].sort((a, b) => {
    const scoreA = aiMatches[a.id]?.score || -1;
    const scoreB = aiMatches[b.id]?.score || -1;
    return scoreB - scoreA;
  });

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projForm.title || createdRolesStack.length === 0) {
      alert("Please provide a project name and configure at least one role!");
      return;
    }

    createProject(projForm, createdRolesStack);
    setIsProjModalOpen(false);
    setCreatedRolesStack([]);
    setProjForm({
      title: "",
      type: "Film",
      description: "",
      productionCompany: "",
      castingDirector: "Jordan Kael"
    });
    showTip("Casting Breakdown Published successfully! Added to Actors' Job Boards.");
  };

  const pushRoleToStack = () => {
    if (!roleForm.name) return;
    const skillsArray = roleForm.requiredSkills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    setCreatedRolesStack([...createdRolesStack, { ...roleForm, requiredSkills: skillsArray }]);
    setRoleForm({
      name: "",
      characterAgeMin: 20,
      characterAgeMax: 40,
      genderLook: "Any",
      description: "",
      requiredSkills: "",
      attachedSides: ""
    });
  };

  // --- AI ENHANCEMENTS HANDLERS ---
  const handleComputeMatches = async (roleId: string) => {
    if (!roleId) return;

    // Find custom match role details
    let matchRole: Role | undefined;
    projects.forEach((p) => {
      const r = p.roles.find((ro) => ro.id === roleId);
      if (r) matchRole = r;
    });

    if (!matchRole) return;

    setIsComputingMatches(true);
    showTip("Running AI Vector Similarity Comparison Index...");

    try {
      const response = await fetch("/api/ai/match-actors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: matchRole,
          actors: actors
        })
      });

      if (!response.ok) throw new Error("Match computation failed");

      const data = await response.json();
      const matchMap: Record<string, { score: number; reasoning: string }> = {};
      data.matches.forEach((item: any) => {
        matchMap[item.actorId] = {
          score: item.score,
          reasoning: item.reasoning
        };
      });

      setAiMatches(matchMap);
      showTip("AI Skill Alignment mapped! Score vectors sync completes.");
    } catch (err) {
      console.error(err);
      showTip("AI Match Server unresponsive. Please check Gemini environment configurations.");
    } finally {
      setIsComputingMatches(false);
    }
  };

  const startAutomatedOutreach = async (actor: ActorProfile, roleId: string) => {
    let targetRole: Role | undefined;
    projects.forEach((p) => {
      const r = p.roles.find((ro) => ro.id === roleId);
      if (r) targetRole = r;
    });

    if (!targetRole) return;

    setOutreachActor(actor);
    setOutreachRole(targetRole);
    setIsWritingOutreach(true);
    showTip("Writing personalized casting outreach with attached sides...");

    try {
      const reasoning = aiMatches[actor.id]?.reasoning || "exceptional match score with physical requirements";
      const response = await fetch("/api/ai/generate-invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actorName: actor.name,
          roleName: targetRole.name,
          projectTitle: targetRole.projectTitle,
          reasoning: reasoning
        })
      });

      if (!response.ok) throw new Error("Outreach letter write failed");
      const data = await response.json();
      setOutreachText(data.inviteText || "");
    } catch (err) {
      console.error(err);
      setOutreachText(`Hi ${actor.name},\n\nWe were highly impressed by your portfolio matches for the role of ${targetRole.name} in "${targetRole.projectTitle}". We would love to invite you to review the script sides in your jobs board and submit a self-tape callback!\n\nExcited to see your read,\nJordan Kael (Casting Office)`);
    } finally {
      setIsWritingOutreach(false);
    }
  };

  const dispatchOutreachMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!outreachActor || !outreachRole || !outreachText.trim()) return;

    sendChatMessage(outreachActor.id, outreachText, "director");
    
    // Auto-schedule audit side with Scheduled status to display in actor's calendar
    scheduleAudition({
      actorId: outreachActor.id,
      actorName: outreachActor.name,
      roleId: outreachRole.id,
      roleName: outreachRole.name,
      projectTitle: outreachRole.projectTitle,
      date: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0], // 3 days in future
      time: "10:30",
      durationMin: 30,
      notes: "Auto-scheduled self-tape slot. Read attached script sides.",
      status: "Scheduled",
      sidesAttached: outreachRole.attachedSides
    });

    showTip(`Outreach invitation dispatched with attached script sides and calendar callback!`);
    setOutreachActor(null);
    setOutreachRole(null);
    setOutreachText("");
  };

  const handleAnalyzeScriptInput = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scriptInputText.trim()) return;

    setIsAnalyzingScript(true);
    showTip("Parsing script segments with screen-supervisor LLM...");

    try {
      const response = await fetch("/api/ai/analyze-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scriptText: scriptInputText })
      });

      if (!response.ok) throw new Error("Screenplay extraction failed");
      const data = await response.json();

      setIngestedCharacters(data.characters || []);
      showTip(`Successfully parsed ${data.characters?.length || 0} characters from script!`);
    } catch (err) {
      console.error(err);
      showTip("Failed to analyze screenplay segment. Check internet connectivity.");
    } finally {
      setIsAnalyzingScript(false);
    }
  };

  const handleImportCharactersToProject = () => {
    if (!selectedProjectIdForIngestion || ingestedCharacters.length === 0) {
      alert("Please select a target active project production and have parsed characters.");
      return;
    }

    const targetProj = projects.find((p) => p.id === selectedProjectIdForIngestion);
    if (!targetProj) return;

    const formattedRoles: Role[] = ingestedCharacters.map((char, index) => {
      // Crude age parsing helper
      let ageMin = 20;
      let ageMax = 40;
      const ageMatch = char.ageRange.match(/(\d+)\s*-\s*(\d+)/);
      if (ageMatch) {
        ageMin = parseInt(ageMatch[1], 10);
        ageMax = parseInt(ageMatch[2], 10);
      }

      return {
        id: `role-${Date.now()}-${selectedProjectIdForIngestion}-${index}`,
        projectId: selectedProjectIdForIngestion,
        projectTitle: targetProj.title,
        name: char.name,
        characterAgeMin: ageMin,
        characterAgeMax: ageMax,
        genderLook: "Any",
        description: `Vibe: ${char.vibe}. Breakdown: ${char.description}`,
        requiredSkills: char.skills,
        attachedSides: `SCRIPT SIDES MONOLOGUE EXCERPT FOR ${char.name.toUpperCase()}:\n[AI Extracted from Screenplay Section]`
      };
    });

    addRolesToProject(selectedProjectIdForIngestion, formattedRoles);
    showTip(`Import complete! Appended ${formattedRoles.length} Character Breakers into "${targetProj.title}".`);
    setIngestedCharacters([]);
    setScriptInputText("");
    setSelectedProjectIdForIngestion("");
  };

  const handleAddLightboxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLightboxName) return;
    createLightbox(newLightboxName, newLightboxDesc);
    setIsLightboxModalOpen(false);
    setNewLightboxName("");
    setNewLightboxDesc("");
    showTip(`Lightbox folder "${newLightboxName}" initialized!`);
  };

  const handleAuditionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!audForm.actorId || !audForm.roleId) return;

    const actObj = actors.find((a) => a.id === audForm.actorId);
    
    // Find associated role details
    let associatedRole: Role | undefined;
    projects.forEach((p) => {
      const r = p.roles.find((ro) => ro.id === audForm.roleId);
      if (r) associatedRole = r;
    });

    scheduleAudition({
      actorId: audForm.actorId,
      actorName: actObj?.name || "Candidate",
      roleId: audForm.roleId,
      roleName: associatedRole?.name || "Specified Role",
      projectTitle: associatedRole?.projectTitle || "Project Production",
      date: audForm.date,
      time: audForm.time,
      durationMin: audForm.durationMin,
      notes: audForm.notes,
      status: "Scheduled",
      sidesAttached: associatedRole?.attachedSides
    });

    setIsAudModalOpen(false);
    showTip("Audition Invitation dispatched. Synchronized on Actor Dashboard calendar.");
  };

  const dispatchQuickChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChatActorId || !quickChatText.trim()) return;
    sendChatMessage(activeChatActorId, quickChatText, "director");
    setQuickChatText("");
    setActiveChatActorId(null);
    showTip("Private query message transmitted securely!");
  };

  const dispatchTabChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChatText.trim()) return;
    sendChatMessage(selectedChatActorId, activeChatText, "director");
    setActiveChatText("");
  };

  // List of applicants with active state representation
  const activeApplications = applications;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 text-zinc-200">
      
      {successTip && (
        <div className="fixed top-20 right-4 z-50 bg-zinc-900 border border-zinc-800 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
          <span className="text-sm font-medium">{successTip}</span>
        </div>
      )}

      {/* DASHBOARD SUMMARY PANEL */}
      <div className="bg-zinc-900 text-white rounded-2xl p-6 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 text-left border border-zinc-800">
        <div>
          <span className="bg-amber-950/40 border border-amber-900/40 text-amber-500 text-xs px-2.5 py-1 rounded-sm font-mono tracking-widest font-bold uppercase mb-1.5 inline-block">
            Casting Desk Terminal
          </span>
          <h1 className="text-2xl font-black tracking-tight text-white font-sans">Director Workspace</h1>
          <p className="text-zinc-400 text-xs mt-1">
            Publish project Breakdowns, run advanced query crawls, cluster Lightboxes, and schedule digital callbacks.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setIsProjModalOpen(true)}
            className="bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-extrabold px-4.5 py-3 rounded-xl cursor-pointer shadow-lg shadow-amber-500/10 inline-flex items-center gap-1.5 transition-all"
            id="btn-open-project-modal"
          >
            <Plus className="w-4 h-4 text-zinc-950" /> Publish Casting Breakdown
          </button>
        </div>
      </div>

      {/* TABS SELECTOR */}
      <div className="flex overflow-x-auto gap-1 border-b border-zinc-800 pb-px mb-8 scrollbar-thin">
        <button
          onClick={() => setActiveTab("search")}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all ${
            activeTab === "search"
              ? "border-amber-500 text-white bg-amber-500/10"
              : "border-transparent text-zinc-550 hover:text-zinc-200"
          }`}
          id="tab-dir-search"
        >
          <Search className="w-4 h-4 text-zinc-400" />
          Advanced Talent Crawler
        </button>
        <button
          onClick={() => setActiveTab("ats")}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all ${
            activeTab === "ats"
              ? "border-amber-500 text-white bg-amber-500/10"
              : "border-transparent text-zinc-550 hover:text-zinc-200"
          }`}
          id="tab-dir-ats"
        >
          <Briefcase className="w-4 h-4 text-zinc-400" />
          Casting ATS Tracker
          {applications.filter((a) => a.status === "Applied").length > 0 && (
            <span className="ml-1 bg-amber-500 text-zinc-950 text-[10px] px-1.5 py-0.5 rounded-full font-black">
              {applications.filter((a) => a.status === "Applied").length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("projects")}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all ${
            activeTab === "projects"
              ? "border-amber-500 text-white bg-amber-500/10"
              : "border-transparent text-zinc-550 hover:text-zinc-200"
          }`}
          id="tab-dir-projects"
        >
          <FileText className="w-4 h-4 text-zinc-400" />
          Active Breakdowns
        </button>
        <button
          onClick={() => setActiveTab("lightboxes")}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all ${
            activeTab === "lightboxes"
              ? "border-amber-500 text-white bg-amber-500/10"
              : "border-transparent text-zinc-550 hover:text-zinc-200"
          }`}
          id="tab-dir-lightboxes"
        >
          <FolderHeart className="w-4 h-4 text-zinc-400" />
          Lightlists Favorites
        </button>
        <button
          onClick={() => setActiveTab("calendar")}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all ${
            activeTab === "calendar"
              ? "border-amber-500 text-white bg-amber-500/10"
              : "border-transparent text-zinc-550 hover:text-zinc-200"
          }`}
          id="tab-dir-calendar"
        >
          <Calendar className="w-4 h-4 text-zinc-400" />
          Casting Call Calendars
        </button>
        <button
          onClick={() => setActiveTab("chat")}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all ${
            activeTab === "chat"
              ? "border-amber-500 text-white bg-amber-500/10"
              : "border-transparent text-zinc-550 hover:text-zinc-200"
          }`}
          id="tab-dir-chat"
        >
          <MessageSquare className="w-4 h-4 text-zinc-400" />
          Private Safe Chat
        </button>
      </div>

      {/* TAB CONTENTS */}

      {/* 1. ADVANCED TALENT SEARCH ENGINE */}
      {activeTab === "search" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
          
          {/* SEARCH FILTERS MATRIX PANEL */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-xl">
              <div className="flex items-center gap-2 mb-4 text-white pb-3 border-b border-zinc-800">
                <SlidersHorizontal className="w-4 h-4 text-amber-500" />
                <h3 className="font-extrabold text-xs tracking-wider uppercase text-zinc-100">Crawl Filter metrics</h3>
              </div>

              <div className="flex flex-col gap-4">
                
                {/* Playable Age Search */}
                <div>
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Target Character Age</label>
                  <input
                    type="number"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white focus:border-amber-500 outline-none transition-colors"
                    placeholder="Enter spec. age (e.g. 29)"
                    value={filterAge}
                    onChange={(e) => setFilterAge(e.target.value === "" ? "" : parseInt(e.target.value, 10))}
                    id="search-filter-age"
                  />
                </div>

                {/* Union status */}
                <div>
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Union Status</label>
                  <select
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white focus:border-amber-500 outline-none transition-colors"
                    value={filterUnion}
                    onChange={(e) => setFilterUnion(e.target.value)}
                    id="search-filter-union"
                  >
                    <option value="All">Any Union / Non-Union</option>
                    <option value="SAG-AFTRA">SAG-AFTRA</option>
                    <option value="AEA (Equity)">AEA (Equity)</option>
                    <option value="SAG-Eligible">SAG-Eligible</option>
                    <option value="Non-Union">Non-Union</option>
                  </select>
                </div>

                {/* Ethnicity look */}
                <div>
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Ethnicity / Look</label>
                  <select
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white focus:border-amber-500 outline-none transition-colors"
                    value={filterEthnicity}
                    onChange={(e) => setFilterEthnicity(e.target.value)}
                    id="search-filter-ethnicity"
                  >
                    <option value="All">All Looks</option>
                    <option value="Ethiopian">Ethiopian</option>
                    <option value="Caucasian">Caucasian</option>
                    <option value="Black / African Descent">Black / African Descent</option>
                    <option value="Asian / East Asian">Asian / East Asian</option>
                    <option value="Hispanic / Latino">Hispanic / Latino</option>
                    <option value="Multiracial / Black">Multiracial / Black</option>
                  </select>
                </div>

                {/* Ethiopian Region */}
                <div>
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Ethiopian Region/City</label>
                  <select
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white focus:border-amber-500 outline-none transition-colors animate-fadeIn"
                    value={filterRegion}
                    onChange={(e) => {
                      setFilterRegion(e.target.value);
                      setFilterSubCity("All");
                    }}
                    id="search-filter-region"
                  >
                    <option value="All">All Regions</option>
                    {["Addis Ababa", "Hawassa", "Adama", "Bahir Dar", "Dire Dawa", "Jimma", "Mekelle", "Gondar"].map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                {/* Addis Ababa Sub City */}
                {filterRegion === "Addis Ababa" && (
                  <div>
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Addis Sub-City</label>
                    <select
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white focus:border-amber-500 outline-none transition-colors animate-fadeIn"
                      value={filterSubCity}
                      onChange={(e) => setFilterSubCity(e.target.value)}
                      id="search-filter-subcity"
                    >
                      <option value="All">All Sub-cities</option>
                      {["Bole", "Kirkos", "Yeka", "Arada", "Lideta", "Nifas Silk-Lafto", "Gullele", "Addis Ketema", "Kolfe Keranio", "Akaki Kality"].map((sc) => (
                        <option key={sc} value={sc}>{sc} Sub-city</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Height feet */}
                <div>
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Min Height (Ft)</label>
                  <input
                    type="number"
                    min={4}
                    max={7}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white focus:border-amber-500 outline-none transition-colors"
                    placeholder="e.g. 6"
                    value={filterHeightFt}
                    onChange={(e) => setFilterHeightFt(e.target.value === "" ? "" : parseInt(e.target.value, 10))}
                    id="search-filter-height"
                  />
                </div>

                {/* Eye and Hair color */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Eye Color</label>
                    <input
                      type="text"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white focus:border-amber-500 outline-none transition-colors"
                      placeholder="e.g. Green"
                      value={filterEyeColor}
                      onChange={(e) => setFilterEyeColor(e.target.value)}
                      id="search-filter-eyecolor"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Hair Color</label>
                    <input
                      type="text"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white focus:border-amber-500 outline-none transition-colors"
                      placeholder="e.g. Red"
                      value={filterHairColor}
                      onChange={(e) => setFilterHairColor(e.target.value)}
                      id="search-filter-haircolor"
                    />
                  </div>
                </div>

                {/* Skill input */}
                <div>
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">
                    Special skills & Accents key
                  </label>
                  <input
                    type="text"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white focus:border-amber-500 outline-none transition-colors"
                    placeholder="e.g., Violin, German, Combat"
                    value={filterSkillQuery}
                    onChange={(e) => setFilterSkillQuery(e.target.value)}
                    id="search-filter-skill"
                  />
                </div>

                {/* Clear Button */}
                <button
                  onClick={() => {
                    setFilterAge("");
                    setFilterUnion("All");
                    setFilterEthnicity("All");
                    setFilterHeightFt("");
                    setFilterSkillQuery("");
                    setFilterEyeColor("");
                    setFilterHairColor("");
                  }}
                  className="mt-2 text-center text-xs text-zinc-500 hover:text-amber-500 transition-colors cursor-pointer block font-bold"
                >
                  Reset Crawl Matrix
                </button>
              </div>
            </div>
          </div>

          {/* TALENT RESULT LIST (BENTO GRID CARD LAYOUT) */}
          <div className="lg:col-span-9 flex flex-col gap-4">
            {/* AI Vector Match Controller Widget */}
            <div className="bg-zinc-900 text-white rounded-2xl p-5 shadow-xl border border-zinc-800 text-left">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-amber-950/40 border border-amber-900/30 rounded-xl">
                    <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm tracking-tight text-white flex items-center gap-2">
                      AI Matrix Vector Matcher
                    </h3>
                    <p className="text-[11px] text-zinc-400 mt-0.5 max-w-lg">
                      Compare target breakdowns with candidate physical matrices, special accents, and audio-to-text transcription records using Gemini.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 self-end">
                  <select
                    className="bg-zinc-950 border border-zinc-850 text-xs text-white rounded-xl px-3.5 py-2.5 outline-none focus:ring-1 focus:ring-amber-500 w-full sm:w-56"
                    value={selectedMatchRoleId}
                    onChange={(e) => setSelectedMatchRoleId(e.target.value)}
                    id="select-ai-match-role"
                  >
                    <option value="">Choose breakdown specifications...</option>
                    {projects.map((p) =>
                      p.roles.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} ({p.title})
                        </option>
                      ))
                    )}
                  </select>

                  <button
                    onClick={() => handleComputeMatches(selectedMatchRoleId)}
                    disabled={!selectedMatchRoleId || isComputingMatches}
                    className={`text-xs font-black px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shrink-0 cursor-pointer duration-200 ${
                      !selectedMatchRoleId
                        ? "bg-zinc-800 text-zinc-600 cursor-not-allowed"
                        : isComputingMatches
                        ? "bg-amber-950/40 border border-amber-900/30 text-amber-500 animate-pulse"
                        : "bg-amber-500 hover:bg-amber-400 text-zinc-950 hover:scale-[1.02]"
                    }`}
                    id="btn-trigger-ai-match"
                  >
                    {isComputingMatches ? "Computing..." : "Match Matrix"}
                  </button>
                </div>
              </div>

              {selectedMatchRoleId && (
                <div className="mt-4 pt-3 border-t border-zinc-800 text-xs text-zinc-300">
                  {(() => {
                    let rObj: Role | undefined;
                    pSlice: for (const p of projects) {
                      const found = p.roles.find((r) => r.id === selectedMatchRoleId);
                      if (found) {
                        rObj = found;
                        break pSlice;
                      }
                    }
                    return rObj ? (
                      <div>
                        <span className="font-mono text-[9px] text-amber-500 font-bold uppercase tracking-wider block mb-0.5">
                          Extracted Target Breakdown
                        </span>
                        <p className="italic text-zinc-400">"{rObj.description}"</p>
                        <p className="font-bold text-[10px] text-amber-400 mt-1">
                          Playable Age Spec: {rObj.characterAgeMin} - {rObj.characterAgeMax} | Skills Needed: {rObj.requiredSkills.join(", ")}
                        </p>
                      </div>
                    ) : null;
                  })()}
                </div>
              )}
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-base font-black text-white">
                    Matches Encountered ({filteredActors.length})
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Profiles automatically synchronized from verified agents.
                  </p>
                </div>
              </div>

              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="border border-zinc-800 rounded-xl overflow-hidden bg-zinc-900/50 p-4 animate-pulse flex flex-col gap-3">
                      <div className="aspect-[4/5] bg-zinc-850 rounded-lg w-full" />
                      <div className="h-5 bg-zinc-850 rounded w-1/3" />
                      <div className="h-3 bg-zinc-850 rounded w-3/4" />
                      <div className="h-3 bg-zinc-850 rounded w-2/3" />
                    </div>
                  ))}
                </div>
              ) : filteredActors.length === 0 ? (
                <div className="border border-zinc-800 border-dashed rounded-xl p-12 text-center text-zinc-500 bg-zinc-900/20">
                  No registered target profiles match your advanced search crawl criteria.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredActors.map((act) => (
                    <div
                      key={act.id}
                      className="border border-zinc-805 rounded-xl overflow-hidden bg-zinc-950 hover:bg-zinc-900 hover:border-amber-550/40 hover:shadow-xl hover:shadow-amber-500/5 transition-all duration-300 flex flex-col h-full text-left"
                    >
                      {/* Photo card holder */}
                      <div className="relative aspect-[4/5] bg-zinc-900 overflow-hidden group">
                        <img
                          src={act.avatar || act.photos[0]}
                          alt={act.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        
                        {/* Status overlays */}
                        <div className="absolute top-2 right-2 flex flex-col gap-1.5 items-end">
                          <span className="bg-zinc-950/90 border border-zinc-800 backdrop-blur-sm text-zinc-300 text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase">
                            {act.stats.unionStatus}
                          </span>
                          {act.showreels.length > 0 && (
                            <span className="bg-amber-500 text-zinc-950 font-black uppercase text-[8px] tracking-wider px-1.5 py-0.5 rounded flex items-center gap-0.5 shadow-sm">
                              <Play className="w-2.5 h-2.5 fill-current" /> reel
                            </span>
                          )}
                        </div>

                        {/* AI Match Overlay Badge */}
                        {aiMatches[act.id] && (
                          <div className="absolute top-2 left-2 flex flex-col gap-1 items-start z-10">
                            <span className="bg-amber-500 text-zinc-950 text-[10px] font-black tracking-wider px-2 py-1 rounded shadow-md flex items-center gap-1">
                              ★ {aiMatches[act.id].score}% AI Match
                            </span>
                            <button
                              onClick={() => setActiveMatchRationaleId(activeMatchRationaleId === act.id ? null : act.id)}
                              className="bg-zinc-950/90 text-zinc-300 text-[8px] font-bold px-1.5 py-0.5 rounded uppercase border border-zinc-800 hover:bg-zinc-900 mt-1 cursor-pointer"
                            >
                              {activeMatchRationaleId === act.id ? "Hide details" : "Why this score?"}
                            </button>
                          </div>
                        )}

                        {/* Hover Overlay Button to inspect */}
                        <div className="absolute inset-0 bg-zinc-950/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-4">
                          <button
                            onClick={() => setSelectedActorForPreview(act)}
                            className="bg-white hover:bg-amber-500 hover:text-zinc-950 text-zinc-950 font-black text-xs py-2.5 px-4 rounded-xl shadow-lg transition-all cursor-pointer"
                            id={`btn-view-profile-${act.id}`}
                          >
                            Inspect Digital Resume
                          </button>
                        </div>
                      </div>

                      {/* AI Reasoning Panel overlay inline */}
                      {activeMatchRationaleId === act.id && aiMatches[act.id] && (
                        <div className="bg-amber-950/10 text-zinc-200 p-4 text-[11px] leading-relaxed border-b border-amber-900/35">
                          <p className="font-extrabold text-amber-500 flex items-center gap-1 uppercase text-[9px]">
                            <Sparkles className="w-3.5 h-3.5" /> Gemini Match Diagnostics
                          </p>
                          <p className="mt-1 leading-relaxed text-zinc-300">{aiMatches[act.id].reasoning}</p>
                        </div>
                      )}

                      {/* Info segment */}
                      <div className="p-4 flex-1 flex flex-col gap-2">
                        <div>
                          <h4 className="font-black text-sm text-white leading-tight">
                            {act.name}
                          </h4>
                          <span className="text-[10px] text-amber-500 font-mono font-bold uppercase tracking-wider block mt-0.5">
                            {act.title}
                          </span>
                        </div>

                        {/* Key Attributes row */}
                        <div className="bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-[10px] grid grid-cols-3 gap-2 text-zinc-400 font-semibold leading-tight mt-1">
                          <div className="text-left">
                            <span className="text-[8px] text-zinc-500 block uppercase font-mono">AGE</span>
                            <span className="text-zinc-200 font-bold">{act.stats.playableAgeMin}-{act.stats.playableAgeMax}</span>
                          </div>
                          <div className="text-left">
                            <span className="text-[8px] text-zinc-500 block uppercase font-mono">HEIGHT</span>
                            <span className="text-zinc-200 font-bold">{act.stats.heightFt}'{act.stats.heightIn}"</span>
                          </div>
                          <div className="text-left">
                            <span className="text-[8px] text-zinc-500 block uppercase font-mono">LOOK</span>
                            <span className="text-zinc-200 font-bold truncate block">{act.stats.ethnicity.split(" ")[0]}</span>
                          </div>
                        </div>

                        {/* Talent chips */}
                        <div className="flex flex-wrap gap-1 mt-auto pt-2 border-t border-zinc-900">
                          {act.stats.specialTalents.slice(0, 3).map((t, tid) => (
                            <span
                              key={tid}
                              className="bg-zinc-900 border border-zinc-800/80 text-zinc-300 text-[9px] px-1.5 py-0.5 rounded-sm truncate max-w-[95px]"
                            >
                              {t}
                            </span>
                          ))}
                        </div>

                        {/* Quick AI Outreach button if Role matched */}
                        {selectedMatchRoleId && aiMatches[act.id] && (
                          <button
                            onClick={() => startAutomatedOutreach(act, selectedMatchRoleId)}
                            className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-black text-[10px] py-2 px-3 rounded-xl text-center cursor-pointer transition-all duration-200 w-full mt-2 inline-flex items-center justify-center gap-1.5"
                            id={`btn-ai-outreach-${act.id}`}
                          >
                            <Sparkles className="w-3.5 h-3.5 text-zinc-950 fill-current" /> Dispatch Callback outreach
                          </button>
                        )}

                        {/* Action shortcuts */}
                        <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-zinc-900">
                          {/* Lightbox toggle option */}
                          <select
                            onChange={(e) => {
                              if (e.target.value) {
                                toggleActorInLightbox(e.target.value, act.id);
                                showTip(`Actor cluster toggled inside Lightbox`);
                                e.target.value = ""; //reset
                              }
                            }}
                            className="bg-zinc-950 border border-zinc-800 text-zinc-300 text-[10px] font-bold p-1 rounded-md text-center focus:outline-none focus:border-amber-500 focus:text-white"
                            id={`select-add-lightbox-${act.id}`}
                          >
                            <option value="">☆ Add Favorites</option>
                            {lightboxes.map((lb) => (
                              <option key={lb.id} value={lb.id}>
                                {lb.name.slice(0, 16)}... {lb.actorIds.includes(act.id) ? "✓" : "＋"}
                              </option>
                            ))}
                          </select>

                          <button
                            onClick={() => {
                              setActiveChatActorId(act.id);
                              setQuickChatText("");
                            }}
                            className="bg-zinc-900 hover:bg-zinc-800 text-amber-500 border border-zinc-800 font-bold text-[10px] p-1.5 rounded-md text-center cursor-pointer transition-all"
                            id={`btn-quick-chat-${act.id}`}
                          >
                            💬 Send Message
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. CASTING ATS TRACKER */}
      {activeTab === "ats" && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs text-left">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Application Tracking Pipeline</h2>
              <p className="text-xs text-slate-500">
                Manage candidate flows. Review, watch self-tapes, and signal pipeline approvals.
              </p>
            </div>
          </div>

          {activeApplications.length === 0 ? (
            <div className="border border-slate-100 rounded-xl p-12 text-center text-slate-400">
              No actors have applied to listed roles yet. Tip: Switch to "Actor" portal, and apply for roles!
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {(["Applied", "Maybe", "Shortlisted", "Passed"] as any[]).map((colStatus) => {
                const colApps = activeApplications.filter((app) => app.status === colStatus);

                return (
                  <div key={colStatus} className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                    <div className="flex items-center gap-2 mb-4">
                      <span
                        className={`w-3 h-3 rounded-full ${
                          colStatus === "Shortlisted"
                            ? "bg-emerald-500"
                            : colStatus === "Maybe"
                            ? "bg-amber-400"
                            : colStatus === "Passed"
                            ? "bg-rose-500"
                            : "bg-blue-500"
                        }`}
                      />
                      <h3 className="font-bold text-sm text-slate-900 uppercase">
                        {colStatus} Segment ({colApps.length})
                      </h3>
                    </div>

                    {colApps.length === 0 ? (
                      <p className="text-xs text-slate-400 italic pl-5">Empty bucket pipeline.</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {colApps.map((app) => (
                          <div
                            key={app.id}
                            className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs hover:shadow-xs transition-shadow flex flex-col gap-3"
                          >
                            <div className="flex items-center gap-3">
                              <img
                                src={app.actorPhoto}
                                alt={app.actorName}
                                className="w-11 h-11 rounded-lg object-cover border border-slate-100"
                              />
                              <div>
                                <h4 className="font-bold text-xs text-slate-950 leading-tight">
                                  {app.actorName}
                                </h4>
                                <span className="text-[10px] text-slate-400 font-medium">
                                  Applied to: <span className="text-rose-600 font-semibold">{app.roleName}</span> ({app.projectTitle})
                                </span>
                              </div>
                            </div>

                            {/* Self-Tape player selector */}
                            {app.selfTapeSubmitted ? (
                              <button
                                onClick={() => setActiveSelfTapeApp(app)}
                                className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/50 text-emerald-800 text-[10px] font-semibold p-2 rounded-lg flex items-center justify-between cursor-pointer"
                                id={`btn-view-tape-${app.id}`}
                              >
                                <span className="flex items-center gap-1">
                                  🎥 Self-Tape Upload Submitted
                                </span>
                                <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded font-bold">
                                  Play Tape
                                </span>
                              </button>
                            ) : (
                              <div className="bg-slate-50 border border-slate-100 p-2 rounded-lg text-slate-400 text-[9px] italic text-center">
                                Pending self-tape transmission.
                              </div>
                            )}

                            {/* ATS Action pipeline slider */}
                            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg mt-1 w-full shrink-0">
                              <button
                                onClick={() => updateApplicationStatus(app.id, "Shortlisted")}
                                className={`flex-1 text-[9px] font-bold py-1.5 rounded-md text-center transition-all cursor-pointer ${
                                  app.status === "Shortlisted"
                                    ? "bg-emerald-600 text-white"
                                    : "text-slate-600 hover:bg-white"
                                }`}
                                id={`btn-ats-shortlist-${app.id}`}
                              >
                                Shortlist
                              </button>
                              <button
                                onClick={() => updateApplicationStatus(app.id, "Maybe")}
                                className={`flex-1 text-[9px] font-bold py-1.5 rounded-md text-center transition-all cursor-pointer ${
                                  app.status === "Maybe"
                                    ? "bg-amber-400 text-slate-900"
                                    : "text-slate-600 hover:bg-white"
                                }`}
                                id={`btn-ats-maybe-${app.id}`}
                              >
                                Maybe
                              </button>
                              <button
                                onClick={() => updateApplicationStatus(app.id, "Passed")}
                                className={`flex-1 text-[9px] font-bold py-1.5 rounded-md text-center transition-all cursor-pointer ${
                                  app.status === "Passed"
                                    ? "bg-rose-600 text-white"
                                    : "text-slate-600 hover:bg-white"
                                }`}
                                id={`btn-ats-pass-${app.id}`}
                              >
                                Pass
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3. ACTIVE PROJECT BREAKDOWNS LISTINGS */}
      {activeTab === "projects" && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs text-left">
          <h2 className="text-lg font-bold text-slate-900 mb-2">📄 Published Casting Breakdowns</h2>
          <p className="text-xs text-slate-500 mb-6">
            Active cinematic productions, stage plays, and commercial calls monitored by regional actors.
          </p>

          {/* AI Screenplay Supervisor Ingestion tool */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-sm mb-6 border border-slate-800 flex flex-col gap-4 text-left">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-950 rounded-xl">
                <Sparkles className="w-5 h-5 text-rose-400 shrink-0" />
              </div>
              <div>
                <h3 className="font-extrabold text-white text-base tracking-tight flex items-center gap-2">
                  AI Screenplay Breakdown Ingestor
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Paste script screenplay scenes. The AI detects characters, infers ages/vibes, and auto-generates structured casting breakdowns dynamically.
                </p>
              </div>
            </div>

            <form onSubmit={handleAnalyzeScriptInput} className="flex flex-col gap-3">
              <textarea
                rows={4}
                required
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-500 font-mono focus:outline-none focus:ring-1 focus:ring-rose-500"
                placeholder={`Example scene screenplay:\n\nINT. ELYSIUM ROOM - NIGHT\nDEX (28), a cynical cyborg smuggler, stares into the matrix terminal.\nVEGA (32), the security commander, approaches cautiously with a drawn disruptor.`}
                value={scriptInputText}
                onChange={(e) => setScriptInputText(e.target.value)}
              />

              <div className="flex justify-between items-center bg-transparent border-none p-0">
                <span className="text-[10px] text-slate-400">
                  Type or paste screenplay scenes (detects characters, vibes & side script cues)
                </span>
                <button
                  type="submit"
                  disabled={isAnalyzingScript || !scriptInputText.trim()}
                  className={`text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                    isAnalyzingScript
                      ? "bg-rose-950 text-rose-300 animate-pulse"
                      : !scriptInputText.trim()
                      ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                      : "bg-rose-600 hover:bg-rose-500 text-white"
                  }`}
                >
                  {isAnalyzingScript ? "Ingesting Screenplay..." : "Breakdown Screenplay"}
                </button>
              </div>
            </form>

            {/* Ingested characters lists ready to draft */}
            {ingestedCharacters.length > 0 && (
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 mt-2 flex flex-col gap-3">
                <span className="text-[10px] font-mono uppercase font-bold text-rose-400">
                  AI Characters Detected ({ingestedCharacters.length}):
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {ingestedCharacters.map((char, index) => (
                    <div key={index} className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex flex-col gap-1.5 text-xs text-slate-300">
                      <div className="flex justify-between items-center">
                        <span className="font-extrabold text-white text-sm">{char.name}</span>
                        <span className="bg-rose-950/80 text-rose-350 px-2 py-0.5 rounded text-[10px] font-mono">
                          Age {char.ageRange}
                        </span>
                      </div>
                      <p className="text-indigo-300 font-semibold text-[10px]">Vibe: {char.vibe}</p>
                      <p className="text-slate-400 text-[11px] leading-relaxed italic">{char.description}</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {char.skills.map((s: string, skIdx: number) => (
                          <span key={skIdx} className="bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded text-[9px]">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400 shrink-0 uppercase font-bold">Import To Project:</span>
                    <select
                      className="bg-slate-850 border border-slate-700 text-xs text-white rounded-lg p-2 focus:ring-1 focus:ring-rose-500"
                      value={selectedProjectIdForIngestion}
                      onChange={(e) => setSelectedProjectIdForIngestion(e.target.value)}
                    >
                      <option value="">Select target production...</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={handleImportCharactersToProject}
                    disabled={!selectedProjectIdForIngestion}
                    className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer ${
                      selectedProjectIdForIngestion
                        ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                        : "bg-slate-800 text-slate-500 cursor-not-allowed"
                    }`}
                  >
                    Confirm Import (Appends to Breakdown Roles)
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-6">
            {projects.map((proj) => (
              <div key={proj.id} className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 flex flex-col gap-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                  <div>
                    <span className="text-[10px] bg-slate-900 text-white font-mono font-bold px-2 py-0.5 rounded uppercase">
                      {proj.type} Project
                    </span>
                    <h3 className="text-lg font-bold text-slate-950 mt-1">{proj.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">
                      Studio: <span className="font-semibold text-slate-700">{proj.productionCompany}</span>
                    </p>
                  </div>
                  <span className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-1 rounded font-bold uppercase tracking-wider">
                    {proj.status} IN TAKE
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed max-w-4xl">{proj.description}</p>

                {/* Roles inside Project */}
                <div>
                  <h4 className="font-bold text-xs uppercase tracking-wider text-rose-500 mb-3 block">
                    Breakdown Character Requirements ({proj.roles.length})
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {proj.roles.map((r) => (
                      <div key={r.id} className="bg-white border border-slate-100 p-4 rounded-xl flex flex-col gap-2 shadow-2xs">
                        <div className="flex items-center justify-between gap-2">
                          <h5 className="font-bold text-sm text-slate-950">Character: {r.name}</h5>
                          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                            {r.genderLook} | {r.characterAgeMin}-{r.characterAgeMax} Range
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
                          {r.description}
                        </p>
                        <div className="flex flex-wrap gap-1.5 mt-2 pt-2 border-t border-slate-100">
                          {r.requiredSkills.map((sk, skidx) => (
                            <span key={skidx} className="bg-slate-50 border border-slate-200 text-slate-600 text-[10px] px-2 py-0.5 rounded-sm">
                              {sk}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. LIGHTBOX CLUSTERS */}
      {activeTab === "lightboxes" && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs text-left">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Lightlists & Favorites Folders</h2>
              <p className="text-xs text-slate-500">
                Custom shared bucket lists for executive producers or investors review.
              </p>
            </div>
            <button
              onClick={() => setIsLightboxModalOpen(true)}
              className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-4 py-2.5 rounded-xl cursor-pointer"
              id="btn-open-lightbox-modal"
            >
              <Plus className="w-4 h-4" /> Create Lightlist
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {lightboxes.map((lb) => (
              <div key={lb.id} className="border border-slate-200 rounded-2xl p-5 bg-slate-50/50 flex flex-col gap-3">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h3 className="font-bold text-base text-slate-950">{lb.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">{lb.description || "Uncategorized cluster."}</p>
                  </div>
                  <span className="bg-rose-50 text-rose-600 text-xs px-2 py-1 rounded font-bold font-mono">
                    {lb.actorIds.length} Stars
                  </span>
                </div>

                {/* Listed actor headshots */}
                {lb.actorIds.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-4">No stars bookmarked inside this index. Add some via Talent search!</p>
                ) : (
                  <div className="grid grid-cols-4 gap-3 border-t border-slate-150 pt-3">
                    {lb.actorIds.map((actId) => {
                      const actObj = actors.find((a) => a.id === actId);
                      if (!actObj) return null;
                      return (
                        <div
                          key={actId}
                          onClick={() => setSelectedActorForPreview(actObj)}
                          className="relative aspect-square rounded-xl overflow-hidden cursor-pointer group border border-slate-200 shadow-2xs"
                          title={`Preview ${actObj.name}`}
                        >
                          <img
                            src={actObj.avatar || actObj.photos[0]}
                            alt={actObj.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-1.5">
                            <span className="text-[9px] font-bold text-white truncate w-full block">
                              {actObj.name}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Create Lightbox dialog form */}
          <SimpleModal
            isOpen={isLightboxModalOpen}
            onClose={() => setIsLightboxModalOpen(false)}
            title="Create Custom Favorites List"
          >
            <form onSubmit={handleAddLightboxSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">List Name</label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm"
                  placeholder="Supporting role shortlists (Neon Horizon)"
                  value={newLightboxName}
                  onChange={(e) => setNewLightboxName(e.target.value)}
                  id="input-lightbox-name"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Casting Brief description</label>
                <textarea
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm h-24"
                  placeholder="Keep track of potential character extras matching Scene 4 shoot metrics..."
                  value={newLightboxDesc}
                  onChange={(e) => setNewLightboxDesc(e.target.value)}
                  id="input-lightbox-description"
                />
              </div>

              <button
                type="submit"
                className="mt-2 w-full text-sm bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 px-4 rounded-xl cursor-pointer"
                id="btn-confirm-add-lightbox"
              >
                Inaugurate Lightbox List
              </button>
            </form>
          </SimpleModal>
        </div>
      )}

      {/* 5. AUDITION SCHEDULER */}
      {activeTab === "calendar" && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs text-left">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Casting Call Calendar</h2>
              <p className="text-xs text-slate-500">
                Setup and coordinate video conferences, face-to-face callbacks, and script rehearsals.
              </p>
            </div>
            <button
              onClick={() => setIsAudModalOpen(true)}
              className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-4 py-2.5 rounded-xl cursor-pointer"
              id="btn-open-audition-modal"
            >
              <Plus className="w-4 h-4" /> Book Audition Slot
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {auditions.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 italic">No audition slots scheduled.</p>
            ) : (
              auditions.map((aud) => (
                <div
                  key={aud.id}
                  className="border border-slate-200 bg-slate-50 p-4 rounded-xl flex flex-col md:flex-row justify-between md:items-center gap-4 text-xs"
                >
                  <div>
                    <span className="font-bold text-sm text-slate-950 block">{aud.projectTitle}</span>
                    <span className="font-medium text-slate-400 block mt-0.5">Role: {aud.roleName}</span>
                    <p className="mt-2 text-slate-700 leading-normal">
                      👤 Talent: <span className="font-semibold text-slate-950">{aud.actorName}</span>
                    </p>
                    <p className="text-slate-500 mt-1">
                      📅 Meeting: <span className="font-semibold text-slate-900">{aud.date}</span> at{" "}
                      <span className="font-semibold text-slate-900">{aud.time}</span> ({aud.durationMin} mins)
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                        aud.status === "Confirmed"
                          ? "bg-emerald-100 text-emerald-800"
                          : aud.status === "Declined"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {aud.status}
                    </span>
                    {aud.notes && (
                      <p className="text-[10px] text-slate-400 font-mono text-left max-w-xs block mt-1">
                        Memo: "{aud.notes}"
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Book Audition modal */}
          <SimpleModal
            isOpen={isAudModalOpen}
            onClose={() => setIsAudModalOpen(false)}
            title="Schedule Actor Audition callback"
          >
            <form onSubmit={handleAuditionSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Target Performer</label>
                <select
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                  value={audForm.actorId}
                  onChange={(e) => setAudForm({ ...audForm, actorId: e.target.value })}
                  id="select-aud-actor"
                >
                  <option value="">Choose Shortlisted Candidate...</option>
                  {actors.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.title.slice(0, 16)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Target Casting Role</label>
                <select
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                  value={audForm.roleId}
                  onChange={(e) => setAudForm({ ...audForm, roleId: e.target.value })}
                  id="select-aud-role"
                >
                  <option value="">Choose Casting Character Breakdown...</option>
                  {projects.flatMap((p) =>
                    p.roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.projectTitle}: Role - {r.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Date</label>
                  <input
                    type="date"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm text-slate-800"
                    value={audForm.date}
                    onChange={(e) => setAudForm({ ...audForm, date: e.target.value })}
                    id="input-aud-date"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm text-slate-800"
                    value={audForm.time}
                    onChange={(e) => setAudForm({ ...audForm, time: e.target.value })}
                    id="input-aud-time"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Duration (Mins)</label>
                <input
                  type="number"
                  min={5}
                  max={240}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm"
                  value={audForm.durationMin}
                  onChange={(e) => setAudForm({ ...audForm, durationMin: parseInt(e.target.value, 10) })}
                  id="input-aud-duration"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Casting Agenda Note</label>
                <textarea
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs h-20"
                  placeholder="Ask candidate to read courthouse scene sides. Be prepared to adapt accents."
                  value={audForm.notes}
                  onChange={(e) => setAudForm({ ...audForm, notes: e.target.value })}
                  id="input-aud-notes"
                />
              </div>

              <button
                type="submit"
                className="mt-2 w-full text-sm bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 px-4 rounded-xl shadow-xs cursor-pointer"
                id="btn-confirm-add-audition"
              >
                Transmit Audition Time slot
              </button>
            </form>
          </SimpleModal>
        </div>
      )}

      {/* 6. CASTING DESK PRIVATE CHAT */}
      {activeTab === "chat" && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden max-w-4xl mx-auto flex flex-col md:flex-row h-[550px] text-left">
          
          {/* Chats sidebar lists */}
          <div className="w-full md:w-80 border-r border-slate-100 flex flex-col shrink-0 bg-slate-50/50">
            <div className="p-4 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900">Active Talent Contacts</h3>
              <p className="text-[10px] text-slate-400">Secure Direct Message queues</p>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              {actors.map((act) => (
                <button
                  key={act.id}
                  onClick={() => setSelectedChatActorId(act.id)}
                  className={`w-full p-4 flex items-center gap-3 border-b border-slate-100 text-left transition-colors ${
                    selectedChatActorId === act.id ? "bg-white border-l-4 border-l-rose-500" : "hover:bg-white"
                  }`}
                  id={`btn-chat-sidebar-${act.id}`}
                >
                  <img src={act.avatar} alt={act.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
                  <div className="flex-1 overflow-hidden">
                    <h4 className="font-bold text-xs text-slate-900 truncate">{act.name}</h4>
                    <p className="text-[10px] text-slate-500 truncate">{act.title}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Chat Window */}
          <div className="flex-1 flex flex-col bg-slate-50">
            {(() => {
              const chatActorObj = actors.find((a) => a.id === selectedChatActorId) || actors[0];
              const threadMsgs = messages.filter((m) => m.actorId === selectedChatActorId);

              return (
                <>
                  {/* Thread Header */}
                  <div className="p-4 bg-white border-b border-slate-100 flex items-center gap-3 shrink-0">
                    <img
                      src={chatActorObj?.avatar}
                      alt={chatActorObj?.name}
                      className="w-9 h-9 rounded-full object-cover"
                    />
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">{chatActorObj?.name}</h3>
                      <span className="text-[8px] bg-indigo-100 text-indigo-800 font-extrabold px-1.5 py-0.5 rounded uppercase">
                        AGENT CONDUIT CONNECTED
                      </span>
                    </div>
                  </div>

                  {/* Message stream */}
                  <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
                    {threadMsgs.length === 0 ? (
                      <p className="text-center text-slate-400 text-xs py-12">No communication logged. Send a prompt to open dialogue.</p>
                    ) : (
                      threadMsgs.map((msg) => {
                        const isMe = msg.sender === "director";
                        return (
                          <div
                            key={msg.id}
                            className={`max-w-[75%] rounded-xl p-3.5 shadow-2xs text-sm leading-relaxed ${
                              isMe
                                ? "bg-slate-900 text-white self-end text-right rounded-br-none"
                                : "bg-white text-slate-800 self-start text-left rounded-bl-none border border-slate-100"
                            }`}
                          >
                            <p className="text-[10px] font-bold mb-1 opacity-75">
                              {msg.senderName}
                            </p>
                            <p>{msg.text}</p>
                            <span className="block text-[8px] mt-1 opacity-50 select-none text-right">
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Form Input */}
                  <form onSubmit={dispatchTabChat} className="p-3 bg-white border-t border-slate-100 shrink-0 flex gap-2">
                    <input
                      type="text"
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                      placeholder={`Draft private memo to ${chatActorObj?.name}...`}
                      value={activeChatText}
                      onChange={(e) => setActiveChatText(e.target.value)}
                      id="input-full-chat-text"
                    />
                    <button
                      type="submit"
                      className="bg-slate-900 hover:bg-slate-800 text-white p-2.5 rounded-lg shrink-0 cursor-pointer"
                      id="btn-send-full-chat"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* OVERLAY MODALS & PREVIEWS */}
      {/* ========================================================= */}

      {/* A. DIGITAL RESUME INSPECT MODAL */}
      <SimpleModal
        isOpen={selectedActorForPreview !== null}
        onClose={() => setSelectedActorForPreview(null)}
        title={`Portfolio & Digital Resume: ${selectedActorForPreview?.name}`}
      >
        {selectedActorForPreview && (
          <div className="flex flex-col gap-6 text-slate-700 text-left">
            <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start border-b border-slate-150 pb-4">
              <img
                src={selectedActorForPreview.avatar || selectedActorForPreview.photos[0]}
                alt={selectedActorForPreview.name}
                className="w-20 h-20 rounded-xl object-cover border border-slate-200"
              />
              <div className="flex-1 text-center sm:text-left">
                <h4 className="font-bold text-base text-slate-900">{selectedActorForPreview.name}</h4>
                <p className="text-xs text-rose-600 font-medium leading-tight">{selectedActorForPreview.title}</p>
                
                <div className="flex flex-wrap gap-1.5 mt-2.5 justify-center sm:justify-start">
                  <span className="bg-slate-100 text-slate-800 text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase">
                    {selectedActorForPreview.stats.unionStatus}
                  </span>
                  <span className="bg-slate-100 text-slate-700 text-[10px] px-2 py-0.5 rounded font-mono font-bold">
                    Age: {selectedActorForPreview.stats.playableAgeMin} - {selectedActorForPreview.stats.playableAgeMax}
                  </span>
                </div>
              </div>
            </div>

            {/* Stats Matrix Grid */}
            <div>
              <h5 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-2">
                Physical Attributes & Skills
              </h5>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-250/20 text-xs">
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase">Height</span>
                  <span className="font-semibold text-slate-900">
                    {selectedActorForPreview.stats.heightFt}'{selectedActorForPreview.stats.heightIn}"
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase">Eyes</span>
                  <span className="font-semibold text-slate-900">{selectedActorForPreview.stats.eyeColor}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase">Hair</span>
                  <span className="font-semibold text-slate-900">{selectedActorForPreview.stats.hairColor}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase">Body Type</span>
                  <span className="font-semibold text-slate-900">{selectedActorForPreview.stats.bodyType}</span>
                </div>
              </div>

              {/* Languages / Accents */}
              <div className="flex flex-col gap-2 mt-3 text-xs leading-normal">
                <p>
                  🗣️ <strong className="text-slate-950 text-xs text-left">Languages:</strong>{" "}
                  {selectedActorForPreview.stats.languages.join(", ")}
                </p>
                <p>
                  🎙️ <strong className="text-slate-950 text-xs text-left">Accents:</strong>{" "}
                  {selectedActorForPreview.stats.accents.join(", ")}
                </p>
                <p>
                  ⚔️ <strong className="text-slate-950 text-xs text-left">Special Skills:</strong>{" "}
                  {selectedActorForPreview.stats.specialTalents.join(", ")}
                </p>
              </div>
            </div>

            {/* Active Reel widget */}
            {selectedActorForPreview.showreels.length > 0 && (
              <div>
                <h5 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-2">Bookmarked Showreel Video</h5>
                <InteractiveReelPlayer
                  title={selectedActorForPreview.showreels[0].title}
                  url={selectedActorForPreview.showreels[0].url}
                  timestamps={selectedActorForPreview.showreels[0].timestamps}
                />
              </div>
            )}

            {/* Voice Demos */}
            {selectedActorForPreview.audioClips.length > 0 && (
              <div>
                <h5 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-2">Voice & Narration Clips</h5>
                <div className="grid grid-cols-1 gap-2.5">
                  {selectedActorForPreview.audioClips.map((clip) => (
                    <SimulatedAudioPlayer key={clip.id} title={clip.title} url={clip.url} duration={clip.duration} />
                  ))}
                </div>
              </div>
            )}

            {/* Credits Index */}
            {selectedActorForPreview.credits.length > 0 && (
              <div>
                <h5 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-2">Logged Career Credits</h5>
                <div className="border border-slate-200 rounded-xl overflow-hidden text-xs max-h-48 overflow-y-auto bg-slate-100">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-200 font-semibold uppercase text-slate-500 text-[10px]">
                        <th className="py-2 px-3 text-left">Project</th>
                        <th className="py-2 px-3 text-left">Role</th>
                        <th className="py-2 px-3 text-center">Year</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white">
                      {selectedActorForPreview.credits.map((cr) => (
                        <tr key={cr.id} className="border-b border-slate-100 text-slate-700">
                          <td className="py-1.5 px-3 font-semibold text-slate-950">{cr.project}</td>
                          <td className="py-1.5 px-3 italic">{cr.role}</td>
                          <td className="py-1.5 px-3 text-center">{cr.year}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Representation contact */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs leading-normal">
              <p className="font-bold text-slate-900 border-b border-slate-200 pb-1.5 mb-1.5">Talent Representation Contact</p>
              <p>🎭 <strong className="text-slate-950 text-xs">Agency Office:</strong> {selectedActorForPreview.representation.agency}</p>
              <p>💼 <strong className="text-slate-950 text-xs text-left">Manager Link:</strong> {selectedActorForPreview.representation.agentName}</p>
              <p>📧 <strong className="text-slate-950 text-xs text-left">Corporate Email:</strong> {selectedActorForPreview.representation.agentEmail}</p>
            </div>
          </div>
        )}
      </SimpleModal>

      {/* B. SELF-TAPE POPUP MODAL */}
      <SimpleModal
        isOpen={activeSelfTapeApp !== null}
        onClose={() => {
          setActiveSelfTapeApp(null);
          setSelfTapeTranscriptSearch("");
          setActiveSelfTapeTime("0:10");
        }}
        title={`Review Self-Tape Audition Tape`}
      >
        {activeSelfTapeApp && (
          <div className="flex flex-col gap-4 text-left">
            <p className="text-xs text-slate-500 font-medium leading-tight">
              A home-recorded audition submitted by <strong className="text-slate-900">{activeSelfTapeApp.actorName}</strong> for character <strong className="text-slate-900">{activeSelfTapeApp.roleName}</strong> in "{activeSelfTapeApp.projectTitle}".
            </p>

            {/* Simulated HTML5 Player with state mapping */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden aspect-video relative flex flex-col justify-end p-4">
              <div className="z-10 text-center py-6">
                <p className="bg-rose-950 text-rose-300 rounded font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 inline-block mx-auto mb-2.5">
                  Secure Audition Playback
                </p>
                <div className="w-12 h-12 rounded-full bg-rose-600 flex items-center justify-center mx-auto text-white shadow-md animate-pulse">
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </div>
                <p className="text-xs text-slate-300 font-bold mt-2.5">Playing submitted tape clip...</p>
              </div>

              {/* Slider Controls */}
              <div className="flex items-center gap-2 mt-4 z-10 w-full bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[9px] text-slate-400 font-mono">{activeSelfTapeTime} / 1:30</span>
                <div className="flex-1 h-1 bg-slate-805 rounded-full relative overflow-hidden">
                  <div
                    className="h-full bg-rose-500 transition-all duration-300"
                    style={{
                      width:
                        activeSelfTapeTime === "0:10"
                          ? "11%"
                          : activeSelfTapeTime === "0:25"
                          ? "27%"
                          : activeSelfTapeTime === "0:45"
                          ? "50%"
                          : activeSelfTapeTime === "1:05"
                          ? "72%"
                          : "30%",
                    }}
                  />
                </div>
              </div>

              {/* Backdrop opacity shading */}
              <div className="absolute inset-0 bg-slate-900/40 pointer-events-none" />
            </div>

            {/* Interactive Timeline Speech Transcription */}
            <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-[10px] uppercase tracking-wider text-rose-500 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> AI Speech-to-Text performance transcription
                </span>
                <p className="text-[9px] text-slate-400 font-bold uppercase">Click timestamp to jump</p>
              </div>

              <input
                type="text"
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-rose-500"
                placeholder="🔍 Search inside delivery transcripts (e.g. 'tension', 'breath')..."
                value={selfTapeTranscriptSearch}
                onChange={(e) => setSelfTapeTranscriptSearch(e.target.value)}
              />

              {activeSelfTapeApp.aiTranscript && activeSelfTapeApp.aiTranscript.length > 0 ? (
                <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
                  {activeSelfTapeApp.aiTranscript
                    .filter((line) => {
                      if (!selfTapeTranscriptSearch.trim()) return true;
                      return (
                        line.text.toLowerCase().includes(selfTapeTranscriptSearch.toLowerCase()) ||
                        line.marker.toLowerCase().includes(selfTapeTranscriptSearch.toLowerCase())
                      );
                    })
                    .map((line, idx) => {
                      const isSelected = activeSelfTapeTime === line.timestamp;
                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            setActiveSelfTapeTime(line.timestamp);
                            showTip(`Video playback jumped safety to [${line.timestamp}]`);
                          }}
                          className={`w-full text-left p-2 rounded-lg text-xs flex gap-2 border transition-all cursor-pointer ${
                            isSelected
                              ? "bg-rose-50 border-rose-300 text-rose-950 font-medium"
                              : "bg-white hover:bg-slate-100 border-slate-150 text-slate-705"
                          }`}
                        >
                          <span className={`font-mono font-bold shrink-0 text-[10px] ${isSelected ? "text-rose-600" : "text-indigo-500"}`}>
                            [{line.timestamp}]
                          </span>
                          <div className="flex-1">
                            <span className="text-slate-400 font-bold uppercase tracking-wide text-[9px] mr-1.5">
                              ({line.marker})
                            </span>
                            <span>{line.text}</span>
                          </div>
                        </button>
                      );
                    })}
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 italic text-center py-4 bg-white rounded-lg border">
                  No dialog lines indexed yet. Transcribe via candidate dashboard.
                </p>
              )}
            </div>

            {/* Quick action triage buttons directly in modal */}
            <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
              <button
                onClick={() => {
                  updateApplicationStatus(activeSelfTapeApp.id, "Shortlisted");
                  setActiveSelfTapeApp(null);
                  showTip("Candidate Approved!");
                }}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs p-2 rounded-lg text-center cursor-pointer"
              >
                👍 Approve Shorts
              </button>
              <button
                onClick={() => {
                  updateApplicationStatus(activeSelfTapeApp.id, "Maybe");
                  setActiveSelfTapeApp(null);
                  showTip("Application triaged to review pipeline.");
                }}
                className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-xs p-2 rounded-lg text-center cursor-pointer"
              >
                ★ Hold Maybe
              </button>
              <button
                onClick={() => {
                  updateApplicationStatus(activeSelfTapeApp.id, "Passed");
                  setActiveSelfTapeApp(null);
                  showTip("Triage complete.");
                }}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs p-2 rounded-lg text-center cursor-pointer"
              >
                ✕ Decline Pass
              </button>
            </div>
          </div>
        )}
      </SimpleModal>

      {/* E. AUTOMATED RECRUIT OUTREACH DIALOG OVERLAY */}
      <SimpleModal
        isOpen={outreachActor !== null && outreachRole !== null}
        onClose={() => {
          setOutreachActor(null);
          setOutreachRole(null);
          setOutreachText("");
        }}
        title={`Automated Casting Callback Outreach`}
      >
        <form onSubmit={dispatchOutreachMessage} className="flex flex-col gap-4 text-left text-xs text-slate-700">
          <p className="text-xs leading-relaxed text-slate-500 bg-transparent border-none p-0 inline">
            Confirm and draft personalized casting invitations based on AI-calculated compatibility matrices with <strong className="text-slate-900">{outreachActor?.name}</strong>.
          </p>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Invitation message letter:</label>
            <textarea
              required
              rows={8}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 font-mono leading-relaxed focus:bg-white"
              value={outreachText}
              onChange={(e) => setOutreachText(e.target.value)}
              id="input-ai-outreach-message"
            />
          </div>

          <div className="bg-rose-50 text-rose-800 p-3 rounded-lg text-[10px] uppercase font-bold tracking-tight">
            📢 Custom script audition sides for "{outreachRole?.name}" will be pre-loaded and auto-sent!
          </div>

          <button
            type="submit"
            className="w-full text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white p-2.5 rounded-xl transition-colors cursor-pointer"
            id="btn-confirm-outreach"
          >
            Confirm & Dispatch Outreach Connection
          </button>
        </form>
      </SimpleModal>

      {/* C. QUICK DIALOG CONDUIT MESSAGE OVERLAY */}
      <SimpleModal
        isOpen={activeChatActorId !== null}
        onClose={() => setActiveChatActorId(null)}
        title="Direct Agent Contact"
      >
        <form onSubmit={dispatchQuickChat} className="flex flex-col gap-4">
          <p className="text-xs text-slate-500 leading-snug">
            Draft a private communication memo directly routing details to target manager's office.
          </p>
          <div>
            <textarea
              required
              rows={4}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:bg-white"
              placeholder="Hi, we loved your showreel and would like to invite you to prepare the attached Scene 4 sides..."
              value={quickChatText}
              onChange={(e) => setQuickChatText(e.target.value)}
              id="input-quick-chat-text"
            />
          </div>
          <button
            type="submit"
            className="w-full text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white p-2.5 rounded-xl transition-colors cursor-pointer"
            id="btn-confirm-quick-message"
          >
            Transmit Secure Message
          </button>
        </form>
      </SimpleModal>

      {/* D. PUBLISH CASTING PROJECT BREAKDOWNS DIALOG OVERLAY */}
      <SimpleModal
        isOpen={isProjModalOpen}
        onClose={() => setIsProjModalOpen(false)}
        title="Publish casting breakdown"
      >
        <form onSubmit={handleCreateProject} className="flex flex-col gap-4 text-xs text-slate-700">
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Production Title</label>
            <input
              type="text"
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2"
              placeholder="Neon Horizon (Indie Feature)"
              value={projForm.title}
              onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
              id="input-proj-title"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Casting Agency Type</label>
              <select
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800"
                value={projForm.type}
                onChange={(e) => setProjForm({ ...projForm, type: e.target.value as any })}
                id="select-proj-type"
              >
                <option value="Film">Film & Features</option>
                <option value="TV">Television / Streaming</option>
                <option value="Theater">Theater / Stage</option>
                <option value="Commercial">Commercial Advert</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Studio / Co.</label>
              <input
                type="text"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2"
                placeholder="Warner Bros / Slate Pictures"
                value={projForm.productionCompany}
                onChange={(e) => setProjForm({ ...projForm, productionCompany: e.target.value })}
                id="input-proj-productionCompany"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Casting Brief description</label>
            <textarea
              required
              rows={2}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 h-16"
              placeholder="An underground sci-fi drama shooting in Oregon starting late July..."
              value={projForm.description}
              onChange={(e) => setProjForm({ ...projForm, description: e.target.value })}
              id="input-proj-description"
            />
          </div>

          {/* Setup Character Roles Breakdowns */}
          <div className="border-t border-slate-200/60 pt-4 mt-2">
            <h5 className="font-bold text-xs uppercase tracking-wider text-rose-500 mb-2">Configure Character Breakdown Specs</h5>
            
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">Character Name</label>
                  <input
                    type="text"
                    className="w-full bg-white border border-slate-200 rounded p-1.5 text-xs"
                    placeholder="John / Margaret"
                    value={roleForm.name}
                    onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
                    id="input-role-name"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">Gender look</label>
                  <select
                    className="w-full bg-white border border-slate-200 rounded p-1.5 text-xs"
                    value={roleForm.genderLook}
                    onChange={(e) => setRoleForm({ ...roleForm, genderLook: e.target.value as any })}
                    id="select-role-gender"
                  >
                    <option value="Any">Any Gender look</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-Binary">Non-Binary</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">Min Character Age</label>
                  <input
                    type="number"
                    className="w-full bg-white border border-slate-200 rounded p-1"
                    value={roleForm.characterAgeMin}
                    onChange={(e) => setRoleForm({ ...roleForm, characterAgeMin: parseInt(e.target.value, 10) })}
                    id="input-role-characterAgeMin"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">Max Character Age</label>
                  <input
                    type="number"
                    className="w-full bg-white border border-slate-200 rounded p-1"
                    value={roleForm.characterAgeMax}
                    onChange={(e) => setRoleForm({ ...roleForm, characterAgeMax: parseInt(e.target.value, 10) })}
                    id="input-role-characterAgeMax"
                  />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">Role Character description</label>
                <textarea
                  className="w-full bg-white border border-slate-200 rounded p-1.5 text-xs h-12"
                  placeholder="The dramatic lead, tense, carrying a heavy burden..."
                  value={roleForm.description}
                  onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
                  id="input-role-description"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">Skills required (comma list)</label>
                <input
                  type="text"
                  className="w-full bg-white border border-slate-200 rounded p-1.5 text-xs"
                  placeholder="Stage Combat, Martial Arts, French"
                  value={roleForm.requiredSkills}
                  onChange={(e) => setRoleForm({ ...roleForm, requiredSkills: e.target.value })}
                  id="input-role-skills"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">Brief script sides excerpt</label>
                <textarea
                  className="w-full bg-white border border-slate-200 rounded p-1.5 text-xs font-mono h-12"
                  placeholder="JOHN\nWait, don't walk out yet..."
                  value={roleForm.attachedSides}
                  onChange={(e) => setRoleForm({ ...roleForm, attachedSides: e.target.value })}
                  id="input-role-sides"
                />
              </div>

              <button
                type="button"
                onClick={pushRoleToStack}
                className="bg-slate-900 text-white hover:bg-slate-800 font-bold p-1.5 rounded text-xs flex items-center justify-center gap-1.5 cursor-pointer leading-none"
              >
                <PlusCircle className="w-4.5 h-4.5 text-pink-500" /> Save Breakdown Specifics ({createdRolesStack.length} current)
              </button>
            </div>
          </div>

          {/* Added roles list preview */}
          {createdRolesStack.length > 0 && (
            <div className="border border-slate-200/50 p-2.5 rounded-lg bg-pink-50/20">
              <span className="text-[10px] font-bold uppercase tracking-wide text-rose-500">Breakdown Roles Queue:</span>
              <ul className="list-disc list-inside mt-1 font-semibold leading-normal">
                {createdRolesStack.map((cr, idx) => (
                  <li key={idx} className="text-slate-900 border-b border-white/40 pb-1">
                    {cr.name} ({cr.genderLook}) - Playable range {cr.characterAgeMin} - {cr.characterAgeMax}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            type="submit"
            className="mt-2 w-full text-sm bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 px-4 rounded-xl cursor-pointer"
            id="btn-confirm-publish-project"
          >
            Publish breakdowns
          </button>
        </form>
      </SimpleModal>
    </div>
  );
};
