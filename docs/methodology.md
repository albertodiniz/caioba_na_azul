# Metodologia

Este documento explica como o conteúdo foi produzido e validado, como os dados estão organizados e quais regras o portal aplica. Data de referência do conteúdo: 13/12/2026.

## 1. Origem do conteúdo

O portal partiu de três insumos:

1. **Relatório de pesquisa** produzido nesta mesma conversa sobre a avaliação técnica da seleção de pilotos da Azul. O PDF citado no pedido não foi anexado; usou-se o texto do relatório, por isso não há referência a páginas dele.
2. **Relatos de candidatos**: 26 itens recebidos (blocos A, B e C). Os itens 10 a 28 e o item 31 da lista original nunca foram recebidos.
3. **Fontes públicas** abertas durante a pesquisa: AIP Brasil, publicações do DECEA, regulamentos da ANAC, 14 CFR Part 25, manuais da FAA, artigos da SKYbrary e materiais didáticos.

A Azul não publica o conteúdo, o formato nem o gabarito da prova. Por isso:

- nenhuma questão é apresentada como oficial;
- o formato de 40 questões em 60 minutos aparece sempre como **estimado**, com a origem informal indicada;
- o peso de cada disciplina nos simulados é uma hipótese construída a partir dos relatos.

## 2. Tratamento dos relatos

Cada relato tem o texto **original**, exatamente como foi recebido, separado da versão **reconstruída**. Enunciados truncados não foram completados em silêncio: o que falta está descrito no campo de validação.

A resposta do candidato nunca vira gabarito sem conferência. Cada relato recebe um destes status:

| Status | Significado |
|---|---|
| Resposta validada | A resposta relatada confere com a fonte indicada |
| Resposta incorreta | A fonte contradiz a resposta relatada |
| Resposta parcialmente correta | Confere em parte, ou usa redação antiga |
| Dependente do contexto | A resposta muda conforme o enunciado exato ou as alternativas |
| Informação insuficiente | O relato não permite reconstruir a pergunta |
| Validação pendente | A fonte primária não pôde ser lida |

## 3. Questões

### Campos (`data/questions.json`)

| Campo | Conteúdo |
|---|---|
| `id` | Identificador único, no formato `DISCIPLINA-NNNN` |
| `disciplina`, `assunto`, `subassunto` | Classificação em três níveis |
| `nivel` | 1 básica, 2 intermediária, 3 avançada |
| `origem` | `relatada`, `reconstruida`, `adaptada` ou `inedita` |
| `texto_base` | Opcional: tipo, origem e conteúdo de uma mensagem ou tabela |
| `enunciado`, `alternativas`, `correta` | Quatro alternativas, de A a D, e uma correta |
| `explicacao` | Explicação técnica |
| `explicacao_alternativas` | Por que cada alternativa errada está errada |
| `conceito`, `pegadinha` | Conceito fundamental e armadilha mais comum |
| `resolucao` | Passo a passo, nas questões de cálculo |
| `referencia` | Material principal: `material`, `documento` e `secao` |
| `materiais` | Materiais de apoio da biblioteca |
| `modulo` | Módulo de teoria correspondente |
| `relacionadas` | Outras questões do mesmo assunto |
| `data_validacao`, `status_validacao` | Data e status da validação |
| `chave` | Opcional: liga a questão a um relato |

### Origem

- **Relatada**: tema e resposta vieram de um relato e foram conferidos. O enunciado é redação própria, não a da prova.
- **Reconstruída**: o relato estava incompleto e a questão foi montada a partir do tema.
- **Inédita**: elaborada com apoio de IA a partir das fontes.
- **Adaptada de fonte pública**: a categoria existe, mas nenhuma questão desta versão a usa, porque não se reproduziram questões de bancos de terceiros.

### Status de validação

