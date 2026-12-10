"""Gera content/pt-br/mapas.yaml do portal a partir das pranchas do Essencial Geo.

Uso: python scripts/mapas_do_essencial.py <pasta essencial-geo> content/pt-br/mapas.yaml

Lista branca de campos. Mapas publicados saem com título, subtítulo, recorte,
data, DOI e link. Mapas em preparação e reservados para artigo saem só com o
número, o título e a série: nada de subtítulo, que costuma trazer o resultado.
"""
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(sys.argv[1])
OUT = Path(sys.argv[2])
SITE = "https://aikiesan.github.io/essencial-geo"

# Pranchas bloqueadas até a publicação em artigo (inventário conferido de 10/12/2026).
RESERVADOS = {50, *range(85, 89), *range(93, 111), *range(116, 121)}

FRONT = re.compile(r"---\r?\n(.*?)\r?\n---", re.S)

config = (ROOT / "src" / "site.config.ts").read_text(encoding="utf-8")
bloco = config.split("export const COLECOES", 1)[1]
series = {}
for m in re.finditer(r"'?([a-z0-9-]+)'?: \{\s*pt: \{\s*titulo: '([^']+)',\s*resumo: '([^']+)'", bloco):
    series.setdefault(m.group(1), {"title": m.group(2), "summary": m.group(3)})

maps = []
for readme in sorted((ROOT / "mapas").glob("*/README.md")):
    d = yaml.safe_load(FRONT.match(readme.read_text(encoding="utf-8")).group(1))
    if d.get("exemplo"):
        continue
    slug = readme.parent.name
    n = int(d["numero"])
    if not d.get("rascunho"):
        status = "publicado"
    elif n in RESERVADOS:
        status = "reservado"
    else:
        status = "em_preparacao"
    item = {
        "number": n,
        "title": d["titulo"].strip(),
        "series": d.get("colecao") or "avulsos",
        "status": status,
    }
    if status == "publicado":
        if d.get("subtitulo"):
            item["subtitle"] = d["subtitulo"].strip()
        item["coverage"] = d["recorte"].strip()
        item["date"] = d["data"].strftime("%d/%m/%Y")
        if d.get("doi"):
            item["doi"] = str(d["doi"])
        item["url"] = f"{SITE}/mapas/{slug}/"
    maps.append(item)

used = []
for m in maps:
    if m["series"] not in used:
        used.append(m["series"])
missing = [s for s in used if s not in series]
if missing:
    sys.exit(f"série sem título no site.config.ts: {missing}")

published_series = {m["series"] for m in maps if m["status"] == "publicado"}

doc = {
    "pageTitle": "Mapas do Essencial Geo",
    "pageDescription": "Todas as pranchas que o Eixo 1 já fez no atlas Essencial Geo, por série: as publicadas, as em preparação e as reservadas para artigo.",
    "headline": "Mapas do Essencial Geo",
    "intro": "As pranchas que já fizemos no atlas Essencial Geo, por série. As publicadas abrem no atlas com arquivos e citação; as outras aparecem só pelo nome.",
    "updated": "10/12/2026",
    "atlasUrl": f"{SITE}/",
    "statuses": [
        {"id": "publicado", "label": "Publicado",
         "detail": "No ar no atlas, com camadas, arquivos e citação."},
        {"id": "em_preparacao", "label": "Em preparação",
         "detail": "Pronto ou quase, com data marcada no calendário do atlas."},
        {"id": "reservado", "label": "Reservado para artigo",
         "detail": "Feito, mas só sai depois do artigo. Cabe conversa sobre parceria."},
    ],
    # Série sem prancha no ar sai só com o título: o resumo costuma trazer o achado.
    "series": [
        {"id": s, "title": series[s]["title"],
         **({"summary": series[s]["summary"]} if s in published_series else {})}
        for s in used
    ],
    "maps": maps,
}

header = (
    "# Mapas do Essencial Geo — gerado por scripts/mapas_do_essencial.py.\n"
    "# Pranchas não publicadas aparecem só com número, título e série.\n\n"
)
OUT.write_text(header + yaml.safe_dump(doc, allow_unicode=True, sort_keys=False, width=100), encoding="utf-8")

from collections import Counter
print(len(maps), "mapas;", Counter(m["status"] for m in maps), ";", len(used), "séries")
