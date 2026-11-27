import "./globals.css";
import { Nunito } from "next/font/google";
const nunito = Nunito({ subsets: ["latin"] });
export const metadata = { title: "AhorraMás", description: "Controla tu dinero. Ahorra para tu futuro" };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body className={nunito.className}>{children}</body></html>;
}
