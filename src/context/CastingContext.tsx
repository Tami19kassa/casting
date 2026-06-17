/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import {
  ActorProfile,
  Project,
  Role,
  Application,
  Message,
  Lightbox,
  AuditionSession,
  Credit,
  Showreel,
  AudioClip,
  ActorStats
} from "../types";

export interface DBOptions {
  userTypes: { id: string; label: string; icon: string }[];
  regions: string[];
  subCities: string[];
  languages: string[];
}

interface CastingContextType {
  role: "actor" | "director";
  setRole: (role: "actor" | "director") => void;
  currentActorId: string;
  setCurrentActorId: (id: string) => void;
  actors: ActorProfile[];
  projects: Project[];
  applications: Application[];
  messages: Message[];
  lightboxes: Lightbox[];
  auditions: AuditionSession[];
  isLoading: boolean;
  options: DBOptions;
  
  // Actor Actions
  createActor: (profileData: Pick<ActorProfile, "name" | "email"> & { avatar?: string; phone?: string; region?: string; subCity?: string; languages?: string[]; playableAgeMin?: number; playableAgeMax?: number; specialTalents?: string[] }) => void;
  updateProfile: (profile: Partial<ActorProfile>) => void;
  updateStats: (stats: ActorStats) => void;
  addCredit: (credit: Omit<Credit, "id">) => void;
  deleteCredit: (creditId: string) => void;
  addPhoto: (url: string) => void;
  deletePhoto: (url: string) => void;
  addShowreel: (showreel: Omit<Showreel, "id">) => void;
  deleteShowreel: (id: string) => void;
  addAudioClip: (clip: Omit<AudioClip, "id">) => void;
  deleteAudioClip: (id: string) => void;
  applyForRole: (roleId: string, projectId: string, selfTapeUrl?: string) => void;
  submitSelfTape: (applicationId: string, url: string, transcript?: { timestamp: string; marker: string; text: string }[]) => void;
  updateApplicationTranscript: (applicationId: string, transcript: { timestamp: string; marker: string; text: string }[]) => void;
  addProjectWithRoles: (projectObj: Project) => void;
  addRolesToProject: (projectId: string, roles: Role[]) => void;
  
  // Director Actions
  createProject: (project: Omit<Project, "id" | "roles">, roles: Omit<Role, "id" | "projectId" | "projectTitle">[]) => void;
  updateApplicationStatus: (id: string, status: "Applied" | "Maybe" | "Shortlisted" | "Passed") => void;
  sendChatMessage: (actorId: string, text: string, sender: "actor" | "director") => void;
  createLightbox: (name: string, description: string) => void;
  toggleActorInLightbox: (lightboxId: string, actorId: string) => void;
  scheduleAudition: (session: Omit<AuditionSession, "id">) => void;
  updateAuditionStatus: (id: string, status: "Scheduled" | "Confirmed" | "Completed" | "Declined") => void;
  
  dbStatus?: { isConnected: boolean; host: string; database: string; mode: string } | null;
  refreshDbStatus?: () => void;
}

const CastingContext = createContext<CastingContextType | undefined>(undefined);

