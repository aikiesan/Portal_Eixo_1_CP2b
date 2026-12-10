"""Gera content/pt-br/acervo.yaml do portal a partir do inventário conferido.

Lista de exclusão explícita e campos em lista branca: nada de caminho local,
nada de dado pessoal. As bases do Data_Biogas aparecem só pelo nome e por
uma frase escrita aqui (DATABIOGAS), sem números, valores ou nomes de rotina.
"""
import csv
import sys
from pathlib import Path

import yaml

SRC = Path(sys.argv[1])
OUT = Path(sys.argv[2])

# Fora da página pública
EXCLUDE = {
    # dados pessoais
    "cda-granjas-suinas-aves-sp", "paranapiacaba-transcricoes-memoria",
    "ccds-fapesp-bv-pessoas-privado", "conab-armazens-cadastrados",
    "databogas-cadastro-plantas-sp-2026", "mapa-sif-estabelecimentos-abate",
    "ibge-censo2022-cnefe-sp", "tse-eleicoes-2026-dados",
    "iluc-nipe-lista-contatos-privado", "ssp-sp-violencia-mulher",
    # sem valor para quem pede dados: vazio, exemplo, backup ou prancha bloqueada
    "cp2b-gee-tmax-pontos-sp", "cp2b-vab-leontief-placeholder",
    "cp2b-legado-v2-sqlite-postgres", "essencial-geo-pranchas-bloqueadas",
    "essencial-analises-censo-cruzado-mulheres-sp",
}

GEOMS = {"ponto", "linha", "polígono", "raster", "tabela", "documento"}

CATEGORIES = [
    ("potencial-biogas", "Potencial de biogás e biometano",
     "Quanto metano os resíduos de cada município podem gerar, do teórico ao logístico.",
     ["potencial de biogás", "potencial de biometano", "digestão anaeróbia", "codigestão", "aproveitamento energético de resíduos"],
     ["biogas potential", "biomethane potential", "anaerobic digestion", "anaerobic co-digestion", "waste-to-energy"]),
    ("residuos-parametros", "Resíduos e parâmetros de conversão",
     "Caracterização dos substratos: BMP, sólidos voláteis, C:N e fatores de disponibilidade.",
     ["caracterização de substratos", "potencial bioquímico de metano", "sólidos voláteis", "razão C:N", "resíduos agroindustriais"],
     ["substrate characterization", "biochemical methane potential", "volatile solids", "C/N ratio", "agro-industrial residues"]),
    ("plantas-instalacoes", "Plantas e instalações",
     "Onde estão as usinas de biogás, biometano, etanol, biodiesel e a geração a biomassa.",
     ["usina de biometano", "geração distribuída a biogás", "usina sucroenergética", "biodiesel", "RenovaBio"],
     ["biomethane plant", "distributed biogas generation", "sugarcane mill", "biodiesel plant", "biofuel certification"]),
    ("infraestrutura-energia", "Infraestrutura de energia e gás",
     "Gasodutos, pontos de entrega, linhas de transmissão, subestações e qualidade da rede.",
     ["rede de gasodutos", "injeção de biometano", "linhas de transmissão", "capacidade de conexão", "qualidade do fornecimento"],
     ["gas pipeline network", "biomethane grid injection", "power transmission", "grid hosting capacity", "electricity reliability"]),
    ("mercado-energia", "Mercado, preços e consumo de energia",
     "Preços de combustíveis, GLP, balanços energéticos e tarifa social.",
     ["preço de combustíveis", "GLP", "balanço energético", "pobreza energética", "tarifa social"],
     ["fuel prices", "LPG", "energy balance", "energy poverty", "social electricity tariff"]),
    ("agropecuaria", "Agropecuária e silvicultura",
     "Produção agrícola, rebanhos, abate, moagem de cana e base florestal por município.",
     ["produção agrícola municipal", "efetivo de rebanhos", "moagem de cana", "silvicultura", "dejetos animais"],
     ["municipal crop production", "livestock herds", "sugarcane crushing", "forestry", "livestock manure"]),
    ("uso-da-terra", "Uso da terra e mudança de uso",
     "Cobertura da terra, pastagem, segunda safra e transições de uso ao longo do tempo.",
     ["mudança de uso da terra", "mudança indireta de uso da terra", "vigor de pastagem", "segunda safra", "matriz de transição"],
     ["land use change", "indirect land use change", "pasture vigor", "double cropping", "land transition matrix"]),
    ("saneamento-residuos", "Saneamento e resíduos urbanos",
     "Resíduos sólidos, esgoto, aterros e estações de tratamento.",
     ["resíduos sólidos urbanos", "tratamento de esgoto", "lodo de esgoto", "aterro sanitário", "saneamento básico"],
     ["municipal solid waste", "wastewater treatment", "sewage sludge", "landfill gas", "sanitation indicators"]),
    ("logistica", "Logística e transporte",
     "Malha viária, alcance de caminhão, frete, frota e exportações.",
     ["logística de biomassa", "raio de coleta", "custo de frete", "frota veicular", "exportações agrícolas"],
     ["biomass logistics", "feedstock collection radius", "freight cost", "vehicle fleet", "agricultural exports"]),
    ("ambiente-clima", "Ambiente, água e clima",
     "Áreas protegidas, hidrografia, relevo, queimadas e risco climático.",
     ["unidades de conservação", "recursos hídricos", "focos de queimada", "risco climático", "modelo digital de elevação"],
     ["protected areas", "water resources", "wildfire hotspots", "climate risk", "digital elevation model"]),
    ("populacao-territorio", "População, renda e trabalho",
     "Censo por setor, favelas, emprego formal e estudos de transição energética justa.",
     ["censo demográfico", "desigualdade socioespacial", "favelas e comunidades urbanas", "emprego na bioeconomia", "transição energética justa"],
     ["census tract data", "socio-spatial inequality", "informal settlements", "bioeconomy employment", "just energy transition"]),
    ("limites", "Limites e recortes territoriais",
     "Malhas de municípios, regiões, setores censitários e áreas de ponderação.",
     ["malha municipal", "regiões geográficas intermediárias", "setores censitários", "áreas de ponderação", "base cartográfica"],
     ["municipal boundaries", "intermediate geographic regions", "census tracts", "weighting areas", "cartographic base"]),
    ("literatura-politicas", "Literatura, políticas e redes",
     "Referências científicas, marcos legais do biometano, atlas e redes de pesquisa.",
     ["mandato do biometano", "Combustível do Futuro", "política energética", "revisão de literatura", "redes de pesquisa"],
     ["biomethane mandate", "fuel policy", "energy policy", "literature review", "research networks"]),
]

