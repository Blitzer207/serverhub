"use client"

import { useState } from "react"
import {
  Settings,
  User,
  Bell,
  Shield,
  Key,
  Palette,
  Globe,
  Users,
  Mail,
  Smartphone,
  Monitor,
  Moon,
  Sun,
  Plus,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  Check,
  Save,
} from "lucide-react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

interface SSHKey {
  id: string
  name: string
  fingerprint: string
  addedAt: string
  lastUsed: string | null
}

interface TeamMember {
  id: string
  name: string
  email: string
  role: "admin" | "editor" | "viewer"
  lastActive: string
}

const mockSSHKeys: SSHKey[] = [
  {
    id: "1",
    name: "MacBook Pro - Work",
    fingerprint: "SHA256:nThbg6kXUpJWGl7E1IGOCspRomTxdCARLviKw6E5SY8",
    addedAt: "2025-01-05",
    lastUsed: "2 hours ago",
  },
  {
    id: "2",
    name: "Desktop - Home",
    fingerprint: "SHA256:p2QAMXNIC1TJYWeIOttrVc98/R1BUFWu3/LiyKgUfQM",
    addedAt: "2024-12-20",
    lastUsed: "3 days ago",
  },
  {
    id: "3",
    name: "CI/CD Pipeline",
    fingerprint: "SHA256:aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789abcdefg",
    addedAt: "2024-11-15",
    lastUsed: "1 hour ago",
  },
]

const mockTeamMembers: TeamMember[] = [
  { id: "1", name: "Admin User", email: "admin@example.com", role: "admin", lastActive: "Just now" },
  { id: "2", name: "Deploy Bot", email: "deploy@example.com", role: "editor", lastActive: "1 hour ago" },
  { id: "3", name: "Dev User", email: "dev@example.com", role: "viewer", lastActive: "2 days ago" },
]

const settingsNav = [
  { id: "profile", label: "Profile", icon: User },
  { id: "team", label: "Team", icon: Users },
  { id: "ssh-keys", label: "SSH Keys", icon: Key },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Shield },
  { id: "appearance", label: "Appearance", icon: Palette },
]

