import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useContractionPatterns, getLaborPhaseDescription, getTrendDescription } from '@/hooks/useContractionPatterns';
import type { CumulativeStats } from '@/hooks/useStatisticalDatabase';
import { TrendingUp, AlertCircle } from 'lucide-react';

interface ContractionChartProps {
  stats: CumulativeStats | null;
}

/**
 * Component for displaying contraction pattern charts
 * Shows frequency and duration trends over 24 hours
 */
export function ContractionChart({ stats }: ContractionChartProps) {
  const patternAnalysis = useContractionPatterns(stats);

  if (!patternAnalysis || patternAnalysis.data.length === 0) {
    return (
      <div className="rounded-lg border-2 border-gray-200 p-6 bg-gray-50 dark:bg-gray-900 dark:border-gray-700">
        <p className="text-center text-gray-600 dark:text-gray-400">
          Not enough data to display pattern chart. Record more contractions to see trends.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Labor Phase & Trend Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-lg bg-blue-50 dark:bg-blue-950 p-4 border-2 border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">Labor Phase</p>
              <p className="text-xs text-blue-800 dark:text-blue-200 mt-1">
                {getLaborPhaseDescription(patternAnalysis.laborPhase)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-green-50 dark:bg-green-950 p-4 border-2 border-green-200 dark:border-green-800">
          <div className="flex items-start gap-2">
            <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-green-900 dark:text-green-100">Trend</p>
              <p className="text-xs text-green-800 dark:text-green-200 mt-1">
                {getTrendDescription(patternAnalysis.trend)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="rounded-lg border-2 border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-900">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">
          24-Hour Contraction Pattern
        </h3>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={patternAnalysis.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 12 }}
              stroke="#6b7280"
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis
              yAxisId="left"
              tick={{ fontSize: 12 }}
              stroke="#6b7280"
              label={{ value: 'Frequency (per hour)', angle: -90, position: 'insideLeft' }}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fontSize: 12 }}
              stroke="#6b7280"
              label={{ value: 'Duration (seconds)', angle: 90, position: 'insideRight' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#fff',
                border: '2px solid #e5e7eb',
                borderRadius: '0.5rem',
              }}
              formatter={(value: any) => {
                if (typeof value === 'number') {
                  return [value.toFixed(1), ''];
                }
                return value;
              }}
            />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="frequency"
              stroke="#f97316"
              strokeWidth={2}
              dot={false}
              name="Frequency (per hour)"
              isAnimationActive={false}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="averageDuration"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
              name="Avg Duration (sec)"
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Medical Reference */}
      <div className="rounded-lg bg-amber-50 dark:bg-amber-950 p-4 border-2 border-amber-200 dark:border-amber-800">
        <p className="text-xs font-semibold text-amber-900 dark:text-amber-100 mb-2">Medical Reference</p>
        <div className="space-y-1 text-xs text-amber-800 dark:text-amber-200">
          <p>
            <span className="font-semibold">Early Labor:</span> 3-5 contractions/10 min, 30-45 sec
          </p>
          <p>
            <span className="font-semibold">Active Labor:</span> 5-8 contractions/10 min, 45-60 sec
          </p>
          <p>
            <span className="font-semibold">Transition:</span> 8+ contractions/10 min, 60+ sec
          </p>
        </div>
      </div>
    </div>
  );
}
