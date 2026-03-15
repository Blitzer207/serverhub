"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Server,
  Terminal,
  FolderOpen,
  Globe,
  Activity,
  FileText,
  Container,
  Code,
  ClipboardList,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

const globalNavItems = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "Servers", icon: Server, href: "/servers" },
  { label: "Terminal", icon: Terminal, href: "/terminal" },
  { label: "Processes", icon: Activity, href: "/processes" },
  { label: "Logs", icon: FileText, href: "/logs" },
  { label: "Docker", icon: Container, href: "/docker" },
  { label: "Scripts", icon: Code, href: "/scripts" },
  { label: "Audit Log", icon: ClipboardList, href: "/audit" },
  { label: "Settings", icon: Settings, href: "/settings" },
]

const serverNavItems = [
  { label: "Files", icon: FolderOpen, subpath: "files" },
  { label: "Nginx", icon: Globe, subpath: "nginx" },
]

interface SidebarProps {
  collapsed?: boolean
  onToggle?: () => void
}

export function Sidebar({ collapsed = false, onToggle }: SidebarProps) {
  const pathname = usePathname()

  // 从路径中提取 server id，如 /servers/prod-web-01/files -> prod-web-01
  const serverIdMatch = pathname.match(/^\/servers\/([^/]+)/)
  const serverId = serverIdMatch?.[1]

  const allNavItems = [
    ...globalNavItems.slice(0, 3), // Dashboard, Servers, Terminal
    ...(serverId ? serverNavItems.map(item => ({
      label: item.label,
      icon: item.icon,
      href: `/servers/${serverId}/${item.subpath}`,
    })) : []),
    ...globalNavItems.slice(3), // Processes, Logs, Docker, Scripts, Audit Log, Settings
  ]

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* Logo */}
      <div className="flex h-14 items-center border-b border-sidebar-border px-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <span className="text-sm font-bold text-primary-foreground">N</span>
          </div>
          {!collapsed && (
            <span className="text-lg font-semibold text-foreground">NexOps</span>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-2 py-4">
        {allNavItems.map((item) => {
          const Icon = item.icon
          const isActive = item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(item.href + "/")

          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                collapsed && "justify-center px-2"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Collapse Toggle */}
      <div className="border-t border-sidebar-border p-2">
        <button
          onClick={onToggle}
          className="flex w-full items-center justify-center rounded-md p-2 text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="h-5 w-5" />
          ) : (
            <ChevronLeft className="h-5 w-5" />
          )}
        </button>
      </div>
    </aside>
  )
}
