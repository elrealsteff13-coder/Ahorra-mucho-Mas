import { clienteServidor } from "@/lib/supabase/server";
import { Movimiento, soles, suma, gastosPorCategoria, consejos } from "@/lib/finanzas";

export default async function Resumen() {
  const s = await clienteServidor();
  const { data } = await s.from("movimientos").select("*").order("fecha", { ascending: false });
  const todos = (data ?? []) as Movimiento[];
  const hoy = new Date(), mesActual = hoy.toISOString().slice(0, 7);
  const prev = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1).toISOString().slice(0, 7);
  const mes = todos.filter(m => m.fecha.startsWith(mesActual));
  const mesPrev = todos.filter(m => m.fecha.startsWith(prev));
  const ing = suma(mes, "ingreso"), gas = suma(mes, "gasto");
  const disponible = suma(todos, "ingreso") - suma(todos, "gasto");
  const cats = gastosPorCategoria(mes);

  const tarjeta = (t: string, v: number, c = "text-pino") => (
    <div className="rounded-2xl bg-white p-6 shadow-sm"><p className="font-bold">{t}</p><p className={`text-4xl font-extrabold ${c}`}>{soles(v)}</p></div>
  );
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <h1 className="text-3xl font-extrabold text-pino">Mi resumen</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {tarjeta("Dinero disponible", disponible, disponible < 0 ? "text-red-700" : "text-pino")}
        {tarjeta("Ingresos del mes", ing)}
        {tarjeta("Gastos del mes", gas)}
      </div>
      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-2xl font-bold">¿En qué gastas este mes?</h2>
        {cats.length === 0 ? <p>Aún no hay gastos este mes.</p> : cats.map(([c, v]) => (
          <div key={c} className="mb-3">
            <div className="flex justify-between font-semibold"><span>{c}</span><span>{soles(v)} ({Math.round(v / gas * 100)}%)</span></div>
            <div className="h-4 rounded-full bg-menta"><div className="h-4 rounded-full bg-hoja" style={{ width: `${v / gas * 100}%` }} /></div>
          </div>
        ))}
      </section>
      <section className="rounded-2xl bg-menta p-6">
        <h2 className="mb-2 text-2xl font-bold text-pino">Consejos para ti</h2>
        <ul className="list-disc space-y-1 pl-6">{consejos(mes, mesPrev).map(c => <li key={c}>{c}</li>)}</ul>
      </section>
      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-2xl font-bold">Últimos movimientos</h2>
        {todos.slice(0, 5).map(m => (
          <p key={m.id} className="flex justify-between border-b py-2"><span>{m.fecha} · {m.categoria}</span>
            <b className={m.tipo === "gasto" ? "text-red-700" : "text-hoja"}>{m.tipo === "gasto" ? "-" : "+"}{soles(Number(m.monto))}</b></p>
        ))}
        {!todos.length && <p>Todavía no registraste nada. Ve a «Mis movimientos».</p>}
      </section>
    </div>
  );
}