// Seeds
const SEED_ACTORS: ActorProfile[] = [
  {
    id: "actor-1",
    name: "Marcus Vance",
    title: "Screen, Stage & Voice Talent",
    email: "marcus.vance@agency.com",
    phone: "+1 (555) 321-7890",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300&h=300",
    photos: [
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=500&h=600",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=500&h=600",
      "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=500&h=600"
    ],
    showreels: [
      {
        id: "reel-1",
        title: "Dramatic Reel 2026",
        url: "https://www.w3schools.com/html/mov_bbb.mp4",
        timestamps: [
          { time: "0:05", note: "Opening monologue in courtroom drama" },
          { time: "0:45", note: "Climactic argument scene" }
        ]
      }
    ],
    audioClips: [
      {
        id: "audio-1",
        title: "Commercial Voiceover Demo",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        duration: "1:02"
      },
      {
        id: "audio-2",
        title: "Video Game Companion Voice",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
        duration: "0:45"
      }
    ],
    stats: {
      playableAgeMin: 28,
      playableAgeMax: 38,
      heightFt: 6,
      heightIn: 1,
      eyeColor: "Hazel",
      hairColor: "Dark Brown",
      bodyType: "Athletic",
      ethnicity: "Multiracial / Black",
      unionStatus: "SAG-AFTRA",
      languages: ["English (Native)", "Spanish (Conversational)"],
      accents: ["General American", "Received Pronunciation (RP)", "Southern US"],
      specialTalents: ["Martial Arts (Belt in Krav Maga)", "Stage Combat", "Baritone Vocal Range", "Motorcycle License"]
    },
    credits: [
      {
        id: "cr-1",
        category: "Film",
        project: "Under the Concrete Canopy",
        role: "Officer Miller (Supporting)",
        director: "Julian Mendes",
        productionCo: "Starlight Indie Pictures",
        year: "2025"
      },
      {
        id: "cr-2",
        category: "TV",
        project: "District 9 Corridor",
        role: "Kaelen (Guest Star - Ep 104 & 105)",
        director: "Sarah Lindqvist",
        productionCo: "Neon Stream Inc.",
        year: "2024"
      },
      {
        id: "cr-3",
        category: "Theater",
        project: "Hamlet",
        role: "Laertes",
        director: "Charles Vance",
        productionCo: "Oak City Repertory",
        year: "2023"
      }
    ],
    representation: {
      agency: "Apex Talent Group",
      agentName: "Sarah Stone",
      agentEmail: "sstone@apextalent.com",
      agentPhone: "+1 (555) 999-5231"
    }
  },
  {
    id: "actor-2",
    name: "Clara Tremblay",
    title: "Classical Actress & Physical Performer",
    email: "clara.tremblay@gmail.com",
    phone: "+1 (555) 762-9844",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=300&h=300",
    photos: [
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=500&h=600",
      "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=500&h=600"
    ],
    showreels: [
      {
        id: "reel-2",
        title: "Action & Comedy Reel",
        url: "https://www.w3schools.com/html/mov_bbb.mp4",
        timestamps: [
          { time: "0:12", note: "Physical comedy audition cut" },
          { time: "0:38", note: "Sword combat sequence" }
        ]
      }
    ],
    audioClips: [
      {
        id: "audio-3",
        title: "Audiobook Narration Demo",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
        duration: "1:30"
      }
    ],
    stats: {
      playableAgeMin: 22,
      playableAgeMax: 30,
      heightFt: 5,
      heightIn: 6,
      eyeColor: "Green",
      hairColor: "Red / Auburn",
      bodyType: "Slender",
      ethnicity: "Caucasian",
      unionStatus: "AEA (Equity)",
      languages: ["English (Native)", "French (Fluent)"],
      accents: ["French Accent", "Mid-Atlantic", "Irish Accent"],
      specialTalents: ["Classical Violin", "Ballet & Contemporary Dance", "Fencing", "Acrobatics"]
    },
    credits: [
      {
        id: "cr-4",
        category: "Theater",
        project: "The Tempest",
        role: "Miranda",
        director: "Elena Rostova",
        productionCo: "Royal Shakespeare Ensemble",
        year: "2025"
      },
      {
        id: "cr-5",
        category: "Film",
        project: "Shattered Chateau",
        role: "Adelle (Lead)",
        director: "Francois Dupont",
        productionCo: "CineGallic Films",
        year: "2024"
      }
    ],
    representation: {
      agency: "Global Talent Partners",
      agentName: "Arthur Sterling",
      agentEmail: "asterling@globaltalent.com",
      agentPhone: "+1 (555) 443-1200"
    }
  },
  {
    id: "actor-3",
    name: "Yuki Tanaka",
    title: "Film, Musical & Commercial Talents",
    email: "yuki.tanaka@talent.co.jp",
    phone: "+1 (555) 888-2342",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=300&h=300",
    photos: [
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=500&h=600",
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=500&h=600"
    ],
    showreels: [],
    audioClips: [
      {
        id: "audio-4",
        title: "Singing Showcase (Musical)",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
        duration: "2:10"
      }
    ],
    stats: {
      playableAgeMin: 25,
      playableAgeMax: 35,
      heightFt: 5,
      heightIn: 9,
      eyeColor: "Dark Brown",
      hairColor: "Black",
      bodyType: "Average",
      ethnicity: "Asian / East Asian",
      unionStatus: "SAG-Eligible",
      languages: ["English (Fluent)", "Japanese (Native)"],
      accents: ["Japanese Accent", "California/West Coast"],
      specialTalents: ["Tenor Vocals", "Hip-hop Dancing", "Skateboarding", "Acoustic Guitar"]
    },
    credits: [
      {
        id: "cr-6",
        category: "Commercials",
        project: "Chrono Watch Campaign",
        role: "Main Athlete",
        director: "Kenji Sato",
        productionCo: "Tokyo AD Agency",
        year: "2026"
      },
      {
        id: "cr-7",
        category: "Film",
        project: "Neon Shadows",
        role: "Kenji (Supporting)",
        director: "Ridley Scott Jr.",
        productionCo: "MegaCorp Cinematic",
        year: "2025"
      }
    ],
    representation: {
      agency: "NextGen Management",
      agentName: "Miki Takahashi",
      agentEmail: "miki@nextgenmgmt.com",
      agentPhone: "+1 (555) 753-9510"
    }
  }
];

