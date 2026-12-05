# Portal do Eixo 1 — CP2b

Repositório do **Portal do Eixo 1** do **Centro Paulista de Estudos em Biogás e Bioprodutos (CP2b)** — NIPE/UNICAMP, coordenado pelo Prof. Rubens Lamparelli.

> **Status atual:** rascunho em validação interna. **O deploy automático no GitHub Pages está desligado (somente manual)** em `.github/workflows/deploy.yml` até validação com a diretoria e a equipe de comunicação do CP2b.

---

## 1. Arquitetura e escolhas técnicas

- **Stack:** [Astro 5](https://astro.build/) (`output: 'static'`), combinando facilidade de manutenção direta pelo GitHub (edição de arquivos YAML sem mexer em HTML/CSS) com o **sistema visual e o padrão de dados do [`data_BEPE`](https://github.com/aikiesan/data_BEPE)**.
- **Sistema visual provisório isolado em `src/styles/tokens.css`:** paleta areia/noite/papel (`#ebe8e2` / `#171513` / `#ffffff`) com acento provisório (`#16897f`) e tipografia *Instrument Sans* + *Instrument Serif* itálica. **Nenhum logo do CP2b está incluído nesta etapa** — a identidade visual definitiva será aplicada após validação com a equipe de comunicação do CP2b.
- **Somente dados públicos:** todo o portal usa exclusivamente fontes públicas (**PILAR-2b**, **REDU V3**, **ANP Dados Abertos**, **IBGE**, **SNIS** e **MapBiomas**), com validação automática via Zod (`src/lib/content.ts`) que impede o build se faltar **fonte** ou **licença** em qualquer base.
- **Padrão `data_BEPE` para figuras e dados:** cada figura acompanha seu arquivo CSV público em `public/data/figuras/` e documentação em `public/data/LEIAME.md`.
- **Pronto para inglês (`en`):** configuração i18n pronta em `astro.config.mjs`, `src/i18n/ui.ts` e `content/en/README.md`.

---

## 2. Mapa do site (6 páginas no menu + modelo de boletim)

| Página | Rota | O que contém | Arquivo de edição |
| --- | --- | --- | --- |
| **Início** | `/` | Hero escuro, *statement* + faixa de indicadores públicos (`645` municípios, `6,16 bi Nm³/ano` N4 biometano eq, `~1,2%` realizado ANP nov./2025–out./2026), acesso rápido numerado, **O que fizemos em 2026** (incluindo Workshop Anual de 10/12/2026), missão do Eixo 1 e bloco **Equipe e contato** | `content/pt-br/home.yaml` e `content/pt-br/team.yaml` |
| **Dados e downloads** | `/dados/` | Política de dados abertos, **Figura 01 (Cascata N1→N4 da PILAR-2b v5.1)** com CSV baixável (`fig01_cascata_n1_n4_sp.csv` + `LEIAME.md`), fluxo de organização dos dados e catálogo filtrável (REDU V3, *Data in Brief*, ANP Dados Abertos, IBGE/SNIS/MapBiomas) | `content/pt-br/datasets.yaml` |
| **Ferramentas** | `/ferramentas/` | Ficha pública da plataforma **PILAR-2b** (INPI, GPL-3.0, titular UNICAMP), recursos, bases públicas integradas e citação | `content/pt-br/tools.yaml` |
| **Boletins** | `/boletins/` e `/boletins/[slug]/` | Calendário mensal de **12 boletins de 2027** (todos com status **em preparação** e sem texto: jan = ciclo do biogás, fev = atualização Boletim 02, mar–dez = abstracts adaptados do III BBC Brazil marcados como `[EXEMPLO]`) + **1 modelo demonstrativo** em `/boletins/modelo-exemplo/` claramente marcado `[EXEMPLO]` | `content/pt-br/boletins.yaml` |
| **Para os outros eixos** | `/para-os-outros-eixos/` | Passo a passo em 4 etapas, exemplos de perguntas respondidas pelas bases públicas e checklist para solicitar apoio/recortes | `content/pt-br/other-axes.yaml` |
| **Plano de comunicação** | `/plano-de-comunicacao/` | Proposta **em validação** com aviso explícito de governança conjunta (não passa por cima da equipe de comunicação do CP2b), dividida em **Visão para a Diretoria** e **Visão para a Equipe de Comunicação** | `content/pt-br/communication-plan.yaml` |

---

## 3. Estrutura do repositório

```text
Portal_Eixo_1_CP2b/
├── .github/workflows/deploy.yml         # Deploy no GitHub Pages (DESLIGADO — somente manual)
├── astro.config.mjs                     # Astro estático + base GitHub Pages + i18n
├── content/
│   ├── pt-br/                           # <-- ONDE EDITAR TODO O CONTEÚDO PELO GITHUB (YAML)
│   │   ├── site.yaml                    # Menu, wordmark, aviso de status e rodapé
│   │   ├── home.yaml                    # Capa, indicadores, acesso rápido e resumo 2026
│   │   ├── team.yaml                    # Bloco Equipe e contato (exibido no Início)
│   │   ├── datasets.yaml                # Catálogo público e dados da Figura 01
│   │   ├── tools.yaml                   # Ferramentas públicas (PILAR-2b)
│   │   ├── boletins.yaml                # Calendário 2027 (em preparação) + modelo [EXEMPLO]
│   │   ├── other-axes.yaml              # Guia para os outros eixos
│   │   └── communication-plan.yaml      # Proposta em validação (Diretoria e Comunicação)
│   └── en/README.md                     # Guia para ativar versão em inglês depois
├── public/
│   ├── favicon.svg                      # Ícone provisório (sem logo CP2b)
│   ├── images/logos/README.md           # Reservado para logos oficiais após validação
│   └── data/
│       ├── LEIAME.md                    # Dicionário de dados e fontes públicas
│       └── figuras/
│           └── fig01_cascata_n1_n4_sp.csv
└── src/
    ├── components/                      # Header, Footer, PageHeader, CascadeFigure, RichText
    ├── i18n/ui.ts                       # Rótulos de interface (PT-BR e EN)
    ├── layouts/BaseLayout.astro         # Layout acessível com Instrument Sans + Serif
    ├── lib/                             # Validador Zod de YAML, helpers de URL e marcadores
    ├── pages/                           # As 6 páginas + rota dinâmica /boletins/[slug]
    └── styles/
        ├── tokens.css                   # <-- PALETA PROVISÓRIA ISOLADA AQUI
        └── global.css                   # Estilos responsivos e acessíveis
```

---

## 4. Como rodar localmente

Pré-requisito: **Node.js 20 ou superior**.

```bash
npm install
npm run dev
```

Abra `http://localhost:4321/Portal_Eixo_1_CP2b/`.

Outros comandos:

```bash
npm run check   # Checa TypeScript e templates Astro
npm run build   # Valida os arquivos YAML e gera ./dist
npm run preview # Visualiza o build estático localmente
```

> **Windows PowerShell:** se a política de execução bloquear `npm.ps1`, utilize `npm.cmd install`, `npm.cmd run dev`, `npm.cmd run check` e `npm.cmd run build`.

---

## 5. Publicação no GitHub Pages (desligada até autorização)

O workflow `.github/workflows/deploy.yml` está configurado **apenas com `workflow_dispatch`** (sem gatilho automático no `push`).

Quando a diretoria e a equipe de comunicação do CP2b aprovarem a publicação:
1. Em **Settings → Pages**, configure **Source: GitHub Actions**.
2. Dispare manualmente em **Actions → Publicar Portal no GitHub Pages (somente manual) → Run workflow** (ou adicione `push: branches: ['main']` em `deploy.yml`).

---

## 6. Como editar conteúdo e publicar boletins pelo GitHub

- **Textos, links, catálogo e equipe:** edite os arquivos em `content/pt-br/*.yaml` diretamente pela interface do GitHub.
- **Publicar um boletim do calendário 2027:** abra `content/pt-br/boletins.yaml`, altere `status: "em_preparacao"` para `status: "publicado"` e preencha `titulo`, `pergunta`, `autores`, `fonteDados`, `dataPublicacao`, `zenodoDoi`, `figura` e os 4 itens de `paragrafos`. A página `/boletins/<slug>/` passa a ser gerada automaticamente no próximo build.
- **Identidade visual oficial:** quando aprovada pela equipe de comunicação do CP2b, atualize as cores em `src/styles/tokens.css` e adicione os logos em `public/images/logos/`.
- **Marcadores visuais automáticos:** o componente `RichText.astro` destaca automaticamente `[A CONFIRMAR...]` (âmbar) e `[EXEMPLO]` (lilás) nas páginas até serem substituídos nos arquivos YAML.

---

## 7. Pendências (`[A CONFIRMAR]` e `[EXEMPLO]`) por arquivo

### `content/pt-br/site.yaml`
- [ ] `[A CONFIRMAR: título oficial completo do Eixo 1 no CP2b]`
- [ ] `[A CONFIRMAR: número do processo FAPESP do CP2b e texto padrão de agradecimento institucional]`
- [ ] `[A CONFIRMAR: e-mail institucional]`
- [ ] `[A CONFIRMAR: URL oficial do CP2b]`
- [ ] `[A CONFIRMAR: URL e DOI do depósito REDU V3]`

### `content/pt-br/home.yaml`
- [ ] `[A CONFIRMAR: parágrafo curto descrevendo o escopo científico oficial do Eixo 1 no plano de trabalho do CP2b]`
- [ ] `[A CONFIRMAR: objetivo central 1 / 2 / 3 do Eixo 1 no CP2b]`
- [ ] `[A CONFIRMAR: mês/2026]` (REDU V3, PILAR-2b, Data in Brief)
- [ ] `[A CONFIRMAR: resumo em 1–2 frases do conteúdo e do status atual da versão V3 no REDU/UNICAMP]`
- [ ] `[A CONFIRMAR: número/data do registro]` (PILAR-2b no INPI)
- [ ] `[A CONFIRMAR: estágio atual]` (*Data in Brief*)
- [ ] `[A CONFIRMAR: local e programação]` (Workshop Anual — 10/12/2026)

### `content/pt-br/team.yaml`
- [ ] **Prof. Rubens Lamparelli:** `[A CONFIRMAR: titulação completa e área de atuação resumida]`, `[A CONFIRMAR: link Lattes / ORCID / página institucional]`
- [ ] **Lucas Nakamura Cerejo:** `[A CONFIRMAR: resumo da atuação no Eixo 1...]`, `[A CONFIRMAR: link Lattes / ORCID / GitHub]`
- [ ] **Demais membros:** `[A CONFIRMAR: demais pesquisadores, alunos e colaboradores do Eixo 1]`
- [ ] **Contato:** `[A CONFIRMAR: e-mail de contato do Eixo 1]`, `[A CONFIRMAR: endereço completo / Campinas-SP]`

### `content/pt-br/datasets.yaml` e `public/data/LEIAME.md`
- [ ] **REDU V3:** `[A CONFIRMAR: Disponível no REDU V3 / Em publicação]`, `[A CONFIRMAR: demais formatos]`, `[A CONFIRMAR: licença declarada no REDU V3]`, `[A CONFIRMAR: DOI oficial do REDU V3]`, `[A CONFIRMAR: link direto para o registro no REDU/UNICAMP (V3)]`, `[A CONFIRMAR: citação completa da base REDU V3]`
- [ ] **Data in Brief:** `[A CONFIRMAR: lista completa de autores]`, `[A CONFIRMAR: período]`, `[A CONFIRMAR: ano previsto]`, `[A CONFIRMAR: licença prevista]`, `[A CONFIRMAR: DOI]`, `[A CONFIRMAR: link]`, `[A CONFIRMAR: referência bibliográfica]`
- [ ] **Fontes primárias (IBGE/SNIS/MapBiomas):** `[A CONFIRMAR: links diretos curados]`

### `content/pt-br/tools.yaml`
- [ ] **PILAR-2b:** status da versão pública, funcionalidades resumidas, número/data do registro INPI, URL pública da plataforma, URL do repositório GPL-3.0, link da documentação e citação recomendada.

### `content/pt-br/boletins.yaml`
- [ ] **Calendário 2027 (todos `em_preparacao`):** colar a grade real de títulos, perguntas, autores e fontes dos abstracts submetidos ao **III BBC Brazil** (março a dezembro, atualmente marcados como `[EXEMPLO]` e `[A CONFIRMAR]`), além de autores finais dos Boletins 01 e 02.
- [ ] **Modelo demonstrativo (`modelo-exemplo`):** remover ou arquivar quando o primeiro boletim real for publicado.

### `content/pt-br/other-axes.yaml`
- [ ] Revisar exemplos de perguntas e associar aos nomes oficiais dos demais eixos do CP2b + definir e-mail/formulário interno de solicitações.

### `content/pt-br/communication-plan.yaml`
- [ ] Preencher ligação formal com indicadores CP2b/FAPESP, decisões específicas da diretoria, estimativa de horas/pessoas, nomes da equipe de comunicação e canais/datas após reunião conjunta.
