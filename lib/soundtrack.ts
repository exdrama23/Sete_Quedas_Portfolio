import type { Song } from "@/lib/site-content"

export type Track = Pick<Song, "title" | "audio"> &
  Partial<Pick<Song, "artist" | "image">> & {
    /** Toca antes das demais; o resto segue o sorteio. */
    primeira?: boolean
    /** Segundo em que começa, só na primeira reprodução. */
    startAt?: number
  }

/** Faixas da trilha do site. Com a lista vazia, a bola de áudio e o aviso do carregamento não aparecem. */
export const SOUNDTRACK: Track[] = [
  { title: "Faixa 1", audio: "https://res.cloudinary.com/xsypd83h/video/upload/v1798759921/sete-quedas/musicas/zx4czqrewjrnifjfgzbm.mp3" },
  { title: "Faixa 2", audio: "https://res.cloudinary.com/xsypd83h/video/upload/v1798759924/sete-quedas/musicas/rnvhhvrnilngcnsuv95k.mp3" },
  { title: "Faixa 3", audio: "https://res.cloudinary.com/xsypd83h/video/upload/v1798759926/sete-quedas/musicas/hbotynq1nxemqhbf1j7t.mp3" },
  { title: "Faixa 4", audio: "https://res.cloudinary.com/xsypd83h/video/upload/v1798759928/sete-quedas/musicas/u8rqq6sxnvitehlfjl8s.mp3" },
  { title: "Faixa 5", audio: "https://res.cloudinary.com/xsypd83h/video/upload/v1798759930/sete-quedas/musicas/cilphgfz8klpasecmond.mp3" },
  { title: "Faixa 6", audio: "https://res.cloudinary.com/xsypd83h/video/upload/v1798759932/sete-quedas/musicas/eh1dqh3okapo9bqzingi.mp3" },
  { title: "Faixa 7", audio: "https://res.cloudinary.com/xsypd83h/video/upload/v1798759934/sete-quedas/musicas/vvrkciubvf5svszoqxmk.mp3" },
  { title: "Faixa 8", audio: "https://res.cloudinary.com/xsypd83h/video/upload/v1798759936/sete-quedas/musicas/jez0nu48gazeqwjvetqt.mp3" },
  { title: "Faixa 9", audio: "https://res.cloudinary.com/xsypd83h/video/upload/v1798759937/sete-quedas/musicas/h1jhthry27hvr9bsrgte.mp3", primeira: true, startAt: 12 },
  { title: "Faixa 10", audio: "https://res.cloudinary.com/xsypd83h/video/upload/v1798759938/sete-quedas/musicas/gypxtycmpx2ixoxmlytd.mp3" },
  { title: "Faixa 11", audio: "https://res.cloudinary.com/xsypd83h/video/upload/v1798759940/sete-quedas/musicas/s9oboxdaa9y8w4pwm3r1.mp3" },
  { title: "Faixa 12", audio: "https://res.cloudinary.com/xsypd83h/video/upload/v1798759941/sete-quedas/musicas/eeg6a9kohk15uhwxkytx.mp3" },
  { title: "Faixa 13", audio: "https://res.cloudinary.com/xsypd83h/video/upload/v1798759942/sete-quedas/musicas/floyclozsmd168r09zyw.mp3" },
  { title: "Faixa 14", audio: "https://res.cloudinary.com/xsypd83h/video/upload/v1798759944/sete-quedas/musicas/lkipee6qr17xioydixgo.mp3" },
  { title: "Faixa 15", audio: "https://res.cloudinary.com/xsypd83h/video/upload/v1798759945/sete-quedas/musicas/ouij8vy43pht11arqvoa.mp3" },
]
