import type { StakeholderRecord } from "@/types/ssm";
import { parseStakeholder } from "@/lib/stakeholders";

export const LA_LIBERTAD_CASE_CONTEXT =
  "Caso de estudio: REGION LA LIBERTAD (PERU), horizonte 2020-2040. SCDM en MUNDO 2 (problematico, no solucionista). Problematicas: mineria formal e informal en Pataz, Proyecto Chavimochic Etapa III, anemia y malnutricion infantil, criminalidad Los Pulpos y Rayo Rojo, fenomeno El Nino costero, precio internacional del oro, brechas en salud educacion agua desague y telecomunicaciones rurales, informalidad y pesca artesanal vs industrial. Analizar como las actividades humanas SOSTIENEN el problema usando verbos negativos (incrementar, agudizar, perpetuar, postergar, normalizar, invisibilizar, cronificar).";

export const LA_LIBERTAD_STAKEHOLDER_LINES = [
  "GORE-LL | Gobernador Regional Cesar Acuna Peralta | Dominante",
  "MINEM | Ministro de Energia y Minas | Dominante",
  "GREMH | Gerente Regional de Energia y Minas | Dominante",
  "PECH | Director del Proyecto Chavimochic | Dominante",
  "MININTER | Ministro del Interior | Dominante",
  "MEF | Ministro de Economia y Finanzas | Dominante",
  "MINEDU | Ministro de Educacion | Dominante",
  "GRELL | Gerente Regional de Educacion La Libertad | Dominante",
  "UGEL-PAT | Director de UGEL Pataz | Dominante",
  "GERESA | Gerente Regional de Salud La Libertad | Dominante",
  "MIDIS | Ministro de Desarrollo e Inclusion Social | Dominante",
  "MINAM | Ministro del Ambiente | Dominante",
  "SEDALIB | Gerente General SEDALIB SA agua y desague | Dominante",
  "GRTC | Gerente Regional de Transportes | Dominante",
  "MTC-PRO | Director PRONATEL telecomunicaciones rurales | Dominante",
  "SUNAT-LL | Intendente Regional SUNAT La Libertad | Dominante",
  "PROINV | Director PROINVERSION | Dominante",
  "CONTRA-LL | Jefe Regional Contraloria La Libertad | Dominante",
  "GERCETUR | Gerente Regional de Turismo | Dominante",
  "DDC-LL | Director Desconcentrado de Cultura La Libertad | Dominante",
  "IMARPE | Jefe Regional IMARPE | Dominante",
  "SUTRAN-LL | Jefe Regional SUTRAN | Dominante",
  "PRONIED | Jefe Regional PRONIED infraestructura educativa | Dominante",
  "H-BELEN | Director del Hospital Belen de Trujillo | Dominante",
  "CENARES | Director CENARES medicamentos | Dominante",
  "OSINERG | Jefe Regional OSINERGMIN | Dominante",
  "GRAMB | Gerente Regional del Ambiente La Libertad | Dominante",
  "S-URGENT | Gerente de Defensa Nacional del GORE | Dominante",
  "ORO-INT | Precio Internacional del Oro variable exogena | Dominante",
  "FEN-LL | Fenomeno El Nino Costero variable exogena | Dominante",
  "REINFO | Registro Integral de Formalizacion Minera | Dominante",
  "CHAVI-III | Proyecto Chavimochic Etapa III | Dominante",
  "B-ANEMIA | Brecha de Anemia y Malnutricion | Dominante",
  "PULPOS-L | Lider de Los Pulpos y Rayo Rojo crimen organizado | Dominante",
  "PNP-DIV | Jefe DIVINCRI La Libertad | Dominado",
  "RC-PATAZ | Presidente de Rondas Campesinas de Pataz | Dominado",
  "ASOMIRA | Representante de Mineros Artesanales | Dominado",
  "PODEROSA | Gerente General de Minera Poderosa | Dominado",
  "ZIJIN-BOR | CEO Multinacionales Tajo Abierto Zijin y Boroo | Dominado",
  "G-DANPER | CEO de Danper agroindustria | Dominado",
  "SIS | Jefe del Seguro Integral de Salud | Dominado",
  "Q-WARMA | Jefe Territorial Qali Warma | Dominado",
  "P-ANEMIA | Ninos con Anemia representacion social | Dominado",
  "OEFA | Jefe Oficina de Fiscalizacion Ambiental | Dominado",
  "SERFOR | Director del Servicio Forestal | Dominado",
  "P-SALAV | Administrador del Puerto de Salaverry | Dominado",
  "HIDRANDI | Gerente General de Hidrandina electricidad | Dominado",
  "JUNTA-R | Presidente de Junta de Usuarios de Riego | Dominado",
  "SUTEP-LL | Secretario del SUTEP La Libertad | Dominado",
  "Fiscal-LL | Fiscal Superior de La Libertad | Dominado",
  "C-JUST-LL | Presidente Corte Superior La Libertad | Dominado",
  "DEFENSOR | Defensor del Pueblo La Libertad | Dominado",
  "INPE-MIL | Director del Penal El Milagro | Dominado",
  "UNESCO | Supervisor Internacional UNESCO | Dominado",
  "MCLCP | Presidente Mesa de Lucha contra la Pobreza | Dominado",
  "B-STRACON | Gerente de Besalco Stracon infraestructura | Dominado",
  "C-PACAS | Gerente de Cementos Pacasmayo | Dominado",
  "T-TRUJ | Gerente del Aeropuerto de Trujillo | Dominado",
  "H-PROSEG | Gerente Regional de Prosegur y Hermes | Dominado",
  "T-PESADO | Representante de Camiones de Volumen | Dominado",
  "T-FLUV-S | Gremio de Balseros de la Selva | Dominado",
  "MYPE-CAL | Presidente AFACAL El Porvenir calzado | Dominado",
  "CITECCAL | Director de CITEccal Trujillo | Dominado",
  "P-ARTESAN | Presidente de Pescadores Artesanales de Salaverry | Dominado",
  "TASA-CEO | CEO de TASA y Copeinca pesca industrial | Dominado",
] as const;

export function buildDefaultStakeholders(): StakeholderRecord[] {
  return LA_LIBERTAD_STAKEHOLDER_LINES.map((line) => {
    const parsed = parseStakeholder(line);
    if (!parsed) throw new Error(`Stakeholder default inválido: ${line}`);
    return parsed;
  });
}
