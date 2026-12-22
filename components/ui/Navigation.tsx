"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LogOut } from "lucide-react"
import { navItems } from "@/data/navigation"
import { useAuth } from "@/components/providers/AuthProvider"
import { ROLE_HOME } from "@/lib/auth/types"

export default function Navigation() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const { user, loading, logout } = useAuth()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => { document.body.style.overflow = "" }
  }, [open])

  // Páginas de fundo claro (ex.: Raízes) precisam de navegação escura.
  const onLightPage = pathname === "/raizes"
  const lightNav = onLightPage && !scrolled

  const handleLogout = () => {
    setOpen(false)
    void logout()
  }

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-200 transition-all duration-300 ${
          scrolled
            ? "bg-stone-950/90 backdrop-blur-md shadow-xl shadow-black/20"
            : lightNav
              ? "border-b border-stone-200/70 bg-stone-50/85 backdrop-blur-md"
              : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            className={`relative z-50 font-display text-xl font-bold tracking-wide transition-colors ${
              lightNav ? "text-stone-900" : "text-amber-50"
            }`}
          >
            CAPOEIRA SETE QUEDAS
          </Link>

          <div className="hidden items-center gap-5 lg:gap-7 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.id}
                href={item.path}
                className={`relative text-sm uppercase tracking-widest transition-colors after:absolute after:-bottom-1 after:left-0 after:h-px after:bg-amber-500 after:transition-all after:duration-300 hover:after:w-full ${
                  pathname === item.path
                    ? lightNav
                      ? "text-amber-700 after:w-full"
                      : "text-amber-400 after:w-full"
                    : lightNav
                      ? "text-stone-600 hover:text-amber-700 after:w-0"
                      : "text-stone-400 hover:text-amber-400 after:w-0"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/eventos"
              className={`rounded-full border px-4 py-2 text-sm uppercase tracking-wider transition-colors ${
                lightNav
                  ? "border-amber-700/50 text-amber-700 hover:border-amber-600 hover:text-stone-900"
                  : "border-amber-700/50 text-amber-300 hover:border-amber-500 hover:text-amber-100"
              }`}
            >
              Participe
            </Link>

            {!loading && (
              user ? (
                <div className="flex items-center gap-2">
                  <Link
                    href={ROLE_HOME[user.role]}
                    className="flex items-center gap-2 rounded-full bg-amber-500 px-4 py-2 text-sm font-semibold text-stone-950 transition-colors hover:bg-amber-400"
                    title={`${user.name} • ${user.role === "PROFESSOR" ? "Professor" : "Aluno"}`}
                  >
                    <span className="max-w-24 truncate">{user.name.split(" ")[0]}</span>
                    <span className="text-xs uppercase tracking-wider opacity-70">Painel</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-700 text-stone-400 transition-colors hover:border-amber-600 hover:text-amber-400"
                    aria-label="Sair"
                    title="Sair"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="rounded-full bg-amber-500 px-5 py-2 text-sm font-semibold uppercase tracking-wider text-stone-950 transition-colors hover:bg-amber-400"
                >
                  Entrar
                </Link>
              )
            )}
          </div>

          <button
            onClick={() => setOpen(!open)}
            className="relative z-50 flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden focus:outline-none"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
          >
            <span
              className={`block h-px w-6 bg-amber-200 transition-transform duration-300 ease-in-out ${
                open ? "translate-y-2 rotate-45" : ""
              }`}
            />
            <span
              className={`block h-px w-6 bg-amber-200 transition-opacity duration-300 ease-in-out ${
                open ? "opacity-0" : ""
              }`}
            />
            <span
              className={`block h-px w-6 bg-amber-200 transition-transform duration-300 ease-in-out ${
                open ? "-translate-y-[9px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </nav>

      <div
        className={`fixed inset-0 z-40 flex flex-col justify-between bg-stone-950 px-6 pb-12 pt-32 md:hidden transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)]`}
        style={{
          clipPath: open ? "circle(150% at calc(100% - 3rem) 3rem)" : "circle(0% at calc(100% - 3rem) 3rem)",
          pointerEvents: open ? "auto" : "none",
        }}
        aria-hidden={!open}
      >
        <div className="flex flex-col gap-6">
          {navItems.map((item, index) => (
            <div key={item.id} className="overflow-hidden">
              <Link
                href={item.path}
                onClick={() => setOpen(false)}
                className={`group flex items-center gap-4 font-display text-4xl font-light tracking-tight transition-all duration-500 ${
                  pathname === item.path
                    ? "text-amber-400 translate-y-0 opacity-100"
                    : "text-stone-300 hover:text-amber-400"
                } ${
                  open ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
                }`}
                style={{
                  transitionDelay: open ? `${100 + index * 100}ms` : "0ms",
                }}
              >
                <span className="h-0.5 w-0 bg-amber-500 transition-all duration-300 group-hover:w-8" />
                {item.label}
              </Link>
            </div>
          ))}
        </div>

        <div
          className={`flex flex-col gap-4 border-t border-stone-800 pt-8 transition-all duration-700 ${
            open ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
          style={{ transitionDelay: open ? "500ms" : "0ms" }}
        >
          {!loading && (
            user ? (
              <>
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="truncate font-display text-lg text-amber-50">{user.name}</p>
                    <p className="text-xs uppercase tracking-widest text-amber-500/80">
                      {user.role === "PROFESSOR" ? "Professor" : "Aluno"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2 rounded-full border border-stone-700 px-4 py-2 text-xs uppercase tracking-wider text-stone-300 transition-colors hover:border-amber-600 hover:text-amber-300"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sair
                  </button>
                </div>
                <Link
                  href={ROLE_HOME[user.role]}
                  onClick={() => setOpen(false)}
                  className="inline-flex w-fit items-center justify-center rounded-full bg-amber-500 px-8 py-4 text-sm font-bold uppercase tracking-wider text-stone-950 transition-transform hover:scale-105 active:scale-95"
                >
                  Ir para o painel
                </Link>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="inline-flex w-fit items-center justify-center rounded-full bg-amber-500 px-8 py-4 text-sm font-bold uppercase tracking-wider text-stone-950 transition-transform hover:scale-105 active:scale-95"
              >
                Entrar
              </Link>
            )
          )}

          <Link
            href="/eventos"
            onClick={() => setOpen(false)}
            className="inline-flex w-fit items-center justify-center rounded-full border border-amber-700/50 px-8 py-4 text-sm font-bold uppercase tracking-wider text-amber-300 transition-colors hover:border-amber-500 hover:text-amber-100"
          >
            Participe Agora
          </Link>

          <div className="flex gap-6 text-sm uppercase tracking-widest text-stone-500">
            <a href="#" className="hover:text-amber-400">Instagram</a>
            <a href="#" className="hover:text-amber-400">YouTube</a>
          </div>
        </div>
      </div>
    </>
  )
}
