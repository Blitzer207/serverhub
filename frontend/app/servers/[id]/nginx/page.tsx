"use client"

import { useState } from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import {
  ArrowLeft,
  Play,
  RotateCcw,
  Square,
  FlaskConical,
  Save,
  Undo2,
  FileText,
  Plus,
  Pencil,
  ToggleLeft,
  ToggleRight,
  Trash2,
  CheckCircle2,
  Globe,
} from "lucide-react"

interface NginxSite {
  id: string
  name: string
  domains: string[]
  enabled: boolean
  configPath: string
  config: string
}

const initialSites: NginxSite[] = [
  {
    id: "1",
    name: "app.example.com",
    domains: ["example.com", "www.example.com"],
    enabled: true,
    configPath: "/etc/nginx/sites-available/app.example.com",
    config: `server {
    listen 80;
    listen [::]:80;
    server_name example.com www.example.com;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name example.com www.example.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;
    ssl_session_timeout 1d;
    ssl_session_cache shared:SSL:50m;
    ssl_session_tickets off;

    # Modern SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256;
    ssl_prefer_server_ciphers off;

    # HSTS
    add_header Strict-Transport-Security "max-age=63072000" always;

    # Root directory
    root /var/www/app.example.com/public;
    index index.html index.htm;

    # Logging
    access_log /var/log/nginx/app.example.com.access.log;
    error_log /var/log/nginx/app.example.com.error.log;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/json application/javascript;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Static file caching
    location ~* \\.(jpg|jpeg|png|gif|ico|css|js|woff2)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}`,
  },
  {
    id: "2",
    name: "api.example.com",
    domains: ["api.example.com"],
    enabled: true,
    configPath: "/etc/nginx/sites-available/api.example.com",
    config: `server {
    listen 443 ssl http2;
    server_name api.example.com;

    ssl_certificate /etc/letsencrypt/live/api.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.example.com/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}`,
  },
  {
    id: "3",
    name: "staging.example.com",
    domains: ["staging.example.com"],
    enabled: false,
    configPath: "/etc/nginx/sites-available/staging.example.com",
    config: `server {
    listen 80;
    server_name staging.example.com;

    root /var/www/staging;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}`,
  },
  {
    id: "4",
    name: "default",
    domains: ["_"],
    enabled: true,
    configPath: "/etc/nginx/sites-available/default",
    config: `server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name _;

    root /var/www/html;
    index index.html index.htm;

    location / {
        try_files $uri $uri/ =404;
    }
}`,
  },
]

// Nginx syntax highlighting
function highlightNginxConfig(config: string): React.ReactNode[] {
  const lines = config.split("\n")
  
  return lines.map((line, lineIndex) => {
    const tokens: React.ReactNode[] = []
    let remaining = line
    let key = 0
    
    // Comments
    if (remaining.trim().startsWith("#")) {
      return (
        <span key={lineIndex} className="text-muted-foreground italic">
          {line}
        </span>
      )
    }
    
    // Process the line character by character for better highlighting
    const words = remaining.split(/(\s+|[{};])/g)
    
    words.forEach((word, wordIndex) => {
      if (!word) return
      
      // Whitespace
      if (/^\s+$/.test(word)) {
        tokens.push(<span key={key++}>{word}</span>)
        return
      }
      
      // Braces and semicolons
      if (word === "{" || word === "}" || word === ";") {
        tokens.push(
          <span key={key++} className="text-muted-foreground">
            {word}
          </span>
        )
        return
      }
      
      // Directives (keywords)
      const directives = [
        "server", "location", "listen", "server_name", "root", "index",
        "ssl_certificate", "ssl_certificate_key", "ssl_protocols", "ssl_ciphers",
        "ssl_session_timeout", "ssl_session_cache", "ssl_session_tickets",
        "ssl_prefer_server_ciphers", "proxy_pass", "proxy_http_version",
        "proxy_set_header", "proxy_cache_bypass", "add_header", "return",
        "try_files", "expires", "gzip", "gzip_vary", "gzip_min_length",
        "gzip_types", "access_log", "error_log", "if", "set", "rewrite",
        "include", "upstream", "http2"
      ]
      
      if (directives.includes(word)) {
        tokens.push(
          <span key={key++} className="text-primary font-medium">
            {word}
          </span>
        )
        return
      }
      
      // Variables ($...)
      if (word.startsWith("$") || word.includes("$")) {
        const parts = word.split(/(\$\w+)/g)
        parts.forEach((part) => {
          if (part.startsWith("$")) {
            tokens.push(
              <span key={key++} className="text-chart-2">
                {part}
              </span>
            )
          } else if (part) {
            tokens.push(<span key={key++} className="text-foreground">{part}</span>)
          }
        })
        return
      }
      
      // Strings (quoted)
      if (word.startsWith('"') || word.startsWith("'")) {
        tokens.push(
          <span key={key++} className="text-chart-3">
            {word}
          </span>
        )
        return
      }
      
      // Numbers
      if (/^\d+/.test(word)) {
        tokens.push(
          <span key={key++} className="text-chart-4">
            {word}
          </span>
        )
        return
      }
      
      // Paths
      if (word.startsWith("/") || word.includes("/")) {
        tokens.push(
          <span key={key++} className="text-chart-3">
            {word}
          </span>
        )
        return
      }
      
      // Default
      tokens.push(<span key={key++} className="text-foreground">{word}</span>)
    })
    
    return <span key={lineIndex}>{tokens}</span>
  })
}

