"use client"

import { useState, useEffect, useRef } from "react"
import {
  FileText,
  Search,
  Download,
  Trash2,
  Pause,
  Play,
  Filter,
  Server,
  AlertCircle,
  CheckCircle,
  Info,
  XCircle,
  ChevronDown,
} from "lucide-react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

interface LogEntry {
  timestamp: string
  level: "info" | "warn" | "error" | "debug"
  source: string
  message: string
}

const mockLogs: LogEntry[] = [
  {
    timestamp: "2025-01-14 10:23:45",
    level: "info",
    source: "nginx",
    message: "192.168.1.100 - - [14/Jan/2025:10:23:45 +0000] \"GET /api/users HTTP/1.1\" 200 1234",
  },
  {
    timestamp: "2025-01-14 10:23:44",
    level: "info",
    source: "nginx",
    message: "192.168.1.101 - - [14/Jan/2025:10:23:44 +0000] \"POST /api/auth/login HTTP/1.1\" 200 567",
  },
  {
    timestamp: "2025-01-14 10:23:43",
    level: "error",
    source: "application",
    message: "Database connection timeout after 30s - retrying connection pool",
  },
  {
    timestamp: "2025-01-14 10:23:42",
    level: "warn",
    source: "system",
    message: "Disk usage on /data partition reached 85% - consider cleanup",
  },
  {
    timestamp: "2025-01-14 10:23:41",
    level: "info",
    source: "docker",
    message: "Container 'api-server' health check passed",
  },
  {
    timestamp: "2025-01-14 10:23:40",
    level: "debug",
    source: "application",
    message: "Cache hit for key 'user:1234:profile' - TTL: 3600s",
  },
  {
    timestamp: "2025-01-14 10:23:39",
    level: "info",
    source: "nginx",
    message: "192.168.1.102 - - [14/Jan/2025:10:23:39 +0000] \"GET /api/products HTTP/1.1\" 200 8901",
  },
  {
    timestamp: "2025-01-14 10:23:38",
    level: "error",
    source: "application",
    message: "Failed to send email notification: SMTP connection refused",
  },
  {
    timestamp: "2025-01-14 10:23:37",
    level: "warn",
    source: "system",
    message: "High memory usage detected: 92% of 16GB in use",
  },
  {
    timestamp: "2025-01-14 10:23:36",
    level: "info",
    source: "postgres",
    message: "Checkpoint completed: wrote 1234 buffers (7.5%); 0 transaction log file(s) added",
  },
]

const logSources = [
  { value: "all", label: "All Sources" },
  { value: "nginx", label: "Nginx" },
  { value: "application", label: "Application" },
  { value: "system", label: "System" },
  { value: "docker", label: "Docker" },
  { value: "postgres", label: "PostgreSQL" },
]

const servers = [
  { value: "prod-web-01", label: "prod-web-01" },
  { value: "prod-db-01", label: "prod-db-01" },
  { value: "staging-web-01", label: "staging-web-01" },
]

