"use client"

import { useState } from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  X,
  Plus,
  ChevronRight,
  ChevronLeft,
  HardDrive,
  MemoryStick,
  Network,
  RotateCcw,
  Download,
  Wifi,
  WifiOff,
  Trash2,
  SplitSquareHorizontal,
  ArrowLeft,
} from "lucide-react"

interface TerminalTab {
  id: string
  name: string
  ip: string
  connected: boolean
  content: string[]
}

const initialTabs: TerminalTab[] = [
  {
    id: "1",
    name: "prod-web-01",
    ip: "192.168.1.10",
    connected: true,
    content: [
      "Last login: Mon Jan 13 09:23:11 2025 from 10.0.0.1",
      "",
      "ubuntu@prod-web-01:~$ sudo systemctl status nginx",
      "● nginx.service - A high performance web server and a reverse proxy server",
      "     Loaded: loaded (/lib/systemd/system/nginx.service; enabled; vendor preset: enabled)",
      "     Active: active (running) since Mon 2025-01-13 09:23:11 UTC; 3 days ago",
      "       Docs: man:nginx(8)",
      "   Main PID: 1234 (nginx)",
      "      Tasks: 5 (limit: 4915)",
      "     Memory: 12.5M",
      "        CPU: 2.341s",
      "     CGroup: /system.slice/nginx.service",
      "             ├─1234 \"nginx: master process /usr/sbin/nginx -g daemon on; master_process on;\"",
      "             ├─1235 \"nginx: worker process\" \"\" \"\" \"\" \"\" \"\" \"\" \"\" \"\" \"\"",
      "             └─1236 \"nginx: worker process\" \"\" \"\" \"\" \"\" \"\" \"\" \"\" \"\" \"\"",
      "",
      "Jan 13 09:23:11 prod-web-01 systemd[1]: Starting A high performance web server...",
      "Jan 13 09:23:11 prod-web-01 systemd[1]: Started A high performance web server.",
      "",
      "ubuntu@prod-web-01:~$ df -h",
      "Filesystem      Size  Used Avail Use% Mounted on",
      "/dev/sda1        99G   45G   54G  45% /",
      "/dev/sdb1       1.0T  823G  177G  83% /data",
      "/dev/sdc1       500G   12G  488G   3% /backup",
      "tmpfs           7.9G     0  7.9G   0% /dev/shm",
      "",
      "ubuntu@prod-web-01:~$ ",
    ],
  },
  {
    id: "2",
    name: "prod-db-01",
    ip: "192.168.1.11",
    connected: true,
    content: [
      "Last login: Mon Jan 13 08:15:22 2025 from 10.0.0.1",
      "",
      "ubuntu@prod-db-01:~$ sudo -u postgres psql -c \"SELECT version();\"",
      "                                                 version                                                  ",
      "----------------------------------------------------------------------------------------------------------",
      " PostgreSQL 15.4 (Ubuntu 15.4-1.pgdg22.04+1) on x86_64-pc-linux-gnu, compiled by gcc (Ubuntu 11.4.0-1ubuntu1~22.04) 11.4.0, 64-bit",
      "(1 row)",
      "",
      "ubuntu@prod-db-01:~$ ",
    ],
  },
  {
    id: "3",
    name: "staging-web-01",
    ip: "192.168.1.20",
    connected: true,
    content: [
      "Last login: Mon Jan 13 10:45:33 2025 from 10.0.0.1",
      "",
      "ubuntu@staging-web-01:~$ ",
    ],
  },
]

const quickCommands = [
  { label: "Check Disk", command: "df -h", icon: HardDrive },
  { label: "Memory Usage", command: "free -h", icon: MemoryStick },
  { label: "Active Connections", command: "netstat -tuln | head -20", icon: Network },
  { label: "Restart Nginx", command: "sudo systemctl restart nginx", icon: RotateCcw },
  { label: "System Updates", command: "sudo apt update && sudo apt list --upgradable", icon: Download },
]

