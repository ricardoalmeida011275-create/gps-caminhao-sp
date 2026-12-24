# Radares das rodovias estaduais de SP: lê a tabela pública do DER-SP (CC-BY 4.0) e grava radares-der-sp.js.
# Uso: python3 ferramentas/radares-der.py [radares.xml] [--ver]   (sem arquivo, baixa do DER; --ver só mostra, não grava)
# O lugar e o sentido já conferidos ficam em ferramentas/dados/radares-der-pontos.json. Só radar novo ou que mudou
# de lugar é procurado de novo nas ruas (OpenStreetMap). Na dúvida, o radar fica de fora.
# Resposta: uma linha JSON. {"erro":...} = não deu para conferir · {"estranho":...} = tabela esquisita, nada foi alterado.
import sys, json, math, re, os, time, email.utils, urllib.request, urllib.parse
import xml.etree.ElementTree as ET
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARQ, MEM = os.path.join(RAIZ, "radares-der-sp.js"), os.path.join(RAIZ, "ferramentas", "dados", "radares-der-pontos.json")
URL_DER = "https://dersp.der.sp.gov.br/Upload/XML/radares.xml"
UA = {"User-Agent": "rota-app-verificador/1.0"}
OVERPASS = ["https://overpass-api.de/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter", "https://overpass.private.coffee/api/interpreter"]
CAMPOS = ["Rodovia", "KmInicial", "Orientacao", "Municipio", "Latitude", "Longitude", "TipoRadar", "trc_em_operacao", "rad_vel_regul"]
CM = {"Norte": (0, 1), "Sul": (0, -1), "Leste": (1, 0), "Oeste": (-1, 0)}
MESMO_LUGAR, MAX_NOVOS = 20, 200

class Estranho(Exception): pass

def num(s):
    try: return float(s.replace(",", "."))
    except ValueError: return None
def dist(a, b): return math.hypot((a[0] - b[0]) * 110574, (a[1] - b[1]) * 102500)
def loc(p, o): return ((p[1] - o[1]) * 111320 * math.cos(math.radians(o[0])), (p[0] - o[0]) * 110574)
def chave(d): return "%s|%.2f|%s" % (d["rod"], d["km"], d["sent"])

# ---------- tabela do DER ----------
def ler(xml):
    R = [{c.tag: (c.text or "").strip() for c in x} for x in ET.fromstring(xml) if x.tag == "radares"]
    tem = set().union(*R) if R else set()
    falta = [c for c in CAMPOS if c not in tem]
    if falta: raise Estranho("a tabela do DER mudou de formato: falta " + ", ".join(falta))
    u = {}
    for x in R:
        if x.get("TipoRadar") not in ("Controlador", "Redutor") or x.get("trc_em_operacao") != "true": continue
        la, lo, km = num(x.get("Latitude", "")), num(x.get("Longitude", "")), num(x.get("KmInicial", ""))
        v = re.match(r"0*(\d+)/0*(\d+)", x.get("rad_vel_regul", ""))
        sent = x.get("Orientacao", "")
        if la is None or lo is None or km is None or not v or any(s not in CM for s in sent.split(" e ")): continue
        leve, pesado = int(v[1]), int(v[2])
        if not (20 <= leve <= 120 and 20 <= pesado <= 120): continue
        d = u.setdefault((x["Rodovia"], round(km, 2), sent), dict(rod=x["Rodovia"], km=km, sent=sent, mun=x.get("Municipio", ""), leve=leve, pesado=pesado, tipo=x["TipoRadar"], p=(la, lo), ps=[], duv=[]))
        d["ps"].append((la, lo))
        if (leve, pesado) != (d["leve"], d["pesado"]):   # dois aparelhos no mesmo ponto: vale o limite menor
            d["leve"], d["pesado"] = min(leve, d["leve"]), min(pesado, d["pesado"])
        if dist((la, lo), d["p"]) > 300: d["duv"].append("dois pontos")
        if not (-25.4 < la < -19.7 and -53.2 < lo < -44.1): d["duv"].append("fora de SP")
    D = sorted(u.values(), key=lambda d: (d["rod"], d["km"], d["sent"]))
    g = defaultdict(list)
    for d in D: g[d["rod"]].append(d)
    for l in g.values():
        for a in l:
            if sum(dist(a["p"], b["p"]) > abs(a["km"] - b["km"]) * 1050 + 1500 for b in l) > max(1, len(l) * .4): a["duv"].append("km nao combina")
    return D

