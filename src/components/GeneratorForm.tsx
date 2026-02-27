import React, { useState } from 'react';
import { Upload, Sparkles, Loader2, FileText, GraduationCap, Target, X, Gamepad2, Layout, MousePointer2, Dice5, Zap, Layers } from 'lucide-react';
import { StudentLevel, GameType } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface GeneratorFormProps {
  onGenerate: (data: { achievementStandard: string; level: StudentLevel; gameType: GameType | 'auto'; file?: File }) => void;
  isLoading: boolean;
}

export default function GeneratorForm({ onGenerate, isLoading }: GeneratorFormProps) {
  const [achievementStandard, setAchievementStandard] = useState('');
  const [level, setLevel] = useState<StudentLevel>('초등');
  const [gameType, setGameType] = useState<GameType | 'auto'>('auto');
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate({ achievementStandard, level, gameType, file: file || undefined });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) setFile(droppedFile);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-10 max-w-3xl mx-auto p-12 bg-white rounded-[40px] soft-shadow border border-zinc-100 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-400 via-brand-600 to-brand-400" />
      
      <div className="space-y-10">
        {/* Achievement Standard */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2.5 text-base font-bold text-zinc-800">
              <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center">
                <Target className="w-4 h-4 text-brand-600" />
              </div>
              성취기준 입력
            </label>
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Required</span>
          </div>
          <textarea
            required
            value={achievementStandard}
            onChange={(e) => setAchievementStandard(e.target.value)}
            placeholder="예: [4사01-01] 우리 고장의 모습을 자유롭게 그려 보고, 우리 고장의 특징을 설명한다."
            className="w-full min-h-[140px] p-6 rounded-[24px] bg-zinc-50 border-2 border-transparent focus:border-brand-500/20 focus:bg-white focus:ring-4 focus:ring-brand-500/5 transition-all outline-none resize-none text-lg font-medium text-zinc-800 placeholder:text-zinc-300"
          />
        </div>

        {/* Student Level */}
        <div className="space-y-4">
          <label className="flex items-center gap-2.5 text-base font-bold text-zinc-800">
            <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-brand-600" />
            </div>
            학생 수준 선택
          </label>
          <div className="grid grid-cols-3 gap-4">
            {(['초등', '중등', '고등'] as StudentLevel[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLevel(l)}
                className={cn(
                  "relative py-4 rounded-2xl font-bold transition-all border-2 overflow-hidden group",
                  level === l
                    ? "bg-zinc-900 border-zinc-900 text-white shadow-xl shadow-zinc-900/20"
                    : "bg-white border-zinc-100 text-zinc-500 hover:border-zinc-200 hover:bg-zinc-50"
                )}
              >
                <span className="relative z-10">{l}</span>
                {level === l && (
                  <motion.div 
                    layoutId="level-bg"
                    className="absolute inset-0 bg-zinc-900"
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Game Type */}
        <div className="space-y-4">
          <label className="flex items-center gap-2.5 text-base font-bold text-zinc-800">
            <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center">
              <Gamepad2 className="w-4 h-4 text-brand-600" />
            </div>
            게임 유형 선택
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { id: 'auto', label: 'AI 추천', icon: Sparkles, desc: '가장 적합한 유형' },
              { id: 'quiz', label: '퀴즈', icon: Layout, desc: '4지선다형 문제' },
              { id: 'memory', label: '메모리', icon: Layers, desc: '카드 짝 맞추기' },
              { id: 'word-scramble', label: '철자 맞추기', icon: MousePointer2, desc: '단어 재배열' },
              { id: 'board-game', label: '보드게임', icon: Dice5, desc: '주사위 미션' },
              { id: 'mini-game', label: '미니게임', icon: Zap, desc: '아케이드 액션' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setGameType(t.id as any)}
                className={cn(
                  "relative p-4 rounded-2xl font-bold transition-all border-2 text-left group",
                  gameType === t.id
                    ? "bg-zinc-900 border-zinc-900 text-white shadow-xl shadow-zinc-900/20"
                    : "bg-white border-zinc-100 text-zinc-500 hover:border-zinc-200 hover:bg-zinc-50"
                )}
              >
                <div className="flex items-center gap-2 mb-1">
                  <t.icon className={cn("w-4 h-4", gameType === t.id ? "text-brand-400" : "text-zinc-400")} />
                  <span className="text-sm">{t.label}</span>
                </div>
                <p className={cn("text-[10px] font-medium", gameType === t.id ? "text-zinc-400" : "text-zinc-400")}>
                  {t.desc}
                </p>
                {gameType === t.id && (
                  <motion.div 
                    layoutId="game-type-bg"
                    className="absolute inset-0 bg-zinc-900 -z-10 rounded-2xl"
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* File Upload */}
        <div className="space-y-4">
          <label className="flex items-center gap-2.5 text-base font-bold text-zinc-800">
            <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center">
              <FileText className="w-4 h-4 text-brand-600" />
            </div>
            학습지 자료 첨부
          </label>
          
          <div 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              "relative group cursor-pointer",
              "border-2 border-dashed rounded-[32px] p-12 transition-all duration-300",
              isDragging ? "border-brand-500 bg-brand-50/50 scale-[0.99]" : 
              file ? "border-brand-500/30 bg-brand-50/20" : "border-zinc-200 hover:border-brand-300 hover:bg-zinc-50"
            )}
          >
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="absolute inset-0 opacity-0 cursor-pointer"
              accept="image/*,.pdf,.txt"
            />
            
            <AnimatePresence mode="wait">
              {file ? (
                <motion.div 
                  key="file"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center gap-4"
                >
                  <div className="w-16 h-16 bg-brand-100 text-brand-600 rounded-2xl flex items-center justify-center">
                    <FileText className="w-8 h-8" />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-zinc-800 text-lg">{file.name}</p>
                    <p className="text-sm text-zinc-500 font-medium">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <button 
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setFile(null); }}
                    className="mt-2 px-4 py-2 bg-white border border-zinc-200 rounded-full text-xs font-bold text-zinc-500 hover:text-red-500 hover:border-red-200 transition-all flex items-center gap-1.5"
                  >
                    <X className="w-3.5 h-3.5" />
                    파일 제거
                  </button>
                </motion.div>
              ) : (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center gap-4 text-center"
                >
                  <div className="w-16 h-16 bg-zinc-50 text-zinc-300 rounded-2xl flex items-center justify-center group-hover:bg-brand-50 group-hover:text-brand-500 transition-all duration-300">
                    <Upload className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="font-bold text-zinc-700 text-lg">파일을 여기에 놓아주세요</p>
                    <p className="text-sm text-zinc-400 font-medium mt-1">
                      이미지, PDF, 텍스트 파일 지원 (최대 10MB)
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="pt-6">
        <button
          type="submit"
          disabled={isLoading || !achievementStandard}
          className={cn(
            "w-full py-6 rounded-[24px] font-black text-xl flex items-center justify-center gap-3 transition-all duration-300",
            "bg-zinc-900 text-white hover:bg-black hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-2xl shadow-zinc-900/20"
          )}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-7 h-7 animate-spin" />
              AI가 게임을 설계하는 중...
            </>
          ) : (
            <>
              <Sparkles className="w-7 h-7 text-brand-400" />
              게임 뚝딱 만들기
            </>
          )}
        </button>
        <p className="text-center mt-6 text-xs font-bold text-zinc-300 uppercase tracking-widest">
          Powered by Gemini 3.1 Pro
        </p>
      </div>
    </form>
  );
}
