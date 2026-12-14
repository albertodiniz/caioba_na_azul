# Relatório de validação e controle de qualidade

Versão do conteúdo: 13/12/2026. Os números deste relatório são gerados a partir dos arquivos de `data/` por `tools/autoria/gerar_docs.py`.

## 1. Resumo

- O banco tem **507 questões**, além de **3 em validação pendente**, que ficam fora de sessões, simulados e estatísticas. A meta de 500 questões do pedido foi atingida em todos os grupos.
- Em 13/12/2026, **todas as 507 questões** tiveram o gabarito conferido uma a uma: **199** em fonte oficial em vigor, **252** em manual de referência, **5** em edição anterior da norma, **48** por cálculo refeito e **3** sem fonte aberta que confirmasse o ponto central. O registro de cada uma aparece no portal, em **Explicação do gabarito**.
- A checagem corrigiu **78 questões**. Dessas, **4** foram reescritas e **9** tiveram o texto da alternativa correta ajustado. A lista completa está na seção 3.3.
- A conferência foi feita por IA, com ferramenta de consulta à web. Nenhum instrutor ou examinador revisou o banco. Os limites estão na seção 3.5.
- O validador de dados termina sem erros.
- O teste funcional automatizado passou em 115 de 115 verificações, em Chromium, sem erros de console, de página ou de rede.
- O portal foi publicado pelo usuário no GitHub Pages. Esta versão **não foi conferida no ar** depois da atualização e **não foi testada** em Firefox nem em Safari. A lista completa do que ficou sem teste está na seção 6.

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

### 2.4 Checagem do gabarito, origem, nível e gabarito

| Como o gabarito foi conferido | Questões |
|---|---|
| Conferida em fonte oficial | 199 |
| Conferida em manual de referência | 252 |
| Conferida em edição anterior da norma | 5 |
| Cálculo refeito | 48 |
| Revisão técnica, sem fonte aberta | 3 |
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

Total: 230 materiais, sendo 46 vídeos e 184 documentos. Todos são de acesso gratuito.

| Tipo | Materiais |
|---|---|
| Artigo | 73 |
| Manual | 63 |
| Videoaula | 46 |
| Norma ou publicação oficial | 34 |
| Página web | 13 |
| Prova pública | 1 |

| Classe de confiabilidade | Materiais |
|---|---|
| Fonte oficial primária | 99 |
| Material acadêmico | 65 |
| Material educacional complementar | 56 |
| Material histórico ou desatualizado | 4 |
| Manual técnico | 3 |
| Relato informal | 3 |

| Verificação | Materiais |
|---|---|
| Aberto e conferido em 13/12/2026 | 142 |
| Verificado na pesquisa de dezembro de 2026 | 24 |
| Localizado por busca em 13/12/2026; só o título foi conferido | 47 |
| Listado no índice oficial conferido em 13/12/2026; arquivo não aberto individualmente | 17 |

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

## 3. Checagem do gabarito, questão por questão

### 3.1 Como foi feita

Em 13/12/2026, cada questão do banco foi relida em busca de gabarito errado, de mais de uma alternativa defensável, de enunciado ambíguo, de conta que não fecha e de explicação que não corresponde à resposta. Depois, o fato que decide a resposta foi procurado em uma fonte aberta naquele momento. A consulta usou perguntas fechadas, uma por afirmação, com pedido de confirmação, contradição ou ausência no trecho lido, e do número do item ou da seção. As contas foram refeitas, inclusive as das alternativas erradas.

Cada questão recebeu um registro com o método, o documento, o local, o que foi conferido e o que foi corrigido. O registro aparece no portal, na aba **Explicação do gabarito** da questão respondida e na página de mesmo nome do menu. Os registros ficam em `tools/autoria/src/gabarito/*.txt`.

