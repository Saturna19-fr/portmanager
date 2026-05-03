"use client"

import { useEffect, useState } from "react"
import type { Port, PortFormData, Status, Category, Protocol } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface PortDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  port: Port | null
  isEditing: boolean
  onSave: (port: Port) => void
  portExists: (portNumber: number) => boolean
}

const statuses: Status[] = ["Ouvert", "Fermé", "Réservé"]
const categories: Category[] = ["Services privés", "Apps web", "Gaming", "Services publics", "Réservé", "Système"]
const protocols: Protocol[] = ["TCP", "UDP", "TCP/UDP"]

const initialFormData: PortFormData = {
  port: "",
  portEnd: "",
  protocol: "TCP",
  status: "Fermé",
  category: "Services privés",
  service: "",
  description: "",
  url: "",
}

export function PortDialog({
  open,
  onOpenChange,
  port,
  isEditing,
  onSave,
  portExists,
}: PortDialogProps) {
  const [formData, setFormData] = useState<PortFormData>(initialFormData)
  const [errors, setErrors] = useState<Partial<Record<keyof PortFormData, string>>>({})
  const [isRange, setIsRange] = useState(false)

  useEffect(() => {
    if (open) {
      if (port) {
        setFormData({
          port: port.port.toString(),
          portEnd: port.portEnd?.toString() || "",
          protocol: port.protocol,
          status: port.status,
          category: port.category,
          service: port.service,
          description: port.description,
          url: port.url,
        })
        setIsRange(!!port.portEnd && port.portEnd !== port.port)
      } else {
        setFormData(initialFormData)
        setIsRange(false)
      }
      setErrors({})
    }
  }, [open, port])

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof PortFormData, string>> = {}

    const portNum = parseInt(formData.port)
    if (!formData.port || isNaN(portNum)) {
      newErrors.port = "Le port est requis"
    } else if (portNum < 0 || portNum > 65535) {
      newErrors.port = "Le port doit être entre 0 et 65535"
    } else if (!isEditing && portExists(portNum)) {
      newErrors.port = "Ce port existe déjà"
    }

    if (isRange && formData.portEnd) {
      const portEndNum = parseInt(formData.portEnd)
      if (isNaN(portEndNum)) {
        newErrors.portEnd = "Port de fin invalide"
      } else if (portEndNum < 0 || portEndNum > 65535) {
        newErrors.portEnd = "Le port doit être entre 0 et 65535"
      } else if (portEndNum <= portNum) {
        newErrors.portEnd = "Le port de fin doit être supérieur au port de début"
      }
    }

    if (!formData.service.trim()) {
      newErrors.service = "Le nom du service est requis"
    }

    if (formData.status === "Ouvert" && !formData.url.trim()) {
      // URL is optional even for open ports
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    const portData: Port = {
      port: parseInt(formData.port),
      portEnd: isRange && formData.portEnd ? parseInt(formData.portEnd) : undefined,
      protocol: formData.protocol,
      status: formData.status,
      category: formData.category,
      service: formData.service.trim(),
      description: formData.description.trim(),
      url: formData.url.trim(),
      createdAt: port?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    onSave(portData)
  }

  const updateField = <K extends keyof PortFormData>(key: K, value: PortFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{isEditing ? "Modifier le port" : "Ajouter un port"}</DialogTitle>
            <DialogDescription>
              {isEditing
                ? "Modifiez les informations du port ci-dessous."
                : "Remplissez les informations pour ajouter un nouveau port."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Port number */}
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="port">
                  Port {isRange ? "(plage)" : ""} <span className="text-destructive">*</span>
                </Label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={isRange}
                    onChange={(e) => setIsRange(e.target.checked)}
                    className="rounded border-input"
                    disabled={isEditing}
                  />
                  Plage de ports
                </label>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  id="port"
                  type="number"
                  placeholder="Ex: 8080"
                  min={0}
                  max={65535}
                  value={formData.port}
                  onChange={(e) => updateField("port", e.target.value)}
                  disabled={isEditing}
                  className={errors.port ? "border-destructive" : ""}
                />
                {isRange && (
                  <>
                    <span className="text-muted-foreground">-</span>
                    <Input
                      id="portEnd"
                      type="number"
                      placeholder="Ex: 8090"
                      min={0}
                      max={65535}
                      value={formData.portEnd}
                      onChange={(e) => updateField("portEnd", e.target.value)}
                      disabled={isEditing}
                      className={errors.portEnd ? "border-destructive" : ""}
                    />
                  </>
                )}
              </div>
              {errors.port && <p className="text-xs text-destructive">{errors.port}</p>}
              {errors.portEnd && <p className="text-xs text-destructive">{errors.portEnd}</p>}
            </div>

            {/* Protocol & Status */}
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="protocol">Protocole</Label>
                <Select
                  value={formData.protocol}
                  onValueChange={(value) => updateField("protocol", value as Protocol)}
                >
                  <SelectTrigger id="protocol">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {protocols.map((protocol) => (
                      <SelectItem key={protocol} value={protocol}>
                        {protocol}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="status">Statut</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => updateField("status", value as Status)}
                >
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Category */}
            <div className="grid gap-2">
              <Label htmlFor="category">Catégorie</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => updateField("category", value as Category)}
              >
                <SelectTrigger id="category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Service name */}
            <div className="grid gap-2">
              <Label htmlFor="service">
                Service / Nom <span className="text-destructive">*</span>
              </Label>
              <Input
                id="service"
                placeholder="Ex: PostgreSQL, Jellyfin, FiveM"
                value={formData.service}
                onChange={(e) => updateField("service", e.target.value)}
                className={errors.service ? "border-destructive" : ""}
              />
              {errors.service && <p className="text-xs text-destructive">{errors.service}</p>}
            </div>

            {/* Description */}
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Commentaires détaillés sur l'utilisation du port..."
                value={formData.description}
                onChange={(e) => updateField("description", e.target.value)}
                rows={2}
              />
            </div>

            {/* URL */}
            <div className="grid gap-2">
              <Label htmlFor="url">
                URL Publique
                {formData.status === "Ouvert" && (
                  <span className="ml-1 text-xs text-muted-foreground">(optionnel)</span>
                )}
              </Label>
              <Input
                id="url"
                placeholder="Ex: jellyfin.mondomaine.com"
                value={formData.url}
                onChange={(e) => updateField("url", e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit">{isEditing ? "Sauvegarder" : "Ajouter"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
