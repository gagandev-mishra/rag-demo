import React, { useState, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { MessageList } from './components/MessageList';
import { AudioRecorder } from './components/AudioRecorder';
import { Message, Sender } from './types';
import { sendAudioToBackend } from './services/apiService';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: Sender.BOT,
      text: 'Hello! I am your audio assistant. Press the microphone button to ask me anything.',
      timestamp: new Date(),
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleAudioCaptured = async (audioBlob: Blob) => {
    setIsLoading(true);
    setError(null);

    // Add temporary user message with placeholder text
    const userMsgId = Date.now().toString();
    const userMsg: Message = {
      id: userMsgId,
      sender: Sender.USER,
      text: '🎤 Sending audio...',
      timestamp: new Date(),
      isAudio: true,
    };

    setMessages((prev) => [...prev, userMsg]);

    try {
      const result = await sendAudioToBackend(audioBlob);

      // Update the user message with the actual transcription
      setMessages((prev) => 
        prev.map((msg) => 
          msg.id === userMsgId 
            ? { ...msg, text: result.transcribe_text || 'Audio Message' } 
            : msg
        )
      );

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: Sender.BOT,
        text: result.response,
        audioBase64: result.speech_response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to process audio');
      
      // Update user message to indicate error or leave as is
      setMessages((prev) => 
        prev.map((msg) => 
          msg.id === userMsgId 
            ? { ...msg, text: 'Audio upload failed.' } 
            : msg
        )
      );

      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: Sender.BOT,
        text: 'Sorry, I encountered an error processing your request. Please ensure the backend is running.',
        timestamp: new Date(),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100 max-w-3xl mx-auto shadow-xl overflow-hidden relative">
      <Header />
      
      <main className="flex-1 overflow-y-auto p-4 pb-24 scroll-smooth">
        <MessageList messages={messages} />
        
        {isLoading && (
          <div className="flex justify-start mt-4 mb-2">
            <div className="bg-white rounded-2xl rounded-tl-none py-3 px-4 shadow-sm border border-gray-100 flex items-center space-x-2">
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              <span className="text-xs text-gray-400 ml-2">Processing audio...</span>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </main>

      <div className="absolute bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-gray-200 p-4">
        <div className="max-w-3xl mx-auto flex flex-col items-center justify-center">
          {error && (
            <div className="text-red-500 text-sm mb-2 font-medium bg-red-50 px-3 py-1 rounded-full border border-red-100 text-center">
              {error}
            </div>
          )}
          <AudioRecorder 
            onAudioRecorded={handleAudioCaptured} 
            onError={(msg) => setError(msg)}
            disabled={isLoading} 
          />
          <p className="text-xs text-gray-500 mt-3 font-medium">
            {isLoading ? 'Processing...' : 'Tap mic to record, tap again to send'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;