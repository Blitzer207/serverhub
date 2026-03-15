"use client"

import { useState, useMemo } from "react"
import {
  ClipboardList,
  Search,
  Download,
  Filter,
  Calendar,
  User,
  Server,
  Shield,
  Terminal,
  FileText,
  Settings,
  LogIn,
  LogOut,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

interface AuditEntry {
  id: string
  timestamp: string
  user: string
  action: string
  category: "auth" | "server" | "config" | "deploy" | "security" | "system"
  target: string
  server: string
  ip: string
  result: "success" | "failure" | "warning"
  details: string
}

const mockAuditLogs: AuditEntry[] = [
  {
    id: "1",
    timestamp: "2025-01-14 10:23:45",
    user: "admin",
    action: "SSH Login",
    category: "auth",
    target: "prod-web-01",
    server: "prod-web-01",
    ip: "10.0.0.5",
    result: "success",
    details: "SSH key authentication from 10.0.0.5",
  },
  {
    id: "2",
    timestamp: "2025-01-14 10:15:22",
    user: "deploy",
    action: "Service Restart",
    category: "server",
    target: "nginx",
    server: "prod-web-01",
    ip: "10.0.0.10",
    result: "success",
    details: "systemctl restart nginx - completed successfully",
  },
  {
    id: "3",
    timestamp: "2025-01-14 09:58:11",
    user: "admin",
    action: "Config Modified",
    category: "config",
    target: "/etc/nginx/sites-available/app.example.com",
    server: "prod-web-01",
    ip: "10.0.0.5",
    result: "success",
    details: "Updated proxy_pass upstream to 127.0.0.1:4000",
  },
  {
    id: "4",
    timestamp: "2025-01-14 09:45:33",
    user: "ci-bot",
    action: "Deploy",
    category: "deploy",
    target: "api-server:v2.3.1",
    server: "prod-web-01",
    ip: "10.0.0.20",
    result: "success",
    details: "Docker image deployed: api-server:v2.3.1 -> api-server:v2.3.0",
  },
  {
    id: "5",
    timestamp: "2025-01-14 09:30:00",
    user: "unknown",
    action: "SSH Login Attempt",
    category: "security",
    target: "prod-db-01",
    server: "prod-db-01",
    ip: "203.0.113.42",
    result: "failure",
    details: "Failed password authentication for root from 203.0.113.42 port 22",
  },
  {
    id: "6",
    timestamp: "2025-01-14 09:12:18",
    user: "admin",
    action: "User Created",
    category: "system",
    target: "deploy-user",
    server: "prod-web-01",
    ip: "10.0.0.5",
    result: "success",
    details: "Created system user 'deploy-user' with sudo privileges",
  },
  {
    id: "7",
    timestamp: "2025-01-14 08:55:44",
    user: "root",
    action: "Package Update",
    category: "system",
    target: "apt upgrade",
    server: "prod-web-01",
    ip: "localhost",
    result: "success",
    details: "12 packages upgraded: openssl, libssl3, nginx, ...",
  },
  {
    id: "8",
    timestamp: "2025-01-14 08:30:12",
    user: "admin",
    action: "Firewall Rule Added",
    category: "security",
    target: "ufw allow 8080/tcp",
    server: "staging-web-01",
    ip: "10.0.0.5",
    result: "warning",
    details: "Port 8080 opened on staging server - review recommended",
  },
  {
    id: "9",
    timestamp: "2025-01-14 08:15:00",
    user: "backup-agent",
    action: "Backup Completed",
    category: "system",
    target: "/backup/daily-20250114.tar.gz",
    server: "prod-db-01",
    ip: "localhost",
    result: "success",
    details: "Daily backup completed: 2.3GB compressed, verified checksum",
  },
  {
    id: "10",
    timestamp: "2025-01-14 07:45:33",
    user: "deploy",
    action: "SSL Certificate Renewed",
    category: "config",
    target: "app.example.com",
    server: "prod-web-01",
    ip: "10.0.0.10",
    result: "success",
    details: "Let's Encrypt certificate renewed, expires 2025-04-14",
  },
  {
    id: "11",
    timestamp: "2025-01-14 07:00:00",
    user: "cron",
    action: "Cron Job Executed",
    category: "system",
    target: "/etc/cron.daily/logrotate",
    server: "prod-web-01",
    ip: "localhost",
    result: "success",
    details: "Log rotation completed for nginx, application logs",
  },
  {
    id: "12",
    timestamp: "2025-01-13 23:45:12",
    user: "admin",
    action: "SSH Logout",
    category: "auth",
    target: "prod-web-01",
    server: "prod-web-01",
    ip: "10.0.0.5",
    result: "success",
    details: "Session closed for user admin",
  },
]

const categories = [
  { value: "all", label: "All Categories" },
  { value: "auth", label: "Authentication" },
  { value: "server", label: "Server" },
  { value: "config", label: "Configuration" },
  { value: "deploy", label: "Deployment" },
  { value: "security", label: "Security" },
  { value: "system", label: "System" },
]

const results = [
  { value: "all", label: "All Results" },
  { value: "success", label: "Success" },
  { value: "failure", label: "Failure" },
  { value: "warning", label: "Warning" },
]

const allServers = [
  { value: "all", label: "All Servers" },
  { value: "prod-web-01", label: "prod-web-01" },
  { value: "prod-db-01", label: "prod-db-01" },
  { value: "staging-web-01", label: "staging-web-01" },
]

export default function AuditLogPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [resultFilter, setResultFilter] = useState("all")
  const [serverFilter, setServerFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const perPage = 10

  const filteredLogs = useMemo(() => {
    return mockAuditLogs.filter((entry) => {
      const matchesSearch =
        entry.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.target.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.details.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesCategory = categoryFilter === "all" || entry.category === categoryFilter
      const matchesResult = resultFilter === "all" || entry.result === resultFilter
      const matchesServer = serverFilter === "all" || entry.server === serverFilter
      return matchesSearch && matchesCategory && matchesResult && matchesServer
    })
  }, [searchQuery, categoryFilter, resultFilter, serverFilter])

  const totalPages = Math.ceil(filteredLogs.length / perPage)
  const paginatedLogs = filteredLogs.slice((currentPage - 1) * perPage, currentPage * perPage)

  const successCount = mockAuditLogs.filter((e) => e.result === "success").length
  const failureCount = mockAuditLogs.filter((e) => e.result === "failure").length
  const warningCount = mockAuditLogs.filter((e) => e.result === "warning").length
  const securityCount = mockAuditLogs.filter((e) => e.category === "security").length

  return (
    <DashboardShell breadcrumbs={[{ label: "Dashboard", href: "/" }, { label: "Audit Log" }]}>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Audit Log</h1>
          <p className="text-sm text-muted-foreground">
            Track all operations and changes across your infrastructure
          </p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Export
        </Button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <ClipboardList className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Events</p>
              <p className="text-2xl font-bold text-foreground">{mockAuditLogs.length}</p>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
              <Shield className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Successful</p>
              <p className="text-2xl font-bold text-foreground">{successCount}</p>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-error/10">
              <AlertTriangle className="h-5 w-5 text-error" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Failed</p>
              <p className="text-2xl font-bold text-foreground">{failureCount}</p>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
              <Shield className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Security Events</p>
              <p className="text-2xl font-bold text-foreground">{securityCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search audit logs..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1) }}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={categoryFilter} onValueChange={(v) => { setCategoryFilter(v); setCurrentPage(1) }}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={resultFilter} onValueChange={(v) => { setResultFilter(v); setCurrentPage(1) }}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {results.map((r) => (
                <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={serverFilter} onValueChange={(v) => { setServerFilter(v); setCurrentPage(1) }}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {allServers.map((s) => (
                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="overflow-hidden rounded-lg border border-border">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Time</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">User</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Action</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Category</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Target</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Server</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Source IP</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Result</th>
              </tr>
            </thead>
            <tbody>
              {paginatedLogs.map((entry, index) => (
                <tr
                  key={entry.id}
                  className={cn(
                    "border-b border-border transition-colors hover:bg-muted/30",
                    index % 2 === 0 ? "bg-transparent" : "bg-muted/10"
                  )}
                >
                  <td className="px-4 py-3">
                    <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">
                      {entry.timestamp}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                      {entry.user}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <span className="text-sm font-medium text-foreground">{entry.action}</span>
                      <p className="text-xs text-muted-foreground line-clamp-1">{entry.details}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <CategoryBadge category={entry.category} />
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-muted-foreground line-clamp-1">
                      {entry.target}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-muted-foreground">{entry.server}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-muted-foreground">{entry.ip}</span>
                  </td>
                  <td className="px-4 py-3">
                    <ResultBadge result={entry.result} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {paginatedLogs.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <ClipboardList className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No audit log entries found.</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="mt-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {paginatedLogs.length} of {filteredLogs.length} entries
        </p>
        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </DashboardShell>
  )
}

function CategoryBadge({ category }: { category: AuditEntry["category"] }) {
  const config = {
    auth: { label: "Auth", icon: LogIn, className: "bg-chart-1/10 text-chart-1 border-chart-1/20" },
    server: { label: "Server", icon: Server, className: "bg-primary/10 text-primary border-primary/20" },
    config: { label: "Config", icon: Settings, className: "bg-chart-5/10 text-chart-5 border-chart-5/20" },
    deploy: { label: "Deploy", icon: Terminal, className: "bg-success/10 text-success border-success/20" },
    security: { label: "Security", icon: Shield, className: "bg-warning/10 text-warning border-warning/20" },
    system: { label: "System", icon: FileText, className: "bg-muted text-muted-foreground border-border" },
  }
  const { label, icon: Icon, className } = config[category]
  return (
    <Badge variant="outline" className={cn("gap-1 text-xs font-medium", className)}>
      <Icon className="h-3 w-3" />
      {label}
    </Badge>
  )
}

function ResultBadge({ result }: { result: AuditEntry["result"] }) {
  const config = {
    success: { label: "Success", className: "bg-success/10 text-success border-success/20" },
    failure: { label: "Failed", className: "bg-error/10 text-error border-error/20" },
    warning: { label: "Warning", className: "bg-warning/10 text-warning border-warning/20" },
  }
  const { label, className } = config[result]
  return (
    <Badge variant="outline" className={cn("text-xs font-medium", className)}>
      {label}
    </Badge>
  )
}