| Selo | Critério | Questões |
|---|---|---|
| Conferida em fonte oficial | O fato que decide a resposta foi lido em norma ou publicação oficial em vigor, aberta na data da checagem: AIP Brasil, RBAC 121 e 154, MCA 100-16, 14 CFR Part 25, Anexo 2 da ICAO, manual de códigos da OMM, glossário do INMET e páginas da NASA e do serviço meteorológico dos Estados Unidos. | 199 |
| Conferida em manual de referência | O fato foi lido em manual de referência aberto na data da checagem: manuais da FAA, da Airbus, da ICAO e de outras autoridades, e a SKYbrary. É referência técnica, não norma brasileira. | 252 |
| Conferida em edição anterior da norma | Só abriu uma edição anterior da norma. A nota da questão diz qual edição foi lida e o que ficou sem conferir. | 5 |
| Cálculo refeito | As contas foram refeitas, inclusive as das alternativas erradas, e uma expressão de verificação roda a cada geração dos dados. | 48 |
| Revisão técnica, sem fonte aberta | Nenhuma fonte aberta confirmou o ponto central. A questão fica no banco por coerência técnica, e a nota explica o que falta. | 3 |

| Disciplina | Conferida em fonte oficial | Conferida em manual de referência | Conferida em edição anterior da norma | Cálculo refeito | Revisão técnica, sem fonte aberta | Total |
|---|---|---|---|---|---|---|
| Meteorologia aeronáutica | 56 | 81 | 2 | 12 | 1 | 152 |
| Regulamentos, regras do ar, ATS e AIP | 85 | 15 | 1 | 1 | 0 | 102 |
| Performance de aeronaves | 35 | 33 | 0 | 6 | 2 | 76 |
| Peso e balanceamento | 0 | 14 | 0 | 11 | 0 | 25 |
| Aerodinâmica, teoria de voo e alta velocidade | 3 | 50 | 0 | 7 | 0 | 60 |
| Navegação aérea e operações IFR | 7 | 31 | 2 | 11 | 0 | 51 |
| Sistemas, RBAC 121, CRM e inglês técnico | 13 | 28 | 0 | 0 | 0 | 41 |

### 3.2 Documentos em que os gabaritos foram conferidos

