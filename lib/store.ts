import { kv } from "@vercel/kv";

export type Item = {
  id: string;
  seccion: string;
  producto: string;
  precioEstimado: number;
  precioReal: number | null;
  comprado: boolean;
};

export type ListaData = {
  items: Item[];
  presupuesto: number;
};

export type Resumen = {
  total: number;
  presupuesto: number;
  diferencia: number;
  comprados: number;
};

const KV_KEY = "lista_super_data";

// Semilla inicial: tu lista ya reajustada. Solo se usa la PRIMERA vez
// (cuando la base de datos está vacía). Después de eso, todo lo que
// agregues/edites desde la web queda guardado en Vercel KV.
const ITEMS_INICIALES: Array<[string, string, number]> = [
  ["Básicos", "Aguacate Hass", 4.25],
  ["Básicos", "Antitranspirante Nivea aerosol", 24.5],
  ["Básicos", "Arroz Suli", 6.8],
  ["Básicos", "Atún Calvo 3-pack en agua", 29.0],
  ["Básicos", "Cebolla", 8.0],
  ["Básicos", "Crema dental", 19.0],
  ["Básicos", "Cuchara desechable", 5.0],
  ["Básicos", "Desodorante ProtectCare", 25.25],
  ["Básicos", "Desodorante adicional x2", 50.0],
  ["Básicos", "Dispensador manzana nenes (8und)", 24.85],
  ["Básicos", "Leche/Mantequilla exprés 5oz", 18.05],
  ["Básicos", "FUD Salchicha de Pavo", 39.6],
  ["Básicos", "Fabuloso desinfectante", 10.0],
  ["Básicos", "Frijol Albay", 20.0],
  ["Básicos", "Frijol Ducal", 7.9],
  ["Básicos", "Huevos 12 unidades", 17.25],
  ["Básicos", "Jamón FUD", 26.5],
  ["Básicos", "Klin Lavaplatos", 14.0],
  ["Básicos", "Lechuga", 8.0],
  ["Básicos", "Limón", 10.0],
  ["Básicos", "Lunch Pack nenes (12 jugos)", 40.5],
  ["Básicos", "Manzana Gala", 10.0],
  ["Básicos", "Leche Coronado semi descremada (3 x 1L)", 40.95],
  ["Básicos", "Mantequilla Mazola Light", 14.65],
  ["Básicos", "Pan Bimbo extra grande", 24.75],
  ["Básicos", "Papel Higiénico 6 rollos", 20.0],
  ["Básicos", "Pasta larga", 9.5],
  ["Básicos", "Pepino", 8.0],
  ["Básicos", "Plátano", 6.8],
  ["Básicos", "Pollo Pío Lindo", 21.9],
  ["Básicos", "Protectores íntimos", 15.0],
  ["Básicos", "Queso Lactol", 14.75],
  ["Básicos", "Queso Panela", 10.0],
  ["Básicos", "Salchicha FUD", 31.25],
  ["Básicos", "Tortillas Señorial", 6.4],
  ["Básicos", "Tenedor desechable", 6.0],
  ["Básicos", "Toallas Rosal", 35.5],
  ["Básicos", "Tomate", 15.49],
  ["Básicos", "Yogurt natural", 22.5],
  ["Carnes", "Pechuga de pollo (4 lb aprox.)", 64.0],
  ["Carnes", "Carne para milanesa (2 lb aprox.)", 64.0],
  ["Carnes", "Carne para bistek (2 lb aprox.)", 62.0],
  ["Carnes", "Carne molida (2 lb aprox.)", 50.0],
];

function datosIniciales(): ListaData {
  return {
    presupuesto: 1000,
    items: ITEMS_INICIALES.map(([seccion, producto, precioEstimado]) => ({
      id: crypto.randomUUID(),
      seccion,
      producto,
      precioEstimado,
      precioReal: null,
      comprado: false,
    })),
  };
}

export async function obtenerDatos(): Promise<ListaData> {
  const existente = await kv.get<ListaData>(KV_KEY);
  if (existente) return existente;

  const inicial = datosIniciales();
  await kv.set(KV_KEY, inicial);
  return inicial;
}

export async function guardarDatos(datos: ListaData): Promise<void> {
  await kv.set(KV_KEY, datos);
}

export function calcularResumen(datos: ListaData): Resumen {
  let total = 0;
  let comprados = 0;

  for (const item of datos.items) {
    if (item.comprado) {
      comprados++;
      total += item.precioReal ?? item.precioEstimado;
    }
  }

  return {
    total,
    presupuesto: datos.presupuesto,
    diferencia: datos.presupuesto - total,
    comprados,
  };
}
