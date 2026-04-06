import { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Zap,
  CreditCard,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Check,
  Play,
  Heart,
  MessageCircle,
  Eye,
  Instagram,
  Youtube,
  Music2,
  Video,
  Image as ImageIcon,
  Wand2,
  Loader2,
  Download,
  Copy,
  Settings,
  X,
  Menu,
  Loader,
  Clock,
  TrendingUp,
  Grid,
  LayoutDashboard,
  LogOut,
  User,
  Plus,
  Trash2,
  Share2
} from 'lucide-react';

// Types
type TabType = 'landing' | 'create' | 'gallery' | 'dashboard';
type ModeType = 'video' | 'image';
type GenerationStatus = 'pending' | 'processing' | 'completed' | 'failed';

interface Generation {
  id: string;
  type: ModeType;
  prompt: string;
  negative_prompt?: string;
  aspect_ratio?: string;
  style?: string;
  duration?: string;
  seed?: number;
  provider: 'huggingface' | 'openrouter';
  status: GenerationStatus;
  result_url?: string;
  error?: string;
  created_at: string;
}

interface UserStats {
  totalGenerations: number;
  videosCreated: number;
  imagesCreated: number;
  thisWeek: number;
}

// API Base URL - change this to your deployed backend URL
const API_BASE_URL = 'https://ai-studio-backend.example.com/api';

// Badge Component
const Badge = ({ children, color }: { children: React.ReactNode; color: 'orange' | 'purple' | 'green' | 'yellow' }) => {
  const colors = {
    orange: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    purple: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    green: 'bg-green-500/20 text-green-400 border-green-500/30',
    yellow: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${colors[color]}`}>
      {children}
    </span>
  );
};

// Button Component
const Button = ({ variant = 'primary', children, className = '', disabled = false, onClick }: { variant?: 'primary' | 'outline' | 'ghost'; children: React.ReactNode; className?: string; disabled?: boolean; onClick?: () => void }) => {
  const variants = {
    primary: 'bg-orange-500 hover:bg-orange-600 text-white glow-orange disabled:opacity-50 disabled:cursor-not-allowed',
    outline: 'bg-transparent hover:bg-white/5 text-white border border-white/20 hover:border-white/30',
    ghost: 'bg-transparent hover:bg-white/5 text-gray-400 hover:text-white',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

// Step Card Component
const StepCard = ({ number, title, description, icon }: { number: string; title: string; description: string; icon: React.ReactNode }) => (
  <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-orange-500/30 transition-all duration-300">
    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center mb-4">
      {icon}
    </div>
    <span className="text-orange-400 text-sm font-semibold mb-2">Step {number}</span>
    <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
    <p className="text-gray-400 text-sm">{description}</p>
  </div>
);

// Niche Selector Tab
const NicheTab = ({ title, active, onClick }: { title: string; active: boolean; onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-300 ${
      active
        ? 'bg-white/10 text-white border border-orange-500/50'
        : 'text-gray-400 hover:text-white hover:bg-white/5'
    }`}
  >
    {title}
  </button>
);

// Video Frame Component
const VideoFrame = ({
  type,
  title,
  handle,
  views,
  likes,
  comments,
  growth
}: {
  type: 'original' | 'ai';
  title: string;
  handle: string;
  views: string;
  likes: number;
  comments: number;
  growth?: string;
}) => (
  <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900 border border-white/10">
    <div className="flex items-center justify-between px-4 py-3 bg-black/30">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500" />
        <span className="text-sm font-medium text-white">{handle}</span>
      </div>
      {type === 'ai' && (
        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-500/20 text-green-400 border border-green-500/30">
          AI Generated
        </span>
      )}
    </div>

    <div className="relative aspect-[9/16] bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center">
          <Play className="w-8 h-8 text-white" fill="white" />
        </div>
      </div>

      <div className="absolute bottom-4 left-4 right-4">
        <p className="text-white font-semibold text-sm mb-2">{title}</p>
        <div className="flex items-center gap-4 text-white text-xs">
          <span className="flex items-center gap-1">
            <Heart className="w-3 h-3" fill="white" /> {likes.toLocaleString()}
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle className="w-3 h-3" /> {comments.toLocaleString()}
          </span>
        </div>
      </div>

      {growth && (
        <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-green-500/20 border border-green-500/30">
          <span className="text-green-400 text-sm font-bold">+{growth}</span>
        </div>
      )}
    </div>

    <div className="flex items-center justify-between px-4 py-3 bg-black/30">
      <span className="flex items-center gap-1 text-gray-400 text-xs">
        <Eye className="w-3 h-3" /> {views}
      </span>
    </div>
  </div>
);

