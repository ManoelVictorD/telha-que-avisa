# Ligação e bancada: Telha que Avisa

| Peça | Pino do ESP32 |
|---|---|
| Sensor de impacto piezoelétrico (sinal) | GPIO 34 |
| Sensor de chuva (saída analógica) | GPIO 35 |
| Botão de reconhecimento | GPIO 26 |
| LED verde / amarelo / vermelho | GPIO 25 / 33 / 32 |
| Buzzer | GPIO 14 |
| Alimentação | 5 V USB, caixa estanque para a placa |

Piezo: disco colado sob uma telha com cola epóxi ou fita dupla face
de espuma fina, resistor de 1 Mohm em paralelo com o disco e cabo
blindado curto até o GPIO 34, com a malha no terra. Sem o resistor,
o pico satura e demora a cair, e um impacto vira vários.

Sensor de chuva: placa inclinada ao lado da telha escutada, saída
analógica no GPIO 35. As bandas de supervisão da ligação documentada
são: até 300 falha (curto), 301 a 1500 placa molhada, 1501 a 3300
placa seca com circuito íntegro, acima de 3300 falha (cabo rompido).
Confirme as bandas da sua placa na bancada, seca e com água, e
ajuste se a sua placa responder diferente.

Calibração do impacto: com a telha quieta, anote a linha de base do
ADC (padrão 200). Bata na telha com a mão, depois deixe cair gelo de
verdade de cerca de 1 metro sobre a telha escutada e anote o pico:
esse é o fundo de escala de partida (padrão 3600). Chuva de mangueira
sobre a telha não pode passar do limiar suspeito com repetição; se
passar, suba a base ou o limiar forte próprio. Galho caindo uma vez
tem que ficar como suspeito, nunca granizo.

Instalação: telha escutada livre de folha e sujeira, placa de chuva
sem ficar sob a calha, caixa da placa longe de goteira e cabo sem
esticar. O aparelho avisa o começo da pedra: se a pancada já estiver
forte, não saia para mover o carro.

Roteiro de bancada (HIL) para quem montar, sem bancada física neste
ambiente: 1) ligar e conferir o serial (motivo do reinício, maior
amplitude gravada); 2) molhar a placa de chuva e ver o estado chuva
sem buzzer; 3) bater na telha uma vez forte e ver suspeito sem
buzzer; 4) bater repetido por 10 segundos e ver granizo com buzzer;
5) segurar o botão e confirmar o silêncio de 30 minutos; 6)
desligar o cabo da placa de chuva e ver sem leitura com buzzer em
até 2 segundos; 7) com Wi-Fi, abrir a página local, conferir o JSON
de /status e reconhecer com token; 8) reiniciar e conferir a maior
amplitude persistida.
