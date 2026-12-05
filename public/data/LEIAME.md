# Dados públicos do Portal do Eixo 1 — CP2b

Todos os arquivos CSV publicados nesta pasta estão em UTF-8, separados por vírgula, com ponto como separador decimal (padrão interoperável para R, Python e QGIS). Frações são proporções entre `0` e `1`.

> **Política de abertura:** este portal publica exclusivamente dados de fontes públicas (PILAR-2b, REDU V3, ANP Dados Abertos, IBGE, SNIS e MapBiomas). Nenhuma base privada ou interna entra nesta pasta.

## Fontes públicas de referência

| # | Fonte | Escopo | Licença / Acesso |
| --- | --- | --- | --- |
| [1] | PILAR-2b / CP2b v5.1 (NIPE/UNICAMP, 24/09/2026) | Cascata de potencial N1–N4 (645 municípios de SP, 17 substratos) | Software GPL-3.0; dados públicos `[A CONFIRMAR: DOI e licença no REDU V3]` |
| [2] | Repositório REDU — UNICAMP (V3) | Depósito institucional das bases do Eixo 1 | `[A CONFIRMAR: DOI e licença declarada no REDU V3]` |
| [3] | ANP — Dados Abertos (Produção de Biometano) | Produção mensal de biometano e biometano comprimido por UF (extração de referência: 23/11/2026; série gráfica adiada por revisões retroativas da ANP) | Dados abertos públicos (gov.br / ANP) |
| [4] | IBGE — PAM, PPM e Censo Demográfico | Produção agrícola, rebanhos municipais e malha territorial (SIRGAS 2000 / EPSG:4674) | Dados públicos (IBGE) |
| [5] | SNIS — Resíduos Sólidos e Esgotamento Sanitário | Coleta de RSU e atendimento/tratamento de esgoto municipal (ref. 2022) | Dados públicos (Ministério das Cidades / SNIS) |
| [6] | MapBiomas Brasil | Uso e cobertura da terra e camadas públicas de infraestrutura | CC BY 4.0 (MapBiomas) |

## Tabelas publicadas

| Arquivo | Conteúdo | Fonte |
| --- | --- | --- |
| `figuras/fig01_cascata_n1_n4_sp.csv` | Totais estaduais de SP (soma dos 645 municípios) nos níveis `N1`, `N2`, `N3` e `N4`, nos cenários `min`, `med` e `max` em `Nm³ CH₄/ano`, além de `biometano_eq_med_nm3_ano` para `N3` e `N4` (fator `1,03125` sobre `CH₄`). No nível `N3` já está descontado o uso existente (`U = 228.515.277,82 Nm³ CH₄/ano`). | [1] |
