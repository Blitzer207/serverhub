"use client"

import { useState } from "react"
import { Server, Activity, AlertTriangle, Clock } from "lucide-react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { StatCard } from "@/components/dashboard/stat-card"
import { ServerTable } from "@/components/dashboard/server-table"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { TerminalPreview } from "@/components/dashboard/terminal-preview"
import { DetailPanel } from "@/components/dashboard/detail-panel"
import { Button } from "@/components/ui/button"

// Sample data
const servers = [
  {
    id: "1",
    name: "prod-web-01",
    ip: "192.168.1.101",
    status: "online" as const,
    cpu: 45,
    memory: 62,
    disk: 38,
    location: "US East",
  },
  {
    id: "2",
    name: "prod-web-02",
    ip: "192.168.1.102",
    status: "online" as const,
    cpu: 72,
    memory: 81,
    disk: 45,
    location: "US East",
  },
  {
    id: "3",
    name: "prod-db-01",
    ip: "192.168.1.110",
    status: "warning" as const,
    cpu: 88,
    memory: 91,
    disk: 72,
    location: "US East",
  },
  {
    id: "4",
    name: "staging-web-01",
    ip: "192.168.2.101",
    status: "online" as const,
    cpu: 12,
    memory: 34,
    disk: 28,
    location: "EU West",
  },
  {
    id: "5",
    name: "dev-services",
    ip: "192.168.3.50",
    status: "offline" as const,
    cpu: 0,
    memory: 0,
    disk: 55,
    location: "EU West",
  },
]

const terminalLines = [
  { type: "input" as const, content: "ssh prod-web-01" },
  { type: "output" as const, content: "Connected to prod-web-01 (192.168.1.101)" },
  { type: "input" as const, content: "docker ps --format '{{.Names}}: {{.Status}}'" },
  { type: "output" as const, content: "nginx-proxy: Up 3 days" },
  { type: "output" as const, content: "api-server: Up 3 days" },
  { type: "output" as const, content: "redis-cache: Up 5 days" },
]

const recentActivity = [
  { action: "Server restart", server: "prod-db-01", time: "5 min ago", type: "warning" as const },
  { action: "Deploy completed", server: "prod-web-01", time: "23 min ago", type: "online" as const },
  { action: "SSL renewed", server: "prod-web-02", time: "1 hour ago", type: "online" as const },
  { action: "Connection lost", server: "dev-services", time: "2 hours ago", type: "offline" as const },
]

export default function DashboardPage() {
  const [selectedServer, setSelectedServer] = useState<typeof servers[0] | null>(null)

  const onlineCount = servers.filter((s) => s.status === "online").length
  const warningCount = servers.filter((s) => s.status === "warning").length

  return (
    <DashboardShell breadcrumbs={[{ label: "Dashboard" }]}>
      {/* Stats Grid */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Servers"
          value={servers.length}
          change={`${onlineCount} online`}
          changeType="positive"
          icon={Server}
        />
        <StatCard
          title="CPU Usage (Avg)"
          value="43%"
          change="+5% from last hour"
          changeType="neutral"
          icon={Activity}
        />
        <StatCard
          title="Active Alerts"
          value={warningCount + (servers.filter((s) => s.status === "offline").length)}
          change={`${warningCount} warnings`}
          changeType="negative"
          icon={AlertTriangle}
        />
        <StatCard
          title="Uptime (Avg)"
          value="99.7%"
          change="Last 30 days"
          changeType="positive"
          icon={Clock}
        />
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_380px]">
        {/* Server Table */}
        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Servers</h2>
            <Button variant="outline" size="sm">
              Add Server
            </Button>
          </div>
          <div className="overflow-x-auto">
            <ServerTable servers={servers} onSelect={setSelectedServer} />
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Recent Activity */}
          <div className="rounded-lg border border-border bg-card p-5">
            <h3 className="mb-4 text-sm font-semibold text-card-foreground">
              Recent Activity
            </h3>
            <div className="space-y-3">
              {recentActivity.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {activity.action}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {activity.server}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StatusBadge status={activity.type} showDot={false} />
                    <span className="text-xs text-muted-foreground">
                      {activity.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Terminal Preview */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-foreground">
              Quick Terminal
            </h3>
            <TerminalPreview lines={terminalLines} />
          </div>
        </div>
      </div>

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
              <span className="text-sm text-muted-foreground">
                {selectedServer.ip}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <MetricCard label="CPU" value={`${selectedServer.cpu}%`} />
              <MetricCard label="Memory" value={`${selectedServer.memory}%`} />
              <MetricCard label="Disk" value={`${selectedServer.disk}%`} />
              <MetricCard label="Location" value={selectedServer.location} />
            </div>

            <div className="flex gap-2">
              <Button className="flex-1">Connect</Button>
              <Button variant="outline" className="flex-1">
                View Logs
              </Button>
            </div>
          </div>
        )}
      </DetailPanel>
    </DashboardShell>
  )
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-muted/30 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-semibold text-foreground">{value}</p>
    </div>
  )
}
