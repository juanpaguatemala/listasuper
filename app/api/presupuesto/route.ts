import { NextResponse } from "next/server";
import { obtenerDatos, guardarDatos, calcularResumen } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  const body = await request.json();
  const presupuesto = Number(body.presupuesto);

  if (isNaN(presupuesto)) {
    return NextResponse.json({ error: "Presupuesto inválido." }, { status: 400 });
  }

  const datos = await obtenerDatos();
  datos.presupuesto = presupuesto;
  await guardarDatos(datos);

  return NextResponse.json({
    items: datos.items,
    resumen: calcularResumen(datos),
  });
}
