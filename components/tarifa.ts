/**
 * Tarifa de Afondo (sin IVA). Sale de cómo presupuesta Jaime de verdad:
 *  - sus 117 presupuestos y 69 facturas de a3factura (24-mar → 10-dic-2026), y
 *  - sus hojas «PRECIOS PAGINA WEB» y «TABLA PRESUPUESTOS TURBINA» (Drive).
 * La usan components/Calculadora.tsx y components/home/MiniCalc.tsx: si cambia un precio, se cambia AQUÍ.
 * Análisis completo: vault clientes/afondo-limpieza/2026-12-11-patron-precios-a3.md
 */

/**
 * Desplazamiento por TIEMPO de los dos (Jorge, 11 y 13-dic-2026; Jaime decía 65 € de mínimo):
 *   EUR_HORA_VIAJE por hora de coche, ida y vuelta, + EUR_KM por km (gasoil y furgoneta), con un MÍNIMO de 70 €.
 * El mínimo cubre hasta unos 30 min por trayecto (Alicante, San Juan, Elche…). Ejemplos: Benidorm ~89 €,
 * Calpe ~121 €, Teulada ~130 €, Dénia ~165 €, Jávea ~190 € (Jávea con +20 min sobre el mapa).
 * Hasta dic-2026 cobraba 60 € también a Jávea o Dénia. Si Jaime quiere otros números, se cambian AQUÍ.
 */
export const DESPLAZAMIENTO_MINIMO = 70;
export const EUR_HORA_VIAJE = 45;
export const EUR_KM = 0.3;
/** Pequeños materiales (50 €): van en casi todos sus presupuestos. */
export const MATERIALES = 50;
/** Lo mínimo que lleva cualquier presupuesto (la mini de la portada lo enseña como «desde»). */
export const FIJO = DESPLAZAMIENTO_MINIMO + MATERIALES;
/** Km por carretera de ida → minutos de ida estimados (para «Otro»: unos 80 km/h de media por carretera). */
export const minutosEstimados = (kmIda: number) => Math.round((kmIda / 80) * 60);
export const desplazamiento = (kmIda: number, minIda: number) =>
  Math.max(DESPLAZAMIENTO_MINIMO, Math.round(((2 * minIda) / 60) * EUR_HORA_VIAJE + 2 * kmIda * EUR_KM));

/** Campana: su tabla por nº de filtros (1 → 60, 2 → 120, desde 3 → 53 €/filtro). */
export const campanaBase = (filtros: number) => (filtros <= 2 ? 60 * filtros : 53 * filtros);
/** Limpieza de cada filtro, aparte (7 €/ud en todos sus presupuestos). */
export const POR_FILTRO_LIMPIEZA = 7;

/** Conductos (€/m) y registros (€/ud), de su hoja de precios. */
export const CONDUCTO_HORIZONTAL = 42;
export const CONDUCTO_VERTICAL = 26;
export const REGISTRO_LIMPIEZA = 30;
export const REGISTRO_NUEVO = 94; // abrir un registro donde no lo hay

/** Turbina: 60 €/hora × horas del modelo (su «TABLA PRESUPUESTOS TURBINA»). */
export const EUR_HORA = 60;
export type Turbina = { id: string; nombre: string; horas: number; horas400?: number };
export const TURBINAS: Turbina[] = [
  { id: '7/7', nombre: '7/7 (doble oído)', horas: 4, horas400: 4.5 },
  { id: '9/9', nombre: '9/9 (doble oído)', horas: 4.5, horas400: 5 },
  { id: '10/10', nombre: '10/10 (doble oído)', horas: 5, horas400: 5.5 },
  { id: '12/12', nombre: '12/12 (doble oído)', horas: 5.5, horas400: 6 },
  { id: '15/15', nombre: '15/15 (doble oído)', horas: 6.5, horas400: 7.5 },
  { id: '18/18', nombre: '18/18 (doble oído)', horas: 8, horas400: 9 },
  { id: '20/20', nombre: '20/20 (doble oído)', horas: 10, horas400: 11 },
  { id: '22/22', nombre: '22/22 (doble oído)', horas: 12, horas400: 13 },
  { id: '10/5', nombre: '10/5 (simple oído)', horas: 5 },
  { id: '12/6', nombre: '12/6 (simple oído)', horas: 5.5 },
  { id: '15/7', nombre: '15/7 (simple oído)', horas: 6 },
  { id: '18/9', nombre: '18/9 (simple oído)', horas: 7 },
  { id: '20/10', nombre: '20/10 (simple oído)', horas: 8 },
  { id: '22/11', nombre: '22/11 (simple oído)', horas: 9 },
];
/** Si el cliente no sabe el modelo, se estima como la más habitual en sus presupuestos (10/10). */
export const TURBINA_POR_DEFECTO = '10/10';
export const turbinaBase = (id: string, de400: boolean) => {
  const t = TURBINAS.find((x) => x.id === id) || TURBINAS.find((x) => x.id === TURBINA_POR_DEFECTO)!;
  return EUR_HORA * (de400 && t.horas400 ? t.horas400 : t.horas);
};

/** Dificultad (acceso o suciedad): ×1 / ×1,2 / ×1,4, igual que en sus tablas y presupuestos. */
export const NIVEL = { 1: 1, 2: 1.2, 3: 1.4 } as const;

/** Plan anual: se mantiene el -15 % que ya tenía la web (no sale de a3: allí solo hay un mantenimiento anual). */
export const DTO_PLAN_ANUAL = 0.15;
