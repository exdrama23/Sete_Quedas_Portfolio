import { redirect } from "next/navigation"

// A aba "Mural" foi substituída por "Eventos".
export default function MuralPage() {
  redirect("/eventos")
}
