export interface StakeholderAnalysis {
  stakeholder_id: string;
  stakeholder_rol: string;
  tipo_mactor: "Dominante" | "Dominado";
  weltanschauung_problematica: string;
  sistema_relevante_problematico: string;
  catwoe_problematico: {
    C: string;
    A: string;
    T: string;
    W: string;
    O: string;
    E: string;
  };
  modelo_conceptual_fallas: string[];
  fuentes_noticias: string[];
}

export interface ValidationRow {
  N: number;
  actividad: string;
  existe_en_modelo_confirmado: "Si" | "No";
  quien_lo_hace: string;
  como_se_hace: string;
  indicadores: {
    eficiencia: string;
    eficacia: string;
    etica: string;
    efectividad: string;
  };
  culturalmente_aceptable: string;
  sistemicamente_factible: string;
  comentario: string;
  valido: "Si" | "No";
}

export interface SSMFinalModel {
  nombre_sistema_problematico: string;
  descripcion: string;
  fallas_validadas_persistentes: string[];
  fallas_descartadas: Array<{ falla: string; motivo_descarte: string }>;
  gravedad_global: "critico" | "severo" | "moderado";
  indicadores_globales_problematicos: {
    eficiencia_destructiva: string;
    eficacia_perpetuadora: string;
    violacion_etica: string;
    efectividad_de_largo_plazo: string;
  };
  mapeo_fallas_por_subsistema: {
    S1_1_mineria: string[];
    S1_2_desarrollo_social: string[];
    S1_3_agricultura: string[];
    S1_4_infraestructura: string[];
    S1_5_salud: string[];
    S1_6_educacion: string[];
  };
  puntos_intervencion_recomendados: Array<{
    falla: string;
    razon: string;
    prioridad: "alta" | "media" | "baja";
  }>;
  alineacion_ODS: string[];
  estado: string;
}

export interface SSMWebhookResponse {
  status: "completado" | "error";
  modelo_final: SSMFinalModel;
  modelo_confirmado: Record<string, unknown>;
  tabla_validacion: {
    tabla_validacion: ValidationRow[];
    resumen: Record<string, number>;
  };
  catwoe_meta: Record<string, unknown>;
  modelo_tentativo: Record<string, unknown>;
  stakeholders_analizados: StakeholderAnalysis[];
}

/** Body POST → webhook ssm-analisis-individual */
export interface SSMAnalisisIndividualRequest {
  case_context?: string;
  stakeholders: string[];
}

/** Body POST → webhook ssm-sintesis-colectiva */
export interface SSMSintesisColectivaRequest {
  case_context?: string;
  /** Respuesta completa de fase 1 (n8n puede leer stakeholders_analizados u otros campos) */
  fase1_result: Record<string, unknown>;
}

export type StakeholderMactor = "Dominante" | "Dominado";

export interface StakeholderRecord {
  id: string;
  rol: string;
  tipo: StakeholderMactor;
}

/** Formato pipe enviado a n8n: "ID | Rol | Tipo" */
export type StakeholderInput = string;

export {
  LA_LIBERTAD_CASE_CONTEXT as DEFAULT_CASE_CONTEXT,
  buildDefaultStakeholders,
} from "@/data/la-libertad-defaults";

import { buildDefaultStakeholders } from "@/data/la-libertad-defaults";

export const DEFAULT_STAKEHOLDERS: StakeholderRecord[] =
  buildDefaultStakeholders();

export const STORAGE_KEYS = {
  caseContext: "ssm:case_context:v3",
  stakeholders: "ssm:stakeholders:v3",
} as const;
