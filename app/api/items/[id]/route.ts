import { NextResponse } from "next/server";
import { obtenerDatos, guardarDatos, calcularResumen } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const body = await request.json();
  const datos = await obtenerDatos();

  const item = datos.items.find((i) => i.id === params.id);
  if (!item) {
    return NextResponse.json({ error: "Producto no encontrado." }, { status: 404 });
  }

  if (typeof body.comprado === "boolean") {
    item.comprado = body.comprado;
  }
  if ("precioReal" in body) {
    const valor = body.precioReal;
    item.precioReal = valor === null || valor === "" ? null : Number(valor);
  }

  await guardarDatos(datos);

  return NextResponse.json({
    items: datos.items,
    resumen: calcularResumen(datos),
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const datos = await obtenerDatos();
  datos.items = datos.items.filter((i) => i.id !== params.id);
  await guardarDatos(datos);

  return NextResponse.json({
    items: datos.items,
    resumen: calcularResumen(datos),
  });
}