| Documento | Questões conferidas nele |
|---|---|
| Aerodrome Reports and Forecasts: A Users' Handbook to the Codes (WMO-No. 782) | 42 |
| Aviation Weather Handbook | 41 |
| Anexo 2 da ICAO – Rules of the Air | 39 |
| PHAK – Chapter 5: Aerodynamics of Flight (PDF) | 31 |
| 14 CFR Part 25, Subpart B – texto das seções (Legal Information Institute) | 27 |
| Getting to Grips with Aircraft Performance (PDF) | 26 |
| PHAK – Chapter 12: Weather Theory | 26 |
| RBAC nº 121, Emenda 25 (PDF) | 13 |
| Weight and Balance Handbook | 13 |
| PHAK – Chapter 11: Aircraft Performance (PDF) | 11 |
| AIP Brasil ENR 1.4 – Classificação dos espaços aéreos ATS | 10 |
| MCA 100-16 – Fraseologia de Tráfego Aéreo (edição 2025) | 10 |
| RBAC nº 154, Emenda 09 (PDF) | 9 |
| PHAK – Chapter 10: Weight and Balance (PDF) | 9 |
| Airplane Flying Handbook – Chapter 16: Transition to Jet-Powered Airplanes | 8 |
| Glossário de termos meteorológicos | 8 |
| PHAK – Chapter 7: Aircraft Systems (PDF) | 8 |
| Rules of Thumb | 7 |
| Aeronautical Information Manual, capítulo 1, seção 1 – Navigation Aids | 7 |
| AIP Brasil ENR 1.7 – Procedimentos para ajuste de altímetro | 7 |
| AC 61-107B CHG 1 – Aircraft Operations at Altitudes Above 25,000 Feet MSL or Mach Numbers Greater Than .75 | 6 |
| International Standard Atmosphere (ISA) | 6 |
| AIP Brasil ENR 1.6 – Serviços e procedimentos de vigilância ATS | 6 |
| AIP Brasil ENR 1.10 – Planejamento de voo | 6 |
| PHAK – Glossary (PDF) | 5 |
| AIP Brasil GEN 3.5 – Serviços de meteorologia | 5 |
| PHAK – Chapter 4: Principles of Flight (PDF) | 4 |
| AIP Brasil ENR 1.5 – Procedimentos de espera, aproximação e saída | 4 |
| AIP Brasil AD 1.1 – Disponibilidade e condições de uso de aeródromos | 4 |
| AIP Brasil GEN 3.1 – Serviços de informação aeronáutica | 4 |
| Weight and Balance (tutorial) | 3 |
| Fog | 3 |
| PHAK – Chapter 8: Flight Instruments (PDF) | 3 |
| Aeronautical Information Manual, capítulo 1, seção 2 – PBN and RNAV | 3 |
| Aeronautical Information Manual, capítulo 5, seção 3 – En Route Procedures | 3 |
| Airplane Flying Handbook – Glossary | 2 |
| Density Altitude | 2 |
| Anexo 3 da ICAO – Meteorological Service for International Air Navigation | 2 |
| AC 00-54 – Pilot Windshear Guide | 2 |
| Low-Level Wind Shear | 2 |
| Operational Notes on Non-Directional Beacons (NDB) and Associated Automatic Direction Finding (ADF) | 2 |
| ICAO Doc 9365 – Manual of All-Weather Operations (3ª edição, 2013, cópia na estante da SKYbrary) | 2 |
| Instrument Procedures Handbook – Chapter 4: Approaches | 2 |
| ICAO Doc 8168 (PANS-OPS) Volume II – critérios de espera (páginas de 23/11/2006, cópia da autoridade de aviação civil da Letônia) | 2 |
| AIP Brasil GEN 3.2 – Cartas aeronáuticas | 2 |
| Instrument Procedures Handbook – Chapter 2: En Route Operations | 2 |
| Aeronautical Information Manual, capítulo 2, seção 3 – Airport Marking Aids and Signs | 2 |
| Resumão PC/PLA | 2 |
| Airplane Flying Handbook – Chapter 9: Approaches and Landings | 2 |
| AIP Brasil ENR 1.3 – Regras de voo por instrumentos | 2 |
| ICAO Emergency Phases | 2 |
| Altimeter Pressure Settings | 2 |
| Aeronautical Information Manual, capítulo 2, seção 1 – Airport Lighting Aids | 2 |
| Runway Surface Condition Reporting | 2 |
| ICAO Doc 9640 – Manual of Aircraft Ground De-icing/Anti-icing Operations (3ª edição, 2018, versão preliminar na estante da SKYbrary) | 2 |
| Aeronautical Information Manual, capítulo 8, seção 1 – Fitness for Flight | 2 |
| Normal Shock Wave | 1 |
| Mach Angle | 1 |
| Oblique Shock Waves | 1 |
| Centered Expansion Fan | 1 |
| Tropopause | 1 |
| Buys Ballot's Law | 1 |
| Jet Stream | 1 |
| Warm Front | 1 |
| Microburst | 1 |
| In-Flight Icing | 1 |
| AIRMET | 1 |
| Wind barb information | 1 |
| PHAK – Chapter 11: Aircraft Performance | 1 |
| Pressão e sistemas de pressão | 1 |
| Introdução à Meteorologia | 1 |
| VHF Omnidirectional Radio Range (VOR) | 1 |
| Q-Codes | 1 |
| Transport Canada AIM (TP 14371E) – COM: Communications, Navigation and Surveillance | 1 |
| Performance Based Navigation (PBN) | 1 |
| Holding Pattern | 1 |
| Instrument Approach Procedure (IAP) | 1 |
| Minimum Sector Altitude (MSA) | 1 |
| Course Deviation Indicator (CDI) | 1 |
| Guidance Note 7 – VOR/DME/ADF Navigation | 1 |
| Operational Notes on Instrument Landing System | 1 |
| Aeronautical Information Manual, capítulo 7, seção 3 – Cold Temperature Barometric Altimeter Errors | 1 |
| Circling Approach | 1 |
| ICA 100-12/2016 – Regras do Ar (cópia de terceiros, com a modificação de 2018) | 1 |
| AIP Brasil ENR 1.2 – Regras de voo visual | 1 |
| Minimum Vectoring Altitude (MVA) | 1 |
| ICAO Wake Turbulence Category | 1 |
| Flight Plan Completion | 1 |
| Transition Altitude/Level | 1 |
| Transponder | 1 |
| Airplane Flying Handbook, capítulo 11 – Night Operations | 1 |
| Visual Glideslope Indicators | 1 |
| AIP Brasil ENR 1.1 – Regras gerais | 1 |
| Instrument Landing System (ILS) | 1 |
| ACAS Guide – Airborne Collision Avoidance Systems | 1 |
| Aircraft Bleed Air Systems | 1 |
| Threat and Error Management (TEM) | 1 |
| Situational Awareness (OGHFA BN) | 1 |
| James Reason HF Model | 1 |
| ALAR Briefing Note 2.2 – Crew Resource Management | 1 |
| Terrain Avoidance and Warning System (TAWS) | 1 |
| PHAK – Chapter 2: Aeronautical Decision-Making (PDF) | 1 |

