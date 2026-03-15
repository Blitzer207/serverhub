"use client"

import { useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Folder,
  FileText,
  X,
  Save,
  Lock,
  History,
  AlignLeft,
  Download,
  Pencil,
  Copy,
  Trash2,
  ExternalLink,
  Server,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  ClipboardCopy,
  Check,
  User,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { cn } from "@/lib/utils"

// File tree data structure
interface FileNode {
  name: string
  type: "file" | "folder"
  children?: FileNode[]
  permissions?: string
  owner?: string
  group?: string
}

const fileTree: FileNode = {
  name: "nginx",
  type: "folder",
  permissions: "drwxr-xr-x",
  owner: "root",
  group: "root",
  children: [
    { 
      name: "nginx.conf", 
      type: "file",
      permissions: "-rw-r--r--",
      owner: "root",
      group: "root",
    },
    {
      name: "sites-available",
      type: "folder",
      permissions: "drwxr-xr-x",
      owner: "root",
      group: "root",
      children: [
        { name: "default", type: "file", permissions: "-rw-r--r--", owner: "root", group: "root" },
        { name: "app.example.com", type: "file", permissions: "-rw-r--r--", owner: "root", group: "root" },
        { name: "api.example.com", type: "file", permissions: "-rw-r--r--", owner: "root", group: "root" },
      ],
    },
    {
      name: "sites-enabled",
      type: "folder",
      permissions: "drwxr-xr-x",
      owner: "root",
      group: "root",
      children: [],
    },
    {
      name: "conf.d",
      type: "folder",
      permissions: "drwxr-xr-x",
      owner: "root",
      group: "root",
      children: [],
    },
    {
      name: "modules-enabled",
      type: "folder",
      permissions: "drwxr-xr-x",
      owner: "root",
      group: "root",
      children: [],
    },
  ],
}

// Sudo permissions data
interface SudoRule {
  command: string
  path: string
  nopasswd: boolean
  description: string
}

const currentUser = "deploy"

const sudoRules: SudoRule[] = [
  { command: "tee", path: "/etc/nginx/*", nopasswd: true, description: "Write nginx config files" },
  { command: "systemctl restart nginx", path: "", nopasswd: true, description: "Restart nginx service" },
  { command: "systemctl reload nginx", path: "", nopasswd: true, description: "Reload nginx config" },
]

const requiredRules: SudoRule[] = [
  { command: "tee", path: "/etc/nginx/*", nopasswd: true, description: "Write nginx config files" },
]

// Sample file contents
const fileContents: Record<string, string> = {
  "nginx.conf": `user www-data;
worker_processes auto;
pid /run/nginx.pid;
include /etc/nginx/modules-enabled/*.conf;

events {
    worker_connections 768;
    multi_accept on;
}

http {
    ##
    # Basic Settings
    ##

    sendfile on;
    tcp_nopush on;
    types_hash_max_size 2048;
    server_tokens off;

    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    ##
    # SSL Settings
    ##

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;

    ##
    # Logging Settings
    ##

    access_log /var/log/nginx/access.log;
    error_log /var/log/nginx/error.log;

    ##
    # Gzip Settings
    ##

    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml application/json application/javascript application/rss+xml application/atom+xml image/svg+xml;

    ##
    # Virtual Host Configs
    ##

    include /etc/nginx/conf.d/*.conf;
    include /etc/nginx/sites-enabled/*;
}`,
  "app.example.com": `server {
    listen 80;
    listen [::]:80;
    server_name app.example.com;
    
    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name app.example.com;

    ssl_certificate /etc/letsencrypt/live/app.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/app.example.com/privkey.pem;

    root /var/www/app.example.com/public;
    index index.html index.htm;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Static assets caching
    location ~* \\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}`,
}

interface OpenFile {
  name: string
  path: string
  modified: boolean
}

// Syntax highlighting helper
function highlightNginxSyntax(content: string): React.ReactNode[] {
  const lines = content.split("\n")
  
  return lines.map((line, index) => {
    // Comments
    if (line.trim().startsWith("#")) {
      return (
        <div key={index} className="text-muted-foreground/70">
          {line || " "}
        </div>
      )
    }
    
    // Directives and values
    const parts: React.ReactNode[] = []
    let remaining = line
    let keyIndex = 0
    
    // Match directive keywords
    const directiveMatch = remaining.match(/^(\s*)(\w+)(.*)$/)
    if (directiveMatch) {
      const [, indent, directive, rest] = directiveMatch
      const keywords = ["server", "location", "http", "events", "upstream", "if", "map", "geo", "types", "stream"]
      const directives = ["listen", "server_name", "root", "index", "return", "proxy_pass", "ssl_certificate", "ssl_certificate_key", "add_header", "try_files", "expires", "include", "worker_processes", "worker_connections", "sendfile", "tcp_nopush", "gzip", "gzip_vary", "gzip_proxied", "gzip_comp_level", "gzip_types", "user", "pid", "ssl_protocols", "ssl_prefer_server_ciphers", "access_log", "error_log", "default_type", "types_hash_max_size", "server_tokens", "multi_accept", "proxy_http_version", "proxy_set_header", "proxy_cache_bypass"]
      
      if (keywords.includes(directive)) {
        parts.push(<span key={keyIndex++}>{indent}</span>)
        parts.push(<span key={keyIndex++} className="text-chart-4">{directive}</span>)
        remaining = rest
      } else if (directives.includes(directive)) {
        parts.push(<span key={keyIndex++}>{indent}</span>)
        parts.push(<span key={keyIndex++} className="text-primary">{directive}</span>)
        remaining = rest
      } else {
        parts.push(<span key={keyIndex++}>{indent}{directive}</span>)
        remaining = rest
      }
    }
    
    // Highlight strings
    remaining = remaining.replace(/"([^"]*)"/g, (match) => `__STRING__${match}__ENDSTRING__`)
    remaining = remaining.replace(/'([^']*)'/g, (match) => `__STRING__${match}__ENDSTRING__`)
    
    const segments = remaining.split(/(__STRING__|__ENDSTRING__)/)
    let inString = false
    
    segments.forEach((segment, i) => {
      if (segment === "__STRING__") {
        inString = true
        return
      }
      if (segment === "__ENDSTRING__") {
        inString = false
        return
      }
      if (inString) {
        parts.push(<span key={keyIndex++} className="text-success">{segment}</span>)
      } else {
        // Highlight numbers
        const numParts = segment.split(/(\b\d+\b)/)
        numParts.forEach((part, j) => {
          if (/^\d+$/.test(part)) {
            parts.push(<span key={keyIndex++} className="text-warning">{part}</span>)
          } else {
            parts.push(<span key={keyIndex++}>{part}</span>)
          }
        })
      }
    })
    
    return (
      <div key={index}>
        {parts.length > 0 ? parts : line || " "}
      </div>
    )
  })
}