| Status | Critério |
|---|---|
| `fonte` | O ponto central da resposta foi lido na fonte primária durante a pesquisa, e a seção citada foi conferida |
| `calculo` | O resultado numérico é recalculado pelo gerador a cada execução (campo `V:` da fonte de autoria) |
| `tecnica` | Revisão técnica com base em material de referência. O campo `secao` indica o tópico do documento em que o assunto é tratado; página e numeração não foram conferidas |
| `pendente` | A fonte vigente não pôde ser lida ou há divergência não resolvida |

As questões `pendente` ficam em `data/pending-validation.json`. Elas aparecem só na área de validação pendente, não entram em sessões, simulados nem estatísticas, e a resposta não é registrada.

### Regras de elaboração

- Uma única alternativa correta; distratores baseados em erros reais de estudo.
- Gabarito distribuído de forma equilibrada entre A, B, C e D. A posição da alternativa correta é definida pelo gerador, de forma determinística.
- Mensagens meteorológicas sintéticas trazem o rótulo "Mensagem sintética, elaborada para estudo". Nos TAF sintéticos, os grupos de temperatura seguem a ordem TX e depois TN.
- Sem duplicatas: o validador acusa enunciados repetidos.
- Questões de teoria geral não devem ser lidas como procedimento de um tipo específico de aeronave. Onde o procedimento depende do manual do avião, a explicação diz isso.

## 4. Biblioteca de materiais

Cada material tem identificador, título, autor, tipo, classe de confiabilidade, disciplinas, assuntos, idioma, gratuidade, endereço, versão, descrição, data e código de verificação.

**Classe de confiabilidade**: fonte oficial primária, manual técnico, material acadêmico, material educacional complementar, relato informal, histórico ou desatualizado.

**Código de verificação**

| Código | Significado |
|---|---|
| A | Aberto e conferido em 13/12/2026 |
| B | Conferido na pesquisa anterior desta conversa, em dezembro de 2026 |
| C | Localizado por busca em 13/12/2026; só o título e o canal foram conferidos (caso dos vídeos) |
| D | Consta de índice oficial conferido; o arquivo não foi aberto individualmente |

Os campos de duração, páginas e minuto relevante ficam vazios quando o dado não foi efetivamente identificado. Nenhuma minutagem foi estimada. O portal só aponta para o endereço original; nenhum arquivo de terceiros é redistribuído.

## 5. Módulos de teoria

Há um módulo por assunto, com 15 seções: introdução, definições, explicação, conceitos relacionados, fórmulas, exemplos, diagramas, aplicações, erros frequentes, pegadinhas, resumo, videoaulas, documentos, referências e questões. As seções de vídeos, documentos e questões são montadas na hora, a partir da biblioteca e do banco.

Os diagramas são SVG gerados em `js/diagrams.js`. São esquemas didáticos, fora de escala. O diagrama de distâncias declaradas é interativo.

## 6. Simulados

- **Formato estimado**: 40 questões em 60 minutos, com 12 de meteorologia, 8 de regulamentos, 6 de performance, 2 de peso e balanceamento, 5 de aerodinâmica, 4 de navegação e 3 de sistemas. Há quatro provas predefinidas e geração aleatória com a mesma composição.
- Tamanhos rápidos de 10, 20, 30, 40, 50 e 100 questões e simulado personalizado por disciplina, dificuldade e origem.
- Durante a prova: cronômetro, navegação livre, marcação para revisão, troca de resposta e encerramento antecipado. O gabarito só aparece no fim.
- Resultado: nota, percentual, tempo, desempenho por disciplina, erros, materiais recomendados e correção comentada.

## 7. Regras de revisão e aprendizagem adaptativa

Tudo é calculado em JavaScript, no navegador, a partir do histórico salvo no `localStorage`. Não há chamada a serviço externo.

