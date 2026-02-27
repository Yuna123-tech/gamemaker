import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Gamepad2, Info, Github, BookOpen, Layers, Zap, Key, Share2, Copy, Check, QrCode, CheckCircle2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import GeneratorForm from './components/GeneratorForm';
import GamePlayer from './components/GamePlayer';
import { generateGame } from './services/gemini';
import { GameData, StudentLevel, GameType } from './types';
import { cn } from './lib/utils';

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

export default function App() {
  const [mode, setMode] = useState<'input' | 'playing' | 'share'>('input');
  const [isLoading, setIsLoading] = useState(false);
  const [gameData, setGameData] = useState<GameData | null>(null);
  const [gameId, setGameId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [customApiKey, setCustomApiKey] = useState<string>(() => localStorage.getItem('gemini_api_key') || '');
  const [isKeySaved, setIsKeySaved] = useState(!!localStorage.getItem('gemini_api_key'));
  const [isStudentMode, setIsStudentMode] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('game');
    if (id) {
      loadGame(id);
    }
  }, []);

  const loadGame = async (id: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/games/${id}`);
      if (res.ok) {
        const data = await res.json();
        setGameData(data);
        setGameId(id);
        setMode('playing');
        setIsStudentMode(true);
      } else {
        setError('게임을 찾을 수 없습니다.');
      }
    } catch (err) {
      setError('게임을 불러오는 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (customApiKey.trim()) {
      localStorage.setItem('gemini_api_key', customApiKey.trim());
      setIsKeySaved(true);
      setError(null);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleGenerate = async ({ achievementStandard, level, gameType, file }: { achievementStandard: string; level: StudentLevel; gameType: GameType | 'auto'; file?: File }) => {
    if (!customApiKey) {
      setError('API 키를 먼저 입력해주세요.');
      setIsKeySaved(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      let worksheetContent: string | { mimeType: string; data: string } = "학습지 없음";
      
      if (file) {
        if (file.type === 'text/plain') {
          worksheetContent = await file.text();
        } else {
          const base64 = await fileToBase64(file);
          let mimeType = file.type;
          if (mimeType === 'application/haansoftpdf' || file.name.toLowerCase().endsWith('.pdf')) {
            mimeType = 'application/pdf';
          }
          worksheetContent = { mimeType, data: base64 };
        }
      }

      const data = await generateGame(achievementStandard, level, gameType, worksheetContent, customApiKey);
      
      // Save to server
      const saveRes = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data })
      });
      
      if (saveRes.ok) {
        const { id } = await saveRes.json();
        setGameId(id);
      }

      setGameData(data);
      setMode('share');
    } catch (err: any) {
      console.error(err);
      if (err.message === 'API_KEY_MISSING' || (err.message && err.message.includes('API key not valid'))) {
        setIsKeySaved(false);
        setError('유효하지 않은 API 키입니다. 다시 확인해주세요.');
      } else {
        setError('게임 생성 중 오류가 발생했습니다. 다시 시도해주세요.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const shareUrl = gameId ? `${window.location.origin}${window.location.pathname}?game=${gameId}` : '';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading && isStudentMode) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#fcfcf9]">
        <div className="animate-pulse flex flex-col items-center gap-6">
          <Gamepad2 className="w-16 h-16 text-brand-200" />
          <p className="text-xl font-black text-zinc-400">게임을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (!isKeySaved && !isStudentMode) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#fcfcf9] p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white p-12 rounded-[40px] soft-shadow border border-zinc-100 text-center space-y-8"
        >
          <div className="w-20 h-20 bg-brand-50 rounded-[32px] flex items-center justify-center mx-auto">
            <Key className="w-10 h-10 text-brand-600" />
          </div>
          <div className="space-y-3">
            <h1 className="text-3xl font-black text-zinc-900">Gemini API 키 입력</h1>
            <p className="text-zinc-500 font-medium leading-relaxed">
              서비스를 이용하려면 Google AI Studio에서 발급받은 API 키가 필요합니다.
            </p>
          </div>
          
          <form onSubmit={handleSaveKey} className="space-y-4">
            <input
              type="password"
              value={customApiKey}
              onChange={(e) => setCustomApiKey(e.target.value)}
              placeholder="API 키를 입력하세요"
              className="w-full p-5 rounded-2xl bg-zinc-50 border-2 border-zinc-100 focus:border-brand-500 focus:bg-white outline-none transition-all text-center font-mono"
              required
            />
            <button
              type="submit"
              className="w-full py-5 bg-zinc-900 hover:bg-black text-white rounded-[24px] font-black text-xl shadow-2xl shadow-zinc-900/20 transition-all flex items-center justify-center gap-3"
            >
              <Sparkles className="w-6 h-6 text-brand-400" />
              시작하기
            </button>
          </form>
          
          <p className="text-xs text-zinc-400 font-bold">
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="underline hover:text-brand-600">
              여기에서 API 키를 발급받을 수 있습니다
            </a>
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col selection:bg-brand-100 selection:text-brand-700">
      {/* Header */}
      {!isStudentMode && (
        <header className="sticky top-0 z-50 glass border-b border-zinc-200/50">
          <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
            <div className="flex items-center gap-4 cursor-pointer group" onClick={() => setMode('input')}>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <Gamepad2 className="w-6 h-6 text-brand-500" />
                </div>
                <div className="flex flex-col -space-y-1">
                  <span className="text-xl font-extrabold tracking-tight">EduGame <span className="text-brand-600">뚝딱</span></span>
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">by i-Scream</span>
                </div>
              </div>
            </div>
            
            <nav className="hidden md:flex items-center gap-10">
              <button 
                onClick={() => { localStorage.removeItem('gemini_api_key'); setIsKeySaved(false); }}
                className="text-xs font-bold text-zinc-400 hover:text-red-500 transition-colors flex items-center gap-1"
              >
                <Key className="w-3 h-3" />
                키 변경
              </button>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-50 rounded-lg border border-zinc-100">
                <img 
                  src="https://www.i-scream.co.kr/images/common/logo.png" 
                  alt="i-Scream" 
                  className="h-4 object-contain opacity-80"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
                <span className="text-[10px] font-black text-zinc-400">PARTNER</span>
              </div>
              <a href="#" className="text-sm font-bold text-zinc-500 hover:text-zinc-900 transition-colors">가이드</a>
              <button className="px-6 py-2.5 bg-zinc-900 text-white rounded-full text-sm font-bold hover:bg-black transition-all soft-shadow">
                시작하기
              </button>
            </nav>
          </div>
        </header>
      )}

      <main className={cn("flex-1 max-w-7xl mx-auto w-full px-6", isStudentMode ? "py-8" : "py-16")}>
        <AnimatePresence mode="wait">
          {mode === 'input' ? (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-20"
            >
              <div className="text-center space-y-6 max-w-4xl mx-auto">
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="inline-flex items-center gap-2 px-4 py-1.5 bg-brand-50 text-brand-700 rounded-full text-xs font-extrabold tracking-wider uppercase border border-brand-100"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  AI-Powered Learning Experience
                </motion.div>
                <h1 className="text-6xl md:text-7xl font-serif italic font-semibold tracking-tight leading-[1.05] text-zinc-900">
                  수업 준비를 <span className="text-brand-600 not-italic font-sans font-black">뚝딱</span>,<br />
                  학생들은 즐겁게!
                </h1>
                <p className="text-xl text-zinc-500 max-w-2xl mx-auto font-medium leading-relaxed">
                  성취기준과 학습지만 있으면 10초 만에 맞춤형 교육 게임이 만들어집니다. 선생님의 소중한 시간을 아껴드려요.
                </p>
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="max-w-2xl mx-auto p-5 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-center font-bold flex items-center justify-center gap-2"
                >
                  <Info className="w-5 h-5" />
                  {error}
                </motion.div>
              )}

              <div className="relative">
                <div className="absolute -inset-4 bg-brand-500/5 rounded-[40px] blur-3xl -z-10" />
                <GeneratorForm onGenerate={handleGenerate} isLoading={isLoading} />
              </div>

              {/* Features Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pt-12">
                {[
                  { title: '맞춤형 학습 설계', desc: '학생 수준에 맞는 어휘와 난이도로 게임이 생성됩니다.', icon: BookOpen },
                  { title: '다양한 게임 템플릿', desc: '퀴즈, 메모리, 보드게임 등 다양한 유형을 지원합니다.', icon: Layers },
                  { title: '실시간 생성 엔진', desc: '교육과정 성취기준을 바탕으로 핵심 내용을 즉시 추출합니다.', icon: Zap },
                ].map((f, i) => (
                  <div key={i} className="group p-10 bg-white rounded-[32px] border border-zinc-100 soft-shadow hover:border-brand-200 transition-all duration-300">
                    <div className="w-14 h-14 bg-zinc-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-brand-50 group-hover:scale-110 transition-all">
                      <f.icon className="w-7 h-7 text-zinc-400 group-hover:text-brand-600" />
                    </div>
                    <h3 className="text-2xl font-bold mb-3">{f.title}</h3>
                    <p className="text-zinc-500 leading-relaxed font-medium">{f.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : mode === 'share' ? (
            <motion.div
              key="share"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-4xl mx-auto space-y-10"
            >
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-emerald-50 rounded-[32px] flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                </div>
                <h1 className="text-5xl font-black text-zinc-900">게임이 완성되었습니다!</h1>
                <p className="text-xl text-zinc-500 font-medium">학생들에게 링크나 QR코드를 공유해주세요.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white p-10 rounded-[40px] soft-shadow border border-zinc-100 space-y-8">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center">
                      <Share2 className="w-5 h-5 text-brand-600" />
                    </div>
                    <h3 className="text-xl font-black">링크 공유하기</h3>
                  </div>
                  <div className="flex gap-2">
                    <input 
                      readOnly 
                      value={shareUrl}
                      className="flex-1 p-4 bg-zinc-50 border border-zinc-100 rounded-2xl font-mono text-sm outline-none"
                    />
                    <button 
                      onClick={copyToClipboard}
                      className="px-6 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-black transition-all flex items-center gap-2"
                    >
                      {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                      {copied ? '복사됨' : '복사'}
                    </button>
                  </div>
                  <button
                    onClick={() => setMode('playing')}
                    className="w-full py-5 bg-brand-50 text-brand-700 rounded-2xl font-black text-lg hover:bg-brand-100 transition-all flex items-center justify-center gap-2"
                  >
                    <Gamepad2 className="w-6 h-6" />
                    직접 플레이하기
                  </button>
                </div>

                <div className="bg-white p-10 rounded-[40px] soft-shadow border border-zinc-100 flex flex-col items-center justify-center space-y-6">
                  <div className="flex items-center gap-3 w-full mb-2">
                    <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center">
                      <QrCode className="w-5 h-5 text-brand-600" />
                    </div>
                    <h3 className="text-xl font-black">QR코드로 접속</h3>
                  </div>
                  <div className="p-6 bg-white border-4 border-zinc-50 rounded-[32px] shadow-inner">
                    <QRCodeSVG value={shareUrl} size={200} />
                  </div>
                  <p className="text-sm text-zinc-400 font-bold uppercase tracking-widest">Scan to Play</p>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="playing"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-5xl mx-auto"
            >
              {!isStudentMode && (
                <div className="mb-10 flex items-center justify-between">
                  <button
                    onClick={() => setMode('input')}
                    className="px-5 py-2.5 bg-white border border-zinc-200 rounded-full text-sm font-bold text-zinc-600 hover:text-zinc-900 hover:border-zinc-400 flex items-center gap-2 transition-all soft-shadow"
                  >
                    ← 돌아가기
                  </button>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setMode('share')}
                      className="px-5 py-2.5 bg-brand-50 text-brand-700 rounded-full text-sm font-bold hover:bg-brand-100 flex items-center gap-2 transition-all"
                    >
                      <Share2 className="w-4 h-4" />
                      공유하기
                    </button>
                  </div>
                </div>
              )}
              {gameData && <GamePlayer data={gameData} onReset={() => setMode('input')} />}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      {!isStudentMode && (
        <footer className="border-t border-zinc-100 py-16 bg-white">
          <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-10">
            <div className="flex flex-col items-center md:items-start gap-4">
              <div className="flex items-center gap-2">
                <Gamepad2 className="w-6 h-6 text-brand-600" />
                <span className="text-xl font-black">EduGame 뚝딱</span>
              </div>
              <p className="text-sm text-zinc-400 font-medium max-w-xs text-center md:text-left">
                선생님들의 더 나은 수업 환경을 위해 AI 기술을 활용합니다.
              </p>
              <div className="px-4 py-2 bg-zinc-50 rounded-xl border border-zinc-100">
                <p className="text-[11px] font-bold text-zinc-500">
                  Made with ❤️ by <span className="text-brand-600">아이스크림</span> & <span className="text-zinc-900">정윤아</span>
                </p>
              </div>
            </div>
            
            <div className="flex flex-col items-center md:items-end gap-6">
              <div className="flex items-center gap-8">
                <a href="#" className="text-sm font-bold text-zinc-400 hover:text-zinc-900 transition-colors">이용약관</a>
                <a href="#" className="text-sm font-bold text-zinc-400 hover:text-zinc-900 transition-colors">개인정보처리방침</a>
                <a href="#" className="text-zinc-400 hover:text-zinc-900 transition-colors"><Github className="w-6 h-6" /></a>
              </div>
              <p className="text-xs text-zinc-300 font-bold tracking-widest uppercase">© 2026 EduGame Lab. Crafted with Love.</p>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
