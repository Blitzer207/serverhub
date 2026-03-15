"use client"

import { useState, useMemo } from "react"
import { 
  Server, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Plus, 
  Search,
  Terminal,
  LayoutDashboard,
  FolderOpen,
  MoreHorizontal
} from "lucide-react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { StatCard } from "@/components/dashboard/stat-card"
import { StatusDot } from "@/components/dashboard/status-badge"
import { DetailPanel } from "@/components/dashboard/detail-panel"
import { StatusBadge } from "@/components/dashboard/status-badge"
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

// Server data type
interface ServerData {
  id: string
  name: string
  ip: string
  status: "online" | "offline" | "warning"
  tag: string
  cpu: number
  memory: number
  disk: number
  os: string
  lastSeen: string
}

// Sample data with specified servers
const servers: ServerData[] = [
  {
    id: "1",
    name: "prod-web-01",
    ip: "192.168.1.10",
    status: "online",
    tag: "Production",
    cpu: 42,
    memory: 58,
    disk: 35,
    os: "Ubuntu 22.04",
    lastSeen: "Just now",
  },
  {
    id: "2",
    name: "prod-db-01",
    ip: "192.168.1.11",
    status: "online",
    tag: "Production",
    cpu: 67,
    memory: 82,
    disk: 61,
    os: "Ubuntu 22.04",
    lastSeen: "Just now",
  },
  {
    id: "3",
    name: "prod-redis-01",
    ip: "192.168.1.12",
    status: "warning",
    tag: "Production",
    cpu: 89,
    memory: 45,
    disk: 28,
    os: "CentOS 7",
    lastSeen: "Just now",
  },
  {
    id: "4",
    name: "staging-web-01",
    ip: "192.168.1.20",
    status: "online",
    tag: "Staging",
    cpu: 23,
    memory: 41,
    disk: 22,
    os: "Ubuntu 22.04",
    lastSeen: "2 min ago",
  },
  {
    id: "5",
    name: "dev-server-01",
    ip: "192.168.1.30",
    status: "offline",
    tag: "Development",
    cpu: 0,
    memory: 0,
    disk: 48,
    os: "Debian 11",
    lastSeen: "3 hours ago",
  },
  {
    id: "6",
    name: "backup-01",
    ip: "192.168.1.40",
    status: "online",
    tag: "Infrastructure",
    cpu: 12,
    memory: 34,
    disk: 78,
    os: "Ubuntu 20.04",
    lastSeen: "Just now",
  },
]

const allTags = ["All Tags", "Production", "Staging", "Development", "Infrastructure"]
const allStatuses = ["All Status", "Online", "Offline", "Warning"]

