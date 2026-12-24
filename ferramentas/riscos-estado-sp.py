"""Áreas de risco de ROUBO DE CARGA no estado de São Paulo, fora da capital.

Fonte dos casos: SSP-SP, base pública SPDadosCriminais (um registro por boletim, com o local).
Contorno das cidades: IBGE. A capital continua em riscos-ssp.mjs (por delegacia).

Régua: a mesma da capital (casos por km² comparados com a média da capital: 1,5x / 2x / 3,5x).
Cada quadradinho de 200 m olha quantos roubos houve em volta dele, num raio de 1 km, nos últimos 12 meses publicados.
Ficam de fora os registros sem local ou com local impreciso (rodovia sem número; mesmo ponto para números
distantes; ponto que cai longe da cidade escrita no boletim).

Uso: python ferramentas/riscos-estado-sp.py PASTA_DOS_DADOS [--baixar] [--se-mudou]
  --baixar     baixa as planilhas da SSP (uns 340 MB) e os contornos do IBGE para a pasta
  --se-mudou   não faz nada se riscos-estado-sp.js já está no mesmo mês de riscos-sp.js (capital)
Roda sozinho no GitHub (.github/workflows/riscos-estado.yml).
"""
import json, sys, re, math, os, html, zipfile, collections as C, datetime, urllib.request, urllib.error, concurrent.futures as F

args = [a for a in sys.argv[1:] if not a.startswith("--")]
PASTA = args[0]
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SAIDA = os.path.join(RAIZ, "riscos-estado-sp.js")
def ate_de(arq):
    try: return re.search(r'"ate":"(\d\d/\d{4})"', open(os.path.join(RAIZ, arq), encoding="utf8").read())[1]
    except (OSError, TypeError): return None
if "--se-mudou" in sys.argv and ate_de("riscos-sp.js") == ate_de("riscos-estado-sp.js"):
    print("Riscos do estado: já estão no último mês da SSP (" + ate_de("riscos-sp.js") + "). Nada a fazer."); sys.exit(0)

import shapely
from shapely.geometry import shape, Point, box
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely import STRtree

SSP = "https://www.ssp.sp.gov.br/assets/estatistica/transparencia/spDados/SPDadosCriminais_%d.xlsx"
IBGE = "https://servicodados.ibge.gov.br/api/"
def baixar(url, nome):
    destino = os.path.join(PASTA, nome)
    for vez in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=120) as r, open(destino + ".parte", "wb") as f:
                while True:
                    b = r.read(1 << 20)
                    if not b: break
                    f.write(b)
                tam = int(r.headers.get("Content-Length") or 0)
            if tam and os.path.getsize(destino + ".parte") != tam: raise OSError("veio cortado")
            os.replace(destino + ".parte", destino); return True
        except urllib.error.HTTPError as e:
            if e.code == 404: return False
        except OSError as e: print("tentando de novo:", nome, e)
    raise SystemExit("Não deu para baixar " + nome + ". Fica o arquivo antigo.")
if "--baixar" in sys.argv:
    os.makedirs(PASTA, exist_ok=True); ano = datetime.date.today().year
    with F.ThreadPoolExecutor(5) as ex:   # em janeiro a planilha do ano novo ainda não existe: por isso três anos
        list(ex.map(lambda t: baixar(*t), [(SSP % a, "SPDadosCriminais_%d.xlsx" % a) for a in ((ano, ano - 1) if datetime.date.today().month > 3 else (ano, ano - 1, ano - 2))] +
            [(IBGE + "v1/localidades/estados/35/municipios", "mun-sp.json"), (IBGE + "v3/malhas/estados/35?intrarregiao=municipio&formato=application/vnd.geo+json&qualidade=intermediaria", "malha-sp.json")]))

