"use client"

import { useState, useMemo } from "react"
import {
  Activity,
  Cpu,
  MemoryStick,
  Search,
  ArrowUpDown,
  XCircle,
  Pause,
  Play,
  RotateCcw,
  AlertTriangle,
  Server,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface Process {
  pid: number
  name: string
  user: string
  cpu: number
  memory: number
  status: "running" | "sleeping" | "stopped" | "zombie"
  uptime: string
  command: string
}

const mockProcesses: Process[] = [
  {
    pid: 1234,
    name: "nginx",
    user: "www-data",
    cpu: 12.4,
    memory: 2.1,
    status: "running",
    uptime: "3d 12h",
    command: "nginx: master process /usr/sbin/nginx",
  },
  {
    pid: 2345,
    name: "node",
    user: "deploy",
    cpu: 8.7,
    memory: 4.8,
    status: "running",
    uptime: "2d 8h",
    command: "node /app/server.js",
  },
  {
    pid: 3456,
    name: "postgres",
    user: "postgres",
    cpu: 6.2,
    memory: 8.3,
    status: "running",
    uptime: "5d 3h",
    command: "/usr/lib/postgresql/15/bin/postgres",
  },
  {
    pid: 4567,
    name: "redis-server",
    user: "redis",
    cpu: 3.1,
    memory: 1.2,
    status: "running",
    uptime: "5d 3h",
    command: "/usr/bin/redis-server 127.0.0.1:6379",
  },
  {
    pid: 5678,
    name: "dockerd",
    user: "root",
    cpu: 2.8,
    memory: 3.4,
    status: "running",
    uptime: "5d 3h",
    command: "/usr/bin/dockerd -H fd://",
  },
  {
    pid: 6789,
    name: "systemd",
    user: "root",
    cpu: 0.1,
    memory: 0.8,
    status: "running",
    uptime: "5d 3h",
    command: "/lib/systemd/systemd --system",
  },
  {
    pid: 7890,
    name: "sshd",
    user: "root",
    cpu: 0.0,
    memory: 0.3,
    status: "sleeping",
    uptime: "5d 3h",
    command: "sshd: /usr/sbin/sshd -D",
  },
  {
    pid: 8901,
    name: "cron",
    user: "root",
    cpu: 0.0,
    memory: 0.2,
    status: "sleeping",
    uptime: "5d 3h",
    command: "/usr/sbin/cron -f",
  },
  {
    pid: 9012,
    name: "rsyslogd",
    user: "syslog",
    cpu: 0.1,
    memory: 0.5,
    status: "running",
    uptime: "5d 3h",
    command: "/usr/sbin/rsyslogd -n -iNONE",
  },
  {
    pid: 1023,
    name: "apache2",
    user: "www-data",
    cpu: 5.3,
    memory: 3.2,
    status: "running",
    uptime: "1d 6h",
    command: "/usr/sbin/apache2 -k start",
  },
]

type SortField = "pid" | "name" | "cpu" | "memory" | "uptime"
type SortOrder = "asc" | "desc"

export default function ProcessesPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [serverFilter, setServerFilter] = useState("prod-web-01")
  const [sortField, setSortField] = useState<SortField>("cpu")
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc")

  const filteredProcesses = useMemo(() => {
    let filtered = mockProcesses.filter((proc) => {
      const matchesSearch =
        proc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        proc.command.toLowerCase().includes(searchQuery.toLowerCase()) ||
        proc.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
        proc.pid.toString().includes(searchQuery)

      const matchesStatus =
        statusFilter === "all" || proc.status === statusFilter

      return matchesSearch && matchesStatus
    })

    // Sort
    filtered.sort((a, b) => {
      let aVal: number | string = a[sortField]
      let bVal: number | string = b[sortField]

      if (typeof aVal === "string") {
        return sortOrder === "asc"
          ? aVal.localeCompare(bVal as string)
          : (bVal as string).localeCompare(aVal)
      }

      return sortOrder === "asc" ? aVal - (bVal as number) : (bVal as number) - aVal
    })

    return filtered
  }, [searchQuery, statusFilter, sortField, sortOrder])

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortOrder("desc")
    }
  }

  const totalCpu = mockProcesses.reduce((sum, p) => sum + p.cpu, 0)
  const totalMemory = mockProcesses.reduce((sum, p) => sum + p.memory, 0)
  const runningCount = mockProcesses.filter((p) => p.status === "running").length

  return (
    <DashboardShell breadcrumbs={[{ label: "Dashboard", href: "/" }, { label: "Processes" }]}>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Process Manager</h1>
          <p className="text-sm text-muted-foreground">
            Monitor and manage running processes across servers
          </p>
        </div>
        <Button variant="outline" className="gap-2">
          <RotateCcw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Activity className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Processes</p>
              <p className="text-2xl font-bold text-foreground">{mockProcesses.length}</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
              <Play className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Running</p>
              <p className="text-2xl font-bold text-foreground">{runningCount}</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
              <Cpu className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total CPU</p>
              <p className="text-2xl font-bold text-foreground">{totalCpu.toFixed(1)}%</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-2/10">
              <MemoryStick className="h-5 w-5 text-chart-2" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Memory</p>
              <p className="text-2xl font-bold text-foreground">{totalMemory.toFixed(1)} GB</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search processes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Select value={serverFilter} onValueChange={setServerFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="prod-web-01">prod-web-01</SelectItem>
              <SelectItem value="prod-db-01">prod-db-01</SelectItem>
              <SelectItem value="staging-web-01">staging-web-01</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="running">Running</SelectItem>
              <SelectItem value="sleeping">Sleeping</SelectItem>
              <SelectItem value="stopped">Stopped</SelectItem>
              <SelectItem value="zombie">Zombie</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Process Table */}
      <div className="overflow-hidden rounded-lg border border-border">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left">
                  <button
                    onClick={() => toggleSort("pid")}
                    className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground"
                  >
                    PID
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left">
                  <button
                    onClick={() => toggleSort("name")}
                    className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground"
                  >
                    Process Name
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  User
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Status
                </th>
                <th className="px-4 py-3 text-left">
                  <button
                    onClick={() => toggleSort("cpu")}
                    className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground"
                  >
                    CPU %
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left">
                  <button
                    onClick={() => toggleSort("memory")}
                    className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground"
                  >
                    Memory
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Uptime
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Command
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredProcesses.map((process, index) => (
                <tr
                  key={process.pid}
                  className={cn(
                    "border-b border-border transition-colors hover:bg-muted/30",
                    index % 2 === 0 ? "bg-transparent" : "bg-muted/10"
                  )}
                >
                  <td className="px-4 py-3">
                    <span className="font-mono text-sm text-foreground">{process.pid}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-medium text-foreground">{process.name}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-muted-foreground">{process.user}</span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={process.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-secondary">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            process.cpu >= 80
                              ? "bg-error"
                              : process.cpu >= 50
                              ? "bg-warning"
                              : "bg-success"
                          )}
                          style={{ width: `${Math.min(process.cpu, 100)}%` }}
                        />
                      </div>
                      <span className="text-sm tabular-nums text-foreground">
                        {process.cpu.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm tabular-nums text-foreground">
                      {process.memory.toFixed(1)} GB
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-muted-foreground">{process.uptime}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-muted-foreground line-clamp-1">
                      {process.command}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 px-2">
                            Actions
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Activity className="h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Pause className="h-4 w-4" />
                            Pause Process
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <RotateCcw className="h-4 w-4" />
                            Restart Process
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive">
                            <XCircle className="h-4 w-4" />
                            Kill Process
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredProcesses.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Activity className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No processes found matching your filters.</p>
          </div>
        )}
      </div>

      <p className="mt-3 text-sm text-muted-foreground">
        Showing {filteredProcesses.length} of {mockProcesses.length} processes
      </p>
    </DashboardShell>
  )
}

function StatusBadge({ status }: { status: Process["status"] }) {
  const config = {
    running: { label: "Running", className: "bg-success/10 text-success border-success/20" },
    sleeping: { label: "Sleeping", className: "bg-muted text-muted-foreground border-border" },
    stopped: { label: "Stopped", className: "bg-error/10 text-error border-error/20" },
    zombie: { label: "Zombie", className: "bg-warning/10 text-warning border-warning/20" },
  }

  const { label, className } = config[status]

  return (
    <Badge variant="outline" className={cn("text-xs font-medium", className)}>
      {label}
    </Badge>
  )
}
