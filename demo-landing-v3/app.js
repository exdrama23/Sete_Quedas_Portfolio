const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const { SITE, CONFIG } = window;
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* textos vindos do site */
$$("[data-site]").forEach((n) => { const v = n.dataset.site.split(".").reduce((o, k) => o?.[k], SITE); if (v) n.textContent = v.replace(/\*\*/g, ""); });
SITE.sobre.headline.split("\n").forEach((t) => { const l = el("span", { className: "linha" }); l.append(el("span", { textContent: t + " " })); $("#manchete").append(l); });
$$(".barras").forEach((b) => { for (let i = 0; i < 28; i++) { const n = el("i"); n.style.height = 20 + ((i * 37) % 80) + "%"; b.append(n); } });
$("#mapa").src = "https://www.google.com/maps?q=" + encodeURIComponent(CONFIG.mapa) + "&z=15&output=embed";
$("#year").textContent = new Date().getFullYear();

/* menu */
const menu = $("#menu"), burger = $("#burger");
const abreMenu = (v) => { menu.classList.toggle("open", v); burger.setAttribute("aria-expanded", v); };
burger.onclick = () => abreMenu(!menu.classList.contains("open"));
menu.onclick = (e) => { if (e.target.tagName === "A") abreMenu(false); };
addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { abreMenu(false); burger.focus(); } });

