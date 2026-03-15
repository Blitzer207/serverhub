"use client"

import { useState } from "react"
import {
  Container,
  Play,
  Square,
  RotateCcw,
  Trash2,
  Search,
  Plus,
  Layers,
  HardDrive,
  Network,
  MoreHorizontal,
  Terminal,
  FileText,
  ExternalLink,
  ArrowUpDown,
} from "lucide-react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
import { cn } from "@/lib/utils"

interface DockerContainer {
  id: string
  name: string
  image: string
  status: "running" | "stopped" | "restarting" | "exited"
  ports: string
  cpu: number
  memory: string
  created: string
  uptime: string
}

interface DockerImage {
  id: string
  repository: string
  tag: string
  size: string
  created: string
}

interface DockerVolume {
  name: string
  driver: string
  mountpoint: string
  size: string
  containers: number
}

interface DockerNetwork {
  name: string
  driver: string
  scope: string
  subnet: string
  containers: number
}

const mockContainers: DockerContainer[] = [
  {
    id: "a1b2c3d4e5f6",
    name: "nginx-proxy",
    image: "nginx:1.24-alpine",
    status: "running",
    ports: "80:80, 443:443",
    cpu: 2.3,
    memory: "45 MB",
    created: "3 days ago",
    uptime: "3d 2h 15m",
  },
  {
    id: "b2c3d4e5f6a1",
    name: "api-server",
    image: "node:20-slim",
    status: "running",
    ports: "3000:3000",
    cpu: 8.7,
    memory: "256 MB",
    created: "3 days ago",
    uptime: "3d 2h 15m",
  },
  {
    id: "c3d4e5f6a1b2",
    name: "redis-cache",
    image: "redis:7-alpine",
    status: "running",
    ports: "6379:6379",
    cpu: 1.2,
    memory: "32 MB",
    created: "5 days ago",
    uptime: "5d 8h 42m",
  },
  {
    id: "d4e5f6a1b2c3",
    name: "postgres-db",
    image: "postgres:15",
    status: "running",
    ports: "5432:5432",
    cpu: 5.4,
    memory: "512 MB",
    created: "5 days ago",
    uptime: "5d 8h 42m",
  },
  {
    id: "e5f6a1b2c3d4",
    name: "worker-queue",
    image: "node:20-slim",
    status: "restarting",
    ports: "-",
    cpu: 0,
    memory: "0 MB",
    created: "1 day ago",
    uptime: "-",
  },
  {
    id: "f6a1b2c3d4e5",
    name: "monitoring",
    image: "grafana/grafana:10.2",
    status: "stopped",
    ports: "3001:3000",
    cpu: 0,
    memory: "0 MB",
    created: "7 days ago",
    uptime: "-",
  },
]

const mockImages: DockerImage[] = [
  { id: "sha256:abc123", repository: "nginx", tag: "1.24-alpine", size: "42 MB", created: "2 weeks ago" },
  { id: "sha256:bcd234", repository: "node", tag: "20-slim", size: "245 MB", created: "1 week ago" },
  { id: "sha256:cde345", repository: "redis", tag: "7-alpine", size: "30 MB", created: "3 weeks ago" },
  { id: "sha256:def456", repository: "postgres", tag: "15", size: "412 MB", created: "2 weeks ago" },
  { id: "sha256:efg567", repository: "grafana/grafana", tag: "10.2", size: "380 MB", created: "1 month ago" },
  { id: "sha256:fgh678", repository: "node", tag: "18-alpine", size: "178 MB", created: "2 months ago" },
]

const mockVolumes: DockerVolume[] = [
  { name: "postgres_data", driver: "local", mountpoint: "/var/lib/docker/volumes/postgres_data", size: "2.3 GB", containers: 1 },
  { name: "redis_data", driver: "local", mountpoint: "/var/lib/docker/volumes/redis_data", size: "128 MB", containers: 1 },
  { name: "nginx_certs", driver: "local", mountpoint: "/var/lib/docker/volumes/nginx_certs", size: "4 MB", containers: 1 },
  { name: "app_logs", driver: "local", mountpoint: "/var/lib/docker/volumes/app_logs", size: "890 MB", containers: 2 },
]

const mockNetworks: DockerNetwork[] = [
  { name: "bridge", driver: "bridge", scope: "local", subnet: "172.17.0.0/16", containers: 2 },
  { name: "app-network", driver: "bridge", scope: "local", subnet: "172.18.0.0/16", containers: 4 },
  { name: "host", driver: "host", scope: "local", subnet: "-", containers: 0 },
  { name: "none", driver: "null", scope: "local", subnet: "-", containers: 0 },
]