// Sudo Permissions Panel component
function SudoPermissionsPanel() {
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const missingRules = requiredRules.filter(
    (req) => !sudoRules.some((r) => r.command === req.command && r.path === req.path)
  )
  const hasAllRequired = missingRules.length === 0

  const sudoersConfig = requiredRules
    .map((r) => `${currentUser} ALL=(ALL) NOPASSWD: /usr/bin/${r.command} ${r.path}`.trim())
    .join("\n")

  const handleCopy = () => {
    navigator.clipboard.writeText(sudoersConfig)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="border-t border-sidebar-border">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between px-3 py-2 text-xs hover:bg-sidebar-accent/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <User className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="font-mono text-muted-foreground">{currentUser}</span>
          {hasAllRequired ? (
            <ShieldCheck className="h-3.5 w-3.5 text-success" />
          ) : (
            <ShieldAlert className="h-3.5 w-3.5 text-warning" />
          )}
        </div>
        {expanded ? (
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
        )}
      </button>

      {expanded && (
        <div className="px-3 pb-3 flex flex-col gap-2">
          {/* Current sudo rules */}
          <div>
            <p className="text-xs text-muted-foreground mb-1">已有权限</p>
            {sudoRules.length === 0 ? (
              <p className="text-xs text-muted-foreground/60 italic">无</p>
            ) : (
              <div className="flex flex-col gap-1">
                {sudoRules.map((rule, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <Check className="h-3 w-3 text-success mt-0.5 shrink-0" />
                    <div>
                      <p className="font-mono text-xs text-foreground leading-tight">
                        {rule.command} {rule.path}
                      </p>
                      <p className="text-xs text-muted-foreground/70">{rule.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Missing rules */}
          {!hasAllRequired && (
            <div>
              <p className="text-xs text-warning mb-1">缺少权限</p>
              <div className="flex flex-col gap-1">
                {missingRules.map((rule, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <AlertTriangle className="h-3 w-3 text-warning mt-0.5 shrink-0" />
                    <div>
                      <p className="font-mono text-xs text-foreground leading-tight">
                        {rule.command} {rule.path}
                      </p>
                      <p className="text-xs text-muted-foreground/70">{rule.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Generated sudoers config */}
          <div>
            <p className="text-xs text-muted-foreground mb-1">所需 sudoers 配置</p>
            <div className="rounded-md bg-muted/60 border border-border p-2">
              <pre className="font-mono text-xs text-foreground whitespace-pre-wrap break-all leading-relaxed">
                {sudoersConfig}
              </pre>
            </div>
            <button
              onClick={handleCopy}
              className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-success" />
                  <span className="text-success">已复制</span>
                </>
              ) : (
                <>
                  <ClipboardCopy className="h-3 w-3" />
                  复制配置
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// File tree item component
function FileTreeItem({
  node,
  path,
  depth = 0,
  expandedFolders,
  toggleFolder,
  selectedFile,
  onSelectFile,
  onOpenFile,
  selectedNode,
  setSelectedNode,
}: {
  node: FileNode
  path: string
  depth?: number
  expandedFolders: Set<string>
  toggleFolder: (path: string) => void
  selectedFile: string | null
  onSelectFile: (path: string, node: FileNode) => void
  onOpenFile: (name: string, path: string) => void
  selectedNode: FileNode | null
  setSelectedNode: (node: FileNode | null) => void
}) {
  const fullPath = path ? `${path}/${node.name}` : node.name
  const isExpanded = expandedFolders.has(fullPath)
  const isSelected = selectedFile === fullPath

  const handleClick = () => {
    if (node.type === "folder") {
      toggleFolder(fullPath)
    }
    onSelectFile(fullPath, node)
  }

  const handleDoubleClick = () => {
    if (node.type === "file") {
      onOpenFile(node.name, fullPath)
    }
  }

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <button
            onClick={handleClick}
            onDoubleClick={handleDoubleClick}
            className={cn(
              "flex w-full items-center gap-1 rounded-sm px-2 py-1 text-sm text-left hover:bg-secondary/50 transition-colors",
              isSelected && "bg-secondary text-foreground"
            )}
            style={{ paddingLeft: `${depth * 16 + 8}px` }}
          >
            {node.type === "folder" ? (
              <>
                {isExpanded ? (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                )}
                <Folder className="h-4 w-4 shrink-0 text-primary/80" />
              </>
            ) : (
              <>
                <span className="w-3.5" />
                <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
              </>
            )}
            <span className="truncate">{node.name}</span>
          </button>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onClick={() => onOpenFile(node.name, fullPath)}>
            <ExternalLink className="h-4 w-4" />
            Open
          </ContextMenuItem>
          <ContextMenuItem onClick={() => onOpenFile(node.name, fullPath)}>
            <Pencil className="h-4 w-4" />
            Edit
          </ContextMenuItem>
          <ContextMenuItem>
            <Download className="h-4 w-4" />
            Download
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem>
            <Pencil className="h-4 w-4" />
            Rename
          </ContextMenuItem>
          <ContextMenuItem>
            <Copy className="h-4 w-4" />
            Copy Path
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive">
            <Trash2 className="h-4 w-4" />
            Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      {node.type === "folder" && isExpanded && node.children && (
        <div>
          {node.children.map((child) => (
            <FileTreeItem
              key={child.name}
              node={child}
              path={fullPath}
              depth={depth + 1}
              expandedFolders={expandedFolders}
              toggleFolder={toggleFolder}
              selectedFile={selectedFile}
              onSelectFile={onSelectFile}
              onOpenFile={onOpenFile}
              selectedNode={selectedNode}
              setSelectedNode={setSelectedNode}
            />
          ))}
        </div>
      )}
    </>
  )
}

export default function FileManagerPage() {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(["nginx", "nginx/sites-available"])
  )
  const [selectedFile, setSelectedFile] = useState<string | null>("nginx/nginx.conf")
  const [selectedNode, setSelectedNode] = useState<FileNode | null>(null)
  const [openFiles, setOpenFiles] = useState<OpenFile[]>([
    { name: "nginx.conf", path: "nginx/nginx.conf", modified: false },
    { name: "app.example.com", path: "nginx/sites-available/app.example.com", modified: false },
  ])
  const [activeTab, setActiveTab] = useState("nginx/nginx.conf")
  const [sudoMode, setSudoMode] = useState(true)

  const toggleFolder = (path: string) => {
    const newExpanded = new Set(expandedFolders)
    if (newExpanded.has(path)) {
      newExpanded.delete(path)
    } else {
      newExpanded.add(path)
    }
    setExpandedFolders(newExpanded)
  }

  const handleSelectFile = (path: string, node: FileNode) => {
    setSelectedFile(path)
    setSelectedNode(node)
  }

  const handleOpenFile = (name: string, path: string) => {
    if (!openFiles.find((f) => f.path === path)) {
      setOpenFiles([...openFiles, { name, path, modified: false }])
    }
    setActiveTab(path)
  }

  const handleCloseTab = (path: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const newOpenFiles = openFiles.filter((f) => f.path !== path)
    setOpenFiles(newOpenFiles)
    if (activeTab === path && newOpenFiles.length > 0) {
      setActiveTab(newOpenFiles[newOpenFiles.length - 1].path)
    }
  }

  const getFileContent = (path: string) => {
    const fileName = path.split("/").pop() || ""
    return fileContents[fileName] || "// File contents not available"
  }

  const activeFile = openFiles.find((f) => f.path === activeTab)
  const activeContent = activeTab ? getFileContent(activeTab) : ""
  const lineCount = activeContent.split("\n").length

  return (
    <DashboardShell noPadding>
      <div className="flex h-full flex-col">
        {/* Page Header */}
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-4">
            <Link href="..">
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                <Server className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h1 className="text-sm font-semibold text-foreground">File Manager</h1>
                <p className="text-xs text-muted-foreground">prod-web-01 / 192.168.1.10</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content - Two Panel Layout */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left Panel - File Tree */}
          <div className="flex w-[280px] shrink-0 flex-col border-r border-border bg-sidebar">
            {/* Breadcrumb Path */}
            <div className="flex items-center gap-1 border-b border-sidebar-border px-3 py-2 text-xs">
              <span className="text-muted-foreground">/</span>
              <span className="text-muted-foreground">etc</span>
              <ChevronRight className="h-3 w-3 text-muted-foreground" />
              <span className="text-foreground">nginx</span>
              <ChevronRight className="h-3 w-3 text-muted-foreground" />
            </div>

            {/* File Tree */}
            <div className="flex-1 overflow-y-auto py-2">
              <FileTreeItem
                node={fileTree}
                path=""
                expandedFolders={expandedFolders}
                toggleFolder={toggleFolder}
                selectedFile={selectedFile}
                onSelectFile={handleSelectFile}
                onOpenFile={handleOpenFile}
                selectedNode={selectedNode}
                setSelectedNode={setSelectedNode}
              />
            </div>

            {/* File Permission Info */}
            <div className="border-t border-sidebar-border px-3 py-2">
              <p className="font-mono text-xs text-muted-foreground">
                {selectedNode?.permissions || "drwxr-xr-x"} {selectedNode?.owner || "root"} {selectedNode?.group || "root"}
              </p>
            </div>

            {/* Sudo Permissions Panel */}
            <SudoPermissionsPanel />
          </div>

          {/* Right Panel - Editor */}
          <div className="flex flex-1 flex-col overflow-hidden bg-background">
            {/* Sudo Mode Banner */}
            {sudoMode && (
              <div className="flex items-center gap-2 bg-warning/15 border-b border-warning/30 px-4 py-2">
                <AlertTriangle className="h-4 w-4 text-warning" />
                <span className="text-sm text-warning">
                  Editing with elevated privileges — changes will be applied as root
                </span>
              </div>
            )}

            {/* Tab Bar */}
            <div className="flex items-center border-b border-border bg-muted/30">
              <div className="flex flex-1 items-center overflow-x-auto">
                {openFiles.map((file) => (
                  <button
                    key={file.path}
                    onClick={() => setActiveTab(file.path)}
                    className={cn(
                      "flex items-center gap-2 border-r border-border px-3 py-2 text-sm transition-colors",
                      activeTab === file.path
                        ? "bg-background text-foreground"
                        : "bg-muted/50 text-muted-foreground hover:bg-muted"
                    )}
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>{file.name}</span>
                    {file.modified && (
                      <span className="h-2 w-2 rounded-full bg-primary" />
                    )}
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={(e) => handleCloseTab(file.path, e)}
                      onKeyDown={(e) => e.key === 'Enter' && handleCloseTab(file.path, e as any)}
                      className="ml-1 rounded-sm p-0.5 hover:bg-secondary"
                    >
                      <X className="h-3 w-3" />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Editor Toolbar */}
            <div className="flex items-center justify-between border-b border-border px-4 py-2">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="gap-2">
                  <Save className="h-3.5 w-3.5" />
                  Save
                </Button>
                <div className="flex items-center gap-2 rounded-md border border-border px-3 py-1.5">
                  <Lock className={cn("h-3.5 w-3.5", sudoMode ? "text-warning" : "text-muted-foreground")} />
                  <Label htmlFor="sudo-mode" className="text-xs font-medium cursor-pointer">
                    Sudo Mode
                  </Label>
                  <Switch
                    id="sudo-mode"
                    checked={sudoMode}
                    onCheckedChange={setSudoMode}
                  />
                </div>
                <Button variant="ghost" size="sm" className="gap-2">
                  <AlignLeft className="h-3.5 w-3.5" />
                  Format
                </Button>
                <Button variant="ghost" size="sm" className="gap-2">
                  <History className="h-3.5 w-3.5" />
                  History
                </Button>
              </div>
            </div>

            {/* Code Editor Area */}
            <div className="flex flex-1 overflow-hidden">
              {/* Line Numbers */}
              <div className="flex flex-col bg-muted/30 px-3 py-3 text-right font-mono text-xs text-muted-foreground select-none border-r border-border overflow-hidden">
                {Array.from({ length: lineCount }, (_, i) => (
                  <div key={i} className="leading-6">
                    {i + 1}
                  </div>
                ))}
              </div>

              {/* Code Content */}
              <div className="flex-1 overflow-auto p-3">
                <pre className="font-mono text-sm leading-6">
                  <code>{highlightNginxSyntax(activeContent)}</code>
                </pre>
              </div>
            </div>

            {/* Editor Status Bar */}
            <div className="flex items-center justify-between border-t border-border bg-muted/30 px-4 py-1.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-4">
                <span className="font-mono">/etc/{activeTab}</span>
              </div>
              <div className="flex items-center gap-4">
                <span>UTF-8</span>
                <span>Nginx Config</span>
                {activeFile?.modified && (
                  <span className="text-primary">Modified</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}
