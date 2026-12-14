#!/usr/bin/env python3
"""Gera os JSON de data/ a partir das fontes de autoria em src/.

Ferramenta opcional de autoria: o portal publicado não depende de Python.
Uso, a partir de qualquer pasta:  python3 tools/autoria/build.py [-v]
Depois, confira com:              node scripts/validate-data.js

Formato de questão (src/questions/*.txt):
#Q <assunto> <nivel 1-3> [o=I|R|C|P] [st=tecnica|fonte|calculo|pendente] [key=slug] sub=Rótulo do subassunto
#   G: <F|M|H|C|R> | <id-material> ; <onde está na fonte> | <o que foi conferido> [| <o que foi corrigido>]
#      registro da checagem do gabarito: F fonte oficial lida, M manual de referência lido,
#      C cálculo refeito, R revisão técnica sem fonte aberta. Define o status de validação.
T: TIPO | origem | texto-base (\\n para quebra de linha)        (opcional)
E: enunciado
A: alternativa correta
B: alternativa errada :: por que está errada   (idem C e D)
X: explicação técnica
K: conceito fundamental
P: pegadinha (opcional)
S: passo 1 || passo 2 (opcional, cálculos)
V: expressão Python que deve ser verdadeira (confere o cálculo)  (opcional)
R: id-material ; seção
M: ids extras de material (opcional)
"""
import json, re, sys, hashlib, random, glob, os, datetime

BASE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(BASE, 'src')
OUT = os.path.normpath(os.path.join(BASE, '..', '..', 'data'))
TODAY = '2026-12-13'
errors, warns = [], []

def rd(name):
    with open(os.path.join(SRC, name), encoding='utf-8') as f:
        return f.read()

def lines(name):
    return [l.rstrip('\n') for l in rd(name).split('\n') if l.strip() and not l.startswith('# ')]

def h(s):
    return int(hashlib.md5(s.encode('utf-8')).hexdigest(), 16)

def blocks(text, marker):
    """Divide em blocos iniciados por '#<marker> ...' com campos 'chave: valor'."""
    out, cur = [], None
    for raw in text.split('\n'):
        if raw.startswith('#' + marker + ' '):
            cur = {'_h': raw[len(marker) + 2:].strip(), '_f': []}
            out.append(cur)
            continue
        if cur is None or not raw.strip() or raw.startswith('# '):
            continue
        m = re.match(r'^([A-Za-z][A-Za-z0-9_]{0,9}):\s?(.*)$', raw)
        if m:
            cur['_f'].append([m.group(1), m.group(2)])
        elif cur['_f']:
            cur['_f'][-1][1] += '\n' + raw
        else:
            errors.append(f'linha solta em bloco {marker}: {raw[:60]}')
    for b in out:
        for k, v in b['_f']:
            b.setdefault(k, v.strip())
    return out

# ---------------------------------------------------------------- materiais
VERIF = {
    'A': 'Aberto e conferido em 13/12/2026',
    'B': 'Verificado na pesquisa de dezembro de 2026',
    'C': 'Localizado por busca em 13/12/2026; só o título foi conferido',
    'D': 'Listado no índice oficial conferido em 13/12/2026; arquivo não aberto individualmente',
}
CLASSE = {'oficial': 'Fonte oficial primária', 'manual': 'Manual técnico', 'academico': 'Material acadêmico',
          'complementar': 'Material educacional complementar', 'relato': 'Relato informal',
          'historico': 'Material histórico ou desatualizado'}
TIPO = {'norma': 'Norma ou publicação oficial', 'manual': 'Manual', 'artigo': 'Artigo', 'video': 'Videoaula',
        'prova': 'Prova pública', 'web': 'Página web'}
