import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, XCircle, Trophy, RefreshCw, ArrowRight, HelpCircle, Star, Timer, Target, Dice5, Zap, MousePointer2, Gamepad2 } from 'lucide-react';
import { GameData, QuizContent, MemoryContent, WordScrambleContent, BoardGameContent, MiniGameContent } from '../types';
import { cn } from '../lib/utils';

interface GamePlayerProps {
  data: GameData;
  onReset: () => void;
}

export default function GamePlayer({ data, onReset }: GamePlayerProps) {
  const [gameState, setGameState] = useState<'intro' | 'playing' | 'result'>('intro');
  const [score, setScore] = useState(0);

  const handleFinish = React.useCallback((s: number) => {
    setScore(s);
    setGameState('result');
  }, []);

  const renderGame = () => {
    switch (data.gameType) {
      case 'quiz':
        return <QuizGame content={data.content as QuizContent} onFinish={handleFinish} />;
      case 'memory':
        return <MemoryGame content={data.content as MemoryContent} onFinish={handleFinish} />;
      case 'word-scramble':
        return <WordScrambleGame content={data.content as WordScrambleContent} onFinish={handleFinish} />;
      case 'board-game':
        return <BoardGame content={data.content as BoardGameContent} onFinish={handleFinish} />;
      case 'mini-game':
        return <MiniGame content={data.content as MiniGameContent} onFinish={handleFinish} />;
      default:
        return null;
    }
  };

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-160px)] min-h-[600px] flex flex-col">
      <AnimatePresence mode="wait">
        {gameState === 'intro' && (
          <motion.div
            key="intro"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex-1 flex flex-col items-center justify-center text-center p-16 bg-white rounded-[48px] soft-shadow border border-zinc-100 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none">
              <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:40px_40px]" />
            </div>

            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-24 h-24 bg-brand-50 rounded-[32px] flex items-center justify-center mb-10"
            >
              <Trophy className="w-12 h-12 text-brand-600" />
            </motion.div>
            
            <h1 className="text-5xl font-black text-zinc-900 mb-6 tracking-tight">{data.title}</h1>
            <p className="text-2xl text-zinc-500 mb-16 max-w-2xl leading-relaxed font-medium">
              {data.description}
            </p>
            
            <div className="flex flex-col items-center gap-6">
              <button
                onClick={() => setGameState('playing')}
                className="group relative px-16 py-6 bg-zinc-900 hover:bg-black text-white rounded-[24px] font-black text-2xl shadow-2xl shadow-zinc-900/20 transition-all hover:scale-[1.05] active:scale-[0.98]"
              >
                <span className="relative z-10 flex items-center gap-3">
                  게임 시작하기
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
              <p className="text-sm font-bold text-zinc-300 uppercase tracking-[0.2em]">Ready to Learn?</p>
            </div>
          </motion.div>
        )}

        {gameState === 'playing' && (
          <motion.div
            key="playing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1"
          >
            {renderGame()}
          </motion.div>
        )}

        {gameState === 'result' && (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col items-center justify-center text-center p-16 bg-white rounded-[48px] soft-shadow border border-zinc-100"
          >
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', damping: 10, stiffness: 100 }}
              className="w-40 h-40 bg-yellow-50 rounded-full flex items-center justify-center mb-10 relative"
            >
              <Trophy className="w-20 h-20 text-yellow-500" />
              <motion.div 
                animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute inset-0 rounded-full bg-yellow-400/20"
              />
            </motion.div>
            
            <h2 className="text-6xl font-black text-zinc-900 mb-4">참 잘했어요!</h2>
            <div className="flex items-center gap-2 mb-16">
              {[1,2,3,4,5].map(i => (
                <Star key={i} className={cn("w-8 h-8", i <= 4 ? "text-yellow-400 fill-yellow-400" : "text-zinc-200")} />
              ))}
            </div>

            <div className="bg-zinc-50 px-12 py-8 rounded-[32px] mb-16 border border-zinc-100">
              <p className="text-sm font-black text-zinc-400 uppercase tracking-widest mb-2">Final Score</p>
              <p className="text-7xl font-black text-brand-600">{score}<span className="text-2xl text-brand-400 ml-1">pts</span></p>
            </div>
            
            <div className="flex gap-6">
              <button
                onClick={() => { setGameState('intro'); setScore(0); }}
                className="px-10 py-5 bg-white border-2 border-zinc-100 hover:border-zinc-200 text-zinc-700 rounded-[24px] font-bold text-lg flex items-center gap-3 transition-all soft-shadow"
              >
                <RefreshCw className="w-6 h-6" />
                다시 하기
              </button>
              <button
                onClick={onReset}
                className="px-10 py-5 bg-zinc-900 hover:bg-black text-white rounded-[24px] font-bold text-lg flex items-center gap-3 transition-all shadow-xl shadow-zinc-900/20"
              >
                새 게임 만들기
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Quiz Game Component ---
function QuizGame({ content, onFinish }: { content: QuizContent; onFinish: (score: number) => void }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);

  const current = content.questions[currentIdx];

  const handleSelect = (option: string) => {
    if (selectedOption) return;
    setSelectedOption(option);
    const correct = option === current.answer;
    setIsCorrect(correct);
    if (correct) setScore(s => s + 20);
  };

  const handleNext = () => {
    if (currentIdx < content.questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setSelectedOption(null);
      setIsCorrect(null);
    } else {
      onFinish(score + (isCorrect ? 20 : 0));
    }
  };

  return (
    <div className="bg-white rounded-[48px] p-12 soft-shadow border border-zinc-100 h-full flex flex-col relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1.5 bg-zinc-50">
        <motion.div 
          className="h-full bg-brand-500"
          initial={{ width: 0 }}
          animate={{ width: `${((currentIdx + 1) / content.questions.length) * 100}%` }}
        />
      </div>

      <div className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center font-black text-zinc-400">
            {currentIdx + 1}
          </div>
          <span className="text-sm font-bold text-zinc-400 uppercase tracking-widest">
            Question {currentIdx + 1} of {content.questions.length}
          </span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-brand-50 rounded-full">
          <Target className="w-4 h-4 text-brand-600" />
          <span className="text-lg font-black text-brand-700">{score}</span>
        </div>
      </div>

      <div className="flex-1">
        <h3 className="text-3xl font-bold text-zinc-900 mb-12 leading-[1.3]">
          {current.question}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {current.options.map((opt, i) => (
            <button
              key={opt}
              disabled={!!selectedOption}
              onClick={() => handleSelect(opt)}
              className={cn(
                "group relative p-6 rounded-[24px] text-left font-bold text-lg transition-all border-2",
                !selectedOption && "hover:border-brand-500 hover:bg-brand-50/30 border-zinc-100 bg-zinc-50/50",
                selectedOption === opt && isCorrect && "bg-brand-50 border-brand-500 text-brand-700",
                selectedOption === opt && !isCorrect && "bg-red-50 border-red-500 text-red-700",
                selectedOption && opt === current.answer && !isCorrect && "border-brand-500 bg-brand-50/50",
                selectedOption && selectedOption !== opt && opt !== current.answer && "opacity-40 border-zinc-100"
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="w-8 h-8 rounded-lg bg-white/50 flex items-center justify-center text-sm border border-zinc-200 group-hover:border-brand-200">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span>{opt}</span>
                </div>
                {selectedOption === opt && (
                  isCorrect ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />
                )}
                {selectedOption && opt === current.answer && !isCorrect && (
                  <CheckCircle2 className="w-6 h-6 text-brand-500" />
                )}
              </div>
            </button>
          ))}
        </div>

        <AnimatePresence>
          {selectedOption && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-10 p-8 bg-zinc-50 rounded-[32px] border border-zinc-100 flex items-start gap-5"
            >
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shrink-0 soft-shadow">
                <HelpCircle className="w-6 h-6 text-brand-500" />
              </div>
              <div>
                <h4 className="font-black text-zinc-900 mb-1 uppercase tracking-wider text-xs">Explanation</h4>
                <p className="text-zinc-600 font-medium leading-relaxed">
                  {current.explanation}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-12 flex justify-end">
        <button
          disabled={!selectedOption}
          onClick={handleNext}
          className="px-10 py-5 bg-zinc-900 disabled:bg-zinc-100 text-white rounded-[24px] font-black text-lg flex items-center gap-3 transition-all hover:scale-[1.05] active:scale-[0.98] shadow-xl shadow-zinc-900/10"
        >
          {currentIdx === content.questions.length - 1 ? "결과 보기" : "다음 문제"}
          <ArrowRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}

// --- Memory Game Component ---
function MemoryGame({ content, onFinish }: { content: MemoryContent; onFinish: (score: number) => void }) {
  const [cards, setCards] = useState<{ id: number; content: string; type: 'term' | 'definition'; isFlipped: boolean; isMatched: boolean }[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matches, setMatches] = useState(0);
  const [moves, setMoves] = useState(0);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    const initialCards = content.pairs.flatMap((pair, idx) => [
      { id: idx * 2, content: pair.term, type: 'term' as const, isFlipped: false, isMatched: false },
      { id: idx * 2 + 1, content: pair.definition, type: 'definition' as const, isFlipped: false, isMatched: false }
    ]).sort(() => Math.random() - 0.5);
    setCards(initialCards);
  }, [content]);

  const handleCardClick = (id: number) => {
    if (flipped.length === 2 || cards.find(c => c.id === id)?.isFlipped || cards.find(c => c.id === id)?.isMatched) return;

    const newFlipped = [...flipped, id];
    setFlipped(newFlipped);
    
    const newCards = cards.map(c => c.id === id ? { ...c, isFlipped: true } : c);
    setCards(newCards);

    if (newFlipped.length === 2) {
      const currentMoves = moves + 1;
      setMoves(currentMoves);
      const [firstId, secondId] = newFlipped;
      const first = cards.find(c => c.id === firstId)!;
      const second = newCards.find(c => c.id === secondId)!;

      const pair = content.pairs.find(p => 
        (p.term === first.content && p.definition === second.content) ||
        (p.definition === first.content && p.term === second.content)
      );

      if (pair) {
        setTimeout(() => {
          setCards(prev => prev.map(c => (c.id === firstId || c.id === secondId) ? { ...c, isMatched: true } : c));
          setFlipped([]);
          setMatches(m => {
            const newMatches = m + 1;
            if (newMatches === content.pairs.length) {
              onFinishRef.current(Math.max(0, 100 - currentMoves * 2));
            }
            return newMatches;
          });
        }, 600);
      } else {
        setTimeout(() => {
          setCards(prev => prev.map(c => (c.id === firstId || c.id === secondId) ? { ...c, isFlipped: false } : c));
          setFlipped([]);
        }, 1000);
      }
    }
  };

  return (
    <div className="bg-zinc-50 rounded-[48px] p-12 soft-shadow border border-zinc-100 h-full">
      <div className="flex justify-between items-center mb-12">
        <div className="flex gap-4">
          <div className="flex items-center gap-2 px-5 py-2.5 bg-white rounded-full soft-shadow border border-zinc-100">
            <Target className="w-4 h-4 text-brand-600" />
            <span className="text-sm font-black text-zinc-600">Matches: {matches}/{content.pairs.length}</span>
          </div>
          <div className="flex items-center gap-2 px-5 py-2.5 bg-white rounded-full soft-shadow border border-zinc-100">
            <Timer className="w-4 h-4 text-zinc-400" />
            <span className="text-sm font-black text-zinc-600">Moves: {moves}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 md:grid-cols-4 gap-5">
        {cards.map((card) => (
          <motion.div
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            className={cn(
              "aspect-square cursor-pointer perspective-1000",
              card.isMatched && "opacity-0 pointer-events-none transition-all duration-500 scale-90"
            )}
          >
            <motion.div
              animate={{ rotateY: card.isFlipped ? 180 : 0 }}
              transition={{ duration: 0.5, type: 'spring', damping: 15 }}
              className="relative w-full h-full preserve-3d"
            >
              <div className="absolute inset-0 backface-hidden bg-white rounded-[24px] border-2 border-zinc-100 flex items-center justify-center shadow-sm hover:border-brand-300 hover:bg-brand-50/30 transition-all">
                <div className="w-12 h-12 rounded-full bg-zinc-50 flex items-center justify-center">
                  <HelpCircle className="w-6 h-6 text-zinc-200" />
                </div>
              </div>
              <div 
                className="absolute inset-0 backface-hidden bg-brand-500 rounded-[24px] border-4 border-brand-400 flex items-center justify-center p-6 text-center text-white font-black text-base leading-tight overflow-hidden shadow-xl"
                style={{ transform: 'rotateY(180deg)' }}
              >
                {card.content}
              </div>
            </motion.div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// --- Word Scramble Game Component ---
function WordScrambleGame({ content, onFinish }: { content: WordScrambleContent; onFinish: (score: number) => void }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [scrambled, setScrambled] = useState('');
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const current = content.words[currentIdx];

  useEffect(() => {
    if (current) {
      const arr = current.word.split('');
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      setScrambled(arr.join(''));
      setUserInput('');
      setIsCorrect(null);
    }
  }, [currentIdx, content]);

  const checkAnswer = () => {
    const correct = userInput.trim().toLowerCase() === current.word.toLowerCase();
    setIsCorrect(correct);
    if (correct) {
      const newScore = score + 10;
      setScore(newScore);
      setTimeout(() => {
        if (currentIdx < content.words.length - 1) {
          setCurrentIdx(currentIdx + 1);
        } else {
          onFinishRef.current(newScore);
        }
      }, 1000);
    }
  };

  return (
    <div className="bg-white rounded-[48px] p-16 soft-shadow border border-zinc-100 h-full flex flex-col items-center justify-center text-center relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1.5 bg-zinc-50">
        <motion.div 
          className="h-full bg-brand-500"
          initial={{ width: 0 }}
          animate={{ width: `${((currentIdx + 1) / content.words.length) * 100}%` }}
        />
      </div>

      <div className="w-full flex justify-between items-center mb-16">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center font-black text-zinc-400">
            {currentIdx + 1}
          </div>
          <span className="text-sm font-bold text-zinc-400 uppercase tracking-widest">Word {currentIdx + 1} of {content.words.length}</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-brand-50 rounded-full">
          <Star className="w-4 h-4 text-brand-600 fill-brand-600" />
          <span className="text-lg font-black text-brand-700">{score}</span>
        </div>
      </div>

      <div className="mb-12 w-full max-w-2xl">
        <div className="flex gap-3 mb-12 justify-center flex-wrap">
          {scrambled.split('').map((char, i) => (
            <motion.div
              key={i}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.05, type: 'spring' }}
              className="w-16 h-16 bg-zinc-900 rounded-[20px] flex items-center justify-center text-3xl font-black text-white border-b-8 border-black shadow-xl"
            >
              {char}
            </motion.div>
          ))}
        </div>
        
        <div className="p-8 bg-brand-50 rounded-[32px] border border-brand-100 mb-12 inline-block">
          <div className="flex items-center gap-3 justify-center text-brand-700">
            <HelpCircle className="w-6 h-6" />
            <p className="text-xl font-bold">힌트: {current.hint}</p>
          </div>
        </div>
      </div>

      <div className="w-full max-lg space-y-6">
        <input
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && checkAnswer()}
          placeholder="정답을 입력하세요"
          className={cn(
            "w-full p-8 rounded-[32px] text-center text-4xl font-black border-4 outline-none transition-all soft-shadow",
            isCorrect === true && "border-brand-500 bg-brand-50 text-brand-700",
            isCorrect === false && "border-red-500 bg-red-50 text-red-700 animate-shake",
            isCorrect === null && "border-zinc-100 focus:border-brand-500/30 bg-zinc-50 focus:bg-white"
          )}
        />
        <button
          onClick={checkAnswer}
          className="w-full py-6 bg-zinc-900 hover:bg-black text-white rounded-[24px] font-black text-xl shadow-2xl shadow-zinc-900/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          정답 확인
        </button>
      </div>
    </div>
  );
}

// --- Board Game Component ---
function BoardGame({ content, onFinish }: { content: BoardGameContent; onFinish: (score: number) => void }) {
  const [playerPosition, setPlayerPosition] = useState(0);
  const [isRolling, setIsRolling] = useState(false);
  const [diceValue, setDiceValue] = useState(1);
  const [showTask, setShowTask] = useState(false);
  const [score, setScore] = useState(0);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const rollDice = () => {
    if (isRolling) return;
    setIsRolling(true);
    const val = Math.floor(Math.random() * 6) + 1;
    
    setTimeout(() => {
      setDiceValue(val);
      setIsRolling(false);
      const nextPos = Math.min(playerPosition + val, content.cells.length - 1);
      setPlayerPosition(nextPos);
      const newScore = score + 10;
      setScore(newScore);
      
      if (content.cells[nextPos].task) {
        setShowTask(true);
      }
      
      if (nextPos === content.cells.length - 1) {
        setTimeout(() => onFinishRef.current(newScore + 50), 2000);
      }
    }, 1000);
  };

  return (
    <div className="bg-white rounded-[48px] p-8 soft-shadow border border-zinc-100 h-full flex flex-col relative overflow-hidden">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-2xl font-black text-zinc-900">Edu Board Game</h3>
        <div className="flex items-center gap-2 px-4 py-2 bg-brand-50 rounded-full">
          <Target className="w-4 h-4 text-brand-600" />
          <span className="text-lg font-black text-brand-700">{score}</span>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4">
        <div className="grid grid-cols-5 gap-3">
          {content.cells.map((cell, i) => (
            <div
              key={i}
              className={cn(
                "aspect-square rounded-2xl border-2 p-2 flex flex-col items-center justify-center text-center relative transition-all",
                i === playerPosition ? "border-brand-500 bg-brand-50 shadow-lg scale-105 z-10" : "border-zinc-100 bg-zinc-50",
                cell.type === 'bonus' && "bg-emerald-50 border-emerald-200",
                cell.type === 'trap' && "bg-red-50 border-red-200",
                cell.type === 'challenge' && "bg-blue-50 border-blue-200"
              )}
            >
              <span className="text-[10px] font-bold text-zinc-400 absolute top-2 left-2">{i + 1}</span>
              <span className="text-xs font-black text-zinc-800 leading-tight">{cell.label}</span>
              {i === playerPosition && (
                <motion.div 
                  layoutId="player"
                  className="absolute -top-4 w-8 h-8 bg-zinc-900 rounded-full flex items-center justify-center shadow-xl border-2 border-white"
                >
                  <div className="w-2 h-2 bg-brand-400 rounded-full animate-pulse" />
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 flex items-center justify-center gap-8 bg-zinc-50 p-6 rounded-[32px] border border-zinc-100">
        <div className="flex flex-col items-center gap-2">
          <motion.div
            animate={isRolling ? { rotate: [0, 90, 180, 270, 360], scale: [1, 1.2, 1] } : {}}
            transition={{ repeat: isRolling ? Infinity : 0, duration: 0.2 }}
            className="w-20 h-20 bg-white rounded-2xl soft-shadow border-2 border-zinc-100 flex items-center justify-center"
          >
            <Dice5 className={cn("w-12 h-12", isRolling ? "text-zinc-300" : "text-brand-600")} />
          </motion.div>
          {!isRolling && <span className="text-2xl font-black text-zinc-900">{diceValue}</span>}
        </div>
        
        <button
          onClick={rollDice}
          disabled={isRolling || showTask}
          className="px-12 py-6 bg-zinc-900 hover:bg-black text-white rounded-[24px] font-black text-xl shadow-2xl shadow-zinc-900/20 transition-all disabled:opacity-50"
        >
          주사위 굴리기
        </button>
      </div>

      <AnimatePresence>
        {showTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-8 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[40px] p-10 max-w-md w-full text-center space-y-6 shadow-2xl"
            >
              <div className="w-16 h-16 bg-brand-50 rounded-2xl flex items-center justify-center mx-auto">
                <Zap className="w-8 h-8 text-brand-600" />
              </div>
              <h4 className="text-2xl font-black text-zinc-900">미션 발생!</h4>
              <p className="text-lg text-zinc-600 font-medium leading-relaxed">
                {content.cells[playerPosition].task}
              </p>
              <button
                onClick={() => setShowTask(false)}
                className="w-full py-4 bg-zinc-900 text-white rounded-2xl font-bold text-lg"
              >
                미션 완료!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Mini Game Component ---
function MiniGame({ content, onFinish }: { content: MiniGameContent; onFinish: (score: number) => void }) {
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [items, setItems] = useState<{ id: number; x: number; y: number; type: 'item' | 'obstacle'; name: string; speed: number }[]>([]);
  const [playerPosition, setPlayerPosition] = useState(50); // 0 to 100 percentage
  const [isReady, setIsReady] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [isHit, setIsHit] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const gameLoopRef = useRef<number>(null);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  // Countdown logic
  useEffect(() => {
    let timer: any;
    timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsReady(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Player movement
  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current || !isReady) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const x = ((clientX - rect.left) / rect.width) * 100;
    setPlayerPosition(Math.max(5, Math.min(95, x)));
  };

  // Game Loop
  useEffect(() => {
    if (!isReady) return;

    const timerInterval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerInterval);
          onFinishRef.current(scoreRef.current);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    const spawnInterval = setInterval(() => {
      const isItem = Math.random() > 0.4;
      const availableItems = content.items || [];
      const availableObstacles = content.obstacles || [];
      
      if (availableItems.length === 0 && isItem) return;
      if (availableObstacles.length === 0 && !isItem) return;

      const newItem = {
        id: Date.now() + Math.random(),
        x: Math.random() * 90 + 5,
        y: -10,
        type: isItem ? 'item' as const : 'obstacle' as const,
        name: isItem 
          ? availableItems[Math.floor(Math.random() * availableItems.length)].name 
          : (typeof availableObstacles[Math.floor(Math.random() * availableObstacles.length)] === 'string' 
              ? availableObstacles[Math.floor(Math.random() * availableObstacles.length)]
              : (availableObstacles[Math.floor(Math.random() * availableObstacles.length)] as any).name || '장애물'),
        speed: 1.5 + Math.random() * 2 + (30 - timeLeft) * 0.1 // Speed increases over time
      };
      setItems(prev => [...prev, newItem]);
    }, 600);

    const updateLoop = () => {
      setItems(prev => {
        const nextItems = prev.map(item => ({ ...item, y: item.y + item.speed }));
        
        // Collision detection
        const remainingItems: typeof nextItems = [];
        nextItems.forEach(item => {
          const distanceX = Math.abs(item.x - playerPosition);
          const distanceY = Math.abs(item.y - 90); // Player is at y=90%

          if (distanceY < 8 && distanceX < 10) {
            // Hit!
            if (item.type === 'item') {
              const itemData = (content.items || []).find(i => i.name === item.name);
              setScore(s => s + (itemData?.points || 10));
            } else {
              setScore(s => Math.max(0, s - 20));
              setIsHit(true);
              setTimeout(() => setIsHit(false), 300);
            }
          } else if (item.y < 110) {
            remainingItems.push(item);
          }
        });
        return remainingItems;
      });
      gameLoopRef.current = requestAnimationFrame(updateLoop);
    };

    gameLoopRef.current = requestAnimationFrame(updateLoop);

    return () => {
      clearInterval(timerInterval);
      clearInterval(spawnInterval);
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [isReady, content, playerPosition]);

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onTouchMove={handleMouseMove}
      className={cn(
        "bg-zinc-900 rounded-[48px] p-8 soft-shadow border border-zinc-800 h-full flex flex-col relative overflow-hidden touch-none select-none",
        isHit && "animate-shake"
      )}
    >
      <div className="flex justify-between items-center mb-8 z-30">
        <div className="flex items-center gap-4">
          <motion.div 
            key={score}
            initial={{ scale: 1.2, color: '#10b981' }}
            animate={{ scale: 1, color: '#ffffff' }}
            className="px-6 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10"
          >
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Score</p>
            <p className="text-2xl font-black">{score}</p>
          </motion.div>
          <div className="px-6 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10">
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Time</p>
            <p className="text-2xl font-black text-brand-400">{timeLeft}s</p>
          </div>
        </div>
        <div className="text-right">
          <h3 className="text-xl font-black text-white">지식을 받아라!</h3>
          <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">Arcade Action Mode</p>
        </div>
      </div>

      <div className="flex-1 relative bg-black/40 rounded-[32px] border border-white/5 overflow-hidden">
        {/* Falling Items */}
        {items.map(item => (
          <div
            key={item.id}
            style={{ left: `${item.x}%`, top: `${item.y}%` }}
            className={cn(
              "absolute -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-2xl flex flex-col items-center justify-center p-2 text-center shadow-lg border-2",
              item.type === 'item' 
                ? "bg-brand-500 text-white border-brand-400 shadow-brand-500/20" 
                : "bg-red-500 text-white border-red-400 shadow-red-500/20"
            )}
          >
            {item.type === 'item' ? <Star className="w-5 h-5 mb-1 fill-white" /> : <Zap className="w-5 h-5 mb-1" />}
            <span className="text-[10px] font-black leading-tight break-keep">{item.name}</span>
          </div>
        ))}

        {/* Player Character */}
        <motion.div
          animate={{ left: `${playerPosition}%` }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          className="absolute bottom-10 -translate-x-1/2 w-24 h-24 bg-white rounded-[32px] flex items-center justify-center shadow-2xl border-4 border-brand-500 z-20"
        >
          <div className="relative">
            <Gamepad2 className="w-12 h-12 text-zinc-900" />
            <motion.div 
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="absolute -top-2 -right-2 w-4 h-4 bg-brand-500 rounded-full" 
            />
          </div>
        </motion.div>

        {/* Countdown Overlay */}
        <AnimatePresence>
          {!isReady && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
            >
              <motion.div
                key={countdown}
                initial={{ scale: 3, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                className="text-9xl font-black text-white"
              >
                {countdown > 0 ? countdown : 'GO!'}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Background Decoration */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:32px_32px]" />
        </div>
      </div>
      
      <div className="mt-6 flex justify-center">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-lg bg-brand-500" />
            <span className="text-zinc-400 text-xs font-bold">아이템: 정답 모으기</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-lg bg-red-500" />
            <span className="text-zinc-400 text-xs font-bold">장애물: 오답 피하기</span>
          </div>
          <div className="flex items-center gap-2">
            <MousePointer2 className="w-4 h-4 text-zinc-500" />
            <span className="text-zinc-400 text-xs font-bold">좌우로 움직이세요</span>
          </div>
        </div>
      </div>
    </div>
  );
}