As 48 questões de cálculo também citam o documento de onde saiu a fórmula ou o valor de partida. 2 questão(ões) não cita(m) documento.

### 3.3 O que foi corrigido

Foram 78 questões. Reescritas: MET-0123, MET-0150, REG-0070, REG-0083. Texto da alternativa correta ajustado: AER-0046, AER-0058, AER-0060, MET-0074, PRF-0032, PRF-0059, PEB-0024, REG-0071, REG-0078. Nas demais, mudou o enunciado, a explicação, a explicação de uma alternativa errada, a referência ou o texto-base.

As letras do gabarito das questões já publicadas foram mantidas (`tools/autoria/src/posicoes.json`), para que o histórico salvo no navegador continue coerente. Nas 4 questões reescritas, tentativas antigas referem-se à versão anterior; o caderno de erros sinaliza esses casos.

Uma correção anterior a esta checagem motivou o pedido: a questão sobre o limite de rota de bimotores sem ETOPS trazia 60 minutos, e o RBAC 121, seção 121.161, fixa 75.

| Questão | Selo | O que foi corrigido |
|---|---|---|
| AER-0005 | Conferida em manual de referência | Saiu a frase sobre o regime supersônico, que não está na fonte lida. |
| AER-0013 | Conferida em manual de referência | Saiu da explicação a igualdade entre arrasto induzido e parasita no ponto de mínimo, que a fonte lida não afirma. |
| AER-0021 | Conferida em manual de referência | A explicação deixou de citar restrições específicas de altitude e velocidade. |
| AER-0033 | Conferida em manual de referência | A referência antiga era um verbete de glossário que trata de outro equipamento. A explicação foi reescrita. |
| AER-0040 | Conferida em manual de referência | Saiu a menção a perfis supercríticos, que não está nas fontes lidas. |
| AER-0046 | Conferida em manual de referência | A alternativa correta deixou de afirmar que o arrasto induzido é igual ao parasita nesse ponto, o que as fontes lidas não dizem. |
| AER-0053 | Conferida em manual de referência | A explicação foi reescrita sem a descrição construtiva do instrumento, que não está na fonte lida. |
| AER-0058 | Conferida em fonte oficial | A alternativa correta dizia "menor perda de energia" que na onda normal, comparação que a página não faz. |
| AER-0060 | Conferida em manual de referência | A alternativa correta atribuía a solução à perda de eficácia do profundor por ondas de choque, motivo que a fonte lida não dá. |
| MET-0016 | Conferida em manual de referência | Explicação ajustada: o valor médio da razão úmida passou a ser o mesmo das demais questões (0,5 °C por 100 m). |
| MET-0030 | Conferida em manual de referência | Ângulos da explicação ajustados para os valores da fonte (antes: 10° e 30°). |
| MET-0035 | Conferida em manual de referência | Explicação ajustada para o vento citado na fonte. |
| MET-0038 | Conferida em edição anterior da norma | A explicação citava só 1.500 m. Agora traz o valor da ICAO e o da norma brasileira de 2017. |
| MET-0049 | Conferida em manual de referência | Explicação reescrita para citar as duas fontes e a diferença de unidade entre elas. |
| MET-0050 | Conferida em manual de referência | Enunciado suavizado: "o maior perigo" passou a "perigo particular", como diz a fonte. |
| MET-0052 | Conferida em manual de referência | Retirada da explicação a altura de 2.000 ft, que não constava das fontes abertas. |
| MET-0056 | Conferida em manual de referência | Explicação de uma alternativa errada ajustada: cristais de gelo "em geral" não aderem à estrutura. |
| MET-0059 | Conferida em manual de referência | Explicação de uma alternativa errada ajustada: cristais de gelo "em geral" não aderem à estrutura. |
| MET-0060 | Conferida em manual de referência | Explicação ampliada com essa observação sobre o peso. |
| MET-0063 | Conferida em fonte oficial | Explicação reescrita apenas com o que consta da AIP. Saiu a frase sobre o CMA-1 de Guarulhos, que não está no trecho lido da AIP. |
| MET-0065 | Conferida em fonte oficial | Os indicativos de chamada estavam grafados "METEO". A AIP traz "METEORO BRASILIA", "METEORO CURITIBA", "METEORO AMAZÔNICO" e "METEORO RECIFE". |
| MET-0074 | Conferida em fonte oficial | A alternativa correta ganhou "o que for maior", como está nas fontes. |
| MET-0075 | Conferida em fonte oficial | A explicação passou a citar o limite superior de 180°. |
| MET-0078 | Conferida em fonte oficial | Explicação reescrita com os dois critérios das fontes. |
| MET-0085 | Conferida em fonte oficial | No TAF sintético, TN e TX passaram à ordem de ocorrência, como manda a ICA 105-16, edição 2017, item 3.12.10.3. |
| MET-0086 | Conferida em fonte oficial | No TAF sintético, TN e TX passaram à ordem de ocorrência (ICA 105-16, edição 2017, item 3.12.10.3). |
| MET-0087 | Conferida em fonte oficial | No TAF sintético, TN e TX passaram à ordem de ocorrência. |
| MET-0090 | Conferida em manual de referência | Referência trocada: a ICA 105-16 não trata de SIGMET na edição lida. |
| MET-0091 | Conferida em manual de referência | Referência trocada: a ICA 105-16 não trata de SIGMET na edição lida. |
| MET-0092 | Conferida em manual de referência | Referência trocada. |
| MET-0093 | Conferida em manual de referência | Referência trocada. |
| MET-0094 | Conferida em manual de referência | Referência trocada. |
| MET-0095 | Conferida em manual de referência | A referência era um vídeo não auditado. Passou a ser o manual da FAA. |
| MET-0105 | Conferida em fonte oficial | No TAF sintético, TN e TX passaram à ordem de ocorrência (ICA 105-16, edição 2017, item 3.12.10.3). |
| MET-0106 | Conferida em fonte oficial | No TAF sintético, TN e TX passaram à ordem de ocorrência. |
| MET-0107 | Conferida em fonte oficial | No TAF sintético, TN e TX passaram à ordem de ocorrência. |
| MET-0112 | Conferida em manual de referência | Referência trocada. |
| MET-0113 | Conferida em manual de referência | Referência trocada. |
| MET-0114 | Conferida em manual de referência | A explicação dizia que a faixa equivalia a 0 °C a −20 °C. Na ISA isso não fecha; o texto agora traz a conta. |
| MET-0115 | Conferida em fonte oficial | A referência era um vídeo não auditado. |
| MET-0116 | Conferida em manual de referência | A referência era um vídeo não auditado. |
| MET-0123 | Conferida em manual de referência | Questão reescrita. A versão anterior falava em "três processos", contagem que nenhuma das fontes abertas traz. |
| MET-0124 | Conferida em manual de referência | Vento do enunciado alterado de "calmo" para "3 kt", para ficar de acordo com a fonte. |
| MET-0148 | Conferida em manual de referência | Explicação ampliada com os dois intervalos das fontes. |
| MET-0150 | Conferida em manual de referência | Questão reescrita. A versão anterior pedia "a ação que tira a aeronave mais depressa" da chuva congelante e dava "subir" como resposta, o que as fontes abertas não sustentam como regra. |
| NAV-0014 | Conferida em manual de referência | A explicação citava perda de altura na transição, que a fonte lida não traz. A referência era um vídeo; passou a ser o manual da ICAO. |
| NAV-0028 | Conferida em fonte oficial | A referência passou a ser a AIP Brasil. |
| NAV-0032 | Conferida em fonte oficial | A alternativa D dizia ERC; a sigla na AIP Brasil é ENRC. O resumo teórico foi corrigido da mesma forma. |
| NAV-0042 | Conferida em manual de referência | A explicação fixava a largura em 5°; passou a trazer a faixa de 3° a 6° e os 700 ft na cabeceira. |
| NAV-0043 | Conferida em manual de referência | A explicação foi reescrita com as alturas dadas pelo manual. |
| PEB-0024 | Conferida em manual de referência | A alternativa correta incluía a condição de zero combustível, que o texto lido não exige. |
| PRF-0012 | Conferida em fonte oficial | A explicação passou a dizer "sob controle da autoridade competente", como na definição lida. |
| PRF-0021 | Conferida em fonte oficial | A explicação foi ajustada ao texto das fontes. |
| PRF-0032 | Conferida em fonte oficial | A alternativa correta dizia "dos 35 ft, à V2". O regulamento e a tabela C4 do manual da Airbus dão o início na VLOF. |
| PRF-0059 | Conferida em fonte oficial | A alternativa correta passou a dizer "autoridade competente". |
| REG-0015 | Conferida em edição anterior da norma | Saiu da explicação a frase sobre velocidades transônicas, que não foi localizada no texto lido. |
| REG-0026 | Conferida em fonte oficial | A explicação passou a citar também o serviço de assessoramento. |
| REG-0031 | Conferida em fonte oficial | O enunciado deixou de citar a ICA 100-11 de 2026, cujo texto não foi lido. |
| REG-0036 | Conferida em fonte oficial | Distrator e explicação ajustados ao texto da AIP. |
| REG-0045 | Conferida em manual de referência | A explicação deixou de afirmar que não se voa nivelado na camada, o que a fonte só diz para casos específicos. |
| REG-0063 | Conferida em manual de referência | A referência antiga era a edição de 2016 do manual de fraseologia, anterior ao formato global. |
| REG-0070 | Conferida em fonte oficial | Questão reescrita. A versão anterior afirmava que a aeronave em emergência "tem prioridade sobre todas as demais", frase que não consta das normas lidas; a regra escrita é o dever de ceder passagem. |
| REG-0071 | Conferida em fonte oficial | A alternativa correta e a explicação passaram a refletir as duas redações. |
| REG-0075 | Conferida em fonte oficial | A referência era um vídeo não auditado. |
| REG-0076 | Conferida em fonte oficial | A referência era um vídeo não auditado. |
| REG-0078 | Conferida em fonte oficial | Alternativa correta ampliada para área terminal; saíram da explicação condições que não foram localizadas no texto lido. |
| REG-0083 | Conferida em manual de referência | Questão reescrita. A versão anterior cobrava os critérios de declaração (tempos e situações), que só poderiam ser conferidos na ICA 100-37 ou no Anexo 11, e nenhum dos dois pôde ser lido. |
| REG-0092 | Conferida em fonte oficial | A explicação passou a trazer os tempos do Anexo 2. |
| REG-0101 | Conferida em manual de referência | A referência antiga era a edição de 2016 do manual de fraseologia. |
| SIS-0002 | Conferida em manual de referência | A explicação listava causas que o texto lido não traz; ficou só o que o manual descreve. |
| SIS-0011 | Conferida em manual de referência | A referência passou a ser o manual da ICAO. |
| SIS-0012 | Conferida em manual de referência | A explicação ganhou a distinção entre uma e duas etapas. |
| SIS-0021 | Conferida em manual de referência | O enunciado dizia "após uma despressurização rápida". Na tabela, 30 a 60 segundos é o valor de referência; depois de descompressão rápida, o FL350 traz 15 a 30 segundos. O enunciado e a explicação foram corrigidos. |
| SIS-0022 | Conferida em manual de referência | A referência passou a ser o AIM, que foi aberto; o capítulo 17 do PHAK não abriu. |
| SIS-0024 | Conferida em manual de referência | A referência era um vídeo; passou a ser a nota da Flight Safety Foundation. |
| SIS-0031 | Conferida em manual de referência | A explicação da alternativa C citava ingestão de detritos, que o texto lido não menciona. |
| SIS-0032 | Conferida em manual de referência | A explicação falava em manobra de escape; passou a dizer o que a página diz: seguir sem hesitar o procedimento do operador. |
| SIS-0038 | Conferida em manual de referência | A referência passou a ser o AIM, que foi aberto. |

