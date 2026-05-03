"use client"

import { useState, useMemo } from "react"
import { usePorts } from "@/hooks/use-ports"
import type { Port, FilterState, Status, Category, Protocol } from "@/lib/types"
import { PortTable } from "@/components/port-table"
import { PortFilters } from "@/components/port-filters"
import { PortDialog } from "@/components/port-dialog"
import { StatsPanel } from "@/components/stats-panel"
import { ExportMenu } from "@/components/export-menu"
import { HistoryPanel } from "@/components/history-panel"
import { Button } from "@/components/ui/button"
import { Plus, Server, BarChart3, History } from "lucide-react"

export function PortManager() {
  const { ports, addPort, updatePort, deletePort, portExists } = usePorts()
  const [selectedPort, setSelectedPort] = useState<Port | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [showStats, setShowStats] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [filters, setFilters] = useState<FilterState>({
    status: "all",
    category: "all",
    protocol: "all",
    search: "",
    portRangeStart: "",
    portRangeEnd: "",
  })

  const filteredPorts = useMemo(() => {
    return ports.filter((port) => {
      // Status filter
      if (filters.status !== "all" && port.status !== filters.status) return false
      
      // Category filter
      if (filters.category !== "all" && port.category !== filters.category) return false
      
      // Protocol filter
      if (filters.protocol !== "all" && port.protocol !== filters.protocol) return false
      
      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase()
        const matchesPort = port.port.toString().includes(filters.search)
        const matchesService = port.service.toLowerCase().includes(searchLower)
        const matchesDescription = port.description.toLowerCase().includes(searchLower)
        if (!matchesPort && !matchesService && !matchesDescription) return false
      }
      
      // Port range filter
      if (filters.portRangeStart || filters.portRangeEnd) {
        const start = filters.portRangeStart ? parseInt(filters.portRangeStart) : 0
        const end = filters.portRangeEnd ? parseInt(filters.portRangeEnd) : 65535
        const portEnd = port.portEnd || port.port
        if (port.port > end || portEnd < start) return false
      }
      
      return true
    })
  }, [ports, filters])

  const handleAddPort = () => {
    setSelectedPort(null)
    setIsEditing(false)
    setIsDialogOpen(true)
  }

  const handleEditPort = (port: Port) => {
    setSelectedPort(port)
    setIsEditing(true)
    setIsDialogOpen(true)
  }

  const handleSavePort = (portData: Port) => {
    if (isEditing && selectedPort) {
      updatePort(selectedPort.port, { ...portData, updatedAt: new Date().toISOString() })
    } else {
      addPort({ ...portData, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
    }
    setIsDialogOpen(false)
    setSelectedPort(null)
  }

  const handleDeletePort = (portNumber: number) => {
    deletePort(portNumber)
  }

  const stats = useMemo(() => {
    const byStatus = {
      open: ports.filter((p) => p.status === "Ouvert").length,
      closed: ports.filter((p) => p.status === "Fermé").length,
      reserved: ports.filter((p) => p.status === "Réservé").length,
    }
    
    const byCategory = ports.reduce((acc, port) => {
      acc[port.category] = (acc[port.category] || 0) + 1
      return acc
    }, {} as Record<Category, number>)
    
    const byProtocol = ports.reduce((acc, port) => {
      acc[port.protocol] = (acc[port.protocol] || 0) + 1
      return acc
    }, {} as Record<Protocol, number>)
    
    return { byStatus, byCategory, byProtocol, total: ports.length }
  }, [ports])

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Server className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">Gestionnaire de Ports</h1>
                <p className="text-sm text-muted-foreground">{ports.length} ports configurés</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant={showStats ? "secondary" : "outline"}
                size="sm"
                onClick={() => { setShowStats(!showStats); setShowHistory(false); }}
              >
                <BarChart3 className="mr-2 h-4 w-4" />
                Statistiques
              </Button>
              <Button
                variant={showHistory ? "secondary" : "outline"}
                size="sm"
                onClick={() => { setShowHistory(!showHistory); setShowStats(false); }}
              >
                <History className="mr-2 h-4 w-4" />
                Historique
              </Button>
              <ExportMenu ports={filteredPorts} />
              <Button onClick={handleAddPort} size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Ajouter un port
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {showStats && (
          <div className="mb-6">
            <StatsPanel stats={stats} />
          </div>
        )}

        {showHistory && (
          <div className="mb-6">
            <HistoryPanel />
          </div>
        )}

        <div className="mb-6">
          <PortFilters filters={filters} onFiltersChange={setFilters} />
        </div>

        <PortTable
          ports={filteredPorts}
          onEdit={handleEditPort}
          onDelete={handleDeletePort}
        />

        <PortDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          port={selectedPort}
          isEditing={isEditing}
          onSave={handleSavePort}
          portExists={portExists}
        />
      </main>
    </div>
  )
}
