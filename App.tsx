import React, { useState } from 'react';
import { Cpu } from './components/Icons';
import InputForm from './components/InputForm';
import OutputDisplay from './components/OutputDisplay';
import { generateMarketingStrategy } from './services/geminiService';
import { ProductInput, DeepaResponse } from './types';

const App: React.FC = () => {
  const [result, setResult] = useState<DeepaResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (input: ProductInput) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await generateMarketingStrategy(input);
      setResult(data);
    } catch (err: any) {
      const errorMessage = err.message || "";
      if (errorMessage.includes("429") || errorMessage.toLowerCase().includes("exhausted")) {
          setError("⚠️ Please wait 30 seconds and try again. (Rate Limit Exceeded)");
      } else if (errorMessage.includes("safety") || errorMessage.includes("blocked")) {
          setError("⚠️ Generation blocked due to safety settings. Please check your inputs.");
      } else {
          setError("⚠️ Generation incomplete. Please try again with simpler inputs or fewer platforms.");
      }
      console.error("App Generation Error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-dark-bg text-gray-100 font-sans selection:bg-brand-500/30">
      
      {/* Header */}
      <header className="border-b border-dark-border bg-dark-surface/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={handleReset}>
            <div className="w-10 h-10 relative flex items-center justify-center">
               <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_15px_rgba(0,255,136,0.3)]" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#00d9ff" />
                      <stop offset="100%" stopColor="#00ff88" />
                    </linearGradient>
                  </defs>
                  
                  {/* Cloud Path Definition based on standard geometry scale ~24px -> ~3.5x */}
                  <g transform="translate(10, 15) scale(3.2)">
                     {/* Back Cloud */}
                     <path 
                       d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"
                       fill="url(#logoGradient)"
                       opacity="0.5"
                       transform="translate(4, -3)"
                     />
                     
                     {/* Front Cloud */}
                     <path 
                       d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"
                       fill="url(#logoGradient)"
                       opacity="0.9"
                       transform="translate(-2, 3)"
                     />
                  </g>
               </svg>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">DEEPA <span className="text-gray-500 font-normal text-sm ml-2 hidden sm:inline-block">| Digital Engine for Enhanced Product Advertising</span></h1>
          </div>
          <div className="text-xs text-gray-500 font-mono hidden sm:block">
            SYSTEM STATUS: ONLINE
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {result ? (
          <OutputDisplay data={result} onReset={handleReset} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden">
             {/* Background Decoration */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-900/10 rounded-full blur-[100px] pointer-events-none" />
             
             <InputForm onSubmit={handleGenerate} isLoading={isLoading} />
             
             {error && (
               <div className="mt-6 p-4 bg-red-900/20 border border-red-500/30 text-red-200 rounded-lg max-w-md text-center text-sm animate-in fade-in slide-in-from-bottom-2">
                 <span className="font-bold block mb-1">Error</span>
                 {error}
               </div>
             )}
          </div>
        )}
      </main>

    </div>
  );
};

export default App;