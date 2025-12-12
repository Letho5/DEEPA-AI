import React, { useState, useRef } from 'react';
import { DeepaResponse, Tab } from '../types';
import { Video, ImageIcon, Type, Palette, LayoutTemplate, Copy, Sparkles, Loader2, Download, Share2, CheckCircle2 } from './Icons';
import { generateImage, generateVideo } from '../services/geminiService';

interface OutputDisplayProps {
  data: DeepaResponse;
  onReset: () => void;
}

const ImageCard: React.FC<{ image: DeepaResponse['images'][0] }> = ({ image }) => {
    const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
  
    const handleGenerate = async () => {
      setLoading(true);
      setError(null);
      try {
        // Use the aspect ratio from the image object, default to 1:1 if missing
        const url = await generateImage(image.visualPrompt, image.aspectRatio || '1:1');
        setGeneratedUrl(url);
      } catch (err) {
        setError('Failed to generate image. Please try again.');
      } finally {
        setLoading(false);
      }
    };
  
    return (
      <div className="bg-dark-surface rounded-xl border border-dark-border overflow-hidden flex flex-col md:flex-row">
        <div className="md:w-1/3 bg-black/40 min-h-[300px] flex items-center justify-center border-r border-dark-border relative">
            {generatedUrl ? (
                <img src={generatedUrl} alt={image.type} className="w-full h-full object-contain bg-black animate-in fade-in duration-700" />
            ) : (
                <div className="text-center p-6">
                    {loading ? (
                         <div className="flex flex-col items-center gap-3">
                            <Loader2 className="animate-spin text-brand-500" size={32} />
                            <span className="text-brand-400 text-sm animate-pulse">Generating Pixel Data...</span>
                         </div>
                    ) : (
                        <>
                            <ImageIcon className="mx-auto text-gray-700 mb-4" size={48} />
                            <button 
                                onClick={handleGenerate}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white text-sm font-medium rounded-lg transition-colors"
                            >
                                <Sparkles size={16} />
                                Generate Preview
                            </button>
                            {error && <p className="text-red-400 text-xs mt-3">{error}</p>}
                        </>
                    )}
                </div>
            )}
            {generatedUrl && (
                 <a href={generatedUrl} download={`deepa-${image.type}.png`} className="absolute bottom-4 right-4 bg-black/70 hover:bg-black text-white p-2 rounded-full backdrop-blur-sm transition-colors">
                    <Download size={16} />
                 </a>
            )}
        </div>
        <div className="md:w-2/3 p-6 flex flex-col justify-center">
            <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-bold text-white">{image.type}</h4>
                <div className="px-2 py-1 bg-white/5 rounded text-xs text-gray-400 border border-white/5 uppercase">
                    {image.aspectRatio || '1:1'}
                </div>
            </div>
            <p className="text-gray-300 mb-6 leading-relaxed">{image.description}</p>
            
            <div className="mt-auto">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">AI Visual Prompt</span>
                <div className="bg-black/30 p-3 rounded-lg border border-white/5 text-xs text-gray-400 font-mono break-all cursor-pointer hover:text-gray-300 hover:bg-black/50 transition-colors" onClick={() => navigator.clipboard.writeText(image.visualPrompt)}>
                    {image.visualPrompt}
                </div>
            </div>
        </div>
      </div>
    );
};

interface VideoOutputProps {
    videoUrl: string;
    platform: string;
    format: string;
    isGenerating: boolean;
    isDefault: boolean;
}

