export const CAT_GASTO = ["Alimentación","Vivienda","Transporte","Salud","Educación","Servicios","Entretenimiento","Compras","Deudas","Otros"];
export const CAT_INGRESO = ["Sueldo","Negocio","Trabajo independiente","Pensión","Alquileres","Otros"];
export const METODOS = ["Efectivo","Tarjeta","Transferencia","Yape o Plin"];
export type Movimiento = { id: string; tipo: "ingreso" | "gasto"; monto: number; categoria: string; fecha: string; descripcion: string | null; metodo_pago: string | null };

export const soles = (n: number) => `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const suma = (l: Movimiento[], tipo: Movimiento["tipo"]) => l.filter(m => m.tipo === tipo).reduce((a, m) => a + Number(m.monto), 0);

export function gastosPorCategoria(l: Movimiento[]) {
  const t: Record<string, number> = {};
  l.filter(m => m.tipo === "gasto").forEach(m => { t[m.categoria] = (t[m.categoria] ?? 0) + Number(m.monto); });
  return Object.entries(t).sort((a, b) => b[1] - a[1]);
}

// Consejos por reglas: solo usan los movimientos reales del usuario.
export function consejos(mes: Movimiento[], mesPrevio: Movimiento[]): string[] {
  const out: string[] = [];
  const ing = suma(mes, "ingreso"), gas = suma(mes, "gasto");
  if (!mes.length) return ["Aún no tienes movimientos este mes. Registra tu primer ingreso o gasto para recibir consejos."];
  const [top] = gastosPorCategoria(mes);
  if (top) out.push(`Tu mayor gasto este mes es ${top[0]}: ${soles(top[1])}.`);
  const antes = gastosPorCategoria(mesPrevio);
  for (const [cat, v] of gastosPorCategoria(mes)) {
    const prev = antes.find(a => a[0] === cat)?.[1];
    if (prev && v > prev * 1.2) { out.push(`Gastaste más en ${cat} que el mes pasado (${soles(v)} frente a ${soles(prev)}).`); break; }
  }
  if (ing > 0 && gas > ing) out.push("Este mes gastas más de lo que ganas. Revisa tus gastos más grandes.");
  else if (ing > 0) out.push(`Este mes te sobran ${soles(ing - gas)}. Si ahorras ${soles(Math.max(10, Math.floor((ing - gas) / 2)))} cada mes, en un año tendrás ${soles(Math.max(10, Math.floor((ing - gas) / 2)) * 12)}.`);
  return out;
}