# ---- planilhas: lê só as linhas de roubo de carga (sem biblioteca, para não gastar memória) ----
cel = re.compile(r'<c r="([A-Z]+)\d+"([^>]*?)(?:/>|>(.*?)</c>)', re.S)
def ler_planilha(arq):
    guardado = arq[:-5] + ".cargas.json"
    if os.path.exists(guardado) and os.path.getmtime(guardado) > os.path.getmtime(arq): return json.load(open(guardado, encoding="utf8"))
    z = zipfile.ZipFile(arq)
    S = [html.unescape("".join(re.findall(r"<t[^>]*>([^<]*)</t>", x))) for x in re.findall(r"<si>(.*?)</si>|<si/>", z.read("xl/sharedStrings.xml").decode("utf8"), re.S)]
    alvo = [str(i).encode() for i, t in enumerate(S) if t.strip().upper() == "ROUBO DE CARGA"]
    out = []
    if not alvo: return out
    pad = re.compile(b"<v>(?:" + b"|".join(alvo) + b")</v>")
    def linha(b):
        d = {}
        for col, at, c in cel.findall(b.decode("utf8")):
            m = re.search(r"<v>([^<]*)</v>", c or "")
            if m: d[col] = S[int(m[1])] if 't="s"' in at else m[1]
            else:
                m = re.search(r"<t[^>]*>([^<]*)</t>", c or "")
                if m: d[col] = html.unescape(m[1])
        return d
    for folha in sorted(n for n in z.namelist() if re.match(r"xl/worksheets/sheet\d+\.xml$", n)):
        cab, resto = None, b""
        with z.open(folha) as f:
            while True:
                bl = f.read(1 << 24)
                if not bl: break
                resto += bl; partes = resto.split(b"</row>"); resto = partes.pop()
                for p in partes:
                    if cab is None:
                        cab = linha(p)
                        if "NATUREZA_APURADA" not in cab.values(): break   # folha de explicação
                    elif pad.search(p):
                        d = linha(p); out.append({cab.get(k, k): v for k, v in d.items()})
                if cab and "NATUREZA_APURADA" not in cab.values(): break
    json.dump(out, open(guardado, "w", encoding="utf8"), ensure_ascii=False)
    return out

RAIO, PASSO = 1.0, 0.2
LAT0 = -23.55; KY = 110.57
def usar_latitude(lat):   # km por grau muda do sul para o norte do estado: cada cidade usa o seu
    global KX
    KX = 111.32 * math.cos(math.radians(lat))
usar_latitude(LAT0)
def xy(lon, lat): return ((lon + 46.6) * KX, (lat - LAT0) * KY)
def ll(x, y): return (round(x / KX - 46.6, 5), round(y / KY + LAT0, 5))
def num(v):
    try: return float(str(v).replace(",", "."))
    except ValueError: return 0.0
def emkm(g):
    return shapely.transform(g, lambda c: (c - [46.6 * -1, LAT0]) * [KX, KY])

chave = lambda s: re.sub(r"[^a-z]", "", s.lower().translate(str.maketrans("áàâãéêíóôõúüç", "aaaaeeiooouuc")))
nomes = {str(m["id"]): m["nome"] for m in json.load(open(os.path.join(PASTA, "mun-sp.json"), encoding="utf8"))}
malha = {f["properties"]["codarea"]: shape(f["geometry"]).buffer(0) for f in json.load(open(os.path.join(PASTA, "malha-sp.json"), encoding="utf8"))["features"]}   # em graus
if len(malha) != 645: raise SystemExit("O IBGE mandou %d cidades (eram 645). Fica o arquivo antigo." % len(malha))

# ---- registros ----
regs = []
for a in sorted(n for n in os.listdir(PASTA) if re.match(r"SPDadosCriminais_\d{4}\.xlsx$", n)): regs += ler_planilha(os.path.join(PASTA, a))
mes = lambda r: (int(num(r["ANO_ESTATISTICA"])), int(num(r["MES_ESTATISTICA"])))
regs = [r for r in regs if r.get("NATUREZA_APURADA") == "ROUBO DE CARGA"]
porMes = C.Counter(map(mes, regs)); FIM = max(porMes)
INI = (FIM[0] - 1, FIM[1] + 1) if FIM[1] < 12 else (FIM[0], 1)
noper = [r for r in regs if INI <= mes(r) <= FIM]
nMeses = [n for m, n in porMes.items() if INI <= m <= FIM]
# Segurança: planilha pela metade ou formato novo não pode apagar o mapa que já existe
if len(nMeses) != 12 or min(nMeses) < 0.3 * sum(nMeses) / 12: raise SystemExit("Meses incompletos na SSP: %s. Fica o arquivo antigo." % sorted(porMes.items())[-13:])
vistos, pts, fora = set(), [], C.Counter()
rodovia = re.compile(r"^\s*(ROD|RODOVIA|SP[- ]?\d|BR[- ]?\d|RODOANEL)", re.I)
perto = {}
def na_cidade(cod, lo, la):   # a até uns 2 km da cidade do boletim
    if cod not in perto: perto[cod] = prep(malha[cod].buffer(0.02))
    return perto[cod].contains(Point(lo, la))