# ---------- ruas em volta dos radares novos ----------
def buscar_ruas(P):
    W, ok, lotes = {}, set(), [P[i:i + 45] for i in range(0, len(P), 45)]
    def um(i):
        q = "[out:json][timeout:90];(" + "".join('way(around:120,%s,%s)[highway~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential)(_link)?$"];' % p for p in lotes[i]) + ");out geom tags;"
        for t in range(6):
            try:
                r = urllib.request.urlopen(urllib.request.Request(OVERPASS[(i + t) % 3], urllib.parse.urlencode({"data": q}).encode(), UA), timeout=60)
                j = json.load(r)
                if j.get("remark"): raise Exception(j["remark"])
                return i, j["elements"]
            except Exception as e:
                print("ruas, lote", i, "de novo:", str(e)[:80], file=sys.stderr); time.sleep(5)
        return i, None
    with ThreadPoolExecutor(2) as ex:
        for i, el in ex.map(um, range(len(lotes))):
            if el is None: continue
            ok.update(lotes[i]); juntar(W, el)
    return W, ok
def juntar(W, elementos):
    for e in elementos:
        if e.get("geometry"): W[e["id"]] = (e.get("tags", {}), [(g["lat"], g["lon"]) for g in e["geometry"]])

# ---------- põe cada ponto na pista certa e descobre o rumo do sentido fiscalizado ----------
def refs(t): return {re.sub(r"\D", "", x).lstrip("0") for x in re.split(r"[;/]", t.get("ref", "")) if re.match(r"\s*(SP|BR)", x)}
def casar(D, W, quais):
    """D = todos os pontos (servem de vizinhos); quais = os que precisam de lugar. Devolve {chave: item ou motivo}."""
    G = defaultdict(set)
    for i, (t, p) in W.items():
        for k in range(len(p) - 1):
            for a in range(int(min(p[k][0], p[k+1][0]) // .002), int(max(p[k][0], p[k+1][0]) // .002) + 1):
                for o in range(int(min(p[k][1], p[k+1][1]) // .002), int(max(p[k][1], p[k+1][1]) // .002) + 1): G[a, o].add((i, k))
    def segs(p,r=120):
        B={}; a,o=int(p[0]//.002),int(p[1]//.002)
        for x in(-1,0,1):
            for y in(-1,0,1):
                for i,k in G.get((a+x,o+y),()):
                    A,C=loc(W[i][1][k],p),loc(W[i][1][k+1],p); dx,dy=C[0]-A[0],C[1]-A[1]; n=math.hypot(dx,dy)
                    if n<.1: continue
                    t=max(0,min(1,-(A[0]*dx+A[1]*dy)/n/n)); q=(A[0]+t*dx,A[1]+t*dy); d=math.hypot(*q)
                    if d<=r and(i not in B or d<B[i][0]): B[i]=(d,q,(dx/n,dy/n))
        return sorted((d,i,q,v) for i,(d,q,v) in B.items())
    g = defaultdict(list)
    for d in D: g[d["rod"]].append(d)
    def cresce(d):
        v = [(abs(b["km"] - d["km"]), b) for b in g[d["rod"]] if .3 < abs(b["km"] - d["km"]) < 40 and not b["duv"]]
        if not v: return None
        b = min(v, key=lambda x: x[0])[1]; q = loc(b["p"], d["p"]); n = math.hypot(*q) or 1; s = 1 if b["km"] > d["km"] else -1
        return (q[0] * s / n, q[1] * s / n) if n > 200 else None
    voto = defaultdict(float)   # em cada rodovia, qual sentido é o do km crescente
    for r, l in g.items():
        for d in l:
            c = cresce(d)
            if c:
                for s in d["sent"].split(" e "):
                    eixo = "NS" if s in ("Norte", "Sul") else "LO"; m = CM["Norte" if eixo == "NS" else "Leste"]; voto[r, eixo] += c[0] * m[0] + c[1] * m[1]
    link = lambda x: W[x[1]][0]["highway"].endswith("_link")
    res = {}
    for d in quais:
        k = chave(d); S = segs(d["p"]); n = re.sub(r"\D", "", d["rod"].split("/")[0]).lstrip("0"); m = [s for s in S if n in refs(W[s[1]][0])]
        if not S: res[k] = "sem rua"; continue
        como = "placa"
        if m and m[0][0] > 40:
            if any(x[0] <= 12 and not link(x) and W[x[1]][0]["highway"] != "residential" and not refs(W[x[1]][0]) for x in S):
                m = [x for x in S if x[0] <= 25 and not refs(W[x[1]][0])]; como = "perto"   # trecho urbano sem número no mapa
            elif m[0][0] > 60 or S[0][0] < 12: res[k] = "longe"; continue
        if not m: m = [s for s in S if s[0] <= 25 and not refs(W[s[1]][0])]; como = "perto"
        if not m: res[k] = "longe"; continue
        if d["duv"] and como != "placa": res[k] = "duvida"; continue
        viz = sorted((b for b in g[d["rod"]] if abs(b["km"] - d["km"]) > .2 and not b["duv"]), key=lambda b: abs(b["km"] - d["km"]))[:3]
        bate = [dist(b["p"], d["p"]) <= abs(b["km"] - d["km"]) * 1050 + 400 for b in viz]
        if len(viz) > 1 and not any(bate) and not d["duv"]: res[k] = "km nao combina com os vizinhos"; continue
        if d["duv"] and not (set(d["duv"]) == {"planilhas divergem"} and m[0][0] <= 15 and len(viz) > 1 and all(bate)): res[k] = "duvida"; continue
        ss = d["sent"].split(" e "); dois = len(ss) == 2; al = None
        if not dois:
            c = CM[ss[0]]; ax = m[0][3]; dot = ax[0] * c[0] + ax[1] * c[1]; vt = voto[d["rod"], "NS" if ss[0] in ("Norte", "Sul") else "LO"]; cr = cresce(d); alvo = None
            if abs(dot) >= .5: alvo = c
            elif cr and abs(vt) >= 1 and abs(cr[0] * ax[0] + cr[1] * ax[1]) >= .5:
                s = (1 if vt > 0 else -1) * (1 if ss[0] in ("Norte", "Leste") else -1); alvo = (cr[0] * s, cr[1] * s)
            else: dois = True
            if alvo:
                ok = []
                for x in m:
                    v = x[3]; q = v[0] * alvo[0] + v[1] * alvo[1]; t = W[x[1]][0]
                    if (t.get("oneway") in ("yes", "1") or t.get("highway") == "motorway" or t.get("junction")) and q <= 0: continue
                    ok.append((x[0], x[1], x[2], v if q > 0 else (-v[0], -v[1])))
                if ok and ok[0][0] <= m[0][0] + 60: al = ok[0]
                else: dois = True
        if al and al[0] >= m[0][0] + 8 and m[0][0] <= 8: dois = True; al = None   # o ponto caiu na pista contrária: avisa nos dois
        if al is None: al = m[0]
        folga = 0
        if dois:
            ex = al[3]; op = [x[0] for x in m if x[0] <= 60 and abs(x[3][0] * ex[0] + x[3][1] * ex[1]) > .8 and not link(x)]
            folga = min(60, max(25, round(max(op or [0]) + al[0] + 6)))
        la = d["p"][0] + al[2][1] / 110574; lo = d["p"][1] + al[2][0] / (111320 * math.cos(math.radians(d["p"][0])))
        res[k] = [round(lo, 6), round(la, 6), round(math.degrees(math.atan2(*al[3]))) % 360, folga]
    return res

# ---------- junta tudo ----------
def montar(D, mem, ruas=buscar_ruas):
    """mem: {chave: {p, r: [lon, lat, rumo, folga] ou motivo, duv}}. Devolve (lista, memória nova, pendentes, novos)."""
    nova, quais = {}, []
    for d in D:
        a = mem.get(chave(d))
        if a and any(dist(a["p"], p) <= MESMO_LUGAR for p in d["ps"]):
            nova[chave(d)] = a; d["p"] = tuple(a["p"]); d["duv"] = d["duv"] + a.get("duv", [])
        else: quais.append(d)
    if len(quais) > MAX_NOVOS: raise Estranho("%d radares novos ou que mudaram de lugar de uma vez" % len(quais))
    pend = 0
    if quais:
        W, ok = ruas([d["p"] for d in quais]); r = casar(D, W, [d for d in quais if d["p"] in ok])
        for d in quais:
            x = r.get(chave(d), "sem rua")
            if x == "sem rua": pend += 1; continue   # tenta de novo na próxima semana
            nova[chave(d)] = {"p": list(d["p"]), "r": x}
    lista = []
    for d in D:
        r = nova.get(chave(d), {}).get("r")
        if isinstance(r, list): lista.append([r[0], r[1], r[2], d["leve"], d["pesado"], r[3], d["rod"], round(d["km"], 3), d["sent"], d["mun"], 1 if d["tipo"] == "Redutor" else 0])
    return lista, nova, pend, len(quais)

def texto(ate, L):
    j = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    return ("// Radares fixos em operação nas rodovias estaduais de SP. Fonte: DER-SP, dados abertos, licença CC-BY 4.0 (radares.xml). Ruas: OpenStreetMap (ODbL). Gerado por ferramentas/radares-der.py.\n"
        "// Cada item: [longitude, latitude, rumo em graus, limite carro, limite caminhão, 0 = um sentido ou folga em metros = os dois sentidos, rodovia, km, sentido, município, 1 = lombada eletrônica]\n"
        'window.RADARES_DER_SP = {"ate":' + j(ate) + ',"lista":[\n' + ",\n".join(j(x) for x in L) + "\n]};\n")
def lista_atual():
    s = open(ARQ, encoding="utf-8").read(); return json.loads(s[s.index("= {") + 2:].rstrip().rstrip(";"))
def salvar(arq, s):
    with open(arq + ".tmp", "w", encoding="utf-8", newline="\n") as f: f.write(s)
    os.replace(arq + ".tmp", arq)

def main(args):
    so_ver = "--ver" in args; arq = [a for a in args if not a.startswith("--")]
    if arq: xml = open(arq[0], "rb").read(); quando = None
    else:
        for t in range(3):
            try:
                r = urllib.request.urlopen(urllib.request.Request(URL_DER, headers=UA), timeout=60); xml = r.read(); break
            except Exception:
                if t == 2: raise
                time.sleep(5)
        quando = r.headers.get("Last-Modified")
    if b"<radares>" not in xml: raise Estranho("o DER não mandou a tabela de radares")
    D = ler(xml); antes = lista_atual(); mem = json.load(open(MEM, encoding="utf-8"))
    lista, nova, pend, novos = montar(D, mem)
    a, b = len(antes["lista"]), len(lista)
    if b < a * .85 or b > a * 1.3: raise Estranho("a quantidade de radares foi de %d para %d" % (a, b))
    id_ = lambda x: (x[6], round(x[7], 2), x[8]); A, B = {id_(x): x for x in antes["lista"]}, {id_(x): x for x in lista}
    ate = email.utils.parsedate_to_datetime(quando).strftime("%d/%m/%Y") if quando else time.strftime("%d/%m/%Y")
    mudou = antes["lista"] != lista
    res = {"mudou": mudou, "ate": ate if mudou else antes["ate"], "qtd": b, "entraram": len(B.keys() - A.keys()), "sairam": len(A.keys() - B.keys()),
        "limite": sum(1 for k in A.keys() & B.keys() if A[k][3:5] != B[k][3:5]), "procurados": novos, "pendentes": pend, "fora": len(D) - b}
    if not so_ver:
        if mudou: salvar(ARQ, texto(ate, lista))
        if nova != mem: salvar(MEM, "{\n" + ",\n".join(json.dumps(k, ensure_ascii=False) + ":" + json.dumps(v, ensure_ascii=False, separators=(",", ":")) for k, v in nova.items()) + "\n}\n")
    return res

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    try: print(json.dumps(main(sys.argv[1:]), ensure_ascii=False))
    except Estranho as e: print(json.dumps({"estranho": str(e)}, ensure_ascii=False))
    except Exception as e: print(json.dumps({"erro": (type(e).__name__ + ": " + str(e))[:200]}, ensure_ascii=False))