materials = []
for l in lines('materials.txt'):
    p = l.split('|')
    if len(p) != 13:
        errors.append(f'material com {len(p)} campos: {l[:50]}'); continue
    mid, tipo, classe, verif, lang, custo, disc, ass, tit, autor, url, versao, desc = [x.strip() for x in p]
    fmt = 'PDF' if url.lower().endswith('.pdf') else ('Vídeo' if tipo == 'video' else 'Página web')
    materials.append({
        'id': mid, 'titulo': tit, 'autor': autor, 'tipo': tipo, 'tipo_rotulo': TIPO[tipo], 'formato': fmt,
        'classe': classe, 'classe_rotulo': CLASSE[classe], 'disciplinas': disc.split(','),
        'assuntos': [a for a in ass.split(',') if a], 'idioma': 'Português' if lang == 'pt' else 'Inglês',
        'gratuito': custo == 'gratis', 'url': url, 'versao': versao or None, 'descricao': desc,
        'verificacao': verif, 'verificacao_rotulo': VERIF[verif], 'data_verificacao': TODAY,
        'duracao': None, 'paginas': None, 'minuto_relevante': None,
        'status_acesso': 'Acessível na data da verificação' if verif in 'AB' else 'Não aberto individualmente',
    })
MAT = {m['id']: m for m in materials}
if len(MAT) != len(materials):
    errors.append('ids de material duplicados')

# ---------------------------------------------------------------- assuntos
disciplines, SUBJ = [], {}
for l in lines('subjects.txt'):
    p = l.split('|')
    if p[0] == 'D':
        disciplines.append({'id': p[1], 'nome': p[2], 'grupo': p[3], 'cor': p[4], 'assuntos': []})
    else:
        a = {'id': p[1], 'nome': p[2], 'alvo': int(p[3]), 'subtopicos': p[4].split(';'),
             'disciplina': disciplines[-1]['id'], 'modulo': 'mod-' + p[1]}
        disciplines[-1]['assuntos'].append(a); SUBJ[a['id']] = a

def rank_mat(m):
    return ({'oficial': 0, 'manual': 1, 'academico': 2, 'complementar': 3, 'historico': 5, 'relato': 6}[m['classe']],
            0 if m['idioma'] == 'Português' else 1, 'ABDC'.index(m['verificacao']))

for a in SUBJ.values():
    ms = sorted([m for m in materials if a['id'] in m['assuntos']], key=rank_mat)
    a['materiais'] = [m['id'] for m in ms]
    if not ms:
        warns.append(f'assunto sem material: {a["id"]}')

def default_mats(aid, already):
    ms = [MAT[i] for i in SUBJ[aid]['materiais'] if i not in already]
    pick = []
    doc = next((m for m in ms if m['tipo'] != 'video'), None)
    vid = next((m for m in ms if m['tipo'] == 'video' and m['idioma'] == 'Português'), None) or \
        next((m for m in ms if m['tipo'] == 'video'), None)
    for m in (doc, vid):
        if m: pick.append(m['id'])
    for m in ms:
        if len(pick) + len(already) >= 4: break
        if m['id'] not in pick: pick.append(m['id'])
    return pick

# ---------------------------------------------------------------- questões
ORIG = {'I': 'inedita', 'R': 'relatada', 'C': 'reconstruida', 'P': 'adaptada'}
STAT = {'tecnica', 'fonte', 'calculo', 'pendente'}
raw_q = []
for path in sorted(glob.glob(os.path.join(SRC, 'questions', '*.txt'))):
    for b in blocks(open(path, encoding='utf-8').read(), 'Q'):
        b['_file'] = os.path.basename(path); raw_q.append(b)

LOCK = json.loads(rd('posicoes.json')) if os.path.exists(os.path.join(SRC, 'posicoes.json')) else {}
GAB = {}
for gpath in sorted(glob.glob(os.path.join(SRC, 'gabarito', '*.txt'))):
    if os.path.basename(gpath).startswith('CORRECOES'): continue
    for ln in open(gpath, encoding='utf-8').read().split('\n'):
        if not ln.strip() or ln.startswith('#'): continue
        gid, rest = [x.strip() for x in ln.split('|', 1)]
        if gid in GAB: errors.append(f'registro de gabarito duplicado: {gid}')
        GAB[gid] = rest
GMET = {'F': ('fonte', 'Conferida em fonte oficial'), 'M': ('manual', 'Conferida em manual de referência'),
        'H': ('anterior', 'Conferida em edição anterior da norma'),
        'C': ('calculo', 'Cálculo refeito'), 'R': ('tecnica', 'Revisão técnica, sem fonte aberta')}
