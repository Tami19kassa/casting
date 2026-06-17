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
      name: "Selamawit Kebede",
      title: "Award-Winning Amharic & English Dramatic Talent",
      email: "selamawit.kebede@ethioagency.com",
      phone: "+251911223344",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300&h=300",
      photos: [
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=500&h=600",
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=500&h=600"
      ],
      showreels: [
        {
          id: "reel-1",
          title: "Drama & Monologue Reel 2026",
          url: "https://www.w3schools.com/html/mov_bbb.mp4",
          timestamps: [
            { time: "0:05", note: "Opening scene in National Theatre production" },
            { time: "0:45", note: "Climactic family argument in Bole apartment" }
          ]
        }
      ],
      audioClips: [
        {
          id: "audio-1",
          title: "Commercial Voiceover Demo (Amharic)",
          url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
          duration: "1:02"
        },
        {
          id: "audio-2",
          title: "Audiobook Narration (English)",
          url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
          duration: "0:45"
        }
      ],
      stats: {
        playableAgeMin: 22,
        playableAgeMax: 32,
        heightFt: 5,
        heightIn: 6,
        eyeColor: "Dark Brown",
        hairColor: "Black",
        bodyType: "Slender",
        ethnicity: "Ethiopian",
        unionStatus: "Non-Union",
        languages: ["Amharic", "English"],
        accents: ["Ethiopian Accent", "General American"],
        specialTalents: ["Traditional Eskesta Dance", "Poetry Slam Recital", "Ethio Jazz Piano", "Safaricom Voice Talent", "Daily Rate: 4,500 ETB / \u1265\u122d 4,500"]
      },
      credits: [
        {
          id: "cr-1",
          category: "Film" as const,
          project: "Bole Chronicles",
          role: "Selam (Lead)",
          director: "Theresa Kassahun",
          productionCo: "Sheger Indie Pictures",
          year: "2025"
        },
        {
          id: "cr-2",
          category: "TV" as const,
          project: "Kana TV Shola Drama",
          role: "Lydia (Guest Star - Ep 50 & 51)",
          director: "Daniel Lema",
          productionCo: "Kana TV Network",
          year: "2024"
        }
      ],
      representation: {
        agency: "Abyssinia Casting Guild",
        agentName: "Tariku Tesfaye",
        agentEmail: "tt@abyssiniacasting.com",
        agentPhone: "+251911998877"
      }
    },
    {
      id: "actor-2",
      name: "Bekele Yosef",
      title: "Versatile Action & Epic Drama Specialist",
      email: "bekele.yosef@ethiocast.com",
      phone: "+251701234567",
      avatar: "https://images.unsplash.com/photo-1507591064344-4c6ce005b128?auto=format&fit=crop&q=80&w=300&h=300",
      photos: [
        "https://images.unsplash.com/photo-1507591064344-4c6ce005b128?auto=format&fit=crop&q=80&w=500&h=600",
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=500&h=600"
      ],
      showreels: [
        {
          id: "reel-2",
          title: "Action & Combat Highlights",
          url: "https://www.w3schools.com/html/mov_bbb.mp4",
          timestamps: [
            { time: "0:12", note: "Battle choreography sequence" },
            { time: "0:38", note: "Emotional interrogation scene" }
          ]
        }
      ],
      audioClips: [
        {
          id: "audio-3",
          title: "Ethio Telecom Promo Voiceover",
          url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
          duration: "1:30"
        }
      ],
      stats: {
        playableAgeMin: 26,
        playableAgeMax: 36,
        heightFt: 5,
        heightIn: 11,
        eyeColor: "Brown",
        hairColor: "Black",
        bodyType: "Athletic",
        ethnicity: "Ethiopian",
        unionStatus: "Non-Union",
        languages: ["Amharic", "Afaan Oromoo"],
        accents: ["Ethiopian Accent", "Oromifa Influence Accent"],
        specialTalents: ["Traditional Eskesta", "Horseback Riding", "Ethio Jazz Guitar", "Stage Combat", "Daily Rate: 6,000 ETB / \u1265\u122d 6,000"]
      },
      credits: [
        {
          id: "cr-3",
          category: "Film" as const,
          project: "Yewendoch Guday 2",
          role: "Tedla (Supporting)",
          director: "Henok Ayele",
          productionCo: "Sebastopol Cinema Co",
          year: "2025"
        },
        {
          id: "cr-4",
          category: "TV" as const,
          project: "EBC Welaita Road",
          role: "Dawit (Lead)",
          director: "Mulugeta Tesfaye",
          productionCo: "Ethiopian Broadcasting Corp",
          year: "2023"
        }
      ],
      representation: {
        agency: "Ethiopian Creative Guild",
        agentName: "Seble Wolde",
        agentEmail: "seble@ethiocreators.org",
        agentPhone: "+251912445566"
      }
    },
    {
      id: "actor-3",
      name: "Samrawit Fikru",
      title: "Theatrical Classical Queen & Modern Drama Sensation",
      email: "samri.fik@gmail.com",
      phone: "+251911990011",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=300&h=300",
      photos: [
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=500&h=600",
        "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=500&h=600"
      ],
      showreels: [],
      audioClips: [
        {
          id: "audio-4",
          title: "Tigrinya Dialogue Reading",
          url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
          duration: "2:10"
        }
      ],
      stats: {
        playableAgeMin: 24,
        playableAgeMax: 34,
        heightFt: 5,
        heightIn: 7,
        eyeColor: "Dark Brown",
        hairColor: "Black",
        bodyType: "Average",
        ethnicity: "Ethiopian",
        unionStatus: "Non-Union",
        languages: ["Amharic", "Tigrinya", "English"],
        accents: ["Ethiopian Accent", "Tigrinya Influence Accent"],
        specialTalents: ["Traditional Tigrinya Guayla Dance", "Traditional Eskesta", "Singer (Mezzo-Soprano)", "Daily Rate: 5,000 ETB / \u1265\u122d 5,000"]
      },
      credits: [
        {
          id: "cr-5",
          category: "Theater" as const,
          project: "Yeyeka Maed",
          role: "Chaltu (Lead)",
          director: "Zelalem Wolde",
          productionCo: "Addis Theatre Ensemble",
          year: "2024"
        }
      ],
      representation: {
        agency: "Sheger Casting Hub",
        agentName: "Elias Kassa",
        agentEmail: "elias@shegertalent.com",
        agentPhone: "+251911556677"
      }
    }
  ],
  projects: [
    {
      id: "proj-1",
      title: "Shola Chronicles",
      type: "TV" as const,
      description: "An evocative, high-production drama series set in the heart of Addis Ababa's historical Shola local market. Explores themes of entrepreneurial struggles, traditional coffee trade secrets, and family bonds. Budget: 250,000 ETB per season.",
      productionCompany: "Kana TV Productions",
      castingDirector: "Jordan Kael",
      status: "Active" as const,
      roles: [
        {
          id: "role-1",
          projectId: "proj-1",
          projectTitle: "Shola Chronicles",
          name: "Asnakech",
          characterAgeMin: 22,
          characterAgeMax: 32,
          genderLook: "Female" as const,
          description: "A determined, sharp-witted market supervisor who guards her family's centuries-old herbal recipes. Must deliver intense Amharic dramatic dialogue and have strong cultural expressions.",
          requiredSkills: ["Traditional Eskesta", "Amharic Dialogues"],
          attachedSides: "SCENE 4 - BESIDE THE SHOLA MERCHANDISE TABLES\n\nASNAKECH stands before the coffee scales. She doesn't look at the inspector.\n\nASNAKECH\n(intense lower tone)\nYou think this market respects paper and ink? Shola runs on blood, family, and Trust. If you charge us again, the entire union will boycott the morning roast. Tell your supervisor we are done paying double tribute."
        },
        {
          id: "role-2",
          projectId: "proj-1",
          projectTitle: "Shola Chronicles",
          name: "Girma",
          characterAgeMin: 26,
          characterAgeMax: 36,
          genderLook: "Male" as const,
          description: "A charismatic, smooth-talking coffee merchant with an Oromifa accent who coordinates local distribution. Must have strong physical presence and excellent regional dialogue skills.",
          requiredSkills: ["Afaan Oromoo", "Amharic Dialogues"],
          attachedSides: "SCENE 8 - KAFFA CORNER CAFE\n\nGIRMA wipes the mud from his boots. He slides the canvas bag across the table.\n\nGIRMA\nThis isn\'t just harvest of Jimma, Asnakech. This is selection from Harar highlands. Pay me the 30,000 ETB (\u1265\u122d 30,000) we agreed, and no Safaricom delivery fees will apply."
        }
      ]
    },
    {
      id: "proj-2",
      title: "The Abay Epic",
      type: "Film" as const,
      description: "A poignant, historical feature film charting the lives of engineers and farmers along the Blue Nile river. Beautiful cinematic imagery, rich dialogues, and high dramatic stakes. Budget: \u1265\u122d 800,000.",
      productionCompany: "Elysium Creative Films (Addis)",
      castingDirector: "Jordan Kael",
      status: "Active" as const,
      roles: [
        {
          id: "role-3",
          projectId: "proj-2",
          projectTitle: "The Abay Epic",
          name: "Young Engineer",
          characterAgeMin: 25,
          characterAgeMax: 35,
          genderLook: "Any" as const,
          description: "A passionate surveyor mapping the Nile's gorge. Needs high vocal projection, confidence, and ability to handle dramatic classical monologues in Amharic.",
          requiredSkills: ["Amharic Dialogues", "Poetry Slam Recital"],
          attachedSides: "ACT II - EASTERN GORGE CLIFF\n\nENGINEER stares into the misty Abay canyon with binoculars.\n\nENGINEER\nDo you hear that roar? It is the river calling us. For generations we composed poems to its beauty, but today we write the bridges to cross it. Bring the surveying transit!"
        }
      ]
    }
  ],
  applications: [
    {
      id: "app-1",
      actorId: "actor-1",
      actorName: "Selamawit Kebede",
      actorPhoto: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300&h=300",
      projectId: "proj-1",
      roleId: "role-1",
      roleName: "Asnakech",
      projectTitle: "Shola Chronicles",
      status: "Shortlisted" as const,
      appliedDate: "2026-06-12",
      selfTapeUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      selfTapeSubmitted: true
    },
    {
      id: "app-2",
      actorId: "actor-2",
      actorName: "Bekele Yosef",
      actorPhoto: "https://images.unsplash.com/photo-1507591064344-4c6ce005b128?auto=format&fit=crop&q=80&w=300&h=300",
      projectId: "proj-1",
      roleId: "role-2",
      roleName: "Girma",
      projectTitle: "Shola Chronicles",
      status: "Applied" as const,
      appliedDate: "2026-06-14"
    }
  ],
  messages: [
    {
      id: "msg-1",
      sender: "director" as const,
      senderName: "Jordan Kael (Casting Director)",
      actorId: "actor-1",
      text: "Hi Selamawit, thank you for your spectacular reel! Your dramatic delivery in the coffee shop scene is exactly the Amharic cultural poise we are seeking for Asnakech in Shola Chronicles. I have shortlisted you and attached the sides. Let us know if you can record a self-tape submission soon.",
      timestamp: "2026-06-13T14:30:00Z",
      read: true
    },
    {
      id: "msg-2",
      sender: "actor" as const,
      senderName: "Selamawit Kebede",
      actorId: "actor-1",
      text: "Hi Jordan! Thank you so much for reaching out. I'm incredibly excited about Shola Chronicles—this role of Asnakech feels very close to home. I have just recorded the self-tape dialogues and submitted it directly. Looking forward to your feedback!",
      timestamp: "2026-06-14T09:15:00Z",
      read: true
    }
  ],
  lightboxes: [
    {
      id: "lb-1",
      name: "Shortlist for Asnakech (Shola Chronicles)",
      description: "Actors who have the physical presence and dramatic Amharic cultural grid for the lead market supervisor.",
      actorIds: ["actor-1"]
    },
    {
      id: "lb-2",
      name: "Performers with Eskesta Traditional Dancing Skills",
      description: "Actors who can dance Eskesta professionally for the cultural celebration scenes.",
      actorIds: ["actor-1", "actor-2", "actor-3"]
    }
  ],
  auditions: [
    {
      id: "aud-1",
      actorId: "actor-1",
      actorName: "Selamawit Kebede",
      roleId: "role-1",
      roleName: "Asnakech",
      projectTitle: "Shola Chronicles",
      date: "2026-06-18",
      time: "10:30",
      durationMin: 30,
      notes: "Casting callbacks. Be prepared to run scene 4 twice, adjusting for an intense, determined, traditional posture.",
      status: "Confirmed" as const,
      sidesAttached: "SCENE 4 - BESIDE THE SHOLA MERCHANDISE TABLES\n\nASNAKECH stands before the coffee scales. She doesn't look at the inspector.\n\nASNAKECH\n(intense lower tone)\nYou think this market respects paper and ink? Shola runs on blood, family, and Trust."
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

    await pool.query(`
      CREATE TABLE IF NOT EXISTS directors (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        companyName VARCHAR(255),
        tin VARCHAR(50),
        subscriptionTier VARCHAR(50) DEFAULT 'Free',
        paymentVerified BOOLEAN DEFAULT FALSE
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS billing_transactions (
        tx_ref VARCHAR(255) PRIMARY KEY,
        directorId VARCHAR(255),
        amount INT,
        currency VARCHAR(10) DEFAULT 'ETB',
        email VARCHAR(255),
        status VARCHAR(50),
        paymentDate VARCHAR(255)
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

  // --- API ROUTE: Get Dynamic Option Arrays and User Types ---
  app.get("/api/options", async (req, res) => {
    try {
      let optionsData = null;
      if (isDbConnected && pool) {
        const [rows] = await pool.query("SELECT `value` FROM settings WHERE `key` = 'option_arrays'") as any[];
        if (rows && rows.length > 0) {
          optionsData = JSON.parse(rows[0].value);
        }
      }
      
      if (!optionsData) {
        optionsData = {
          userTypes: [
            { id: "actor", label: "Represented Actor", icon: "User" },
            { id: "director", label: "Casting Director", icon: "Building" }
          ],
          regions: [
            "Addis Ababa", "Hawassa", "Adama", "Bahir Dar", "Dire Dawa", "Jimma", "Mekelle", "Gondar"
          ],
          subCities: [
            "Bole", "Kirkos", "Yeka", "Arada", "Lideta", "Nifas Silk-Lafto", "Gullele", "Addis Ketema", "Kolfe Keranio", "Akaki Kality"
          ],
          languages: [
            "Amharic", "Afaan Oromoo", "Tigrinya", "Somali", "Sidama", "Wolaytta", "Gurage", "English"
          ]
        };
        
        if (isDbConnected && pool) {
          await pool.query(
            "INSERT INTO settings (\`key\`, \`value\`) VALUES ('option_arrays', ?) ON DUPLICATE KEY UPDATE \`value\` = ?",
            [JSON.stringify(optionsData), JSON.stringify(optionsData)]
          );
        }
      }
      
      res.json(optionsData);
    } catch (err: any) {
      console.error("Options fetch error, returning fallback assets:", err);
      res.json({
        userTypes: [
          { id: "actor", label: "Represented Actor", icon: "User" },
          { id: "director", label: "Casting Director", icon: "Building" }
        ],
        regions: [
          "Addis Ababa", "Hawassa", "Adama", "Bahir Dar", "Dire Dawa", "Jimma", "Mekelle", "Gondar"
        ],
        subCities: [
          "Bole", "Kirkos", "Yeka", "Arada", "Lideta", "Nifas Silk-Lafto", "Gullele", "Addis Ketema", "Kolfe Keranio", "Akaki Kality"
        ],
        languages: [
          "Amharic", "Afaan Oromoo", "Tigrinya", "Somali", "Sidama", "Wolaytta", "Gurage", "English"
        ]
      });
    }
  });

  // --- API ROUTE: Chapa Payment Initialize ---
  app.post("/api/payments/initialize", async (req, res) => {
    const { amount, currency, email, first_name, mobile, tx_ref } = req.body;
    console.log(`Initialising transaction ${tx_ref} for ${first_name} (${email}) - Amount: ${amount} ${currency || "ETB"}`);
    
    try {
      const chapaSecretKey = process.env.CHAPA_SECRET_KEY;
      if (chapaSecretKey) {
        const response = await fetch("https://api.chapa.co/v1/transaction/initialize", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${chapaSecretKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            amount,
            currency: currency || "ETB",
            email,
            first_name,
            phone_number: mobile,
            tx_ref,
            callback_url: `${process.env.APP_URL || "http://localhost:3000"}/api/payments/verify`,
            return_url: `${process.env.APP_URL || "http://localhost:3000"}/?payment=success&tx_ref=${tx_ref}`
          })
        });
        const data = await response.json();
        if (data && data.status === "success") {
          return res.json({
            status: "success",
            checkout_url: data.data.checkout_url
          });
        } else {
          throw new Error(data.message || "Chapa initiation failure");
        }
      } else {
        // High fidelity sandbox checkout simulation
        const checkout_url = `/checkout-simulator?tx_ref=${tx_ref}&amount=${amount}&email=${encodeURIComponent(email)}&first_name=${encodeURIComponent(first_name)}&mobile=${encodeURIComponent(mobile)}`;
        return res.json({
          status: "success",
          checkout_url
        });
      }
    } catch (err: any) {
      console.error("Chapa API payment failure, falling back to simulator:", err.message);
      const checkout_url = `/checkout-simulator?tx_ref=${tx_ref}&amount=${amount}&email=${encodeURIComponent(email)}&first_name=${encodeURIComponent(first_name)}&mobile=${encodeURIComponent(mobile)}`;
      return res.json({
        status: "success",
        checkout_url,
        warning: "Running in sandbox simulation"
      });
    }
  });

  // --- API ROUTE: Chapa Payment Verify ---
  app.post("/api/payments/verify", async (req, res) => {
    const { tx_ref } = req.body;
    console.log(`Verifying payment for transaction with ID: ${tx_ref}`);
    
    if (!tx_ref) {
      return res.status(400).json({ status: "error", message: "Missing tx_ref value" });
    }

    try {
      const chapaSecretKey = process.env.CHAPA_SECRET_KEY;
      let isVerified = false;

      if (chapaSecretKey) {
        const response = await fetch(`https://api.chapa.co/v1/transaction/verify/${tx_ref}`, {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${chapaSecretKey}`
          }
        });
        const data = await response.json();
        if (data && data.status === "success" && data.data.status === "success") {
          isVerified = true;
        }
      } else {
        // Direct local validation in simulation
        isVerified = true;
      }

      if (isVerified) {
        if (isDbConnected && pool) {
          // Log billing transaction and upgrade director
          await pool.query(`
            INSERT INTO billing_transactions (tx_ref, directorId, amount, currency, email, status, paymentDate)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE status = 'success'
          `, [tx_ref, "director-session", 1999, "ETB", "director@ethio.com", "success", new Date().toISOString()]);

          await pool.query(`
            INSERT INTO directors (id, name, email, companyName, subscriptionTier, paymentVerified)
            VALUES (?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE subscriptionTier = 'Premium', paymentVerified = TRUE
          `, ["director-session", "Director Session", "director@ethio.com", "Ethio Productions", "Premium", 1]);
        }
        return res.json({ status: "success", message: "Casting project database unlocked for Premium Directors!" });
      } else {
        return res.status(400).json({ status: "failed", message: "Verification failed on Chapa endpoint" });
      }
    } catch (err: any) {
      console.error("Verification endpoint failure:", err);
      return res.status(500).json({ status: "error", message: err.message });
    }
  });

  // --- API ROUTE: Checkout Simulator ---
  app.get("/checkout-simulator", (req, res) => {
    const { tx_ref, amount, email, first_name, mobile } = req.query;
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Chapa Payment Sandbox Gateway</title>
        <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet font-sans">
        <style>
          body { background-color: #0c0a09; color: #f5f5f4; font-family: system-ui, sans-serif; }
        </style>
      </head>
      <body class="flex items-center justify-center min-h-screen p-4 bg-stone-950">
        <div class="bg-stone-900 border border-amber-500/20 rounded-3xl p-8 max-w-md w-full shadow-2xl relative overflow-hidden">
          <div class="absolute -top-12 -right-12 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl"></div>
          
          <div class="flex items-center gap-2 mb-6">
            <span class="w-3 h-3 bg-amber-500 rounded-full animate-pulse"></span>
            <span class="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">Chapa Secure Sandbox Gateway</span>
          </div>
          
          <h2 class="text-2xl font-black mb-1 text-white">Chapa Checkouts (Ethiopia)</h2>
          <p class="text-xs text-stone-400 mb-6">Ethiopian Entertainment Guild Billing Gateway (Simulation Mode)</p>
          
          <div class="bg-stone-950 rounded-2xl p-4 border border-stone-850 mb-6 flex flex-col gap-2 font-mono text-xs">
            <div class="flex justify-between border-b border-stone-800 pb-2 mb-1">
              <span class="text-stone-500">CLIENT:</span>
              <span class="font-bold text-white">${first_name || 'Director'} (${email || 'no-email'})</span>
            </div>
            <div class="flex justify-between border-b border-stone-800 pb-2 mb-1">
              <span class="text-stone-500">PHONE:</span>
              <span class="text-stone-300">${mobile || 'N/A'}</span>
            </div>
            <div class="flex justify-between border-b border-stone-800 pb-2 mb-1">
              <span class="text-stone-500">TRANSACTION ID:</span>
              <span class="text-stone-300 text-[10px] break-all">${tx_ref || 'N/A'}</span>
            </div>
            <div class="flex justify-between text-base font-black text-amber-500 pt-2">
              <span>TOTAL COST:</span>
              <span>${amount || '1,999'} ETB</span>
            </div>
          </div>
          
          <p class="text-xs text-stone-400 mb-6 leading-relaxed">
            Please select your preferred instant mobile finance conduit to complete the casting workspace authorization.
          </p>
          
          <div class="flex flex-col gap-3 mb-6">
            <button onclick="pay('telebirr')" class="w-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm py-3 px-4 rounded-xl transition-all flex items-center justify-between shadow-lg cursor-pointer">
              <span class="flex items-center gap-2">📱 Pay via Telebirr</span>
              <span class="text-xs bg-blue-850 px-2 py-0.5 rounded">INSTANT</span>
            </button>
            <button onclick="pay('cbebirr')" class="w-full bg-green-750 hover:bg-green-700 text-white font-extrabold text-sm py-3 px-4 rounded-xl transition-all flex items-center justify-between shadow-lg cursor-pointer">
              <span class="flex items-center gap-2">🏦 CBE Birr (Commercial Bank)</span>
              <span class="text-xs bg-green-900 px-2 py-0.5 rounded">SECURE</span>
            </button>
          </div>
          
          <div class="text-center">
            <button onclick="pay('cancel')" class="text-xs text-stone-550 hover:text-red-400 font-bold transition-colors cursor-pointer">
              ✕ Cancel Transaction
            </button>
          </div>
        </div>
        
        <script>
          async function pay(method) {
            if (method === 'cancel') {
              window.parent.postMessage({ type: 'chapa_payment', status: 'cancelled' }, '*');
              window.location.href = '/?status=cancelled';
              return;
            }
            
            // Show loading state
            document.body.innerHTML = \`
              <div class="text-center flex flex-col items-center justify-center min-h-screen text-stone-100 bg-stone-950">
                <div class="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <h3 class="text-lg font-black text-white">Verifying Transaction with Chapa...</h3>
                <p class="text-xs text-stone-500">Communicating with the Ethiopian decentralized banking ledger</p>
              </div>
            \`;
            
            try {
              const response = await fetch('/api/payments/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tx_ref: '${tx_ref}' })
              });
              const resJson = await response.json();
              if (resJson.status === 'success') {
                document.body.innerHTML = \`
                  <div class="text-center flex flex-col items-center justify-center min-h-screen p-4 text-stone-100 bg-stone-950">
                    <div class="w-16 h-16 bg-emerald-500 text-zinc-950 rounded-full flex items-center justify-center mb-4 text-3xl font-bold">✓</div>
                    <h3 class="text-2xl font-black text-white mb-2 font-sans">Payment Verified!</h3>
                    <p class="text-sm text-stone-400 mb-6 max-w-xs font-sans">Your Premium casting billing subscription has been successfully unlocked.</p>
                    <button onclick="try { window.parent.postMessage({ type: 'chapa_payment', status: 'success', tx_ref: '${tx_ref}' }, '*'); } catch(e){} window.parent.location.href='/?payment=success&tx_ref=${tx_ref}'" class="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold text-sm py-3.5 px-6 rounded-xl transition-all cursor-pointer">
                      Enter Director Suite
                    </button>
                  </div>
                \`;
              } else {
                alert('Verification failed: ' + resJson.message);
              }
            } catch (err) {
              alert('Network error connecting to verify API: ' + err.message);
            }
          }
        </script>
      </body>
      </html>
    `);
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
