"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Botão "glossy" escuro. Intencionalmente com cores fixas (não mapeia para
// --primary, que inverte no tema). Versão adaptada do cubby-ui/fancy-button,
// usando <button> nativo para não depender de @base-ui/react.
const fancyButtonVariants = cva(
  "relative inline-flex cursor-pointer items-center justify-center whitespace-nowrap text-sm font-medium transition-[color,background-color,transform,opacity,outline-color] outline-0 outline-transparent disabled:pointer-events-none disabled:opacity-60 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 shrink-0 rounded-lg active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      variant: {
        default:
          "bg-[oklch(0.3_0_0)] hover:bg-[oklch(0.35_0_0)] text-white ring-1 ring-[oklch(0.15_0_0)] shadow-[inset_0_1px_1px_oklch(1_0_0_/_0.2),0_1px_2px_0_oklch(0.1_0_0_/_0.07)]",
        custom:
          "shadow-[inset_0_1px_1px_oklch(1_0_0_/_0.4),0_1px_2px_0_oklch(0.1_0_0_/_0.07),inset_0_-0.5px_1px_oklch(0_0_0_/_0.1)] text-white ring-1 hover:opacity-90",
      },
      size: {
        default: "h-10 px-3 py-2 gap-1 sm:h-9",
        xs: "h-8 rounded-md px-2 py-1.5 text-xs gap-0.5 sm:h-7",
        sm: "h-9 px-2 py-1.5 gap-0.5 sm:h-8",
        lg: "h-11 px-3.5 py-2.5 gap-1 sm:h-10",
        icon: "size-10 sm:size-9",
        icon_xs: "size-8 rounded-md sm:size-7",
        icon_sm: "size-9 sm:size-8",
        icon_lg: "size-11 sm:size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

export interface FancyButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof fancyButtonVariants> {
  color?: string
  leftSection?: React.ReactNode
  rightSection?: React.ReactNode
}

const FancyButton = React.forwardRef<HTMLButtonElement, FancyButtonProps>(
  (
    { children, size, color, leftSection, rightSection, className, style, ...props },
    ref,
  ) => {
    const variant = color ? "custom" : "default"

    const dynamicStyle: React.CSSProperties = color
      ? ({
          "--btn-from": `color-mix(in oklch, ${color}, black 0%)`,
          "--btn-to": `color-mix(in oklch, ${color}, black 10%)`,
          "--btn-ring": `color-mix(in oklch, ${color}, black 10%)`,
          backgroundColor: color,
        } as React.CSSProperties)
      : {}

    const dynamicClasses = color
      ? "bg-gradient-to-b from-[var(--btn-from)] to-[var(--btn-to)] ring-[var(--btn-ring)]"
      : ""

    return (
      <button
        ref={ref}
        data-slot="fancy-button"
        data-size={size}
        data-variant={variant}
        className={cn(fancyButtonVariants({ variant, size }), dynamicClasses, className)}
        style={{ ...dynamicStyle, ...style }}
        {...props}
      >
        {leftSection}
        <span className="px-1">{children}</span>
        {rightSection}
      </button>
    )
  },
)
FancyButton.displayName = "FancyButton"

export { FancyButton, fancyButtonVariants }
