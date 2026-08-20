import { NextResponse } from "next/server";
import { obtenerDatos, guardarDatos, calcularResumen } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST() {
  const datos = await obtenerDatos();

  for (const item of datos.items) {
    item.comprado = false;
    item.precioReal = null;
  }

  await guardarDatos(datos);

  return NextResponse.json({
    items: datos.items,
    resumen: calcularResumen(datos),
  });
}
