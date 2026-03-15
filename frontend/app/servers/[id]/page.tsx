"use client"

import Link from "next/link"
import {
  Terminal,
  FolderOpen,
  FileCode,
  ArrowLeft,
  Clock,
  Cpu,
  HardDrive,
  Network,
  Activity,
  Server,
  User,
  RefreshCw,
  Settings,
  Power,
} from "lucide-react"
import {
  Area,
  AreaChart,
  Line,
  LineChart,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"

// Generate realistic CPU data for last 60 minutes
const generateCpuData = () => {
  const data = []
  const now = new Date()
  for (let i = 59; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60000)
    // Simulate realistic CPU patterns with some variation
    const baseLoad = 35 + Math.sin(i / 10) * 8
    const spike = i > 20 && i < 30 ? 15 : 0
    const noise = Math.random() * 10 - 5
    data.push({
      time: time.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      value: Math.max(5, Math.min(95, Math.round(baseLoad + spike + noise))),
    })
  }
  return data
}

// Generate memory data
const generateMemoryData = () => {
  const data = []
  const now = new Date()
  for (let i = 59; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60000)
    // Memory tends to be more stable
    const baseUsage = 6.0 + Math.sin(i / 20) * 0.5
    const noise = Math.random() * 0.3 - 0.15
    data.push({
      time: time.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      value: Math.max(4, Math.min(15, parseFloat((baseUsage + noise).toFixed(1)))),
    })
  }
  return data
}

// Generate network I/O data
const generateNetworkData = () => {
  const data = []
  const now = new Date()
  for (let i = 59; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60000)
    // Network has more variation
    const baseIn = 2.0 + Math.sin(i / 8) * 0.8
    const baseOut = 0.6 + Math.sin(i / 12) * 0.3
    const noiseIn = Math.random() * 0.5 - 0.25
    const noiseOut = Math.random() * 0.2 - 0.1
    data.push({
      time: time.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      inbound: Math.max(0.1, parseFloat((baseIn + noiseIn).toFixed(2))),
      outbound: Math.max(0.1, parseFloat((baseOut + noiseOut).toFixed(2))),
    })
  }
  return data
}

const cpuData = generateCpuData()
const memoryData = generateMemoryData()
const networkData = generateNetworkData()

const diskMounts = [
  { mount: "/", label: "root", used: 45.2, total: 100, unit: "GB" },
  { mount: "/data", label: "data", used: 823, total: 1000, unit: "GB" },
  { mount: "/backup", label: "backup", used: 12, total: 500, unit: "GB" },
]

const systemInfo = {
  os: "Ubuntu 22.04.3 LTS",
  kernel: "5.15.0-89-generic",
  cpuModel: "Intel Xeon E5-2680 v4",
  cpuCores: 8,
  totalRam: "16 GB",
  hostname: "prod-web-01",
  ipAddress: "192.168.1.10",
}

const topProcesses = [
  { name: "nginx", pid: 1234, cpu: 12.4, mem: 2.1 },
  { name: "node", pid: 2345, cpu: 8.7, mem: 4.8 },
  { name: "postgres", pid: 3456, cpu: 6.2, mem: 8.3 },
  { name: "redis-server", pid: 4567, cpu: 3.1, mem: 1.2 },
  { name: "dockerd", pid: 5678, cpu: 2.8, mem: 3.4 },
]

const auditLog = [
  { time: "2 min ago", action: "Service restart", user: "admin", details: "nginx restarted via systemctl" },
  { time: "15 min ago", action: "File modified", user: "deploy", details: "/etc/nginx/nginx.conf updated" },
  { time: "1 hour ago", action: "SSH login", user: "admin", details: "Login from 10.0.0.5" },
  { time: "3 hours ago", action: "Package update", user: "root", details: "apt upgrade completed (12 packages)" },
  { time: "6 hours ago", action: "Backup completed", user: "system", details: "Daily backup to /backup successful" },
]

// Chart colors computed from design system
const chartColors = {
  cpu: "#5b8def",      // primary blue
  memory: "#4ade80",   // success green
  networkIn: "#5b8def", // primary blue
  networkOut: "#f59e0b", // warning yellow/orange
}

