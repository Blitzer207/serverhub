"use client"

import { useState } from "react"
import {
  Code,
  Play,
  Plus,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  MoreHorizontal,
  Pencil,
  Copy,
  Trash2,
  Terminal,
  FileText,
  Tag,
  Server,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

interface Script {
  id: string
  name: string
  description: string
  language: "bash" | "python" | "ansible"
  tags: string[]
  lastRun: string | null
  lastResult: "success" | "failure" | null
  author: string
  created: string
  content: string
}

interface ExecutionLog {
  id: string
  scriptName: string
  server: string
  startTime: string
  duration: string
  result: "success" | "failure" | "running"
  output: string
}

const mockScripts: Script[] = [
  {
    id: "1",
    name: "deploy-app.sh",
    description: "Pull latest code, build and restart application service",
    language: "bash",
    tags: ["deploy", "production"],
    lastRun: "2 hours ago",
    lastResult: "success",
    author: "admin",
    created: "2025-01-10",
    content: `#!/bin/bash
set -e

echo "=== Deploying Application ==="
cd /var/www/app

echo "Pulling latest changes..."
git pull origin main

echo "Installing dependencies..."
npm ci --production

echo "Building application..."
npm run build

echo "Restarting service..."
sudo systemctl restart app.service

echo "=== Deploy Complete ==="`,
  },
  {
    id: "2",
    name: "backup-database.sh",
    description: "Create compressed PostgreSQL backup and upload to S3",
    language: "bash",
    tags: ["backup", "database"],
    lastRun: "6 hours ago",
    lastResult: "success",
    author: "admin",
    created: "2025-01-08",
    content: `#!/bin/bash
set -e

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backup/postgres"
FILENAME="db_backup_\${TIMESTAMP}.sql.gz"

echo "Starting PostgreSQL backup..."
sudo -u postgres pg_dumpall | gzip > "\${BACKUP_DIR}/\${FILENAME}"

echo "Uploading to S3..."
aws s3 cp "\${BACKUP_DIR}/\${FILENAME}" s3://backups/postgres/

echo "Cleaning old backups (>7 days)..."
find \${BACKUP_DIR} -name "*.sql.gz" -mtime +7 -delete

echo "Backup complete: \${FILENAME}"`,
  },
  {
    id: "3",
    name: "health-check.sh",
    description: "Check system health: disk, memory, CPU, and critical services",
    language: "bash",
    tags: ["monitoring", "health"],
    lastRun: "30 min ago",
    lastResult: "success",
    author: "admin",
    created: "2025-01-05",
    content: `#!/bin/bash

echo "=== System Health Check ==="
echo ""
echo "--- Disk Usage ---"
df -h | grep -E '^/dev'
echo ""
echo "--- Memory Usage ---"
free -h
echo ""
echo "--- CPU Load ---"
uptime
echo ""
echo "--- Critical Services ---"
for svc in nginx postgres redis docker; do
  status=$(systemctl is-active $svc 2>/dev/null || echo "not found")
  echo "$svc: $status"
done
echo ""
echo "=== Health Check Complete ==="`,
  },
  {
    id: "4",
    name: "ssl-renew.sh",
    description: "Renew Let's Encrypt SSL certificates and reload Nginx",
    language: "bash",
    tags: ["ssl", "nginx"],
    lastRun: "3 days ago",
    lastResult: "success",
    author: "deploy",
    created: "2025-01-03",
    content: `#!/bin/bash
set -e

echo "Renewing SSL certificates..."
sudo certbot renew --quiet

echo "Testing Nginx configuration..."
sudo nginx -t

echo "Reloading Nginx..."
sudo systemctl reload nginx

echo "SSL renewal complete."`,
  },
  {
    id: "5",
    name: "cleanup-docker.sh",
    description: "Remove unused Docker images, containers, and volumes",
    language: "bash",
    tags: ["docker", "cleanup"],
    lastRun: "1 day ago",
    lastResult: "failure",
    author: "admin",
    created: "2025-01-12",
    content: `#!/bin/bash
set -e

echo "=== Docker Cleanup ==="

echo "Removing stopped containers..."
docker container prune -f

echo "Removing unused images..."
docker image prune -a -f --filter "until=168h"

echo "Removing unused volumes..."
docker volume prune -f

echo "Removing unused networks..."
docker network prune -f

echo "Disk usage after cleanup:"
docker system df

echo "=== Cleanup Complete ==="`,
  },
  {
    id: "6",
    name: "setup-monitoring.py",
    description: "Install and configure Prometheus node exporter",
    language: "python",
    tags: ["monitoring", "setup"],
    lastRun: null,
    lastResult: null,
    author: "admin",
    created: "2025-01-13",
    content: `#!/usr/bin/env python3
import subprocess
import sys

def run(cmd):
    result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    if result.returncode != 0:
        print(f"Error: {result.stderr}")
        sys.exit(1)
    return result.stdout

print("Installing node_exporter...")
run("wget https://github.com/prometheus/node_exporter/releases/download/v1.7.0/node_exporter-1.7.0.linux-amd64.tar.gz")
run("tar xzf node_exporter-1.7.0.linux-amd64.tar.gz")
run("sudo cp node_exporter-1.7.0.linux-amd64/node_exporter /usr/local/bin/")

print("Creating systemd service...")
# ... service setup

print("Setup complete!")`,
  },
]

const mockExecutionLogs: ExecutionLog[] = [
  {
    id: "1",
    scriptName: "health-check.sh",
    server: "prod-web-01",
    startTime: "2025-01-14 10:00:00",
    duration: "3s",
    result: "success",
    output: "All services healthy",
  },
  {
    id: "2",
    scriptName: "deploy-app.sh",
    server: "prod-web-01",
    startTime: "2025-01-14 08:15:22",
    duration: "45s",
    result: "success",
    output: "Deploy completed successfully",
  },
  {
    id: "3",
    scriptName: "backup-database.sh",
    server: "prod-db-01",
    startTime: "2025-01-14 04:00:00",
    duration: "2m 15s",
    result: "success",
    output: "Backup: db_backup_20250114_040000.sql.gz (2.3GB)",
  },
  {
    id: "4",
    scriptName: "cleanup-docker.sh",
    server: "prod-web-01",
    startTime: "2025-01-13 22:00:00",
    duration: "12s",
    result: "failure",
    output: "Error: permission denied for volume 'postgres_data'",
  },
  {
    id: "5",
    scriptName: "ssl-renew.sh",
    server: "prod-web-01",
    startTime: "2025-01-11 03:00:00",
    duration: "8s",
    result: "success",
    output: "Certificate renewed for app.example.com",
  },
]

const languageColors = {
  bash: "bg-success/10 text-success border-success/20",
  python: "bg-chart-1/10 text-chart-1 border-chart-1/20",
  ansible: "bg-warning/10 text-warning border-warning/20",
}

export default function ScriptsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [languageFilter, setLanguageFilter] = useState("all")
  const [selectedScript, setSelectedScript] = useState<Script | null>(null)
  const [showRunDialog, setShowRunDialog] = useState(false)
  const [runTarget, setRunTarget] = useState<Script | null>(null)

  const filteredScripts = mockScripts.filter((script) => {
    const matchesSearch =
      script.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      script.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      script.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesLanguage = languageFilter === "all" || script.language === languageFilter
    return matchesSearch && matchesLanguage
  })

  return (
    <DashboardShell breadcrumbs={[{ label: "Dashboard", href: "/" }, { label: "Scripts" }]}>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Script Library</h1>
          <p className="text-sm text-muted-foreground">
            Manage and execute automation scripts across servers
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          New Script
        </Button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Code className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Scripts</p>
              <p className="text-2xl font-bold text-foreground">{mockScripts.length}</p>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
              <CheckCircle2 className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Last Run Success</p>
              <p className="text-2xl font-bold text-foreground">
                {mockScripts.filter((s) => s.lastResult === "success").length}
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-error/10">
              <XCircle className="h-5 w-5 text-error" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Last Run Failed</p>
              <p className="text-2xl font-bold text-foreground">
                {mockScripts.filter((s) => s.lastResult === "failure").length}
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-5/10">
              <Clock className="h-5 w-5 text-chart-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Executions Today</p>
              <p className="text-2xl font-bold text-foreground">
                {mockExecutionLogs.filter((l) => l.startTime.startsWith("2025-01-14")).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="library" className="space-y-4">
        <TabsList>
          <TabsTrigger value="library" className="gap-2">
            <Code className="h-4 w-4" />
            Script Library
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2">
            <Clock className="h-4 w-4" />
            Execution History
          </TabsTrigger>
        </TabsList>

        {/* Script Library Tab */}
        <TabsContent value="library" className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search scripts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={languageFilter} onValueChange={setLanguageFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Languages</SelectItem>
                <SelectItem value="bash">Bash</SelectItem>
                <SelectItem value="python">Python</SelectItem>
                <SelectItem value="ansible">Ansible</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Script Cards Grid */}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredScripts.map((script) => (
              <div
                key={script.id}
                className="group rounded-lg border border-border bg-card p-5 transition-colors hover:border-muted-foreground/30"
              >
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary">
                      <Code className="h-4 w-4 text-foreground" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">{script.name}</h3>
                      <Badge variant="outline" className={cn("text-[10px]", languageColors[script.language])}>
                        {script.language}
                      </Badge>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setSelectedScript(script)}>
                        <FileText className="h-4 w-4" />
                        View Code
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Pencil className="h-4 w-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Copy className="h-4 w-4" />
                        Duplicate
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <p className="mb-3 text-sm text-muted-foreground line-clamp-2">
                  {script.description}
                </p>

                <div className="mb-4 flex flex-wrap gap-1">
                  {script.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-border pt-3">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {script.lastRun ? (
                      <span className="flex items-center gap-1">
                        {script.lastResult === "success" ? (
                          <CheckCircle2 className="h-3 w-3 text-success" />
                        ) : (
                          <XCircle className="h-3 w-3 text-error" />
                        )}
                        {script.lastRun}
                      </span>
                    ) : (
                      <span>Never run</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => setSelectedScript(script)}
                    >
                      View
                    </Button>
                    <Button
                      size="sm"
                      className="h-7 gap-1 text-xs"
                      onClick={() => { setRunTarget(script); setShowRunDialog(true) }}
                    >
                      <Play className="h-3 w-3" />
                      Run
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredScripts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Code className="mb-3 h-10 w-10 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No scripts found.</p>
            </div>
          )}
        </TabsContent>

        {/* Execution History Tab */}
        <TabsContent value="history" className="space-y-4">
          <div className="overflow-hidden rounded-lg border border-border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Result</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Script</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Server</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Start Time</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Duration</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Output</th>
                  </tr>
                </thead>
                <tbody>
                  {mockExecutionLogs.map((log, index) => (
                    <tr
                      key={log.id}
                      className={cn(
                        "border-b border-border transition-colors hover:bg-muted/30",
                        index % 2 === 0 ? "bg-transparent" : "bg-muted/10"
                      )}
                    >
                      <td className="px-4 py-3">
                        {log.result === "success" ? (
                          <Badge variant="outline" className="bg-success/10 text-success border-success/20 text-xs">
                            Success
                          </Badge>
                        ) : log.result === "failure" ? (
                          <Badge variant="outline" className="bg-error/10 text-error border-error/20 text-xs">
                            Failed
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-chart-1/10 text-chart-1 border-chart-1/20 text-xs">
                            Running
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-medium text-foreground">{log.scriptName}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-muted-foreground">{log.server}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs text-muted-foreground">{log.startTime}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-muted-foreground">{log.duration}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-muted-foreground line-clamp-1">{log.output}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Script Viewer Dialog */}
      <Dialog open={!!selectedScript} onOpenChange={() => setSelectedScript(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Code className="h-5 w-5" />
              {selectedScript?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="overflow-auto rounded-lg border border-border" style={{ backgroundColor: "#0D1117" }}>
            <div className="flex">
              <div className="shrink-0 select-none border-r border-border/30 bg-black/20 px-3 py-4 text-right font-mono text-xs text-muted-foreground">
                {selectedScript?.content.split("\n").map((_, i) => (
                  <div key={i} className="leading-6">{i + 1}</div>
                ))}
              </div>
              <pre className="flex-1 overflow-x-auto p-4 font-mono text-xs leading-6 text-gray-300">
                {selectedScript?.content}
              </pre>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedScript(null)}>
              Close
            </Button>
            <Button className="gap-2" onClick={() => {
              setRunTarget(selectedScript)
              setSelectedScript(null)
              setShowRunDialog(true)
            }}>
              <Play className="h-4 w-4" />
              Run Script
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Run Script Dialog */}
      <Dialog open={showRunDialog} onOpenChange={setShowRunDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Play className="h-5 w-5" />
              Run Script: {runTarget?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">
                Target Server
              </label>
              <Select defaultValue="prod-web-01">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="prod-web-01">prod-web-01</SelectItem>
                  <SelectItem value="prod-db-01">prod-db-01</SelectItem>
                  <SelectItem value="staging-web-01">staging-web-01</SelectItem>
                  <SelectItem value="all">All Servers</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-sm text-muted-foreground">{runTarget?.description}</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRunDialog(false)}>
              Cancel
            </Button>
            <Button className="gap-2" onClick={() => setShowRunDialog(false)}>
              <Play className="h-4 w-4" />
              Execute
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  )
}
