export type Protocol = "TCP" | "UDP" | "TCP/UDP"
export type Status = "Ouvert" | "Fermé" | "Réservé"
export type Category = "Services privés" | "Apps web" | "Gaming" | "Services publics" | "Réservé" | "Système"

export interface Port {
  port: number
  portEnd?: number // For port ranges like 6000-6999
  protocol: Protocol
  status: Status
  category: Category
  service: string
  description: string
  url: string
  createdAt: string
  updatedAt: string
}

export interface AuditLog {
  id: string
  action: "create" | "update" | "delete"
  portNumber: number
  changes: string
  timestamp: string
}

export interface PortFormData {
  port: string
  portEnd?: string
  protocol: Protocol
  status: Status
  category: Category
  service: string
  description: string
  url: string
}

export interface FilterState {
  status: Status | "all"
  category: Category | "all"
  protocol: Protocol | "all"
  search: string
  portRangeStart: string
  portRangeEnd: string
}