const SEED_PROJECTS: Project[] = [
  {
    id: "proj-1",
    title: "Neon Horizon",
    type: "Film",
    description: "A cyberpunk noir indie feature film set in a subterranean city. Explores themes of corporate AI dependency, high-tech hacking, and human rediscovery in a world without organic sunlight.",
    productionCompany: "Elysium Creative Films",
    castingDirector: "Jordan Kael",
    status: "Active",
    roles: [
      {
        id: "role-1",
        projectId: "proj-1",
        projectTitle: "Neon Horizon",
        name: "Dex",
        characterAgeMin: 28,
        characterAgeMax: 38,
        genderLook: "Male",
        description: "A cynical, streetwise cyber-detective searching for a missing synthetic programmer. Must have a rugged, world-weary appeal, strong dramatic capacity, and physical presence for light stunt coordination.",
        requiredSkills: ["Martial Arts", "Stage Combat"],
        attachedSides: "SCENE 4 - OUTSIDE THE NEON CLUB\n\nDEX stands beneath the dripping coolant vents, collar turned up against the synthetic drizzle.\n\nDEX\n(gritty voice)\nYou told me the server was wiped. But directories don't lie, Vega.\n\nVEGA\n(from shadows)\nThey do when they're coded by ghosts."
      },
      {
        id: "role-2",
        projectId: "proj-1",
        projectTitle: "Neon Horizon",
        name: "Vega",
        characterAgeMin: 22,
        characterAgeMax: 30,
        genderLook: "Female",
        description: "An eccentric console operator and smuggler who deals in outdated floppy disks and holographic records. Fast-talking, quick-thinking, and deeply protective of her secret archive.",
        requiredSkills: ["Acrobatics", "French Accent"],
        attachedSides: "SCENE 4 - VEGA'S ARCHIVE LAB\n\nVEGA shuffles small glass capacitors on a metallic counter. She doesn't look at DEX.\n\nVEGA\nIf they find out you came here, they won't just disconnect me. They'll de-compile my entire sector.\n\nDEX\nThen tell me what was on that data crystal."
      }
    ]
  },
  {
    id: "proj-2",
    title: "The Glass Garden",
    type: "Theater",
    description: "A poignant, dialogue-driven contemporary stage drama centering around a multi-generational family estate under foreclosure, and the secrets buried in their prized botanical conservatory.",
    productionCompany: "Metropolitan Playhouse",
    castingDirector: "Julian Mendes",
    status: "Active",
    roles: [
      {
        id: "role-3",
        projectId: "proj-2",
        projectTitle: "The Glass Garden",
        name: "Sebastian",
        characterAgeMin: 25,
        characterAgeMax: 35,
        genderLook: "Any",
        description: "The estranged sibling who returns with an acoustic guitar and a briefcase of legal documents. Needs classical poise, capability of playing a musical instrument, and great verbal agility for long theatrical monologues.",
        requiredSkills: ["Acoustic Guitar", "Classical Violin"],
        attachedSides: "ACT II, SCENE 1 - INNER SANCTUM\n\nSEBASTIAN strokes the dusty palm leaves.\n\nSEBASTIAN\nFather didn't build this greenhouse to grow orchids, Clara. He built it to lock out the sound of the traffic. To pretend that the concrete hadn't already reached our boundary stone. Look around."
      }
    ]
  }
];