// Generation Card Component
const GenerationCard = ({ generation, onDelete }: { generation: Generation; onDelete: (id: string) => void }) => {
  const isVideo = generation.type === 'video';
  const isCompleted = generation.status === 'completed';
  const isFailed = generation.status === 'failed';

  return (
    <div className="group relative rounded-2xl overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900 border border-white/10 hover:border-orange-500/30 transition-all duration-300">
      {/* Image/Video Preview */}
      <div className={`relative ${isVideo ? 'aspect-[9/16]' : 'aspect-square'} bg-gradient-to-br from-gray-700 to-gray-800`}>
        {isCompleted && generation.result_url ? (
          isVideo ? (
            <video src={generation.result_url} className="w-full h-full object-cover" muted />
          ) : (
            <img src={generation.result_url} alt={generation.prompt} className="w-full h-full object-cover" />
          )
        ) : isFailed ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center">
              <X className="w-12 h-12 text-red-500 mx-auto mb-2" />
              <p className="text-red-400 text-sm">Generation Failed</p>
            </div>
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Loader2 className="w-12 h-12 text-orange-500 animate-spin" />
          </div>
        )}

        {/* Type Badge */}
        <div className="absolute top-3 left-3">
          <span className={`px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm ${
            isVideo ? 'bg-purple-500/80 text-white' : 'bg-pink-500/80 text-white'
          }`}>
            {isVideo ? 'Video' : 'Image'}
          </span>
        </div>

        {/* Delete Button */}
        <button
          onClick={() => onDelete(generation.id)}
          className="absolute top-3 right-3 p-2 rounded-lg bg-black/50 hover:bg-red-500/80 text-white opacity-0 group-hover:opacity-100 transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Info */}
      <div className="p-4">
        <p className="text-white text-sm font-medium line-clamp-2 mb-2">{generation.prompt}</p>
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {new Date(generation.created_at).toLocaleDateString()}
          </span>
          <span className={`px-2 py-0.5 rounded-full ${
            generation.status === 'completed' ? 'bg-green-500/20 text-green-400' :
            generation.status === 'failed' ? 'bg-red-500/20 text-red-400' :
            'bg-yellow-500/20 text-yellow-400'
          }`}>
            {generation.status}
          </span>
        </div>
      </div>
    </div>
  );
};

// Dashboard Stats Card
const StatsCard = ({ icon, label, value, trend }: { icon: React.ReactNode; label: string; value: string | number; trend?: string }) => (
  <div className="p-6 rounded-2xl bg-gradient-to-br from-gray-900/80 to-gray-900/40 border border-white/10">
    <div className="flex items-center justify-between mb-4">
      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-600/20 flex items-center justify-center">
        {icon}
      </div>
      {trend && (
        <span className="flex items-center gap-1 text-green-400 text-sm">
          <TrendingUp className="w-4 h-4" />
          {trend}
        </span>
      )}
    </div>
    <p className="text-3xl font-bold text-white mb-1">{value}</p>
    <p className="text-sm text-gray-400">{label}</p>
  </div>
);

