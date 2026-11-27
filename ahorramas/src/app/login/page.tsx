import { redirect } from "next/navigation";
import { clienteServidor } from "@/lib/supabase/server";

async function entrar(f: FormData) {
  "use server";
  const s = await clienteServidor();
  const { error } = await s.auth.signInWithPassword({ email: String(f.get("correo")), password: String(f.get("clave")) });
  if (error) redirect("/login?error=" + encodeURIComponent("Correo o contraseña incorrectos."));
  redirect("/resumen");
}
async function registrar(f: FormData) {
  "use server";
  const clave = String(f.get("clave"));
  if (clave.length < 8) redirect("/login?error=" + encodeURIComponent("La contraseña debe tener al menos 8 caracteres."));
  const s = await clienteServidor();
  const { error } = await s.auth.signUp({ email: String(f.get("correo")), password: clave });
  if (error) redirect("/login?error=" + encodeURIComponent("No se pudo crear la cuenta: " + error.message));
  redirect("/login?error=" + encodeURIComponent("Cuenta creada. Si te pedimos confirmar, revisa tu correo y luego entra."));
}

const campo = "w-full rounded-xl border-2 border-gray-300 p-4 text-xl";
export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 p-6">
      <div>
        <h1 className="text-4xl font-extrabold text-pino">AhorraMás</h1>
        <p className="text-lg">Controla tu dinero. Ahorra para tu futuro</p>
      </div>
      {error && <p role="alert" className="rounded-xl bg-menta p-4 font-semibold text-pino">{error}</p>}
      <form className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm">
        <label className="font-bold">Correo electrónico<input name="correo" type="email" required className={campo} /></label>
        <label className="font-bold">Contraseña<input name="clave" type="password" required minLength={8} className={campo} /></label>
        <button formAction={entrar} className="rounded-xl bg-hoja p-4 text-xl font-bold text-white">Entrar</button>
        <button formAction={registrar} className="rounded-xl border-2 border-hoja p-4 text-xl font-bold text-pino">Crear mi cuenta</button>
      </form>
    </main>
  );
}
