export const cn = (...classes) => classes.filter(Boolean).join(' ')

export const formatDate = (date) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(
    new Date(date)
  )

export const truncate = (str, n = 50) => (str.length > n ? str.slice(0, n) + '...' : str)

export const statusColor = (status) => {
  const map = { active: 'text-green-400', idle: 'text-yellow-400', paused: 'text-red-400', completed: 'text-blue-400' }
  return map[status] || 'text-gray-400'
}