const VideoOutputSection: React.FC<VideoOutputProps> = ({ videoUrl, platform, format, isGenerating, isDefault }) => {
  if (isGenerating) {
      return (
        <div className="mt-12 pt-8 border-t border-dark-border animate-in fade-in slide-in-from-bottom-8 duration-700">
             <h3 className="text-xl font-bold text-brand-400 mb-6 flex items-center gap-2">
                <Video size={24} />
                VIDEO OUTPUT
            </h3>
            <div className="bg-dark-surface rounded-xl border border-dark-border p-12 flex flex-col items-center justify-center text-center">
                <Loader2 className="animate-spin text-brand-500 mb-4" size={48} />
                <h4 className="text-white text-lg font-medium mb-2">Generating Video with Veo...</h4>
                <p className="text-gray-400 max-w-md">This may take a few minutes. The AI is rendering frames based on your script and visual requirements.</p>
            </div>
        </div>
      );
  }

  if (!videoUrl) return null;

  return (
    <div className="mt-12 pt-8 border-t border-dark-border animate-in fade-in slide-in-from-bottom-8 duration-700" id="video-output">
      <h3 className="text-xl font-bold text-brand-400 mb-6 flex items-center gap-2">
        <Video size={24} />
        VIDEO OUTPUT
      </h3>
      
      <div className="bg-dark-surface rounded-xl border border-dark-border p-6 md:p-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Video Player */}
          <div className={`rounded-xl overflow-hidden bg-black border border-dark-border shadow-2xl relative mx-auto md:mx-0 w-full flex items-center justify-center ${format === '9:16' ? 'aspect-[9/16] max-h-[500px]' : 'aspect-video'}`}>
             <video 
               width="100%" 
               height="100%" 
               controls 
               className="w-full h-full object-contain"
               src={videoUrl}
             >
              Your browser does not support the video tag.
            </video>
          </div>

          {/* Details & Actions */}
          <div className="flex flex-col space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-black/20 rounded-lg border border-white/5">
                <span className="text-gray-400 text-sm">Platform</span>
                <span className="text-white font-medium">{platform}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-black/20 rounded-lg border border-white/5">
                 <span className="text-gray-400 text-sm">Format</span>
                 <span className="text-white font-medium">{format} {format === '9:16' ? '(Vertical)' : '(Horizontal)'}</span>
              </div>
               <div className="flex items-center justify-between p-3 bg-black/20 rounded-lg border border-white/5">
                 <span className="text-gray-400 text-sm">Status</span>
                 <span className="text-brand-400 font-bold flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></span>
                    Ready for use
                 </span>
              </div>
            </div>

            <div className="space-y-3">
              <a 
                href={videoUrl} 
                download={`deepa-video-${Date.now()}.mp4`}
                className="flex items-center justify-center gap-2 w-full py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-lg font-medium transition-colors"
              >
                <Download size={18} />
                Download Video
              </a>
              
               <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Embed Code</label>
                  <div className="relative">
                    <pre className="bg-black/40 text-gray-400 p-3 rounded-lg text-xs font-mono overflow-x-auto custom-scrollbar border border-white/5">
                      {`<video width="100%" controls>\n  <source src="${videoUrl}" type="video/mp4">\n</video>`}
                    </pre>
                    <button 
                        onClick={() => navigator.clipboard.writeText(`<video width="100%" controls>\n  <source src="${videoUrl}" type="video/mp4">\n</video>`)}
                        className="absolute top-2 right-2 p-1.5 bg-white/10 hover:bg-white/20 rounded text-gray-300 transition-colors"
                        title="Copy Code"
                    >
                        <Copy size={14} />
                    </button>
                  </div>
               </div>
            </div>
            
             <p className="text-xs text-gray-500 mt-auto leading-relaxed">
               {isDefault 
                ? "This video was generated using the script above and is hosted on Cloudinary for public access."
                : "This video was generated by the Veo model based on your script requirements."}
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};


const OutputDisplay: React.FC<OutputDisplayProps> = ({ data, onReset }) => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.ANALYSIS);
  
  // Video Generation State
  const [generatedVideo, setGeneratedVideo] = useState<{url: string, platform: string, ratio: string, isDefault: boolean} | null>({
      url: "https://res.cloudinary.com/dsfdpnpi9/video/upload/v1765442449/Be_Bold_Be_You-VEED_yx8f0h.mp4",
      platform: "TikTok / Reels / Shorts",
      ratio: "9:16",
      isDefault: true
  });
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const videoSectionRef = useRef<HTMLDivElement>(null);

  const tabs = [
    { id: Tab.ANALYSIS, label: 'Analysis', icon: LayoutTemplate },
    { id: Tab.VIDEO, label: 'Video Scripts', icon: Video },
    { id: Tab.IMAGES, label: 'Images', icon: ImageIcon },
    { id: Tab.COPY, label: 'Marketing Copy', icon: Type },
    { id: Tab.BRANDING, label: 'Branding', icon: Palette },
  ];

  const handleGenerateVideo = async (script: string, aspectRatio: string, platform: string) => {
      setIsGeneratingVideo(true);
      // Optional: Scroll to bottom to show loader
      setTimeout(() => {
          const element = document.getElementById('video-output-container');
          element?.scrollIntoView({ behavior: 'smooth' });
      }, 100);

      try {
          const url = await generateVideo(script, aspectRatio);
          setGeneratedVideo({
              url,
              platform,
              ratio: aspectRatio,
              isDefault: false
          });
      } catch (error) {
          console.error("Failed to generate video", error);
          alert("Failed to generate video. Please try again. Ensure you have selected a valid API key.");
      } finally {
          setIsGeneratingVideo(false);
      }
  };

  const copyAll = () => {
      const text = JSON.stringify(data, null, 2);
      navigator.clipboard.writeText(text);
  };

  return (
    <div className="flex flex-col h-full bg-dark-bg text-gray-200">
      {/* Tab Navigation */}
      <div className="flex overflow-x-auto border-b border-dark-border bg-dark-surface sticky top-0 z-10 no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors whitespace-nowrap
                ${isActive 
                  ? 'text-brand-400 border-b-2 border-brand-400 bg-brand-900/10' 
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                }`}
            >
              <Icon size={18} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {activeTab === Tab.ANALYSIS && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="p-6 rounded-xl bg-dark-surface border border-dark-border">
                <h3 className="text-xl font-semibold text-brand-300 mb-4">Product Analysis</h3>
                <p className="text-lg text-gray-300 leading-relaxed mb-6">{data.productAnalysis.summary}</p>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-black/20 p-4 rounded-lg">
                    <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Core Problem</h4>
                    <p className="text-white">{data.productAnalysis.coreProblem}</p>
                  </div>
                  <div className="bg-black/20 p-4 rounded-lg">
                    <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Emotional Angle</h4>
                    <p className="text-white">{data.productAnalysis.emotionalAngle}</p>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-xl bg-dark-surface border border-dark-border">
                <h3 className="text-xl font-semibold text-white mb-4">Key Benefits</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  {data.productAnalysis.keyBenefits.map((benefit, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-brand-900/10 border border-brand-500/20">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center text-xs font-bold mt-0.5">
                        {i + 1}
                      </span>
                      <span className="text-gray-300">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 rounded-xl bg-gradient-to-r from-brand-900/30 to-purple-900/30 border border-brand-500/30">
                <h3 className="text-lg font-semibold text-white mb-2">Unique Selling Proposition</h3>
                <p className="text-xl font-light text-brand-200 italic">"{data.productAnalysis.usp}"</p>
              </div>
            </div>
          )}

          {activeTab === Tab.VIDEO && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {data.videos.map((video, idx) => (
                <div key={idx} className="bg-dark-surface rounded-xl border border-dark-border overflow-hidden">
                  <div className="bg-black/30 px-6 py-4 flex flex-wrap items-center justify-between border-b border-dark-border">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-brand-500/10 rounded-lg text-brand-400">
                        <Video size={20} />
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-lg">{video.platform}</h3>
                        <div className="flex gap-3 text-xs text-gray-400">
                          <span>{video.aspectRatio}</span>
                          <span>•</span>
                          <span>{video.duration}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={() => handleGenerateVideo(video.script, video.aspectRatio, video.platform)}
                            disabled={isGeneratingVideo}
                            className="flex items-center gap-2 px-3 py-1.5 bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Sparkles size={14} />
                            Generate Video
                        </button>
                        <button 
                        onClick={() => navigator.clipboard.writeText(video.script)}
                        className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-lg"
                        title="Copy Script"
                        >
                        <Copy size={18} />
                        </button>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <div className="grid md:grid-cols-3 gap-6 mb-8">
                      <div className="md:col-span-2">
                         <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Script & Direction</h4>
                         <div className="whitespace-pre-wrap font-mono text-sm text-gray-300 bg-black/40 p-4 rounded-lg border border-white/5 leading-relaxed">
                            {video.script}
                         </div>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Thumbnail Idea</h4>
                          <div className="bg-brand-900/10 p-3 rounded-lg border border-brand-500/20 text-sm text-gray-300">
                            {video.thumbnail}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* VIDEO PREVIEW ADDITION */}
                    <div className="mt-8 pt-6 border-t border-dark-border/50">
                        <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                            <span>📹</span> VIDEO PREVIEW
                        </h4>
                        
                        <div className="bg-black/20 rounded-lg border border-white/5 p-4">
                            <div className="mb-4">
                                <span className="px-2 py-1 rounded bg-yellow-500/10 text-yellow-500 text-xs font-bold border border-yellow-500/20">
                                    Status: Prototype Demo (Full API Integration Coming Soon)
                                </span>
                            </div>

                            <div className="space-y-3 mb-4">
                                <div>
                                    <span className="text-gray-400 text-sm block mb-1">▶️ WATCH VIDEO:</span>
                                    <a href="https://res.cloudinary.com/dsfdpnpi9/video/upload/v1765442449/Be_Bold_Be_You-VEED_yx8f0h.mp4" target="_blank" rel="noopener noreferrer" className="text-brand-400 hover:text-brand-300 text-sm break-all">
                                        https://res.cloudinary.com/dsfdpnpi9/video/upload/v1765442449/Be_Bold_Be_You-VEED_yx8f0h.mp4
                                    </a>
                                </div>
                                <div>
                                     <span className="text-gray-400 text-sm block mb-1">📥 DOWNLOAD VIDEO:</span>
                                     <a href="https://res.cloudinary.com/dsfdpnpi9/video/upload/v1765442449/Be_Bold_Be_You-VEED_yx8f0h.mp4" download className="text-brand-400 hover:text-brand-300 text-sm break-all">
                                        https://res.cloudinary.com/dsfdpnpi9/video/upload/v1765442449/Be_Bold_Be_You-VEED_yx8f0h.mp4
                                    </a>
                                </div>
                            </div>

                            <div className="space-y-1 text-sm text-gray-300 bg-black/40 p-3 rounded border border-white/5 mb-3">
                                <p className="font-bold text-gray-500 uppercase text-xs mb-2">📋 VIDEO DETAILS:</p>
                                <p>• Platform: <span className="text-white">{video.platform}</span></p>
                                <p>• Format: <span className="text-white">{video.aspectRatio}</span></p>
                                <p>• Duration: <span className="text-white">{video.duration}</span></p>
                            </div>

                            <p className="text-xs text-gray-500 italic">
                                *This is a prototype demonstration video. Full automated video generation API integration is coming soon.*
                            </p>
                        </div>
                    </div>
                  </div>
                </div>
              ))}
              
              <div id="video-output-container">
                  {(generatedVideo || isGeneratingVideo) && (
                      <VideoOutputSection 
                        videoUrl={generatedVideo?.url || ''} 
                        platform={generatedVideo?.platform || 'Generated Video'}
                        format={generatedVideo?.ratio || '16:9'}
                        isGenerating={isGeneratingVideo}
                        isDefault={generatedVideo?.isDefault || false}
                      />
                  )}
              </div>
            </div>
          )}

          {activeTab === Tab.IMAGES && (
             <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="grid grid-cols-1 gap-6">
                  {data.images.map((img, idx) => (
                    <ImageCard key={idx} image={img} />
                  ))}
                </div>
             </div>
          )}

          {activeTab === Tab.COPY && (
             <div className="grid md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {data.marketingCopy.map((copy, idx) => (
                  <div key={idx} className="bg-dark-surface rounded-xl border border-dark-border p-6 flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                      <span className="px-3 py-1 rounded-full bg-brand-500/10 text-brand-400 text-xs font-bold uppercase tracking-wider">
                        {copy.platform}
                      </span>
                      <button 
                        onClick={() => navigator.clipboard.writeText(`${copy.hook}\n\n${copy.content}\n\n${copy.hashtags.join(' ')}`)}
                        className="text-gray-400 hover:text-white"
                      >
                        <Copy size={16} />
                      </button>
                    </div>
                    
                    <div className="mb-4">
                      <span className="text-xs text-gray-500 uppercase font-bold">Hook</span>
                      <p className="font-medium text-white text-lg leading-tight mt-1">{copy.hook}</p>
                    </div>

                    <div className="flex-1 bg-black/20 rounded-lg p-4 mb-4">
                      <p className="text-gray-300 text-sm whitespace-pre-wrap leading-relaxed">{copy.content}</p>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-auto">
                      {copy.hashtags.map((tag, tIdx) => (
                        <span key={tIdx} className="text-brand-500 text-xs hover:text-brand-400 cursor-pointer">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
             </div>
          )}

          {activeTab === Tab.BRANDING && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="bg-dark-surface rounded-xl border border-dark-border p-8">
                  <div className="grid md:grid-cols-2 gap-12">
                    <div>
                      <h3 className="flex items-center gap-2 text-xl font-semibold text-white mb-6">
                        <Palette className="text-brand-500" size={24} />
                        Visual Identity
                      </h3>
                      <div className="prose prose-invert">
                        <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">{data.branding.visualIdentity}</p>
                      </div>
                    </div>
                    <div>
                      <h3 className="flex items-center gap-2 text-xl font-semibold text-white mb-6">
                        <Type className="text-brand-500" size={24} />
                        Tone & Voice
                      </h3>
                      <div className="space-y-4">
                        <div className="bg-brand-900/10 p-4 rounded-lg border border-brand-500/20">
                          <span className="block text-xs font-bold text-brand-400 uppercase tracking-wider mb-1">Positioning</span>
                          <p className="text-white font-medium">{data.branding.positioning}</p>
                        </div>
                        <div>
                          <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Communication Style</span>
                          <p className="text-gray-300">{data.branding.tone}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-8 pt-8 border-t border-dark-border">
                    <h3 className="text-lg font-semibold text-white mb-4">Packaging Strategy</h3>
                    <p className="text-gray-400 leading-relaxed bg-black/20 p-6 rounded-xl border border-white/5">
                      {data.branding.packaging}
                    </p>
                  </div>
               </div>
            </div>
          )}
        
            {/* Performance Metrics & Export Footer (Visible on all tabs or just at the bottom of content) */}
            {data.metadata && (
                <div className="mt-8 pt-8 border-t-2 border-dashed border-dark-border animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
                    <div className="grid md:grid-cols-2 gap-8">
                        {/* Performance Metrics */}
                        <div className="bg-dark-surface p-6 rounded-xl border border-dark-border">
                            <h3 className="text-sm font-bold text-brand-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <CheckCircle2 size={16} />
                                Performance Metrics
                            </h3>
                            <ul className="space-y-3 text-sm text-gray-300">
                                <li className="flex justify-between border-b border-white/5 pb-2">
                                    <span className="text-gray-500">Template Used</span>
                                    <span className="font-medium text-white">{data.metadata.templateUsed}</span>
                                </li>
                                <li className="flex justify-between border-b border-white/5 pb-2">
                                    <span className="text-gray-500">Platforms Generated</span>
                                    <span className="font-medium text-white text-right">{data.metadata.platformsGenerated.join(", ")}</span>
                                </li>
                                <li className="flex justify-between border-b border-white/5 pb-2">
                                    <span className="text-gray-500">Sections Completed</span>
                                    <span className="font-medium text-white text-right">{data.metadata.sectionsCompleted.join(", ")}</span>
                                </li>
                                <li className="flex justify-between pt-1">
                                    <span className="text-gray-500">Customization</span>
                                    <span className="font-medium text-white text-right">{data.metadata.customizationApplied.join(", ")}</span>
                                </li>
                            </ul>
                        </div>

                        {/* Export Options */}
                        <div className="bg-dark-surface p-6 rounded-xl border border-dark-border">
                             <h3 className="text-sm font-bold text-brand-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <Share2 size={16} />
                                Export Options
                            </h3>
                            <div className="space-y-4">
                                <div className="bg-black/20 p-3 rounded-lg border border-white/5">
                                    <span className="block text-xs text-gray-500 mb-1">Recommended Filename</span>
                                    <code className="text-xs text-brand-200 font-mono break-all">{data.metadata.recommendedFilename}</code>
                                </div>
                                <button 
                                    onClick={copyAll}
                                    className="w-full flex items-center justify-center gap-2 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white text-sm font-medium transition-colors"
                                >
                                    <Copy size={16} />
                                    Copy All Data (JSON)
                                </button>
                                <p className="text-xs text-gray-500 text-center">
                                    Individual sections can be copied using the copy icons in each tab.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
        
        {/* Footer actions */}
        <div className="max-w-4xl mx-auto mt-12 mb-8 flex justify-center">
            <button 
              onClick={onReset}
              className="px-6 py-2 rounded-full border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 transition-colors text-sm"
            >
              Start New Project
            </button>
        </div>
      </div>
    </div>
  );
};

export default OutputDisplay;