export default function NginxManagementPage() {
  const [sites, setSites] = useState<NginxSite[]>(initialSites)
  const [selectedSiteId, setSelectedSiteId] = useState<string>("1")
  const [editedConfig, setEditedConfig] = useState<string>(initialSites[0].config)
  const [configTestOutput, setConfigTestOutput] = useState<{ success: boolean; message: string }>({
    success: true,
    message: "nginx: configuration file /etc/nginx/nginx.conf test is successful",
  })
  const [nginxStatus, setNginxStatus] = useState<"running" | "stopped">("running")

  const selectedSite = sites.find((s) => s.id === selectedSiteId)

  const handleSelectSite = (site: NginxSite) => {
    setSelectedSiteId(site.id)
    setEditedConfig(site.config)
  }

  const handleToggleSite = (siteId: string) => {
    setSites(
      sites.map((site) =>
        site.id === siteId ? { ...site, enabled: !site.enabled } : site
      )
    )
  }

  const handleTestConfig = () => {
    // Simulate config test
    setConfigTestOutput({
      success: true,
      message: "nginx: configuration file /etc/nginx/nginx.conf test is successful",
    })
  }

  const handleSaveAndTest = () => {
    // Update the site config
    setSites(
      sites.map((site) =>
        site.id === selectedSiteId ? { ...site, config: editedConfig } : site
      )
    )
    handleTestConfig()
  }

  const handleRevert = () => {
    if (selectedSite) {
      setEditedConfig(selectedSite.config)
    }
  }

  const configLines = editedConfig.split("\n")

  return (
    <DashboardShell noPadding>
    <div className="flex h-full flex-col bg-background">
      {/* Header */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-3">
          <Link
            href=".."
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="text-sm">prod-web-01</span>
          </Link>
          <div className="h-4 w-px bg-border" />
          <h1 className="text-sm font-medium text-foreground">Nginx Management</h1>
        </div>
      </div>

      {/* Nginx Status Bar */}
      <div className="flex items-center justify-between border-b border-border bg-card px-4 py-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium">Nginx</span>
          </div>
          <div className="h-4 w-px bg-border" />
          <StatusBadge status={nginxStatus === "running" ? "online" : "offline"} label={nginxStatus === "running" ? "Running" : "Stopped"} />
          <div className="h-4 w-px bg-border" />
          <span className="text-sm text-muted-foreground">
            Version: <span className="text-foreground">1.24.0</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5"
            onClick={handleTestConfig}
          >
            <FlaskConical className="h-3.5 w-3.5" />
            Test Config
          </Button>
          <Button variant="outline" size="sm" className="h-8 gap-1.5">
            <RotateCcw className="h-3.5 w-3.5" />
            Reload
          </Button>
          <Button variant="outline" size="sm" className="h-8 gap-1.5">
            <Play className="h-3.5 w-3.5" />
            Restart
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-destructive hover:text-destructive"
            onClick={() => setNginxStatus(nginxStatus === "running" ? "stopped" : "running")}
          >
            <Square className="h-3.5 w-3.5" />
            {nginxStatus === "running" ? "Stop" : "Start"}
          </Button>
        </div>
      </div>

      {/* Main Content - Two Columns */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Column - Sites List */}
        <div className="w-80 shrink-0 border-r border-border bg-card overflow-y-auto">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-medium text-foreground">Sites Available</h2>
              <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs">
                <Plus className="h-3.5 w-3.5" />
                New Site
              </Button>
            </div>

            <div className="flex flex-col gap-2">
              {sites.map((site) => (
                <div
                  key={site.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleSelectSite(site)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSelectSite(site)}
                  className={cn(
                    "flex flex-col gap-2 rounded-lg border p-3 text-left transition-colors cursor-pointer",
                    selectedSiteId === site.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-muted-foreground/30 hover:bg-muted/30"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">
                      {site.name}
                    </span>
                    <span
                      className={cn(
                        "flex items-center gap-1.5 text-xs",
                        site.enabled ? "text-success" : "text-muted-foreground"
                      )}
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          site.enabled ? "bg-success" : "bg-muted-foreground"
                        )}
                      />
                      {site.enabled ? "Enabled" : "Disabled"}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {site.domains.map((domain) => (
                      <span
                        key={domain}
                        className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground font-mono"
                      >
                        {domain}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 pt-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-[10px]"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleSelectSite(site)
                      }}
                    >
                      <Pencil className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-[10px]"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleToggleSite(site.id)
                      }}
                    >
                      {site.enabled ? (
                        <>
                          <ToggleRight className="h-3 w-3 mr-1" />
                          Disable
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="h-3 w-3 mr-1" />
                          Enable
                        </>
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-[10px] text-destructive hover:text-destructive"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <Button className="w-full mt-4 gap-1.5" variant="outline">
              <Plus className="h-4 w-4" />
              Create New Site
            </Button>
          </div>
        </div>

        {/* Right Column - Config Editor */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {selectedSite && (
            <>
              {/* Editor Header */}
              <div className="flex items-center justify-between border-b border-border bg-secondary/30 px-4 py-2">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-foreground">
                    {selectedSite.name}
                  </span>
                  <span className="text-xs text-muted-foreground font-mono">
                    {selectedSite.configPath}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    className="h-7 gap-1.5 text-xs"
                    onClick={handleSaveAndTest}
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save & Test
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 gap-1.5 text-xs"
                    onClick={() => {
                      setSites(
                        sites.map((site) =>
                          site.id === selectedSiteId
                            ? { ...site, config: editedConfig }
                            : site
                        )
                      )
                    }}
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 gap-1.5 text-xs"
                    onClick={handleRevert}
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    Revert
                  </Button>
                  <Button variant="outline" size="sm" className="h-7 gap-1.5 text-xs">
                    <FileText className="h-3.5 w-3.5" />
                    View Logs
                  </Button>
                </div>
              </div>

              {/* Code Editor */}
              <div className="flex-1 overflow-auto" style={{ backgroundColor: "#0D1117" }}>
                <div className="flex min-h-full">
                  {/* Line Numbers */}
                  <div className="shrink-0 select-none border-r border-border/30 bg-black/20 px-3 py-4 text-right font-mono text-xs text-muted-foreground">
                    {configLines.map((_, index) => (
                      <div key={index} className="leading-6">
                        {index + 1}
                      </div>
                    ))}
                  </div>

                  {/* Code Content */}
                  <div className="flex-1 p-4">
                    <textarea
                      value={editedConfig}
                      onChange={(e) => setEditedConfig(e.target.value)}
                      className="absolute opacity-0 pointer-events-none"
                      spellCheck={false}
                    />
                    <pre className="font-mono text-xs leading-6">
                      {highlightNginxConfig(editedConfig).map((line, index) => (
                        <div key={index}>{line}</div>
                      ))}
                    </pre>
                  </div>
                </div>
              </div>

              {/* Console Output */}
              <div className="shrink-0 border-t border-border bg-secondary/30">
                <div className="flex items-center gap-2 border-b border-border px-4 py-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    Config Test Output
                  </span>
                </div>
                <div className="px-4 py-3 font-mono text-xs">
                  <div className="flex items-start gap-2">
                    {configTestOutput.success ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-success mt-0.5" />
                    ) : (
                      <span className="h-4 w-4 shrink-0 text-error mt-0.5">!</span>
                    )}
                    <span
                      className={cn(
                        configTestOutput.success ? "text-success" : "text-error"
                      )}
                    >
                      {configTestOutput.message}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
    </DashboardShell>
  )
}
