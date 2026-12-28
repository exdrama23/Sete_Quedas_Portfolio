"use client";

import { useCallback, useState } from "react";

import GlassFolder from "@/components/ui/glass-folder-cards";
import { optimizedImage } from "@/lib/image";
import type { GalleryFolderDTO } from "@/lib/gallery-types";

const MAX_WIDTH = 340;
const PREVIEW = 4;

/** Pasta de vidro da galeria: capa, prévia de até 4 fotos e clique para abrir. */
export function GalleryFolder({
  folder,
  tone = "light",
  onOpen,
}: {
  folder: GalleryFolderDTO;
  tone?: "light" | "dark";
  onOpen: () => void;
}) {
  const [width, setWidth] = useState(0);
  const measure = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.min(MAX_WIDTH, Math.floor(entry.contentRect.width))),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const count = folder.images.length;
  const visible = folder.images.filter((image) => image.visible);
  const preview = visible.slice(0, PREVIEW);

  return (
    <div
      ref={measure}
      className="flex w-full min-w-0 cursor-pointer justify-center"
      // prévia fechada é inerte: o clique cai aqui. O botão da pasta usa onOpenChange.
      onClick={(e) => {
        if (!(e.target as Element).closest("button")) onOpen();
      }}
    >
      {width > 0 ? (
        <GlassFolder
          // o componente lê `files` só na montagem
          key={`${count}:${preview.map((i) => `${i.id}:${i.alt}`).join("|")}`}
          label={folder.name}
          meta={`${count} ${count === 1 ? "foto" : "fotos"}`}
          tone={tone}
          art="none"
          image={visible[0] ? optimizedImage(visible[0].url, 700) : undefined}
          files={preview.map((i) => ({ name: i.alt, image: optimizedImage(i.url, 500) }))}
          action="none"
          open={false}
          onOpenChange={onOpen}
          width={width}
        />
      ) : (
        <div aria-hidden="true" className="aspect-[340/326] w-full max-w-[340px]" />
      )}
    </div>
  );
}
