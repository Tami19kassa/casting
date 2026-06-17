/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import mysql from "mysql2/promise";

dotenv.config();

const PORT = 3000;

// Initialize Gemini SDK with telemetry User-Agent as required in guidelines
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Database configurations
const dbConfig = {
  host: process.env.TIDB_HOST || "gateway01.eu-central-1.prod.aws.tidbcloud.com",
  port: parseInt(process.env.TIDB_PORT || "4000"),
  user: process.env.TIDB_USER || "4V24RCUVt1e7jwE.root",
  password: process.env.TIDB_PASSWORD || "NnTUE0i78RrbMQUy",
  database: process.env.TIDB_DATABASE || "etop",
  ssl: {
    minVersion: "TLSv1.2",
    rejectUnauthorized: false
  }
};

let pool: mysql.Pool | null = null;
let isDbConnected = false;

// Fallback in-memory database in case TiDB Cloud is undergoing maintenance or API keys are revoked
const inMemoryDb = {
  actors: [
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
  ],
  projects: [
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
  ],
  applications: [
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
  ],
  messages: [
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
  ],
  lightboxes: [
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
  ],
  auditions: [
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
  ]
};

// JSON parsing helper
function parseJSONField(data: any, defaultValue: any) {
  if (!data) return defaultValue;
  if (typeof data === "object") return data;
  try {
    return JSON.parse(data);
  } catch (e) {
    return defaultValue;
  }
}

