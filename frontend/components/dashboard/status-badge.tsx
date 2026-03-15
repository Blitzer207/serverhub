import { cn } from "@/lib/utils"

type Status = "online" | "offline" | "warning"

interface StatusBadgeProps {
  status: Status
  label?: string
  showDot?: boolean
  className?: string
}

const statusConfig = {
  online: {
    dotClass: "bg-success",
    badgeClass: "bg-success/10 text-success border-success/20",
    label: "Online",
  },
  offline: {
    dotClass: "bg-error",
    badgeClass: "bg-error/10 text-error border-error/20",
    label: "Offline",
  },
  warning: {
    dotClass: "bg-warning",
    badgeClass: "bg-warning/10 text-warning border-warning/20",
    label: "Warning",
  },
}

export function StatusBadge({
  status,
  label,
  showDot = true,
  className,
}: StatusBadgeProps) {
  const config = statusConfig[status]

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        config.badgeClass,
        className
      )}
    >
      {showDot && (
        <span className={cn("h-1.5 w-1.5 rounded-full", config.dotClass)} />
      )}
      {label ?? config.label}
    </span>
  )
}

export function StatusDot({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      className={cn(
        "h-2 w-2 rounded-full",
        statusConfig[status].dotClass,
        className
      )}
    />
  )
}
