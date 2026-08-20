import { NextResponse } from "next/server";
import { obtenerDatos, calcularResumen } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const datos = await obtenerDatos();
  return NextResponse.json({
    items: datos.items,
    resumen: calcularResumen(datos),
  });
}
