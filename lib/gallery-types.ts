export interface GalleryImageDTO {
  id: string
  folderId: string
  url: string
  alt: string
  visible: boolean
  createdAt: string
}

export interface GalleryFolderDTO {
  id: string
  name: string
  visible: boolean
  images: GalleryImageDTO[]
}

export const GALLERY_UPLOAD_TYPES = ["image/jpeg", "image/png", "image/webp"]
export const GALLERY_MAX_FILE_BYTES = 10 * 1024 * 1024
export const GALLERY_MAX_FILES = 50
