export interface ClassEvent {
  day: string
  time: string
  name: string
  instructor: string
  level: string
  corda: string
}

export const classEvents: ClassEvent[] = [
  {
    day: "Segunda",
    time: "19:00",
    name: "Capoeira Infantil",
    instructor: "Professor Joao",
    level: "Iniciante",
    corda: "verde",
  },
  {
    day: "Terca",
    time: "20:30",
    name: "Capoeira Angola",
    instructor: "Mestre Coragem",
    level: "Avancado",
    corda: "marrom",
  },
  {
    day: "Quarta",
    time: "19:00",
    name: "Musicalizacao",
    instructor: "Professora Ana",
    level: "Livre",
    corda: "azul",
  },
  {
    day: "Quinta",
    time: "20:30",
    name: "Roda de Capoeira",
    instructor: "Mestre Coragem",
    level: "Todos",
    corda: "amarelo",
  },
  {
    day: "Sexta",
    time: "19:00",
    name: "Treino Livre",
    instructor: "Monitor Pedro",
    level: "Intermediario",
    corda: "vermelho",
  },
  {
    day: "Sabado",
    time: "10:00",
    name: "Capoeira Angola",
    instructor: "Mestre Coragem",
    level: "Iniciante",
    corda: "verde",
  },
]