for r in noper:
    k = (r["NUM_BO"], r["ANO_BO"], r["NOME_DELEGACIA"])
    if k in vistos: fora["repetido"] += 1; continue
    vistos.add(k)
    la, lo = num(r.get("LATITUDE")), num(r.get("LONGITUDE"))
    if not (-25.5 < la < -19.5 and -53.5 < lo < -44): fora["sem local"] += 1; continue
    cod = str(r.get("CD_IBGE") or r.get("COD IBGE") or "").split(".")[0]
    if cod in malha and not na_cidade(cod, lo, la): fora["longe da cidade do boletim"] += 1; continue
    n = num(r.get("NUMERO_LOGRADOURO")); rua = (r.get("LOGRADOURO") or "").strip()
    if rodovia.match(rua) and n <= 1: fora["rodovia sem número"] += 1; continue
    pts.append((lo, la, n, rua))
grupo = C.defaultdict(list)
for p in pts: grupo[(round(p[0], 4), round(p[1], 4))].append(p[2])
bonsG = []
for p in pts:
    g = [n for n in grupo[(round(p[0], 4), round(p[1], 4))] if n > 1]
    lim = 3 if rodovia.match(p[3]) else 500
    if len(g) > 1 and max(g) - min(g) > lim: fora["mesmo ponto para números distantes"] += 1; continue
    bonsG.append(Point(p[0], p[1]))

capital = emkm(malha["3550308"])
pc = prep(capital); casosCap = sum(1 for p in pts if pc.contains(Point(xy(p[0], p[1]))))
media = casosCap / capital.area
circ = math.pi * RAIO ** 2
corte = {k: max(3, math.ceil(v * media * circ - 1e-9)) for k, v in ((1, 1.5), (2, 2), (3, 3.5))}
print("casos no período", len(noper), "| na conta", len(bonsG), "| fora:", dict(fora))
print(f"média da capital {media:.3f} por km² | roubos num raio de 1 km: amarelo {corte[1]}+, laranja {corte[2]}+, vermelho {corte[3]}+")

if media * capital.area < 50: raise SystemExit("Poucos casos na capital: algo deu errado na leitura. Fica o arquivo antigo.")