export default function TerminalPage() {
  const [tabs, setTabs] = useState<TerminalTab[]>(initialTabs)
  const [activeTabId, setActiveTabId] = useState("1")
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [inputValue, setInputValue] = useState("")

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0]

  const closeTab = (id: string) => {
    if (tabs.length <= 1) return
    const newTabs = tabs.filter((t) => t.id !== id)
    setTabs(newTabs)
    if (activeTabId === id) {
      setActiveTabId(newTabs[0].id)
    }
  }

  const addTab = () => {
    const newTab: TerminalTab = {
      id: Date.now().toString(),
      name: "new-server",
      ip: "0.0.0.0",
      connected: false,
      content: ["Connecting..."],
    }
    setTabs([...tabs, newTab])
    setActiveTabId(newTab.id)
  }

  const executeCommand = (command: string) => {
    const updatedTabs = tabs.map((tab) => {
      if (tab.id === activeTabId) {
        return {
          ...tab,
          content: [...tab.content.slice(0, -1), `ubuntu@${tab.name}:~$ ${command}`, "", `ubuntu@${tab.name}:~$ `],
        }
      }
      return tab
    })
    setTabs(updatedTabs)
    setInputValue("")
  }

  const clearTerminal = () => {
    const updatedTabs = tabs.map((tab) => {
      if (tab.id === activeTabId) {
        return {
          ...tab,
          content: [`ubuntu@${tab.name}:~$ `],
        }
      }
      return tab
    })
    setTabs(updatedTabs)
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Header */}
      <div className="flex h-14 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-3">
          <Link
            href="/servers"
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="text-sm">Back to Servers</span>
          </Link>
          <div className="h-4 w-px bg-border" />
          <h1 className="text-sm font-medium text-foreground">Web Terminal</h1>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Terminal Area */}
        <div className="flex flex-1 flex-col">
          {/* Tab Bar */}
          <div className="flex items-center gap-1 border-b border-border bg-secondary/30 px-2 py-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                className={cn(
                  "group flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors",
                  activeTabId === tab.id
                    ? "bg-card text-foreground"
                    : "text-muted-foreground hover:bg-card/50 hover:text-foreground"
                )}
              >
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    tab.connected ? "bg-success" : "bg-muted-foreground"
                  )}
                />
                <span className="font-mono text-xs">{tab.name}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    closeTab(tab.id)
                  }}
                  className="ml-1 rounded p-0.5 opacity-0 hover:bg-muted group-hover:opacity-100 transition-opacity"
                >
                  <X className="h-3 w-3" />
                </button>
              </button>
            ))}
            <button
              onClick={addTab}
              className="flex items-center gap-1 rounded-md px-2 py-1.5 text-muted-foreground hover:bg-card/50 hover:text-foreground transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span className="text-xs">New</span>
            </button>
          </div>

          {/* Terminal Content */}
          <div
            className="flex-1 overflow-auto p-4 font-mono text-sm"
            style={{ backgroundColor: "#0D1117" }}
          >
            <div className="text-green-400">
              {activeTab.content.map((line, index) => {
                const isLastLine = index === activeTab.content.length - 1
                return (
                  <div key={index} className="flex">
                    <span className="whitespace-pre-wrap break-all">
                      {line.startsWith("ubuntu@") ? (
                        <>
                          <span className="text-emerald-400">
                            {line.split(":")[0]}:
                          </span>
                          <span className="text-blue-400">
                            {line.split(":")[1]?.split("$")[0]}$
                          </span>
                          <span className="text-gray-300">
                            {line.split("$").slice(1).join("$")}
                          </span>
                        </>
                      ) : line.startsWith("●") ? (
                        <span className="text-green-400">{line}</span>
                      ) : line.includes("Active: active") ? (
                        <span className="text-green-400">{line}</span>
                      ) : (
                        <span className="text-gray-300">{line}</span>
                      )}
                    </span>
                    {isLastLine && line.endsWith("$ ") && (
                      <span className="inline-block w-2 h-4 bg-gray-300 animate-pulse ml-0.5" />
                    )}
                  </div>
                )
              })}
            </div>

            {/* Hidden input for capturing keystrokes */}
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && inputValue.trim()) {
                  executeCommand(inputValue)
                }
              }}
              className="absolute opacity-0 pointer-events-none"
              autoFocus
            />
          </div>

          {/* Bottom Toolbar */}
          <div className="flex items-center justify-between border-t border-border bg-secondary/30 px-4 py-2">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                {activeTab.connected ? (
                  <Wifi className="h-4 w-4 text-success" />
                ) : (
                  <WifiOff className="h-4 w-4 text-muted-foreground" />
                )}
                <span className="text-xs text-muted-foreground">
                  {activeTab.connected ? "Connected" : "Disconnected"}
                </span>
              </div>
              <div className="h-3 w-px bg-border" />
              <span className="text-xs text-muted-foreground">
                Latency: <span className="text-foreground">12ms</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={clearTerminal}
                className="h-7 gap-1.5 text-xs"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </Button>
              <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-xs">
                <SplitSquareHorizontal className="h-3.5 w-3.5" />
                Split
              </Button>
              <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-xs">
                <Download className="h-3.5 w-3.5" />
                Download Log
              </Button>
              <div className="h-4 w-px bg-border" />
              <Button
                variant="ghost"
                size="sm"
                className="h-7 gap-1.5 text-xs text-destructive hover:text-destructive"
              >
                <WifiOff className="h-3.5 w-3.5" />
                Disconnect
              </Button>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Quick Commands */}
        <div
          className={cn(
            "border-l border-border bg-card transition-all duration-200",
            sidebarCollapsed ? "w-10" : "w-52"
          )}
        >
          <div className="flex h-full flex-col">
            {/* Sidebar Header */}
            <div className="flex items-center justify-between border-b border-border p-2">
              {!sidebarCollapsed && (
                <span className="text-xs font-medium text-muted-foreground">
                  Quick Commands
                </span>
              )}
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                {sidebarCollapsed ? (
                  <ChevronLeft className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
            </div>

            {/* Quick Command Buttons */}
            {!sidebarCollapsed && (
              <div className="flex flex-col gap-1 p-2">
                {quickCommands.map((cmd) => {
                  const Icon = cmd.icon
                  return (
                    <button
                      key={cmd.label}
                      onClick={() => executeCommand(cmd.command)}
                      className="flex items-center gap-2 rounded-md px-2 py-2 text-left text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{cmd.label}</span>
                    </button>
                  )
                })}
              </div>
            )}

            {sidebarCollapsed && (
              <div className="flex flex-col items-center gap-1 p-1 pt-2">
                {quickCommands.map((cmd) => {
                  const Icon = cmd.icon
                  return (
                    <button
                      key={cmd.label}
                      onClick={() => executeCommand(cmd.command)}
                      className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                      title={cmd.label}
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