# Data_Biogas: nome e frase pública; tudo fica como uso interno.
DATABIOGAS = {
    "cp2b-potencial-nucleo-databogas": ("cp2b-potencial-unidades-sp",
        "Potencial de biogás e biometano por unidade e cenário (SP)",
        "Potencial territorial de biogás e biometano por unidade produtora, município e cenário em SP."),
    "databogas-curvas-oferta-cgob": ("cp2b-curvas-oferta-biometano-sp",
        "Curvas de oferta de biometano por cenário (SP)",
        "Modelo da oferta de biometano em SP por unidade e cenário, com comparação entre versões."),
    "databogas-calibracao-subprodutos-sensibilidade": ("cp2b-calibracao-subprodutos-sp",
        "Calibração de aterros, subprodutos e sensibilidade (SP)",
        "Calibração da produção de aterros, subprodutos do biogás (CO2 biogênico, vinhaça, digestato), ligação à rede e análise de sensibilidade."),
    "databogas-literature-watch-registros": ("cp2b-monitor-literatura-parametros",
        "Monitoramento da literatura de parâmetros de biogás",
        "Registros acompanhados na literatura científica de potencial metanogênico, razão resíduo/produto e fatores de disponibilidade."),
    "databogas-biodigestores-rurais-baselines": ("cp2b-biodigestores-rurais",
        "Biodigestores rurais e arranjos coletivos",
        "Parâmetros de referência de biodigestores rurais, arranjos coletivos de produtores e regras de certificação de carbono."),
    "project-twin-registry-parametros-capex": ("cp2b-registro-parametros-biometano",
        "Registro de parâmetros técnicos de projetos de biometano",
        "Parâmetros técnicos e de projeto de usinas de biometano, cada um com a fonte e a página citadas."),
    "databogas-ute-aterros-capex-sp": ("cp2b-aterros-geracao-sp",
        "Geração elétrica em aterros e conferência de localização (SP)",
        "Geração mensal das termelétricas a biogás de aterro em SP, histórico dos aterros e conferência das coordenadas."),
    "databogas-mercado-gas-bloco-a-series": ("cp2b-mercado-gas-sp",
        "Levantamento do mercado de gás (SP)",
        "Levantamento do mercado de gás natural e biometano em SP, com séries de referência."),
    "databogas-atributos-ambientais-bloco-b": ("cp2b-atributos-ambientais-biometano",
        "Atributos ambientais do biogás e do biometano",
        "Parâmetros de emissões evitadas e critérios de descarbonização do biogás e do biometano."),
    "databogas-shadowtwin-conferencia-fontes": ("cp2b-monitor-fontes-biometano",
        "Monitoramento de fontes, projetos e regulação do biometano",
        "Acompanhamento de fontes, projetos de plantas, consultas públicas e eventos regulatórios do biometano em SP e no Brasil."),
    "anp-glp-vs-semil-sp": ("anp-glp-gas-canalizado-sp",
        "Vendas de GLP e gás canalizado por município (SP)",
        "Série de vendas de GLP por município em SP e comparação com o gás canalizado."),
}