export default function ServersPage() {
  const [selectedServer, setSelectedServer] = useState<ServerData | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("All Status")
  const [tagFilter, setTagFilter] = useState("All Tags")

  // Filtered servers
  const filteredServers = useMemo(() => {
    return servers.filter((server) => {
      const matchesSearch =
        server.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        server.ip.includes(searchQuery)
      const matchesStatus =
        statusFilter === "All Status" ||
        server.status.toLowerCase() === statusFilter.toLowerCase()
      const matchesTag = tagFilter === "All Tags" || server.tag === tagFilter
      return matchesSearch && matchesStatus && matchesTag
    })
  }, [searchQuery, statusFilter, tagFilter])

  // Stats
  const totalServers = servers.length
  const onlineCount = servers.filter((s) => s.status === "online").length
  const offlineCount = servers.filter((s) => s.status === "offline").length
  const warningCount = servers.filter((s) => s.status === "warning").length

  return (
    <DashboardShell breadcrumbs={[{ label: "Dashboard", href: "/" }, { label: "Servers" }]}>
      {/* Header with Add Server button */}
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-foreground">Servers</h1>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Server
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Servers"
          value={totalServers}
          icon={Server}
        />
        <StatCard
          title="Online"
          value={onlineCount}
          change={`${Math.round((onlineCount / totalServers) * 100)}% of total`}
          changeType="positive"
          icon={CheckCircle}
        />
        <StatCard
          title="Offline"
          value={offlineCount}
          change={offlineCount > 0 ? "Requires attention" : "All systems up"}
          changeType={offlineCount > 0 ? "negative" : "positive"}
          icon={XCircle}
        />
        <StatCard
          title="Warning"
          value={warningCount}
          change={warningCount > 0 ? "High resource usage" : "No warnings"}
          changeType={warningCount > 0 ? "negative" : "positive"}
          icon={AlertTriangle}
        />
      </div>

      {/* Filter Bar */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search servers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {allStatuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={tagFilter} onValueChange={setTagFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {allTags.map((tag) => (
                <SelectItem key={tag} value={tag}>
                  {tag}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Server Table */}
      <div className="overflow-hidden rounded-lg border border-border">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Server Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  IP Address
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Location/Tag
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  CPU
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Memory
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Disk
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  OS Version
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Last Seen
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredServers.map((server, index) => (
                <tr
                  key={server.id}
                  className={`border-b border-border transition-colors hover:bg-muted/30 cursor-pointer ${
                    index % 2 === 0 ? "bg-transparent" : "bg-muted/10"
                  }`}
                  onClick={() => setSelectedServer(server)}
                >
                  <td className="px-4 py-3">
                    <StatusDot status={server.status} />
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-medium text-foreground">{server.name}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-sm text-muted-foreground">{server.ip}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                      {server.tag}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <UsageBar value={server.cpu} />
                  </td>
                  <td className="px-4 py-3">
                    <UsageBar value={server.memory} />
                  </td>
                  <td className="px-4 py-3">
                    <UsageBar value={server.disk} />
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {server.os}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {server.lastSeen}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" className="h-8 w-8" title="Connect Terminal">
                        <Terminal className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" title="View Dashboard">
                        <LayoutDashboard className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" title="Files">
                        <FolderOpen className="h-4 w-4" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">More actions</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>View Details</DropdownMenuItem>
                          <DropdownMenuItem>SSH Keys</DropdownMenuItem>
                          <DropdownMenuItem>View Logs</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>Restart Server</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">
                            Remove Server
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
        {filteredServers.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Server className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No servers found matching your filters.</p>
          </div>
        )}
      </div>

      {/* Results count */}
      <p className="mt-3 text-sm text-muted-foreground">
        Showing {filteredServers.length} of {servers.length} servers
      </p>

      {/* Detail Panel */}
      <DetailPanel
        open={!!selectedServer}
        onClose={() => setSelectedServer(null)}
        title={selectedServer?.name ?? "Server Details"}
      >
        {selectedServer && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <StatusBadge status={selectedServer.status} />
              <span className="font-mono text-sm text-muted-foreground">
                {selectedServer.ip}
              </span>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                System Information
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <MetricCard label="Operating System" value={selectedServer.os} />
                <MetricCard label="Environment" value={selectedServer.tag} />
                <MetricCard label="Last Seen" value={selectedServer.lastSeen} />
                <MetricCard label="Status" value={selectedServer.status} />
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Resource Usage
              </h4>
              <div className="space-y-3">
                <ResourceRow label="CPU" value={selectedServer.cpu} />
                <ResourceRow label="Memory" value={selectedServer.memory} />
                <ResourceRow label="Disk" value={selectedServer.disk} />
              </div>
            </div>

            <div className="flex gap-2">
              <Button className="flex-1">
                <Terminal className="mr-2 h-4 w-4" />
                Connect
              </Button>
              <Button variant="outline" className="flex-1">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Dashboard
              </Button>
            </div>
          </div>
        )}
      </DetailPanel>
    </DashboardShell>
  )
}

function UsageBar({ value }: { value: number }) {
  const getColor = (val: number) => {
    if (val >= 90) return "bg-error"
    if (val >= 70) return "bg-warning"
    return "bg-success"
  }

  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-secondary">
        <div
          className={`h-full rounded-full ${getColor(value)}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-xs tabular-nums text-muted-foreground">{value}%</span>
    </div>
  )
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-muted/30 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-medium capitalize text-foreground">{value}</p>
    </div>
  )
}

function ResourceRow({ label, value }: { label: string; value: number }) {
  const getColor = (val: number) => {
    if (val >= 90) return "bg-error"
    if (val >= 70) return "bg-warning"
    return "bg-success"
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium text-foreground">{value}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={`h-full rounded-full transition-all ${getColor(value)}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}