arvG = STRtree(bonsG); feats = []; resumo = []
for cod, gg in malha.items():
    if cod == "3550308": continue
    viz = [bonsG[i] for i in arvG.query(gg.buffer(0.02))]
    if len(viz) < corte[1]: continue
    nome = nomes[cod]; usar_latitude(gg.centroid.y)
    g = emkm(gg); capital = emkm(malha["3550308"]); bons = [Point(xy(p.x, p.y)) for p in viz]; arv = STRtree(bons)
    pg = prep(g); x0, y0, x1, y1 = g.bounds; niveis = C.defaultdict(list); cont = {}
    dentro = [p for p in bons if pg.contains(p)]
    # só olha perto de onde há registro
    celulas = set()
    for p in [bons[i] for i in arv.query(g.buffer(RAIO))]:
        for i in range(int((p.x - RAIO) // PASSO), int((p.x + RAIO) // PASSO) + 1):
            for j in range(int((p.y - RAIO) // PASSO), int((p.y + RAIO) // PASSO) + 1): celulas.add((i, j))
    for i, j in celulas:
        c = Point((i + .5) * PASSO, (j + .5) * PASSO)
        n = sum(1 for k in arv.query(c.buffer(RAIO)) if bons[k].distance(c) <= RAIO)
        nv = 3 if n >= corte[3] else 2 if n >= corte[2] else 1 if n >= corte[1] else 0
        if nv: niveis[nv].append((i, j)); cont[(i, j)] = n
    todas = unary_union([box(i * PASSO, j * PASSO, (i + 1) * PASSO, (j + 1) * PASSO) for l in niveis.values() for i, j in l]) if cont else None
    regioes = [] if todas is None else list(todas.buffer(0.01).geoms) if todas.geom_type == "MultiPolygon" and todas.buffer(0.01).geom_type == "MultiPolygon" else [todas.buffer(0.01)]
    acima = None; q = 0
    for nv in (3, 2, 1):
        if not niveis[nv]: continue
        u = unary_union([box(i * PASSO, j * PASSO, (i + 1) * PASSO, (j + 1) * PASSO) for i, j in niveis[nv]])
        cel = u
        u = u.buffer(0.15).buffer(-0.3).buffer(0.15).intersection(g).difference(capital.buffer(0.03))          # arredonda os cantos
        if acima is not None: u = u.difference(acima)
        acima = u if acima is None else acima.union(u)
        for pol in (u.geoms if hasattr(u, "geoms") else [u]):
            if pol.geom_type != "Polygon" or pol.area < 0.15: continue
            pico = max((n for (i, j), n in cont.items() if pol.buffer(0.15).contains(Point((i + .5) * PASSO, (j + .5) * PASSO)) and ((n >= corte[3]) * 1 + (n >= corte[2]) + (n >= corte[1])) == nv), default=0)
            if not pico: continue
            s = pol.simplify(0.05); 
            if s.geom_type != "Polygon": continue
            arr = shape({"type": "Polygon", "coordinates": [[ll(*c) for c in s.exterior.coords]]})
            if not arr.is_valid:   # o arredondamento cruzou a linha: fica o maior pedaço inteiro
                s = max((lambda v: list(v.geoms) if hasattr(v, "geoms") else [v])(emkm(arr.buffer(0))), key=lambda k: k.area)
            q += 1; reg = next((k for k, t in enumerate(regioes) if t.intersects(pol)), 0)
            aneis = [[list(ll(*c)) for c in s.exterior.coords]] + [[list(ll(*c)) for c in a.coords] for a in s.interiors if abs(shape({"type": "Polygon", "coordinates": [list(a.coords)]}).area) > 0.15]
            id_ = chave(nome)
            feats.append({"type": "Feature", "properties": {"dp": f"{id_}-{q}", "regiao": f"{id_}-r{reg}", "cidade": nome, "nivel": nv, "casos": pico}, "geometry": {"type": "Polygon", "coordinates": aneis}})
    cn = C.Counter(f["properties"]["nivel"] for f in feats if f["properties"]["cidade"] == nome)
    km = sum(emkm(shape(f["geometry"])).area for f in feats if f["properties"]["cidade"] == nome)
    resumo.append((nome, len(dentro), cn[3], cn[2], cn[1], round(100 * km / g.area, 1)))
feats.sort(key=lambda f: f["properties"]["nivel"])
for l in sorted((x for x in resumo if x[5]), key=lambda l: -l[1])[:45]: print("%-24s registros %3d | verm %d lar %d ama %d | %s%% da cidade" % l)
saida = {"fonte": "SSP-SP", "ate": "%02d/%d" % FIM[::-1], "crime": "Roubo de carga", "periodo": "%02d/%d a %02d/%d" % (INI[1], INI[0], FIM[1], FIM[0]),
         "atualizadoEm": datetime.date.today().isoformat(), "cidades": len({f["properties"]["cidade"] for f in feats}),
         "regra": f"roubos registrados num raio de 1 km em 12 meses: amarelo a partir de {corte[1]}, laranja {corte[2]}, vermelho {corte[3]} (mesma régua da capital)",
         "areas": {"type": "FeatureCollection", "features": feats}}
if len(feats) < 40: raise SystemExit("Só %d áreas: algo deu errado. Fica o arquivo antigo." % len(feats))
with open(SAIDA, "w", encoding="utf8", newline="\n") as f:
    f.write("// Regiões com registros de roubo de carga no estado de São Paulo, fora da capital (gerado por ferramentas/riscos-estado-sp.py, não editar à mão)\n// Fonte: SSP-SP (SPDadosCriminais), " + saida["periodo"] + ". Contorno das cidades: IBGE.\nwindow.RISCOS_ESTADO = " + json.dumps(saida, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("áreas", len(feats), "| cidades", saida["cidades"], "| até", saida["ate"], "| arquivo", os.path.getsize(SAIDA) // 1024, "KB")
