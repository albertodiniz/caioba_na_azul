# Preparatório Pilotos

Portal estático de estudo para a avaliação técnica (prova teórica) de processos seletivos de pilotos de linha aérea, montado a partir de relatos de candidatos da seleção da Azul e de fontes públicas verificáveis.

> **Aviso.** Este é um ambiente independente de preparação teórica. Não substitui treinamento certificado, manuais operacionais nem regulamentos oficiais, e não tem vínculo com a Azul Linhas Aéreas. As questões são material de estudo: nenhuma delas é questão oficial da empresa. Relatos de candidatos não confirmam o conteúdo da prova.

## O que há nesta versão

| Conteúdo | Quantidade |
|---|---|
| Questões no banco (fora as pendentes) | 507 |
| Questões em validação pendente (fora de simulados e estatísticas) | 3 |
| Exercícios com mensagem meteorológica (METAR, SPECI, TAF, SIGMET, AIRMET) | 46 |
| Módulos de teoria (15 seções cada) | 47 |
| Diagramas em SVG (um deles interativo) | 16 |
| Materiais na biblioteca (46 vídeos e 118 documentos) | 164 |
| Flashcards | 161 |
| Termos no glossário | 312 |
| Fórmulas e relações | 59 |
| Relatos de candidatos analisados | 26 |
| Notas de atualização normativa | 11 |
| Simulados predefinidos (40 questões, 60 minutos) | 4 |
| Planos de estudo (7, 15 e 30 dias) | 3 |

Os números detalhados, o que foi conferido em fonte primária, as limitações e o que não foi testado estão em [`docs/validation-report.md`](docs/validation-report.md).

## Como publicar no GitHub Pages

O portal é feito só de arquivos estáticos (HTML, CSS, JavaScript e JSON). Não precisa de servidor próprio, banco de dados, chave de API nem login.

### Pelo site do GitHub, sem linha de comando

1. Crie uma conta em <https://github.com> e um repositório novo. Na conta gratuita, o repositório precisa ser **público** para usar o GitHub Pages.
2. Descompacte o ZIP. No repositório, use **Add file → Upload files** e arraste **o conteúdo** da pasta `preparatorio-pilotos` (o arquivo `index.html` deve ficar na raiz do repositório). Confirme com **Commit changes**.
3. O arquivo `.nojekyll` é oculto em muitos sistemas. Se ele não subir junto, crie-o pelo site: **Add file → Create new file**, nome `.nojekyll`, sem conteúdo, e confirme.
4. Abra **Settings → Pages**. Em **Build and deployment**, escolha **Source: Deploy from a branch**, selecione a branch `main` e a pasta `/ (root)`, e clique em **Save**.
5. Aguarde a publicação e acesse `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

As opções acima seguem a documentação do GitHub: <https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site>.

### Pela linha de comando

```bash
cd preparatorio-pilotos
git init && git add . && git commit -m "Portal de estudos"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/NOME-DO-REPOSITORIO.git
git push -u origin main
```

Depois, siga o passo 4 acima.

### Pontos de atenção

- **O site publicado é público.** Qualquer pessoa com o endereço consegue abri-lo. O `index.html` traz `noindex` para desestimular buscadores, mas isso não restringe o acesso. Não inclua dados pessoais de candidatos nem material de distribuição restrita.
- Todos os caminhos são relativos. O portal funciona em subdiretório (`usuario.github.io/repositorio/`) e em domínio próprio sem ajustes.
- As rotas usam `#` (por exemplo, `#/questoes`). Recarregar qualquer página não gera erro 404.
- Depois de atualizar arquivos, o navegador pode mostrar a versão antiga por alguns minutos. Use Ctrl+F5.

## Como abrir no seu computador

Abrir o `index.html` com dois cliques **não funciona**: o navegador bloqueia a leitura dos arquivos JSON em endereços `file://`, e o portal mostra um aviso explicando isso. Para pré-visualizar, sirva a pasta por HTTP com qualquer ferramenta, apenas durante o teste:

```bash
# dentro da pasta preparatorio-pilotos
python3 -m http.server 8000      # depois abra http://localhost:8000
# ou
npx serve .
```

No VS Code, a extensão Live Server faz o mesmo. Nada disso é necessário em produção.

## Onde fica o progresso

