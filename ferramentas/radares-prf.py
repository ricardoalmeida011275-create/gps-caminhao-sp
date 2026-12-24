# Radares fixos das rodovias federais com concessionária em SP: lê a tabela pública da PRF e grava radares-prf-sp.js.
# Uso: python3 ferramentas/radares-prf.py [tabela.json] [--ver]   (sem arquivo, baixa da PRF; --ver só mostra, não grava)
# Só entra radar que a PRF marca como ATIVO. O lugar e o sentido já conferidos ficam em ferramentas/dados/radares-prf-pontos.json.
# Radar novo ou que mudou de lugar passa por duas provas: estar em cima da rodovia (OpenStreetMap) e, dirigindo no mapa (OSRM)
# até os radares vizinhos, a distância bater com o km. Na dúvida, fica de fora.
# Resposta: uma linha JSON. {"erro":...} = não deu para conferir · {"estranho":...} = tabela esquisita, nada foi alterado.
import sys, json, math, re, os, time, unicodedata, importlib.util, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True   # não deixa pasta temporária para o robô publicar
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI)
_e = importlib.util.spec_from_file_location("radares_der", os.path.join(AQUI, "radares-der.py")); der = importlib.util.module_from_spec(_e); _e.loader.exec_module(der)
Estranho, dist, loc, salvar = der.Estranho, der.dist, der.loc, der.salvar
ARQ, MEM = os.path.join(RAIZ, "radares-prf-sp.js"), os.path.join(AQUI, "dados", "radares-prf-pontos.json")
PAGINA = "https://mapas-html.vercel.app/tabela.html"   # quadro que a página "Radares Fixos" da PRF (gov.br) mostra
CAMPOS = ["CONCESSIONÁRIA", "ESTADO", "IDENTIFICADOR", "UF", "MUNICÍPIO", "BR", "LOCAL", "SENTIDO", "TIPO EQUIPAMENTO", "LATITUDE", "LONGITUDE", "VELOCIDADE LEVE", "VELOCIDADE PESADO"]
MESMO_LUGAR, MAX_NOVOS = 20, 40
# concessão: (nome da rodovia, para onde o km cresce, para onde diminui)
RODOVIAS = {("116", "RIOSP"): ("Dutra", "São Paulo", "Rio de Janeiro"), ("116", "REGIS"): ("Régis Bittencourt", "Curitiba", "São Paulo"), ("381", "FERN"): ("Fernão Dias", "São Paulo", "Belo Horizonte"),
    ("101", "RIOSP"): ("Rio-Santos", "Caraguatatuba", "Rio de Janeiro"), ("153", "TRANSBRASILIANA"): ("Transbrasiliana", "Ourinhos", "Minas Gerais")}
nu = lambda v: isinstance(v, (int, float)) and not isinstance(v, bool)
limpo = lambda v: re.sub(r"\s+", " ", str(v if v is not None else "")).strip()
semac = lambda s: "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c)).lower()

# ---------- tabela da PRF ----------
def baixar(url, t=60): return urllib.request.urlopen(urllib.request.Request(url, headers=der.UA), timeout=t).read()
def tabela():
    for t in range(3):
        try:
            m = re.search(r"https://script\.google\.com/macros/s/[\w-]+/exec", baixar(PAGINA, 30).decode("utf-8", "replace"))
            if not m: raise Estranho("a página de radares da PRF mudou e não achei a tabela")
            return baixar(m[0], 90)
        except Estranho: raise
        except Exception:
            if t == 2: raise
            time.sleep(5)
def ler(bruto):
    try: R = json.loads(bruto)["records"]
    except Exception: raise Estranho("a PRF não mandou a tabela de radares")
    if not isinstance(R, list) or len(R) < 1000: raise Estranho("a tabela da PRF veio incompleta (%d radares no Brasil)" % (len(R) if isinstance(R, list) else 0))
    tem = set().union(*(x.keys() for x in R)); falta = [c for c in CAMPOS if c not in tem]
    if falta: raise Estranho("a tabela da PRF mudou de formato: falta " + ", ".join(falta))
    SP = [x for x in R if limpo(x.get("UF")).upper() == "SP"]
    if len(SP) < 40: raise Estranho("a tabela da PRF só tem %d radares em SP" % len(SP))
    D, ruins = {}, 0
    for x in SP:
        i, s = limpo(x.get("IDENTIFICADOR")), limpo(x.get("SENTIDO")).upper()[:1]
        la, lo, km, leve, pes = (x.get(c) for c in ("LATITUDE", "LONGITUDE", "LOCAL", "VELOCIDADE LEVE", "VELOCIDADE PESADO")); ativo = limpo(x.get("ESTADO")).upper() == "ATIVO"
        if not i or s not in ("C", "D") or not all(map(nu, (la, lo, km, leve, pes))) or not (30 <= pes <= leve <= 120) or not (-25.4 < la < -19.7 and -53.2 < lo < -44.1):
            ruins += ativo; continue
        br, con = re.sub(r"\D", "", limpo(x.get("BR"))), limpo(x.get("CONCESSIONÁRIA")).upper()
        nome = next((v for (b, c), v in RODOVIAS.items() if b == br and c in con), None)
        D[i] = dict(id=i, br=br, grupo=br + "|" + (nome[0] if nome else con), rod="BR " + br + (" " + nome[0] if nome else ""), km=km, s=s, sent=("para " + nome[1 if s == "C" else 2]) if nome else ("km crescente" if s == "C" else "km decrescente"),
            mun=limpo(x.get("MUNICÍPIO")), leve=int(leve), pesado=int(pes), lombada=int("REDUTOR" in limpo(x.get("TIPO EQUIPAMENTO")).upper()), p=(la, lo), ativo=ativo)
    return D, ruins