| Regra | Como funciona |
|---|---|
| Caderno de erros | Toda questão errada entra no caderno. A revisão é sugerida 1, 3, 7 e 14 dias depois, conforme o número de acertos seguidos desde o último erro. Com quatro acertos seguidos, a questão sai do caderno |
| Assuntos fracos | Assunto com pelo menos 5 tentativas e menos de 70% de acerto recebe indicação de reforço |
| Nível adaptativo | Em cada assunto, três acertos seguidos elevam o nível das próximas questões; dois erros seguidos reduzem |
| Escolha das questões | A sessão adaptativa prioriza revisões vencidas, assuntos fracos e questões ainda não vistas |
| Flashcards | "Não sei" volta em 10 minutos; "Difícil", em 1 dia; "Razoável", em 3 dias; "Dominado", em 7 dias, e em 14 dias se repetido |
| Ligação com os erros | Errar uma questão marca para revisão os flashcards do mesmo assunto |

Os indicadores do dashboard são calculados só com dados reais. Sem respostas, o portal mostra o estado inicial, sem números fictícios.

## 8. Fontes de autoria e gerador

Os JSON de `data/` são gerados por `tools/autoria/build.py` a partir de arquivos de texto em `tools/autoria/src/`. O arquivo `data/exam-info.json` é escrito à mão.

### Questões (`src/questions/*.txt`)

```
#Q <assunto> <nível 1-3> [o=I|R|C|P] [st=tecnica|fonte|calculo|pendente] [key=chave] sub=Subassunto
T: TIPO | origem | texto-base                (opcional)
E: enunciado
A: alternativa correta                       (sempre escrita em A; o gerador embaralha)
B: alternativa errada :: por que está errada (o mesmo para C e D)
X: explicação
K: conceito
P: pegadinha                                 (opcional)
S: passo 1 || passo 2                        (opcional)
V: expressão que deve ser verdadeira         (obrigatória com st=calculo)
R: id-do-material ; seção
M: ids de materiais extras                   (opcional)
```

Origem: `I` inédita, `R` relatada, `C` reconstruída, `P` adaptada. Sem `st=`, o status é `tecnica`.

### Demais arquivos

| Arquivo | Formato |
|---|---|
| `subjects.txt` | Disciplinas e assuntos, com a meta de questões de cada um |
| `materials.txt` | Uma linha por material, com campos separados por barra vertical |
| `modules/*.txt` | `#M assunto \| Título` e campos `intro`, `def`, `exp`, `rel`, `form`, `ex`, `diag`, `apl`, `err`, `peg`, `res` |
| `flashcards.txt` | `assunto\|categoria\|frente\|verso\|material` |
| `glossary.txt` | Siglas; os termos dos módulos são somados automaticamente |
| `reports.txt` | `#R id \| status \| assunto \| confiabilidade` e campos `O`, `C`, `N`, `V`, `F`, `P`, `R`, `Q` |
| `updates.txt` | `#U id \| título \| assuntos \| situação` e campos `antigo`, `relato`, `pesquisa`, `vigente`, `vigencia`, `amb`, `orient`, `doc`, `rel` |
| `plans.json` | Planos de 7, 15 e 30 dias |

O gerador interrompe a execução e lista os erros quando encontra material inexistente, assunto desconhecido, alternativa faltando, cálculo que não confere ou questão de cálculo sem verificação.

## 9. Validação dos dados

`node scripts/validate-data.js` confere, sem dependências externas:

- leitura de todos os JSON e identificadores duplicados;
- campos obrigatórios, quatro alternativas de A a D e resposta válida;
- explicação para cada alternativa errada, referência principal e ao menos um material de apoio;
- existência de todos os materiais, módulos e questões referenciados;
- separação entre banco e questões pendentes;
- enunciados repetidos e equilíbrio do gabarito;
- consistência de flashcards, glossário, relatos, atualizações, simulados e planos.

O comando termina com código 1 se houver erro.

## 10. Design e acessibilidade

- Identidade própria, em azul-marinho, azul-claro, branco e cinza. O portal não usa marca, logotipo nem tipografia da Azul.
- Temas claro e escuro, com a escolha guardada no navegador.
- Menu lateral fixo em telas largas e recolhível em celulares.
- Gráficos de série única, com rótulos de texto, dica ao passar o mouse e alternância para tabela. As cores de estado vêm sempre acompanhadas de texto.
- HTML semântico, rótulos em controles, foco visível e respeito à preferência de movimento reduzido.