Correções em outros conteúdos, para manter a coerência com as questões: sigla ENRC da carta de rotas e início do primeiro segmento de decolagem, nos módulos de teoria; relação entre arrasto induzido e parasita, na lista de fórmulas do módulo de arrasto; rótulo do primeiro segmento no diagrama de decolagem; frase sobre chuva congelante no módulo de gelo; referência dos cartões de SIGMET e redação do cartão de vento, nos flashcards.

### 3.4 Questões com selo de edição anterior ou sem fonte aberta

| Questão | Selo | O que foi e o que não foi conferido |
|---|---|---|
| MET-0029 | Revisão técnica, sem fonte aberta | "Vento barostrófico" é termo dos manuais brasileiros de formação de pilotos e não foi localizado em nenhuma fonte aberta nesta checagem. O fato físico que o sustenta foi conferido: perto do equador a força de Coriolis é quase nula (Aviation Weather Handbook, item 10.3.2) e a relação geostrófica deixa de valer (texto da Universidade de Lisboa). |
| MET-0038 | Conferida em edição anterior da norma | A definição de RVR do Anexo 3 (20ª edição) coincide com a alternativa correta. O limite para incluir o grupo no METAR é 1.500 m no Anexo 3 e 2.000 m na ICA 105-16, edição 2017, item 3.2.7.1. As edições de 2025 das duas normas não foram lidas. |
| MET-0138 | Conferida em edição anterior da norma | Visibilidade predominante é o maior valor alcançado em pelo menos metade do círculo do horizonte ou da superfície do aeródromo, em setores contíguos ou não. Lido no Anexo 3, 20ª edição, e na ICA 105-16, edição 2017, item 3.2.6.1. As edições de 2025 não foram lidas. |
| NAV-0023 | Conferida em edição anterior da norma | Curvas à direita como padrão; tempo de afastamento de 1 minuto até 14.000 ft, inclusive, e de 1 minuto e meio acima. Páginas de 2006 do PANS-OPS. Não foi possível abrir a edição vigente; a AIP Brasil ENR 1.5 traz só as velocidades. As publicações dos Estados Unidos dão os mesmos tempos, referidos à perna de aproximação. |
| NAV-0047 | Conferida em edição anterior da norma | Tempo de afastamento: 1 minuto até 14.000 ft, inclusive, e 1 minuto e meio acima. A contagem começa no través do fixo ou ao atingir a proa de afastamento, o que ocorrer por último. Páginas de 2006 do PANS-OPS; a edição vigente não abriu. O AIM da FAA, parágrafo 5-3-8, refere os tempos à perna de aproximação. |
| PRF-0016 | Revisão técnica, sem fonte aberta | A terminologia real, efetivo e retificado não aparece nas normas lidas. Foi conferida em resumo de estudo brasileiro, que define o efetivo pela existência de obstáculos e trata o retificado com exemplo de vento e declividade. Fonte complementar. |
| PRF-0017 | Revisão técnica, sem fonte aberta | O resumo de estudo define o comprimento efetivo como o que considera a existência de obstáculos. Fonte complementar; a terminologia não aparece nas normas lidas. |
| REG-0015 | Conferida em edição anterior da norma | A edição de 2016 limita o voo VFR a níveis abaixo do FL150. A edição de 2024, em vigor, não pôde ser lida. A AIP Brasil ENR 1.4, vigente, confirma que acima do FL145 as áreas de controle e as aerovias são classe A. |