export default function ServerDetailPage() {
  const currentCpu = cpuData[cpuData.length - 1].value
  const currentMemory = memoryData[memoryData.length - 1].value
  const currentNetworkIn = networkData[networkData.length - 1].inbound
  const currentNetworkOut = networkData[networkData.length - 1].outbound

  return (
    <DashboardShell>
      <div className="flex flex-col gap-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Link href="/servers">
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Server className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-xl font-semibold text-foreground">prod-web-01</h1>
                  <StatusBadge status="online" />
                </div>
                <p className="text-sm text-muted-foreground">192.168.1.10</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>Uptime: <span className="text-foreground font-medium">12d 4h 32m</span></span>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="gap-2">
                <Terminal className="h-4 w-4" />
                Open Terminal
              </Button>
              <Link href="files">
                <Button variant="outline" size="sm" className="gap-2">
                  <FolderOpen className="h-4 w-4" />
                  Browse Files
                </Button>
              </Link>
              <Link href="nginx">
                <Button variant="outline" size="sm" className="gap-2">
                  <FileCode className="h-4 w-4" />
                  Edit Nginx
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Main Content - 2 Column Grid */}
        <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
          {/* Left Column - Charts */}
          <div className="flex flex-col gap-6">
            {/* CPU Usage Chart */}
            <Card className="border-border bg-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-sm font-medium">CPU Usage</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-foreground">{currentCpu}%</span>
                  <Button variant="ghost" size="icon" className="h-6 w-6">
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    cpu: { label: "CPU %", color: chartColors.cpu },
                  }}
                  className="h-[180px] w-full"
                >
                  <AreaChart data={cpuData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="cpuGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={chartColors.cpu} stopOpacity={0.3} />
                        <stop offset="100%" stopColor={chartColors.cpu} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
                    <XAxis 
                      dataKey="time" 
                      tick={{ fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      interval={14}
                      className="text-muted-foreground"
                    />
                    <YAxis 
                      domain={[0, 100]}
                      tick={{ fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `${v}%`}
                      className="text-muted-foreground"
                    />
                    <ChartTooltip 
                      content={<ChartTooltipContent formatter={(value) => `${value}%`} />} 
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke={chartColors.cpu}
                      strokeWidth={2}
                      fill="url(#cpuGradient)"
                    />
                  </AreaChart>
                </ChartContainer>
                <p className="mt-2 text-xs text-muted-foreground">Last 60 minutes</p>
              </CardContent>
            </Card>

            {/* Memory Usage Chart */}
            <Card className="border-border bg-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-sm font-medium">Memory Usage</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-foreground">{currentMemory} GB</span>
                  <span className="text-sm text-muted-foreground">/ 16 GB (38%)</span>
                </div>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    memory: { label: "Memory (GB)", color: chartColors.memory },
                  }}
                  className="h-[180px] w-full"
                >
                  <AreaChart data={memoryData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="memoryGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={chartColors.memory} stopOpacity={0.3} />
                        <stop offset="100%" stopColor={chartColors.memory} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
                    <XAxis 
                      dataKey="time" 
                      tick={{ fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      interval={14}
                      className="text-muted-foreground"
                    />
                    <YAxis 
                      domain={[0, 16]}
                      tick={{ fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `${v}GB`}
                      className="text-muted-foreground"
                    />
                    <ChartTooltip 
                      content={<ChartTooltipContent formatter={(value) => `${value} GB`} />} 
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke={chartColors.memory}
                      strokeWidth={2}
                      fill="url(#memoryGradient)"
                    />
                  </AreaChart>
                </ChartContainer>
                <p className="mt-2 text-xs text-muted-foreground">Last 60 minutes</p>
              </CardContent>
            </Card>

            {/* Network I/O Chart */}
            <Card className="border-border bg-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="flex items-center gap-2">
                  <Network className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-sm font-medium">Network I/O</CardTitle>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: chartColors.networkIn }} />
                    <span className="text-sm text-muted-foreground">In:</span>
                    <span className="font-medium text-foreground">{currentNetworkIn} MB/s</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: chartColors.networkOut }} />
                    <span className="text-sm text-muted-foreground">Out:</span>
                    <span className="font-medium text-foreground">{currentNetworkOut} MB/s</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    inbound: { label: "Inbound", color: chartColors.networkIn },
                    outbound: { label: "Outbound", color: chartColors.networkOut },
                  }}
                  className="h-[180px] w-full"
                >
                  <LineChart data={networkData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
                    <XAxis 
                      dataKey="time" 
                      tick={{ fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      interval={14}
                      className="text-muted-foreground"
                    />
                    <YAxis 
                      tick={{ fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `${v}`}
                      className="text-muted-foreground"
                    />
                    <ChartTooltip 
                      content={<ChartTooltipContent formatter={(value) => `${value} MB/s`} />} 
                    />
                    <Line
                      type="monotone"
                      dataKey="inbound"
                      stroke={chartColors.networkIn}
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="outbound"
                      stroke={chartColors.networkOut}
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ChartContainer>
                <p className="mt-2 text-xs text-muted-foreground">Last 60 minutes</p>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Info Cards */}
          <div className="flex flex-col gap-6">
            {/* Disk Usage */}
            <Card className="border-border bg-card">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <HardDrive className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-sm font-medium">Disk Usage</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {diskMounts.map((disk) => {
                  const percentage = (disk.used / disk.total) * 100
                  const isHigh = percentage > 80
                  return (
                    <div key={disk.mount} className="flex flex-col gap-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-mono text-foreground">{disk.mount}</span>
                        <span className="text-muted-foreground">
                          {disk.used}{disk.unit} / {disk.total === 1000 ? "1TB" : `${disk.total}${disk.unit}`}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isHigh ? "bg-warning" : "bg-primary"
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>

            {/* System Info */}
            <Card className="border-border bg-card">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Settings className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-sm font-medium">System Information</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <dl className="flex flex-col gap-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">OS</dt>
                    <dd className="font-medium text-foreground">{systemInfo.os}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Kernel</dt>
                    <dd className="font-mono text-foreground">{systemInfo.kernel}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">CPU Model</dt>
                    <dd className="text-foreground text-right">{systemInfo.cpuModel}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">CPU Cores</dt>
                    <dd className="font-medium text-foreground">{systemInfo.cpuCores}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Total RAM</dt>
                    <dd className="font-medium text-foreground">{systemInfo.totalRam}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            {/* Top Processes */}
            <Card className="border-border bg-card">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-sm font-medium">Top Processes</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-hidden rounded-md border border-border">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border bg-secondary/50">
                        <th className="px-3 py-2 text-left font-medium text-muted-foreground">Process</th>
                        <th className="px-3 py-2 text-right font-medium text-muted-foreground">PID</th>
                        <th className="px-3 py-2 text-right font-medium text-muted-foreground">CPU%</th>
                        <th className="px-3 py-2 text-right font-medium text-muted-foreground">MEM%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topProcesses.map((proc) => (
                        <tr key={proc.pid} className="border-b border-border last:border-0">
                          <td className="px-3 py-2 font-mono text-foreground">{proc.name}</td>
                          <td className="px-3 py-2 text-right text-muted-foreground">{proc.pid}</td>
                          <td className="px-3 py-2 text-right font-medium text-foreground">{proc.cpu}%</td>
                          <td className="px-3 py-2 text-right text-muted-foreground">{proc.mem}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Audit Log */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <CardTitle className="text-sm font-medium">Recent Audit Log</CardTitle>
              </div>
              <Button variant="ghost" size="sm" className="text-xs text-muted-foreground">
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-md border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Time</th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Action</th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">User</th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLog.map((entry, i) => (
                    <tr key={i} className="border-b border-border last:border-0">
                      <td className="px-4 py-2.5 text-muted-foreground">{entry.time}</td>
                      <td className="px-4 py-2.5 font-medium text-foreground">{entry.action}</td>
                      <td className="px-4 py-2.5">
                        <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                          {entry.user}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">{entry.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  )
}
