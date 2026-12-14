#!/usr/bin/env python3
"""Imprime as questões de um assunto (ou de um arquivo) no formato de autoria, com o ID final.

Ferramenta de revisão: mostra tudo o que o estudante verá (enunciado, alternativas, explicações,
referência) e a situação do registro de verificação do gabarito.
Uso:  python3 tools/autoria/revisar.py met-atm            # um assunto
      python3 tools/autoria/revisar.py met-atm -s         # só o que ainda não tem registro
      python3 tools/autoria/revisar.py --ids MET-0001 REG-0010
"""
import json, os, re, sys, glob

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(BASE, '..', '..'))
SRC = os.path.join(BASE, 'src')


def blocks(text):
    out, cur = [], None
    for line in text.split('\n'):
        if line.startswith('#Q '):
            cur = {'_h': line[3:].strip(), '_lines': []}; out.append(cur); continue
        if cur is None or not line.strip():
            continue
        m = re.match(r'^([A-Z]):\s?(.*)$', line)
        if m:
            cur[m.group(1)] = m.group(2); cur['_lines'].append(m.group(1))
    return out


def norm(s):
    return re.sub(r'\W+', '', s.lower())


ids = {}
for name in ('questions.json', 'pending-validation.json'):
    for q in json.load(open(os.path.join(ROOT, 'data', name), encoding='utf-8')):
        tb = q.get('texto_base', {}).get('conteudo', '') if q.get('texto_base') else ''
        ids[norm(q['enunciado'])  + '|' + norm(tb.replace('\n', '\\n'))] = (q['id'], q.get('verificacao'))

args = [a for a in sys.argv[1:] if not a.startswith('-')]
only_missing = '-s' in sys.argv
want_ids = set(args) if '--ids' in sys.argv else None
n = 0
for path in sorted(glob.glob(os.path.join(SRC, 'questions', '*.txt'))):
    for b in blocks(open(path, encoding='utf-8').read()):
        aid = b['_h'].split()[0]
        tb = b.get('T', '').split('|', 2)[2].strip() if b.get('T') and b['T'].count('|') >= 2 else ''
        qid, ver = ids.get(norm(b.get('E', '')) + '|' + norm(tb), ('??', None))
        if want_ids is not None:
            if qid not in want_ids: continue
        elif args and aid not in args and os.path.basename(path)[:-4] not in args:
            continue
        if only_missing and ver: continue
        n += 1
        print(f"=== {qid}  [{os.path.basename(path)}]  {b['_h']}" + (f"  <ver:{ver['metodo']}>" if ver else ''))
        for k in ('T', 'E', 'A', 'B', 'C', 'D', 'X', 'K', 'P', 'S', 'V', 'R', 'M', 'G'):
            if b.get(k): print(f'{k}: {b[k]}')
print(f'--- {n} questões')