sem_registro = []
questions, pending, counts, KEYS = [], [], {}, {}
pos_count = {'A': 0, 'B': 0, 'C': 0, 'D': 0}
seen_stems = {}
for b in raw_q:
    head = b['_h']
    sub = ''
    if ' sub=' in ' ' + head:
        head, sub = (' ' + head).split(' sub=', 1); head = head.strip(); sub = sub.strip()
    tk = head.split()
    where = f'{b["_file"]}: {b.get("E", "")[:50]}'
    if len(tk) < 2 or tk[0] not in SUBJ:
        errors.append(f'cabeçalho inválido: {b["_h"]} ({where})'); continue
    aid, nivel = tk[0], int(tk[1])
    opt = dict(t.split('=', 1) for t in tk[2:] if '=' in t)
    origem, status = ORIG[opt.get('o', 'I')], opt.get('st', 'tecnica')
    if status not in STAT: errors.append(f'status inválido {where}')
    for k in ('E', 'A', 'B', 'C', 'D', 'X', 'K', 'R'):
        if not b.get(k): errors.append(f'campo {k} ausente: {where}')
    if any(not b.get(k) for k in ('E', 'A', 'B', 'C', 'D', 'X', 'K', 'R')): continue
    stem_key = re.sub(r'\W+', '', (b.get('T', '') + b['E']).lower())
    if stem_key in seen_stems: errors.append(f'enunciado duplicado: {where}')
    seen_stems[stem_key] = 1
    wrong = []
    for k in 'BCD':
        if '::' not in b[k]:
            errors.append(f'alternativa {k} sem explicação: {where}'); wrong.append((b[k], '')); continue
        t, why = b[k].split('::', 1); wrong.append((t.strip(), why.strip()))
    texts = [b['A'].strip()] + [w[0] for w in wrong]
    if len(set(t.lower() for t in texts)) != 4: errors.append(f'alternativas repetidas: {where}')
    if b.get('V'):
        try:
            ok = eval(b['V'], {'__builtins__': {}}, {'abs': abs, 'round': round, 'min': min, 'max': max})
            if ok is not True: errors.append(f'verificação de cálculo falhou: {where}')
        except Exception as e:
            errors.append(f'erro na verificação {e}: {where}')
    elif status == 'calculo':
        errors.append(f'status calculo sem V: {where}')
    rparts = [x.strip() for x in b['R'].split(';', 1)]
    if rparts[0] not in MAT: errors.append(f'referência inexistente {rparts[0]}: {where}'); continue
    extra = [x.strip() for x in b.get('M', '').split(',') if x.strip()]
    for x in extra:
        if x not in MAT: errors.append(f'material extra inexistente {x}: {where}')
    mats = [rparts[0]] + [x for x in extra if x in MAT and x != rparts[0]]
    mats += default_mats(aid, mats)
    disc = SUBJ[aid]['disciplina']
    counts[disc] = counts.get(disc, 0) + 1
    qid = f'{disc}-{counts[disc]:04d}'
    # posição do gabarito: equilibra A-D de forma determinística
    hh = h(b['E'] + b['A'])
    low = min(pos_count.values())
    cands = [k for k in 'ABCD' if pos_count[k] == low]
    cpos = cands[hh % len(cands)]
    if status != 'pendente': pos_count[cpos] += 1
    order = sorted(range(3), key=lambda i: h(wrong[i][0] + str(hh)))
    slots = [k for k in 'ABCD' if k != cpos]
    alts, expl = {cpos: b['A'].strip()}, {}
    for s, i in zip(slots, order):
        alts[s] = wrong[i][0]; expl[s] = wrong[i][1]
    lk = LOCK.get(qid)
    if lk:
        # Questão já publicada: mantém a letra do gabarito e a das alternativas que não mudaram de texto,
        # para que o histórico salvo no navegador do usuário continue coerente.
        if status != 'pendente': pos_count[cpos] -= 1; pos_count[lk['correta']] += 1
        cpos = lk['correta']
        alts, expl = {cpos: b['A'].strip()}, {}
        free = [k for k in 'ABCD' if k != cpos]
        rest = []
        for i in order:
            hit = [k for k in free if lk['alts'].get(k) == wrong[i][0]]
            if hit: alts[hit[0]] = wrong[i][0]; expl[hit[0]] = wrong[i][1]; free.remove(hit[0])
            else: rest.append(i)
        for k, i in zip(list(free), rest):
            alts[k] = wrong[i][0]; expl[k] = wrong[i][1]
    q = {
        'id': qid, 'disciplina': disc, 'assunto': aid, 'subassunto': sub or SUBJ[aid]['subtopicos'][0],
        'nivel': nivel, 'origem': origem,
        'enunciado': b['E'].strip(),
        'alternativas': [{'id': k, 'texto': alts[k]} for k in 'ABCD'], 'correta': cpos,
        'explicacao': b['X'].strip(), 'explicacao_alternativas': expl, 'conceito': b['K'].strip(),
        'pegadinha': b.get('P') or None,
        'resolucao': [s.strip() for s in b['S'].split('||')] if b.get('S') else None,
        'referencia': {'material': rparts[0], 'documento': MAT[rparts[0]]['titulo'],
                       'secao': rparts[1] if len(rparts) > 1 else None},
        'materiais': mats[:5], 'modulo': SUBJ[aid]['modulo'], 'relacionadas': [],
        'data_validacao': TODAY, 'status_validacao': status,
    }
    g = b.get('G') or GAB.pop(qid, None)
    if b.get('G'): GAB.pop(qid, None)
    if g:
        gp = [x.strip() for x in g.split('|')]
        if len(gp) < 3 or gp[0] not in GMET or not gp[2]:
            errors.append(f'registro de gabarito malformado: {qid} ({where})')
        else:
            gm = [x.strip() for x in gp[1].split(';', 1)]
            gmat = gm[0] if gm[0] not in ('', '-') else None
            if gmat and gmat not in MAT: errors.append(f'registro de gabarito cita material inexistente {gmat}: {qid}')
            if gp[0] == 'C' and not b.get('V'): errors.append(f'registro C (cálculo) sem verificação V: {qid} ({where})')
            if gp[0] in 'FMH' and not gmat: errors.append(f'registro {gp[0]} sem material: {qid}')
            q['verificacao'] = {
                'metodo': GMET[gp[0]][0], 'rotulo': GMET[gp[0]][1], 'material': gmat,
                'documento': MAT[gmat]['titulo'] if gmat in MAT else None,
                'local': gm[1] if len(gm) > 1 else None, 'nota': gp[2],
                'alteracao': gp[3] if len(gp) > 3 and gp[3] else None, 'data': TODAY}
            if status != 'pendente': q['status_validacao'] = GMET[gp[0]][0]
            if gmat in MAT:
                if rparts[0] != gmat and rparts[0] not in q['materiais']:
                    q['materiais'] = ([gmat] + [x for x in [rparts[0]] + q['materiais'] if x != gmat])[:5]
                elif gmat not in q['materiais']:
                    q['materiais'] = ([gmat] + q['materiais'])[:5]
                q['referencia'] = {'material': gmat, 'documento': MAT[gmat]['titulo'], 'secao': gm[1] if len(gm) > 1 else None}
    elif status != 'pendente':
        sem_registro.append(qid)
    if b.get('T'):
        tp = [x.strip() for x in b['T'].split('|', 2)]
        if len(tp) != 3: errors.append(f'T malformado: {where}')
        else: q['texto_base'] = {'tipo': tp[0], 'origem': tp[1], 'conteudo': tp[2].replace('\\n', '\n')}
    if opt.get('key'):
        if opt['key'] in KEYS: errors.append(f'key duplicada {opt["key"]}')
        KEYS[opt['key']] = qid; q['chave'] = opt['key']
    (pending if status == 'pendente' else questions).append(q)

