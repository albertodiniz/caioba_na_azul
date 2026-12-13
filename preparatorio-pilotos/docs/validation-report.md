# Relatório de validação e controle de qualidade

Versão do conteúdo: 13/12/2026. Os números deste relatório são gerados a partir dos arquivos de `data/` por `tools/autoria/gerar_docs.py`.

## 1. Resumo

- O banco tem **507 questões**, além de **3 em validação pendente**, que ficam fora de sessões, simulados e estatísticas. A meta de 500 questões do pedido foi atingida em todos os grupos.
- **89** questões tiveram o ponto central conferido em fonte primária, **48** têm o cálculo refeito pelo gerador e **370** passaram por revisão técnica com base em material de referência, sem leitura da fonte primária nesta pesquisa. Esse último grupo está identificado em cada questão.
- O validador de dados termina sem erros.
- O teste funcional automatizado passou em 87 de 87 verificações, em Chromium, sem erros de console, de página ou de rede.
- O portal **não foi publicado** em uma conta real do GitHub Pages e **não foi testado** em Firefox nem em Safari. A lista completa do que ficou sem teste está na seção 6.

## 2. Números da versão

### 2.1 Questões por grupo do pedido

| Grupo | Meta | Entregue |
|---|---|---|
| Meteorologia aeronáutica | 150 | 152 |
| Regulamentos, regras do ar, ATS e AIP | 100 | 102 |
| Performance, peso e balanceamento | 100 | 101 |
| Aerodinâmica, teoria de voo, alta velocidade e estabilidade | 60 | 60 |
| Navegação IFR e interpretação de cartas | 50 | 51 |
| Sistemas, RBAC 121, CRM e inglês técnico | 40 | 41 |
| **Total** | 500 | 507 |

### 2.2 Questões por disciplina

| Disciplina | Questões |
|---|---|
| Meteorologia aeronáutica | 152 |
| Regulamentos, regras do ar, ATS e AIP | 102 |
| Performance de aeronaves | 76 |
| Peso e balanceamento | 25 |
| Aerodinâmica, teoria de voo e alta velocidade | 60 |
| Navegação aérea e operações IFR | 51 |
| Sistemas, RBAC 121, CRM e inglês técnico | 41 |

### 2.3 Questões por assunto