### 3.5 Limites da checagem

- A conferência foi feita por IA, com uma ferramenta de consulta à web que responde a perguntas fechadas sobre cada documento. Nenhum instrutor, examinador ou especialista humano revisou o banco.
- A ICA 100-12 (Regras do Ar), edição de 2024, não abriu em texto integral. As regras do ar foram conferidas na AIP Brasil, no Anexo 2 da ICAO (11ª edição, 2024) e, em um caso, na edição de 2016 da ICA.
- A ICA 100-37 (Serviços de Tráfego Aéreo) e o Anexo 11 da ICAO não abriram. Uma questão sobre as fases de emergência foi reescrita para cobrar só a definição, conferida em manual.
- A ICA 105-16 (códigos meteorológicos), edição de 2025, não abriu. Foram lidos a edição de 2017, a AIP Brasil GEN 3.5 e o Manual de Códigos da OMM, edição de 2025.
- O Anexo 3 da ICAO foi lido na 20ª edição; a 21ª, de 2025, não abriu.
- O texto da ICA 100-11 de 2026 (plano de voo) não foi lido. Duas questões sobre prazos de plano de voo continuam fora do banco, em validação pendente.
- Do PANS-OPS (Doc 8168) só abriram páginas de 2006 do Volume II. Duas questões sobre o tempo da perna de afastamento da espera levam o selo de edição anterior.
- O Instrument Flying Handbook e os capítulos 14, 16 e 17 do PHAK, da FAA, não abriram por causa do tamanho dos arquivos. Os pontos que dependiam deles foram conferidos em outras publicações, indicadas em cada questão.
- Manuais da FAA, da Airbus, da ICAO, da Transport Canada, da CASA e a SKYbrary são referências técnicas, não norma brasileira. Onde a regra brasileira difere, a questão cita a fonte brasileira.
- Uma fonte confirmar a alternativa correta não prova que a questão cai na prova. As questões inéditas continuam sendo material de treino elaborado por IA, e não questões oficiais.