by_ass = {}
for q in questions: by_ass.setdefault(q['assunto'], []).append(q)
for q in questions:
    same = [o['id'] for o in by_ass[q['assunto']] if o['id'] != q['id'] and o['subassunto'] == q['subassunto']]
    other = [o['id'] for o in by_ass[q['assunto']] if o['id'] != q['id'] and o['subassunto'] != q['subassunto']]
    rnd = random.Random(h(q['id']))
    rnd.shuffle(same); rnd.shuffle(other)
    q['relacionadas'] = (same + other)[:4]

# ---------------------------------------------------------------- módulos
modules = []
MODF = [('intro', 'introducao'), ('exp', 'explicacao'), ('apl', 'aplicacoes')]
MODL = [('def', 'definicoes'), ('form', 'formulas'), ('ex', 'exemplos'), ('err', 'erros_frequentes'),
        ('peg', 'pegadinhas'), ('res', 'resumo')]
for path in sorted(glob.glob(os.path.join(SRC, 'modules', '*.txt'))):
    for b in blocks(open(path, encoding='utf-8').read(), 'M'):
        hp = [x.strip() for x in b['_h'].split('|')]
        aid = hp[0]
        if aid not in SUBJ: errors.append(f'módulo de assunto inexistente {aid}'); continue
        m = {'id': 'mod-' + aid, 'assunto': aid, 'disciplina': SUBJ[aid]['disciplina'],
             'titulo': hp[1] if len(hp) > 1 else SUBJ[aid]['nome'], 'subtopicos': SUBJ[aid]['subtopicos']}
        for k, name in MODF:
            m[name] = [p.strip() for p in b.get(k, '').replace('\n', ' ').split('¶') if p.strip()]
        for k, name in MODL:
            items = [p.strip() for p in b.get(k, '').replace('\n', ' ').split(';;') if p.strip()]
            if k in ('def', 'form'):
                items = [dict(zip(('termo', 'texto'), [x.strip() for x in it.split('=', 1)])) if '=' in it
                         else {'termo': '', 'texto': it} for it in items]
            m[name] = items
        m['relacionados'] = ['mod-' + x.strip() for x in b.get('rel', '').split(',') if x.strip()]
        for r in m['relacionados']:
            if r[4:] not in SUBJ: errors.append(f'módulo relacionado inexistente {r} em {aid}')
        m['diagramas'] = [x.strip() for x in b.get('diag', '').split(',') if x.strip()]
        for k in ('intro', 'exp', 'res'):
            if not b.get(k): errors.append(f'módulo {aid} sem campo {k}')
        m['materiais'] = SUBJ[aid]['materiais']
        m['total_questoes'] = len(by_ass.get(aid, []))
        modules.append(m)
