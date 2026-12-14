#!/usr/bin/env python3
"""Gera docs/sources.md e docs/validation-report.md a partir dos JSON de data/.

Ferramenta opcional de autoria: os números do relatório saem dos dados, e os trechos
descritivos (o que foi conferido, limitações, itens não testados) ficam neste arquivo.
Uso:  python3 tools/autoria/gerar_docs.py
"""
import json, os, collections

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(BASE, '..', '..'))
D = lambda n: json.load(open(os.path.join(ROOT, 'data', n), encoding='utf-8'))

q, pend, mats = D('questions.json'), D('pending-validation.json'), D('materials.json')
mods, fc, gl, fm = D('study-modules.json'), D('flashcards.json'), D('glossary.json'), D('formulas.json')
rel, upd, sim, plans, subj = D('candidate-reports.json'), D('regulatory-updates.json'), D('simulations.json'), D('study-plans.json'), D('subjects.json')
chk = D('checagem.json')
_rp = os.path.join(ROOT, 'tools', 'testes', 'resultado.json')
TEST = json.load(open(_rp, encoding='utf-8')) if os.path.exists(_rp) else None
C = collections.Counter
DATA = '13/12/2026'


def table(head, rows):
    out = ['| ' + ' | '.join(head) + ' |', '|' + '|'.join('---' for _ in head) + '|']
    out += ['| ' + ' | '.join(str(c) for c in r) + ' |' for r in rows]
    return '\n'.join(out)


# ------------------------------------------------------------------ sources.md
CL_ORDER = ['oficial', 'manual', 'academico', 'complementar', 'relato', 'historico']
cl_name = {m['classe']: m['classe_rotulo'] for m in mats}
s = ['# Fontes e referências', '',
     f'Lista gerada a partir de `data/materials.json` em {DATA}. São {len(mats)} materiais: '
     f"{sum(1 for m in mats if m['tipo'] == 'video')} vídeos e {sum(1 for m in mats if m['tipo'] != 'video')} documentos.", '',
     'O portal apenas aponta para o endereço original de cada material. Nenhum arquivo de terceiros é redistribuído.', '',
     '## Código de verificação', '',
     table(['Código', 'Significado', 'Materiais'], [[k, {m['verificacao']: m['verificacao_rotulo'] for m in mats}[k], v] for k, v in sorted(C(m['verificacao'] for m in mats).items())]), '']
for cl in CL_ORDER:
    grp = [m for m in mats if m['classe'] == cl]
    if not grp:
        continue
    s += [f'## {cl_name[cl]} ({len(grp)})', '']
    for m in sorted(grp, key=lambda m: (m['tipo'], m['titulo'])):
        s.append(f"- **{m['titulo']}** — {m['autor']}. {m['tipo_rotulo']}, {m['idioma'].lower()}. Versão ou consulta: {m['versao']}. Verificação: {m['verificacao']}. <{m['url']}>")
    s.append('')
open(os.path.join(ROOT, 'docs', 'sources.md'), 'w', encoding='utf-8').write('\n'.join(s))

# ------------------------------------------------------- validation-report.md
org = C(x['origem'] for x in q)
niv = C(x['nivel'] for x in q)
gab = C(x['correta'] for x in q)
tb = C(x['texto_base']['tipo'] for x in q if x.get('texto_base'))
disc_name = {d['id']: d['nome'] for d in subj['disciplinas']}
ass_rows = [[disc_name[d['id']], a['nome'], a['alvo'], a['total_questoes']] for d in subj['disciplinas'] for a in d['assuntos']]
rs = C(x['status_rotulo'] for x in rel)
us = C(x['situacao'] for x in upd)
MET = {m['id']: m for m in chk['metodos']}
mat_name = {m['id']: m['titulo'] for m in mats}
src = C(x['verificacao']['material'] for x in q if x['verificacao'].get('material'))
src_rows = [[mat_name[k].replace('|', '/'), v] for k, v in src.most_common()]
fix_rows = [[x['id'], x['verificacao']['rotulo'], x['verificacao']['alteracao'].replace('|', '/')] for x in sorted(q, key=lambda x: x['id']) if x['verificacao'].get('alteracao')]
weak_rows = [[x['id'], x['verificacao']['rotulo'], x['verificacao']['nota'].replace('|', '/')] for x in sorted(q, key=lambda x: x['id']) if x['verificacao']['metodo'] in ('anterior', 'tecnica')]
if TEST:
    TEST_LINE = f"O teste funcional automatizado passou em {TEST['passaram']} de {TEST['total']} verificações, em Chromium, " + ('sem erros de console, de página ou de rede.' if not TEST['erros_console_rede'] else f"com {TEST['erros_console_rede']} erro(s) de console ou de rede.")
    TEST_RES = f"**{TEST['passaram']} de {TEST['total']} verificações**" + (', sem erros de console, de página ou de rede' if not TEST['erros_console_rede'] else '')