| Disciplina | Assunto | Meta | Entregue |
|---|---|---|---|
| Meteorologia aeronáutica | Atmosfera, ISA, pressão, temperatura e densidade | 14 | 15 |
| Meteorologia aeronáutica | Umidade, ponto de orvalho e base das nuvens | 9 | 9 |
| Meteorologia aeronáutica | Processos adiabáticos, estabilidade e convecção | 8 | 8 |
| Meteorologia aeronáutica | Sistemas de pressão: altas, baixas, cavados e cristas | 9 | 9 |
| Meteorologia aeronáutica | Ventos e circulação | 9 | 9 |
| Meteorologia aeronáutica | Nuvens, nevoeiro e visibilidade | 11 | 11 |
| Meteorologia aeronáutica | Massas de ar e frentes | 7 | 7 |
| Meteorologia aeronáutica | Cumulonimbus, trovoadas e turbulência | 10 | 10 |
| Meteorologia aeronáutica | Windshear e microburst | 8 | 8 |
| Meteorologia aeronáutica | Formação de gelo | 9 | 9 |
| Meteorologia aeronáutica | METAR e SPECI | 20 | 21 |
| Meteorologia aeronáutica | TAF | 18 | 18 |
| Meteorologia aeronáutica | SIGMET, AIRMET, SIGWX e cartas meteorológicas | 12 | 12 |
| Meteorologia aeronáutica | Serviço meteorológico aeronáutico brasileiro | 6 | 6 |
| Regulamentos, regras do ar, ATS e AIP | Regras do ar e direito de passagem | 10 | 10 |
| Regulamentos, regras do ar, ATS e AIP | Classificação e estrutura do espaço aéreo | 11 | 11 |
| Regulamentos, regras do ar, ATS e AIP | Regras de voo visual e por instrumentos | 12 | 12 |
| Regulamentos, regras do ar, ATS e AIP | Serviços de tráfego aéreo, vetoração e separação | 12 | 13 |
| Regulamentos, regras do ar, ATS e AIP | Plano de voo e mensagens | 9 | 9 |
| Regulamentos, regras do ar, ATS e AIP | Altimetria: QNH, QNE, QFE e transição | 10 | 10 |
| Regulamentos, regras do ar, ATS e AIP | Transponder, emergências e falha de comunicações | 10 | 10 |
| Regulamentos, regras do ar, ATS e AIP | Sinais luminosos e luzes de aeronaves | 8 | 8 |
| Regulamentos, regras do ar, ATS e AIP | Operações em aeroportos e baixa visibilidade | 10 | 11 |
| Regulamentos, regras do ar, ATS e AIP | Comunicações, AIP e publicações | 8 | 8 |
| Performance de aeronaves | Velocidades de decolagem e de referência | 15 | 15 |
| Performance de aeronaves | Distâncias declaradas e comprimentos de pista | 17 | 17 |
| Performance de aeronaves | Performance de decolagem | 18 | 19 |
| Performance de aeronaves | Subida, cruzeiro e driftdown | 11 | 11 |
| Performance de aeronaves | Pouso, landing climb, approach climb e arremetida | 14 | 14 |
| Peso e balanceamento | Pesos estruturais e operacionais | 10 | 10 |
| Peso e balanceamento | Centro de gravidade: cálculo, limites e efeitos | 15 | 15 |
| Aerodinâmica, teoria de voo e alta velocidade | Forças, vento relativo e sustentação | 12 | 12 |
| Aerodinâmica, teoria de voo e alta velocidade | Camada limite, arrasto, estol e dispositivos | 11 | 11 |
| Aerodinâmica, teoria de voo e alta velocidade | Estabilidade, Dutch roll e yaw damper | 12 | 12 |
| Aerodinâmica, teoria de voo e alta velocidade | Número de Mach, velocidade do som e velocidades | 11 | 11 |
| Aerodinâmica, teoria de voo e alta velocidade | Mach crítico, ondas de choque e Mach tuck | 14 | 14 |
| Navegação aérea e operações IFR | Navegação básica e cálculos | 7 | 7 |
| Navegação aérea e operações IFR | Auxílios-rádio: VOR, DME, NDB e ADF | 11 | 11 |
| Navegação aérea e operações IFR | ILS e tipos de aproximação | 8 | 8 |
| Navegação aérea e operações IFR | RNAV, RNP, PBN e GNSS | 7 | 7 |
| Navegação aérea e operações IFR | Procedimentos IFR: espera, SID, STAR e IAC | 10 | 11 |
| Navegação aérea e operações IFR | Aerovias, níveis mínimos, cartas e NOTAM | 7 | 7 |
| Sistemas, RBAC 121, CRM e inglês técnico | Sistemas de aeronaves a reação | 12 | 12 |
| Sistemas, RBAC 121, CRM e inglês técnico | Proteção contra gelo e fluidos de degelo | 6 | 6 |
| Sistemas, RBAC 121, CRM e inglês técnico | RBAC 121: combustível, reservas e alternados | 7 | 8 |
| Sistemas, RBAC 121, CRM e inglês técnico | Fatores humanos e CRM | 9 | 9 |
| Sistemas, RBAC 121, CRM e inglês técnico | Inglês técnico aeronáutico | 6 | 6 |

### 2.4 Status de validação, origem, nível e gabarito

| Status de validação | Questões |
|---|---|
| Conferida em fonte primária nesta pesquisa | 89 |
| Cálculo recalculado pelo gerador | 48 |
| Revisão técnica; conferir na referência indicada | 370 |
| Validação pendente (fora do banco) | 3 |

| Origem | Questões |
|---|---|
| Inédita (elaborada por IA) | 479 |
| Relatada por candidato | 16 |
| Reconstruída a partir de relato | 12 |
| Adaptada de fonte pública | 0 |

| Nível | Questões |
|---|---|
| Básica | 55 |
| Intermediária | 345 |
| Avançada | 107 |

| Alternativa correta | Questões |
|---|---|
| A | 127 |
| B | 127 |
| C | 126 |
| D | 127 |

### 2.5 Exercícios com mensagem meteorológica

São 46 questões com mensagem no enunciado, todas sintéticas e identificadas como tal. Há ainda questões sobre simbologia de cartas SIGWX, sem mensagem de texto.