MODS = {m['assunto'] for m in modules}
for aid in SUBJ:
    if aid not in MODS: warns.append(f'assunto sem módulo: {aid}')

# ---------------------------------------------------------------- listas simples
def table(name, cols, check=None):
    out = []
    if not os.path.exists(os.path.join(SRC, name)): return out
    for l in lines(name):
        p = [x.strip() for x in l.split('|')]
        if len(p) != len(cols): errors.append(f'{name}: {len(p)} campos em: {l[:60]}'); continue
        d = dict(zip(cols, p))
        if check: check(d, l)
        out.append(d)
    return out

def chk_ass(d, l):
    if d['assunto'] not in SUBJ: errors.append(f'assunto inexistente em: {l[:60]}')
    if d.get('ref') and d['ref'] not in MAT: errors.append(f'ref inexistente em: {l[:60]}')

flash = table('flashcards.txt', ['assunto', 'categoria', 'frente', 'verso', 'ref'], chk_ass)
for i, f in enumerate(flash):
    f['id'] = f'fc-{i + 1:03d}'; f['disciplina'] = SUBJ[f['assunto']]['disciplina'] if f['assunto'] in SUBJ else ''
    f['modulo'] = 'mod-' + f['assunto']
gloss = table('glossary.txt', ['termo', 'definicao', 'assunto'], chk_ass)
_seen = {g['termo'].lower() for g in gloss}
for m in modules:
    for d in m['definicoes']:
        if d['termo'] and d['termo'].lower() not in _seen:
            _seen.add(d['termo'].lower())
            gloss.append({'termo': d['termo'], 'definicao': d['texto'][0].upper() + d['texto'][1:], 'assunto': m['assunto']})
for g in gloss:
    g['disciplina'] = SUBJ[g['assunto']]['disciplina']; g['modulo'] = 'mod-' + g['assunto']
