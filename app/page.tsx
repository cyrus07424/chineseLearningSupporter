"use client";

import { useEffect, useState } from "react";
import { stages } from "./data/skits";
import StageSelector from "./components/StageSelector";
import StageView from "./components/StageView";
import WordQuiz from "./components/WordQuiz";

const STORAGE_KEY = "chineseLeaningSupporter.clearedStageIds";

export default function Home() {
  const [clearedStageIds, setClearedStageIds] = useState<string[]>([]);
  const [selectedStageId, setSelectedStageId] = useState<string | null>(null);
  const [mainTab, setMainTab] = useState<"skit" | "quiz">("skit");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setClearedStageIds(JSON.parse(saved));
      }
    } catch {
      // localStorage が使用できない環境では進捗を保存しない
    }
  }, []);

  const persist = (ids: string[]) => {
    setClearedStageIds(ids);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // no-op
    }
  };

  const handleClear = (stageId: string) => {
    if (!clearedStageIds.includes(stageId)) {
      persist([...clearedStageIds, stageId]);
    }
    setSelectedStageId(null);
  };

  const selectedStage = stages.find((s) => s.id === selectedStageId) ?? null;

  return (
    <div className="min-h-screen overflow-x-clip bg-gray-100 py-4 sm:py-8">
      <div className="max-w-2xl mx-auto px-3 sm:px-4">
        <div className="bg-white rounded-lg shadow-lg p-4 sm:p-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-center text-gray-800 mb-2">
            中国語学習サポーター
          </h1>
          <p className="text-center text-gray-500 mb-6">
            スキット形式でステージをクリアしながら中国語を学ぼう
          </p>

          {!selectedStage && (
            <div className="flex gap-2 mb-8" role="tablist" aria-label="学習モード">
              <button
                type="button"
                role="tab"
                aria-selected={mainTab === "skit"}
                onClick={() => setMainTab("skit")}
                className={`flex-1 font-bold py-3 px-4 min-h-[48px] rounded-lg border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                  mainTab === "skit"
                    ? "bg-blue-500 text-white border-blue-500"
                    : "bg-white text-gray-600 border-gray-300 hover:bg-blue-50"
                }`}
              >
                スキット学習
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mainTab === "quiz"}
                onClick={() => setMainTab("quiz")}
                className={`flex-1 font-bold py-3 px-4 min-h-[48px] rounded-lg border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                  mainTab === "quiz"
                    ? "bg-blue-500 text-white border-blue-500"
                    : "bg-white text-gray-600 border-gray-300 hover:bg-blue-50"
                }`}
              >
                単語クイズ
              </button>
            </div>
          )}

          {mainTab === "quiz" && !selectedStage ? (
            <WordQuiz />
          ) : selectedStage ? (
            <StageView
              stage={selectedStage}
              onClear={() => handleClear(selectedStage.id)}
              onBack={() => setSelectedStageId(null)}
            />
          ) : (
            <StageSelector
              stages={stages}
              clearedStageIds={clearedStageIds}
              onSelect={setSelectedStageId}
            />
          )}
        </div>
      </div>
      <footer className="text-center text-gray-400 mt-8">
        &copy; 2026 <a href="https://github.com/cyrus07424" target="_blank">cyrus</a>
      </footer>
    </div>
  );
}
