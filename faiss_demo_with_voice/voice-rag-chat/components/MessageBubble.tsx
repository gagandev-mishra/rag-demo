import React, { useEffect, useRef, useState } from 'react';
import { Message, Sender } from '../types';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isBot = message.sender === Sender.BOT;
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasAudio, setHasAudio] = useState(false);

  useEffect(() => {
    if (message.audioBase64) {
      setHasAudio(true);
      // Optionally auto-play when new message arrives
      // if (audioRef.current) audioRef.current.play().catch(e => console.log("Autoplay blocked", e));
    }
  }, [message.audioBase64]);

  const toggleAudio = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(e => console.error("Play failed", e));
    }
  };

  const handleAudioEnded = () => setIsPlaying(false);
  const handleAudioPlay = () => setIsPlaying(true);
  const handleAudioPause = () => setIsPlaying(false);

  // Construct source for audio element
  // Assuming backend returns raw bytes encoded in base64, we guess mime type. 
  // Usually FastAPI TTS outputs wav or mp3.
  const audioSrc = message.audioBase64 
    ? `data:audio/wav;base64,${message.audioBase64}` 
    : undefined;

  return (
    <div className={`flex w-full ${isBot ? 'justify-start' : 'justify-end'}`}>
      <div
        className={`relative max-w-[85%] sm:max-w-[75%] rounded-2xl px-5 py-4 shadow-sm ${
          isBot
            ? 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
            : 'bg-indigo-600 text-white rounded-tr-none'
        } ${message.isError ? 'bg-red-50 border-red-200 text-red-800' : ''}`}
      >
        {/* Message Text */}
        <div className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
          {message.text}
        </div>

        {/* Audio Player Controls (Only for Bot if audio exists) */}
        {isBot && hasAudio && audioSrc && (
          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center space-x-3">
            <button
              onClick={toggleAudio}
              className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 hover:bg-indigo-200 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="0">
                  <rect x="6" y="4" width="4" height="16"></rect>
                  <rect x="14" y="4" width="4" height="16"></rect>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="0">
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
              )}
            </button>
            <div className="text-xs font-medium text-gray-500">
              {isPlaying ? 'Playing response...' : 'Listen to response'}
            </div>
            <audio 
              ref={audioRef} 
              src={audioSrc} 
              onEnded={handleAudioEnded}
              onPlay={handleAudioPlay}
              onPause={handleAudioPause}
              className="hidden"
            />
          </div>
        )}

        {/* User Audio Indicator */}
        {!isBot && message.isAudio && (
          <div className="mt-1 flex items-center space-x-1 text-indigo-200 text-xs opacity-80">
             <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                <line x1="12" y1="19" x2="12" y2="23"></line>
                <line x1="8" y1="23" x2="16" y2="23"></line>
             </svg>
             <span>Audio sent</span>
          </div>
        )}

        {/* Timestamp */}
        <div
          className={`text-[10px] mt-2 text-right font-medium ${
            isBot ? 'text-gray-400' : 'text-indigo-200'
          }`}
        >
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
};