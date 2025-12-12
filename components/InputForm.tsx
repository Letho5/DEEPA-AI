import React, { useState } from 'react';
import { ProductInput } from '../types';
import { PLATFORM_OPTIONS, GOAL_OPTIONS, TONE_OPTIONS } from '../constants';
import { Sparkles, Loader2, ChevronRight, AlertCircle, CheckCircle2 } from './Icons';

interface InputFormProps {
  onSubmit: (data: ProductInput) => void;
  isLoading: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<ProductInput>({
    productName: '',
    description: '',
    targetMarket: '',
    goal: GOAL_OPTIONS[0],
    platforms: [],
    tone: '',
    extraInfo: ''
  });
  const [validationMsg, setValidationMsg] = useState<{type: 'error' | 'success', text: string} | null>(null);

  const togglePlatform = (platform: string) => {
    setFormData(prev => ({
      ...prev,
      platforms: prev.platforms.includes(platform)
        ? prev.platforms.filter(p => p !== platform)
        : [...prev.platforms, platform]
    }));
  };

  const validateAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationMsg(null);

    // 1. Product Name Validation
    if (!formData.productName.trim()) {
      setValidationMsg({ type: 'error', text: '❌ Please provide a product name.' });
      return;
    }

    // 2. Product Description Validation
    if (formData.description.trim().length < 50) {
      setValidationMsg({ type: 'error', text: '❌ Please provide more product details (minimum 50 characters).' });
      return;
    }

    // 3. Target Market Validation
    if (!formData.targetMarket.trim()) {
      setValidationMsg({ type: 'error', text: '❌ Please describe your target market.' });
      return;
    }

    // 4. Platform Validation (Implicitly handled by disabled button, but good to double check)
    if (formData.platforms.length === 0) {
      setValidationMsg({ type: 'error', text: '❌ Please select at least one platform.' });
      return;
    }

    // Success
    setValidationMsg({ type: 'success', text: '✅ Inputs validated. Generating content...' });
    
    // Slight delay to show the success message before loading state takes over
    setTimeout(() => {
        onSubmit(formData);
        setValidationMsg(null);
    }, 1000);
  };

  return (
    <div className="max-w-2xl mx-auto w-full">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">New Project</h2>
        <p className="text-gray-400">Define your product parameters to initialize the Deepa Engine.</p>
      </div>

      <form onSubmit={validateAndSubmit} className="space-y-8">
        {/* Validation Message Banner */}
        {validationMsg && (
            <div className={`p-4 rounded-lg border flex items-center gap-3 animate-in fade-in slide-in-from-top-2 ${
                validationMsg.type === 'error' 
                ? 'bg-red-900/20 border-red-500/30 text-red-200' 
                : 'bg-green-900/20 border-green-500/30 text-green-200'
            }`}>
                {validationMsg.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}
                <span className="font-medium">{validationMsg.text}</span>
            </div>
        )}

        {/* Section 1: Product Basics */}
        <div className="bg-dark-surface p-6 rounded-xl border border-dark-border space-y-4 shadow-lg">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Product Name</label>
            <input
              type="text"
              className="w-full bg-black/30 border border-dark-border rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all placeholder-gray-600"
              placeholder="e.g. Lumina Smart Bottle"
              value={formData.productName}
              onChange={e => setFormData({ ...formData, productName: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Product Description</label>
            <textarea
              rows={3}
              className="w-full bg-black/30 border border-dark-border rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all placeholder-gray-600 custom-scrollbar"
              placeholder="What is it? What does it do? (Min 50 chars)"
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
            />
            <div className={`text-xs mt-1 text-right ${formData.description.length < 50 ? 'text-gray-500' : 'text-green-500'}`}>
                {formData.description.length}/50 characters
            </div>
          </div>
        </div>

        {/* Section 2: Strategy */}
        <div className="bg-dark-surface p-6 rounded-xl border border-dark-border space-y-6 shadow-lg">
            <div className="grid md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Target Market</label>
                    <input
                    type="text"
                    className="w-full bg-black/30 border border-dark-border rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all placeholder-gray-600"
                    placeholder="e.g. Busy professionals, 25-40"
                    value={formData.targetMarket}
                    onChange={e => setFormData({ ...formData, targetMarket: e.target.value })}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Campaign Goal</label>
                    <div className="relative">
                        <select
                            className="w-full bg-black/30 border border-dark-border rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none appearance-none cursor-pointer"
                            value={formData.goal}
                            onChange={e => setFormData({ ...formData, goal: e.target.value })}
                        >
                            {GOAL_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                        <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-gray-500 pointer-events-none" size={16}/>
                    </div>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">Target Platforms</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {PLATFORM_OPTIONS.map(platform => {
                        const isSelected = formData.platforms.includes(platform);
                        return (
                            <button
                                key={platform}
                                type="button"
                                onClick={() => togglePlatform(platform)}
                                className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
                                    isSelected
                                        ? 'bg-brand-600 border-brand-500 text-white shadow-[0_0_10px_rgba(20,184,166,0.3)]'
                                        : 'bg-black/20 border-dark-border text-gray-400 hover:border-gray-600 hover:text-gray-200'
                                }`}
                            >
                                {platform}
                            </button>
                        );
                    })}
                </div>
                {formData.platforms.length === 0 && (
                    <p className="text-red-400 text-xs mt-2">* Please select at least one platform</p>
                )}
            </div>
        </div>

        {/* Section 3: Fine Tuning */}
        <div className="bg-dark-surface p-6 rounded-xl border border-dark-border space-y-4 shadow-lg">
            <div>
                 <label className="block text-sm font-medium text-gray-300 mb-1">Brand Tone (Optional)</label>
                 <div className="relative">
                    <select
                        className="w-full bg-black/30 border border-dark-border rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none appearance-none cursor-pointer"
                        value={formData.tone}
                        onChange={e => setFormData({ ...formData, tone: e.target.value })}
                    >
                        <option value="">Select a tone...</option>
                        {TONE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                    <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-gray-500 pointer-events-none" size={16}/>
                 </div>
            </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all transform hover:scale-[1.01] active:scale-[0.99]
            ${isLoading
              ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-brand-600 to-brand-500 text-white hover:from-brand-500 hover:to-brand-400 shadow-[0_0_20px_rgba(20,184,166,0.4)]'
            }`}
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin" />
              Processing Logic...
            </>
          ) : (
            <>
              <Sparkles className="fill-current" />
              Generate Campaign Assets
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default InputForm;