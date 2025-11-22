export enum Sender {
  USER = 'user',
  BOT = 'bot',
}

export interface Message {
  id: string;
  sender: Sender;
  text: string;
  timestamp: Date;
  audioBase64?: string; // The raw base64 string from backend
  isAudio?: boolean; // Flag to indicate if this was an audio message source
  isError?: boolean;
}

export interface BackendResponse {
  transcribe_text: string;
  response: string;
  speech_response: string; // Base64 encoded audio
}

export interface BackendError {
  Error: string;
}