# ---------- lugar e sentido de radar novo ----------
def ruas(P): return der.buscar_ruas(P)
def dirigir(o, rumo, n, sent):
    """Distância dirigindo (km) entre o ponto o, andando no rumo dado, e o radar vizinho n. sent 1 = de o até n; -1 = de n até o."""
    pts = [(o[0], o[1])] + [(n[0] + a, n[1] + b) for a, b in ((0, 0), (.0004, 0), (-.0004, 0), (0, .0004), (0, -.0004))]
    u = "https://router.project-osrm.org/table/v1/driving/" + ";".join("%.6f,%.6f" % x for x in pts) + "?annotations=distance&bearings=%d,35;;;;;&" % rumo + ("sources=0&destinations=1;2;3;4;5" if sent == 1 else "sources=1;2;3;4;5&destinations=0")
    for t in range(4):
        try:
            j = json.loads(baixar(u, 15)); d = [x for l in j.get("distances", []) for x in l if x is not None]
            return min(d) / 1000 if d else None
        except urllib.error.HTTPError as e:
            if e.code == 400: return None   # nenhuma pista nesse rumo
            time.sleep(2)
        except Exception: time.sleep(2)
    raise OSError("o serviço de rotas não respondeu")
def situar(d, W, vizinhos, dirige=dirigir):
    """Devolve [lon, lat, rumo] ou o motivo de ficar fora. vizinhos: [(km, [lon, lat, rumo])] já conferidos da mesma rodovia."""
    op = []
    for t, g in W.values():
        if d["br"] not in {re.sub(r"\D", "", x).lstrip("0") for x in re.split(r"[;/]", t.get("ref", "")) if re.match(r"\s*BR", x)} or t["highway"].endswith("_link"): continue
        m = None
        for a, b in zip(g, g[1:]):
            A, C = loc(a, d["p"]), loc(b, d["p"]); dx, dy = C[0] - A[0], C[1] - A[1]; n = math.hypot(dx, dy)
            if n < .1: continue
            k = max(0, min(1, -(A[0] * dx + A[1] * dy) / n / n)); q = (A[0] + k * dx, A[1] + k * dy); e = math.hypot(*q)
            if m is None or e < m[0]: m = (e, q, (dx / n, dy / n))
        if not m or m[0] > 90: continue
        op.append(m)
        if not (t.get("oneway") in ("yes", "1") or t["highway"] == "motorway" or t.get("junction")): op.append((m[0], m[1], (-m[2][0], -m[2][1])))
    op.sort(key=lambda x: x[0])
    if not op or op[0][0] > 60: return "longe da rodovia"
    # uma opção por rumo (a pista mais perto em cada sentido)
    esc = []
    for o in op:
        if all(o[2][0] * e[2][0] + o[2][1] * e[2][1] < .3 for e in esc): esc.append(o)
    passa = []; prova = False
    for e, q, v in esc[:3]:
        r = [round(d["p"][1] + q[0] / (111320 * math.cos(math.radians(d["p"][0]))), 6), round(d["p"][0] + q[1] / 110574, 6), round(math.degrees(math.atan2(*v))) % 360]; certo = 0; soma = 0
        for sent in (1, -1):
            f = sent * (1 if d["s"] == "C" else -1); V = sorted((x for x in vizinhos if .4 < (x[0] - d["km"]) * f < 80), key=lambda x: abs(x[0] - d["km"]))[:2]
            for km, n in V:
                prova = True; dk = abs(km - d["km"]); x = dirige(r, r[2], n, sent)
                soma += min(x, dk * 2 + 50) if x is not None else dk * 2 + 50
                if x is not None and abs(x - dk) <= max(.6, dk * .1): certo += 1
        if certo: passa.append((soma, r))
    if not prova: return "sem radar vizinho para provar o km"
    if not passa: return "km nao combina com os vizinhos"
    # no sentido errado, a rota até os mesmos vizinhos precisa dar a volta: é sempre mais comprida
    passa.sort(key=lambda x: x[0])
    return passa[0][1] if len(passa) == 1 or passa[1][0] - passa[0][0] >= .3 else "sentido em duvida"

