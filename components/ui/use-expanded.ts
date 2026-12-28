import * as React from "react"

export function useExpanded() {
  const [expanded, setExpanded] = React.useState(false)

  React.useEffect(() => {
    if (!expanded) return
    const overflow = document.body.style.overflow
    const onKey = (e: KeyboardEvent) => {
      // Diálogos e menus do Radix marcam o Esc que eles consomem.
      if (e.key === "Escape" && !e.defaultPrevented) setExpanded(false)
    }
    document.body.style.overflow = "hidden"
    document.body.dataset.calendarExpanded = ""
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = overflow
      delete document.body.dataset.calendarExpanded
      window.removeEventListener("keydown", onKey)
    }
  }, [expanded])

  return [expanded, setExpanded] as const
}
