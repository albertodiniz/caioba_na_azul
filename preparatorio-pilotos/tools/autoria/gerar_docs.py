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
st = C(x['status_validacao'] for x in q)
org = C(x['origem'] for x in q)
niv = C(x['nivel'] for x in q)
gab = C(x['correta'] for x in q)
tb = C(x['texto_base']['tipo'] for x in q if x.get('texto_base'))
disc_name = {d['id']: d['nome'] for d in subj['disciplinas']}
ass_rows = [[disc_name[d['id']], a['nome'], a['alvo'], a['total_questoes']] for d in subj['disciplinas'] for a in d['assuntos']]
rs = C(x['status_rotulo'] for x in rel)
us = C(x['situacao'] for x in upd)
ST = {'fonte': 'Conferida em fonte primária nesta pesquisa', 'calculo': 'Cálculo recalculado pelo gerador', 'tecnica': 'Revisão técnica; conferir na referência indicada'}
ORG = {'inedita': 'Inédita (elaborada por IA)', 'relatada': 'Relatada por candidato', 'reconstruida': 'Reconstruída a partir de relato', 'adaptada': 'Adaptada de fonte pública'}
NIV = {1: 'Básica', 2: 'Intermediária', 3: 'Avançada'}

r = f'''# Relatório de validação e controle de qualidade

Versão do conteúdo: {DATA}. Os números deste relatório são gerados a partir dos arquivos de `data/` por `tools/autoria/gerar_docs.py`.

## 1. Resumo

- O banco tem **{len(q)} questões**, além de **{len(pend)} em validação pendente**, que ficam fora de sessões, simulados e estatísticas. A meta de 500 questões do pedido foi atingida em todos os grupos.
- **{st['fonte']}** questões tiveram o ponto central conferido em fonte primária, **{st['calculo']}** têm o cálculo refeito pelo gerador e **{st['tecnica']}** passaram por revisão técnica com base em material de referência, sem leitura da fonte primária nesta pesquisa. Esse último grupo está identificado em cada questão.
- O validador de dados termina sem erros.
- O teste funcional automatizado passou em 87 de 87 verificações, em Chromium, sem erros de console, de página ou de rede.
- O portal **não foi publicado** em uma conta real do GitHub Pages e **não foi testado** em Firefox nem em Safari. A lista completa do que ficou sem teste está na seção 6.

## 2. Números da versão

### 2.1 Questões por grupo do pedido

{table(['Grupo', 'Meta', 'Entregue'], [[g['nome'], g['alvo'], g['total']] for g in subj['grupos']] + [['**Total**', sum(g['alvo'] for g in subj['grupos']), len(q)]])}

### 2.2 Questões por disciplina

{table(['Disciplina', 'Questões'], [[d['nome'], d['total_questoes']] for d in subj['disciplinas']])}

### 2.3 Questões por assunto

{table(['Disciplina', 'Assunto', 'Meta', 'Entregue'], ass_rows)}

### 2.4 Status de validação, origem, nível e gabarito

{table(['Status de validação', 'Questões'], [[ST[k], st[k]] for k in ['fonte', 'calculo', 'tecnica']] + [['Validação pendente (fora do banco)', len(pend)]])}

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

## 3. O que foi conferido em fonte primária

Lido diretamente na fonte em {DATA}:

- **AIP Brasil** (emenda A 18/2026, de 01/10/2026): GEN 3.1, itens 3.3, 3.4, 3.5, 3.7 e 4.2; GEN 3.5, itens 2.1, 2.1.2, 7.1.1 e 7.1.3; ENR 1.1; ENR 1.2; ENR 1.3, itens 1.1 e 1.2; ENR 1.4, classes de espaço aéreo e sua aplicação; ENR 1.5, velocidades e razões em espera e gradiente de SID; ENR 1.6, itens 5.1 a 5.4 e 7.2; ENR 1.7, itens 1.2, 2.1.1, 2.1.2, 2.2.5 e 2.3.1; ENR 1.10, itens 1.1, 1.2.8, 1.3 e 1.5; AD 1.1, itens 4.2.2.2.3 a 4.2.2.2.5.
- **RBAC 121** (PDF da Emenda nº 25): seções 121.161, 121.189, 121.191, 121.195, 121.197, 121.542, 121.617, 121.619, 121.628, 121.645 e 121.648.
- **RBAC 154**: seção 154.211(b), limite da clearway.
- **14 CFR Part 25**: § 25.119 e § 25.121(d), além da relação entre VREF e VSR.
- **ICA 100-12, edição de 2016**, em cópia de terceiros: itens de direito de passagem, regras de voo visual e tabela de níveis de cruzeiro. A edição vigente é a de 2024; a de 2016 foi usada só para localizar os itens, e as referências dessas questões trazem a indicação "na edição 2016".

Duas diferenças em relação a bancos antigos apareceram nessa leitura e estão registradas em **Atualizações normativas**: o limite de rota de bimotores sem aprovação ETOPS é de 75 minutos no RBAC 121, e não de 60; e a regra geral do combustível de contingência é de 10% do combustível da etapa.

## 4. Validação automática dos dados

`node scripts/validate-data.js` terminou com "Validação concluída sem erros". O script confere leitura dos JSON, identificadores duplicados, campos obrigatórios, quatro alternativas por questão, explicação de cada alternativa errada, referências a materiais, módulos e questões, separação das pendentes, enunciados repetidos e equilíbrio do gabarito.

## 5. Testes funcionais realizados

Ambiente: Chromium em modo headless, controlado por Playwright, com o portal servido por HTTP em um subdiretório, como no GitHub Pages. Telas de 1280 px, 820 px e 390 px.

Resultado: **87 de 87 verificações**, sem erros de console, de página ou de rede. O roteiro está em `tools/testes/e2e.mjs` e cobre:

- carga em subdiretório, com dados lidos por caminho relativo;
- estado inicial do dashboard sem números fictícios;
- 33 rotas, incluindo rota inexistente, e os 22 itens do menu;
- as 15 seções em cada um dos 47 módulos e o recálculo do diagrama interativo de pista;
- banco de questões: filtro com contagem, gabarito oculto antes da confirmação, botão de confirmar desabilitado sem seleção, resultado, explicação, análise das alternativas, materiais e resumo da sessão;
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
- celular: menu recolhido, abertura e fechamento, ausência de rolagem horizontal; tablet: carga.

Verificações adicionais feitas à parte: abertura individual, em navegador, das páginas de todas as questões do banco e de todos os materiais, sem falha de renderização; varredura de 25 rotas em busca de ícones fora de tamanho, dicas dos gráficos ao passar o mouse e ausência de rolagem horizontal na página de desempenho em 390 px. As telas de dashboard, questão respondida, desempenho e gráficos em celular foram inspecionadas visualmente.

## 6. O que não foi testado

- Publicação em uma conta real do GitHub Pages. O teste usou servidor local em subdiretório.
- Firefox, Safari e Edge, e aparelhos reais. Só houve emulação de tela em Chromium.
- Leitores de tela e navegação completa por teclado. Há marcação semântica, rótulos e foco visível, mas não foi feita auditoria de acessibilidade.
- Passagem real do tempo nas revisões de 1, 3, 7 e 14 dias. A lógica foi lida e a data sugerida aparece no caderno, mas nenhum teste avançou o relógio.
- Navegador com o armazenamento local cheio.
- Impressão das páginas.
- Conteúdo dos vídeos. Só título e canal foram conferidos; por isso não há minutagem.

## 7. Fontes que não puderam ser acessadas

- Texto integral das publicações do DECEA em vigor: ICA 100-12 (edição 2024), ICA 100-37 (edição 2024), ICA 100-11 (2026) e ICA 105-16 (edição 2025). O portal de publicações só exibiu os metadados e o Art. 1º. Por isso nenhuma questão cita número de artigo dessas edições.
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
- {st['tecnica']} questões têm status de revisão técnica. Nelas, a seção indicada na referência aponta o tópico do documento, sem conferência de página.
- Os campos de duração, páginas, capítulo e minutagem dos materiais só seriam preenchidos se identificados; nesta versão estão vazios.
- Os identificadores das questões são numerados pelo gerador na ordem dos arquivos de autoria. Para não alterar identificadores já usados no progresso salvo, acrescente questões novas no fim de um arquivo ou em um arquivo novo, como `met5.txt`.
'''
open(os.path.join(ROOT, 'docs', 'validation-report.md'), 'w', encoding='utf-8').write(r)
print('docs/sources.md e docs/validation-report.md gerados')
