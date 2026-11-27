import { revalidatePath } from "next/cache";
import { clienteServidor } from "@/lib/supabase/server";
import { CAT_GASTO, CAT_INGRESO, METODOS, Movimiento, soles } from "@/lib/finanzas";

async function agregar(f: FormData) {
  "use server";
  const tipo = String(f.get("tipo"));
  const monto = Number(f.get("monto"));
  const categoria = String(f.get("categoria"));
  const fecha = String(f.get("fecha"));
  const validas = tipo === "ingreso" ? CAT_INGRESO : CAT_GASTO;
  if (!["ingreso", "gasto"].includes(tipo) || !(monto > 0) || !validas.includes(categoria) || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return;
  const s = await clienteServidor();
  await s.from("movimientos").insert({ tipo, monto, categoria, fecha,
    descripcion: String(f.get("descripcion") ?? "").slice(0, 200), metodo_pago: String(f.get("metodo")) });
  revalidatePath("/", "layout");
}
async function eliminar(f: FormData) {
  "use server";
  const s = await clienteServidor();
  await s.from("movimientos").delete().eq("id", String(f.get("id")));
  revalidatePath("/", "layout");
}

const campo = "w-full rounded-xl border-2 border-gray-300 p-3 text-lg";
export default async function Movimientos() {
  const s = await clienteServidor();
  const { data } = await s.from("movimientos").select("*").order("fecha", { ascending: false }).limit(100);
  const lista = (data ?? []) as Movimiento[];
  const hoy = new Date().toISOString().slice(0, 10);
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <h1 className="text-3xl font-extrabold text-pino">Mis movimientos</h1>
      <form action={agregar} className="grid gap-3 rounded-2xl bg-white p-6 shadow-sm sm:grid-cols-2">
        <label className="font-bold">Cantidad (S/)<input name="monto" type="number" step="0.01" min="0.01" required className={campo} /></label>
        <label className="font-bold">Fecha<input name="fecha" type="date" defaultValue={hoy} required className={campo} /></label>
        <label className="font-bold">Categoría
          <select name="categoria" className={campo}>
            <optgroup label="Gastos">{CAT_GASTO.map(c => <option key={"g" + c}>{c}</option>)}</optgroup>
            <optgroup label="Ingresos">{CAT_INGRESO.map(c => <option key={"i" + c}>{c}</option>)}</optgroup>
          </select>
        </label>
        <label className="font-bold">Método de pago<select name="metodo" className={campo}>{METODOS.map(m => <option key={m}>{m}</option>)}</select></label>
        <label className="font-bold sm:col-span-2">Descripción (opcional)<input name="descripcion" maxLength={200} className={campo} /></label>
        <button name="tipo" value="ingreso" className="rounded-xl bg-hoja p-4 text-xl font-bold text-white">+ Agregar ingreso</button>
        <button name="tipo" value="gasto" className="rounded-xl bg-pino p-4 text-xl font-bold text-white">− Agregar gasto</button>
        <p className="text-sm sm:col-span-2">Elige la categoría que corresponda: las de arriba son para gastos y las de abajo para ingresos.</p>
      </form>
      <section className="rounded-2xl bg-white p-6 shadow-sm">
        {lista.map(m => (
          <div key={m.id} className="flex items-center justify-between gap-3 border-b py-3">
            <div><p className="font-bold">{m.categoria} <span className="font-normal">· {m.fecha}</span></p><p className="text-base">{m.descripcion} {m.metodo_pago && `(${m.metodo_pago})`}</p></div>
            <div className="flex items-center gap-3">
              <b className={m.tipo === "gasto" ? "text-red-700" : "text-hoja"}>{m.tipo === "gasto" ? "-" : "+"}{soles(Number(m.monto))}</b>
              <form action={eliminar}><input type="hidden" name="id" value={m.id} /><button className="rounded-lg border-2 border-red-700 px-3 py-2 font-bold text-red-700">Eliminar</button></form>
            </div>
          </div>
        ))}
        {!lista.length && <p>No hay movimientos todavía. Registra el primero arriba.</p>}
      </section>
    </div>
  );
}