export default function LogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>(mockLogs)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedServer, setSelectedServer] = useState("prod-web-01")
  const [selectedSource, setSelectedSource] = useState("all")
  const [selectedLevels, setSelectedLevels] = useState<Set<string>>(
    new Set(["info", "warn", "error", "debug"])
  )
  const [autoScroll, setAutoScroll] = useState(true)
  const [isPaused, setIsPaused] = useState(false)
  const logContainerRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (autoScroll && logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight
    }
  }, [logs, autoScroll])

  // Simulate real-time log streaming
  useEffect(() => {
    if (isPaused) return

    const interval = setInterval(() => {
      const newLog: LogEntry = {
        timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
        level: ["info", "warn", "error", "debug"][Math.floor(Math.random() * 4)] as LogEntry["level"],
        source: ["nginx", "application", "system", "docker", "postgres"][
          Math.floor(Math.random() * 5)
        ],
        message: `Sample log message ${Math.random().toString(36).substring(7)}`,
      }
      setLogs((prev) => [...prev.slice(-99), newLog])
    }, 3000)

    return () => clearInterval(interval)
  }, [isPaused])

  const toggleLevel = (level: string) => {
    const newLevels = new Set(selectedLevels)
    if (newLevels.has(level)) {
      newLevels.delete(level)
    } else {
      newLevels.add(level)
    }
    setSelectedLevels(newLevels)
  }

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.source.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesSource = selectedSource === "all" || log.source === selectedSource
    const matchesLevel = selectedLevels.has(log.level)
    return matchesSearch && matchesSource && matchesLevel
  })

  const levelCounts = {
    info: logs.filter((l) => l.level === "info").length,
    warn: logs.filter((l) => l.level === "warn").length,
    error: logs.filter((l) => l.level === "error").length,
    debug: logs.filter((l) => l.level === "debug").length,
  }

  const clearLogs = () => {
    setLogs([])
  }

  const downloadLogs = () => {
    const content = filteredLogs
      .map((log) => `[${log.timestamp}] [${log.level.toUpperCase()}] [${log.source}] ${log.message}`)
      .join("\n")
    const blob = new Blob([content], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `logs-${selectedServer}-${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <DashboardShell breadcrumbs={[{ label: "Dashboard", href: "/" }, { label: "Logs" }]}>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Log Viewer</h1>
          <p className="text-sm text-muted-foreground">
            Real-time log streaming and analysis
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={isPaused ? "default" : "outline"}
            size="sm"
            onClick={() => setIsPaused(!isPaused)}
            className="gap-2"
          >
            {isPaused ? (
              <>
                <Play className="h-4 w-4" />
                Resume
              </>
            ) : (
              <>
                <Pause className="h-4 w-4" />
                Pause
              </>
            )}
          </Button>
          <Button variant="outline" size="sm" onClick={downloadLogs} className="gap-2">
            <Download className="h-4 w-4" />
            Download
          </Button>
          <Button variant="outline" size="sm" onClick={clearLogs} className="gap-2">
            <Trash2 className="h-4 w-4" />
            Clear
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-1/10">
              <Info className="h-5 w-5 text-chart-1" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Info</p>
              <p className="text-2xl font-bold text-foreground">{levelCounts.info}</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
              <AlertCircle className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Warnings</p>
              <p className="text-2xl font-bold text-foreground">{levelCounts.warn}</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-error/10">
              <XCircle className="h-5 w-5 text-error" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Errors</p>
              <p className="text-2xl font-bold text-foreground">{levelCounts.error}</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
              <FileText className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Debug</p>
              <p className="text-2xl font-bold text-foreground">{levelCounts.debug}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-4 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search logs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex gap-2">
            <Select value={selectedServer} onValueChange={setSelectedServer}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {servers.map((server) => (
                  <SelectItem key={server.value} value={server.value}>
                    {server.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedSource} onValueChange={setSelectedSource}>
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {logSources.map((source) => (
                  <SelectItem key={source.value} value={source.value}>
                    {source.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Level Filters */}
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-muted-foreground">Log Levels:</span>
          <div className="flex flex-wrap gap-2">
            {[
              { level: "info", label: "Info", color: "text-chart-1 border-chart-1/20 bg-chart-1/10" },
              { level: "warn", label: "Warn", color: "text-warning border-warning/20 bg-warning/10" },
              { level: "error", label: "Error", color: "text-error border-error/20 bg-error/10" },
              { level: "debug", label: "Debug", color: "text-muted-foreground border-border bg-muted" },
            ].map(({ level, label, color }) => (
              <button
                key={level}
                onClick={() => toggleLevel(level)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-all",
                  selectedLevels.has(level)
                    ? color
                    : "border-border bg-transparent text-muted-foreground opacity-50 hover:opacity-100"
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Label htmlFor="auto-scroll" className="text-sm text-muted-foreground">
              Auto-scroll
            </Label>
            <Switch
              id="auto-scroll"
              checked={autoScroll}
              onCheckedChange={setAutoScroll}
            />
          </div>
        </div>
      </div>

      {/* Log Console */}
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div
          ref={logContainerRef}
          className="h-[600px] overflow-y-auto p-4 font-mono text-sm"
          style={{ backgroundColor: "#0D1117" }}
        >
          {filteredLogs.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <div className="text-center">
                <FileText className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No logs to display</p>
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              {filteredLogs.map((log, index) => (
                <LogLine key={index} log={log} />
              ))}
            </div>
          )}
        </div>
      </div>

      <p className="mt-3 text-sm text-muted-foreground">
        Showing {filteredLogs.length} of {logs.length} log entries
      </p>
    </DashboardShell>
  )
}

function LogLine({ log }: { log: LogEntry }) {
  const levelColors = {
    info: "text-chart-1",
    warn: "text-warning",
    error: "text-error",
    debug: "text-muted-foreground",
  }

  return (
    <div className="flex gap-3 text-xs leading-relaxed hover:bg-white/5 px-2 py-1 rounded">
      <span className="text-muted-foreground shrink-0">{log.timestamp}</span>
      <span className={cn("font-medium uppercase shrink-0 w-12", levelColors[log.level])}>
        [{log.level}]
      </span>
      <span className="text-chart-2 shrink-0 w-24">[{log.source}]</span>
      <span className="text-gray-300 break-all">{log.message}</span>
    </div>
  )
}
