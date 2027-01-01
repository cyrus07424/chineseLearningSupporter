"use client";

import { useCallback, useEffect, useState } from "react";
import { words, type WordData } from "../data/words";
import { useSpeech } from "../hooks/useSpeech";

export type QuizMode = "cn-jp" | "jp-cn";

type Option = {
  text: string;
  ruby: string;
  meaning: string;
  isCorrect: boolean;
  speechText?: string;
};

type Question = {
  question: string;
  questionRuby: string;
  questionMeaning: string;
  questionSpeech?: string;
  correct: Option;
  options: Option[];
};

type Stats = { attempted: number; correct: number };

const statsKey = (mode: QuizMode) => `quiz-stats-${mode}`;

function loadStats(mode: QuizMode): Stats {
  try {
    const saved = window.localStorage.getItem(statsKey(mode));
    if (saved) return JSON.parse(saved) as Stats;
  } catch {
    // no-op
  }
  return { attempted: 0, correct: 0 };
}

function saveStats(mode: QuizMode, stats: Stats) {
  try {
    window.localStorage.setItem(statsKey(mode), JSON.stringify(stats));
  } catch {
    // no-op
  }
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateQuestion(mode: QuizMode): Question {
  const correctWord: WordData =
    words[Math.floor(Math.random() * words.length)];
  if (mode === "cn-jp") {
    const wrong = shuffle(
      words.filter((w) => w.japanese !== correctWord.japanese),
    ).slice(0, 3);
    const correct: Option = {
      text: correctWord.japanese,
      ruby: correctWord.yomigana,
      meaning: correctWord.japanese_meaning,
      isCorrect: true,
    };
    return {
      question: correctWord.chinese,
      questionRuby: correctWord.pinyin,
      questionMeaning: correctWord.chinese_meaning,
      questionSpeech: correctWord.chinese,
      correct,
      options: shuffle([
        correct,
        ...wrong.map((w) => ({
          text: w.japanese,
          ruby: w.yomigana,
          meaning: w.japanese_meaning,
          isCorrect: false,
        })),
      ]),
    };
  }
  const wrong = shuffle(
    words.filter((w) => w.chinese !== correctWord.chinese),
  ).slice(0, 3);
  const correct: Option = {
    text: correctWord.chinese,
    ruby: correctWord.pinyin,
    meaning: correctWord.chinese_meaning,
    isCorrect: true,
    speechText: correctWord.chinese,
  };
  return {
    question: correctWord.japanese,
    questionRuby: "",
    questionMeaning: correctWord.japanese_meaning,
    correct,
    options: shuffle([
      correct,
      ...wrong.map((w) => ({
        text: w.chinese,
        ruby: w.pinyin,
        meaning: w.chinese_meaning,
        isCorrect: false,
        speechText: w.chinese,
      })),
    ]),
  };
}

function RubyText({ text, ruby }: { text: string; ruby: string }) {
  if (!ruby) return <span>{text}</span>;
  return (
    <ruby>
      {text}
      <rt className="text-xs text-gray-500">{ruby}</rt>
    </ruby>
  );
}

export default function WordQuiz() {
  const [mode, setMode] = useState<QuizMode | null>(null);
  const [stats, setStats] = useState<Record<QuizMode, Stats>>({
    "cn-jp": { attempted: 0, correct: 0 },
    "jp-cn": { attempted: 0, correct: 0 },
  });
  const [question, setQuestion] = useState<Question | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [lastCorrect, setLastCorrect] = useState(false);
  const { supported, speak } = useSpeech();

  useEffect(() => {
    setStats({ "cn-jp": loadStats("cn-jp"), "jp-cn": loadStats("jp-cn") });
  }, []);

  const nextQuestion = useCallback((m: QuizMode) => {
    setShowResult(false);
    setQuestion(generateQuestion(m));
  }, []);

  const start = (m: QuizMode) => {
    setMode(m);
    nextQuestion(m);
  };

  const selectAnswer = (option: Option) => {
    if (!mode || showResult) return;
    setLastCorrect(option.isCorrect);
    setShowResult(true);
    const next = {
      attempted: stats[mode].attempted + 1,
      correct: stats[mode].correct + (option.isCorrect ? 1 : 0),
    };
    saveStats(mode, next);
    setStats((prev) => ({ ...prev, [mode]: next }));
  };

  const resetStats = (m: QuizMode) => {
    if (!window.confirm("統計情報をリセットしてもよろしいですか？この操作は元に戻せません。")) {
      return;
    }
    try {
      window.localStorage.removeItem(statsKey(m));
    } catch {
      // no-op
    }
    setStats((prev) => ({ ...prev, [m]: { attempted: 0, correct: 0 } }));
  };

  if (!mode) {
    const cards: { m: QuizMode; title: string; desc: string }[] = [
      {
        m: "cn-jp",
        title: "中文 → 日本語",
        desc: "中国語の単語を見て、対応する日本語を選択してください",
      },
      {
        m: "jp-cn",
        title: "日本語 → 中文",
        desc: "日本語の単語を見て、対応する中国語を選択してください",
      },
    ];
    return (
      <div>
        <h2 className="text-xl font-bold text-gray-800 mb-4">単語クイズ</h2>
        <p className="text-sm text-gray-500 mb-4">
          全{words.length}語からランダムに出題します。クイズモードを選択してください。
        </p>
        <div className="space-y-4">
          {cards.map(({ m, title, desc }) => (
            <div key={m} className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 mb-1">{title}</h3>
              <p className="text-sm text-gray-600 mb-3">{desc}</p>
              <p className="text-sm text-blue-700 bg-blue-50 rounded px-3 py-2 mb-3">
                正解: {stats[m].correct} / {stats[m].attempted}
                {stats[m].attempted > 0 &&
                  ` (${Math.round((stats[m].correct / stats[m].attempted) * 100)}%)`}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => start(m)}
                  className="flex-1 min-h-[48px] bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 active:bg-blue-700"
                >
                  開始
                </button>
                <button
                  type="button"
                  onClick={() => resetStats(m)}
                  className="min-h-[48px] border border-gray-300 text-gray-600 hover:bg-gray-50 font-bold py-3 px-4 rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 active:bg-gray-100"
                >
                  リセット
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const current = stats[mode];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => setMode(null)}
          className="min-h-[48px] inline-flex items-center px-3 py-2 -ml-3 rounded-lg text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 active:bg-gray-100"
        >
          ← モード選択に戻る
        </button>
        <span className="text-sm text-gray-600">
          問題数: {current.attempted} ／ 正解数: {current.correct}
          {current.attempted > 0 &&
            ` ／ 正解率: ${Math.round((current.correct / current.attempted) * 100)}%`}
        </span>
      </div>

      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        {mode === "cn-jp" ? "中文 → 日本語" : "日本語 → 中文"}
      </h2>

      {!question ? (
        <p className="text-gray-600 text-center py-8">問題を読み込み中...</p>
      ) : !showResult ? (
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="text-center mb-4">
            <p className="text-2xl font-semibold text-gray-800">
              <RubyText text={question.question} ruby={question.questionRuby} />
              {supported && question.questionSpeech && (
                <button
                  type="button"
                  onClick={() => speak(question.questionSpeech!)}
                  aria-label="読み上げる"
                  className="ml-2 inline-flex min-h-[40px] min-w-[40px] items-center justify-center text-sm px-3 py-2 rounded-lg border text-blue-600 border-blue-300 hover:bg-blue-50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 active:bg-blue-100 align-middle"
                >
                  🔊
                </button>
              )}
            </p>
            {question.questionMeaning && (
              <p className="text-gray-600 text-sm mt-1">
                意味: {question.questionMeaning}
              </p>
            )}
          </div>
          <div className="space-y-3">
            {question.options.map((option, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => selectAnswer(option)}
                className="w-full min-h-[48px] text-left border border-gray-300 rounded-lg px-4 py-3 hover:bg-blue-50 font-medium text-gray-800 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 active:bg-blue-100"
              >
                <RubyText text={option.text} ruby={option.ruby} />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="border border-gray-200 rounded-lg p-4">
          <p className="text-center text-2xl mb-4" role="status" aria-live="polite">
            {lastCorrect ? "✅ 正解!" : "❌ 不正解"}
          </p>
          <div className="bg-blue-50 rounded-lg p-4 mb-3">
            <h3 className="font-semibold text-blue-800 mb-1">問題:</h3>
            <p className="text-blue-700">
              <RubyText text={question.question} ruby={question.questionRuby} />
              {question.questionMeaning && ` - ${question.questionMeaning}`}
            </p>
          </div>
          <div className="bg-green-50 rounded-lg p-4 mb-3">
            <h3 className="font-semibold text-green-800 mb-1">正解:</h3>
            <p className="text-green-700">
              <RubyText
                text={question.correct.text}
                ruby={question.correct.ruby}
              />
              {question.correct.meaning && ` - ${question.correct.meaning}`}
              {supported && question.correct.speechText && (
                <button
                  type="button"
                  onClick={() => speak(question.correct.speechText!)}
                  aria-label="読み上げる"
                  className="ml-2 inline-flex min-h-[40px] min-w-[40px] items-center justify-center text-sm px-3 py-2 rounded-lg border text-blue-600 border-blue-300 hover:bg-blue-50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 active:bg-blue-100"
                >
                  🔊
                </button>
              )}
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <h3 className="font-semibold text-gray-800 mb-1">選択肢の意味:</h3>
            <ul className="space-y-1">
              {question.options.map((option, idx) => (
                <li
                  key={idx}
                  className={`text-sm text-gray-700 ${option.isCorrect ? "font-semibold text-green-600" : ""}`}
                >
                  <RubyText text={option.text} ruby={option.ruby} />
                  {option.meaning && ` - ${option.meaning}`}
                  {option.isCorrect && " (正解)"}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => nextQuestion(mode)}
              className="flex-1 min-h-[48px] bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 active:bg-blue-700"
            >
              次の問題
            </button>
            <button
              type="button"
              onClick={() => setMode(null)}
              className="min-h-[48px] border border-gray-300 text-gray-600 hover:bg-gray-50 font-bold py-3 px-4 rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 active:bg-gray-100"
            >
              終了
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
