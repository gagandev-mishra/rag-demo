// Assumes the FastAPI backend is running on localhost:8000
// If testing in a different environment, change this URL.
export const BACKEND_API_URL = 'https://backend-voice-rag-d4eghkhshugyfshu.southindia-01.azurewebsites.net';
// export const BACKEND_API_URL = 'http://127.0.0.1:8000';

export const API_ENDPOINTS = {
  ASK_AUDIO: `${BACKEND_API_URL}/ask-me-audio`,
};