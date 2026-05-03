"use client"

import useSWR, { mutate } from "swr"
import type { Port, AuditLog } from "@/lib/types"
import { initialPorts } from "@/lib/initial-data"

const PORTS_KEY = "ports-manager-data"
const AUDIT_KEY = "ports-manager-audit"

function getStoredPorts(): Port[] {
  if (typeof window === "undefined") return initialPorts
  const stored = localStorage.getItem(PORTS_KEY)
  if (!stored) {
    localStorage.setItem(PORTS_KEY, JSON.stringify(initialPorts))
    return initialPorts
  }
  return JSON.parse(stored)
}

function getStoredAuditLogs(): AuditLog[] {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(AUDIT_KEY)
  return stored ? JSON.parse(stored) : []
}

function savePorts(ports: Port[]) {
  localStorage.setItem(PORTS_KEY, JSON.stringify(ports))
}

function saveAuditLogs(logs: AuditLog[]) {
  localStorage.setItem(AUDIT_KEY, JSON.stringify(logs))
}

function addAuditLog(action: AuditLog["action"], portNumber: number, changes: string) {
  const logs = getStoredAuditLogs()
  const newLog: AuditLog = {
    id: crypto.randomUUID(),
    action,
    portNumber,
    changes,
    timestamp: new Date().toISOString(),
  }
  logs.unshift(newLog)
  // Keep only last 100 logs
  saveAuditLogs(logs.slice(0, 100))
  mutate("audit-logs")
}

export function usePorts() {
  const { data: ports = [], isLoading } = useSWR<Port[]>("ports", getStoredPorts, {
    fallbackData: initialPorts,
    revalidateOnFocus: false,
  })

  const addPort = (port: Port) => {
    const newPorts = [...ports, port]
    savePorts(newPorts)
    addAuditLog("create", port.port, `Port ${port.port} créé (${port.service})`)
    mutate("ports", newPorts, false)
  }

  const updatePort = (portNumber: number, updatedPort: Port) => {
    const oldPort = ports.find((p) => p.port === portNumber)
    const newPorts = ports.map((p) => (p.port === portNumber ? updatedPort : p))
    savePorts(newPorts)
    
    const changes: string[] = []
    if (oldPort) {
      if (oldPort.status !== updatedPort.status) changes.push(`Statut: ${oldPort.status} → ${updatedPort.status}`)
      if (oldPort.service !== updatedPort.service) changes.push(`Service: ${oldPort.service} → ${updatedPort.service}`)
      if (oldPort.url !== updatedPort.url) changes.push(`URL: ${oldPort.url || "(vide)"} → ${updatedPort.url || "(vide)"}`)
      if (oldPort.category !== updatedPort.category) changes.push(`Catégorie: ${oldPort.category} → ${updatedPort.category}`)
    }
    
    addAuditLog("update", portNumber, changes.length > 0 ? changes.join(", ") : "Modifications mineures")
    mutate("ports", newPorts, false)
  }

  const deletePort = (portNumber: number) => {
    const port = ports.find((p) => p.port === portNumber)
    const newPorts = ports.filter((p) => p.port !== portNumber)
    savePorts(newPorts)
    addAuditLog("delete", portNumber, `Port ${portNumber} supprimé${port ? ` (${port.service})` : ""}`)
    mutate("ports", newPorts, false)
  }

  const portExists = (portNumber: number) => {
    return ports.some((p) => p.port === portNumber)
  }

  return {
    ports,
    isLoading,
    addPort,
    updatePort,
    deletePort,
    portExists,
  }
}

export function useAuditLogs() {
  const { data: logs = [] } = useSWR<AuditLog[]>("audit-logs", getStoredAuditLogs, {
    fallbackData: [],
    revalidateOnFocus: false,
  })

  const clearLogs = () => {
    saveAuditLogs([])
    mutate("audit-logs", [], false)
  }

  return { logs, clearLogs }
}
