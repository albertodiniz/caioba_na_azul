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
| `data_validacao`, `status_validacao` | Data da checagem e método pelo qual o gabarito foi conferido |
| `verificacao` | Registro da checagem do gabarito: `metodo`, `rotulo`, `material`, `documento`, `local`, `nota`, `alteracao` e `data` |
| `chave` | Opcional: liga a questão a um relato |

### Origem

- **Relatada**: tema e resposta vieram de um relato e foram conferidos. O enunciado é redação própria, não a da prova.
- **Reconstruída**: o relato estava incompleto e a questão foi montada a partir do tema.
- **Inédita**: elaborada com apoio de IA a partir das fontes.
- **Adaptada de fonte pública**: a categoria existe, mas nenhuma questão desta versão a usa, porque não se reproduziram questões de bancos de terceiros.

### Checagem do gabarito

Em 13/12/2026, todas as questões do banco tiveram o gabarito conferido uma a uma. O processo:

1. Releitura da questão, em busca de gabarito errado, de mais de uma alternativa defensável, de enunciado ambíguo, de conta que não fecha e de explicação que não corresponde à resposta.
2. Localização do fato que decide a resposta em uma fonte aberta naquele momento. A consulta usou perguntas fechadas, uma por afirmação, pedindo confirmação, contradição ou ausência no trecho lido, com o número do item ou da seção.
3. Nas questões numéricas, as contas foram refeitas, inclusive as das alternativas erradas. A expressão do campo `V:` roda a cada geração dos dados.
4. Registro, em cada questão, do método, do documento, do local, do que foi conferido e do que foi corrigido.
5. O que a fonte lida não sustentava foi retirado ou reescrito. O que não pôde ser confirmado ficou marcado como tal.

| Método (`verificacao.metodo`) | Selo no portal | Critério |
|---|---|---|
| `fonte` | Conferida em fonte oficial | Fato lido em norma ou publicação oficial em vigor, aberta na data da checagem |
| `manual` | Conferida em manual de referência | Fato lido em manual de referência aberto na data da checagem. É referência técnica, não norma brasileira |
| `anterior` | Conferida em edição anterior da norma | Só abriu uma edição anterior. A nota diz qual edição foi lida |
| `calculo` | Cálculo refeito | Contas refeitas e expressão de verificação executada pelo gerador |
| `tecnica` | Revisão técnica, sem fonte aberta | Nenhuma fonte aberta confirmou o ponto central. A nota explica o que falta |
| `pendente` (só no status) | Validação pendente | A fonte vigente não pôde ser lida ou há divergência não resolvida |

O campo `status_validacao` repete o método. A referência exibida na questão é o documento em que o gabarito foi conferido; a referência original de estudo continua entre os materiais de apoio.

A conferência foi feita por IA, com ferramenta de consulta à web. Não houve revisão por instrutor ou examinador. Os limites estão em `data/checagem.json` e na seção 3.5 do relatório de validação.

As questões `pendente` ficam em `data/pending-validation.json`. Elas aparecem só na área de validação pendente, não entram em sessões, simulados nem estatísticas, e a resposta não é registrada.

### Regras de elaboração

- Uma única alternativa correta; distratores baseados em erros reais de estudo.
- Gabarito distribuído de forma equilibrada entre A, B, C e D. A posição da alternativa correta é definida pelo gerador, de forma determinística. Para questões já publicadas, o arquivo `src/posicoes.json` fixa a letra do gabarito e a das alternativas que não mudaram de texto, de modo que o histórico salvo no navegador continue coerente depois de uma correção.
- Mensagens meteorológicas sintéticas trazem o rótulo "Mensagem sintética, elaborada para estudo". Nos TAF sintéticos, os grupos TX e TN aparecem na ordem de ocorrência, como na ICA 105-16, edição de 2017, item 3.12.10.3.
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

### Registros da checagem do gabarito (`src/gabarito/*.txt`)

Um arquivo por disciplina, uma linha por questão:

```
ID | método | id-do-material ; local | o que foi conferido | o que foi corrigido
```

Métodos: `F` fonte oficial em vigor, `M` manual de referência, `H` edição anterior da norma, `C` cálculo refeito (exige `V:` na questão), `R` revisão técnica sem fonte aberta. `F`, `M` e `H` exigem um material de `materials.txt`. O último campo é opcional. O registro também pode ir na própria questão, em uma linha `G:` com os mesmos campos, sem o ID.

```bash
python3 tools/autoria/build.py --exigir-registro   # falha se alguma questão do banco não tiver registro
python3 tools/autoria/revisar.py met-metar -s      # lista as questões de um assunto ainda sem registro
```

O arquivo `src/checagem.txt` traz os limites da checagem, uma frase por linha. O gerador grava o resumo em `data/checagem.json`: totais por método e por disciplina, questões corrigidas, reescritas e pendentes, e os limites.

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
| `posicoes.json` | Letra do gabarito e texto das alternativas da versão publicada, usados para manter as letras estáveis |
| `checagem.txt` | Limites da checagem do gabarito, uma frase por linha |

O gerador interrompe a execução e lista os erros quando encontra material inexistente, assunto desconhecido, alternativa faltando, cálculo que não confere ou questão de cálculo sem verificação.

## 9. Validação dos dados

`node scripts/validate-data.js` confere, sem dependências externas:

- leitura de todos os JSON e identificadores duplicados;
- campos obrigatórios, quatro alternativas de A a D e resposta válida;
- explicação para cada alternativa errada, referência principal e ao menos um material de apoio;
- existência de todos os materiais, módulos e questões referenciados;
- separação entre banco e questões pendentes;
- enunciados repetidos e equilíbrio do gabarito;
- registro de checagem do gabarito em toda questão: método válido, nota, data, documento existente quando o método é de fonte, resolução passo a passo quando o método é de cálculo;
- igualdade entre a referência exibida e o documento em que o gabarito foi conferido;
- totais de `data/checagem.json` contra o banco;
- consistência de flashcards, glossário, relatos, atualizações, simulados e planos.

O comando termina com código 1 se houver erro.

## 10. Design e acessibilidade

- Identidade própria, em azul-marinho, azul-claro, branco e cinza. O portal não usa marca, logotipo nem tipografia da Azul.
- Temas claro e escuro, com a escolha guardada no navegador.
- Menu lateral fixo em telas largas e recolhível em celulares.
- Gráficos de série única, com rótulos de texto, dica ao passar o mouse e alternância para tabela. As cores de estado vêm sempre acompanhadas de texto.
- HTML semântico, rótulos em controles, foco visível e respeito à preferência de movimento reduzido.
