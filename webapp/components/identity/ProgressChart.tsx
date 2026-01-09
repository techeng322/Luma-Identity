'use client'

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import type { IdentityMetrics } from '@/types'

interface ProgressChartProps {
  metrics: IdentityMetrics
}

const COLORS = {
  cyan: '#06b6d4',
  blue: '#3b82f6',
  purple: '#a855f7',
}

export function ProgressChart({ metrics }: ProgressChartProps) {
  // Prepare data for bar chart
  const barChartData = [
    {
      name: 'Learning',
      value: Math.round(metrics.learning_progress),
    },
    {
      name: 'Stability',
      value: Math.round(metrics.stability_score),
    },
    {
      name: 'Acceptance',
      value: Math.round(metrics.draft_acceptance_rate),
    },
    {
      name: 'Edit Distance',
      value: Math.round(metrics.average_edit_distance * 10), // Scale for visibility
    },
  ]

  // Prepare data for line chart (simulated progress over time)
  // In a real implementation, this would come from historical data
  const lineChartData = [
    { day: 'Week 1', progress: Math.max(0, metrics.learning_progress - 30) },
    { day: 'Week 2', progress: Math.max(0, metrics.learning_progress - 20) },
    { day: 'Week 3', progress: Math.max(0, metrics.learning_progress - 10) },
    { day: 'Now', progress: metrics.learning_progress },
  ]

  // Prepare data for pie chart (draft acceptance breakdown)
  const pieChartData = [
    { name: 'Accepted', value: Math.round(metrics.draft_acceptance_rate) },
    { name: 'Not Accepted', value: Math.max(0, 100 - Math.round(metrics.draft_acceptance_rate)) },
  ]

  const pieColors = [COLORS.cyan, '#4b5563']

  return (
    <div className="space-y-6">
      {/* Bar Chart */}
      <div className="bg-neutral-800 p-6 rounded-lg border border-neutral-700">
        <h3 className="text-lg font-semibold text-white mb-4">Metrics Overview</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={barChartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis
              dataKey="name"
              stroke="#9ca3af"
              style={{ fontSize: '12px' }}
            />
            <YAxis
              stroke="#9ca3af"
              style={{ fontSize: '12px' }}
              domain={[0, 100]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1f2937',
                border: '1px solid #374151',
                borderRadius: '8px',
                color: '#f3f4f6',
              }}
            />
            <Bar dataKey="value" fill={COLORS.cyan} radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Line Chart */}
        <div className="bg-neutral-800 p-6 rounded-lg border border-neutral-700">
          <h3 className="text-lg font-semibold text-white mb-4">Learning Progress</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={lineChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="day"
                stroke="#9ca3af"
                style={{ fontSize: '12px' }}
              />
              <YAxis
                stroke="#9ca3af"
                style={{ fontSize: '12px' }}
                domain={[0, 100]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#f3f4f6',
                }}
              />
              <Line
                type="monotone"
                dataKey="progress"
                stroke={COLORS.blue}
                strokeWidth={2}
                dot={{ fill: COLORS.cyan, r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="bg-neutral-800 p-6 rounded-lg border border-neutral-700">
          <h3 className="text-lg font-semibold text-white mb-4">Draft Acceptance Rate</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={pieChartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieChartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={pieColors[index % pieColors.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#f3f4f6',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

