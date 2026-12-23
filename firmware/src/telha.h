#pragma once
#include <cstdint>
#include <cstddef>

// Nucleo puro do Telha que Avisa (sem Arduino): testavel no host.
// A pancada na telha e classificada por dois sinais cruzados: a
// amplitude do impacto (indice de 0 a 100 do piezo) e a repeticao
// dos impactos fortes na janela de 10 s, com a umidade do sensor de
// chuva como confirmacao. Chuva forte sem impacto forte e so chuva;
// impacto forte isolado e suspeito, nunca granizo. Limiares padrao
// sao valores de projeto ajustaveis na calibracao, nao garantia de
// deteccao. Sem leitura nunca vira telhado seco.
namespace telha {

enum class Estado : uint8_t {
  Seco = 0,
  Chuva = 1,
  Suspeito = 2,
  Granizo = 3,
  GranizoForte = 4,
  SemLeitura = 5,
};

enum class Bem : uint8_t {
  CarroNaRua = 0,
  PlacaSolar = 1,
  CoberturaFragil = 2,
  EstufaEHorta = 3,
  Outro = 4,
};

struct Limiares {
  uint8_t suspeito;
  uint8_t granizo;
  uint8_t forte;
  uint8_t impactosMinimos;
};

Limiares limiaresDe(Bem bem);
// Limiar forte proprio do dono (30 a 100): suspeito 60%, granizo
// 80%. Fora da faixa, devolve o padrao do bem.
Limiares limiaresComForteProprio(Bem bem, uint8_t forte);

struct Leitura {
  uint8_t amplitude;        // indice de impacto de 0 a 100
  uint16_t impactosFortes;  // impactos fortes na janela de 10 s
  uint8_t chuvaPct;         // umidade do sensor de chuva, 0 a 100
  bool leituraOk;
};

Estado classificar(Bem bem, const Leitura& leitura);
Estado classificarComLimiares(const Limiares& limiares, const Leitura& leitura);
const char* nomeEstado(Estado estado);
uint8_t severidade(Estado estado);

// Histerese anti-oscilacao: descer do granizo exige a amplitude
// ficar margem abaixo do limiar do estado atual. Subir e imediato.
Estado estadoComHisterese(Estado anterior, const Limiares& limiares,
                          const Leitura& leitura, uint8_t margem = 6);

// Indice de impacto de 0 a 100 a partir do pico do piezo no ADC de
// 12 bits, entre a linha de base e o fundo de escala calibrados.
// Retorna -1 com calibracao invalida.
int indiceDeImpacto(int picoAdc, int baseAdc = 200, int fundoAdc = 3600);

// Supervisao do sensor de chuva no ADC de 12 bits.
enum class Banda : uint8_t { Falha = 0, Molhado = 1, Seco = 2 };
Banda bandaSupervisao(int leituraAdc);
// Umidade da placa de chuva em %; -1 fora das bandas.
int umidadeChuvaPct(int leituraAdc);

// Relogio monotonico com volta de 32 bits (millis do ESP32).
uint32_t decorridoMs(uint32_t inicioMs, uint32_t agoraMs);

// Validacao de entrada de rede (ESP-09, ETSI EN 303 645, provisao
// 5.13): token recebido so e aceito para comparacao com tamanho entre
// 16 e 128 e alfabeto fechado imprimivel sem espaco. Entrada fora
// disso e recusada antes de qualquer comparacao, sem laco do tamanho
// que o atacante mandar.
bool entradaTokenValida(const char* recebido);

// Comparacao de token em tempo constante (sem vazamento por prefixo).
bool tokenConfere(const char* esperado, const char* recebido);

// Webhook so para endereco privado/local (anti-SSRF na rede de casa).
bool ipv4Privado(uint8_t a, uint8_t b, uint8_t c, uint8_t d);
bool urlLocalSegura(const char* url);

// Estado persistido minimo (NVS): maior amplitude, alertas, estado.
struct Persistido {
  uint8_t maiorAmplitude = 0;
  uint32_t alertas = 0;
  uint32_t reconhecimentos = 0;
  uint32_t ultimoEstado = 5;
};

}  // namespace telha
