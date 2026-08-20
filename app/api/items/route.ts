import { NextResponse } from "next/server";
import { obtenerDatos, guardarDatos, calcularResumen, type Item } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json();
  const producto = (body.producto || "").toString().trim();
  const seccion = (body.seccion || "Básicos").toString().trim();
  const precioEstimado = Number(body.precioEstimado) || 0;

  if (!producto) {
    return NextResponse.json(
      { error: "El nombre del producto es obligatorio." },
      { status: 400 }
    );
  }

  const datos = await obtenerDatos();

  const nuevoItem: Item = {
    id: crypto.randomUUID(),
    seccion,
    producto,
    precioEstimado,
    precioReal: null,
    comprado: false,
  };

  datos.items.push(nuevoItem);
  await guardarDatos(datos);

  return NextResponse.json({
    items: datos.items,
    resumen: calcularResumen(datos),
  });
}
