import { cn } from '../../utils/helpers'

const variants = {
  active:    'badge badge-active',
  idle:      'badge badge-idle',
  paused:    'badge badge-paused',
  completed: 'badge badge-completed',
  blue:      'badge badge-blue',
  purple:    'badge badge-purple',
  cyan:      'badge badge-cyan',
  default:   'badge badge-blue',
}

export default function Badge({ label, variant = 'default', className = '' }) {
  return (
    <span className={cn(variants[variant] ?? variants.default, className)}>
      {label}
    </span>
  )
}
