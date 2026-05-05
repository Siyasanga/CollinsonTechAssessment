import type { DailyForecast } from '../types';

type Props = {
  forecasts: DailyForecast[];
};

const fmt = (val: number | null, decimals = 1, fallback = '—') =>
  val !== null && val !== undefined ? val.toFixed(decimals) : fallback;

export function DailyForecastTable({ forecasts }: Props) {
  return (
    <div className="w-full max-w-4xl overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            {[
              'Date',
              'Max °C',
              'Min °C',
              'Rain mm',
              'Snow cm',
              'Wind km/h',
              'Sun hrs',
              'Cloud %',
              'Wave m',
              'Swell s',
            ].map((h) => (
              <th
                key={h}
                className="whitespace-nowrap px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {forecasts.map((day) => (
            <tr key={day.date} className="hover:bg-gray-50">
              <td className="px-3 py-2 font-medium text-gray-900">
                {day.date}
              </td>
              <td className="px-3 py-2 text-gray-700">{fmt(day.maxTemp, 1)}</td>
              <td className="px-3 py-2 text-gray-700">{fmt(day.minTemp, 1)}</td>
              <td className="px-3 py-2 text-gray-700">{fmt(day.precipitationMm, 1)}</td>
              <td className="px-3 py-2 text-gray-700">{fmt(day.snowfallCm, 1)}</td>
              <td className="px-3 py-2 text-gray-700">{fmt(day.windSpeedKmh, 1)}</td>
              <td className="px-3 py-2 text-gray-700">
                {(day.sunshineSec / 3600).toFixed(1)}
              </td>
              <td className="px-3 py-2 text-gray-700">{fmt(day.cloudCoverPct, 0)}</td>
              <td className="px-3 py-2 text-gray-700">{fmt(day.waveHeightM, 1)}</td>
              <td className="px-3 py-2 text-gray-700">{fmt(day.swellWavePeriodSec, 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
