import { cn } from "@/lib/utils"

interface TerminalPreviewProps {
  lines: { type: "input" | "output" | "error"; content: string }[]
  className?: string
}

export function TerminalPreview({ lines, className }: TerminalPreviewProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-border bg-[oklch(0.10_0.015_260)]",
        className
      )}
    >
      {/* Terminal Header */}
      <div className="flex items-center gap-2 border-b border-border bg-muted/30 px-4 py-2">
        <div className="flex gap-1.5">
          <span className="h-3 w-3 rounded-full bg-error/80" />
          <span className="h-3 w-3 rounded-full bg-warning/80" />
          <span className="h-3 w-3 rounded-full bg-success/80" />
        </div>
        <span className="text-xs text-muted-foreground">terminal — bash</span>
      </div>

      {/* Terminal Content */}
      <div className="p-4 font-mono text-sm">
        {lines.map((line, index) => (
          <div key={index} className="leading-relaxed">
            {line.type === "input" && (
              <div className="flex gap-2">
                <span className="text-success">$</span>
                <span className="text-foreground">{line.content}</span>
              </div>
            )}
            {line.type === "output" && (
              <span className="text-muted-foreground">{line.content}</span>
            )}
            {line.type === "error" && (
              <span className="text-error">{line.content}</span>
            )}
          </div>
        ))}
        <div className="mt-1 flex gap-2">
          <span className="text-success">$</span>
          <span className="animate-pulse text-foreground">▌</span>
        </div>
      </div>
    </div>
  )
}
