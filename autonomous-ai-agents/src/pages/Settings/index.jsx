import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import { Bell, Shield, Palette, Globe, ChevronRight } from 'lucide-react'
import Card from '../../components/ui/Card'
import PageHeader from '../../components/common/PageHeader'

function Toggle({ enabled, onChange }) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className="relative shrink-0 transition-all duration-300"
      style={{
        width: 40,
        height: 22,
        borderRadius: 99,
        background: enabled
          ? 'linear-gradient(135deg, #3B82F6, #8B5CF6)'
          : 'rgba(255,255,255,0.1)',
        boxShadow: enabled ? '0 0 12px rgba(59,130,246,0.4)' : 'none',
        border: '1px solid',
        borderColor: enabled ? 'rgba(59,130,246,0.4)' : 'rgba(255,255,255,0.1)',
      }}
    >
      <motion.span
        animate={{ x: enabled ? 20 : 2 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-md"
        style={{ display: 'block' }}
      />
    </button>
  )
}

const sections = [
  {
    icon: Bell,
    title: 'Notifications',
    color: '#3B82F6',
    settings: [
      { key: 'emailNotifs',   label: 'Email Notifications',  desc: 'Receive updates via email' },
      { key: 'agentAlerts',   label: 'Agent Status Alerts',  desc: 'Get notified on agent state changes' },
      { key: 'taskReminders', label: 'Task Reminders',       desc: 'Reminders before task deadlines' },
    ],
  },
  {
    icon: Shield,
    title: 'Security',
    color: '#4ADE80',
    settings: [
      { key: 'twoFactor',   label: 'Two-Factor Authentication', desc: 'Add an extra layer of security' },
      { key: 'sessionLogs', label: 'Session Logging',           desc: 'Log all login sessions' },
    ],
  },
  {
    icon: Palette,
    title: 'Appearance',
    color: '#8B5CF6',
    settings: [
      { key: 'darkMode',   label: 'Dark Mode',   desc: 'Use dark theme across the app' },
      { key: 'animations', label: 'Animations',  desc: 'Enable motion and transitions' },
    ],
  },
  {
    icon: Globe,
    title: 'General',
    color: '#06B6D4',
    settings: [
      { key: 'autoSave',  label: 'Auto Save',       desc: 'Automatically save changes' },
      { key: 'analytics', label: 'Usage Analytics', desc: 'Help improve the product' },
    ],
  },
]

export default function Settings() {
  const [prefs, setPrefs] = useState({
    emailNotifs: true, agentAlerts: true, taskReminders: false,
    twoFactor: false, sessionLogs: true,
    darkMode: true, animations: true,
    autoSave: true, analytics: false,
  })

  const save = () => toast.success('Settings saved successfully!')

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader title="Settings" subtitle="Manage your preferences and account configuration" />

      <div className="max-w-2xl space-y-4">
        {sections.map(({ icon: Icon, title, color, settings }, si) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: si * 0.07, duration: 0.4 }}
          >
            <Card variant="elevated">
              {/* Section header */}
              <div className="flex items-center gap-3 mb-4 pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: `${color}18`, boxShadow: `0 0 12px ${color}25` }}
                >
                  <Icon size={15} style={{ color }} />
                </div>
                <h3 className="text-sm font-semibold" style={{ color: '#F1F5F9' }}>{title}</h3>
                <ChevronRight size={14} className="ml-auto" style={{ color: '#334155' }} />
              </div>

              {/* Settings rows */}
              <div className="space-y-4">
                {settings.map(({ key, label, desc }) => (
                  <div key={key} className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-medium" style={{ color: '#CBD5E1' }}>{label}</p>
                      <p className="text-[10px] mt-0.5" style={{ color: '#475569' }}>{desc}</p>
                    </div>
                    <Toggle
                      enabled={prefs[key]}
                      onChange={(v) => setPrefs((p) => ({ ...p, [key]: v }))}
                    />
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        ))}

        {/* Save button */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
        >
          <button
            onClick={save}
            className="btn btn-gradient w-full justify-center py-3 text-sm font-semibold"
          >
            Save All Settings
          </button>
        </motion.div>
      </div>
    </motion.div>
  )
}
