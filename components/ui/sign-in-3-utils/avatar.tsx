"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Avatar simples baseado em <img>, sem dependência de @radix-ui/react-avatar.
 */
const Avatar = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "relative flex size-10 shrink-0 overflow-hidden rounded-full bg-muted",
        className,
      )}
      {...props}
    />
  ),
)
Avatar.displayName = "Avatar"

const AvatarImage = React.forwardRef<
  HTMLImageElement,
  React.ImgHTMLAttributes<HTMLImageElement>
>(({ className, alt = "", ...props }, ref) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    ref={ref}
    alt={alt}
    className={cn("absolute inset-0 aspect-square size-full object-cover", className)}
    {...props}
  />
))
AvatarImage.displayName = "AvatarImage"

const AvatarFallback = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement>
>(({ className, ...props }, ref) => (
  <span
    ref={ref}
    className={cn(
      "flex size-full items-center justify-center rounded-full bg-muted text-sm font-medium text-muted-foreground",
      className,
    )}
    {...props}
  />
))
AvatarFallback.displayName = "AvatarFallback"

type AvatarPhotoProps = {
  src: string
  alt: string
  fallback: string
  className?: string
}

/**
 * Avatar com fallback automático caso a imagem falhe ao carregar.
 * Evita ícone de imagem quebrada quando o asset remoto não responde.
 */
function AvatarPhoto({ src, alt, fallback, className }: AvatarPhotoProps) {
  const [failed, setFailed] = React.useState(false)

  return (
    <Avatar className={className}>
      <AvatarFallback>{fallback}</AvatarFallback>
      {!failed && (
        <AvatarImage src={src} alt={alt} onError={() => setFailed(true)} />
      )}
    </Avatar>
  )
}

export { Avatar, AvatarImage, AvatarFallback, AvatarPhoto }
