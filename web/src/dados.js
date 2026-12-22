// Dados datados com fonte. Sem fingir tempo real: cada fato carrega
// fonte, data e validade. scripts/frescor-dados.py reprova o CI
// quando a validade vence, para o texto ser atualizado ou retirado.
export const CONTEXTO_INMET = Object.freeze({
  titulo: "Tempestade com granizo em 3.245 municípios",
  fonte: "Instituto Nacional de Meteorologia (INMET), alerta de tempestade de perigo potencial",
  dataPublicacao: "2026-12-20",
  validoAte: "2027-01-31",
  url: "https://alertas2.inmet.gov.br/",
  fatos: Object.freeze([
    "Em 20/12/2026 o INMET manteve alerta de tempestade de perigo potencial para 3.245 municípios de 16 estados.",
    "A previsão do alerta era de chuva de 20 a 30 mm por hora ou até 50 mm no dia, ventos de 40 a 60 km/h e queda de granizo.",
    "Para 21/12/2026, um novo alerta cobria 1.352 municípios de 10 estados.",
    "O alerta cobre milhares de municípios de uma vez: ele não diz se a pedra está batendo no seu telhado agora. É esse impacto no ponto que este projeto mede.",
  ]),
});

export const LEITURA_DO_ALERTA = Object.freeze({
  fonte: "INMET, escala de severidade dos alertas (amarelo, laranja e vermelho) e instruções do alerta de tempestade",
  dataConferencia: "2026-12-22",
  validoAte: "2027-06-30",
  url: "https://alertas2.inmet.gov.br/",
  texto:
    "No alerta de tempestade, a orientação oficial é não se abrigar debaixo de árvores, não estacionar perto de torres e placas e desligar aparelhos elétricos. Este projeto não substitui o alerta oficial nem a Defesa Civil: ele escuta a pancada na sua telha e avisa quando o impacto repetido indica granizo, para recolher o carro e cobrir a placa no começo da pedra, não depois do estrago.",
});

export const CENARIOS = Object.freeze([
  { id: "seco", nome: "Telhado seco", tipo: "carro-na-rua", amplitude: 6, impactosFortes: 0, chuvaPct: 4, leituraOk: true },
  { id: "chuva-forte", nome: "Chuva forte sem pedra", tipo: "carro-na-rua", amplitude: 28, impactosFortes: 1, chuvaPct: 92, leituraOk: true },
  { id: "suspeito", nome: "Impactos suspeitos", tipo: "carro-na-rua", amplitude: 52, impactosFortes: 4, chuvaPct: 64, leituraOk: true },
  { id: "granizo", nome: "Granizo começando", tipo: "carro-na-rua", amplitude: 66, impactosFortes: 9, chuvaPct: 78, leituraOk: true },
  { id: "granizo-forte", nome: "Pancada forte de pedra", tipo: "carro-na-rua", amplitude: 88, impactosFortes: 26, chuvaPct: 85, leituraOk: true },
  { id: "sem-leitura", nome: "Sensor sem leitura", tipo: "carro-na-rua", amplitude: 30, impactosFortes: 0, chuvaPct: 40, leituraOk: false },
]);
