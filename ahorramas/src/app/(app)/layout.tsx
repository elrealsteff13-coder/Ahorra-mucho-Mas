import Link from "next/link";
import { redirect } from "next/navigation";
import { Home, ArrowLeftRight, LogOut } from "lucide-react";
import { clienteServidor } from "@/lib/supabase/server";

async function salir() { "use server"; const s = await clienteServidor(); await s.auth.signOut(); redirect("/login"); }
const item = "flex items-center gap-3 rounded-xl p-4 text-xl font-bold hover:bg-menta";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen md:flex">
      <nav className="flex gap-1 bg-white p-2 md:min-h-screen md:w-72 md:flex-col md:p-4">
        <span className="hidden px-4 py-3 text-3xl font-extrabold text-pino md:block">AhorraMás</span>
        <Link href="/resumen" className={item}><Home /> Mi resumen</Link>
        <Link href="/movimientos" className={item}><ArrowLeftRight /> Mis movimientos</Link>
        <form action={salir} className="ml-auto md:ml-0 md:mt-auto"><button className={item + " w-full"}><LogOut /> Salir</button></form>
      </nav>
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
