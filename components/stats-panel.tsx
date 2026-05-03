"use client"

import type { Category, Protocol } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  Tooltip,
} from "recharts"

interface StatsProps {
  stats: {
    byStatus: {
      open: number
      closed: number
      reserved: number
    }
    byCategory: Record<Category, number>
    byProtocol: Record<Protocol, number>
    total: number
  }
}

const STATUS_COLORS = {
  open: "#10b981",
  closed: "#71717a",
  reserved: "#f59e0b",
}

const CATEGORY_COLORS = [
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#f97316",
  "#eab308",
  "#22c55e",
]

const PROTOCOL_COLORS = {
  TCP: "#3b82f6",
  UDP: "#a855f7",
  "TCP/UDP": "#6366f1",
}

export function StatsPanel({ stats }: StatsProps) {
  const statusData = [
    { name: "Ouvert", value: stats.byStatus.open, color: STATUS_COLORS.open },
    { name: "Fermé", value: stats.byStatus.closed, color: STATUS_COLORS.closed },
    { name: "Réservé", value: stats.byStatus.reserved, color: STATUS_COLORS.reserved },
  ]

  const categoryData = Object.entries(stats.byCategory)
    .filter(([, count]) => count > 0)
    .map(([name, value], index) => ({
      name,
      value,
      color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
    }))

  const protocolData = Object.entries(stats.byProtocol)
    .filter(([, count]) => count > 0)
    .map(([name, value]) => ({
      name,
      value,
      color: PROTOCOL_COLORS[name as Protocol],
    }))

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {/* Status summary cards */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Résumé des statuts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-emerald-500" />
                <span className="text-sm">Ouverts</span>
              </div>
              <span className="text-2xl font-bold text-emerald-500">{stats.byStatus.open}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-zinc-500" />
                <span className="text-sm">Fermés</span>
              </div>
              <span className="text-2xl font-bold text-zinc-500">{stats.byStatus.closed}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-amber-500" />
                <span className="text-sm">Réservés</span>
              </div>
              <span className="text-2xl font-bold text-amber-500">{stats.byStatus.reserved}</span>
            </div>
            <div className="border-t border-border pt-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Total</span>
                <span className="text-2xl font-bold">{stats.total}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Par catégorie
          </CardTitle>
        </CardHeader>
        <CardContent>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={categoryData} layout="vertical" margin={{ left: 0, right: 10 }}>
                <XAxis type="number" hide />
                <YAxis 
                  type="category" 
                  dataKey="name" 
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  width={90}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    background: "hsl(var(--card))", 
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "6px",
                  }}
                  labelStyle={{ color: "hsl(var(--foreground))" }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[180px] items-center justify-center text-sm text-muted-foreground">
              Aucune donnée
            </div>
          )}
        </CardContent>
      </Card>

      {/* Protocol chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Par protocole
          </CardTitle>
        </CardHeader>
        <CardContent>
          {protocolData.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={180}>
                <PieChart>
                  <Pie
                    data={protocolData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {protocolData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      background: "hsl(var(--card))", 
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {protocolData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm">{item.name}</span>
                    <span className="ml-auto font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex h-[180px] items-center justify-center text-sm text-muted-foreground">
              Aucune donnée
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
