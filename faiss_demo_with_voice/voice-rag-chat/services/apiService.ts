import { API_ENDPOINTS } from '../constants';
import { BackendResponse, BackendError } from '../types';

export const sendAudioToBackend = async (audioBlob: Blob): Promise<BackendResponse> => {
  const formData = new FormData();
  
  // The backend expects 'audio_file' as the key
  // We give it a filename 'recording.wav' or 'recording.webm' depending on browser
  // but 'audio.blob' is usually sufficient for FastAPI to read.
  formData.append('audio_file', audioBlob, 'recording.webm');

  try {
    const response = await fetch(API_ENDPOINTS.ASK_AUDIO, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Server Error: ${response.status} ${errorText}`);
    }

    const data = await response.json();

    // Check if the backend returned the custom error format
    if ((data as BackendError).Error) {
      throw new Error((data as BackendError).Error);
    }

    return data as BackendResponse;
  } catch (error) {
    console.error("API Call Failed:", error);
    throw error;
  }
};