# ---------- junta tudo ----------
def mesmo(a, d): return dist(a["p"], d["p"]) <= MESMO_LUGAR and abs(a["km"] - d["km"]) < .05 and a["s"] == d["s"]
def montar(D, mem, buscar=ruas, dirige=dirigir):
    nova = dict(mem); quais = [d for d in D.values() if d["ativo"] and not (d["id"] in mem and mesmo(mem[d["id"]], d))]; pend = 0
    if len(quais) > MAX_NOVOS: raise Estranho("%d radares novos ou que mudaram de lugar de uma vez" % len(quais))
    if quais:
        for d in quais: nova.pop(d["id"], None)
        VZ = {}
        for i, a in nova.items():
            if isinstance(a["r"], list) and a.get("g"): VZ.setdefault(a["g"], []).append((a["km"], a["r"]))
        W, ok = buscar([d["p"] for d in quais])
        def um(d):
            if d["p"] not in ok: return d, None
            try: return d, situar(d, W, VZ.get(d["grupo"], []), dirige)
            except OSError: return d, None
        with ThreadPoolExecutor(3) as ex:
            for d, r in ex.map(um, quais):
                if r is None: pend += 1; continue   # tenta de novo na próxima semana
                nova[d["id"]] = {"p": list(d["p"]), "km": d["km"], "s": d["s"], "g": d["grupo"], "r": r}
    lista = []
    for d in D.values():
        r = nova.get(d["id"], {}).get("r")
        if d["ativo"] and isinstance(r, list): lista.append([r[0], r[1], r[2], d["leve"], d["pesado"], 0, d["rod"], d["km"], d["sent"], d["mun"], d["lombada"]])
    lista.sort(key=lambda x: (x[6][:6], x[7], x[8], x[4], x[3]))
    # dois aparelhos no mesmo km e sentido (pista expressa e marginal): um aviso só, com o limite menor
    lista = [x for i, x in enumerate(lista) if not i or (x[6], x[7], x[8]) != (lista[i-1][6], lista[i-1][7], lista[i-1][8])]
    return lista, nova, pend, quais
def municipios(antes):
    """Nome com acento: aproveita os que já estão nas listas do app."""
    M = {}
    try: M.update({semac(x[9]): x[9] for x in der.lista_atual()["lista"]})
    except Exception: pass
    M.update({semac(x[9]): x[9] for x in antes["lista"]}); return M
def texto(ate, L):
    j = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    return ('// Radares fixos ATIVOS das rodovias federais com concessionária em SP. Fonte: PRF, página "Radares Fixos". Ruas: OpenStreetMap (ODbL). Só os pontos confirmados na pista do sentido certo. Gerado por ferramentas/radares-prf.py.\n'
        "// Mesmo formato de radares-der-sp.js: [longitude, latitude, rumo, limite carro, limite caminhão, 0 = um sentido, rodovia, km, sentido, município, 1 = lombada eletrônica]\n"
        'window.RADARES_PRF_SP = {"ate":' + j(ate) + ',"lista":[\n' + ",\n".join(j(x) for x in L) + "\n]};\n")
def lista_atual():
    s = open(ARQ, encoding="utf-8").read(); return json.loads(s[s.index("= {") + 2:].rstrip().rstrip(";"))
def main(args):
    so_ver = "--ver" in args; arq = [a for a in args if not a.startswith("--")]
    D, ruins = ler(open(arq[0], "rb").read() if arq else tabela())
    antes = lista_atual(); mem = json.load(open(MEM, encoding="utf-8")); M = municipios(antes)
    for d in D.values(): d["mun"] = M.get(semac(d["mun"]), re.sub(r"\b(D[aeo]s?|E)\b", lambda m: m[0].lower(), d["mun"].title()))
    ativos = sum(d["ativo"] for d in D.values()); n0 = len(antes["lista"])
    if ativos < n0 * .6: raise Estranho("os radares ativos da PRF em SP caíram de %d para %d" % (n0, ativos))
    lista, nova, pend, quais = montar(D, mem)
    if len(lista) < n0 * .6 or len(lista) > n0 * 2 + 20: raise Estranho("a quantidade de radares federais foi de %d para %d" % (n0, len(lista)))
    id_ = lambda x: (x[6], x[7], x[8]); A, B = {id_(x): x for x in antes["lista"]}, {id_(x): x for x in lista}
    mudou = antes["lista"] != lista; ate = time.strftime("%d/%m/%Y") if mudou else antes["ate"]
    res = {"mudou": mudou, "ate": ate, "qtd": len(lista), "entraram": len(B.keys() - A.keys()), "sairam": len(A.keys() - B.keys()), "limite": sum(1 for k in A.keys() & B.keys() if A[k][3:5] != B[k][3:5]),
        "procurados": len(quais), "pendentes": pend, "fora": ativos + ruins - len(lista)}
    if not so_ver:
        if mudou: salvar(ARQ, texto(ate, lista))
        if nova != mem: salvar(MEM, "{\n" + ",\n".join(json.dumps(k) + ":" + json.dumps(nova[k], ensure_ascii=False, separators=(",", ":")) for k in sorted(nova)) + "\n}\n")
    return res

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    try: print(json.dumps(main(sys.argv[1:]), ensure_ascii=False))
    except Estranho as e: print(json.dumps({"estranho": str(e)}, ensure_ascii=False))
    except Exception as e: print(json.dumps({"erro": (type(e).__name__ + ": " + str(e))[:200]}, ensure_ascii=False))
