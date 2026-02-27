import { GoogleGenAI, Type } from "@google/genai";
import { GameData, StudentLevel, GameType } from "../types";

export async function generateGame(
  achievementStandard: string,
  level: StudentLevel,
  gameType: GameType | 'auto',
  worksheetContent: string | { mimeType: string; data: string },
  customApiKey?: string
): Promise<GameData> {
  // Use custom key if provided, otherwise fallback to environment variables
  const apiKey = customApiKey || process.env.API_KEY || process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error("API_KEY_MISSING");
  }
  
  const ai = new GoogleGenAI({ apiKey });
  const model = "gemini-3.1-pro-preview";
  
  const prompt = `
    당신은 교육용 게임 설계 전문가입니다. 
    다음 정보를 바탕으로 학생들을 위한 재미있고 교육적인 게임 데이터를 생성해주세요.
    
    1. 성취기준: ${achievementStandard}
    2. 학생 수준: ${level}
    3. 학습지 내용: ${typeof worksheetContent === 'string' ? worksheetContent : '첨부된 이미지/파일을 확인하세요.'}
    4. 요청된 게임 유형: ${gameType === 'auto' ? '학습 내용에 가장 적합한 유형 선택' : gameType}
    
    게임 유형 설명:
    - quiz: 4지선다형 퀴즈 (최소 5문제)
    - memory: 용어와 정의를 맞추는 메모리 카드 게임 (최소 6쌍)
    - word-scramble: 주요 용어의 철자를 맞추는 게임 (최소 8단어)
    - board-game: 주사위를 굴려 칸을 이동하며 미션을 수행하는 보드게임 (최소 20칸)
    - mini-game: 하늘에서 떨어지는 아이템(정답/긍정개념)을 모으고 장애물(오답/부정개념)을 피하는 아케이드 게임. 
      아이템과 장애물의 이름은 반드시 5자 이내의 짧은 단어로 구성하세요.
    
    학생들의 수준(${level})에 맞는 적절한 난이도와 어휘를 사용해야 합니다.
    모든 텍스트는 한국어로 작성해주세요.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: typeof worksheetContent === 'string' 
      ? [{ parts: [{ text: prompt }] }]
      : { parts: [{ text: prompt }, { inlineData: worksheetContent }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          gameType: { 
            type: Type.STRING, 
            enum: ["quiz", "memory", "word-scramble", "board-game", "mini-game"] 
          },
          content: {
            type: Type.OBJECT,
            properties: {
              // Quiz
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    answer: { type: Type.STRING },
                    explanation: { type: Type.STRING }
                  },
                  required: ["question", "options", "answer", "explanation"]
                }
              },
              // Memory
              pairs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    term: { type: Type.STRING },
                    definition: { type: Type.STRING }
                  },
                  required: ["term", "definition"]
                }
              },
              // Word Scramble
              words: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING },
                    hint: { type: Type.STRING }
                  },
                  required: ["word", "hint"]
                }
              },
              // Board Game
              cells: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING, enum: ["normal", "challenge", "bonus", "trap"] },
                    label: { type: Type.STRING },
                    task: { type: Type.STRING }
                  },
                  required: ["type", "label"]
                }
              },
              // Mini Game
              type: { type: Type.STRING, enum: ["avoid-obstacles", "collect-items"] },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    points: { type: Type.NUMBER }
                  }
                }
              },
              obstacles: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        },
        required: ["title", "description", "gameType", "content"]
      }
    }
  });

  return JSON.parse(response.text);
}
