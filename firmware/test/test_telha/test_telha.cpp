#include <unity.h>

#include "telha.h"

using telha::Banda;
using telha::Bem;
using telha::Estado;
using telha::Leitura;

static Leitura leitura(uint8_t amplitude, uint16_t impactos, uint8_t chuva,
                       bool ok = true) {
  return Leitura{amplitude, impactos, chuva, ok};
}

void test_limiares_carro() {
  const auto l = telha::limiaresDe(Bem::CarroNaRua);
  TEST_ASSERT_EQUAL_UINT8(45, l.suspeito);
  TEST_ASSERT_EQUAL_UINT8(60, l.granizo);
  TEST_ASSERT_EQUAL_UINT8(78, l.forte);
  TEST_ASSERT_EQUAL_UINT8(3, l.impactosMinimos);
  const auto placa = telha::limiaresDe(Bem::PlacaSolar);
  TEST_ASSERT_TRUE(placa.forte < l.forte);
}

void test_seco_e_chuva_sem_pedra() {
  TEST_ASSERT_EQUAL(Estado::Seco,
                    telha::classificar(Bem::CarroNaRua, leitura(6, 0, 4)));
  // Chuva forte molha o sensor sem bater forte: nunca granizo.
  TEST_ASSERT_EQUAL(Estado::Chuva,
                    telha::classificar(Bem::CarroNaRua, leitura(28, 1, 92)));
  TEST_ASSERT_EQUAL(Estado::Chuva,
                    telha::classificar(Bem::CarroNaRua, leitura(10, 0, 40)));
}

void test_suspeito_e_isolado() {
  TEST_ASSERT_EQUAL(Estado::Suspeito,
                    telha::classificar(Bem::CarroNaRua, leitura(45, 2, 60)));
  TEST_ASSERT_EQUAL(Estado::Suspeito,
                    telha::classificar(Bem::CarroNaRua, leitura(59, 5, 60)));
  // Impacto forte isolado pode ser galho ou fruta: suspeito.
  TEST_ASSERT_EQUAL(Estado::Suspeito,
                    telha::classificar(Bem::CarroNaRua, leitura(90, 1, 80)));
  TEST_ASSERT_EQUAL(Estado::Suspeito,
                    telha::classificar(Bem::CarroNaRua, leitura(90, 2, 80)));
}

void test_granizo_e_forte() {
  TEST_ASSERT_EQUAL(Estado::Granizo,
                    telha::classificar(Bem::CarroNaRua, leitura(60, 3, 78)));
  TEST_ASSERT_EQUAL(Estado::Granizo,
                    telha::classificar(Bem::CarroNaRua, leitura(66, 9, 78)));
  TEST_ASSERT_EQUAL(Estado::GranizoForte,
                    telha::classificar(Bem::CarroNaRua, leitura(78, 9, 85)));
  TEST_ASSERT_EQUAL(Estado::GranizoForte,
                    telha::classificar(Bem::CarroNaRua, leitura(100, 26, 85)));
}

void test_mesma_pancada_bens_diferentes() {
  TEST_ASSERT_EQUAL(Estado::GranizoForte,
                    telha::classificar(Bem::EstufaEHorta, leitura(70, 6, 80)));
  TEST_ASSERT_EQUAL(Estado::Granizo,
                    telha::classificar(Bem::CarroNaRua, leitura(70, 6, 80)));
}

void test_sem_leitura_nunca_seco() {
  TEST_ASSERT_EQUAL(Estado::SemLeitura,
                    telha::classificar(Bem::CarroNaRua, leitura(0, 0, 0, false)));
  TEST_ASSERT_EQUAL(Estado::SemLeitura,
                    telha::classificar(Bem::CarroNaRua, leitura(90, 9, 90, false)));
}

void test_limiar_proprio() {
  const auto l = telha::limiaresComForteProprio(Bem::CarroNaRua, 90);
  TEST_ASSERT_EQUAL_UINT8(54, l.suspeito);
  TEST_ASSERT_EQUAL_UINT8(72, l.granizo);
  TEST_ASSERT_EQUAL_UINT8(90, l.forte);
  TEST_ASSERT_EQUAL_UINT8(78, telha::limiaresComForteProprio(Bem::CarroNaRua, 10).forte);
}

void test_histerese() {
  const auto l = telha::limiaresDe(Bem::CarroNaRua);
  TEST_ASSERT_EQUAL(Estado::Granizo,
                    telha::estadoComHisterese(Estado::Granizo, l, leitura(56, 4, 70)));
  TEST_ASSERT_EQUAL(Estado::Suspeito,
                    telha::estadoComHisterese(Estado::Granizo, l, leitura(50, 4, 70)));
  TEST_ASSERT_EQUAL(Estado::GranizoForte,
                    telha::estadoComHisterese(Estado::GranizoForte, l, leitura(74, 9, 85)));
  TEST_ASSERT_EQUAL(Estado::GranizoForte,
                    telha::estadoComHisterese(Estado::Seco, l, leitura(90, 9, 85)));
  TEST_ASSERT_EQUAL(Estado::SemLeitura,
                    telha::estadoComHisterese(Estado::Granizo, l, leitura(0, 0, 0, false)));
}

