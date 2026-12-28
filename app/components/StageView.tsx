"use client";

import { useEffect, useRef, useState } from "react";
import type { Stage } from "../data/skits";
import Line from "./Line";
import { useSpeech } from "../hooks/useSpeech";

type Props = {
  stage: Stage;
  onClear: () => void;
  onBack: () => void;
};

export default function StageView({ stage, onClear, onBack }: Props) {
  const [showTranslation, setShowTranslation] = useState(false);
  const [slowSpeech, setSlowSpeech] = useState(false);
  const speechRate = slowSpeech ? 0.7 : 0.9;
  const { supported } = useSpeech();
  const [playingAll, setPlayingAll] = useState(false);
  const playingRef = useRef(false);

  const stopAll = () => {
    playingRef.current = false;
    setPlayingAll(false);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };

  const playAll = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    playingRef.current = true;
    setPlayingAll(true);
    stage.lines.forEach((line, idx) => {
      const text = line.words.map((w) => w.text).join("");
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "zh-CN";
      utterance.rate = speechRate;
      if (idx === stage.lines.length - 1) {
        utterance.onend = () => {
          if (playingRef.current) {
            playingRef.current = false;
            setPlayingAll(false);
          }
        };
        utterance.onerror = utterance.onend;
      }
      window.speechSynthesis.speak(utterance);
    });
  };

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[48px] items-center rounded-lg px-3 py-2 text-sm text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 active:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          ← ステージ一覧に戻る
        </button>
        <label className="flex min-h-[48px] items-center gap-2 rounded-lg px-2 py-2 text-sm text-gray-700 cursor-pointer select-none transition hover:bg-gray-100 focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-2">
          <input
            type="checkbox"
            checked={showTranslation}
            onChange={(e) => setShowTranslation(e.target.checked)}
            className="h-5 w-5 cursor-pointer shrink-0"
          />
          全文の日本語訳を表示
        </label>
        <label className="flex min-h-[48px] items-center gap-2 rounded-lg px-2 py-2 text-sm text-gray-700 cursor-pointer select-none transition hover:bg-gray-100 focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-2">
          <input
            type="checkbox"
            checked={slowSpeech}
            onChange={(e) => setSlowSpeech(e.target.checked)}
            className="h-5 w-5 cursor-pointer shrink-0"
          />
          読み上げをゆっくりにする
        </label>
      </div>

      <h2 className="text-2xl font-bold text-gray-800 mb-1">{stage.title}</h2>
      <p className="text-gray-500 mb-4">{stage.description}</p>

      <section
        aria-labelledby="grammar-preview-title"
        className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4"
      >
        <p className="mb-1 text-sm font-semibold text-blue-700">このステージの文法</p>
        <h3 id="grammar-preview-title" className="mb-2 text-lg font-bold text-gray-800">
          {stage.grammar.title}
        </h3>
        <p className="mb-2 text-gray-700">{stage.grammar.explanation}</p>
        <p className="font-semibold text-gray-800">{stage.grammar.example}</p>
        <p className="text-sm text-gray-600">{stage.grammar.exampleTranslation}</p>
      </section>

      {supported && (
        <div className="mb-4">
          <button
            type="button"
            onClick={playingAll ? stopAll : playAll}
            aria-pressed={playingAll}
            className="min-h-[48px] w-full sm:w-auto bg-blue-500 hover:bg-blue-600 active:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg shadow transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            {playingAll ? "⏹ 連続再生を停止" : "▶ 全セリフを連続再生"}
          </button>
        </div>
      )}

      {stage.lines.map((line, idx) => (
        <Line key={idx} line={line} showTranslation={showTranslation} speechRate={speechRate} />
      ))}

      <section
        aria-labelledby="stage-words-title"
        className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-4"
      >
        <h3 id="stage-words-title" className="mb-3 text-lg font-bold text-gray-800">
          このステージの単語
        </h3>
        <ul className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
          {Array.from(
            new Map(
              stage.lines
                .flatMap((line) => line.words)
                .filter((word) => word.pinyin !== "")
                .map((word) => [`${word.text}|${word.pinyin}|${word.meaning}`, word] as const),
            ).values(),
          ).map((word) => (
            <li key={`${word.text}|${word.pinyin}|${word.meaning}`} className="flex flex-wrap items-baseline gap-x-2 text-gray-700">
              <span className="font-semibold text-gray-800">{word.text}</span>
              <span className="text-sm text-gray-500">{word.pinyin}</span>
              <span className="text-sm">{word.meaning}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="text-center mt-6">
        <button
          type="button"
          onClick={onClear}
          className="min-h-[48px] bg-green-500 hover:bg-green-600 active:bg-green-700 text-white font-bold py-3 px-8 rounded-lg shadow transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
        >
          ステージクリア！
        </button>
      </div>
    </div>
  );
}