else:
    TEST_LINE = 'O teste funcional automatizado não foi executado nesta geração do relatório.'
    TEST_RES = '**não executado**'
ORG = {'inedita': 'Inédita (elaborada por IA)', 'relatada': 'Relatada por candidato', 'reconstruida': 'Reconstruída a partir de relato', 'adaptada': 'Adaptada de fonte pública'}
NIV = {1: 'Básica', 2: 'Intermediária', 3: 'Avançada'}

r = f'''# Relatório de validação e controle de qualidade

Versão do conteúdo: {DATA}. Os números deste relatório são gerados a partir dos arquivos de `data/` por `tools/autoria/gerar_docs.py`.

## 1. Resumo

- O banco tem **{len(q)} questões**, além de **{len(pend)} em validação pendente**, que ficam fora de sessões, simulados e estatísticas. A meta de 500 questões do pedido foi atingida em todos os grupos.
- Em {DATA}, **todas as {chk['com_registro']} questões** tiveram o gabarito conferido uma a uma: **{MET['fonte']['total']}** em fonte oficial em vigor, **{MET['manual']['total']}** em manual de referência, **{MET['anterior']['total']}** em edição anterior da norma, **{MET['calculo']['total']}** por cálculo refeito e **{MET['tecnica']['total']}** sem fonte aberta que confirmasse o ponto central. O registro de cada uma aparece no portal, em **Explicação do gabarito**.
- A checagem corrigiu **{len(chk['corrigidas'])} questões**. Dessas, **{len(chk['reescritas'])}** foram reescritas e **{len(chk['gabarito_alterado'])}** tiveram o texto da alternativa correta ajustado. A lista completa está na seção 3.3.
- A conferência foi feita por IA, com ferramenta de consulta à web. Nenhum instrutor ou examinador revisou o banco. Os limites estão na seção 3.5.
- O validador de dados termina sem erros.
- {TEST_LINE}
- O portal foi publicado pelo usuário no GitHub Pages. Esta versão **não foi conferida no ar** depois da atualização e **não foi testada** em Firefox nem em Safari. A lista completa do que ficou sem teste está na seção 6.

## 2. Números da versão

### 2.1 Questões por grupo do pedido

{table(['Grupo', 'Meta', 'Entregue'], [[g['nome'], g['alvo'], g['total']] for g in subj['grupos']] + [['**Total**', sum(g['alvo'] for g in subj['grupos']), len(q)]])}

### 2.2 Questões por disciplina

{table(['Disciplina', 'Questões'], [[d['nome'], d['total_questoes']] for d in subj['disciplinas']])}

### 2.3 Questões por assunto

{table(['Disciplina', 'Assunto', 'Meta', 'Entregue'], ass_rows)}

### 2.4 Checagem do gabarito, origem, nível e gabarito

{table(['Como o gabarito foi conferido', 'Questões'], [[m['rotulo'], m['total']] for m in chk['metodos']] + [['Validação pendente (fora do banco)', len(pend)]])}

{table(['Origem', 'Questões'], [[ORG[k], org.get(k, 0)] for k in ['inedita', 'relatada', 'reconstruida', 'adaptada']])}

{table(['Nível', 'Questões'], [[NIV[k], niv[k]] for k in [1, 2, 3]])}

{table(['Alternativa correta', 'Questões'], [[k, gab[k]] for k in 'ABCD'])}

### 2.5 Exercícios com mensagem meteorológica

São {sum(tb.values())} questões com mensagem no enunciado, todas sintéticas e identificadas como tal. Há ainda questões sobre simbologia de cartas SIGWX, sem mensagem de texto.

{table(['Tipo de mensagem', 'Questões'], [[k, v] for k, v in tb.most_common()])}

### 2.6 Biblioteca de materiais

Total: {len(mats)} materiais, sendo {sum(1 for m in mats if m['tipo'] == 'video')} vídeos e {sum(1 for m in mats if m['tipo'] != 'video')} documentos. Todos são de acesso gratuito.

{table(['Tipo', 'Materiais'], [[{m['tipo']: m['tipo_rotulo'] for m in mats}[k], v] for k, v in C(m['tipo'] for m in mats).most_common()])}

{table(['Classe de confiabilidade', 'Materiais'], [[cl_name[k], v] for k, v in C(m['classe'] for m in mats).most_common()])}

{table(['Verificação', 'Materiais'], [[{m['verificacao']: m['verificacao_rotulo'] for m in mats}[k], v] for k, v in sorted(C(m['verificacao'] for m in mats).items())])}

Os campos de duração, número de páginas e minuto relevante estão vazios em todos os materiais: esses dados não foram efetivamente identificados e não foram estimados.

### 2.7 Demais conteúdos

{table(['Conteúdo', 'Quantidade'], [
    ['Módulos de teoria, com 15 seções cada', len(mods)],
    ['Diagramas em SVG, um deles interativo', 16],
    ['Flashcards', len(fc)],
    ['Termos no glossário', len(gl)],
    ['Fórmulas e relações', len(fm)],
    ['Relatos de candidatos', len(rel)],
    ['Notas de atualização normativa', len(upd)],
    ['Simulados predefinidos no formato estimado', len(sim['predefinidos'])],
    ['Planos de estudo', len(plans)],
])}

{table(['Status dos relatos', 'Relatos'], [[k, v] for k, v in rs.most_common()])}

{table(['Situação das notas normativas', 'Notas'], [[k, v] for k, v in us.most_common()])}

## 3. Checagem do gabarito, questão por questão

### 3.1 Como foi feita

Em {DATA}, cada questão do banco foi relida em busca de gabarito errado, de mais de uma alternativa defensável, de enunciado ambíguo, de conta que não fecha e de explicação que não corresponde à resposta. Depois, o fato que decide a resposta foi procurado em uma fonte aberta naquele momento. A consulta usou perguntas fechadas, uma por afirmação, com pedido de confirmação, contradição ou ausência no trecho lido, e do número do item ou da seção. As contas foram refeitas, inclusive as das alternativas erradas.

Cada questão recebeu um registro com o método, o documento, o local, o que foi conferido e o que foi corrigido. O registro aparece no portal, na aba **Explicação do gabarito** da questão respondida e na página de mesmo nome do menu. Os registros ficam em `tools/autoria/src/gabarito/*.txt`.

{table(['Selo', 'Critério', 'Questões'], [[m['rotulo'], m['descricao'], m['total']] for m in chk['metodos']])}

{table(['Disciplina'] + [m['rotulo'] for m in chk['metodos']] + ['Total'], [[d['nome']] + [d[m['id']] for m in chk['metodos']] + [d['total']] for d in chk['por_disciplina']])}

### 3.2 Documentos em que os gabaritos foram conferidos

{table(['Documento', 'Questões conferidas nele'], src_rows)}

As {MET['calculo']['total']} questões de cálculo também citam o documento de onde saiu a fórmula ou o valor de partida. {sum(1 for x in q if not x['verificacao'].get('material'))} questão(ões) não cita(m) documento.

### 3.3 O que foi corrigido

Foram {len(chk['corrigidas'])} questões. Reescritas: {', '.join(chk['reescritas'])}. Texto da alternativa correta ajustado: {', '.join(chk['gabarito_alterado'])}. Nas demais, mudou o enunciado, a explicação, a explicação de uma alternativa errada, a referência ou o texto-base.

As letras do gabarito das questões já publicadas foram mantidas (`tools/autoria/src/posicoes.json`), para que o histórico salvo no navegador continue coerente. Nas 4 questões reescritas, tentativas antigas referem-se à versão anterior; o caderno de erros sinaliza esses casos.

Uma correção anterior a esta checagem motivou o pedido: a questão sobre o limite de rota de bimotores sem ETOPS trazia 60 minutos, e o RBAC 121, seção 121.161, fixa 75.

{table(['Questão', 'Selo', 'O que foi corrigido'], fix_rows)}

Correções em outros conteúdos, para manter a coerência com as questões: sigla ENRC da carta de rotas e início do primeiro segmento de decolagem, nos módulos de teoria; relação entre arrasto induzido e parasita, na lista de fórmulas do módulo de arrasto; rótulo do primeiro segmento no diagrama de decolagem; frase sobre chuva congelante no módulo de gelo; referência dos cartões de SIGMET e redação do cartão de vento, nos flashcards.

### 3.4 Questões com selo de edição anterior ou sem fonte aberta

{table(['Questão', 'Selo', 'O que foi e o que não foi conferido'], weak_rows)}

### 3.5 Limites da checagem

{chr(10).join('- ' + l for l in chk['limites'])}

## 4. Validação automática dos dados

`node scripts/validate-data.js` terminou com "Validação concluída sem erros". O script confere leitura dos JSON, identificadores duplicados, campos obrigatórios, quatro alternativas por questão, explicação de cada alternativa errada, referências a materiais, módulos e questões, separação das pendentes, enunciados repetidos e equilíbrio do gabarito. Desde esta versão, exige também o registro de checagem em toda questão: método válido, nota do que foi conferido, data, documento existente quando o método é de fonte, resolução passo a passo quando o método é de cálculo, e que a referência exibida seja o documento em que o gabarito foi conferido. Confere ainda os totais de `data/checagem.json` contra o banco.

## 5. Testes funcionais realizados

Ambiente: Chromium em modo headless, controlado por Playwright, com o portal servido por HTTP em um subdiretório, como no GitHub Pages. Telas de 1280 px, 820 px e 390 px.

Resultado: {TEST_RES}. O roteiro está em `tools/testes/e2e.mjs` e cobre:

- carga em subdiretório, com dados lidos por caminho relativo;
- estado inicial do dashboard sem números fictícios;
- 38 rotas, incluindo rota inexistente, e os 23 itens do menu;
- as 15 seções em cada um dos 47 módulos e o recálculo do diagrama interativo de pista;
- banco de questões: filtro com contagem, gabarito oculto antes da confirmação, botão de confirmar desabilitado sem seleção, resultado, explicação, análise das alternativas, materiais e resumo da sessão;
- aba **Explicação do gabarito** na questão respondida: três abas, a primeira selecionada, com explicação técnica, análise das alternativas, selo do método, documento e data; troca de aba por clique e por teclado;
- página **Explicação do gabarito**: resumo, respostas fechadas até abrir, legenda dos selos com os limites, filtros por disciplina, por método e por questões corrigidas, busca, estado vazio, paginação, página própria de uma questão, questão pendente e questão inexistente;
- geração da explicação do gabarito para todas as questões do banco e para as pendentes, sem campo vazio;
- persistência após recarregar a página: caderno de erros com data sugerida de revisão e questão favorita;
- indicadores do dashboard calculados das respostas reais, gráficos e alternância para tabela;
- correção de questão avulsa e sinalização de questão pendente;
- 26 relatos e filtro por status;
- simulado: cronômetro, marcação para revisão, troca de resposta, ausência de gabarito durante a prova, retomada após recarregar, resultado com nota, tempo e disciplinas, correção comentada e histórico; simulado no formato estimado com 40 questões e 60 minutos;
- flashcards: virar, avaliar, avançar e contagem;
- plano de estudos com atividade marcada, histórico e página Continuar estudando;
- busca na biblioteca e no glossário;
- exportação, redefinição e importação do progresso; recusa de arquivo de backup inválido, sem alterar o progresso;
- encerramento automático do simulado quando o tempo se esgota, com registro do resultado;
- abertura do portal com o armazenamento local bloqueado, com aviso de que o progresso não será salvo;
- tema escuro e sua persistência;
- celular: menu recolhido, abertura e fechamento, ausência de rolagem horizontal, inclusive nas abas da correção e na página Explicação do gabarito; tablet: carga.

Verificações adicionais feitas à parte na primeira versão: abertura individual, em navegador, das páginas de todas as questões do banco e de todos os materiais; varredura de 25 rotas em busca de ícones fora de tamanho; dicas dos gráficos. Nesta versão, as telas da questão respondida com a nova aba e da página Explicação do gabarito foram inspecionadas visualmente em 1280 px e em 390 px. Uma comparação automática com a versão publicada confirmou que os 507 identificadores e as letras do gabarito não mudaram.

## 6. O que não foi testado

- A versão publicada no GitHub Pages depois desta atualização. O teste usou servidor local em subdiretório.
- Firefox, Safari e Edge, e aparelhos reais. Só houve emulação de tela em Chromium.
- Leitores de tela e navegação completa por teclado. Há marcação semântica, rótulos e foco visível, mas não foi feita auditoria de acessibilidade.
- Passagem real do tempo nas revisões de 1, 3, 7 e 14 dias. A lógica foi lida e a data sugerida aparece no caderno, mas nenhum teste avançou o relógio.
- Navegador com o armazenamento local cheio.
- Impressão das páginas.
- Conteúdo dos vídeos. Só título e canal foram conferidos; por isso não há minutagem.

## 7. Fontes que não puderam ser acessadas

- Texto integral das publicações do DECEA em vigor: ICA 100-12 (edição 2024), ICA 100-37, ICA 100-11 (2026) e ICA 105-16 (edição 2025). Nenhuma questão cita número de artigo dessas edições.
- Anexo 3 da ICAO, 21ª edição; Anexo 11; edição vigente do PANS-OPS (Doc 8168).
- Instrument Flying Handbook e capítulos 14, 16 e 17 do PHAK, da FAA, por causa do tamanho dos arquivos.
- Procedimentos locais de baixa visibilidade de Guarulhos (AIP AD 2 SBGR).
- Conteúdo, formato e gabarito oficiais da avaliação técnica da Azul, que a empresa não publica.
- Alguns artigos da SKYbrary cujos endereços retornaram erro; eles ficaram fora da biblioteca.
- O PDF mencionado no pedido não foi anexado; usou-se o texto do relatório desta conversa.
- Os itens 10 a 28 e o item 31 dos relatos nunca foram recebidos.

## 8. Pendências de validação

Questões fora do banco, em `data/pending-validation.json`:

{table(['ID', 'Assunto', 'Enunciado (início)'], [[x['id'], x['assunto'], x['enunciado'][:110].replace('|', '/') + '…'] for x in pend])}

Outros pontos em aberto:

- Prazos vigentes das mensagens CNL, CHG e DLA na ICA 100-11 de 2026. A AIP ENR 1.10 lida ainda traz o texto anterior.
- Ação do piloto no Dutch roll: depende do manual de cada aeronave.
- Procedimentos locais de Guarulhos com RVR baixo.
- O arquivo do RBAC 121 traz Emenda nº 25 na capa e menciona a Emenda nº 24 na linha de vigência. Vale conferir a versão em vigor na página da ANAC.
- Relatos com status "Informação insuficiente", "Dependente do contexto" ou "Validação pendente" permanecem assim até que surja o enunciado completo.

## 9. Diferenças em relação ao pedido

- Nenhuma questão tem origem "adaptada de fonte pública": não foram reproduzidas questões de bancos de terceiros.
- {MET['tecnica']['total']} questões ficaram sem fonte aberta que confirmasse o ponto central, e {MET['anterior']['total']} foram conferidas só em edição anterior da norma. Estão listadas na seção 3.4.
- Os campos de duração, páginas, capítulo e minutagem dos materiais só seriam preenchidos se identificados; nesta versão estão vazios.
- Os identificadores das questões são numerados pelo gerador na ordem dos arquivos de autoria. Para não alterar identificadores já usados no progresso salvo, acrescente questões novas no fim de um arquivo ou em um arquivo novo, como `met5.txt`.
'''
open(os.path.join(ROOT, 'docs', 'validation-report.md'), 'w', encoding='utf-8').write(r)
print('docs/sources.md e docs/validation-report.md gerados')