Respostas, caderno de erros, favoritos, flashcards, planos e simulados ficam no `localStorage` do navegador (chave `ppa.progresso.v1`).

- O progresso **não é sincronizado** entre aparelhos nem entre navegadores.
- Limpar os dados de navegação apaga o progresso.
- Em **Sobre o portal** há botões para **exportar** um arquivo de backup, **importar** esse arquivo em outro aparelho e **redefinir** tudo.

## Estrutura

```
preparatorio-pilotos/
├── index.html              página única; carrega js/app.js
├── .nojekyll               evita o processamento Jekyll no GitHub Pages
├── css/                    style.css (tokens e layout), components.css, responsive.css
├── js/                     módulos ES, sem dependências externas
│   ├── app.js              menu, rotas e inicialização
│   ├── router.js           roteador por hash
│   ├── data.js             carga e índices dos JSON
│   ├── progress.js         estado, estatísticas e regras de revisão
│   ├── quiz.js             banco de questões, sessões, caderno de erros, favoritas
│   ├── simulations.js      simulados
│   ├── study.js            central de estudos, fórmulas, glossário
│   ├── materials.js        biblioteca, vídeos, documentos, fontes
│   ├── diagrams.js         diagramas em SVG
│   ├── flashcards.js, plans.js, dashboard.js, info.js, ui.js
├── data/                   todo o conteúdo, em JSON
├── assets/                 fontes (IBM Plex, licença OFL) e ícone
├── scripts/validate-data.js   validador dos JSON (Node.js, sem dependências)
├── tools/autoria/          opcional: fontes em texto e gerador dos JSON (Python)
├── tools/testes/e2e.mjs    opcional: teste funcional em navegador (Playwright)
└── docs/                   metodologia, fontes e relatório de validação
```

O conteúdo fica separado da lógica: para mudar questões, módulos ou materiais, altera-se apenas `data/` (ou as fontes em `tools/autoria/src/`).

## Como ampliar o conteúdo

Há dois caminhos. Escolha um e mantenha-o, para não ter duas versões do conteúdo.

**1. Pelas fontes de autoria (recomendado).** Os arquivos em `tools/autoria/src/` usam um formato de texto simples. O gerador numera as questões, distribui o gabarito entre A, B, C e D, confere os cálculos, liga materiais e módulos e monta os simulados.

```bash
python3 tools/autoria/build.py -v     # gera data/*.json e mostra o total por assunto
node scripts/validate-data.js         # confere a integridade
```

O formato de cada arquivo está descrito em [`docs/methodology.md`](docs/methodology.md) e no cabeçalho de `tools/autoria/build.py`. Python é usado só nessa etapa de autoria; o site publicado não depende dele.

**2. Direto nos JSON.** Edite `data/questions.json` e os demais arquivos seguindo os campos existentes e rode `node scripts/validate-data.js`. Nesse caso, não execute mais o `build.py`, pois ele sobrescreve os JSON.

Regras de conteúdo que o projeto segue, e que vale manter:

- Não apresentar questão inédita ou reconstruída como questão oficial de empresa.
- Não registrar resposta de candidato como gabarito sem conferir na fonte.
- Citar apenas fontes que foram abertas; não inventar título, seção, página ou minutagem.
- Colocar em `pendente` o que não pôde ser confirmado. Questões pendentes ficam fora dos simulados e das estatísticas.
- Apontar para o endereço original dos materiais, sem redistribuir arquivos protegidos.

## Testes

```bash
node scripts/validate-data.js                 # integridade dos dados
npm i playwright && node tools/testes/e2e.mjs # teste funcional (87 verificações)
```

O teste funcional sobe um servidor HTTP temporário, abre o portal em subdiretório e percorre rotas, sessão de questões, simulado, flashcards, planos, exportação e importação, tema escuro e telas de celular e tablet. O que foi e o que não foi testado está no relatório de validação.

## Créditos e licenças

- Fontes tipográficas IBM Plex Sans e IBM Plex Mono, sob SIL Open Font License 1.1 (`assets/fonts/OFL-LICENSE.txt`).
- Os materiais da biblioteca pertencem aos respectivos autores e são apenas referenciados por link.
- As questões, os módulos e os diagramas foram elaborados para este projeto com apoio de IA e revisados contra as fontes indicadas em cada item. A data de validação do conteúdo é 13/12/2026.
