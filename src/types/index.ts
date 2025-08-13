import { Timestamp } from 'firebase/firestore';

// User Document Interface
export interface UserDocument {
  email: string;
  displayName: string | null;
  createdAt: Timestamp;
  lastLoginAt: Timestamp;
  apiBaseUrl?: string; // Custom n8n instance override
}

// Run Document Interface
export interface RunDocument {
  ownerUid: string;
  username: string;
  status: 'queued' | 'running' | 'success' | 'error';
  progress: number; // 0-100
  message: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  payload?: RunPayload;
}

// Run Payload Interface (results when complete)
export interface RunPayload {
  account: {
    username: string;
  };
  reels: ReelData[];
  suggestions?: SuggestionData;
  script?: ScriptData;
}

// Reel Data Interface
export interface ReelData {
  media_id: string;
  reel_url: string;
  video_url?: string;
  likes: number;
  comments: number;
  caption?: string;
}

// Suggestion Data Interface
export interface SuggestionData {
  idea: string;
  improvements: string[];
  fact_checks: string[];
}

// Script Data Interface
export interface ScriptData {
  hooks: string[];
  script: string;
  shots: string[];
  on_screen_text: string[];
  cta: string;
}

// API Request/Response Interfaces
export interface StartRunRequest {
  username: string;
}

export interface StartRunResponse {
  runId: string;
}

export interface StatusResponse {
  status: 'queued' | 'running' | 'success' | 'error';
  progress: number;
  message?: string;
}

export interface ResultResponse {
  account: {
    username: string;
  };
  reels: ReelData[];
  suggestions?: SuggestionData;
  script?: ScriptData;
}