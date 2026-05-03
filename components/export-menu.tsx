"use client"

import type { Port } from "@/lib/types"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Download, FileJson, FileSpreadsheet } from "lucide-react"

interface ExportMenuProps {
  ports: Port[]
}

export function ExportMenu({ ports }: ExportMenuProps) {
  const exportCSV = () => {
    const headers = ["Port", "Port Fin", "Protocole", "Statut", "Catégorie", "Service", "Description", "URL", "Créé le", "Modifié le"]
    const rows = ports.map((port) => [
      port.port,
      port.portEnd || "",
      port.protocol,
      port.status,
      port.category,
      port.service,
      `"${port.description.replace(/"/g, '""')}"`,
      port.url,
      port.createdAt,
      port.updatedAt,
    ])

    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n")
    downloadFile(csvContent, "ports-export.csv", "text/csv")
  }

  const exportJSON = () => {
    const jsonContent = JSON.stringify(ports, null, 2)
    downloadFile(jsonContent, "ports-export.json", "application/json")
  }

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type: `${type};charset=utf-8;` })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(link.href)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="mr-2 h-4 w-4" />
          Exporter
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={exportCSV}>
          <FileSpreadsheet className="mr-2 h-4 w-4" />
          Exporter en CSV
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportJSON}>
          <FileJson className="mr-2 h-4 w-4" />
          Exporter en JSON
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
