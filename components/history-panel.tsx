"use client"

import { useAuditLogs } from "@/hooks/use-ports"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Trash2, Plus, Pencil, Trash } from "lucide-react"

const actionIcons = {
  create: Plus,
  update: Pencil,
  delete: Trash,
}

const actionColors = {
  create: "text-emerald-500 bg-emerald-500/10",
  update: "text-blue-500 bg-blue-500/10",
  delete: "text-red-500 bg-red-500/10",
}

const actionLabels = {
  create: "Création",
  update: "Modification",
  delete: "Suppression",
}

export function HistoryPanel() {
  const { logs, clearLogs } = useAuditLogs()

  const formatDate = (isoString: string) => {
    const date = new Date(isoString)
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Historique des modifications
        </CardTitle>
        {logs.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearLogs} className="h-8 text-xs">
            <Trash2 className="mr-1 h-3 w-3" />
            Effacer
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {logs.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            Aucune modification enregistrée
          </div>
        ) : (
          <ScrollArea className="h-[300px] pr-4">
            <div className="space-y-3">
              {logs.map((log) => {
                const Icon = actionIcons[log.action]
                return (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 rounded-lg border border-border bg-muted/30 p-3"
                  >
                    <div className={`rounded-md p-1.5 ${actionColors[log.action]}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{actionLabels[log.action]}</span>
                        <span className="font-mono text-xs text-muted-foreground">
                          Port {log.portNumber}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground truncate">
                        {log.changes}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground/70">
                        {formatDate(log.timestamp)}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
