import type { ReactNode } from "react"
import type { Metadata } from "next"
import { Inter, Playfair_Display } from "next/font/google"
import { AuthProvider } from "@/components/providers/AuthProvider"
import SeteQuedasPreloader from "@/components/ui/sete-quedas-preloader"
import SoundtrackPlayer from "@/components/ui/soundtrack-player"
import "./globals.css"

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
})

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
})

export const metadata: Metadata = {
  title: "Capoeira Angola — Arte e Tradição",
  description:
    "Descubra a arte da capoeira: música, dança e luta em harmonia.",
  openGraph: {
    title: "Capoeira Angola — Arte e Tradição",
    description:
      "Descubra a arte da capoeira: música, dança e luta em harmonia.",
    locale: "pt_BR",
    type: "website",
  },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${playfair.variable}`}
    >
      <head>
        <link
          rel="preconnect"
          href="https://res.cloudinary.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="font-sans antialiased">
        <SeteQuedasPreloader />
        <AuthProvider>{children}</AuthProvider>
        <SoundtrackPlayer />
      </body>
    </html>
  )
}
