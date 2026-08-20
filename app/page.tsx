"use client";

import { useEffect, useMemo, useState } from "react";

type Item = {
  id: string;
  seccion: string;
  producto: string;
  precioEstimado: number;
  precioReal: number | null;
  comprado: boolean;
};

type Resumen = {
  total: number;
  presupuesto: number;
  diferencia: number;
  comprados: number;
};

export default function Page() {
  const [items, setItems] = useState<Item[]>([]);
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [cargando, setCargando] = useState(true);
  const [panelAbierto, setPanelAbierto] = useState(false);
  const [nuevoProducto, setNuevoProducto] = useState("");
  const [nuevaSeccion, setNuevaSeccion] = useState("Básicos");
  const [nuevoPrecio, setNuevoPrecio] = useState("");
  const [agregando, setAgregando] = useState(false);

  useEffect(() => {
    cargarDatos();
  }, []);

  async function cargarDatos() {
    const res = await fetch("/api/data");
    const data = await res.json();
    setItems(data.items);
    setResumen(data.resumen);
    setCargando(false);
  }

  async function actualizarItem(id: string, cambios: Partial<Item>) {
    // Optimista: actualizamos la pantalla ya mismo, sin esperar al servidor.
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...cambios } : it))
    );

    const res = await fetch(`/api/items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cambios),
    });
    const data = await res.json();
    setResumen(data.resumen);
  }

  async function agregarProducto() {
    const nombre = nuevoProducto.trim();
    if (!nombre) {
      alert("Escribí el nombre del producto.");
      return;
    }
    setAgregando(true);
    const res = await fetch("/api/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        producto: nombre,
        seccion: nuevaSeccion,
        precioEstimado: Number(nuevoPrecio) || 0,
      }),
    });
    const data = await res.json();
    setItems(data.items);
    setResumen(data.resumen);
    setAgregando(false);
    setPanelAbierto(false);
    setNuevoProducto("");
    setNuevoPrecio("");
  }

  async function reiniciar() {
    if (
      !confirm(
        "¿Reiniciar la lista para una nueva compra? Se desmarcan todos los productos y se borran los precios reales."
      )
    )
      return;
    setCargando(true);
    const res = await fetch("/api/reset", { method: "POST" });
    const data = await res.json();
    setItems(data.items);
    setResumen(data.resumen);
    setCargando(false);
  }

  const secciones = useMemo(() => {
    const orden: string[] = [];
    const agrupado: Record<string, Item[]> = {};
    for (const item of items) {
      if (!agrupado[item.seccion]) {
        agrupado[item.seccion] = [];
        orden.push(item.seccion);
      }
      agrupado[item.seccion].push(item);
    }
    return orden.map((s) => ({ seccion: s, items: agrupado[s] }));
  }, [items]);

  const pct = resumen && resumen.presupuesto > 0
    ? Math.min(100, (resumen.total / resumen.presupuesto) * 100)
    : 0;
  const sobrePresupuesto = resumen ? resumen.total > resumen.presupuesto : false;

  return (
    <main>
      <header className="bg-verde text-white p-4 text-center">
        <h1 className="text-lg font-bold mb-2">🛒 Lista Súper</h1>
        <button
          className="bg-white text-verde rounded-lg px-3.5 py-2 text-sm font-bold"
          onClick={() => setPanelAbierto((v) => !v)}
        >
          ➕ Agregar producto
        </button>
      </header>

      {panelAbierto && (
        <div className="bg-white mx-3 my-2.5 p-3.5 rounded-xl shadow">
          <div className="flex flex-col gap-1 mb-2.5">
            <label className="text-xs text-gray-500">Producto</label>
            <input
              className="border border-gray-300 rounded-lg p-2.5 text-base"
              placeholder="Ej. Papas fritas"
              value={nuevoProducto}
              onChange={(e) => setNuevoProducto(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1 mb-2.5">
            <label className="text-xs text-gray-500">Sección</label>
            <select
              className="border border-gray-300 rounded-lg p-2.5 text-base"
              value={nuevaSeccion}
              onChange={(e) => setNuevaSeccion(e.target.value)}
            >
              <option value="Básicos">Básicos</option>
              <option value="Carnes">Carnes</option>
            </select>
          </div>
          <div className="flex flex-col gap-1 mb-2.5">
            <label className="text-xs text-gray-500">Precio estimado (Q)</label>
            <input
              type="number"
              step="0.01"
              className="border border-gray-300 rounded-lg p-2.5 text-base"
              placeholder="0.00"
              value={nuevoPrecio}
              onChange={(e) => setNuevoPrecio(e.target.value)}
            />
          </div>
          <div className="flex gap-2 mt-2">
            <button
              className="flex-1 py-2.5 rounded-lg bg-gray-100 text-gray-700 text-sm"
              onClick={() => setPanelAbierto(false)}
            >
              Cancelar
            </button>
            <button
              className="flex-1 py-2.5 rounded-lg bg-verde text-white text-sm font-bold disabled:opacity-60"
              onClick={agregarProducto}
              disabled={agregando}
            >
              {agregando ? "Agregando..." : "Agregar"}
            </button>
          </div>
        </div>
      )}

      {cargando ? (
        <p className="text-center text-gray-500 py-10">Cargando lista...</p>
      ) : (
        secciones.map(({ seccion, items: itemsSeccion }) => (
          <div key={seccion}>
            <div className="mx-3 mt-4 mb-2 text-xs font-bold uppercase text-gray-500 tracking-wide">
              {seccion}
            </div>
            {itemsSeccion.map((item) => (
              <div
                key={item.id}
                className={`mx-3 my-1.5 p-3 rounded-xl shadow-sm flex items-center gap-3 ${
                  item.comprado ? "bg-green-50" : "bg-white"
                }`}
              >
                <input
                  type="checkbox"
                  className="w-6 h-6 shrink-0"
                  checked={item.comprado}
                  onChange={(e) =>
                    actualizarItem(item.id, { comprado: e.target.checked })
                  }
                />
                <div className="flex-1 min-w-0">
                  <div
                    className={`text-[15px] font-medium ${
                      item.comprado ? "line-through text-gray-400" : ""
                    }`}
                  >
                    {item.producto}
                  </div>
                  <div className="text-xs text-gray-500">
                    Estimado: Q{item.precioEstimado.toFixed(2)}
                  </div>
                </div>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Real"
                  className="w-20 p-1.5 border border-gray-300 rounded-lg text-sm text-right"
                  defaultValue={item.precioReal ?? ""}
                  onBlur={(e) =>
                    actualizarItem(item.id, {
                      precioReal:
                        e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                />
              </div>
            ))}
          </div>
        ))
      )}

      {resumen && (
        <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-3.5 shadow-[0_-2px_8px_rgba(0,0,0,0.08)]">
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-2">
            <div
              className={`h-full transition-all ${
                sobrePresupuesto ? "bg-rojo" : "bg-verde"
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span>Q{resumen.total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Presupuesto</span>
            <span>Q{resumen.presupuesto.toFixed(2)}</span>
          </div>
          <div
            className={`flex justify-between text-sm font-medium ${
              sobrePresupuesto ? "text-rojo" : "text-verde"
            }`}
          >
            <span>{sobrePresupuesto ? "Sobre presupuesto" : "Te queda"}</span>
            <span>Q{Math.abs(resumen.diferencia).toFixed(2)}</span>
          </div>
          <div className="text-sm text-gray-600 mt-1">
            {resumen.comprados} producto(s) comprado(s)
          </div>
          <button
            className="w-full mt-2.5 py-2.5 rounded-lg bg-gray-100 text-gray-700 text-sm"
            onClick={reiniciar}
          >
            🔄 Reiniciar para nueva compra
          </button>
        </footer>
      )}
    </main>
  );
}
