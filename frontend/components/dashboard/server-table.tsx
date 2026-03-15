"use client"

import { MoreHorizontal, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { StatusDot } from "./status-badge"

interface Server {
  id: string
  name: string
  ip: string
  status: "online" | "offline" | "warning"
  cpu: number
  memory: number
  disk: number
  location: string
}

interface ServerTableProps {
  servers: Server[]
  onSelect?: (server: Server) => void
}

export function ServerTable({ servers, onSelect }: ServerTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Server
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Status
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              CPU
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Memory
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Disk
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Location
            </th>
            <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {servers.map((server, index) => (
            <tr
              key={server.id}
              className={`border-b border-border transition-colors hover:bg-muted/30 cursor-pointer ${
                index % 2 === 0 ? "bg-transparent" : "bg-muted/10"
              }`}
              onClick={() => onSelect?.(server)}
            >
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div>
                    <p className="font-medium text-foreground">{server.name}</p>
                    <p className="text-xs text-muted-foreground">{server.ip}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <StatusDot status={server.status} />
                  <span className="text-sm capitalize text-foreground">
                    {server.status}
                  </span>
                </div>
              </td>
              <td className="px-4 py-3">
                <UsageBar value={server.cpu} />
              </td>
              <td className="px-4 py-3">
                <UsageBar value={server.memory} />
              </td>
              <td className="px-4 py-3">
                <UsageBar value={server.disk} />
              </td>
              <td className="px-4 py-3 text-sm text-muted-foreground">
                {server.location}
              </td>
              <td className="px-4 py-3 text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">Open menu</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Connect
                    </DropdownMenuItem>
                    <DropdownMenuItem>View Details</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive">
                      Remove Server
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function UsageBar({ value }: { value: number }) {
  const getColor = (val: number) => {
    if (val >= 90) return "bg-error"
    if (val >= 70) return "bg-warning"
    return "bg-success"
  }

  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-secondary">
        <div
          className={`h-full rounded-full ${getColor(value)}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-xs text-muted-foreground">{value}%</span>
    </div>
  )
}