ACCESS_FIX: dict[str, str] = {k: "interno" for k in DATABIOGAS if k != "anp-glp-vs-semil-sp"}

# Do Data_Biogas só saem nome, posição, tipo e situação das unidades.
TEXT_FIX = {
    "cp2b-mandato-biometano-politicas": {
        "what": "Regras do mandato do biometano (Lei 14.993/2024), metas de 2026 a 2030, linha do tempo regulatória e resoluções CNPE e ANP.",
    },
    "databogas-unidades-sp-crosswalk": {
        "title": "Cadastro de unidades de biogás, biometano, aterros e usinas de etanol (SP)",
        "what": "Cadastro curado de 432 unidades em SP com nome, tipo, situação e posição, ligado aos registros da ANP, da ANEEL e da CETESB.",
        "format": "CSV; GeoJSON",
    },
    "aneel-gd-unidades-biogas-br": {
        "what": "Registro nacional de geração distribuída da ANEEL e recorte das unidades a biogás.",
    },
    "anp-biometano-plantas-producao": {
        "what": "Série mensal de produção por planta de biometano autorizada e produção estadual mensal, de 2020 a 2026.",
    },
    # Bases de uso interno: uma frase pública, sem contagem, pasta ou parceiro.
    "cp2b-potencial-ofertas-usinas-sp": {
        "title": "Modelo de oferta de biomassa e localização de usinas de biometano (SP)",
        "what": "Modelo espacial da oferta de resíduos e de locais candidatos a usinas de biometano em SP, com cenários de localização.",
    },
    "cp2b-potencial-v51-niveis-fl": {
        "title": "Potencial CP2b v5.1 por substrato (níveis N1 a N4 e fator logístico)",
        "what": "Potencial de metano por município, substrato e cenário nos níveis N1 a N4, com o fator logístico FL do método CP2b.",
    },
    "ons-sp-capacidade-remanescente": {
        "title": "Capacidade remanescente de conexão à rede elétrica (SP)",
        "what": "Capacidade remanescente por barramento em SP, organizada a partir de nota técnica do ONS.",
    },
    "abiove-matrizes-transicao-iluc-v27": {
        "title": "Matrizes de transição de uso da terra por região intermediária (Brasil)",
        "what": "Transições anuais entre 15 classes de uso da terra nas 133 regiões intermediárias do Brasil, feitas em projeto contratado sobre biocombustíveis.",
        "source": "NIPE/UNICAMP",
    },
    "iluc-nipe-sombra-harvex-milho2": {
        "title": "Base multifonte de uso da terra com faixas de incerteza (Brasil)",
        "what": "Áreas por classe e região intermediária reconciliadas entre fontes de satélite e de estatística agrícola, com faixas de incerteza.",
        "source": "NIPE/UNICAMP a partir de MapBiomas, IBGE PAM, LAPIG, TerraClass e CONAB",
    },
    "sicar-car-imoveis-derivado-sp": {
        "title": "Imóveis rurais de SP com biomassa no entorno",
        "what": "Imóveis do Cadastro Ambiental Rural em SP com a área de culturas em raios de 10, 30 e 50 km e a distância à infraestrutura de energia.",
    },
}

# Identificadores públicos que não carregam nome de projeto interno.
ID_FIX = {
    "databogas-unidades-sp-crosswalk": "cp2b-unidades-sp",
    "abiove-matrizes-transicao-iluc-v27": "iluc-matrizes-transicao-br",
    "iluc-nipe-sombra-harvex-milho2": "iluc-multifonte-incerteza-br",
}


