// DADOS FICTÍCIOS (o banco hoje não tem evento publicado, aula nem foto). Altere e recarregue.
window.CONFIG = {
  // Seção só aparece com evento publicado. Mostra 3; com mais de 3 surge "Ver mais".
  eventos: [
    { titulo: "[FICTÍCIO] Roda aberta na praça", data: "2027-02-14T09:00", publicado: true },
    { titulo: "[FICTÍCIO] Oficina de berimbau", data: "2027-02-27T14:00", publicado: true },
    { titulo: "[FICTÍCIO] Batizado e troca de cordas", data: "2027-03-20T15:00", publicado: true },
    { titulo: "[FICTÍCIO] Encontro de mestres", data: "2027-04-11T10:00", publicado: true },
  ],
  // Galeria só aparece com 80 ou mais fotos visíveis.
  fotos: Array.from({ length: 90 }, (_, i) => ({ arquivo: "fotos/" + String(i + 1).padStart(2, "0") + ".jpg", visivel: true })),
  diasDeAula: [2, 4, 6], // 0 = domingo
  mapa: "Conjunto Marcos Freire II, Nossa Senhora do Socorro - SE", // localização ilustrativa
};
