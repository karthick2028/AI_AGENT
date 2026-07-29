import { cn } from '../../utils/helpers'

const variants = {
  primary:   'btn btn-primary',
  purple:    'btn btn-purple',
  cyan:      'btn btn-cyan',
  gradient:  'btn btn-gradient',
  ghost:     'btn btn-ghost',
  outline:   'btn btn-outline',
  danger:    'btn btn-danger',
  secondary: 'btn btn-ghost',
}

export default function Button({ children, variant = 'primary', className = '', ...props }) {
  return (
    <button className={cn(variants[variant] ?? variants.primary, className)} {...props}>
      {children}
    </button>
  )
}