## 4. Validação automática dos dados

`node scripts/validate-data.js` terminou com "Validação concluída sem erros". O script confere leitura dos JSON, identificadores duplicados, campos obrigatórios, quatro alternativas por questão, explicação de cada alternativa errada, referências a materiais, módulos e questões, separação das pendentes, enunciados repetidos e equilíbrio do gabarito. Desde esta versão, exige também o registro de checagem em toda questão: método válido, nota do que foi conferido, data, documento existente quando o método é de fonte, resolução passo a passo quando o método é de cálculo, e que a referência exibida seja o documento em que o gabarito foi conferido. Confere ainda os totais de `data/checagem.json` contra o banco.

## 5. Testes funcionais realizados

Ambiente: Chromium em modo headless, controlado por Playwright, com o portal servido por HTTP em um subdiretório, como no GitHub Pages. Telas de 1280 px, 820 px e 390 px.

Resultado: **115 de 115 verificações**, sem erros de console, de página ou de rede. O roteiro está em `tools/testes/e2e.mjs` e cobre:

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
- 3 questões ficaram sem fonte aberta que confirmasse o ponto central, e 5 foram conferidas só em edição anterior da norma. Estão listadas na seção 3.4.
- Os campos de duração, páginas, capítulo e minutagem dos materiais só seriam preenchidos se identificados; nesta versão estão vazios.
- Os identificadores das questões são numerados pelo gerador na ordem dos arquivos de autoria. Para não alterar identificadores já usados no progresso salvo, acrescente questões novas no fim de um arquivo ou em um arquivo novo, como `met5.txt`.
