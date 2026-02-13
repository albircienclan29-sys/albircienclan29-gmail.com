import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Activity, Wifi, Volume2, Radio } from 'lucide-react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

const VoiceAssistant: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isTalking, setIsTalking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Audio Context Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  
  // Playback Refs
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Connection Ref
  const sessionRef = useRef<any>(null); // Keeping session reference if needed

  const apiKey = process.env.API_KEY || '';
  const ai = new GoogleGenAI({ apiKey });

  const disconnect = () => {
    // Stop microphone
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    // Disconnect audio nodes
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    // Close context
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    // Stop playback
    sourcesRef.current.forEach(source => source.stop());
    sourcesRef.current.clear();
    
    // Close session if method available (Live API specific close handling is usually implicit via connection drop or specialized method)
    // Here we just rely on cleaning up local state as the API wrapper handles socket closure on unmount ideally, 
    // but explicit close isn't strictly documented in the prompt snippet for the `ai.live` object itself, 
    // assume garbage collection or manual handling if exposed. 
    // In this simulation, we reset state.
    
    setIsConnected(false);
    setIsTalking(false);
  };

  const connect = async () => {
    try {
      setError(null);
      
      // 1. Setup Audio Contexts
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const inputCtx = new AudioContextClass({ sampleRate: 16000 });
      const outputCtx = new AudioContextClass({ sampleRate: 24000 });
      audioContextRef.current = outputCtx; // Store output context for playback timing

      // 2. Get Microphone Stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // 3. Connect to Gemini Live
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            
            // Setup Input Processing
            const source = inputCtx.createMediaStreamSource(stream);
            sourceRef.current = source;
            
            // Using ScriptProcessor as per prompt example (note: deprecated in modern web but required by prompt instructions)
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;

            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              
              sessionPromise.then(session => {
                  session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(processor);
            processor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            
            if (base64Audio) {
              setIsTalking(true);
              const ctx = audioContextRef.current;
              if (ctx) {
                // Time sync
                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
                
                const audioBuffer = await decodeAudioData(
                  decode(base64Audio),
                  ctx,
                  24000,
                  1
                );

                const source = ctx.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(ctx.destination);
                
                source.addEventListener('ended', () => {
                   sourcesRef.current.delete(source);
                   if (sourcesRef.current.size === 0) setIsTalking(false);
                });

                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += audioBuffer.duration;
                sourcesRef.current.add(source);
              }
            }
            
            if (message.serverContent?.interrupted) {
                sourcesRef.current.forEach(s => s.stop());
                sourcesRef.current.clear();
                nextStartTimeRef.current = 0;
                setIsTalking(false);
            }
          },
          onclose: () => {
            setIsConnected(false);
          },
          onerror: (e) => {
            console.error(e);
            setError("Connection disrupted.");
            setIsConnected(false);
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Fenrir' } } // Fenrir sounds deeper, maybe more Jarvis-like?
          },
          systemInstruction: "You are JARVIS. You are helpful, concise, and sound like a highly advanced AI system."
        }
      });
      
    } catch (err) {
      console.error(err);
      setError("Unable to initialize voice protocols.");
    }
  };

  // Helper Functions from Prompt
  function createBlob(data: Float32Array): { data: string, mimeType: string } {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  }

  function encode(bytes: Uint8Array) {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  function decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  async function decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, []);

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 bg-jarvis-dark/50 relative">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
         <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-jarvis-cyan/5 rounded-full blur-3xl animate-pulse"></div>
         <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl animate-pulse delay-700"></div>
      </div>

      <div className="z-10 text-center space-y-8">
        <div className="relative">
          <div className={`w-48 h-48 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${
            isConnected 
              ? 'border-jarvis-cyan shadow-[0_0_50px_rgba(0,240,255,0.3)]' 
              : 'border-gray-700 shadow-none'
          }`}>
             <div className={`w-40 h-40 rounded-full flex items-center justify-center bg-black/40 backdrop-blur-md relative overflow-hidden`}>
                {isConnected ? (
                   isTalking ? (
                     <Activity size={64} className="text-jarvis-cyan animate-bounce" />
                   ) : (
                     <div className="flex items-center space-x-1 h-8">
                        <div className="w-2 h-8 bg-jarvis-cyan animate-pulse"></div>
                        <div className="w-2 h-12 bg-jarvis-cyan animate-pulse delay-75"></div>
                        <div className="w-2 h-6 bg-jarvis-cyan animate-pulse delay-150"></div>
                     </div>
                   )
                ) : (
                  <MicOff size={48} className="text-gray-600" />
                )}
             </div>
             
             {/* Rotating Rings */}
             {isConnected && (
               <>
                <div className="absolute inset-0 border border-jarvis-cyan/30 rounded-full animate-spin-slow border-t-transparent border-l-transparent"></div>
                <div className="absolute -inset-4 border border-jarvis-cyan/10 rounded-full animate-spin-slow animation-delay-500 border-b-transparent border-r-transparent"></div>
               </>
             )}
          </div>
        </div>

        <div className="space-y-4">
           <h2 className="text-3xl font-display tracking-widest text-white">
             {isConnected ? (isTalking ? 'J.A.R.V.I.S. SPEAKING' : 'LISTENING...') : 'VOICE INTERFACE OFFLINE'}
           </h2>
           
           {error && (
             <p className="text-red-400 font-mono text-sm">{error}</p>
           )}

           <button
             onClick={isConnected ? disconnect : connect}
             className={`px-8 py-3 rounded-sm font-mono tracking-widest border transition-all duration-300 ${
               isConnected 
                 ? 'border-red-500 text-red-500 hover:bg-red-500/10' 
                 : 'border-jarvis-cyan text-jarvis-cyan hover:bg-jarvis-cyan/10'
             }`}
           >
             {isConnected ? 'TERMINATE UPLINK' : 'INITIALIZE VOICE PROTOCOL'}
           </button>
        </div>
        
        <div className="flex justify-center space-x-8 text-xs font-mono text-gray-500">
           <div className="flex items-center space-x-2">
             <Wifi size={14} className={isConnected ? "text-jarvis-cyan" : ""} />
             <span>{isConnected ? "CONNECTED" : "DISCONNECTED"}</span>
           </div>
           <div className="flex items-center space-x-2">
             <Radio size={14} className={isTalking ? "text-jarvis-cyan" : ""} />
             <span>STREAM 16kHz</span>
           </div>
           <div className="flex items-center space-x-2">
             <Volume2 size={14} className={isConnected ? "text-jarvis-cyan" : ""} />
             <span>GAIN: NORMAL</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceAssistant;
