"use client";

import type { Stage } from "../data/skits";

type Props = {
  stages: Stage[];
  clearedStageIds: string[];
  onSelect: (stageId: string) => void;
};

export default function StageSelector({
  stages,
  clearedStageIds,
  onSelect,
}: Props) {
  const clearedCount = stages.filter((s) =>
    clearedStageIds.includes(s.id),
  ).length;
  const progressPercent =
    stages.length > 0 ? Math.round((clearedCount / stages.length) * 100) : 0;

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-800 mb-4">ステージ選択</h2>
      <div className="mb-6" aria-label="学習の進捗">
        <p className="text-sm text-gray-600 mb-2">
          クリア数：{clearedCount}／{stages.length}ステージ（{progressPercent}
          %）
          {clearedCount >= stages.length
            ? "・全ステージクリア済みです"
            : `・あと${stages.length - clearedCount}ステージです`}
        </p>
        <div
          className="h-3 w-full rounded-full bg-gray-200 overflow-hidden"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuetext={`${clearedCount}／${stages.length}ステージ クリア`}
        >
          <div
            className="h-full bg-blue-500 transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
      <ul className="space-y-3">
        {stages.map((stage, idx) => {
          const isCleared = clearedStageIds.includes(stage.id);
          const isUnlocked =
            idx === 0 || clearedStageIds.includes(stages[idx - 1].id);

          return (
            <li key={stage.id}>
              <button
                type="button"
                disabled={!isUnlocked}
                onClick={() => onSelect(stage.id)}
                aria-label={`${stage.title}${isCleared ? "（クリア済み）" : isUnlocked ? "" : "（前のステージをクリアすると解放されます）"}`}
                className={`w-full min-h-[64px] text-left border rounded-lg p-4 flex items-center justify-between transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                  isUnlocked
                    ? "bg-white hover:bg-blue-50 active:bg-blue-100 border-gray-200 cursor-pointer"
                    : "bg-gray-100 border-gray-200 cursor-not-allowed opacity-60"
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span className="mb-1 inline-block rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800">
                    {stage.title.includes("初級")
                      ? "初級"
                      : stage.title.includes("中級")
                        ? "中級"
                        : "共通"}
                  </span>
                  <span className="block font-semibold text-gray-800">
                    {stage.title}
                  </span>
                  <span className="block break-words text-sm text-gray-500">
                    {stage.description}
                  </span>
                  <span className="mt-1 block text-sm font-medium text-blue-700">
                    文法：{stage.grammar.title}
                  </span>
                </span>
                <span className="text-2xl ml-3 shrink-0" aria-hidden="true">
                  {isCleared ? "✅" : isUnlocked ? "▶️" : "🔒"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
