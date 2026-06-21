interface Props { size?: 'sm' | 'md' | 'lg'; label?: string }

export default function LoadingSpinner({ size = 'md', label }: Props) {
  const s = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-12 h-12' : 'w-8 h-8'
  return (
    <div className="flex flex-col items-center gap-3 py-8">
      <div className={`${s} rounded-full border-2 border-cs-border border-t-cs-orange animate-spin`} />
      {label && <p className="text-cs-subtle text-sm">{label}</p>}
    </div>
  )
}