def clean(text: str) -> str:
    text = (text or "").strip()
    for tag in (" (DADOS PESSOAIS)", " (privado)", " 🔒", "🔒 "):
        text = text.replace(tag, "")
    return text.replace("...", "…").replace(" -- ", " – ")


rows = list(csv.DictReader(SRC.open(encoding="utf-8")))
items = []
for r in rows:
    if r["id"] in EXCLUDE or r["pessoal"].strip().lower() == "sim":
        continue
    geoms = [g.strip() for g in r["geometria"].split(";") if g.strip()]
    bad = [g for g in geoms if g not in GEOMS]
    if bad:
        sys.exit(f"geometria desconhecida em {r['id']}: {bad}")
    blob = " ".join(r.values()).lower()
    item = {
        "id": r["id"],
        "category": r["categoria"],
        "title": clean(r["titulo"]),
        "what": clean(r["o_que_e"]),
        "source": clean(r["fonte"]),
        "geometry": geoms,
        "unit": clean(r["unidade_espacial"]),
        "coverage": clean(r["cobertura"]),
        "period": clean(r["periodo"]) or "não informado",
        "format": clean(r["formato"]),
        "origin": [r["origem"]],
        "access": ACCESS_FIX.get(r["id"], r["acesso"]),
        "derived": r["derivado"] == "sim",
    }
    item.update(TEXT_FIX.get(r["id"], {}))
    if r["id"] in DATABIOGAS:
        new_id, title, what = DATABIOGAS[r["id"]]
        item.update(id=new_id, title=title, what=what, source="NIPE/CP2b (Unicamp)")
        if r["id"] == "anp-glp-vs-semil-sp":
            item["source"] = "ANP; SEMIL-SP"
    item["id"] = ID_FIX.get(r["id"], item["id"])
    lic = clean(r["licenca"])
    if lic and item["access"] != "interno" and not lic.lower().startswith(("interno", "restrito", "privado", "contratual")):
        item["license"] = lic
    items.append(item)

# Rotinas de monitoramento do Google Drive (00_Monitoramento_Automatico e radares):
# só nome, frequência e o que acompanham. Ficam de fora o alcance na web do CP2b
# (métrica de comunicação) e radares pessoais ou de outros projetos.
def monitor(id_, cat, title, what, period, fmt, coverage="Brasil e SP", unit="fonte / evento"):
    return {"id": id_, "category": cat, "title": title, "what": what,
            "source": "NIPE/CP2b (rotina automática)", "geometry": ["tabela", "documento"],
            "unit": unit, "coverage": coverage, "period": period, "format": fmt,
            "origin": ["estudos"], "access": "interno", "derived": True}

MONITORES = [
    monitor("cp2b-radar-biometano", "literatura-politicas",
            "Radar do biometano",
            "Leitura diária de notícias, projetos de plantas, leilões e atos regulatórios do biometano e do biogás.",
            "Diário, desde 10/2026", "Markdown"),
    monitor("cp2b-radar-eventos-energia", "literatura-politicas",
            "Radar de eventos e chamadas do setor de energia",
            "Congressos, editais e chamadas de bioenergia e transição energética, no Brasil e no exterior.",
            "Semanal, desde 11/2026", "Markdown", coverage="Brasil e mundo"),
    monitor("cp2b-radar-chamadas-periodicos", "literatura-politicas",
            "Radar de chamadas de periódicos",
            "Chamadas de números especiais em periódicos de energia, resíduos, biomassa e geografia.",
            "Semanal, desde 10/2026", "Markdown", coverage="Mundo", unit="periódico / chamada"),
    monitor("cp2b-biogas-news-watch", "literatura-politicas",
            "Acompanhamento de notícias do biogás",
            "Notícias do setor de biogás e biometano reunidas e classificadas por tema.",
            "Desde 10/2026", "Markdown; CSV"),
    monitor("cp2b-catalogo-variaveis-residuos", "residuos-parametros",
            "Catálogo versionado de variáveis e fontes de resíduos",
            "Catálogo atualizado todo dia das variáveis de resíduos acompanhadas e das fontes de cada uma.",
            "Diário, desde 10/2026", "CSV", unit="variável / fonte"),
    monitor("cp2b-pauta-semanal-sintese-quinzenal", "literatura-politicas",
            "Pauta semanal e síntese quinzenal do monitoramento",
            "Resumo das rotinas para a reunião da semana e síntese quinzenal do que mudou no setor.",
            "Semanal e quinzenal, desde 10/2026", "Markdown; PPTX", unit="semana / quinzena"),
]