const SEED_APPLICATIONS: Application[] = [
  {
    id: "app-1",
    actorId: "actor-1",
    actorName: "Marcus Vance",
    actorPhoto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300&h=300",
    projectId: "proj-1",
    roleId: "role-1",
    roleName: "Dex",
    projectTitle: "Neon Horizon",
    status: "Shortlisted",
    appliedDate: "2026-06-12",
    selfTapeUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    selfTapeSubmitted: true
  },
  {
    id: "app-2",
    actorId: "actor-2",
    actorName: "Clara Tremblay",
    actorPhoto: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=300&h=300",
    projectId: "proj-1",
    roleId: "role-2",
    roleName: "Vega",
    projectTitle: "Neon Horizon",
    status: "Applied",
    appliedDate: "2026-06-14"
  }
];

const SEED_MESSAGES: Message[] = [
  {
    id: "msg-1",
    sender: "director",
    senderName: "Jordan Kael (Casting Director)",
    actorId: "actor-1",
    text: "Hi Marcus, thank you for your incredible reel! Your dramatic delivery in the courtroom clip is exactly the tone we're seeking for Dex. I have shortlisted you and attached the sides for Project 'Neon Horizon.' Let me know if you can record a self-tape by this Thursday.",
    timestamp: "2026-06-13T14:30:00Z",
    read: true
  },
  {
    id: "msg-2",
    sender: "actor",
    senderName: "Marcus Vance",
    actorId: "actor-1",
    text: "Hi Jordan! Thank you so much for reaching out. I'm incredibly excited about Neon Horizon—this role of Dex resonates deeply with me. I have just recorded the self-tape script you attached and submitted it directly to the dashboard. Looking forward to your thoughts!",
    timestamp: "2026-06-14T09:15:00Z",
    read: true
  },
  {
    id: "msg-3",
    sender: "director",
    senderName: "Jordan Kael (Casting Director)",
    actorId: "actor-1",
    text: "Wow Marcus, that was exceptionally fast. Watching your tape now—the posture and delivery are stellar! Let's schedule an audition. Feel free to pick a time slot in the calendar drawer.",
    timestamp: "2026-06-14T11:45:00Z",
    read: false
  }
];

const SEED_AUDITIONS: AuditionSession[] = [
  {
    id: "aud-1",
    actorId: "actor-1",
    actorName: "Marcus Vance",
    roleId: "role-1",
    roleName: "Dex",
    projectTitle: "Neon Horizon",
    date: "2026-06-18",
    time: "10:30",
    durationMin: 30,
    notes: "Zoom callbacks. Be prepared to run scene 4 twice, once adjusting for a colder, more menacing subtext.",
    status: "Confirmed",
    sidesAttached: "SCENE 4 - OUTSIDE THE NEON CLUB\n\nDEX stands beneath the dripping vents..."
  }
];

const SEED_LIGHTBOXES: Lightbox[] = [
  {
    id: "lb-1",
    name: "Shortlist for Dex (Neon Horizon)",
    description: "Actors who have the physical presence and dramatic grit for the lead detective role.",
    actorIds: ["actor-1"]
  },
  {
    id: "lb-2",
    name: "Performers with Musical Skills",
    description: "Actors who can play acoustic guitar or classical instruments on stage.",
    actorIds: ["actor-2", "actor-3"]
  }
];

