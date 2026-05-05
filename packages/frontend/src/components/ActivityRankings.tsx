import type { ActivityScore } from '../types';
import { ACTIVITY_ICONS, ACTIVITY_LABELS, LABEL_COLOURS } from '../types';

type Props = {
  rankings: ActivityScore[];
};

export function ActivityRankings({ rankings }: Props) {
  return (
    <div className="w-full max-w-2xl space-y-3">
      {rankings.map((item) => (
        <div
          key={item.activity}
          className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
        >
          {/* Rank badge */}
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-lg font-bold text-gray-600">
            {item.rank}
          </div>

          {/* Activity info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xl">{ACTIVITY_ICONS[item.activity]}</span>
              <span className="font-semibold text-gray-900">
                {ACTIVITY_LABELS[item.activity]}
              </span>
              <span
                className={`ml-auto rounded-full px-2.5 py-0.5 text-xs font-medium ${LABEL_COLOURS[item.label]}`}
              >
                {item.label}
              </span>
            </div>
            <p className="mt-1 text-sm text-gray-500">{item.reasonSummary}</p>
          </div>

          {/* Score */}
          <div className="shrink-0 text-right">
            <p className="text-2xl font-bold text-gray-800">
              {item.score.toFixed(1)}
            </p>
            <p className="text-xs text-gray-400">/ 100</p>
          </div>
        </div>
      ))}
    </div>
  );
}
