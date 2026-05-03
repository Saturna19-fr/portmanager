"use client"

import type { FilterState, Status, Category, Protocol } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search, X, Filter } from "lucide-react"
import { useState } from "react"

interface PortFiltersProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
}

const statuses: Status[] = ["Ouvert", "Fermé", "Réservé"]
const categories: Category[] = ["Services privés", "Apps web", "Gaming", "Services publics", "Réservé", "Système"]
const protocols: Protocol[] = ["TCP", "UDP", "TCP/UDP"]

export function PortFilters({ filters, onFiltersChange }: PortFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)

  const updateFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const clearFilters = () => {
    onFiltersChange({
      status: "all",
      category: "all",
      protocol: "all",
      search: "",
      portRangeStart: "",
      portRangeEnd: "",
    })
  }

  const hasActiveFilters =
    filters.status !== "all" ||
    filters.category !== "all" ||
    filters.protocol !== "all" ||
    filters.search !== "" ||
    filters.portRangeStart !== "" ||
    filters.portRangeEnd !== ""

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        {/* Search */}
        <div className="flex-1">
          <Label htmlFor="search" className="sr-only">Rechercher</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Rechercher par port, service ou description..."
              value={filters.search}
              onChange={(e) => updateFilter("search", e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {/* Quick filters */}
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={filters.status}
            onValueChange={(value) => updateFilter("status", value as Status | "all")}
          >
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous statuts</SelectItem>
              {statuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.category}
            onValueChange={(value) => updateFilter("category", value as Category | "all")}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Catégorie" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes catégories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.protocol}
            onValueChange={(value) => updateFilter("protocol", value as Protocol | "all")}
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Protocole" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              {protocols.map((protocol) => (
                <SelectItem key={protocol} value={protocol}>
                  {protocol}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="icon"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={showAdvanced ? "bg-secondary" : ""}
          >
            <Filter className="h-4 w-4" />
          </Button>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="mr-1 h-4 w-4" />
              Effacer
            </Button>
          )}
        </div>
      </div>

      {/* Advanced filters */}
      {showAdvanced && (
        <div className="rounded-lg border border-border bg-card p-4">
          <h3 className="mb-3 text-sm font-medium text-foreground">Filtres avancés</h3>
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="portRangeStart" className="text-xs text-muted-foreground">
                Plage de ports
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="portRangeStart"
                  type="number"
                  placeholder="De"
                  min={0}
                  max={65535}
                  value={filters.portRangeStart}
                  onChange={(e) => updateFilter("portRangeStart", e.target.value)}
                  className="w-24"
                />
                <span className="text-muted-foreground">-</span>
                <Input
                  id="portRangeEnd"
                  type="number"
                  placeholder="À"
                  min={0}
                  max={65535}
                  value={filters.portRangeEnd}
                  onChange={(e) => updateFilter("portRangeEnd", e.target.value)}
                  className="w-24"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