async function setupDatabase() {
  try {
    console.log("Database Setup: Handshaking with TiDB Cloud distributed MySQL storage...");
    pool = mysql.createPool(dbConfig);
    
    // Check connection capability
    const [rows] = await pool.query("SELECT 1 as test_conn");
    console.log("Database Setup: Ping success. Operational on TiDB Cloud!", rows);
    isDbConnected = true;

    // Create table structures and schema
    await pool.query(`
      CREATE TABLE IF NOT EXISTS settings (
        \`key\` VARCHAR(255) PRIMARY KEY,
        \`value\` TEXT
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS actors (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        title VARCHAR(255),
        email VARCHAR(255),
        phone VARCHAR(255),
        avatar TEXT,
        photos JSON,
        showreels JSON,
        audioClips JSON,
        stats JSON,
        credits JSON,
        representation JSON
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS projects (
        id VARCHAR(255) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        type VARCHAR(50),
        description TEXT,
        productionCompany VARCHAR(255),
        castingDirector VARCHAR(255),
        status VARCHAR(50)
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS roles (
        id VARCHAR(255) PRIMARY KEY,
        projectId VARCHAR(255) NOT NULL,
        projectTitle VARCHAR(255),
        name VARCHAR(255) NOT NULL,
        characterAgeMin INT,
        characterAgeMax INT,
        genderLook VARCHAR(50),
        description TEXT,
        requiredSkills JSON,
        attachedSides TEXT
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS applications (
        id VARCHAR(255) PRIMARY KEY,
        actorId VARCHAR(255) NOT NULL,
        actorName VARCHAR(255),
        actorPhoto TEXT,
        projectId VARCHAR(255),
        roleId VARCHAR(255),
        roleName VARCHAR(255),
        projectTitle VARCHAR(255),
        status VARCHAR(50),
        appliedDate VARCHAR(50),
        selfTapeUrl TEXT,
        selfTapeSubmitted BOOLEAN,
        aiTranscript JSON
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id VARCHAR(255) PRIMARY KEY,
        sender VARCHAR(50),
        senderName VARCHAR(255),
        actorId VARCHAR(255),
        text TEXT,
        timestamp VARCHAR(255),
        \`read\` BOOLEAN
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS lightboxes (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        actorIds JSON
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS auditions (
        id VARCHAR(255) PRIMARY KEY,
        actorId VARCHAR(255),
        actorName VARCHAR(255),
        roleId VARCHAR(255),
        roleName VARCHAR(255),
        projectTitle VARCHAR(255),
        date VARCHAR(50),
        time VARCHAR(50),
        durationMin INT,
        notes TEXT,
        status VARCHAR(50),
        sidesAttached TEXT
      )
    `);

    console.log("Database Setup: Schema tables verified successfully.");

    // Seed checking and automatic database initialization if empty
    const [actorsCheck] = await pool.query("SELECT COUNT(*) as count FROM actors") as any[];
    if (actorsCheck[0].count === 0) {
      console.log("Database Setup: No actors found. Initializing seed data to TiDB Cloud...");
      
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();

        // Feed actors
        for (const actor of inMemoryDb.actors) {
          await connection.query(`
            INSERT INTO actors (id, name, title, email, phone, avatar, photos, showreels, audioClips, stats, credits, representation)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            actor.id,
            actor.name,
            actor.title,
            actor.email,
            actor.phone,
            actor.avatar,
            JSON.stringify(actor.photos),
            JSON.stringify(actor.showreels),
            JSON.stringify(actor.audioClips),
            JSON.stringify(actor.stats),
            JSON.stringify(actor.credits),
            JSON.stringify(actor.representation)
          ]);
        }

        // Feed projects & roles
        for (const project of inMemoryDb.projects) {
          await connection.query(`
            INSERT INTO projects (id, title, type, description, productionCompany, castingDirector, status)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `, [
            project.id,
            project.title,
            project.type,
            project.description,
            project.productionCompany,
            project.castingDirector,
            project.status
          ]);

          for (const role of project.roles) {
            await connection.query(`
              INSERT INTO roles (id, projectId, projectTitle, name, characterAgeMin, characterAgeMax, genderLook, description, requiredSkills, attachedSides)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
              role.id,
              role.projectId,
              role.projectTitle,
              role.name,
              role.characterAgeMin,
              role.characterAgeMax,
              role.genderLook,
              role.description,
              JSON.stringify(role.requiredSkills),
              role.attachedSides
            ]);
          }
        }

        // Feed applications
        for (const app of inMemoryDb.applications as any[]) {
          await connection.query(`
            INSERT INTO applications (id, actorId, actorName, actorPhoto, projectId, roleId, roleName, projectTitle, status, appliedDate, selfTapeUrl, selfTapeSubmitted, aiTranscript)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            app.id,
            app.actorId,
            app.actorName,
            app.actorPhoto,
            app.projectId,
            app.roleId,
            app.roleName,
            app.projectTitle,
            app.status,
            app.appliedDate,
            app.selfTapeUrl || null,
            app.selfTapeSubmitted ? 1 : 0,
            JSON.stringify(app.aiTranscript || null)
          ]);
        }

        // Feed messages
        for (const msg of inMemoryDb.messages) {
          await connection.query(`
            INSERT INTO messages (id, sender, senderName, actorId, text, timestamp, \`read\`)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `, [
            msg.id,
            msg.sender,
            msg.senderName,
            msg.actorId,
            msg.text,
            msg.timestamp,
            msg.read ? 1 : 0
          ]);
        }

        // Feed lightboxes
        for (const lb of inMemoryDb.lightboxes) {
          await connection.query(`
            INSERT INTO lightboxes (id, name, description, actorIds)
            VALUES (?, ?, ?, ?)
          `, [
            lb.id,
            lb.name,
            lb.description,
            JSON.stringify(lb.actorIds)
          ]);
        }

        // Feed auditions
        for (const aud of inMemoryDb.auditions) {
          await connection.query(`
            INSERT INTO auditions (id, actorId, actorName, roleId, roleName, projectTitle, date, time, durationMin, notes, status, sidesAttached)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            aud.id,
            aud.actorId,
            aud.actorName,
            aud.roleId,
            aud.roleName,
            aud.projectTitle,
            aud.date,
            aud.time,
            aud.durationMin,
            aud.notes,
            aud.status,
            aud.sidesAttached
          ]);
        }

        await connection.commit();
        console.log("Database Setup: TiDB Cloud preseed initialization complete.");
      } catch (seedErr) {
        await connection.rollback();
        console.error("Database Setup: Seeding transaction failed.", seedErr);
      } finally {
        connection.release();
      }
    } else {
      console.log("Database Setup: Database already contains data. Dynamic preseeding skipped.");
    }
  } catch (error) {
    console.error("Database Setup Warning: TiDB Cloud connection initialization failed.", error);
    console.log("Database Setup: Express server is running in resilient in-memory local state routing.");
    pool = null;
    isDbConnected = false;
  }
}

async function startServer() {
  // Trigger self-healing database verify & pre-seed
  await setupDatabase();

  const app = express();
  app.use(express.json());

  // --- API ROUTE: Get DB Status ---
  app.get("/api/db/status", (req, res) => {
    res.json({
      isConnected: isDbConnected,
      host: dbConfig.host,
      database: dbConfig.database,
      mode: isDbConnected ? "tidb-cloud" : "server-in-memory-fallback"
    });
  });

  // --- API ROUTE: Load database ---
  app.get("/api/db/load", async (req, res) => {
    try {
      if (!isDbConnected || !pool) {
        console.log("DB Load: Loading from fallback in-memory source.");
        return res.json({
          status: "fallback",
          actors: inMemoryDb.actors,
          projects: inMemoryDb.projects,
          applications: inMemoryDb.applications,
          messages: inMemoryDb.messages,
          lightboxes: inMemoryDb.lightboxes,
          auditions: inMemoryDb.auditions
        });
      }

      console.log("DB Load: Fetching entries from active TiDB database...");
      // Query everything relational
      const [actorsList] = await pool.query("SELECT * FROM actors") as any[];
      const [projectsList] = await pool.query("SELECT * FROM projects") as any[];
      const [rolesList] = await pool.query("SELECT * FROM roles") as any[];
      const [applicationsList] = await pool.query("SELECT * FROM applications") as any[];
      const [messagesList] = await pool.query("SELECT * FROM messages") as any[];
      const [lightboxesList] = await pool.query("SELECT * FROM lightboxes") as any[];
      const [auditionsList] = await pool.query("SELECT * FROM auditions") as any[];

      // Structure data correctly
      const actors = actorsList.map((row: any) => ({
        ...row,
        photos: parseJSONField(row.photos, []),
        showreels: parseJSONField(row.showreels, []),
        audioClips: parseJSONField(row.audioClips, []),
        stats: parseJSONField(row.stats, null),
        credits: parseJSONField(row.credits, []),
        representation: parseJSONField(row.representation, null)
      }));

      const projects = projectsList.map((p: any) => {
        const pRoles = rolesList
          .filter((r: any) => r.projectId === p.id)
          .map((r: any) => ({
            ...r,
            requiredSkills: parseJSONField(r.requiredSkills, [])
          }));
        return { ...p, roles: pRoles };
      });

      const applications = applicationsList.map((row: any) => ({
        ...row,
        selfTapeSubmitted: !!row.selfTapeSubmitted,
        aiTranscript: parseJSONField(row.aiTranscript, null)
      }));

      const messages = messagesList.map((row: any) => ({
        ...row,
        read: !!row.read
      }));

      const lightboxes = lightboxesList.map((row: any) => ({
        ...row,
        actorIds: parseJSONField(row.actorIds, [])
      }));

      const auditions = auditionsList.map((row: any) => ({
        ...row
      }));

      res.json({
        status: "success",
        actors,
        projects,
        applications,
        messages,
        lightboxes,
        auditions
      });
    } catch (err: any) {
      console.error("DB Load encountered an error:", err);
      // Fallback response instead of erroring out to guarantee unbroken SPA rendering
      res.json({
        status: "fallback_error",
        error: err.message,
        actors: inMemoryDb.actors,
        projects: inMemoryDb.projects,
        applications: inMemoryDb.applications,
        messages: inMemoryDb.messages,
        lightboxes: inMemoryDb.lightboxes,
        auditions: inMemoryDb.auditions
      });
    }
  });

  // --- API ROUTE: Save database (Atomic transaction bulk backup) ---
  app.post("/api/db/save", async (req, res) => {
    try {
      const { actors, projects, applications, messages, lightboxes, auditions } = req.body;

      if (!isDbConnected || !pool) {
        if (actors) inMemoryDb.actors = actors;
        if (projects) inMemoryDb.projects = projects;
        if (applications) inMemoryDb.applications = applications;
        if (messages) inMemoryDb.messages = messages;
        if (lightboxes) inMemoryDb.lightboxes = lightboxes;
        if (auditions) inMemoryDb.auditions = auditions;
        return res.json({ status: "fallback_saved" });
      }

      console.log("DB Save: Synchronizing backup transaction state back to TiDB...");
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();

        // 1. Save actors
        if (actors && Array.isArray(actors)) {
          for (const actor of actors) {
            await connection.query(`
              INSERT INTO actors (id, name, title, email, phone, avatar, photos, showreels, audioClips, stats, credits, representation)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              ON DUPLICATE KEY UPDATE
                name = VALUES(name),
                title = VALUES(title),
                email = VALUES(email),
                phone = VALUES(phone),
                avatar = VALUES(avatar),
                photos = VALUES(photos),
                showreels = VALUES(showreels),
                audioClips = VALUES(audioClips),
                stats = VALUES(stats),
                credits = VALUES(credits),
                representation = VALUES(representation)
            `, [
              actor.id,
              actor.name,
              actor.title || "",
              actor.email || "",
              actor.phone || "",
              actor.avatar || "",
              JSON.stringify(actor.photos || []),
              JSON.stringify(actor.showreels || []),
              JSON.stringify(actor.audioClips || []),
              JSON.stringify(actor.stats || {}),
              JSON.stringify(actor.credits || []),
              JSON.stringify(actor.representation || {})
            ]);
          }
        }

        // 2. Save projects & roles
        if (projects && Array.isArray(projects)) {
          for (const project of projects) {
            await connection.query(`
              INSERT INTO projects (id, title, type, description, productionCompany, castingDirector, status)
              VALUES (?, ?, ?, ?, ?, ?, ?)
              ON DUPLICATE KEY UPDATE 
                title = VALUES(title),
                type = VALUES(type),
                description = VALUES(description),
                productionCompany = VALUES(productionCompany),
                castingDirector = VALUES(castingDirector),
                status = VALUES(status)
            `, [
              project.id,
              project.title,
              project.type || "",
              project.description || "",
              project.productionCompany || "",
              project.castingDirector || "",
              project.status || "Active"
            ]);

            if (project.roles && Array.isArray(project.roles)) {
              for (const role of project.roles) {
                await connection.query(`
                  INSERT INTO roles (id, projectId, projectTitle, name, characterAgeMin, characterAgeMax, genderLook, description, requiredSkills, attachedSides)
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                  ON DUPLICATE KEY UPDATE
                    projectId = VALUES(projectId),
                    projectTitle = VALUES(projectTitle),
                    name = VALUES(name),
                    characterAgeMin = VALUES(characterAgeMin),
                    characterAgeMax = VALUES(characterAgeMax),
                    genderLook = VALUES(genderLook),
                    description = VALUES(description),
                    requiredSkills = VALUES(requiredSkills),
                    attachedSides = VALUES(attachedSides)
                `, [
                  role.id,
                  role.projectId,
                  role.projectTitle || "",
                  role.name,
                  role.characterAgeMin || 0,
                  role.characterAgeMax || 100,
                  role.genderLook || "Any",
                  role.description || "",
                  JSON.stringify(role.requiredSkills || []),
                  role.attachedSides || ""
                ]);
              }
            }
          }
        }

        // 3. Save applications
        if (applications && Array.isArray(applications)) {
          for (const app of applications) {
            await connection.query(`
              INSERT INTO applications (id, actorId, actorName, actorPhoto, projectId, roleId, roleName, projectTitle, status, appliedDate, selfTapeUrl, selfTapeSubmitted, aiTranscript)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              ON DUPLICATE KEY UPDATE
                actorId = VALUES(actorId),
                actorName = VALUES(actorName),
                actorPhoto = VALUES(actorPhoto),
                projectId = VALUES(projectId),
                roleId = VALUES(roleId),
                roleName = VALUES(roleName),
                projectTitle = VALUES(projectTitle),
                status = VALUES(status),
                appliedDate = VALUES(appliedDate),
                selfTapeUrl = VALUES(selfTapeUrl),
                selfTapeSubmitted = VALUES(selfTapeSubmitted),
                aiTranscript = VALUES(aiTranscript)
            `, [
              app.id,
              app.actorId,
              app.actorName || "",
              app.actorPhoto || "",
              app.projectId || "",
              app.roleId || "",
              app.roleName || "",
              app.projectTitle || "",
              app.status || "Applied",
              app.appliedDate || "",
              app.selfTapeUrl || null,
              app.selfTapeSubmitted ? 1 : 0,
              JSON.stringify(app.aiTranscript || null)
            ]);
          }
        }

        // 4. Save messages
        if (messages && Array.isArray(messages)) {
          for (const msg of messages) {
            await connection.query(`
              INSERT INTO messages (id, sender, senderName, actorId, text, timestamp, \`read\`)
              VALUES (?, ?, ?, ?, ?, ?, ?)
              ON DUPLICATE KEY UPDATE
                sender = VALUES(sender),
                senderName = VALUES(senderName),
                actorId = VALUES(actorId),
                text = VALUES(text),
                timestamp = VALUES(timestamp),
                \`read\` = VALUES(\`read\`)
            `, [
              msg.id,
              msg.sender,
              msg.senderName || "",
              msg.actorId || "",
              msg.text || "",
              msg.timestamp || "",
              msg.read ? 1 : 0
            ]);
          }
        }

        // 5. Save lightboxes
        if (lightboxes && Array.isArray(lightboxes)) {
          for (const lb of lightboxes) {
            await connection.query(`
              INSERT INTO lightboxes (id, name, description, actorIds)
              VALUES (?, ?, ?, ?)
              ON DUPLICATE KEY UPDATE
                name = VALUES(name),
                description = VALUES(description),
                actorIds = VALUES(actorIds)
            `, [
              lb.id,
              lb.name,
              lb.description || "",
              JSON.stringify(lb.actorIds || [])
            ]);
          }
        }

        // 6. Save auditions
        if (auditions && Array.isArray(auditions)) {
          for (const aud of auditions) {
            await connection.query(`
              INSERT INTO auditions (id, actorId, actorName, roleId, roleName, projectTitle, date, time, durationMin, notes, status, sidesAttached)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              ON DUPLICATE KEY UPDATE
                actorId = VALUES(actorId),
                actorName = VALUES(actorName),
                roleId = VALUES(roleId),
                roleName = VALUES(roleName),
                projectTitle = VALUES(projectTitle),
                date = VALUES(date),
                time = VALUES(time),
                durationMin = VALUES(durationMin),
                notes = VALUES(notes),
                status = VALUES(status),
                sidesAttached = VALUES(sidesAttached)
            `, [
              aud.id,
              aud.actorId || "",
              aud.actorName || "",
              aud.roleId || "",
              aud.roleName || "",
              aud.projectTitle || "",
              aud.date || "",
              aud.time || "",
              aud.durationMin || 30,
              aud.notes || "",
              aud.status || "Scheduled",
              aud.sidesAttached || ""
            ]);
          }
        }

        await connection.commit();
        res.json({ status: "success" });
      } catch (txErr: any) {
        await connection.rollback();
        throw txErr;
      } finally {
        connection.release();
      }
    } catch (err: any) {
      console.error("Error backing up records to TiDB Cloud:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // --- API ROUTE: Reset database ---
  app.post("/api/db/reset", async (req, res) => {
    try {
      if (!isDbConnected || !pool) {
        inMemoryDb.actors = [];
        inMemoryDb.projects = [];
        inMemoryDb.applications = [];
        inMemoryDb.messages = [];
        inMemoryDb.lightboxes = [];
        inMemoryDb.auditions = [];
        return res.json({ status: "success" });
      }

      console.log("DB Reset: Truncating all tables...");
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        await connection.query("DELETE FROM applications");
        await connection.query("DELETE FROM auditions");
        await connection.query("DELETE FROM messages");
        await connection.query("DELETE FROM lightboxes");
        await connection.query("DELETE FROM roles");
        await connection.query("DELETE FROM projects");
        await connection.query("DELETE FROM actors");
        await connection.commit();
        res.json({ status: "success" });
      } catch (txErr: any) {
        await connection.rollback();
        throw txErr;
      } finally {
        connection.release();
      }
    } catch (err: any) {
      console.error("Error resetting TiDB Cloud database:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // --- API ROUTE: Script Ingestion Analysis ---
  app.post("/api/ai/analyze-script", async (req, res) => {
    try {
      const { scriptText } = req.body;
      if (!scriptText || typeof scriptText !== "string") {
        return res.status(400).json({ error: "No scriptText provided" });
      }

      const prompt = `Read the following screenplay or script segment. Identify the key characters appearing in this script, extract their estimated age or age-range, visual/acting vibe, detailed role description, and a list of required specialized skills (e.g. Accents, combat, acrobatics, musical skills) inferred from the scene actions.

Script text:
"""
${scriptText}
"""`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an expert Hollywood casting executive assistant and script supervisor. Always parse inputs into correct structured listings.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              characters: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "Name of the character" },
                    ageRange: { type: Type.STRING, description: "Estimated age range, e.g. '25-35' or '40s'" },
                    vibe: { type: Type.STRING, description: "Estimated vibe of character, e.g. 'Sardonic hacker', 'Rugged detective'" },
                    description: { type: Type.STRING, description: "Casting breakdown character description" },
                    skills: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "Specialized talents or skills required, e.g. ['French Accent', 'Stage Combat']"
                    }
                  },
                  required: ["name", "ageRange", "vibe", "description", "skills"]
                }
              }
            },
            required: ["characters"]
          }
        }
      });

      const resultText = response.text || "{}";
      const parsedData = JSON.parse(resultText.trim());
      res.json(parsedData);
    } catch (error: any) {
      console.error("Error in /api/ai/analyze-script:", error);
      res.status(500).json({ error: error?.message || "Internal server error during script ingestion" });
    }
  });

  // --- API ROUTE: Smart Vector Match Scoring Simulation ---
  app.post("/api/ai/match-actors", async (req, res) => {
    try {
      const { role, actors } = req.body;
      if (!role || !actors) {
        return res.status(400).json({ error: "role and actors parameters are required" });
      }

      const prompt = `You are a high-fidelity vector matching engine for a professional casting database. 
You must instantly match the specified Character Breakdown profile against the provided database of Actor Resume Profiles.

Analyze details like:
1. Target Age vs Performer's Playable Age Range
2. Gender look requirements
3. Look & ethnicity
4. Special Talents, Accents, and Languages (e.g., if the character Dex needs 'Martial Arts' and Marcus Vance has 'Krav Maga', that is a strong match).
5. Audio clips / showreels

For each actor in the list, compute:
- A Match Score (integer from 0 to 100)
- A highly professional, concise, bulletproof casting rationale explaining the match mechanics.

Character breakdown:
Role Name: ${role.name}
Target Age: ${role.characterAgeMin} to ${role.characterAgeMax}
Gender Look: ${role.genderLook}
Description: ${role.description}
Required Skills: ${JSON.stringify(role.requiredSkills)}

Performer Database:
${JSON.stringify(
  actors.map((act: any) => ({
    id: act.id,
    name: act.name,
    title: act.title,
    stats: act.stats,
    credits: act.credits,
    hasReel: act.showreels && act.showreels.length > 0
  }))
)}
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are a state-of-the-art AI Match Scoring agent for actors. Your match analysis is completely unbiased, precise, professional, and highlights explicit skill intersections.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              matches: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    actorId: { type: Type.STRING, description: "ID of matched actor" },
                    score: { type: Type.INTEGER, description: "Semantic compatibility score (0 to 100)" },
                    reasoning: { type: Type.STRING, description: "Concise analysis of physical/talent skill intersections" }
                  },
                  required: ["actorId", "score", "reasoning"]
                }
              }
            },
            required: ["matches"]
          }
        }
      });

      const resultText = response.text || "{}";
      const parsedData = JSON.parse(resultText.trim());
      res.json(parsedData);
    } catch (error: any) {
      console.error("Error in /api/ai/match-actors:", error);
      res.status(500).json({ error: error?.message || "Internal server error during smart matching" });
    }
  });

  // --- API ROUTE: Outreach Invitation Writer ---
  app.post("/api/ai/generate-invite", async (req, res) => {
    try {
      const { actorName, roleName, projectTitle, reasoning } = req.body;
      if (!actorName || !roleName || !projectTitle) {
        return res.status(400).json({ error: "actorName, roleName and projectTitle are required" });
      }

      const prompt = `Draft a personalized, high-end outreach message from jordan Kael (Casting Director, Elysium Creative Films) to actor ${actorName}.
Offer them a secure audition opportunity for the role of "${roleName}" in project "${projectTitle}".
Include specific reference to why our AI matching systems highlighted them (AI Highlight: ${reasoning || "exceptional overall compatibility and talent credits"}).
Mention that pre-selected Audition Sides are attached to this message, and encourage them to record and submit a self-tape directly through their portal. Keep the tone inspiring, professional, and clear.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are Jordan Kael, a highly respected independent film casting director. Direct, polite, collaborative.",
        }
      });

      res.json({ inviteText: response.text || "" });
    } catch (error: any) {
      console.error("Error in /api/ai/generate-invite:", error);
      res.status(500).json({ error: error?.message || "Internal server error creating outreach invitation" });
    }
  });

  // --- API ROUTE: Self-Tape Audio Transcription and Analytics ---
  app.post("/api/ai/transcribe-self-tape", async (req, res) => {
    try {
      const { actorName, roleName, projectTitle, attachedSides } = req.body;
      if (!actorName || !roleName) {
        return res.status(400).json({ error: "actorName and roleName are required" });
      }

      const prompt = `Given an actor's self-tape audition submission for the role of "${roleName}" in project "${projectTitle}", and the pre-selected Audition Sides:
"""
${attachedSides || "Generic audition readings."}
"""

Simulate a state-of-the-art Audio-to-text AI transcription utility. Generate a professional performance transcript synchronized with video timestamps.
Crucially, insert emotional delivery markers and tone markers (e.g., [Delivered with grit], [With hesitation], [Whispering with intense tension], [Sudden outburst of anger]) that a screen actor would use to interpret this specific script.

Outline the transcription chronologically (representing a 1-to-2 minute audition file).`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are a specialized audio transcription model that outputs timestamps, dramatic markers, and dialogs in structured JSON format.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              transcript: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    timestamp: { type: Type.STRING, description: "Timestamp marker, e.g. '0:05', '0:18', '0:45'" },
                    marker: { type: Type.STRING, description: "Emotional acting or vocal delivery marker, e.g. 'Gritty/Intense', 'Vulnerable pause', 'Sudden anger'" },
                    text: { type: Type.STRING, description: "Transcribed dialogue text" }
                  },
                  required: ["timestamp", "marker", "text"]
                }
              }
            },
            required: ["transcript"]
          }
        }
      });

      const resultText = response.text || "{}";
      const parsedData = JSON.parse(resultText.trim());
      res.json(parsedData);
    } catch (error: any) {
      console.error("Error in /api/ai/transcribe-self-tape:", error);
      res.status(500).json({ error: error?.message || "Internal server error during self-tape analysis" });
    }
  });

  // --- API ROUTE: Natural Language Semantic Talent Search ---
  app.post("/api/ai/natural-search", async (req, res) => {
    try {
      const { query, actors } = req.body;
      if (!query || typeof query !== "string") {
        return res.status(400).json({ error: "No query string provided" });
      }
      if (!actors || !Array.isArray(actors)) {
        return res.status(400).json({ error: "No actors array provided" });
      }

      const prompt = `You are an advanced Hollywood talent search broker engine. 
We have a search request query from a Casting Director:
"""
${query}
"""

Evaluate each of the following Actor Resume Profiles against the search query. 
Determine how well the actor matches the query. Considerations can include age ranges, gender, physical statistics (height, eye, hair), accents, languages, distinct credits, and special talents.

For EACH actor matching some degree of semantic relevance, output:
- actorId
- score (integer from 0 to 100, where 100 is is a perfect matches, and 0 is irrelevant)
- reasoning (a brief 1-line explanation of why they matched, e.g. "Speaks fluent French and fits the 30yo specification perfectly")

Actors list:
${JSON.stringify(
  actors.map((act: any) => ({
    id: act.id,
    name: act.name,
    title: act.title,
    stats: act.stats,
    credits: act.credits,
    photos: act.photos
  }))
)}
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are a specialized talent database filter that calculates query compatibility match percentages based on deep actor resumes.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              matches: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    actorId: { type: Type.STRING },
                    score: { type: Type.INTEGER },
                    reasoning: { type: Type.STRING }
                  },
                  required: ["actorId", "score", "reasoning"]
                }
              }
            },
            required: ["matches"]
          }
        }
      });

      const resultText = response.text || "{}";
      res.json(JSON.parse(resultText.trim()));
    } catch (error: any) {
      console.error("Error in /api/ai/natural-search:", error);
      res.status(500).json({ error: error?.message || "Internal server error during natural search" });
    }
  });

  // --- API ROUTE: AI Resume Extraction Importer ---
  app.post("/api/ai/parse-resume", async (req, res) => {
    try {
      const { resumeText } = req.body;
      if (!resumeText || typeof resumeText !== "string") {
        return res.status(400).json({ error: "No resume text content provided" });
      }

      const prompt = `You are a high-speed resume parser for the film and theater entertainment union. 
Take the following raw unstructured text scraped from a talent's PDF resume or agent headshot backing resume.
Extract the structured stats, credits, and profiles.

Resume Text:
"""
${resumeText}
"""
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You represent a professional talent information parser. Always return clean, well-structured profiles with realistic, parsed values matching the schema.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "Name of the actor" },
              title: { type: Type.STRING, description: "Professional title, e.g. SAG Actors / Dancer" },
              stats: {
                type: Type.OBJECT,
                properties: {
                  playableAgeMin: { type: Type.INTEGER, description: "Minimum age they can play (e.g. 20)" },
                  playableAgeMax: { type: Type.INTEGER, description: "Maximum age they can play (e.g. 35)" },
                  heightFt: { type: Type.INTEGER, description: "Height in feet (e.g. 5)" },
                  heightIn: { type: Type.INTEGER, description: "Height in inches (e.g. 10)" },
                  eyeColor: { type: Type.STRING, description: "Eye color (e.g. Blue)" },
                  hairColor: { type: Type.STRING, description: "Hair color (e.g. Blonde)" },
                  bodyType: { type: Type.STRING, description: "e.g. Athletic, Slim" },
                  ethnicity: { type: Type.STRING, description: "e.g. Caucasian, Latino" },
                  unionStatus: { type: Type.STRING, description: "Must be SAG-AFTRA, AEA (Equity), SAG-Eligible, or Non-Union" },
                  languages: { type: Type.ARRAY, items: { type: Type.STRING } },
                  accents: { type: Type.ARRAY, items: { type: Type.STRING } },
                  specialTalents: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["playableAgeMin", "playableAgeMax", "heightFt", "heightIn", "eyeColor", "hairColor", "unionStatus", "languages", "accents", "specialTalents"]
              },
              credits: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: { type: Type.STRING, description: "Must be Film, TV, Theater, or Commercials" },
                    project: { type: Type.STRING },
                    role: { type: Type.STRING },
                    director: { type: Type.STRING },
                    productionCo: { type: Type.STRING },
                    year: { type: Type.STRING }
                  },
                  required: ["category", "project", "role", "year"]
                }
              }
            },
            required: ["name", "title", "stats", "credits"]
          }
        }
      });

      const resultText = response.text || "{}";
      res.json(JSON.parse(resultText.trim()));
    } catch (error: any) {
      console.error("Error in /api/ai/parse-resume:", error);
      res.status(500).json({ error: error?.message || "Internal server error parsing resume" });
    }
  });

  // Vite development server orchestration or production build serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Casting Workspace server operational on http://localhost:${PORT}`);
  });
}

startServer();
