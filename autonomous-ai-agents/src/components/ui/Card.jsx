import { cn } from '../../utils/helpers'

const variants = {
  default:  'glass',
  elevated: 'glass-elevated',
  blue:     'glass-blue',
  purple:   'glass-purple',
  cyan:     'glass-cyan',
}

export default function Card({ children, className = '', variant = 'default', ...props }) {
  return (
    <div className={cn(variants[variant], 'p-5', className)} {...props}>
      {children}
    </div>
  )
}