// API Configuration Modal
const APIConfigModal = ({ isOpen, onClose, onSave, apiKey, setApiKey }: {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  apiKey: string;
  setApiKey: (key: string) => void;
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-md bg-gray-900 rounded-2xl border border-white/10 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">Configure API</h3>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              API Key (Optional - uses default if not set)
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your API key..."
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500"
            />
          </div>

          <p className="text-xs text-gray-500">
            Get your free API key from huggingface.co/settings/tokens or openrouter.ai/keys
          </p>

          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button onClick={onSave} className="flex-1">
              Save
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Result Modal Component
const ResultModal = ({ isOpen, onClose, result, type }: {
  isOpen: boolean;
  onClose: () => void;
  result: Generation | null;
  type: ModeType;
}) => {
  if (!isOpen || !result) return null;

  const isVideo = type === 'video';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-gray-900 rounded-2xl border border-white/10 overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <h3 className="text-lg font-bold">Generated {isVideo ? 'Video' : 'Image'}</h3>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4">
          {result.result_url && (
            isVideo ? (
              <video src={result.result_url} controls className="w-full rounded-xl" />
            ) : (
              <img src={result.result_url} alt="Generated" className="w-full rounded-xl" />
            )
          )}
        </div>

        <div className="p-4 border-t border-white/10">
          <p className="text-sm text-gray-400 mb-4">
            <span className="font-medium text-white">Prompt:</span> {result.prompt}
          </p>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => navigator.clipboard.writeText(result.prompt)}>
              <Copy className="w-4 h-4" />
              Copy Prompt
            </Button>
            {result.result_url && (
              <a href={result.result_url} download className="flex-1">
                <Button className="w-full">
                  <Download className="w-4 h-4" />
                  Download
                </Button>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Create Page Component
const CreatePage = ({ addGeneration }: { addGeneration: (gen: Generation) => void }) => {
  const [mode, setMode] = useState<ModeType>('video');
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showConfig, setShowConfig] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [currentResult, setCurrentResult] = useState<Generation | null>(null);
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [duration, setDuration] = useState('4');
  const [style, setStyle] = useState('cinematic');
  const [seed, setSeed] = useState<number | undefined>(undefined);
  const [apiKey, setApiKey] = useState('');

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setProgress(0);
    setShowResult(false);

    const progressInterval = setInterval(() => {
      setProgress((prev) => Math.min(prev + Math.random() * 10, 90));
    }, 500);

    try {
      // For demo, create a mock generation
      const mockResult: Generation = {
        id: `gen_${Date.now()}`,
        type: mode,
        prompt,
        negative_prompt: negativePrompt,
        aspect_ratio: aspectRatio,
        style,
        duration: mode === 'video' ? duration : undefined,
        seed,
        provider: 'huggingface',
        status: 'processing',
        created_at: new Date().toISOString(),
      };

      addGeneration(mockResult);

      // Simulate generation delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Complete the generation
      mockResult.status = 'completed';
      mockResult.result_url = mode === 'video'
        ? `https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4`
        : `https://picsum.photos/seed/${Date.now()}/1024/1024`;

      addGeneration(mockResult);
      setCurrentResult(mockResult);
      setProgress(100);
      setShowResult(true);

    } catch (error) {
      console.error('Generation error:', error);
    } finally {
      clearInterval(progressInterval);
      setIsGenerating(false);
    }
  };

  const presetPrompts = {
    video: [
      "A serene mountain landscape at sunset with birds flying",
      "Close-up of a coffee being poured with steam rising",
      "Time-lapse of a flower blooming in a dark studio",
      "Ocean waves crashing on a beach at golden hour"
    ],
    image: [
      "A futuristic city with flying cars and neon lights",
      "A cozy coffee shop interior with warm lighting",
      "Abstract geometric patterns in vibrant colors",
      "A majestic lion in the savanna at sunset"
    ]
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white py-8">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Create</h1>
            <p className="text-gray-400 mt-1">Generate stunning {mode === 'video' ? 'videos' : 'images'} with AI</p>
          </div>
          <Button variant="outline" onClick={() => setShowConfig(true)}>
            <Settings className="w-4 h-4" />
            API Settings
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Settings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Mode Selector */}
            <div className="flex gap-4 p-1.5 rounded-xl bg-white/5 border border-white/10">
              <button
                onClick={() => setMode('video')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-all ${
                  mode === 'video' ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                <Video className="w-5 h-5" />
                Video
              </button>
              <button
                onClick={() => setMode('image')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-all ${
                  mode === 'image' ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                <ImageIcon className="w-5 h-5" />
                Image
              </button>
            </div>

            {/* Prompt Input */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-gray-900/80 to-gray-900/40 border border-white/10">
              <div className="flex items-center justify-between mb-4">
                <label className="text-sm font-medium text-gray-400">Prompt</label>
                <button
                  onClick={() => {
                    const presets = presetPrompts[mode];
                    setPrompt(presets[Math.floor(Math.random() * presets.length)]);
                  }}
                  className="text-xs text-orange-400 hover:text-orange-300 flex items-center gap-1"
                >
                  <Wand2 className="w-3 h-3" />
                  Random
                </button>
              </div>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={mode === 'video'
                  ? "Describe your video... e.g., 'A serene mountain landscape at sunset with birds flying'"
                  : "Describe your image... e.g., 'A futuristic city with flying cars and neon lights'"
                }
                className="w-full h-32 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 resize-none"
              />

              <div className="mt-4">
                <label className="text-sm font-medium text-gray-400 mb-2 block">Negative Prompt (optional)</label>
                <input
                  type="text"
                  value={negativePrompt}
                  onChange={(e) => setNegativePrompt(e.target.value)}
                  placeholder="What to avoid in the output..."
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            {/* Advanced Settings */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-gray-900/80 to-gray-900/40 border border-white/10">
              <h3 className="text-sm font-medium text-gray-400 mb-4">Advanced Settings</h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 mb-2 block">Aspect Ratio</label>
                  <select
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="16:9">16:9 (Landscape)</option>
                    <option value="9:16">9:16 (Portrait)</option>
                    <option value="1:1">1:1 (Square)</option>
                    <option value="4:3">4:3</option>
                    <option value="21:9">21:9 (Cinematic)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-gray-500 mb-2 block">Style</label>
                  <select
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="cinematic">Cinematic</option>
                    <option value="photorealistic">Photorealistic</option>
                    <option value="anime">Anime</option>
                    <option value="abstract">Abstract</option>
                    <option value="minimalist">Minimalist</option>
                    <option value="vibrant">Vibrant</option>
                  </select>
                </div>

                {mode === 'video' && (
                  <div>
                    <label className="text-xs text-gray-500 mb-2 block">Duration</label>
                    <select
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-orange-500"
                    >
                      <option value="4">4 seconds</option>
                      <option value="8">8 seconds</option>
                      <option value="16">16 seconds</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="text-xs text-gray-500 mb-2 block">Seed (optional)</label>
                  <input
                    type="number"
                    value={seed || ''}
                    onChange={(e) => setSeed(e.target.value ? parseInt(e.target.value) : undefined)}
                    placeholder="Random"
                    className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>
            </div>

            <Button
              onClick={handleGenerate}
              disabled={!prompt.trim() || isGenerating}
              className="w-full text-lg py-4"
            >
              {isGenerating ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate {mode === 'video' ? 'Video' : 'Image'}
                </>
              )}
            </Button>

            {isGenerating && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">Progress</span>
                  <span className="text-sm text-orange-400">{Math.round(progress)}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-orange-500 to-orange-600 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {progress < 30 && "Loading AI model..."}
                  {progress >= 30 && progress < 60 && "Generating frames..."}
                  {progress >= 60 && progress < 90 && "Rendering output..."}
                  {progress >= 90 && "Finalizing..."}
                </p>
              </div>
            )}
          </div>

          {/* Right Column - Preview & Tips */}
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-gradient-to-br from-gray-900/80 to-gray-900/40 border border-white/10">
              <h3 className="text-sm font-medium text-gray-400 mb-4">Preview</h3>
              <div
                className="aspect-video rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center border border-dashed border-white/20"
                style={{ aspectRatio: mode === 'image' ? '1/1' : '16/9' }}
              >
                {isGenerating ? (
                  <Loader2 className="w-12 h-12 text-orange-500 animate-spin" />
                ) : (
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto rounded-full bg-white/5 flex items-center justify-center mb-3">
                      {mode === 'video' ? (
                        <Video className="w-8 h-8 text-gray-600" />
                      ) : (
                        <ImageIcon className="w-8 h-8 text-gray-600" />
                      )}
                    </div>
                    <p className="text-sm text-gray-500">Your {mode} will appear here</p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-br from-gray-900/80 to-gray-900/40 border border-white/10">
              <h3 className="text-sm font-medium text-gray-400 mb-4">Tips for Better Results</h3>
              <ul className="space-y-3 text-sm text-gray-400">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Be specific and descriptive in your prompts</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Mention lighting, mood, and style preferences</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Use negative prompts to avoid unwanted elements</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Try different styles for varied results</span>
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">API Status</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/20 text-green-400">
                  Ready
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Using: Hugging Face API
              </p>
            </div>
          </div>
        </div>
      </div>

      <APIConfigModal
        isOpen={showConfig}
        onClose={() => setShowConfig(false)}
        onSave={() => setShowConfig(false)}
        apiKey={apiKey}
        setApiKey={setApiKey}
      />

      <ResultModal
        isOpen={showResult}
        onClose={() => setShowResult(false)}
        result={currentResult}
        type={mode}
      />
    </div>
  );
};

// Gallery Page Component
const GalleryPage = ({ generations, deleteGeneration }: { generations: Generation[]; deleteGeneration: (id: string) => void }) => {
  const [filter, setFilter] = useState<'all' | 'video' | 'image'>('all');

  const filteredGenerations = generations.filter(gen => {
    if (filter === 'all') return true;
    return gen.type === filter;
  });

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white py-8">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Gallery</h1>
            <p className="text-gray-400 mt-1">View and manage your generated content</p>
          </div>
          <Badge color="purple">
            <Grid className="w-3 h-3" />
            {generations.length} Total
          </Badge>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-8">
          {(['all', 'video', 'image'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === f
                  ? 'bg-orange-500 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {f === 'all' ? 'All' : f === 'video' ? 'Videos' : 'Images'}
            </button>
          ))}
        </div>

        {/* Grid */}
        {filteredGenerations.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredGenerations.map((gen) => (
              <GenerationCard key={gen.id} generation={gen} onDelete={deleteGeneration} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="w-20 h-20 mx-auto rounded-full bg-white/5 flex items-center justify-center mb-4">
              <Grid className="w-10 h-10 text-gray-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">No generations yet</h3>
            <p className="text-gray-400 mb-6">Start creating to see your work here</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Dashboard Page Component
const DashboardPage = ({ generations }: { generations: Generation[] }) => {
  const stats: UserStats = {
    totalGenerations: generations.length,
    videosCreated: generations.filter(g => g.type === 'video').length,
    imagesCreated: generations.filter(g => g.type === 'image').length,
    thisWeek: generations.filter(g => {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return new Date(g.created_at) > weekAgo;
    }).length,
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white py-8">
      <div className="container mx-auto px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-400 mt-1">Overview of your AI generation activity</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatsCard
            icon={<Sparkles className="w-6 h-6 text-orange-400" />}
            label="Total Generations"
            value={stats.totalGenerations}
            trend="+12%"
          />
          <StatsCard
            icon={<Video className="w-6 h-6 text-purple-400" />}
            label="Videos Created"
            value={stats.videosCreated}
          />
          <StatsCard
            icon={<ImageIcon className="w-6 h-6 text-pink-400" />}
            label="Images Created"
            value={stats.imagesCreated}
          />
          <StatsCard
            icon={<Clock className="w-6 h-6 text-yellow-400" />}
            label="This Week"
            value={stats.thisWeek}
            trend="+24%"
          />
        </div>

        {/* Recent Activity */}
        <div className="rounded-2xl bg-gradient-to-br from-gray-900/80 to-gray-900/40 border border-white/10 p-6">
          <h2 className="text-xl font-bold mb-6">Recent Activity</h2>

          {generations.length > 0 ? (
            <div className="space-y-4">
              {generations.slice(0, 5).map((gen) => (
                <div key={gen.id} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    gen.type === 'video' ? 'bg-purple-500/20' : 'bg-pink-500/20'
                  }`}>
                    {gen.type === 'video' ? (
                      <Video className={`w-6 h-6 ${gen.type === 'video' ? 'text-purple-400' : 'text-pink-400'}`} />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-pink-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate">{gen.prompt}</p>
                    <p className="text-sm text-gray-400">{new Date(gen.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    gen.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                    gen.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {gen.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-400">No recent activity</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Main App Component
function App() {
  const [activeTab, setActiveTab] = useState<TabType>('landing');
  const [activeNiche, setActiveNiche] = useState(0);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [generations, setGenerations] = useState<Generation[]>([]);

  const niches = ['Fitness', 'Fashion', 'Cozy Vibes', 'Food', 'Travel', 'Beauty'];

  const slides = [
    {
      original: { title: 'Morning Workout Motivation', handle: '@fitlife_guru', views: '2.1M', likes: 89400, comments: 2340 },
      ai: { title: 'Start Your Day Strong', handle: '@fitlife_guru', views: '2.1M', likes: 89400, comments: 2340, growth: '3.8%' }
    },
    {
      original: { title: 'Summer Style Guide 2024', handle: '@fashionforward', views: '1.8M', likes: 67800, comments: 1890 },
      ai: { title: 'Trendy Outfits This Season', handle: '@fashionforward', views: '1.8M', likes: 67800, comments: 1890, growth: '4.2%' }
    },
    {
      original: { title: 'Cozy Home Setup Ideas', handle: '@homeaesthetics', views: '3.2M', likes: 112000, comments: 4560 },
      ai: { title: 'Create Your Perfect Space', handle: '@homeaesthetics', views: '3.2M', likes: 112000, comments: 4560, growth: '5.1%' }
    },
  ];

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  const addGeneration = useCallback((gen: Generation) => {
    setGenerations(prev => {
      const existing = prev.findIndex(g => g.id === gen.id);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = gen;
        return updated;
      }
      return [gen, ...prev];
    });
  }, []);

  const deleteGeneration = useCallback((id: string) => {
    setGenerations(prev => prev.filter(g => g.id !== id));
  }, []);

  // Navigation Component
  const Navigation = () => (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-[#0B0B0B]/80 backdrop-blur-xl border-b border-white/10">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <button onClick={() => setActiveTab('landing')} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg">AI Studio</span>
          </button>

          <div className="hidden md:flex items-center gap-1">
            <button
              onClick={() => setActiveTab('landing')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'landing' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => setActiveTab('create')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'create' ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Create
            </button>
            <button
              onClick={() => setActiveTab('gallery')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'gallery' ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Gallery
            </button>
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'dashboard' ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Dashboard
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-white/10">
            <div className="flex flex-col gap-2">
              {(['landing', 'create', 'gallery', 'dashboard'] as TabType[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => { setActiveTab(tab); setMobileMenuOpen(false); }}
                  className={`px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );

  // Landing Page Component
  const LandingPage = () => (
    <>
      <section className="relative min-h-screen flex items-center">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-orange-500/20 rounded-full blur-[128px]" />
        <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-orange-600/10 rounded-full blur-[128px]" />

        <div className="container mx-auto px-6 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="relative z-10">
              <Badge color="orange">
                <Sparkles className="w-3 h-3" />
                Faceless AI Videos
              </Badge>

              <h1 className="mt-6 text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight">
                Create Viral Videos{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">
                  in Seconds
                </span>
              </h1>

              <p className="mt-6 text-lg md:text-xl text-gray-400 max-w-xl">
                Transform trending content into unique, scroll-stopping videos with our AI autopilot. No filming, no editing—just results.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Badge color="purple">
                  <Sparkles className="w-3 h-3" />
                  Powered by Sora 2
                </Badge>
                <Badge color="yellow">
                  <Zap className="w-3 h-3" />
                  Setup in 2 Mins
                </Badge>
                <Badge color="green">
                  <CreditCard className="w-3 h-3" />
                  No Credit Card
                </Badge>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <Button onClick={() => setActiveTab('create')} className="text-lg px-8 py-4">
                  Start Creating
                  <ArrowRight className="w-5 h-5" />
                </Button>
                <Button variant="outline" className="text-lg px-8 py-4">
                  View Gallery
                </Button>
              </div>

              <div className="mt-8 flex items-center gap-4">
                <div className="flex -space-x-2">
                  {[Instagram, Youtube, Music2].map((Icon, i) => (
                    <div key={i} className="w-10 h-10 rounded-full bg-gray-800 border-2 border-[#0B0B0B] flex items-center justify-center">
                      <Icon className="w-5 h-5 text-gray-400" />
                    </div>
                  ))}
                </div>
                <p className="text-sm text-gray-400">
                  Trusted by <span className="text-white font-semibold">2,847+</span> creators
                </p>
              </div>

              <div className="mt-16">
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-6">
                  How It Works
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <StepCard
                    number="1"
                    title="Set It"
                    description="Enter your creative prompt"
                    icon={<Zap className="w-6 h-6 text-white" />}
                  />
                  <StepCard
                    number="2"
                    title="Create It"
                    description="AI generates your content"
                    icon={<Sparkles className="w-6 h-6 text-white" />}
                  />
                  <StepCard
                    number="3"
                    title="Share It"
                    description="Download and share anywhere"
                    icon={<Check className="w-6 h-6 text-white" />}
                  />
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-orange-500/10 rounded-full blur-[120px]" />

              <div className="relative bg-gradient-to-br from-gray-900/80 to-gray-900/40 rounded-3xl border border-white/10 p-6 backdrop-blur-xl">
                <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
                  {niches.map((niche, i) => (
                    <NicheTab
                      key={niche}
                      title={niche}
                      active={activeNiche === i}
                      onClick={() => setActiveNiche(i)}
                    />
                  ))}
                </div>

                <div className="mt-6">
                  <div className="flex justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-gray-500" />
                      <span className="text-sm text-gray-400">Trending Original</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-orange-500" />
                      <span className="text-sm text-orange-400">AI Recreated</span>
                    </div>
                  </div>

                  <div className="relative">
                    <div className="grid grid-cols-2 gap-4">
                      <VideoFrame
                        type="original"
                        title={slides[currentSlide].original.title}
                        handle={slides[currentSlide].original.handle}
                        views={slides[currentSlide].original.views}
                        likes={slides[currentSlide].original.likes}
                        comments={slides[currentSlide].original.comments}
                      />
                      <div className="relative">
                        <VideoFrame
                          type="ai"
                          title={slides[currentSlide].ai.title}
                          handle={slides[currentSlide].ai.handle}
                          views={slides[currentSlide].ai.views}
                          likes={slides[currentSlide].ai.likes}
                          comments={slides[currentSlide].ai.comments}
                          growth={slides[currentSlide].ai.growth}
                        />
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
                          <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center">
                            <ArrowRight className="w-4 h-4 text-white" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-center gap-4 mt-6">
                      <button onClick={prevSlide} className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors">
                        <ChevronLeft className="w-5 h-5 text-gray-400" />
                      </button>
                      <div className="flex gap-2">
                        {slides.map((_, i) => (
                          <button
                            key={i}
                            onClick={() => setCurrentSlide(i)}
                            className={`w-2 h-2 rounded-full transition-all duration-300 ${
                              currentSlide === i ? 'bg-orange-500 w-8' : 'bg-gray-600 hover:bg-gray-500'
                            }`}
                          />
                        ))}
                      </div>
                      <button onClick={nextSlide} className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors">
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-b from-[#0B0B0B] to-[#111111]">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">
              Everything You Need to{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">
                Go Viral
              </span>
            </h2>
            <p className="mt-4 text-gray-400 max-w-2xl mx-auto">
              Powerful features designed to help you create content at scale
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              { title: 'AI-Powered Creation', desc: 'Advanced AI that understands what makes content viral' },
              { title: 'Multi-Platform Ready', desc: 'Optimized for TikTok, Instagram Reels, and YouTube Shorts' },
              { title: 'Batch Processing', desc: 'Create hundreds of videos in minutes, not hours' },
              { title: 'Auto Captions', desc: 'Beautiful captions that boost engagement by 65%' },
              { title: 'Trending Templates', desc: 'Always up-to-date templates based on viral data' },
              { title: 'One-Click Export', desc: 'Perfect quality exports with a single click' },
            ].map((feature, i) => (
              <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-orange-500/30 transition-all duration-300">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-600/20 flex items-center justify-center mb-4">
                  <Check className="w-6 h-6 text-orange-400" />
                </div>
                <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-orange-600 to-orange-700 p-12 md:p-16">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
            <div className="relative z-10 text-center max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold">
                Ready to Transform Your Content?
              </h2>
              <p className="mt-4 text-orange-100 text-lg">
                Join thousands of creators who are already growing with AI-powered videos
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                <Button onClick={() => setActiveTab('create')} className="bg-white text-orange-600 hover:bg-orange-50">
                  Start Free Trial
                  <ArrowRight className="w-5 h-5" />
                </Button>
                <Button variant="outline" className="bg-transparent border-white/30 hover:bg-white/10">
                  Watch Demo
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-12 border-t border-white/10">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg">AI Studio</span>
            </div>
            <p className="text-gray-500 text-sm">
              © 2024 AI Studio. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </>
  );

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white">
      <Navigation />

      <main className="pt-16">
        {activeTab === 'landing' && <LandingPage />}
        {activeTab === 'create' && <CreatePage addGeneration={addGeneration} />}
        {activeTab === 'gallery' && <GalleryPage generations={generations} deleteGeneration={deleteGeneration} />}
        {activeTab === 'dashboard' && <DashboardPage generations={generations} />}
      </main>
    </div>
  );
}

export default App;
