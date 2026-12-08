import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { analyzeRepairItem } from '../services/aiService';
import { AIAnalysisResult } from '../types';
import { INITIAL_CATEGORIES } from '../services/mockData';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { 
  Sparkles, 
  UploadCloud, 
  X, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  HelpCircle, 
  ArrowRight, 
  Wrench, 
  FileText, 
  Info,
  Layers,
  Zap,
  Lightbulb
} from 'lucide-react';

const SAMPLE_DIAGNOSTICS = [
  {
    title: 'Cracked Phone Glass',
    category: 'mobile-phones-tablets',
    desc: 'Impact on bottom edge, glass spidering, OLED screen turns on and touches work.',
    image: 'https://images.unsplash.com/photo-1597740985671-2a8a3b805337?w=500&auto=format&fit=crop&q=80',
  },
  {
    title: 'Oscillating Fan Motor Stalling',
    category: 'fans-climate-control',
    desc: 'Fan hums loudly when powered on but the blades do not spin unless pushed by hand.',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=500&auto=format&fit=crop&q=80',
  },
  {
    title: 'Commuter Bicycle Brakes Slipping',
    category: 'bicycles-mobility',
    desc: 'Brake lever touches handlebar, squealing noise when attempting to stop.',
    image: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=500&auto=format&fit=crop&q=80',
  },
  {
    title: 'Leather Boot Sole Separation',
    category: 'shoes-leathercraft',
    desc: 'Tread rubber separated from midsole near toe crease after heavy rain.',
    image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&auto=format&fit=crop&q=80',
  },
];