gloss.sort(key=lambda g: g['termo'].lower())
forms = []
for m in modules:
    for f in m['formulas']:
        forms.append({'id': f'fm-{len(forms) + 1:03d}', 'assunto': m['assunto'], 'disciplina': m['disciplina'],
                      'nome': f['termo'] or 'Relação', 'formula': f['texto'], 'modulo': m['id']})

# ---------------------------------------------------------------- relatos e atualizações
RSTAT = {'validada': 'Resposta validada', 'incorreta': 'Resposta incorreta', 'parcial': 'Resposta parcialmente correta',
         'contexto': 'Dependente do contexto', 'insuficiente': 'Informação insuficiente', 'pendente': 'Validação pendente'}
reports = []
if os.path.exists(os.path.join(SRC, 'reports.txt')):
    for b in blocks(rd('reports.txt'), 'R'):
        hp = [x.strip() for x in b['_h'].split('|')]
        rid, st, aid, conf = hp[0], hp[1], hp[2], hp[3]
        if st not in RSTAT or aid not in SUBJ: errors.append(f'relato inválido {rid}')
        mats = [x.strip() for x in b.get('R', '').split(',') if x.strip()]
        for x in mats:
            if x not in MAT: errors.append(f'relato {rid}: material {x} inexistente')
        qk = [x.strip() for x in b.get('Q', '').split(',') if x.strip()]
        for x in qk:
            if x not in KEYS: errors.append(f'relato {rid}: key {x} inexistente')
        reports.append({'id': rid, 'bloco': rid[0], 'status': st, 'status_rotulo': RSTAT.get(st), 'assunto': aid,
                        'disciplina': SUBJ[aid]['disciplina'] if aid in SUBJ else '', 'confiabilidade': conf,
                        'original': b.get('O', ''), 'resposta_candidato': b.get('C') or None,
                        'reconstruido': b.get('N') or None, 'validacao': b.get('V', ''),
                        'resposta_fundamentada': b.get('F', ''), 'pegadinha': b.get('P') or None,
                        'materiais': mats, 'questoes': [KEYS[x] for x in qk if x in KEYS], 'modulo': 'mod-' + aid})
updates = []
if os.path.exists(os.path.join(SRC, 'updates.txt')):
    for b in blocks(rd('updates.txt'), 'U'):
        hp = [x.strip() for x in b['_h'].split('|')]
        mats = [x.strip() for x in b.get('doc', '').split(',') if x.strip()]
        for x in mats:
            if x not in MAT: errors.append(f'atualização {hp[0]}: material {x} inexistente')
        ass = [x.strip() for x in hp[2].split(',')]
        for x in ass:
            if x not in SUBJ: errors.append(f'atualização {hp[0]}: assunto {x} inexistente')
        updates.append({'id': hp[0], 'titulo': hp[1], 'assuntos': ass, 'situacao': hp[3],
                        'banco_antigo': b.get('antigo', ''), 'relato': b.get('relato', ''),
                        'pesquisa': b.get('pesquisa', ''), 'fonte_vigente': b.get('vigente', ''),
                        'vigencia': b.get('vigencia', ''), 'ambiguidades': b.get('amb', ''),
                        'orientacao': b.get('orient', ''), 'materiais': mats,
                        'relatos': [x.strip() for x in b.get('rel', '').split(',') if x.strip()]})

# ---------------------------------------------------------------- simulados predefinidos
MIX40 = {'MET': 12, 'REG': 8, 'PRF': 6, 'PEB': 2, 'AER': 5, 'NAV': 4, 'SIS': 3}
by_disc = {}
for q in questions: by_disc.setdefault(q['disciplina'], []).append(q['id'])
sims = []
pools = {d: random.Random(42 + i).sample(v, len(v)) for i, (d, v) in enumerate(sorted(by_disc.items()))}
for n in range(4):
    ids = []
    for d, k in MIX40.items():
        pool = pools.get(d, [])
        take = [pool[(n * k + j) % len(pool)] for j in range(min(k, len(pool)))] if pool else []
        ids += take
    random.Random(100 + n).shuffle(ids)
    sims.append({'id': f'sim-azul-{n + 1}', 'titulo': f'Simulado Azul — Formato estimado {n + 1}',
                 'descricao': '40 questões em 60 minutos. Formato baseado em relatos informais; não é confirmação do formato oficial.',
                 'tempo_min': 60, 'questoes': ids, 'estimado': True, 'mix': MIX40})
