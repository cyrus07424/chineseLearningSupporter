"use client";

import type { Line as LineType } from "../data/skits";
import WordToken from "./WordToken";
import { useSpeech } from "../hooks/useSpeech";

type Props = {
  line: LineType;
  showTranslation: boolean;
  speechRate?: number;
};

export default function Line({ line, showTranslation, speechRate = 0.9 }: Props) {
  const { supported, speak, speakingText } = useSpeech();
  const fullText = line.words.map((w) => w.text).join("");
  const isSpeaking = speakingText === fullText;

  return (
    <div className="border border-gray-200 rounded-lg p-4 mb-3 bg-white">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-semibold text-gray-500">
          {line.speaker}
        </span>
        {supported && (
          <button
            type="button"
            onClick={() => speak(fullText, { rate: speechRate })}
            aria-label="読み上げる"
            className={`inline-flex items-center min-h-[40px] px-3 py-2 text-sm rounded border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
              isSpeaking
                ? "bg-blue-500 text-white border-blue-500"
                : "text-blue-600 border-blue-300 hover:bg-blue-50 active:bg-blue-100"
            }`}
          >
            🔊 {isSpeaking ? "再生中..." : "読み上げ"}
          </button>
        )}
      </div>
      <div className="leading-loose">
        {line.words.map((word, idx) => (
          <WordToken key={idx} word={word} />
        ))}
      </div>
      {showTranslation && (
        <p className="mt-2 text-gray-600 text-sm border-t border-dashed border-gray-200 pt-2">
          {line.translation}
        </p>
      )}
    </div>
  );
}
