import { motion } from 'framer-motion'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import Card from '../../components/ui/Card'
import PageHeader from '../../components/common/PageHeader'

const lineData = [
  { month: 'Jan', productivity: 62, efficiency: 55 },
  { month: 'Feb', productivity: 70, efficiency: 60 },
  { month: 'Mar', productivity: 68, efficiency: 72 },
  { month: 'Apr', productivity: 80, efficiency: 65 },
  { month: 'May', productivity: 75, efficiency: 78 },
  { month: 'Jun', productivity: 88, efficiency: 80 },
  { month: 'Jul', productivity: 85, efficiency: 82 },
  { month: 'Aug', productivity: 92, efficiency: 88 },
  { month: 'Sep', productivity: 89, efficiency: 85 },
  { month: 'Oct', productivity: 94, efficiency: 90 },
  { month: 'Nov', productivity: 91, efficiency: 87 },
  { month: 'Dec', productivity: 96, efficiency: 93 },
]

const pieData = [
  { name: 'Research',    value: 35 },
  { name: 'Development', value: 28 },
  { name: 'Analytics',   value: 20 },
  { name: 'Content',     value: 17 },
]

const COLORS = ['#3B82F6', '#06B6D4', '#8B5CF6', '#4ADE80']

const tooltipStyle = {
  background: 'rgba(3,7,18,0.95)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 10,
  backdropFilter: 'blur(12px)',
  fontSize: 12,
  color: '#F1F5F9',
}

const kpis = [
  { label: 'Avg Productivity', value: '82%',  color: '#3B82F6' },
  { label: 'Avg Efficiency',   value: '78%',  color: '#8B5CF6' },
  { label: 'Peak Month',       value: 'Dec',  color: '#06B6D4' },
  { label: 'YoY Growth',       value: '+34%', color: '#4ADE80' },
]

export default function Analytics() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader title="Analytics" subtitle="Performance insights across all agents" />

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        {kpis.map(({ label, value, color }) => (
          <Card key={label} variant="elevated" className="text-center py-4">
            <p className="text-2xl font-black" style={{ color, letterSpacing: '-0.03em' }}>{value}</p>
            <p className="text-xs mt-1" style={{ color: '#475569' }}>{label}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Line chart */}
        <Card variant="elevated">
          <h3 className="text-sm font-semibold mb-1" style={{ color: '#F1F5F9' }}>Productivity Trends</h3>
          <p className="text-xs mb-5" style={{ color: '#475569' }}>12-month performance overview</p>
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={lineData}>
              <defs>
                <filter id="glow-line">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                  <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="#334155" tick={{ fontSize: 10, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis stroke="#334155" tick={{ fontSize: 10, fill: '#475569' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: 'rgba(255,255,255,0.06)' }} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#64748B' }} />
              <Line type="monotone" dataKey="productivity" stroke="#3B82F6" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="efficiency"   stroke="#8B5CF6" strokeWidth={2.5} dot={false} strokeDasharray="5 3" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Pie chart */}
        <Card variant="elevated">
          <h3 className="text-sm font-semibold mb-1" style={{ color: '#F1F5F9' }}>Agent Distribution</h3>
          <p className="text-xs mb-5" style={{ color: '#475569' }}>Workload split by agent type</p>
          <ResponsiveContainer width="100%" height={230}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%" cy="50%"
                innerRadius={55} outerRadius={85}
                paddingAngle={5}
                dataKey="value"
                strokeWidth={0}
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} opacity={0.9} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#64748B' }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Bar chart full width */}
        <Card variant="elevated" className="lg:col-span-2">
          <h3 className="text-sm font-semibold mb-1" style={{ color: '#F1F5F9' }}>Monthly Task Completion</h3>
          <p className="text-xs mb-5" style={{ color: '#475569' }}>Completed tasks per month</p>
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={lineData} barSize={20}>
              <defs>
                <linearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#3B82F6" stopOpacity={1} />
                  <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0.8} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="month" stroke="#334155" tick={{ fontSize: 10, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis stroke="#334155" tick={{ fontSize: 10, fill: '#475569' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="productivity" fill="url(#barFill)" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </motion.div>
  )
}