simulations = {'aviso_formato': 'O formato de 40 questões em 60 minutos é uma hipótese de trabalho baseada em relatos informais de candidatos e de escolas preparatórias. A Azul não publica número de questões, duração nem nota de corte.',
               'mix_formato_estimado': MIX40, 'predefinidos': sims,
               'tamanhos': [10, 20, 30, 40, 50, 100]}

# ---------------------------------------------------------------- planos de estudo
plans = []
if os.path.exists(os.path.join(SRC, 'plans.json')):
    spec = json.loads(rd('plans.json'))
    for p in spec:
        days = []
        for i, d in enumerate(p['dias']):
            ass = d.get('assuntos', [])
            for a in ass:
                if a not in SUBJ: errors.append(f'plano {p["id"]} dia {i + 1}: assunto {a}')
            vids, docs = [], []
            for a in ass:
                if a not in SUBJ: continue
                ms = [MAT[x] for x in SUBJ[a]['materiais']]
                v = next((m['id'] for m in ms if m['tipo'] == 'video' and m['idioma'] == 'Português'), None)
                dd = next((m['id'] for m in ms if m['tipo'] != 'video'), None)
                if v and v not in vids: vids.append(v)
                if dd and dd not in docs: docs.append(dd)
            rev = []
            for back in (1, 3, 7, 14):
                j = i - back
                if j >= 0:
                    for a in p['dias'][j].get('assuntos', []):
                        if a not in rev: rev.append(a)
            days.append({'dia': i + 1, 'titulo': d['titulo'], 'assuntos': ass, 'modulos': ['mod-' + a for a in ass],
                         'videos': vids[:4], 'documentos': docs[:4], 'questoes': d.get('questoes', 0),
                         'flashcards': d.get('flashcards', 0), 'simulado': d.get('simulado'),
                         'tempo_min': d.get('tempo', 0), 'metas': d.get('metas', []), 'revisoes': rev,
                         'criterio': d.get('criterio', 'Pelo menos 70% de acerto nas questões dos assuntos do dia.')})
        plans.append({'id': p['id'], 'titulo': p['titulo'], 'descricao': p['descricao'], 'dias': days})

# ---------------------------------------------------------------- saída
def dump(name, obj):
    with open(os.path.join(OUT, name), 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)

for d in disciplines:
    d['total_questoes'] = len(by_disc.get(d['id'], []))
    for a in d['assuntos']: a['total_questoes'] = len(by_ass.get(a['id'], []))
GROUPS = [('Meteorologia aeronáutica', 150), ('Regulamentos, regras do ar, ATS e AIP', 100),
          ('Performance, peso e balanceamento', 100), ('Aerodinâmica, teoria de voo, alta velocidade e estabilidade', 60),
          ('Navegação IFR e interpretação de cartas', 50), ('Sistemas, RBAC 121, CRM e inglês técnico', 40)]
subjects = {'atualizado_em': TODAY, 'disciplinas': disciplines,
            'grupos': [{'nome': g, 'alvo': n, 'total': sum(d['total_questoes'] for d in disciplines if d['grupo'] == g)}
                       for g, n in GROUPS],
            'frequencia_relatos': [
                {'nome': 'Meteorologia aeronáutica', 'itens': 9, 'pct': 34.6},
                {'nome': 'Regulamentos, ATS e operações aeroportuárias', 'itens': 6, 'pct': 23.1},
                {'nome': 'Performance', 'itens': 5, 'pct': 19.2},
                {'nome': 'Alta velocidade e estabilidade dinâmica', 'itens': 3, 'pct': 11.5},
                {'nome': 'Teoria de voo básica', 'itens': 2, 'pct': 7.7},
                {'nome': 'Peso e balanceamento', 'itens': 1, 'pct': 3.8}]}

for gid in GAB: errors.append(f'registro de gabarito sem questão correspondente: {gid}')