void test_indice_de_impacto() {
  TEST_ASSERT_EQUAL_INT(0, telha::indiceDeImpacto(200, 200, 3600));
  TEST_ASSERT_EQUAL_INT(100, telha::indiceDeImpacto(3600, 200, 3600));
  TEST_ASSERT_EQUAL_INT(50, telha::indiceDeImpacto(1900, 200, 3600));
  TEST_ASSERT_EQUAL_INT(0, telha::indiceDeImpacto(100, 200, 3600));
  TEST_ASSERT_EQUAL_INT(-1, telha::indiceDeImpacto(1000, 3500, 3600));
  TEST_ASSERT_EQUAL_INT(-1, telha::indiceDeImpacto(1000, 200, 5000));
}

void test_bandas_supervisao_e_umidade() {
  TEST_ASSERT_EQUAL(Banda::Falha, telha::bandaSupervisao(300));
  TEST_ASSERT_EQUAL(Banda::Molhado, telha::bandaSupervisao(301));
  TEST_ASSERT_EQUAL(Banda::Molhado, telha::bandaSupervisao(1500));
  TEST_ASSERT_EQUAL(Banda::Seco, telha::bandaSupervisao(1501));
  TEST_ASSERT_EQUAL(Banda::Seco, telha::bandaSupervisao(3300));
  TEST_ASSERT_EQUAL(Banda::Falha, telha::bandaSupervisao(3301));
  TEST_ASSERT_EQUAL_INT(0, telha::umidadeChuvaPct(3300));
  TEST_ASSERT_EQUAL_INT(50, telha::umidadeChuvaPct(1800));
  TEST_ASSERT_EQUAL_INT(-1, telha::umidadeChuvaPct(100));
}

void test_nomes_e_severidade() {
  TEST_ASSERT_EQUAL_STRING("seco", telha::nomeEstado(Estado::Seco));
  TEST_ASSERT_EQUAL_STRING("granizo-forte", telha::nomeEstado(Estado::GranizoForte));
  TEST_ASSERT_EQUAL_STRING("sem-leitura", telha::nomeEstado(Estado::SemLeitura));
  TEST_ASSERT_EQUAL_UINT8(0, telha::severidade(Estado::Seco));
  TEST_ASSERT_EQUAL_UINT8(3, telha::severidade(Estado::GranizoForte));
  TEST_ASSERT_EQUAL_UINT8(2, telha::severidade(Estado::SemLeitura));
}

void test_relogio_com_volta() {
  TEST_ASSERT_EQUAL_UINT32(20, telha::decorridoMs(0xFFFFFFF6u, 10u));
  TEST_ASSERT_EQUAL_UINT32(500, telha::decorridoMs(1000, 1500));
}

void test_token() {
  TEST_ASSERT_TRUE(telha::tokenConfere("token-longo-de-teste-123",
                                       "token-longo-de-teste-123"));
  TEST_ASSERT_FALSE(telha::tokenConfere("token-longo-de-teste-123",
                                        "token-longo-de-teste-124"));
  TEST_ASSERT_FALSE(telha::tokenConfere("curto", "curto"));
  TEST_ASSERT_FALSE(telha::tokenConfere(nullptr, "token-longo-de-teste-123"));
}

void test_entrada_token_malformada() {
  // ESP-09 (ETSI EN 303 645, 5.13): tamanho, estrutura e conteudo.
  TEST_ASSERT_TRUE(telha::entradaTokenValida("token-longo-de-teste-123"));
  TEST_ASSERT_FALSE(telha::entradaTokenValida(nullptr));
  TEST_ASSERT_FALSE(telha::entradaTokenValida(""));
  TEST_ASSERT_FALSE(telha::entradaTokenValida("curto-demais-15"));
  TEST_ASSERT_FALSE(telha::entradaTokenValida("token com espaco aqui"));
  TEST_ASSERT_FALSE(telha::entradaTokenValida("token-com-quebra\nlinha"));
  char gigante[300];
  for (int i = 0; i < 299; i++) gigante[i] = 'a';
  gigante[299] = '\0';
  TEST_ASSERT_FALSE(telha::entradaTokenValida(gigante));
  TEST_ASSERT_FALSE(telha::tokenConfere("token-longo-de-teste-123", gigante));
}

void test_url_local() {
  TEST_ASSERT_TRUE(telha::urlLocalSegura("http://192.168.1.50:8080/telha"));
  TEST_ASSERT_TRUE(telha::urlLocalSegura("http://10.0.0.8/hook"));
  TEST_ASSERT_FALSE(telha::urlLocalSegura("http://8.8.8.8/hook"));
  TEST_ASSERT_FALSE(telha::urlLocalSegura("https://192.168.1.50/hook"));
  TEST_ASSERT_FALSE(telha::urlLocalSegura("http://evil.example.com/hook"));
  TEST_ASSERT_FALSE(telha::urlLocalSegura(nullptr));
  TEST_ASSERT_FALSE(telha::ipv4Privado(172, 32, 0, 1));
}

int main(int, char**) {
  UNITY_BEGIN();
  RUN_TEST(test_limiares_carro);
  RUN_TEST(test_seco_e_chuva_sem_pedra);
  RUN_TEST(test_suspeito_e_isolado);
  RUN_TEST(test_granizo_e_forte);
  RUN_TEST(test_mesma_pancada_bens_diferentes);
  RUN_TEST(test_sem_leitura_nunca_seco);
  RUN_TEST(test_limiar_proprio);
  RUN_TEST(test_histerese);
  RUN_TEST(test_indice_de_impacto);
  RUN_TEST(test_bandas_supervisao_e_umidade);
  RUN_TEST(test_nomes_e_severidade);
  RUN_TEST(test_relogio_com_volta);
  RUN_TEST(test_token);
  RUN_TEST(test_entrada_token_malformada);
  RUN_TEST(test_url_local);
  return UNITY_END();
}
