/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Showreel {
  id: string;
  title: string;
  url: string;
  timestamps: { time: string; note: string }[];
}

export interface AudioClip {
  id: string;
  title: string;
  url: string;
  duration: string;
}

export interface ActorStats {
  playableAgeMin: number;
  playableAgeMax: number;
  heightFt: number;
  heightIn: number;
  eyeColor: string;
  hairColor: string;
  bodyType: string;
  ethnicity: string;
  unionStatus: "SAG-AFTRA" | "AEA (Equity)" | "SAG-Eligible" | "Non-Union";
  languages: string[];
  accents: string[];
  specialTalents: string[];
}

export interface Credit {
  id: string;
  category: "Film" | "TV" | "Theater" | "Commercials";
  project: string;
  role: string;
  director: string;
  productionCo: string;
  year: string;
}

export interface Representation {
  agency: string;
  agentName: string;
  agentEmail: string;
  agentPhone: string;
}

export interface ActorProfile {
  id: string;
  name: string;
  title: string;
  email: string;
  phone: string;
  avatar: string;
  photos: string[];
  showreels: Showreel[];
  audioClips: AudioClip[];
  stats: ActorStats;
  credits: Credit[];
  representation: Representation;
}

export interface Role {
  id: string;
  projectId: string;
  projectTitle: string;
  name: string;
  characterAgeMin: number;
  characterAgeMax: number;
  genderLook: "Male" | "Female" | "Any" | "Non-Binary";
  description: string;
  requiredSkills: string[];
  attachedSides?: string;
}

export interface Project {
  id: string;
  title: string;
  type: "Film" | "TV" | "Theater" | "Commercial";
  description: string;
  productionCompany: string;
  castingDirector: string;
  status: "Active" | "Completed" | "Draft";
  roles: Role[];
}

export interface Application {
  id: string;
  actorId: string;
  actorName: string;
  actorPhoto: string;
  projectId: string;
  roleId: string;
  roleName: string;
  projectTitle: string;
  status: "Applied" | "Maybe" | "Shortlisted" | "Passed";
  appliedDate: string;
  selfTapeUrl?: string;
  selfTapeSubmitted?: boolean;
  aiTranscript?: { timestamp: string; marker: string; text: string }[];
}

export interface Message {
  id: string;
  sender: "actor" | "director";
  senderName: string;
  actorId: string; // identifies the unique thread between this actor and director
  text: string;
  timestamp: string;
  read: boolean;
}

export interface Lightbox {
  id: string;
  name: string;
  description: string;
  actorIds: string[];
}

export interface AuditionSession {
  id: string;
  actorId: string;
  actorName: string;
  roleId: string;
  roleName: string;
  projectTitle: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  durationMin: number;
  notes: string;
  status: "Scheduled" | "Confirmed" | "Completed" | "Declined";
  sidesAttached?: string;
}
