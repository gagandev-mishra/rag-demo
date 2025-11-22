import React, { useState, useRef } from 'react';

interface AudioRecorderProps {
  onAudioRecorded: (audioBlob: Blob) => void;
  onError: (errorMessage: string) => void;
  disabled: boolean;
}

export const AudioRecorder: React.FC<AudioRecorderProps> = ({ onAudioRecorded, onError, disabled }) => {
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    // Reset error state
    onError('');

    // Check if navigator.mediaDevices exists.
    // Modern browsers remove this API entirely on insecure origins (HTTP),
    // so checking for its existence is the best way to detect support.
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      onError("Microphone API not available. Please ensure you are running on localhost or HTTPS.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Use 'audio/webm' if available (Chrome/Firefox), fallback to default (often mp4 on Safari)
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') 
        ? 'audio/webm;codecs=opus' 
        : '';
        
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType || 'audio/webm' });
        onAudioRecorded(blob);
        
        // Stop all tracks to release microphone and remove "recording" indicator from browser tab
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setIsRecording(true);
    } catch (err: any) {
      console.error("Error accessing microphone:", err);
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        onError("Permission denied. Please allow microphone access in your browser address bar.");
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        onError("No microphone found on this device.");
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        onError("Microphone is busy or locked by another application.");
      } else {
        onError("Could not start recording: " + (err.message || "Unknown error"));
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleClick = () => {
    if (disabled) return;
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <div className="flex flex-col items-center">
      <button
        onClick={handleClick}
        disabled={disabled}
        className={`
          relative group flex items-center justify-center w-20 h-20 rounded-full shadow-lg transition-all duration-300
          ${disabled ? 'bg-gray-200 cursor-not-allowed opacity-50' : 'hover:scale-105 cursor-pointer'}
          ${isRecording ? 'bg-red-500 ring-4 ring-red-200' : 'bg-indigo-600 hover:bg-indigo-700'}
        `}
        title={isRecording ? "Stop Recording" : "Start Recording"}
      >
        {/* Animated Ping Effect when Recording */}
        {isRecording && !disabled && (
          <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 animate-ping"></span>
        )}

        {/* Icon */}
        {isRecording ? (
          // Stop Icon (Square)
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white relative z-10">
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        ) : (
          // Mic Icon
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white relative z-10">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
            <line x1="12" y1="19" x2="12" y2="23"></line>
            <line x1="8" y1="23" x2="16" y2="23"></line>
          </svg>
        )}
      </button>
      
      {isRecording && (
        <div className="mt-2 flex items-center space-x-1">
           <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></div>
           <span className="text-red-500 text-xs font-semibold uppercase tracking-wider">Recording</span>
        </div>
      )}
    </div>
  );
};