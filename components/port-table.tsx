"use client"

import { useState, useMemo } from "react"
import type { Port } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  Pencil, 
  Trash2, 
  Copy, 
  Check,
  ExternalLink
} from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface PortTableProps {
  ports: Port[]
  onEdit: (port: Port) => void
  onDelete: (portNumber: number) => void
}

type SortKey = "port" | "protocol" | "status" | "service" | "category"
type SortDirection = "asc" | "desc"

const statusColors = {
  Ouvert: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  Fermé: "bg-zinc-500/20 text-zinc-400 border-zinc-500/30",
  Réservé: "bg-amber-500/20 text-amber-400 border-amber-500/30",
}

const statusDots = {
  Ouvert: "bg-emerald-500",
  Fermé: "bg-zinc-500",
  Réservé: "bg-amber-500",
}

const protocolColors = {
  TCP: "bg-blue-500/20 text-blue-400",
  UDP: "bg-purple-500/20 text-purple-400",
  "TCP/UDP": "bg-indigo-500/20 text-indigo-400",
}

export function PortTable({ ports, onEdit, onDelete }: PortTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("port")
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc")
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<Port | null>(null)

  const sortedPorts = useMemo(() => {
    return [...ports].sort((a, b) => {
      let comparison = 0
      switch (sortKey) {
        case "port":
          comparison = a.port - b.port
          break
        case "protocol":
          comparison = a.protocol.localeCompare(b.protocol)
          break
        case "status":
          comparison = a.status.localeCompare(b.status)
          break
        case "service":
          comparison = a.service.localeCompare(b.service)
          break
        case "category":
          comparison = a.category.localeCompare(b.category)
          break
      }
      return sortDirection === "asc" ? comparison : -comparison
    })
  }, [ports, sortKey, sortDirection])

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortKey(key)
      setSortDirection("asc")
    }
  }

  const copyToClipboard = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      setCopiedUrl(url)
      setTimeout(() => setCopiedUrl(null), 2000)
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }

  const SortHeader = ({ label, sortKeyName }: { label: string; sortKeyName: SortKey }) => (
    <button
      onClick={() => handleSort(sortKeyName)}
      className="flex items-center gap-1 font-medium text-muted-foreground hover:text-foreground transition-colors"
    >
      {label}
      {sortKey === sortKeyName ? (
        sortDirection === "asc" ? (
          <ArrowUp className="h-4 w-4" />
        ) : (
          <ArrowDown className="h-4 w-4" />
        )
      ) : (
        <ArrowUpDown className="h-4 w-4 opacity-50" />
      )}
    </button>
  )

  const formatPortDisplay = (port: Port) => {
    if (port.portEnd && port.portEnd !== port.port) {
      return `${port.port}-${port.portEnd}`
    }
    return port.port.toString()
  }

  if (ports.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-12 text-center">
        <p className="text-muted-foreground">Aucun port trouvé avec ces filtres.</p>
      </div>
    )
  }

  return (
    <>
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left text-sm">
                  <SortHeader label="Port" sortKeyName="port" />
                </th>
                <th className="px-4 py-3 text-left text-sm">
                  <SortHeader label="Protocole" sortKeyName="protocol" />
                </th>
                <th className="px-4 py-3 text-left text-sm">
                  <SortHeader label="Statut" sortKeyName="status" />
                </th>
                <th className="px-4 py-3 text-left text-sm">
                  <SortHeader label="Service" sortKeyName="service" />
                </th>
                <th className="px-4 py-3 text-left text-sm">
                  <SortHeader label="Catégorie" sortKeyName="category" />
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                  URL
                </th>
                <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedPorts.map((port) => (
                <tr
                  key={port.port}
                  className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <span className="font-mono text-sm font-semibold text-foreground">
                      {formatPortDisplay(port)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${protocolColors[port.protocol]}`}>
                      {port.protocol}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium ${statusColors[port.status]}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${statusDots[port.status]}`} />
                      {port.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <span className="text-sm font-medium text-foreground">{port.service}</span>
                      {port.description && (
                        <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                          {port.description}
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-muted-foreground">{port.category}</span>
                  </td>
                  <td className="px-4 py-3">
                    {port.url ? (
                      <div className="flex items-center gap-1">
                        <a
                          href={port.url.startsWith("http") ? port.url : `https://${port.url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-400 hover:text-blue-300 hover:underline truncate max-w-[150px] inline-flex items-center gap-1"
                        >
                          {port.url}
                          <ExternalLink className="h-3 w-3 flex-shrink-0" />
                        </a>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => copyToClipboard(port.url)}
                        >
                          {copiedUrl === port.url ? (
                            <Check className="h-3 w-3 text-emerald-500" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </Button>
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground/50">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => onEdit(port)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => setDeleteConfirm(port)}
                      >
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

      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer le port {deleteConfirm?.port} ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Le port {deleteConfirm?.port} ({deleteConfirm?.service}) sera définitivement supprimé.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleteConfirm) {
                  onDelete(deleteConfirm.port)
                  setDeleteConfirm(null)
                }
              }}
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
