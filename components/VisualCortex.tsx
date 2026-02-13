import React, { useState, useRef } from 'react';
import { Upload, Scan, AlertCircle } from 'lucide-react';
import { analyzeImage } from '../services/geminiService';

const VisualCortex: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImage(base64String);
        setAnalysis(''); 
        // Auto analyze on upload
        performAnalysis(base64String.split(',')[1]); // Remove data:image/jpeg;base64,
      };
      reader.readAsDataURL(file);
    }
  };

  const performAnalysis = async (base64: string) => {
    setIsAnalyzing(true);
    setAnalysis("SCANNING OBJECT DATA...");
    
    try {
      const result = await analyzeImage(base64, "Analyze this image as if you are JARVIS. Identify objects, assess status, and provide a technical readout.");
      setAnalysis(result);
    } catch (err) {
      setAnalysis("ERROR: OPTICAL SENSORS MALFUNCTION.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="h-full p-6 flex flex-col lg:flex-row gap-6">
      {/* Upload/Preview Section */}
      <div className="flex-1 bg-jarvis-panel border border-jarvis-border flex flex-col relative overflow-hidden group">
        <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
        
        {!image ? (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors border-2 border-dashed border-gray-700 hover:border-jarvis-cyan m-6 rounded-lg"
          >
            <Upload className="w-16 h-16 text-jarvis-cyan mb-4 animate-bounce" />
            <p className="font-mono text-gray-400">UPLOAD VISUAL DATA</p>
            <p className="text-xs text-gray-600 mt-2">SUPPORTS: JPG, PNG</p>
          </div>
        ) : (
          <div className="relative flex-1 flex items-center justify-center bg-black/40 m-6 border border-jarvis-border">
            <img src={image} alt="Analysis Target" className="max-h-full max-w-full object-contain" />
            {isAnalyzing && (
              <div className="absolute inset-0 bg-jarvis-cyan/10 flex items-center justify-center">
                 <div className="w-full h-1 bg-jarvis-cyan/50 absolute top-1/2 animate-pulse" />
                 <Scan className="w-24 h-24 text-jarvis-cyan animate-spin-slow absolute opacity-50" />
              </div>
            )}
            <button 
              onClick={() => { setImage(null); setAnalysis(''); }}
              className="absolute top-2 right-2 bg-black/80 text-white p-2 rounded hover:text-red-400"
            >
              CLEAR
            </button>
          </div>
        )}
        
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
          accept="image/*" 
        />
      </div>

      {/* Analysis Output */}
      <div className="flex-1 bg-jarvis-panel border border-jarvis-border p-6 flex flex-col">
        <div className="flex items-center mb-4 space-x-2 border-b border-gray-800 pb-4">
          <Scan className="text-jarvis-cyan" />
          <h2 className="font-mono text-lg text-white tracking-widest">ANALYSIS PROTOCOL</h2>
        </div>
        
        <div className="flex-1 font-mono text-sm leading-relaxed text-jarvis-accent/80 overflow-y-auto custom-scrollbar">
          {isAnalyzing ? (
             <div className="space-y-2">
               <p className="animate-pulse">> INITIALIZING OPTICAL RECOGNITION...</p>
               <p className="animate-pulse delay-75">> MATCHING PATTERNS...</p>
               <p className="animate-pulse delay-150">> QUERYING NEURAL DATABASE...</p>
             </div>
          ) : analysis ? (
            <div className="whitespace-pre-wrap">{analysis}</div>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-600 flex-col">
              <AlertCircle size={32} className="mb-2 opacity-50" />
              <p>AWAITING VISUAL INPUT</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VisualCortex;
