/**
 * Tarifa de Afondo (sin IVA). Sale de cómo presupuesta Jaime de verdad:
 *  - sus 117 presupuestos y 69 facturas de a3factura (24-mar → 10-dic-2026), y
 *  - sus hojas «PRECIOS PAGINA WEB» y «TABLA PRESUPUESTOS TURBINA» (Drive).
 * La usan components/Calculadora.tsx y components/home/MiniCalc.tsx: si cambia un precio, se cambia AQUÍ.
 * Análisis completo: vault clientes/afondo-limpieza/2026-12-11-patron-precios-a3.md
 */

/** Desplazamiento (60 € desde oct-2026; antes 50) + pequeños materiales (50 €): van en casi todos sus presupuestos. */
export const DESPLAZAMIENTO = 60;
export const MATERIALES = 50;
export const FIJO = DESPLAZAMIENTO + MATERIALES;

/**
 * Desplazamiento por kilómetros (Jorge, 11-dic-2026: «por kilómetros de distancia»).
 * Los 60 € cubren hasta KM_INCLUIDOS (solo ida, por carretera desde San Vicente); a partir de ahí,
 * EUR_KM por cada km recorrido de más, ida y vuelta.
 * 0,30 €/km sale de su único presupuesto lejano en a3 (Jumilla, 93 km: 100 € por viaje → (100-60)/((93-25)×2) ≈ 0,29).
 * Hasta dic-2026 cobraba lo mismo a Jávea o Dénia que a Alicante. Si Jaime quiere otro €/km, se cambia AQUÍ.
 */
export const KM_INCLUIDOS = 25;
export const EUR_KM = 0.3;
export const desplazamiento = (kmIda: number) =>
  Math.round(DESPLAZAMIENTO + Math.max(0, kmIda - KM_INCLUIDOS) * 2 * EUR_KM);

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
