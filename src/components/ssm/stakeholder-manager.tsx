"use client";

import { useCallback, useState } from "react";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { estimateDurationMinutes, validateStakeholders } from "@/lib/stakeholders";
import type { StakeholderMactor, StakeholderRecord } from "@/types/ssm";
import { DEFAULT_STAKEHOLDERS } from "@/types/ssm";

interface StakeholderManagerProps {
  stakeholders: StakeholderRecord[];
  onChange: (stakeholders: StakeholderRecord[]) => void;
}

const emptyForm: StakeholderRecord = {
  id: "",
  rol: "",
  tipo: "Dominante",
};

export function StakeholderManager({
  stakeholders,
  onChange,
}: StakeholderManagerProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [form, setForm] = useState<StakeholderRecord>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);

  const validationErrors = validateStakeholders(stakeholders);
  const duration = estimateDurationMinutes(stakeholders.length);

  const openAdd = () => {
    setEditIndex(null);
    setForm(emptyForm);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (index: number) => {
    setEditIndex(index);
    setForm({ ...stakeholders[index] });
    setFormError(null);
    setDialogOpen(true);
  };

  const saveForm = () => {
    const candidate =
      editIndex === null
        ? [...stakeholders, form]
        : stakeholders.map((s, i) => (i === editIndex ? form : s));

    const errors = validateStakeholders(candidate);
    if (errors.length > 0) {
      setFormError(errors[0]);
      return;
    }

    onChange(candidate);
    setDialogOpen(false);
  };

  const removeAt = (index: number) => {
    onChange(stakeholders.filter((_, i) => i !== index));
  };

  const restoreDefaults = () => {
    onChange([...DEFAULT_STAKEHOLDERS]);
  };

  const applyPaste = () => {
    const lines = pasteText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const parsed: StakeholderRecord[] = [];
    const errors: string[] = [];

    lines.forEach((line, index) => {
      const parts = line.split("|").map((p) => p.trim());
      if (parts.length !== 3) {
        errors.push(`Línea ${index + 1}: usa formato ID | Rol | Dominante`);
        return;
      }
      const [id, rol, tipo] = parts;
      if (tipo !== "Dominante" && tipo !== "Dominado") {
        errors.push(`Línea ${index + 1}: tipo debe ser Dominante o Dominado`);
        return;
      }
      parsed.push({ id, rol, tipo: tipo as StakeholderMactor });
    });

    if (errors.length > 0) {
      setFormError(errors.join(" · "));
      return;
    }

    onChange(parsed);
    setPasteOpen(false);
    setPasteText("");
    setFormError(null);
  };

  const badgeVariant = useCallback((tipo: StakeholderMactor) => {
    return tipo === "Dominante" ? "default" : "outline";
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">
            Stakeholders ({stakeholders.length})
          </h2>
          <p className="text-sm text-muted-foreground">
            Estimado fase 1: {duration.min}–{duration.max} min (≈{" "}
            {stakeholders.length} × SerpAPI + Analista)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={restoreDefaults}>
            Restaurar La Libertad ({DEFAULT_STAKEHOLDERS.length})
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setPasteOpen(true)}
          >
            <Upload className="mr-1 size-4" />
            Pegar lista
          </Button>
          <Button type="button" size="sm" onClick={openAdd}>
            <Plus className="mr-1 size-4" />
            Agregar
          </Button>
        </div>
      </div>

      {validationErrors.length > 0 && (
        <Alert variant="destructive">
          <AlertDescription>{validationErrors.join(" · ")}</AlertDescription>
        </Alert>
      )}

      {stakeholders.length > 30 && (
        <Alert>
          <AlertDescription>
            Más de 30 stakeholders: la corrida puede exceder el timeout del
            servidor (5–10 min en Vercel Pro).
          </AlertDescription>
        </Alert>
      )}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[140px]">ID</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead className="w-[120px]">Tipo</TableHead>
              <TableHead className="w-[100px] text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stakeholders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  Sin stakeholders. Agrega uno o restaura la lista de La Libertad.
                </TableCell>
              </TableRow>
            ) : (
              stakeholders.map((s, index) => (
                <TableRow key={`${s.id}-${index}`}>
                  <TableCell className="font-mono text-xs">{s.id}</TableCell>
                  <TableCell>{s.rol}</TableCell>
                  <TableCell>
                    <Badge variant={badgeVariant(s.tipo)}>{s.tipo}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => openEdit(index)}
                      aria-label={`Editar ${s.id}`}
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeAt(index)}
                      aria-label={`Eliminar ${s.id}`}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editIndex === null ? "Agregar stakeholder" : "Editar stakeholder"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="stakeholder-id">ID (código corto)</Label>
              <Input
                id="stakeholder-id"
                placeholder="GORE-PUNO"
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stakeholder-rol">Rol / descripción</Label>
              <Input
                id="stakeholder-rol"
                placeholder="Gobernador Regional de Puno"
                value={form.rol}
                onChange={(e) => setForm({ ...form, rol: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Tipo MACTOR</Label>
              <Select
                value={form.tipo}
                onValueChange={(v) =>
                  setForm({ ...form, tipo: v as StakeholderMactor })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Dominante">Dominante</SelectItem>
                  <SelectItem value="Dominado">Dominado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {formError && (
              <p className="text-sm text-destructive">{formError}</p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button type="button" onClick={saveForm}>
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={pasteOpen} onOpenChange={setPasteOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Pegar stakeholders</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Una línea por stakeholder:{" "}
            <code>ID | Rol | Dominante</code>
          </p>
          <textarea
            className="min-h-[200px] w-full rounded-md border bg-background p-3 font-mono text-sm"
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder="GORE-PUNO | Gobernador Regional de Puno | Dominante"
          />
          {formError && pasteOpen && (
            <p className="text-sm text-destructive">{formError}</p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setPasteOpen(false)}>
              Cancelar
            </Button>
            <Button type="button" onClick={applyPaste}>
              Importar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