| Tipo de mensagem | Questões |
|---|---|
| METAR | 18 |
| TAF | 18 |
| SIGMET | 6 |
| SPECI | 3 |
| AIRMET | 1 |

### 2.6 Biblioteca de materiais

Total: 164 materiais, sendo 46 vídeos e 118 documentos. Todos são de acesso gratuito.

| Tipo | Materiais |
|---|---|
| Artigo | 46 |
| Videoaula | 46 |
| Manual | 36 |
| Norma ou publicação oficial | 28 |
| Página web | 7 |
| Prova pública | 1 |

| Classe de confiabilidade | Materiais |
|---|---|
| Fonte oficial primária | 66 |
| Material educacional complementar | 56 |
| Material acadêmico | 34 |
| Material histórico ou desatualizado | 3 |
| Relato informal | 3 |
| Manual técnico | 2 |

| Verificação | Materiais |
|---|---|
| Aberto e conferido em 13/12/2026 | 62 |
| Verificado na pesquisa de dezembro de 2026 | 30 |
| Localizado por busca em 13/12/2026; só o título foi conferido | 47 |
| Listado no índice oficial conferido em 13/12/2026; arquivo não aberto individualmente | 25 |

Os campos de duração, número de páginas e minuto relevante estão vazios em todos os materiais: esses dados não foram efetivamente identificados e não foram estimados.

### 2.7 Demais conteúdos

| Conteúdo | Quantidade |
|---|---|
| Módulos de teoria, com 15 seções cada | 47 |
| Diagramas em SVG, um deles interativo | 16 |
| Flashcards | 161 |
| Termos no glossário | 312 |
| Fórmulas e relações | 59 |
| Relatos de candidatos | 26 |
| Notas de atualização normativa | 11 |
| Simulados predefinidos no formato estimado | 4 |
| Planos de estudo | 3 |

| Status dos relatos | Relatos |
|---|---|
| Resposta validada | 15 |
| Informação insuficiente | 5 |
| Dependente do contexto | 2 |
| Validação pendente | 2 |
| Resposta incorreta | 1 |
| Resposta parcialmente correta | 1 |

| Situação das notas normativas | Notas |
|---|---|
| Resolvida | 6 |
| Pendente | 3 |
| Parcialmente pendente | 1 |
| Dependente do contexto | 1 |

## 3. O que foi conferido em fonte primária

Lido diretamente na fonte em 13/12/2026:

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

| ID | Assunto | Enunciado (início) |
|---|---|---|
| AER-0024 | aer-estab | Com o yaw damper inoperante, um jato de asa enflechada entra em Dutch roll. Segundo materiais de treinamento e… |
| REG-0037 | reg-fpl | Na redação da AIP Brasil ENR 1.10 anterior à ICA 100-11 de 2026, as mensagens de modificação (CHG) e de atraso… |
| REG-0038 | reg-fpl | Segundo fontes secundárias sobre a ICA 100-11 de 2026, a antecedência mínima para apresentar um plano de voo c… |

Outros pontos em aberto:

- Prazos vigentes das mensagens CNL, CHG e DLA na ICA 100-11 de 2026. A AIP ENR 1.10 lida ainda traz o texto anterior.
- Ação do piloto no Dutch roll: depende do manual de cada aeronave.
- Procedimentos locais de Guarulhos com RVR baixo.
- O arquivo do RBAC 121 traz Emenda nº 25 na capa e menciona a Emenda nº 24 na linha de vigência. Vale conferir a versão em vigor na página da ANAC.
- Relatos com status "Informação insuficiente", "Dependente do contexto" ou "Validação pendente" permanecem assim até que surja o enunciado completo.

## 9. Diferenças em relação ao pedido

- Nenhuma questão tem origem "adaptada de fonte pública": não foram reproduzidas questões de bancos de terceiros.
- 370 questões têm status de revisão técnica. Nelas, a seção indicada na referência aponta o tópico do documento, sem conferência de página.
- Os campos de duração, páginas, capítulo e minutagem dos materiais só seriam preenchidos se identificados; nesta versão estão vazios.
- Os identificadores das questões são numerados pelo gerador na ordem dos arquivos de autoria. Para não alterar identificadores já usados no progresso salvo, acrescente questões novas no fim de um arquivo ou em um arquivo novo, como `met5.txt`.