PERIOD_FIX = {
    "cp2b-monitor-literatura-parametros": "Diário, semanal e mensal, desde 10/2026",
    "cp2b-monitor-fontes-biometano": "Diário, desde 10/2026",
}
items.extend(MONITORES)
for it in items:
    if it["id"] in PERIOD_FIX:
        it["period"] = PERIOD_FIX[it["id"]]
ids = [i["id"] for i in items]
dup = {i for i in ids if ids.count(i) > 1}
if dup:
    sys.exit(f"identificador repetido: {dup}")

order = {c[0]: i for i, c in enumerate(CATEGORIES)}
acc_order = {"aberto": 0, "sob_pedido": 1, "interno": 2}
items.sort(key=lambda i: (order[i["category"]], acc_order[i["access"]], i["title"].lower()))

doc = {
    "pageTitle": "Acervo de dados",
    "pageDescription": "As bases de dados que o Eixo 1 do CP2b reúne e organiza sobre biomassa, resíduos, biogás, energia e território. A lista é pública; os dados ficam com o grupo.",
    "headline": "Acervo de dados do Eixo 1",
    "intro": "O que reunimos e organizamos sobre biomassa, resíduos, biogás, energia e território. A lista é pública; os arquivos ficam com o grupo.",
    "updated": "10/12/2026",
    "accessLevels": [
        {"id": "aberto", "label": "Fonte pública",
         "detail": "A base original é pública. Nós a reunimos e padronizamos."},
        {"id": "sob_pedido", "label": "Organizada pelo grupo",
         "detail": "Processada ou calculada pelo Eixo 1. Aberta a colaboração."},
        {"id": "interno", "label": "Uso interno",
         "detail": "Em artigo ou sob contrato. Dá para conversar sobre parceria."},
    ],
    "origins": [
        {"id": "pilar-2b", "label": "PILAR-2b", "detail": "Plataforma de potencial de biogás"},
        {"id": "essencial-geo", "label": "Essencial Geo", "detail": "Atlas cartográfico e acervo de dados brutos"},
        {"id": "estudos", "label": "Estudos do grupo", "detail": "Projetos de pesquisa do Eixo 1"},
    ],
    "categories": [
        {"id": c[0], "title": c[1], "summary": c[2], "articleTerms": c[3], "articleTermsEn": c[4]}
        for c in CATEGORIES
    ],
    "items": items,
    "articles": {
        "title": "Ligar artigos às bases",
        "text": "Cada base tem um identificador fixo e cada tema traz termos de busca em português e inglês. Um registro de artigo cita os identificadores das bases que usou; os termos ligam a literatura ao tema. A lista, sem os dados, também está em JSON e CSV.",
    },
    "request": {
        "title": "Como colaborar",
        "text": "Marque as bases que interessam e copie a mensagem. Ela já sai com os identificadores, para a conversa começar do ponto certo.",
        "email": "[A CONFIRMAR: e-mail de contato do Eixo 1]",
        "steps": [
            "Marque as bases que interessam.",
            "Conte a pergunta de pesquisa e o recorte: municípios, região, anos.",
            "Diga de qual eixo do CP2b você é e como imagina a parceria.",
            "Combinamos juntos o uso, a autoria e a citação.",
        ],
    },
}

header = (
    "# Acervo de dados do Eixo 1 — gerado do inventário conferido de 10/12/2026\n"
    "# (INVENTARIO_DADOS_CONFERIDO_2026-12-10.csv). Pode ser editado à mão.\n"
    "# A página lista as bases; nenhum arquivo de dados é publicado.\n"
    "# Regras: sem caminho local, sem base com dado pessoal, sem cálculo do Data_Biogas.\n"
    "# access: aberto | sob_pedido | interno   origin: pilar-2b | essencial-geo | estudos\n\n"
)
OUT.write_text(header + yaml.safe_dump(doc, allow_unicode=True, sort_keys=False, width=100), encoding="utf-8")
from collections import Counter
print(len(rows), "linhas no CSV ->", len(items), "no acervo")
print(Counter(i["access"] for i in items))
print(Counter(i["category"] for i in items))