export const AIRepairPage: React.FC = () => {
  const navigate = useNavigate();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [itemName, setItemName] = useState('');
  const [categorySlug, setCategorySlug] = useState('');
  const [damageDescription, setDamageDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // File validation: under 10MB
      if (file.size > 10 * 1024 * 1024) {
        alert('File size exceeds 10MB limit.');
        return;
      }
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file));
      setAnalysisResult(null);
    }
  };

  const handleSampleClick = (sample: typeof SAMPLE_DIAGNOSTICS[0]) => {
    setItemName(sample.title);
    setCategorySlug(sample.category);
    setDamageDescription(sample.desc);
    setImagePreview(sample.image);
    setSelectedFile(null);
    setAnalysisResult(null);
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setImagePreview(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName && !damageDescription && !imagePreview) {
      alert('Please provide an item description or image to analyze.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const formData = new FormData();
      if (selectedFile) {
        formData.append('image', selectedFile);
      }
      formData.append('item_name', itemName || 'Uploaded Item');
      formData.append('category_slug', categorySlug);
      formData.append('description', damageDescription);

      const result = await analyzeRepairItem(formData);
      setAnalysisResult(result);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCreateRequestWithAI = () => {
    if (!analysisResult) return;
    const query = new URLSearchParams({
      item_name: itemName || analysisResult.detected_item,
      category_id: String(analysisResult.suggested_category_id || 1),
      description: damageDescription || analysisResult.visible_issues.join(', '),
    });
    navigate(`/requests/new?${query.toString()}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* Header */}
      <div className="max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E2EF9E] text-[#343D11] text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          AI Diagnostic Intelligence
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#242721] tracking-tight">
          AI-Assisted Repair Guidance & Diagnostics
        </h1>
        <p className="text-sm sm:text-base text-[#64685E] leading-relaxed">
          Upload a clear photograph or describe what failed. Our neural diagnostic system evaluates visible wear, estimates repairability, detects potential hazards (lithium batteries, high-voltage caps), and drafts questions for your technician.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Form & Image Upload */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="space-y-6">
            <h2 className="text-base font-bold text-[#242721] flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-[#53564E]" /> Upload or Select Damaged Item
            </h2>

            {/* Quick Demo Samples */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-[#64685E] uppercase tracking-wider block">
                Quick Test Samples:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {SAMPLE_DIAGNOSTICS.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSampleClick(s)}
                    className="p-2 text-left rounded-xl bg-[#F0F1EB] hover:bg-[#E8EAE3] text-xs font-medium text-[#53564E] transition-colors border border-transparent hover:border-[#53564E]/20 cursor-pointer"
                  >
                    <div className="font-bold text-[#242721] truncate">{s.title}</div>
                    <div className="text-[10px] text-[#8E9287] truncate">Click to test</div>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleAnalyze} className="space-y-4">
              {/* Image Drop Zone */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">Photo of Damaged Area</label>
                
                {imagePreview ? (
                  <div className="relative rounded-2xl overflow-hidden border-2 border-[#53564E] bg-black max-h-56">
                    <img
                      src={imagePreview}
                      alt="Damaged item preview"
                      className="w-full h-48 object-cover object-center"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/90 cursor-pointer"
                      title="Remove image"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="border-2 border-dashed border-[#C8CCC1] hover:border-[#53564E] rounded-2xl p-6 text-center flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors bg-[#F7F8F5]">
                    <UploadCloud className="w-8 h-8 text-[#8E9287]" />
                    <span className="text-xs font-bold text-[#242721]">Drag & drop or browse image</span>
                    <span className="text-[10px] text-[#8E9287]">JPEG, PNG, WEBP up to 10MB</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Item Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">Item Name / Model</label>
                <input
                  type="text"
                  placeholder="e.g. iPhone 13 Pro, Breville BES870, Trek FX3"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
                />
              </div>

              {/* Category Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">Item Category (Optional)</label>
                <select
                  value={categorySlug}
                  onChange={(e) => setCategorySlug(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
                >
                  <option value="">Let AI Auto-Detect Category</option>
                  {INITIAL_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.slug}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Damage Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">Symptoms or Damage Notes</label>
                <textarea
                  rows={3}
                  placeholder="Describe failure: cracked glass, smoke smell, erratic power, loose chain, etc."
                  value={damageDescription}
                  onChange={(e) => setDamageDescription(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
                />
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                variant="accent"
                className="w-full"
                isLoading={isAnalyzing}
                icon={<Sparkles className="w-4 h-4" />}
              >
                {isAnalyzing ? 'Analyzing Item Geometry & Damage...' : 'Analyze Image with AI'}
              </Button>
            </form>
          </Card>
        </div>

        {/* Right Column: AI Analysis Result Panel */}
        <div className="lg:col-span-7 space-y-6">
          {isAnalyzing ? (
            <Card className="text-center py-20 space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-[#E2EF9E] text-[#343D11] flex items-center justify-center mx-auto animate-pulse">
                <Sparkles className="w-8 h-8 animate-spin" />
              </div>
              <h3 className="text-lg font-bold text-[#242721]">Running Visual Diagnostics</h3>
              <p className="text-xs text-[#64685E] max-w-sm mx-auto">
                Comparing damage signatures against circular repair datasets, estimating repairability and safety clearance...
              </p>
            </Card>
          ) : analysisResult ? (
            <Card className="space-y-6 border-2 border-[#53564E]/20 animate-in fade-in duration-300">
              
              {/* Result Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E8EAE3]">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="accent">AI Diagnosis Complete</Badge>
                    <span className="text-xs text-[#64685E]">
                      Confidence: <strong>{Math.round(analysisResult.confidence_score * 100)}%</strong>
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-[#242721] mt-1">
                    {analysisResult.detected_item}
                  </h3>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-[10px] uppercase font-bold text-[#8E9287]">Repairability</div>
                    <div className="text-2xl font-black text-[#3E4B18]">{analysisResult.repairability_score} / 10</div>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-[#F0F1EB] text-xs font-bold text-[#53564E]">
                    Complexity: {analysisResult.estimated_complexity}
                  </div>
                </div>
              </div>

              {/* Safety Warnings Banner */}
              {analysisResult.safety_warnings.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-amber-800">
                    <ShieldAlert className="w-4 h-4 text-amber-700" />
                    Safety & DIY Cautions
                  </div>
                  <ul className="list-disc pl-5 text-xs space-y-1">
                    {analysisResult.safety_warnings.map((warn, i) => (
                      <li key={i}>{warn}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Detected Issues */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#53564E] flex items-center gap-1.5">
                  <Wrench className="w-4 h-4" /> Detected Faults & Symptoms
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {analysisResult.visible_issues.map((issue, i) => (
                    <div key={i} className="p-3 rounded-xl bg-[#F7F8F5] border border-[#E2E5DC] text-xs font-medium text-[#242721] flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{issue}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* General Guidance */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#53564E] flex items-center gap-1.5">
                  <FileText className="w-4 h-4" /> Recommended Inspection Steps
                </h4>
                <div className="space-y-1.5">
                  {analysisResult.recommended_steps.map((step, i) => (
                    <div key={i} className="text-xs text-[#53564E] flex items-start gap-2 p-2 rounded-lg bg-[#F0F1EB]">
                      <span className="font-bold text-[#242721]">{i + 1}.</span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Questions To Ask The Repairer */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#53564E] flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4" /> Key Questions to Ask Your Technician
                </h4>
                <ul className="list-disc pl-5 text-xs text-[#53564E] space-y-1">
                  {analysisResult.questions_for_repairer.map((q, i) => (
                    <li key={i} className="leading-relaxed">{q}</li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-[#E8EAE3] flex flex-wrap items-center justify-between gap-3">
                <Link to={`/repairers?category=${INITIAL_CATEGORIES.find(c => c.id === analysisResult.suggested_category_id)?.slug || ''}`}>
                  <Button variant="outline" size="md">
                    Find {analysisResult.suggested_category_name} Repairers
                  </Button>
                </Link>

                <Button
                  variant="accent"
                  size="md"
                  onClick={handleCreateRequestWithAI}
                  icon={<ArrowRight className="w-4 h-4" />}
                >
                  Create Request With This Diagnosis
                </Button>
              </div>

            </Card>
          ) : (
            <Card className="text-center py-20 space-y-5 bg-[#F7F8F5]">
              <div className="w-16 h-16 rounded-3xl bg-white border border-[#E2E5DC] text-[#53564E] flex items-center justify-center mx-auto shadow-2xs">
                <Lightbulb className="w-8 h-8 text-[#53564E]" />
              </div>
              <div className="space-y-2 max-w-sm mx-auto">
                <h3 className="text-base font-bold text-[#242721]">Ready for Instant Diagnostic</h3>
                <p className="text-xs text-[#64685E]">
                  Select one of the sample repairs on the left or upload your own device photo to run the neural analysis.
                </p>
              </div>
            </Card>
          )}
        </div>

      </div>

    </div>
  );
};
