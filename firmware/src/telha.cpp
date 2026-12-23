#include "telha.h"

#include <cstring>

namespace telha {

Limiares limiaresDe(Bem bem) {
  switch (bem) {
    case Bem::CarroNaRua: return {45, 60, 78, 3};
    case Bem::PlacaSolar: return {40, 55, 72, 3};
    case Bem::CoberturaFragil: return {42, 58, 75, 3};
    case Bem::EstufaEHorta: return {38, 52, 68, 3};
    case Bem::Outro: return {45, 60, 78, 3};
  }
  return {45, 60, 78, 3};
}

Limiares limiaresComForteProprio(Bem bem, uint8_t forte) {
  if (forte < 30 || forte > 100) return limiaresDe(bem);
  return {static_cast<uint8_t>(forte * 6 / 10),
          static_cast<uint8_t>(forte * 8 / 10),
          forte,
          limiaresDe(bem).impactosMinimos};
}

Estado classificarComLimiares(const Limiares& limiares, const Leitura& leitura) {
  if (!leitura.leituraOk) return Estado::SemLeitura;
  const bool repetido = leitura.impactosFortes >= limiares.impactosMinimos;
  if (leitura.amplitude >= limiares.forte && repetido) return Estado::GranizoForte;
  if (leitura.amplitude >= limiares.granizo && repetido) return Estado::Granizo;
  if (leitura.amplitude >= limiares.suspeito && leitura.impactosFortes >= 2) {
    return Estado::Suspeito;
  }
  if (leitura.amplitude >= limiares.granizo && !repetido) return Estado::Suspeito;
  if (leitura.chuvaPct >= 25) return Estado::Chuva;
  return Estado::Seco;
}

Estado classificar(Bem bem, const Leitura& leitura) {
  return classificarComLimiares(limiaresDe(bem), leitura);
}

const char* nomeEstado(Estado estado) {
  switch (estado) {
    case Estado::Seco: return "seco";
    case Estado::Chuva: return "chuva";
    case Estado::Suspeito: return "suspeito";
    case Estado::Granizo: return "granizo";
    case Estado::GranizoForte: return "granizo-forte";
    case Estado::SemLeitura: return "sem-leitura";
  }
  return "sem-leitura";
}

uint8_t severidade(Estado estado) {
  switch (estado) {
    case Estado::Seco: return 0;
    case Estado::Chuva: return 1;
    case Estado::Suspeito: return 1;
    case Estado::Granizo: return 2;
    case Estado::GranizoForte: return 3;
    case Estado::SemLeitura: return 2;
  }
  return 2;
}

Estado estadoComHisterese(Estado anterior, const Limiares& limiares,
                          const Leitura& leitura, uint8_t margem) {
  const Estado atual = classificarComLimiares(limiares, leitura);
  if (atual == Estado::SemLeitura || anterior == Estado::SemLeitura) return atual;
  if (static_cast<uint8_t>(atual) >= static_cast<uint8_t>(anterior)) return atual;
  if (anterior != Estado::Suspeito && anterior != Estado::Granizo &&
      anterior != Estado::GranizoForte) {
    return atual;
  }
  uint8_t limiarDoAnterior = limiares.suspeito;
  if (anterior == Estado::GranizoForte) limiarDoAnterior = limiares.forte;
  if (anterior == Estado::Granizo) limiarDoAnterior = limiares.granizo;
  const uint8_t margemOk = margem > 30 ? 30 : margem;
  if (static_cast<int>(leitura.amplitude) + margemOk >= limiarDoAnterior) {
    return anterior;
  }
  return atual;
}

int indiceDeImpacto(int picoAdc, int baseAdc, int fundoAdc) {
  if (baseAdc < 0 || fundoAdc > 4095 || fundoAdc - baseAdc < 200) return -1;
  const int indice = (picoAdc - baseAdc) * 100 / (fundoAdc - baseAdc);
  if (indice < 0) return 0;
  if (indice > 100) return 100;
  return indice;
}

Banda bandaSupervisao(int leituraAdc) {
  const int l = leituraAdc < 0 ? 0 : (leituraAdc > 4095 ? 4095 : leituraAdc);
  if (l <= 300) return Banda::Falha;
  if (l <= 1500) return Banda::Molhado;
  if (l <= 3300) return Banda::Seco;
  return Banda::Falha;
}

int umidadeChuvaPct(int leituraAdc) {
  if (bandaSupervisao(leituraAdc) == Banda::Falha) return -1;
  const int pct = (3300 - leituraAdc) * 100 / 3000;
  if (pct < 0) return 0;
  if (pct > 100) return 100;
  return pct;
}

uint32_t decorridoMs(uint32_t inicioMs, uint32_t agoraMs) {
  // Aritmetica modular: correta mesmo com a volta dos 32 bits.
  return agoraMs - inicioMs;
}

bool entradaTokenValida(const char* recebido) {
  if (recebido == nullptr) return false;
  size_t tamanho = 0;
  for (const char* p = recebido; *p != '\0'; p++) {
    const unsigned char c = static_cast<unsigned char>(*p);
    if (c < 33 || c > 126) return false;
    tamanho++;
    if (tamanho > 128) return false;
  }
  return tamanho >= 16;
}

bool tokenConfere(const char* esperado, const char* recebido) {
  if (esperado == nullptr || !entradaTokenValida(recebido)) return false;
  const size_t tamEsperado = std::strlen(esperado);
  const size_t tamRecebido = std::strlen(recebido);
  if (tamEsperado == 0 || tamEsperado < 16) return false;
  uint8_t diferenca = (tamEsperado == tamRecebido) ? 0 : 1;
  const size_t maior = tamEsperado > tamRecebido ? tamEsperado : tamRecebido;
  for (size_t i = 0; i < maior; i++) {
    const char a = i < tamEsperado ? esperado[i] : '\0';
    const char b = i < tamRecebido ? recebido[i] : '\0';
    diferenca |= static_cast<uint8_t>(a ^ b);
  }
  return diferenca == 0;
}

bool ipv4Privado(uint8_t a, uint8_t b, uint8_t /*c*/, uint8_t /*d*/) {
  if (a == 10) return true;
  if (a == 172 && b >= 16 && b <= 31) return true;
  if (a == 192 && b == 168) return true;
  if (a == 127) return true;
  return false;
}

bool urlLocalSegura(const char* url) {
  if (url == nullptr) return false;
  const char* prefixo = "http://";
  if (std::strncmp(url, prefixo, 7) != 0) return false;
  const char* host = url + 7;
  unsigned octetos[4] = {0, 0, 0, 0};
  int parte = 0;
  int digitos = 0;
  for (const char* p = host;; p++) {
    if (*p >= '0' && *p <= '9') {
      octetos[parte] = octetos[parte] * 10 + static_cast<unsigned>(*p - '0');
      if (octetos[parte] > 255) return false;
      digitos++;
    } else if (*p == '.' && digitos > 0 && parte < 3) {
      parte++;
      digitos = 0;
    } else if ((*p == ':' || *p == '/' || *p == '\0') && parte == 3 && digitos > 0) {
      break;
    } else {
      return false;
    }
  }
  return ipv4Privado(static_cast<uint8_t>(octetos[0]), static_cast<uint8_t>(octetos[1]),
                     static_cast<uint8_t>(octetos[2]), static_cast<uint8_t>(octetos[3]));
}

}  // namespace telha