export default function DockerPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [serverFilter, setServerFilter] = useState("prod-web-01")

  const runningCount = mockContainers.filter((c) => c.status === "running").length
  const stoppedCount = mockContainers.filter((c) => c.status === "stopped" || c.status === "exited").length
  const totalImages = mockImages.length

  const filteredContainers = mockContainers.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.image.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || c.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <DashboardShell breadcrumbs={[{ label: "Dashboard", href: "/" }, { label: "Docker" }]}>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Docker Management</h1>
          <p className="text-sm text-muted-foreground">
            Manage containers, images, volumes and networks
          </p>
        </div>
        <div className="flex items-center gap-2">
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
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Container className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Containers</p>
              <p className="text-2xl font-bold text-foreground">{mockContainers.length}</p>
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
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-4/10">
              <Layers className="h-5 w-5 text-chart-4" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Images</p>
              <p className="text-2xl font-bold text-foreground">{totalImages}</p>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
              <HardDrive className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Volumes</p>
              <p className="text-2xl font-bold text-foreground">{mockVolumes.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="containers" className="space-y-4">
        <TabsList>
          <TabsTrigger value="containers" className="gap-2">
            <Container className="h-4 w-4" />
            Containers
          </TabsTrigger>
          <TabsTrigger value="images" className="gap-2">
            <Layers className="h-4 w-4" />
            Images
          </TabsTrigger>
          <TabsTrigger value="volumes" className="gap-2">
            <HardDrive className="h-4 w-4" />
            Volumes
          </TabsTrigger>
          <TabsTrigger value="networks" className="gap-2">
            <Network className="h-4 w-4" />
            Networks
          </TabsTrigger>
        </TabsList>

        {/* Containers Tab */}
        <TabsContent value="containers" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search containers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="running">Running</SelectItem>
                <SelectItem value="stopped">Stopped</SelectItem>
                <SelectItem value="restarting">Restarting</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="overflow-hidden rounded-lg border border-border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Container</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Image</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Ports</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">CPU</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Memory</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Uptime</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredContainers.map((container, index) => (
                    <tr
                      key={container.id}
                      className={cn(
                        "border-b border-border transition-colors hover:bg-muted/30",
                        index % 2 === 0 ? "bg-transparent" : "bg-muted/10"
                      )}
                    >
                      <td className="px-4 py-3">
                        <ContainerStatusBadge status={container.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <span className="font-medium text-foreground">{container.name}</span>
                          <p className="font-mono text-xs text-muted-foreground">{container.id}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-sm text-muted-foreground">{container.image}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-sm text-muted-foreground">{container.ports}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-12 overflow-hidden rounded-full bg-secondary">
                            <div
                              className={cn(
                                "h-full rounded-full",
                                container.cpu >= 80 ? "bg-error" : container.cpu >= 50 ? "bg-warning" : "bg-success"
                              )}
                              style={{ width: `${Math.min(container.cpu, 100)}%` }}
                            />
                          </div>
                          <span className="text-xs tabular-nums text-muted-foreground">{container.cpu}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-muted-foreground">{container.memory}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-muted-foreground">{container.uptime}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {container.status === "running" ? (
                            <Button variant="ghost" size="icon" className="h-8 w-8" title="Stop">
                              <Square className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button variant="ghost" size="icon" className="h-8 w-8" title="Start">
                              <Play className="h-4 w-4" />
                            </Button>
                          )}
                          <Button variant="ghost" size="icon" className="h-8 w-8" title="Restart">
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Terminal className="h-4 w-4" />
                                Attach Shell
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <FileText className="h-4 w-4" />
                                View Logs
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <ExternalLink className="h-4 w-4" />
                                Inspect
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive">
                                <Trash2 className="h-4 w-4" />
                                Remove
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
          </div>
        </TabsContent>

        {/* Images Tab */}
        <TabsContent value="images" className="space-y-4">
          <div className="overflow-hidden rounded-lg border border-border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Repository</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Tag</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Image ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Size</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Created</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {mockImages.map((image, index) => (
                    <tr
                      key={image.id}
                      className={cn(
                        "border-b border-border transition-colors hover:bg-muted/30",
                        index % 2 === 0 ? "bg-transparent" : "bg-muted/10"
                      )}
                    >
                      <td className="px-4 py-3 font-medium text-foreground">{image.repository}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="font-mono text-xs">{image.tag}</Badge>
                      </td>
                      <td className="px-4 py-3 font-mono text-sm text-muted-foreground">{image.id.substring(0, 19)}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{image.size}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{image.created}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>Run Container</DropdownMenuItem>
                              <DropdownMenuItem>Inspect</DropdownMenuItem>
                              <DropdownMenuItem>Pull Latest</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive">Remove Image</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* Volumes Tab */}
        <TabsContent value="volumes" className="space-y-4">
          <div className="overflow-hidden rounded-lg border border-border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Name</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Driver</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Mount Point</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Size</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Containers</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {mockVolumes.map((volume, index) => (
                    <tr
                      key={volume.name}
                      className={cn(
                        "border-b border-border transition-colors hover:bg-muted/30",
                        index % 2 === 0 ? "bg-transparent" : "bg-muted/10"
                      )}
                    >
                      <td className="px-4 py-3 font-medium text-foreground">{volume.name}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{volume.driver}</td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{volume.mountpoint}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{volume.size}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{volume.containers}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" title="Remove">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* Networks Tab */}
        <TabsContent value="networks" className="space-y-4">
          <div className="overflow-hidden rounded-lg border border-border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Name</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Driver</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Scope</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Subnet</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Containers</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {mockNetworks.map((network, index) => (
                    <tr
                      key={network.name}
                      className={cn(
                        "border-b border-border transition-colors hover:bg-muted/30",
                        index % 2 === 0 ? "bg-transparent" : "bg-muted/10"
                      )}
                    >
                      <td className="px-4 py-3 font-medium text-foreground">{network.name}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{network.driver}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{network.scope}</td>
                      <td className="px-4 py-3 font-mono text-sm text-muted-foreground">{network.subnet}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{network.containers}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>Inspect</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive">Remove</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </DashboardShell>
  )
}

function ContainerStatusBadge({ status }: { status: DockerContainer["status"] }) {
  const config = {
    running: { label: "Running", className: "bg-success/10 text-success border-success/20" },
    stopped: { label: "Stopped", className: "bg-muted text-muted-foreground border-border" },
    restarting: { label: "Restarting", className: "bg-warning/10 text-warning border-warning/20" },
    exited: { label: "Exited", className: "bg-error/10 text-error border-error/20" },
  }
  const { label, className } = config[status]
  return (
    <Badge variant="outline" className={cn("text-xs font-medium", className)}>
      {label}
    </Badge>
  )
}