export const CastingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<"actor" | "director">(() => {
    return (localStorage.getItem("cast_role") as "actor" | "director") || "actor";
  });

  const [currentActorId, setCurrentActorId] = useState<string>("actor-1");

  const [actors, setActors] = useState<ActorProfile[]>(() => {
    const data = localStorage.getItem("cast_actors");
    return data ? JSON.parse(data) : SEED_ACTORS;
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    const data = localStorage.getItem("cast_projects");
    return data ? JSON.parse(data) : SEED_PROJECTS;
  });

  const [applications, setApplications] = useState<Application[]>(() => {
    const data = localStorage.getItem("cast_applications");
    return data ? JSON.parse(data) : SEED_APPLICATIONS;
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    const data = localStorage.getItem("cast_messages");
    return data ? JSON.parse(data) : SEED_MESSAGES;
  });

  const [lightboxes, setLightboxes] = useState<Lightbox[]>(() => {
    const data = localStorage.getItem("cast_lightboxes");
    return data ? JSON.parse(data) : SEED_LIGHTBOXES;
  });

  const [auditions, setAuditions] = useState<AuditionSession[]>(() => {
    const data = localStorage.getItem("cast_auditions");
    return data ? JSON.parse(data) : SEED_AUDITIONS;
  });

  const [dbStatus, setDbStatus] = useState<{ isConnected: boolean; host: string; database: string; mode: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [options, setOptions] = useState<DBOptions>({
    userTypes: [
      { id: "actor", label: "Represented Actor", icon: "User" },
      { id: "director", label: "Casting Director", icon: "Building" }
    ],
    regions: ["Addis Ababa", "Hawassa", "Adama", "Bahir Dar", "Dire Dawa", "Jimma", "Mekelle", "Gondar"],
    subCities: ["Bole", "Kirkos", "Yeka", "Arada", "Lideta", "Nifas Silk-Lafto", "Gullele", "Addis Ketema", "Kolfe Keranio", "Akaki Kality"],
    languages: ["Amharic", "Afaan Oromoo", "Tigrinya", "Somali", "Sidama", "Wolaytta", "Gurage", "English"]
  });

  const fetchDbStatus = async () => {
    try {
      const res = await fetch("/api/db/status");
      const data = await res.json();
      setDbStatus(data);
    } catch (e) {
      console.error("Error fetching database connection indicator:", e);
    }
  };

  const isInitialLoadRef = useRef(true);

  // Fetch full state from TiDB on mount
  useEffect(() => {
    const loadStateFromApi = async () => {
      setIsLoading(true);
      try {
        await fetchDbStatus();
        
        // Fetch dynamic options directly from the database layer
        try {
          const optionsRes = await fetch("/api/options");
          const optionsData = await optionsRes.json();
          if (optionsData && optionsData.subCities) {
            setOptions(optionsData);
          }
        } catch (optionsErr) {
          console.error("Failed to load options from DB, keeping default schema:", optionsErr);
        }

        const res = await fetch("/api/db/load");
        const data = await res.json();
        if (data && (data.status === "success" || data.status === "fallback")) {
          console.log("CastingProvider: Sourced state from backup database server:", data);
          if (data.actors) setActors(data.actors);
          if (data.projects) setProjects(data.projects);
          if (data.applications) setApplications(data.applications);
          if (data.messages) setMessages(data.messages);
          if (data.lightboxes) setLightboxes(data.lightboxes);
          if (data.auditions) setAuditions(data.auditions);
        }
      } catch (err) {
        console.error("CastingProvider Warning: Couldn't sync to TiDB Cloud starting backup.", err);
      } finally {
        isInitialLoadRef.current = false;
        setIsLoading(false);
      }
    };
    loadStateFromApi();
  }, []);

  const syncToServer = async (payload: any) => {
    if (isInitialLoadRef.current) return;
    try {
      await fetch("/api/db/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.error("CastingProvider Warning: Couldn't sync update state to TiDB Cloud:", err);
    }
  };

  useEffect(() => {
    localStorage.setItem("cast_role", role);
  }, [role]);

  useEffect(() => {
    localStorage.setItem("cast_actors", JSON.stringify(actors));
    syncToServer({ actors });
  }, [actors]);

  useEffect(() => {
    localStorage.setItem("cast_projects", JSON.stringify(projects));
    syncToServer({ projects });
  }, [projects]);

  useEffect(() => {
    localStorage.setItem("cast_applications", JSON.stringify(applications));
    syncToServer({ applications });
  }, [applications]);

  useEffect(() => {
    localStorage.setItem("cast_messages", JSON.stringify(messages));
    syncToServer({ messages });
  }, [messages]);

  useEffect(() => {
    localStorage.setItem("cast_lightboxes", JSON.stringify(lightboxes));
    syncToServer({ lightboxes });
  }, [lightboxes]);

  useEffect(() => {
    localStorage.setItem("cast_auditions", JSON.stringify(auditions));
    syncToServer({ auditions });
  }, [auditions]);

  // Actor Actions
  const createActor = (profileData: Pick<ActorProfile, "name" | "email"> & { avatar?: string; phone?: string; region?: string; subCity?: string; languages?: string[]; playableAgeMin?: number; playableAgeMax?: number; specialTalents?: string[] }) => {
    const newActorId = `actor-${Date.now()}`;
    const newActor: ActorProfile = {
      id: newActorId,
      name: profileData.name,
      title: "New Talent Profile",
      email: profileData.email,
      phone: profileData.phone || "",
      avatar: profileData.avatar || "https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=300&h=300",
      photos: [],
      showreels: [],
      audioClips: [],
      stats: {
        playableAgeMin: profileData.playableAgeMin ?? 18,
        playableAgeMax: profileData.playableAgeMax ?? 25,
        heightFt: 5,
        heightIn: 8,
        eyeColor: "Brown",
        hairColor: "Black",
        bodyType: "Average",
        ethnicity: "Ethiopian",
        unionStatus: "Non-Union",
        languages: profileData.languages || ["Amharic"],
        accents: ["Ethiopian Accent"],
        specialTalents: profileData.specialTalents || [],
        region: profileData.region || "Addis Ababa",
        subCity: profileData.subCity || "Bole"
      },
      credits: [],
      representation: {
        agency: "",
        agentName: "",
        agentEmail: "",
        agentPhone: ""
      }
    };
    setActors((prev) => [...prev, newActor]);
    setCurrentActorId(newActorId);
  };

  const updateProfile = (profileData: Partial<ActorProfile>) => {
    setActors((prev) =>
      prev.map((act) =>
        act.id === currentActorId ? { ...act, ...profileData } : act
      )
    );
  };

  const updateStats = (statsData: ActorStats) => {
    setActors((prev) =>
      prev.map((act) =>
        act.id === currentActorId ? { ...act, stats: statsData } : act
      )
    );
  };

  const addCredit = (newCredit: Omit<Credit, "id">) => {
    const creditId = `credit-${Date.now()}`;
    setActors((prev) =>
      prev.map((act) => {
        if (act.id === currentActorId) {
          return {
            ...act,
            credits: [...act.credits, { id: creditId, ...newCredit }]
          };
        }
        return act;
      })
    );
  };

  const deleteCredit = (creditId: string) => {
    setActors((prev) =>
      prev.map((act) => {
        if (act.id === currentActorId) {
          return {
            ...act,
            credits: act.credits.filter((cr) => cr.id !== creditId)
          };
        }
        return act;
      })
    );
  };

  const addPhoto = (url: string) => {
    setActors((prev) =>
      prev.map((act) => {
        if (act.id === currentActorId) {
          return {
            ...act,
            photos: [...act.photos, url]
          };
        }
        return act;
      })
    );
  };

  const deletePhoto = (url: string) => {
    setActors((prev) =>
      prev.map((act) => {
        if (act.id === currentActorId) {
          // If deleted photo is avatar/main, pick another if available
          let nextAvatar = act.avatar;
          if (act.avatar === url) {
            const index = act.photos.indexOf(url);
            const remaining = act.photos.filter((ph) => ph !== url);
            nextAvatar = remaining[0] || "";
          }
          return {
            ...act,
            avatar: nextAvatar,
            photos: act.photos.filter((ph) => ph !== url)
          };
        }
        return act;
      })
    );
  };

  const addShowreel = (wheel: Omit<Showreel, "id">) => {
    const reelId = `reel-${Date.now()}`;
    setActors((prev) =>
      prev.map((act) => {
        if (act.id === currentActorId) {
          return {
            ...act,
            showreels: [...act.showreels, { id: reelId, ...wheel }]
          };
        }
        return act;
      })
    );
  };

  const deleteShowreel = (id: string) => {
    setActors((prev) =>
      prev.map((act) => {
        if (act.id === currentActorId) {
          return {
            ...act,
            showreels: act.showreels.filter((reel) => reel.id !== id)
          };
        }
        return act;
      })
    );
  };

  const addAudioClip = (clip: Omit<AudioClip, "id">) => {
    const clipId = `audio-${Date.now()}`;
    setActors((prev) =>
      prev.map((act) => {
        if (act.id === currentActorId) {
          return {
            ...act,
            audioClips: [...act.audioClips, { id: clipId, ...clip }]
          };
        }
        return act;
      })
    );
  };

  const deleteAudioClip = (id: string) => {
    setActors((prev) =>
      prev.map((act) => {
        if (act.id === currentActorId) {
          return {
            ...act,
            audioClips: act.audioClips.filter((audio) => audio.id !== id)
          };
        }
        return act;
      })
    );
  };

  const applyForRole = (roleId: string, projectId: string, selfTapeUrl?: string) => {
    const actor = actors.find((a) => a.id === currentActorId);
    if (!actor) return;

    // Check if already applied
    const exists = applications.find(
      (app) => app.actorId === currentActorId && app.roleId === roleId
    );
    if (exists) return;

    const project = projects.find((p) => p.id === projectId);
    const roleObj = project?.roles.find((r) => r.id === roleId);

    const newApp: Application = {
      id: `app-${Date.now()}`,
      actorId: currentActorId,
      actorName: actor.name,
      actorPhoto: actor.avatar || actor.photos[0],
      projectId,
      roleId,
      roleName: roleObj?.name || "Unspecified Role",
      projectTitle: project?.title || "Unspecified Project",
      status: "Applied",
      appliedDate: new Date().toISOString().split("T")[0],
      selfTapeUrl: selfTapeUrl || undefined,
      selfTapeSubmitted: !!selfTapeUrl
    };

    setApplications((prev) => [newApp, ...prev]);

    // Send automated log/notification message
    const autoMsg: Message = {
      id: `msg-auto-${Date.now()}`,
      sender: "actor",
      senderName: actor.name,
      actorId: currentActorId,
      text: `Applied for the role of ${newApp.roleName} in "${newApp.projectTitle}". Let's start the dialogue!`,
      timestamp: new Date().toISOString(),
      read: false
    };
    setMessages((prev) => [...prev, autoMsg]);
  };

  const submitSelfTape = (
    applicationId: string,
    url: string,
    transcript?: { timestamp: string; marker: string; text: string }[]
  ) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === applicationId
          ? {
              ...app,
              selfTapeUrl: url,
              selfTapeSubmitted: true,
              ...(transcript ? { aiTranscript: transcript } : {}),
            }
          : app
      )
    );

    // Notify director via message
    const appObj = applications.find((app) => app.id === applicationId);
    if (appObj) {
      const actor = actors.find((a) => a.id === appObj.actorId);
      const msg: Message = {
        id: `msg-self-${Date.now()}`,
        sender: "actor",
        senderName: actor?.name || "Actor",
        actorId: appObj.actorId,
        text: `Submitted a self-tape for "${appObj.roleName}" in "${appObj.projectTitle}". Link: ${url}`,
        timestamp: new Date().toISOString(),
        read: false
      };
      setMessages((prev) => [...prev, msg]);
    }
  };

  const updateApplicationTranscript = (
    applicationId: string,
    transcript: { timestamp: string; marker: string; text: string }[]
  ) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === applicationId ? { ...app, aiTranscript: transcript } : app
      )
    );
  };

  const addProjectWithRoles = (projectObj: Project) => {
    setProjects((prev) => [projectObj, ...prev]);
  };

  const addRolesToProject = (projectId: string, roles: Role[]) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, roles: [...p.roles, ...roles] } : p))
    );
  };

  // Director Actions
  const createProject = (
    projInfo: Omit<Project, "id" | "roles">,
    rolesInfo: Omit<Role, "id" | "projectId" | "projectTitle">[]
  ) => {
    const projectId = `proj-${Date.now()}`;
    const projectTitle = projInfo.title;

    const formattedRoles: Role[] = rolesInfo.map((r, idx) => ({
      id: `role-${Date.now()}-${idx}`,
      projectId,
      projectTitle,
      ...r
    }));

    const newProject: Project = {
      id: projectId,
      ...projInfo,
      roles: formattedRoles
    };

    setProjects((prev) => [newProject, ...prev]);
  };

  const updateApplicationStatus = (
    id: string,
    newStatus: "Applied" | "Maybe" | "Shortlisted" | "Passed"
  ) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status: newStatus } : app))
    );

    // If status is "Shortlisted", send notification message or schedule prompt
    const appObj = applications.find((app) => app.id === id);
    if (appObj) {
      let notifyText = "";
      if (newStatus === "Shortlisted") {
        notifyText = `Congratulations! You have been shortlisted for the role of ${appObj.roleName} in "${appObj.projectTitle}". We'll reach out shortly to schedule callbacks.`;
      } else if (newStatus === "Maybe") {
        notifyText = `Your profile is being reviewed for the role of ${appObj.roleName} in "${appObj.projectTitle}". We will keep you updated.`;
      } else if (newStatus === "Passed") {
        notifyText = `Thank you for your application for "${appObj.roleName}". We have decided to go in a different direction for this role, but we will keep your resume on file.`;
      }

      if (notifyText) {
        const msg: Message = {
          id: `msg-status-${Date.now()}`,
          sender: "director",
          senderName: `${projCastingDirector(appObj.projectId)} (Casting Director)`,
          actorId: appObj.actorId,
          text: notifyText,
          timestamp: new Date().toISOString(),
          read: false
        };
        setMessages((prev) => [...prev, msg]);
      }
    }
  };

  const sendChatMessage = (
    actorId: string,
    text: string,
    sender: "actor" | "director"
  ) => {
    const actor = actors.find((a) => a.id === actorId);
    const senderName =
      sender === "actor"
        ? actor?.name || "Actor"
        : "Jordan Kael (Casting Director)";

    const newMsg: Message = {
      id: `msg-chat-${Date.now()}`,
      sender,
      senderName,
      actorId,
      text,
      timestamp: new Date().toISOString(),
      read: false
    };

    setMessages((prev) => [...prev, newMsg]);
  };

  const createLightbox = (name: string, description: string) => {
    const newLightbox: Lightbox = {
      id: `lb-${Date.now()}`,
      name,
      description,
      actorIds: []
    };
    setLightboxes((prev) => [...prev, newLightbox]);
  };

  const toggleActorInLightbox = (lightboxId: string, actorId: string) => {
    setLightboxes((prev) =>
      prev.map((lb) => {
        if (lb.id === lightboxId) {
          const exists = lb.actorIds.includes(actorId);
          return {
            ...lb,
            actorIds: exists
              ? lb.actorIds.filter((id) => id !== actorId)
              : [...lb.actorIds, actorId]
          };
        }
        return lb;
      })
    );
  };

  const scheduleAudition = (session: Omit<AuditionSession, "id">) => {
    const newSession: AuditionSession = {
      id: `aud-${Date.now()}`,
      ...session
    };

    setAuditions((prev) => [newSession, ...prev]);

    // Send automated notification explaining the audition schedules
    const msg: Message = {
      id: `msg-aud-${Date.now()}`,
      sender: "director",
      senderName: "Jordan Kael (Casting Director)",
      actorId: session.actorId,
      text: `📅 Audition Scheduled: You have been invited to a callback for ${session.roleName} in "${session.projectTitle}" on ${session.date} at ${session.time}. Details have been loaded onto your calendar view.`,
      timestamp: new Date().toISOString(),
      read: false
    };
    setMessages((prev) => [...prev, msg]);
  };

  const updateAuditionStatus = (
    id: string,
    newStatus: "Scheduled" | "Confirmed" | "Completed" | "Declined"
  ) => {
    setAuditions((prev) =>
      prev.map((aud) => (aud.id === id ? { ...aud, status: newStatus } : aud))
    );
  };

  const projCastingDirector = (projId: string): string => {
    const p = projects.find((proj) => proj.id === projId);
    return p?.castingDirector || "Casting Director";
  };

  return (
    <CastingContext.Provider
      value={{
        role,
        setRole,
        currentActorId,
        setCurrentActorId,
        actors,
        projects,
        applications,
        messages,
        lightboxes,
        auditions,
        createActor,
        updateProfile,
        updateStats,
        addCredit,
        deleteCredit,
        addPhoto,
        deletePhoto,
        addShowreel,
        deleteShowreel,
        addAudioClip,
        deleteAudioClip,
        applyForRole,
        submitSelfTape,
        updateApplicationTranscript,
        addProjectWithRoles,
        addRolesToProject,
        createProject,
        updateApplicationStatus,
        sendChatMessage,
        createLightbox,
        toggleActorInLightbox,
        scheduleAudition,
        updateAuditionStatus,
        dbStatus,
        refreshDbStatus: fetchDbStatus,
        isLoading,
        options
      }}
    >
      {children}
    </CastingContext.Provider>
  );
};

export const useCasting = () => {
  const context = useContext(CastingContext);
  if (!context) {
    throw new Error("useCasting must be used within a CastingProvider");
  }
  return context;
};
