import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, CheckCircle2, Circle, Clock, Flame, ArrowDown, Minus, Search, Trash2, X } from 'lucide-react'
import { toast } from 'react-toastify'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import PageHeader from '../../components/common/PageHeader'
import { taskService } from '../../services/taskService'

const priorityConfig = {
  high:   { icon: Flame,    color: '#F87171', label: 'High'   },
  medium: { icon: Minus,    color: '#FACC15', label: 'Med'    },
  low:    { icon: ArrowDown, color: '#4ADE80', label: 'Low'   },
}

const emptyForm = { title: '', description: '', priority: 'medium', status: 'pending', labels: '' }

export default function Tasks() {
  const [tasks, setTasks]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState(emptyForm)
  const [saving, setSaving]     = useState(false)

  const fetchTasks = async () => {
    try {
      const data = await taskService.getAll()
      setTasks(data)
    } catch {
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchTasks() }, [])

  const handleSearch = async (q) => {
    setSearch(q)
    if (!q.trim()) return fetchTasks()
    try {
      const data = await taskService.search(q)
      setTasks(data)
    } catch {
      toast.error('Search failed')
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...form,
        labels: form.labels ? form.labels.split(',').map(l => l.trim()).filter(Boolean) : [],
      }
      await taskService.create(payload)
      toast.success('Task created')
      setShowForm(false)
      setForm(emptyForm)
      fetchTasks()
    } catch (err) {
      toast.error(err?.message || 'Failed to create task')
    } finally {
      setSaving(false)
    }
  }

  const toggleStatus = async (task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed'
    try {
      await taskService.update(task.id, { status: newStatus })
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: newStatus } : t))
      toast.success('Task updated')
    } catch {
      toast.error('Failed to update task')
    }
  }

  const handleDelete = async (id) => {
    try {
      await taskService.remove(id)
      setTasks(prev => prev.filter(t => t.id !== id))
      toast.success('Task deleted')
    } catch {
      toast.error('Failed to delete task')
    }
  }

  const completed = tasks.filter(t => t.status === 'completed').length
  const progress  = tasks.length ? Math.round((completed / tasks.length) * 100) : 0

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="Tasks"
        subtitle={`${completed} of ${tasks.length} completed`}
        action={
          <button className="btn btn-primary text-xs" onClick={() => setShowForm(v => !v)}>
            <Plus size={14} /> New Task
          </button>
        }
      />

      {/* New task form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <Card variant="elevated" className="mb-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold" style={{ color: '#F1F5F9' }}>New Task</span>
                <button onClick={() => setShowForm(false)}><X size={16} style={{ color: '#64748B' }} /></button>
              </div>
              <form onSubmit={handleCreate} className="space-y-3">
                <input
                  required placeholder="Title"
                  value={form.title}
                  onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                  style={{ background: '#0F172A', border: '1px solid #334155', color: '#F1F5F9' }}
                />
                <input
                  placeholder="Description"
                  value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                  style={{ background: '#0F172A', border: '1px solid #334155', color: '#F1F5F9' }}
                />
                <div className="flex gap-2">
                  <select
                    value={form.priority}
                    onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}
                    className="flex-1 px-3 py-2 rounded-lg text-sm outline-none"
                    style={{ background: '#0F172A', border: '1px solid #334155', color: '#F1F5F9' }}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                  <input
                    placeholder="Labels (comma separated)"
                    value={form.labels}
                    onChange={e => setForm(p => ({ ...p, labels: e.target.value }))}
                    className="flex-1 px-3 py-2 rounded-lg text-sm outline-none"
                    style={{ background: '#0F172A', border: '1px solid #334155', color: '#F1F5F9' }}
                  />
                </div>
                <button
                  type="submit" disabled={saving}
                  className="w-full py-2 rounded-lg text-sm font-semibold"
                  style={{ background: '#3B82F6', color: '#fff', opacity: saving ? 0.7 : 1 }}
                >
                  {saving ? 'Creating...' : 'Create Task'}
                </button>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#475569' }} />
        <input
          placeholder="Search tasks..."
          value={search}
          onChange={e => handleSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
          style={{ background: '#1E293B', border: '1px solid #334155', color: '#F1F5F9' }}
        />
      </div>

      {/* Progress */}
      <Card variant="elevated" className="mb-4 flex items-center gap-5">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium" style={{ color: '#94A3B8' }}>Overall Progress</span>
            <span className="text-xs font-bold" style={{ color: '#3B82F6' }}>{progress}%</span>
          </div>
          <div className="progress-bar">
            <motion.div
              className="progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
            />
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-2xl font-black" style={{ color: '#F1F5F9', letterSpacing: '-0.03em' }}>
            {completed}<span className="text-sm font-normal" style={{ color: '#475569' }}>/{tasks.length}</span>
          </p>
          <p className="text-[10px]" style={{ color: '#475569' }}>Tasks done</p>
        </div>
      </Card>

      {/* Task list */}
      <Card variant="elevated">
        {loading ? (
          <p className="text-sm text-center py-6" style={{ color: '#475569' }}>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="text-sm text-center py-6" style={{ color: '#475569' }}>No tasks yet. Create one!</p>
        ) : (
          <div className="space-y-1">
            <AnimatePresence>
              {tasks.map((task, i) => {
                const P = priorityConfig[task.priority] || priorityConfig.medium
                const PIcon = P.icon
                return (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ delay: i * 0.04, duration: 0.3 }}
                    className="flex items-center gap-3 px-3 py-3 rounded-xl group"
                    style={{ background: 'transparent' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <button
                      onClick={() => toggleStatus(task)}
                      className="shrink-0 transition-transform duration-200 hover:scale-110"
                      style={{ color: task.status === 'completed' ? '#4ADE80' : '#334155' }}
                    >
                      {task.status === 'completed' ? <CheckCircle2 size={19} /> : <Circle size={19} />}
                    </button>

                    <div className="flex-1 min-w-0">
                      <p
                        className="text-sm font-medium"
                        style={{
                          color: task.status === 'completed' ? '#334155' : '#E2E8F0',
                          textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                        }}
                      >
                        {task.title}
                      </p>
                      {task.description && (
                        <p className="text-xs mt-0.5 truncate" style={{ color: '#475569' }}>{task.description}</p>
                      )}
                      {task.labels?.length > 0 && (
                        <div className="flex gap-1 mt-1 flex-wrap">
                          {task.labels.map(l => (
                            <span key={l} className="text-[10px] px-1.5 py-0.5 rounded-md" style={{ background: '#1E3A5F', color: '#60A5FA' }}>{l}</span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <PIcon size={12} style={{ color: P.color }} />
                      <span className="text-[10px] font-semibold" style={{ color: P.color }}>{P.label}</span>
                    </div>

                    <Badge label={task.status} variant={task.status} />

                    <button
                      onClick={() => handleDelete(task.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity ml-1"
                      style={{ color: '#EF4444' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        )}
      </Card>
    </motion.div>
  )
}