# ---------------------------------------------------------------- resumo da checagem do gabarito
GDESC = {
    'fonte': 'O fato que decide a resposta foi lido em norma ou publicação oficial em vigor, aberta na data da checagem: AIP Brasil, RBAC 121 e 154, MCA 100-16, 14 CFR Part 25, Anexo 2 da ICAO, manual de códigos da OMM, glossário do INMET e páginas da NASA e do serviço meteorológico dos Estados Unidos.',
    'manual': 'O fato foi lido em manual de referência aberto na data da checagem: manuais da FAA, da Airbus, da ICAO e de outras autoridades, e a SKYbrary. É referência técnica, não norma brasileira.',
    'anterior': 'Só abriu uma edição anterior da norma. A nota da questão diz qual edição foi lida e o que ficou sem conferir.',
    'calculo': 'As contas foram refeitas, inclusive as das alternativas erradas, e uma expressão de verificação roda a cada geração dos dados.',
    'tecnica': 'Nenhuma fonte aberta confirmou o ponto central. A questão fica no banco por coerência técnica, e a nota explica o que falta.',
}
GORDER = ['fonte', 'manual', 'anterior', 'calculo', 'tecnica']
GLAB = {v[0]: v[1] for v in GMET.values()}
_qd = {q['id']: q for q in questions}
def _cnt(qs):
    c = {k: 0 for k in GORDER}
    for q in qs:
        v = q.get('verificacao')
        if v: c[v['metodo']] += 1
    return c
checagem = {
    'data': TODAY, 'total': len(questions),
    'com_registro': sum(1 for q in questions if q.get('verificacao')),
    'metodos': [{'id': k, 'rotulo': GLAB[k], 'descricao': GDESC[k], 'total': _cnt(questions)[k]} for k in GORDER],
    'por_disciplina': [{'id': d['id'], 'nome': d['nome'], 'total': len(by_disc.get(d['id'], [])), **_cnt([_qd[i] for i in by_disc.get(d['id'], [])])} for d in disciplines],
    'corrigidas': [q['id'] for q in questions if q.get('verificacao', {}).get('alteracao')],
    'reescritas': [q['id'] for q in questions if (q.get('verificacao', {}).get('alteracao') or '').startswith('Questão reescrita')],
    'gabarito_alterado': [q['id'] for q in questions if 'alternativa correta' in (q.get('verificacao', {}).get('alteracao') or '').lower()],
    'pendentes': [{'id': q['id'], 'nota': (q.get('verificacao') or {}).get('nota')} for q in pending],
    'limites': [l for l in lines('checagem.txt')],
}
if '--exigir-registro' in sys.argv and sem_registro:
    errors.append(f'{len(sem_registro)} questões sem registro de checagem do gabarito: ' + ', '.join(sem_registro[:12]))
if errors:
    print('ERROS:'); [print(' -', e) for e in errors]
    sys.exit(1)
dump('subjects.json', subjects); dump('questions.json', questions); dump('materials.json', materials)
dump('study-modules.json', modules); dump('flashcards.json', flash); dump('glossary.json', gloss)
dump('formulas.json', forms); dump('candidate-reports.json', reports); dump('regulatory-updates.json', updates)
dump('pending-validation.json', pending); dump('simulations.json', simulations); dump('study-plans.json', plans)
dump('checagem.json', checagem)
print('questões:', len(questions), '| pendentes:', len(pending), '| gabarito:', pos_count)
print('por disciplina:', {d['id']: d['total_questoes'] for d in disciplines})
st = {}
for q in questions: st[q['status_validacao']] = st.get(q['status_validacao'], 0) + 1
print('status:', st, '| origem:', {o: sum(1 for q in questions if q['origem'] == o) for o in ORIG.values()})
print('materiais:', len(materials), '| módulos:', len(modules), '| flashcards:', len(flash), '| glossário:', len(gloss),
      '| fórmulas:', len(forms), '| relatos:', len(reports), '| atualizações:', len(updates), '| planos:', len(plans))
if '-v' in sys.argv:
    for d in disciplines:
        for a in d['assuntos']: print(f"  {a['id']:12s} {a['total_questoes']:3d}/{a['alvo']}")
print('checagem do gabarito: com registro', len(questions) - len(sem_registro), '| sem registro', len(sem_registro))
for w in warns: print('aviso:', w)