/* slider de mestres (mesmo comportamento de components/sections/Mestres.tsx) */
(function () {
  const sec = $("#mestres"), palco = $(".palco", sec), cursor = $(".cursor", sec), ficha = $("#ficha");
  let ativo = 0, inicio = null, visivel = false, arrastou = false;
  const cards = SITE.mestres.map((m, i) => {
    const c = el("button", { type: "button", className: "card" });
    c.append(el("img", { src: m.foto, alt: m.nome, draggable: false }), el("i"), el("span", { textContent: m.nome }));
    c.onclick = () => {
      if (arrastou) return;
      if (i !== ativo) { ativo = i; desenha(); return; }
      $("img", ficha).src = m.foto; $("img", ficha).alt = m.nome; $("h3", ficha).textContent = m.nome; $(".corda", ficha).textContent = m.corda; $(".bio", ficha).textContent = m.bio; ficha.showModal();
    };
    palco.append(c); return c;
  });
  function desenha() {
    const vw = document.documentElement.clientWidth, movel = vw < 768, n = cards.length;
    cards.forEach((c, i) => {
      let d = (i - ativo) % n; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
      const a = Math.abs(d), s = Math.sign(d), some = a > (movel ? 1 : 3);
      const x = s * vw * (movel ? 0.65 * 0.41 : 0.53 * [0, 0.41, 0.76, 1][Math.min(a, 3)]);
      const w = vw * 1.7 * (movel ? (a ? 0.22 : 0.34) : [0.2, 0.14, 0.1, 0.08][Math.min(a, 3)]);
      Object.assign(c.style, { width: w + "px", height: (movel ? (a ? 340 : 380) : (a ? 560 : 610)) + "px", zIndex: 50 - a * 10, visibility: some ? "hidden" : "visible", transform: `translate(calc(-50% + ${x}px), -50%) scale(${[1, 0.94, 0.9, 0.88][Math.min(a, 3)]})` });
      $("img", c).style.filter = `brightness(${[1, 0.85, 0.7, 0.55][Math.min(a, 3)]})`;
      c.classList.toggle("ativo", !a); c.tabIndex = a ? -1 : 0; c.setAttribute("aria-hidden", a ? "true" : "false");
    });
  }
  const passo = (p) => { ativo = (ativo + p + cards.length) % cards.length; desenha(); };
  $$(".setas button", sec).forEach((b) => (b.onclick = () => passo(+b.dataset.p)));
  palco.onpointerdown = (e) => { inicio = e.clientX; arrastou = false; };
  palco.onpointerup = (e) => { if (inicio !== null && Math.abs(e.clientX - inicio) > 50) { arrastou = true; passo(e.clientX < inicio ? 1 : -1); } inicio = null; };
  sec.onmousemove = (e) => {
    const sobre = e.target.closest(".card.ativo") && matchMedia("(pointer: fine)").matches;
    cursor.style.opacity = sobre ? 1 : 0;
    const r = sec.getBoundingClientRect();
    cursor.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px) translate(-50%,-50%)`;
  };
  sec.onmouseleave = () => (cursor.style.opacity = 0);
  new IntersectionObserver(([en]) => (visivel = en.isIntersecting), { threshold: 0.15 }).observe(sec);
  setInterval(() => { if (visivel && !document.hidden && !calmo && !ficha.open) passo(1); }, 5000);
  addEventListener("resize", desenha); desenha();
})();

/* dias de aula */
(function () {
  let desloc = 0; const hoje = new Date();
  function desenha() {
    const ini = new Date(hoje.getFullYear(), hoje.getMonth() + desloc, 1), total = new Date(ini.getFullYear(), ini.getMonth() + 1, 0).getDate();
    $("#mname").textContent = ini.toLocaleDateString("pt-BR", { month: "long" }) + " " + ini.getFullYear();
    const cal = $("#cal"); cal.textContent = "";
    ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].forEach((d) => cal.append(el("small", { textContent: d })));
    for (let i = 0; i < ini.getDay(); i++) cal.append(el("i"));
    for (let n = 1; n <= total; n++) {
      const data = new Date(ini.getFullYear(), ini.getMonth(), n), c = el("span", { textContent: n });
      if (CONFIG.diasDeAula.includes(data.getDay())) c.className = "aula";
      if (data.toDateString() === hoje.toDateString()) c.classList.add("hoje");
      cal.append(c);
    }
    $("#mprev").disabled = desloc <= -12; $("#mnext").disabled = desloc >= 12;
  }
  $("#mprev").onclick = () => { desloc--; desenha(); };
  $("#mnext").onclick = () => { desloc++; desenha(); };
  desenha();
})();

/* eventos: publicados, 3 no máximo */
(function () {
  const ev = CONFIG.eventos.filter((e) => e.publicado === true).sort((a, b) => a.data.localeCompare(b.data));
  if (!ev.length) { $$('a[href="#slot-eventos"]').forEach((a) => a.remove()); return; }
  const s = el("section", { id: "eventos", className: "sheet" });
  s.innerHTML = '<div class="wrap"><h2 class="titulo">Próximos eventos</h2><ul class="lista"></ul></div>';
  ev.slice(0, 3).forEach((e) => {
    const li = el("li");
    li.append(el("time", { dateTime: e.data, textContent: new Date(e.data).toLocaleString("pt-BR", { day: "2-digit", month: "long", hour: "2-digit", minute: "2-digit" }) }), el("h3", { textContent: e.titulo }));
    $("ul", s).append(li);
  });
  if (ev.length > 3) { const p = el("p", { className: "centro" }); p.append(el("a", { className: "btn", href: "#eventos", textContent: "Ver mais", title: "No site leva para /eventos", onclick: (e) => { e.preventDefault(); alert("No site, este botão abre /eventos."); } })); $(".wrap", s).append(p); }
  $("#slot-eventos").append(s);
})();

/* galeria: 80+ fotos visíveis */
(function () {
  const fotos = CONFIG.fotos.filter((f) => f.visivel !== false);
  if (fotos.length < 80) { $$('a[href="#slot-galeria"]').forEach((a) => a.remove()); return; }
  const s = el("section", { id: "galeria", className: "sheet escura dark" });
  s.innerHTML = '<div class="wrap"><h2 class="titulo">Galeria</h2><div class="masonry"></div><p class="centro"><button type="button" class="btn">Ver mais fotos</button></p></div>';
  $("#slot-galeria").append(s);
  let n = 0; const mais = $("button", s);
  const poe = () => { fotos.slice(n, n + 16).forEach((f) => $(".masonry", s).append(el("img", { src: f.arquivo, alt: "Foto da galeria (fictícia)" }))); n += 16; mais.hidden = n >= fotos.length; };
  mais.onclick = () => { poe(); window.ScrollTrigger && setTimeout(() => ScrollTrigger.refresh(), 300); }; poe();
})();

/* depoimentos (placeholders) */
const filas = [];
[0, 1].forEach((linha) => {
  const trilho = el("div", { className: "trilho" }), fila = el("div", { className: "fila" });
  const itens = [1, 2, 3, 4].map((i) => { const n = i + linha * 4, d = el("div", { className: "dep" }); d.append(el("p", { textContent: `[DEPOIMENTO ${n}]` }), el("span", { textContent: `[NOME ${n}] · aluno cadastrado` })); return d; });
  fila.append(...itens, ...itens.map((d) => { const c = d.cloneNode(true); c.classList.add("copia"); c.setAttribute("aria-hidden", "true"); return c; }));
  trilho.append(fila); $(".trilhos").append(trilho); filas.push(fila);
});

/* gaveta da corda */
(function () {
  const g = $("#drawer"), corda = $("#rope");
  const pos = { berimbau: [8, 9, 33, 4, 17, 15], atabaque: [39, 6, 24, 21, 21, 10], pandeiro: [61, 13, 31, 34, 11, 14], agogo: [8, 55, 31, 50, 32, 14], caxixi: [36, 58, 29, 66, 12, 13], "reco-reco": [62, 52, 30, 80, 27, 15] };
  const itens = Object.entries(pos).map(([nome, p]) => { const i = el("img", { src: `img/${nome}.webp`, alt: nome }); g.append(i); return [i, p]; });
  const arruma = () => itens.forEach(([i, p]) => { const [l, t, w] = innerWidth < 768 ? p.slice(0, 3) : p.slice(3); Object.assign(i.style, { left: l + "%", top: t + "%", width: w + "%" }); });
  const altura = () => Math.min(520, Math.max(270, innerHeight * 0.3));
  let aberta = false, ini = null, arrastou = false;
  const poe = (h, anima) => { g.style.transition = anima && !calmo ? "height .5s" : "none"; g.style.height = h + "px"; };
  const abre = (v) => { aberta = v; corda.setAttribute("aria-expanded", v); poe(v ? altura() : 0, true); setTimeout(() => window.ScrollTrigger?.refresh(), 600); };
  corda.onpointerdown = (e) => { ini = e.clientY; arrastou = false; corda.setPointerCapture(e.pointerId); };
  corda.onpointermove = (e) => { if (ini === null) return; const d = e.clientY - ini; if (Math.abs(d) > 5) arrastou = true; if (arrastou) poe(Math.min(altura(), Math.max(0, (aberta ? altura() : 0) + d)), false); };
  corda.onpointerup = () => { if (ini === null) return; ini = null; abre(arrastou ? g.offsetHeight > altura() / 2 : !aberta); };
  corda.onclick = (e) => { if (e.detail === 0) abre(!aberta); };
  addEventListener("resize", arruma); arruma();
})();

/* ===== ANIMAÇÕES (GSAP + ScrollTrigger). Sem GSAP ou com redução de movimento: layout estático ===== */
let entradaHero = null;
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const quando = (trigger, extra = {}) => ({ scrollTrigger: { trigger, start: "top 82%", ...extra } });

    // hero: entra quando a abertura termina
    entradaHero = gsap.timeline({ paused: !!$("#intro") })
      .from("#hero .linha>span", { yPercent: 110, duration: 1, stagger: 0.12, ease: "power4.out" })
      .from("#hero .kicker,#hero .sub,#hero .acoes", { y: 24, autoAlpha: 0, stagger: 0.1 }, "-=.6")
      .from(".cordas path", { strokeDasharray: 2200, strokeDashoffset: 2200, duration: 1.6 }, "<")
      .from("#hero .balao", { scale: 0.4, autoAlpha: 0, y: 20, stagger: 0.45, ease: "back.out(2)" }, "-=1");
    // a folha seguinte cobre o hero enquanto ele recua
    ScrollTrigger.create({ trigger: "#hero", start: "bottom bottom", end: "bottom top", pin: true, pinSpacing: false });
    gsap.to("#hero .wrap,#hero .bg", { yPercent: -8, scale: 0.94, opacity: 0.35, ease: "none", scrollTrigger: { trigger: "#hero", start: "bottom bottom", end: "bottom top", scrub: true } });

    gsap.from("#mestres .palco", { y: 120, scale: 0.9, ease: "none", scrollTrigger: { trigger: "#mestres", start: "top bottom", end: "top 25%", scrub: true } });

    // títulos sobem por máscara; textos acendem palavra por palavra
    $$(".titulo").forEach((t) => {
      if (!$(".linha", t)) { const s = el("span", { textContent: t.textContent }), l = el("span", { className: "linha" }); l.append(s); t.textContent = ""; t.append(l); }
      gsap.from($$(".linha>span", t), { yPercent: 110, duration: 0.9, stagger: 0.14, ease: "power4.out", ...quando(t) });
    });
    $$(".palavras").forEach((p) => {
      const texto = p.textContent; p.textContent = "";
      texto.split(" ").forEach((w) => p.append(el("span", { textContent: w }), " "));
      gsap.fromTo(p.children, { opacity: 0.15 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: p, start: "top 90%", end: "top 55%", scrub: true } });
    });

    // conversa: os dois lados se abrem e os balões respondem um ao outro
    const c = gsap.timeline({ scrollTrigger: { trigger: ".conversa", start: "top 85%", end: "center 45%", scrub: 0.5 } });
    c.from(".escuro", { xPercent: -101 }).from(".ambar", { xPercent: 101 }, "<");
    const [p1, p2] = $$(".escuro .balao"), [r1, r2, r3] = $$(".ambar .balao");
    [p1, r1, p2, r2, r3].forEach((b) => c.from(b, { scale: 0.3, autoAlpha: 0, y: 20, ease: "back.out(2)" }));
    gsap.from(".conversa .barras i", { scaleY: 0.1, stagger: { each: 0.03, repeat: -1, yoyo: true }, duration: 0.4 });

    // história: cena presa; foto e texto de cada capítulo entram em sequência
    const cena = $(".cena"), figs = $$("figure", cena), arts = $$("article", cena);
    cena.classList.add("presa");
    gsap.set(figs.slice(1), { clipPath: "inset(100% 0 0 0)" });
    gsap.set(arts.slice(1), { autoAlpha: 0, y: 60 });
    const h = gsap.timeline({ scrollTrigger: { trigger: "#historia", start: "top top", end: "+=260%", pin: true, scrub: 0.6 } });
    [1, 2].forEach((i) => {
      h.to(arts[i - 1], { autoAlpha: 0, y: -60, duration: 0.5 }, "+=0.6")
        .to(figs[i], { clipPath: "inset(0% 0 0 0)", duration: 1 }, "<")
        .to(arts[i], { autoAlpha: 1, y: 0, duration: 0.5 }, "-=0.4");
    });
    h.to({}, { duration: 0.6 });

    gsap.from("#frase blockquote", { scale: 0.72, borderRadius: 80, ease: "none", scrollTrigger: { trigger: "#frase", start: "top bottom", end: "center center", scrub: true } });
    gsap.from("#cal span", { scale: 0, stagger: 0.015, ease: "back.out(2)", ...quando("#cal") });
    $$(".lista li").forEach((li, i) => gsap.from(li, { x: i % 2 ? 120 : -120, autoAlpha: 0, duration: 0.8, ease: "power3.out", ...quando(li, { start: "top 92%" }) }));
    if ($("#galeria")) gsap.from("#galeria .masonry img:nth-child(-n+8)", { y: 90, autoAlpha: 0, stagger: 0.08, ...quando("#galeria .masonry") });

    // depoimentos: passam sozinhos, em sentidos opostos; a rolagem acelera
    $(".trilhos").classList.add("auto");
    $$(".trilho").forEach((t) => (t.style.overflow = "hidden"));
    const voltas = filas.map((f, i) => gsap.fromTo(f, { xPercent: i ? -50 : 0 }, { xPercent: i ? 0 : -50, duration: 32, ease: "none", repeat: -1 }));
    ScrollTrigger.create({ trigger: "#depoimentos", start: "top bottom", end: "bottom top", onUpdate: (s) => voltas.forEach((v) => { v.timeScale(1 + Math.min(Math.abs(s.getVelocity()) / 250, 5)); gsap.to(v, { timeScale: 1, duration: 1, overwrite: true }); }) });
    const trilhos = $(".trilhos");
    const pausa = (v) => voltas.forEach((t) => t.paused(v));
    trilhos.onpointerenter = () => pausa(true); trilhos.onpointerleave = () => pausa(false);
    window.pararDepoimentos = (tudo) => { voltas.forEach((v) => (tudo ? v.pause(0) : v.play())); if (tudo) gsap.set(filas, { clearProps: "transform" }); };

    // passos: cartões que se empilham
    const li = $$(".passos li");
    li.forEach((cartao, i) => {
      gsap.from(cartao, { y: 100, autoAlpha: 0, duration: 0.7, ...quando(cartao, { start: "top 90%" }) });
      gsap.from($("b", cartao), { scale: 0.2, rotate: -20, duration: 0.8, ease: "back.out(2)", ...quando(cartao) });
    });
    gsap.from("#faq details", { x: 60, autoAlpha: 0, stagger: 0.12, ...quando("#faq details") });

    // chamada final: a foto abre de um quadro para a tela toda
    gsap.fromTo("#final .quadro", { clipPath: "inset(18% 14% 18% 14% round 40px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: "#final", start: "top 80%", end: "top 10%", scrub: true } });
    gsap.from("#final .barras i", { scaleY: 0, stagger: 0.03, ...quando("#final .barras") });
    gsap.from(".mapa", { x: 80, autoAlpha: 0, duration: 0.8, ...quando(".topo") });
    gsap.from("#contato form>*", { y: 30, autoAlpha: 0, stagger: 0.08, ...quando(".topo") });
    gsap.from(".gigante", { yPercent: 70, ease: "none", scrollTrigger: { trigger: ".gigante", start: "top bottom", end: "bottom bottom", scrub: true } });
    gsap.from("#fixo", { y: 90, autoAlpha: 0, scrollTrigger: { trigger: "#mestres", start: "top 60%", toggleActions: "play none none reverse" } });
  });
}
$("#todos").onclick = (e) => {
  const b = e.currentTarget, tudo = $(".trilhos").classList.toggle("tudo");
  b.setAttribute("aria-expanded", tudo); b.textContent = tudo ? "Ver menos" : "Ver todos";
  window.pararDepoimentos?.(tudo); window.ScrollTrigger?.refresh();
};

/* abertura: loading, depois o vídeo (igual à demo anterior) */
(function () {
  const loader = $("#loader"), intro = $("#intro"), video = $("video", intro);
  document.body.style.overflow = "hidden";
  let acabou = false;
  const fim = () => { if (acabou) return; acabou = true; intro.classList.add("out"); document.body.style.overflow = ""; video.pause(); entradaHero?.play(); setTimeout(() => { intro.remove(); window.ScrollTrigger?.refresh(); }, 800); };
  $("button", intro).onclick = fim;
  setTimeout(() => {
    loader.classList.add("out"); setTimeout(() => loader.remove(), 800);
    if (acabou) return;
    video.src = innerHeight > innerWidth ? "video/capoeira-ginga-mobile.mp4" : "video/capoeira-ginga.mp4";
    video.onended = fim; video.onerror = fim; video.play().catch(fim);
  }, 1600);
})();
addEventListener("load", () => window.ScrollTrigger?.refresh());
