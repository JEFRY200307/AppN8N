import type { StakeholderInput, StakeholderMactor, StakeholderRecord } from "@/types/ssm";

export function formatStakeholder(record: StakeholderRecord): StakeholderInput {
  return `${record.id} | ${record.rol} | ${record.tipo}`;
}

export function formatStakeholders(records: StakeholderRecord[]): StakeholderInput[] {
  return records.map(formatStakeholder);
}

export function parseStakeholder(line: string): StakeholderRecord | null {
  const parts = line.split("|").map((p) => p.trim());
  if (parts.length !== 3) return null;

  const [id, rol, tipoRaw] = parts;
  if (!id || !rol) return null;
  if (tipoRaw !== "Dominante" && tipoRaw !== "Dominado") return null;

  return { id, rol, tipo: tipoRaw as StakeholderMactor };
}

export function parseStakeholdersFromText(text: string): {
  records: StakeholderRecord[];
  errors: string[];
} {
  const records: StakeholderRecord[] = [];
  const errors: string[] = [];

  text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .forEach((line, index) => {
      const parsed = parseStakeholder(line);
      if (parsed) {
        records.push(parsed);
      } else {
        errors.push(`Línea ${index + 1}: formato inválido — "${line}"`);
      }
    });

  return { records, errors };
}

export function validateStakeholders(records: StakeholderRecord[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();

  if (records.length === 0) {
    errors.push("Agrega al menos un stakeholder.");
  }

  records.forEach((record, index) => {
    if (!record.id.trim()) {
      errors.push(`Fila ${index + 1}: ID vacío.`);
    }
    if (!record.rol.trim()) {
      errors.push(`Fila ${index + 1}: rol vacío.`);
    }
    const key = record.id.trim().toUpperCase();
    if (ids.has(key)) {
      errors.push(`ID duplicado: ${record.id}`);
    }
    ids.add(key);
  });

  return errors;
}

export function estimateDurationMinutes(count: number): { min: number; max: number } {
  const min = Math.max(1, Math.ceil(count * 0.25));
  const max = Math.max(2, Math.ceil(count * 0.5));
  return { min, max };
}