export default function SettingsPage() {
  const [showApiKey, setShowApiKey] = useState(false)
  const [activeTab, setActiveTab] = useState("profile")

  return (
    <DashboardShell breadcrumbs={[{ label: "Dashboard", href: "/" }, { label: "Settings" }]}>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account, team, and platform preferences
        </p>
      </div>

      <div className="flex gap-8">
        {/* Left sidebar nav */}
        <nav className="w-44 shrink-0">
          <div className="flex flex-col gap-1">
            {settingsNav.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors text-left",
                    activeTab === item.id
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </button>
              )
            })}
          </div>
        </nav>

        {/* Right content */}
        <div className="flex-1 min-w-0">

        {/* Profile Tab */}
        {activeTab === "profile" && (<div>
          <div className="space-y-6">
            <div className="rounded-lg border border-border bg-card p-6">
              <h3 className="mb-4 text-sm font-semibold text-foreground">Personal Information</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                    <User className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <Button variant="outline" size="sm">Change Avatar</Button>
                    <p className="mt-1 text-xs text-muted-foreground">JPG, PNG or GIF. Max 2MB.</p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="display-name">Display Name</Label>
                    <Input id="display-name" defaultValue="Admin" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" defaultValue="admin@example.com" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select defaultValue="utc+8">
                    <SelectTrigger id="timezone">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="utc+8">Asia/Shanghai (UTC+8)</SelectItem>
                      <SelectItem value="utc+0">UTC (UTC+0)</SelectItem>
                      <SelectItem value="utc-5">America/New_York (UTC-5)</SelectItem>
                      <SelectItem value="utc-8">America/Los_Angeles (UTC-8)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex justify-end pt-2">
                  <Button className="gap-2">
                    <Save className="h-4 w-4" />
                    Save Changes
                  </Button>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-6">
              <h3 className="mb-4 text-sm font-semibold text-foreground">API Access</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        type={showApiKey ? "text" : "password"}
                        value="nxops_sk_1234567890abcdef1234567890abcdef"
                        readOnly
                        className="pr-10 font-mono text-sm"
                      />
                      <button
                        onClick={() => setShowApiKey(!showApiKey)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <Button variant="outline" size="icon">
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Use this key to authenticate API requests. Keep it secret.
                  </p>
                </div>
                <Button variant="outline" size="sm">Regenerate Key</Button>
              </div>
            </div>
          </div>
        </div>)}

        {/* Team Tab */}
        {activeTab === "team" && (<div>
          <div className="space-y-6">
            <div className="rounded-lg border border-border bg-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">Team Members</h3>
                <Button size="sm" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Invite Member
                </Button>
              </div>

              <div className="overflow-hidden rounded-lg border border-border">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Member</th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Role</th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Last Active</th>
                      <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockTeamMembers.map((member, index) => (
                      <tr
                        key={member.id}
                        className={cn(
                          "border-b border-border last:border-0",
                          index % 2 === 0 ? "bg-transparent" : "bg-muted/10"
                        )}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary">
                              <User className="h-4 w-4 text-secondary-foreground" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-foreground">{member.name}</p>
                              <p className="text-xs text-muted-foreground">{member.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <RoleBadge role={member.role} />
                        </td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">{member.lastActive}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <Select defaultValue={member.role}>
                              <SelectTrigger className="h-8 w-[100px] text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="admin">Admin</SelectItem>
                                <SelectItem value="editor">Editor</SelectItem>
                                <SelectItem value="viewer">Viewer</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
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
          </div>
        </div>)}

        {/* SSH Keys Tab */}
        {activeTab === "ssh-keys" && (<div>
          <div className="space-y-6">
            <div className="rounded-lg border border-border bg-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">SSH Keys</h3>
                  <p className="text-xs text-muted-foreground">
                    Manage SSH keys for server authentication
                  </p>
                </div>
                <Button size="sm" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add SSH Key
                </Button>
              </div>

              <div className="space-y-3">
                {mockSSHKeys.map((key) => (
                  <div
                    key={key.id}
                    className="flex items-center justify-between rounded-lg border border-border p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                        <Key className="h-5 w-5 text-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{key.name}</p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {key.fingerprint.substring(0, 40)}...
                        </p>
                        <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                          <span>Added: {key.addedAt}</span>
                          {key.lastUsed && <span>Last used: {key.lastUsed}</span>}
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-3 rounded-lg border border-dashed border-border p-4">
                <Label htmlFor="new-key">Add New SSH Key</Label>
                <Textarea
                  id="new-key"
                  placeholder="Paste your public SSH key here (ssh-rsa AAAA... or ssh-ed25519 AAAA...)"
                  className="font-mono text-xs"
                  rows={3}
                />
                <div className="flex items-center gap-2">
                  <Input placeholder="Key name (e.g., My Laptop)" className="max-w-xs" />
                  <Button size="sm" className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Key
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>)}

        {/* Notifications Tab */}
        {activeTab === "notifications" && (<div>
          <div className="space-y-6">
            <div className="rounded-lg border border-border bg-card p-6">
              <h3 className="mb-4 text-sm font-semibold text-foreground">Notification Channels</h3>
              <div className="space-y-4">
                <NotificationRow
                  icon={Mail}
                  title="Email Notifications"
                  description="Receive alerts and reports via email"
                  defaultChecked={true}
                />
                <NotificationRow
                  icon={Smartphone}
                  title="Push Notifications"
                  description="Browser push notifications for critical alerts"
                  defaultChecked={true}
                />
                <NotificationRow
                  icon={Monitor}
                  title="Desktop Notifications"
                  description="System notifications when the app is open"
                  defaultChecked={false}
                />
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-6">
              <h3 className="mb-4 text-sm font-semibold text-foreground">Alert Preferences</h3>
              <div className="space-y-4">
                <NotificationRow
                  icon={Shield}
                  title="Security Alerts"
                  description="Failed login attempts, unauthorized access"
                  defaultChecked={true}
                />
                <NotificationRow
                  icon={Settings}
                  title="Server Status Changes"
                  description="Server goes offline, high resource usage"
                  defaultChecked={true}
                />
                <NotificationRow
                  icon={Globe}
                  title="Deploy Notifications"
                  description="Deployment started, completed, or failed"
                  defaultChecked={true}
                />
                <NotificationRow
                  icon={Key}
                  title="SSL Certificate Expiry"
                  description="Notify 30 days before certificate expires"
                  defaultChecked={true}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button className="gap-2">
                <Save className="h-4 w-4" />
                Save Preferences
              </Button>
            </div>
          </div>
        </div>)}

        {/* Security Tab */}
        {activeTab === "security" && (<div>
          <div className="space-y-6">
            <div className="rounded-lg border border-border bg-card p-6">
              <h3 className="mb-4 text-sm font-semibold text-foreground">Change Password</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="current-password">Current Password</Label>
                  <Input id="current-password" type="password" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-password">New Password</Label>
                  <Input id="new-password" type="password" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm New Password</Label>
                  <Input id="confirm-password" type="password" />
                </div>
                <Button size="sm">Update Password</Button>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-6">
              <h3 className="mb-4 text-sm font-semibold text-foreground">Two-Factor Authentication</h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-foreground">Status</p>
                  <p className="text-xs text-muted-foreground">
                    Add an extra layer of security to your account
                  </p>
                </div>
                <Badge variant="outline" className="bg-error/10 text-error border-error/20">
                  Disabled
                </Badge>
              </div>
              <Button variant="outline" size="sm" className="mt-4 gap-2">
                <Shield className="h-4 w-4" />
                Enable 2FA
              </Button>
            </div>

            <div className="rounded-lg border border-border bg-card p-6">
              <h3 className="mb-4 text-sm font-semibold text-foreground">Active Sessions</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-3">
                    <Monitor className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium text-foreground">Current Session</p>
                      <p className="text-xs text-muted-foreground">Chrome on Windows - 10.0.0.5</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-success/10 text-success border-success/20 text-xs">
                    Active
                  </Badge>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-3">
                    <Smartphone className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium text-foreground">Mobile App</p>
                      <p className="text-xs text-muted-foreground">iOS - Last active 2 hours ago</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="text-xs text-destructive hover:text-destructive">
                    Revoke
                  </Button>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6">
              <h3 className="mb-2 text-sm font-semibold text-destructive">Danger Zone</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                Permanently delete your account and all associated data.
              </p>
              <Button variant="destructive" size="sm">Delete Account</Button>
            </div>
          </div>
        </div>)}

        {/* Appearance Tab */}
        {activeTab === "appearance" && (<div>
          <div className="space-y-6">
            <div className="rounded-lg border border-border bg-card p-6">
              <h3 className="mb-4 text-sm font-semibold text-foreground">Theme</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <ThemeOption icon={Moon} label="Dark" description="Dark background" active={true} />
                <ThemeOption icon={Sun} label="Light" description="Light background" active={false} />
                <ThemeOption icon={Monitor} label="System" description="Follow OS setting" active={false} />
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-6">
              <h3 className="mb-4 text-sm font-semibold text-foreground">Display</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">Compact Mode</p>
                    <p className="text-xs text-muted-foreground">Reduce spacing and padding</p>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">Show Server IPs</p>
                    <p className="text-xs text-muted-foreground">Display IP addresses in server lists</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">Auto-refresh Dashboards</p>
                    <p className="text-xs text-muted-foreground">Refresh monitoring data every 30 seconds</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-6">
              <h3 className="mb-4 text-sm font-semibold text-foreground">Terminal</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Font Size</Label>
                  <Select defaultValue="14">
                    <SelectTrigger className="w-[120px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="12">12px</SelectItem>
                      <SelectItem value="13">13px</SelectItem>
                      <SelectItem value="14">14px</SelectItem>
                      <SelectItem value="16">16px</SelectItem>
                      <SelectItem value="18">18px</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Font Family</Label>
                  <Select defaultValue="geist-mono">
                    <SelectTrigger className="w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="geist-mono">Geist Mono</SelectItem>
                      <SelectItem value="jetbrains">JetBrains Mono</SelectItem>
                      <SelectItem value="fira">Fira Code</SelectItem>
                      <SelectItem value="cascadia">Cascadia Code</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button className="gap-2">
                <Save className="h-4 w-4" />
                Save Preferences
              </Button>
            </div>
          </div>
        </div>)}
        </div>
      </div>
    </DashboardShell>
  )
}

function NotificationRow({
  icon: Icon,
  title,
  description,
  defaultChecked,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  defaultChecked: boolean
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border p-4">
      <div className="flex items-center gap-3">
        <Icon className="h-5 w-5 text-muted-foreground" />
        <div>
          <p className="text-sm font-medium text-foreground">{title}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <Switch defaultChecked={defaultChecked} />
    </div>
  )
}

function RoleBadge({ role }: { role: TeamMember["role"] }) {
  const config = {
    admin: { label: "Admin", className: "bg-primary/10 text-primary border-primary/20" },
    editor: { label: "Editor", className: "bg-success/10 text-success border-success/20" },
    viewer: { label: "Viewer", className: "bg-muted text-muted-foreground border-border" },
  }
  const { label, className } = config[role]
  return (
    <Badge variant="outline" className={cn("text-xs font-medium", className)}>
      {label}
    </Badge>
  )
}

function ThemeOption({
  icon: Icon,
  label,
  description,
  active,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  description: string
  active: boolean
}) {
  return (
    <button
      className={cn(
        "relative flex flex-col items-center gap-2 rounded-lg border p-4 text-center transition-colors",
        active
          ? "border-primary bg-primary/5"
          : "border-border hover:border-muted-foreground/30"
      )}
    >
      {active && (
        <div className="absolute right-2 top-2">
          <Check className="h-4 w-4 text-primary" />
        </div>
      )}
      <Icon className={cn("h-6 w-6", active ? "text-primary" : "text-muted-foreground")} />
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </button>
  )
}
