# Apont.AI — Documento de Design e UX

> **Escopo:** este documento descreve **somente** o design visual, a interface e a experiência de uso do aplicativo Apont.AI (Angelis Gerenciamento de Obras). Não trata de arquitetura, backend, regras de negócio, segurança ou pipeline — exceto quando um desses fatores molda diretamente a UX (ex.: estado offline, bloqueio por teste encerrado, versão web sem instalador).
>
> **Público:** outras IAs (e pessoas) que precisam analisar, criticar ou evoluir o design sem precisar ler o código-fonte antes. Fatos abaixo foram extraídos dos fragmentos em `src/`, da landing em `docs/index.html` e do shell desktop em `electron/main.js`.
>
> **Versão de referência:** v1.8.1, build 82. **Idioma do produto:** português do Brasil (PT-BR). **Data-base:** 20/12/2026.

---

## 1. Visão geral do produto

- **Nome:** Apont.AI — *Gerenciamento de Obras*.
- **Proposta:** gestão de campo para empresas de obras/terraplenagem: lançamento de horas de máquinas, diárias de funcionários, refeições, RDO (Relatório Diário de Obra), transporte de material com tickets, manutenção, abastecimento e chegada/saída de equipamentos e materiais — com relatórios em PDF/impressão.
- **Plataformas:**
  - **Android** (APK/AAB, WebView Capacitor) — uso principal em campo, pensado para uma mão e para sol/poeira.
  - **Windows desktop** (Electron, janela 1440×900, mínima 960×640, redimensionável, menu nativo do Windows removido).
  - **Web** (`apontaiapp.web.app`) — mesma interface; oculta o botão "Atualizar" e o item de menu correspondente (`body.sem-instalador`), pois não distribui instaláveis.
- **Modelo de uso:** multiempresa (cada empresa tem sua conta), com identidade visual própria (nome, logo, cidade e **cor de destaque**) aplicada ao app e aos relatórios.
- **Usuário-alvo:** encarregado/gestor de obra e operador de campo, muitas vezes em pé, com celular na mão, em ambiente com internet instável.

---

## 2. Princípios de design (inferidos das escolhas reais)

1. **Campo primeiro (mobile-first, toque grande):** controles com altura mínima de 48–50 px, fontes de entrada 16 px, botões de lista com 44×44 px (Lei de Fitts), navegação inferior ao alcance do polegar, safe areas de notch/gesture bar (`env(safe-area-inset-*)`).
2. **Claro, de alto contraste e "de canteiro":** fundo cinza-claro `#f4f5f8`, cartões brancos, azul institucional forte, títulos em caixa alta condensada (estilo de placa/relatório técnico), ícones e emojis grandes como âncoras visuais rápidas.
3. **Offline é o estado normal, não a exceção:** o app abre e lança sem rede; o estado de sincronização é sempre visível de forma discreta (ponto colorido no cabeçalho) e explicado por extenso na tela de Backup ("Offline — nada se perde").
4. **Cada lançamento é rápido e reversível:** formulário no topo, lista logo abaixo no mesmo cartão; exclusão sempre pede confirmação; exclusão só após diálogo próprio (sem `confirm()` nativo).
5. **Marca do cliente no centro:** logo e cor da empresa aparecem no cabeçalho, no hero da home e em todos os relatórios. Sem logo, um monograma com as iniciais da empresa é gerado automaticamente na cor de destaque. (A tela de login exibe apenas a marca Apont.AI.)
6. **Mensagens acionáveis em PT-BR coloquial:** erros dizem o que fazer ("Sem internet — conecte-se para entrar", "E-mail não encontrado. Crie uma conta da empresa: toque em "Criar conta da empresa" aqui embaixo.").
7. **Sem jargão técnico na interface:** "nuvem", "salvo automaticamente", "no aparelho", "relatório", "obra".

---

## 3. Identidade visual

### 3.1 Marca Apont.AI

- Logotipo do app: usado no ícone do launcher Android (mipmaps) e splash; na interface, o nome aparece no título do cabeçalho (`Apont.AI` em Barlow Condensed, caixa alta, letter-spacing 2 px) e nos títulos de login.
- Sem logo de empresa configurado, o app exibe **monograma**: iniciais (primeira letra das duas primeiras palavras significativas, ignorando `de/da/do/ltda/me/sa...`) em branco sobre a cor de destaque, com raio 10 px (cabeçalho) ou 14 px (hero).

### 3.2 Identidade dinâmica da empresa

Configurada em **Minha empresa** (`src/13-perfil.html`):

- **Nome/razão social** (obrigatório, mín. 3 letras), CNPJ/CPF, telefone/e-mail, cidade/UF.
- **Logotipo:** upload PNG/JPG, redimensionado para até 256 px no maior lado e convertido para JPEG 85%; preview 72×72 px; aparece com 38 px no cabeçalho e 72 px no hero da home; nos relatórios, 34–36 px.
- **Cor de destaque:** 6 presets + seletor de cor livre:
  | Preset | Hex | Nome |
  |---|---|---|
  | Azul empresarial (padrão) | `#1a3a8a` | Azul empresarial |
  | Verde obra | `#15803d` | Verde obra |
  | Âmbar | `#92400e` | Âmbar |
  | Roxo | `#6d28d9` | Roxo |
  | Vinho | `#9f1239` | Vinho |
  | Grafite | `#1f2937` | Grafite |
- A cor escolhida sobrescreve em tempo de execução `--red` e `--bluB` (as duas variáveis de destaque), afetando cabeçalho, botões primários, abas ativas, títulos `.st`, ícones e os relatórios.

### 3.3 Relação com a landing page

A **landing** (`docs/index.html`, `angelis-gerenciamento.web.app`) tem identidade **própria e distinta** do app:

| | App | Landing |
|---|---|---|
| Tema | Claro, fixo | Escuro por padrão + alternador claro (`data-theme="light"`) |
| Paleta | Azul institucional `#1a3a8a` / `#2550cc` + cinzas | Petróleo `#081c24` / `#0b2a35` + laranja `#ff9f43` |
| Fontes | Barlow + Barlow Condensed (Google Fonts) | Poppins (títulos) + Inter (texto) |
| Raio base | 12 px | 18 px |
| Largura máx. | 1440 px (1600 px ≥1100 px) | 1180 px |

A divergência é visível (parecem dois produtos). É uma decisão estética existente; ver §13.

---

## 4. Design tokens do app

Definidos em `:root` dentro de `src/01-head.html`. Observação importante para quem lê o CSS: **os nomes são legados** — `--red` é na verdade o **azul institucional** (cor de destaque), não vermelho.

### 4.1 Cores

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#f4f5f8` | Fundo geral (cinza-azulado claro) |
| `--s1` | `#ffffff` | Superfície de cartões, cabeçalho, modais |
| `--s2` | `#f0f2f6` | Campos de formulário, itens de lista, fundos suaves |
| `--s3` | `#e7eaf1` | Cabeçalhos de cards, rodapé de tabela, hover/pressed |
| `--br` | `#dde1ea` | Bordas e divisores (1–1,5 px) |
| `--red` | `#1a3a8a` | **Cor de destaque padrão** (sobrescrita pelo perfil): títulos, botões primários, abas ativas, foco de campo |
| `--redL` | `rgba(26,58,138,.10)` | Fundo tênue do destaque (chips, badges, itens ativos) |
| `--blu` | `#0f1f4a` | Azul profundo (gradiente de sincronização, estados pressed) |
| `--bluB` | `#2550cc` | Azul vivo (links, ações secundárias, números, foco acessível) |
| `--bluL` | `rgba(37,80,204,.10)` | Fundo tênue do azul vivo (info boxes, badge "em breve") |
| `--tx` | `#1c2230` | Texto principal |
| `--mu` | `#5d6781` | Texto secundário/rótulos |
| `--ok` | `#16a34a` | Sucesso, ativo, sincronizado, refeição/almoço |
| `--okL` | `rgba(22,163,74,.12)` | Fundo de sucesso |
| `--er` | `#c41c1c` | Erro, exclusão, fechar, perigo |
| `--warn` | `#b45309` | Aviso, transporte, teste em andamento, janta |
| `--warnL` | `rgba(245,158,11,.13)` | Fundo de aviso |

Cores adicionais fora dos tokens: verde de WhatsApp `#25d366` (CTA de contato no login/perfil), `#15803d` (RDO/verde escuro em abas e seletores), `#1a3a8a` fixo na barra do relatório, `#4ade80` (ponto de sincronização na faixa de backup), `#e6a700` / `#d35400` / `#7b8794` (estados de sincronização: pendente, offline, local).

### 4.2 Tipografia

- **Títulos, rótulos de ação e números de destaque:** `'Barlow Condensed'` (Google Fonts, pesos 600/700/800), sempre em `text-transform: uppercase`, com letter-spacing de 0,5–2,5 px. Transmite caixa de ferramenta / placa de obra.
- **Texto corrido, formulários, menus:** `'Barlow'` (pesos 400/500/600).
- **Relatórios impressos:** `Arial, Helvetica, sans-serif` (10,5 px base, A4) — independente das fontes web.
- **Landing:** Poppins + Inter.
- Escala típica no app:

| Elemento | Fonte | Tamanho / peso / tracking |
|---|---|---|
| Título de tela (`.st`) | Barlow Condensed | 26 px / 800 / 2 px, com `<em>` na cor de destaque |
| Título do cabeçalho (`.hdr-title`) | Barlow Condensed | 20 px / 800 / 2 px |
| Nome do módulo no card | Barlow Condensed | 18 px / 800 / 1,5 px |
| Título de card (`.ct`) | Barlow Condensed | 13 px / 700 / 1 px + linha horizontal até o fim |
| Título de modal | Barlow Condensed | 18–20 px / 800 / 1–1,5 px, cor de destaque |
| Abas / botões / badges | Barlow Condensed | 11–15 px / 700–800 / 0,6–1,5 px |
| Corpo / inputs | Barlow | 13–16 px / 400–600 |
| Rótulo de campo / subtítulo | Barlow | 10–12 px / 600, caixa alta em labels |

### 4.3 Espaçamento, raios, sombras

- **Raios:** `--r: 12px` (cartões), 16 px (cards de módulo, modais, `gh-modal-box`), 8 px (inputs, botões, selects, itens de lista, chips de segmento), 10 px (faixa de backup, cards de resumo, swatches), 20 px (pílulas/badges), 6 px (tags pequenas, dropdown de menu).
- **Espaçamento:** padding de `.card` 16 px; margem inferior entre cartões 14 px; `gap` de grids 8–12 px; padding lateral de tela 16 px no mobile e `clamp(24px, 4vw, 56px)` no desktop.
- **Sombras:** mínimas. Apenas `#desktop-menu` (`0 2px 6px`), dropdowns (`0 12px 30px rgba(15,31,74,.18)`), monograma (`0 2px 8px`), `.gh-modal-box` (`0 20px 60px rgba(0,0,0,.3)`) e barra de relatório (`0 2px 8px`). O restante usa bordas de 1 px.
- **Camadas (z-index):** `mod-bnav` 40, `desktop-menu` 45, `app-header` 50, `toast` 99, `modal-bg` 200, `gh-modal-bg` 500, `#relatorio-overlay` 9999.
- **Fade de tela:** `fadeIn .22s` (opacidade + `translateY(8px)`); modais `slideUp .22s`; ponto de sincronização pisca em ciclo de 2 s; ícone "em breve" flutua em 3 s.

### 4.4 Breakpoints e layout responsivo

| Faixa | Comportamento |
|---|---|
| **< 700 px (mobile/APK)** | Coluna única; `modules-grid` em flex column; **barra de navegação inferior** (`mod-bnav`, 64 px `--bnav` + safe-area) dentro de cada módulo; abas de topo ocultas; tabelas ocultas e substituídas por **cartões** (`.rel-cards`, `.seq-list-mobile`); modais viram *bottom sheets*; toasts ocupam a largura toda acima da barra inferior; botão "Atualizar" fica só com o ícone ↻ (< 430 px). |
| **≥ 700 px (tablet/desktop)** | Aparece o **menu superior** `#desktop-menu` (Arquivo / Módulos / Ajuda); abas `.topnav` visíveis; grade de módulos em **3 colunas**; conteúdo centralizado com largura máxima **1440 px**; modais centralizados (largura 90%, máx. 540 px); toast fixo no canto inferior direito (320 px); `sums` em 4 colunas; seletor de colunas do relatório em 3 colunas. |
| **≥ 1100 px** | Conteúdo até **1600 px**. |
| **Electron** | Janela 1440×900, mínima 960×640; sempre na faixa desktop. |

- Cabeçalho (`#app-header`): fixo no topo (`position: sticky`), fundo branco, **borda inferior de 3 px na cor de destaque**, padding superior somado a `env(safe-area-inset-top)`. Contém: logo da empresa (38 px) → título + subtítulo → espaçador → indicador ao vivo de sincronização (ponto + "DB") → botão "↻ Atualizar" (oculto na web) → botão "Fechar" (ícone de saída + rótulo; fundo vermelho tênue, vira vermelho cheio no toque). Nas telas de módulo, um botão "‹ Início" (`.btn-back`) é **injetado dinamicamente** à esquerda do cabeçalho e removido na home.
- Subtítulo do cabeçalho: na home mostra a razão social da empresa; nos módulos mostra a descrição fixa da tela (tabela `HDRS` em `src/31-script-core.html`).

---

## 5. Arquitetura de informação e mapa de telas

```
Login / Criar conta (screen-login)
   └─ (autenticado) → Home (screen-home)  [tela inicial padrão]
        ├─ Busca global de funções
        ├─ Módulos "No dia a dia da obra"
        │    ├─ Lançamentos de Máquinas  (screen-maquinas)  — 5 abas
        │    ├─ RDO – Diário de Obra     (screen-rdo)       — 2 abas
        │    ├─ Transporte de Material   (screen-transporte)— 4 abas
        │    ├─ Controle de Refeições    (screen-refeicao)  — 3 abas
        │    └─ Controle de Funcionários (screen-funcctrl)  — 4 abas
        ├─ Módulos "Configuração"
        │    ├─ Cadastros Gerais         (screen-cadastros) — 3 abas
        │    ├─ Minha empresa            (screen-perfil)    — sem abas
        │    └─ Suporte (MASTER)         (screen-suporte)   — sem abas, só criador
        ├─ Backup & dados (tira clicável) → (screen-backup)
        └─ Ajuda / Sobre (versão instalada, apenas informativo)
```

- **Telas de módulo** (`screens`): sempre têm o mesmo esqueleto — cabeçalho global (com "‹ Início") → abas no topo (desktop) → área rolável (`.mod-scroll`) → abas na parte inferior (mobile, `.mod-bnav`). Exceção: `Suporte (MASTER)` aparece apenas para o criador do sistema (card e item de menu ocultos por padrão).
- **Abas por módulo:**

| Módulo | Abas |
|---|---|
| Cadastros Gerais | Equipamentos · Obras · Atividades |
| Lançamentos de Máquinas | Lançamento · Relatório · Abastecimento · Manutenção · Cheg./Saída Equip. |
| Controle de Funcionários | Cadastro · Diária · Diária Máq. · Relatório |
| Controle de Refeições | Restaurante · Lançamento · Relatório |
| RDO | Lançamento · Relatório |
| Transporte de Material | Origens · Lançamento · Chegada/Saída · Relatório |
| Minha empresa / Backup / Suporte | (sem abas) |

- **Lista de desejos "em breve"** da home foi removida: os cards atuais são todos de módulos ativos; a classe `.coming-soon` ainda existe no CSS como resíduo, sem uso na home.

### 5.1 Tela de Login / Criar conta (`src/02-login.html`)

- Layout centralizado verticalmente (`min-height:70vh`), largura máx. 420 px para o formulário.
- **Bloco institucional no topo (sempre visível):** título "Apont.AI" (34 px), subtítulo "Gerenciamento de Obras", parágrafo de proposta, **3 mini-cards de benefício** (📶 Funciona offline · 🧰 Tudo em um app · 🏢 Sua marca; `flex:1 1 150px`, máx. 220 px cada), **card de oferta** com borda de 2 px na cor de destaque ("R$ 99/mês", "por empresa · usuários ilimitados · sem fidelidade", "🎁 Teste grátis por 15 dias — sem cartão", botão verde `#25d366` "💬 Falar no WhatsApp"), e um link-âncora "↓ Já quero testar — a conta se cria logo abaixo" que foca o campo de e-mail.
- **Card de login:** título, subtítulo, descrição ("Cada empresa tem dados privados…"), campos *E-mail da empresa* (`type=email`, `autocomplete=email`) e *Senha* (`autocomplete=current-password`, placeholder "mínimo 6 caracteres"), botão primário "Entrar" (largura total), botão fantasma "Esqueci minha senha", alternador "Ainda não tem conta? **Criar conta da empresa**", e área de erro (`.login-erro`, vermelha, centralizada, `min-height:18px`).
- **Modo criar conta:** alterna o botão principal para "Criar conta da empresa", oculta "Esqueci minha senha", troca o texto do alternador para "Já tenho conta — entrar" e o placeholder da senha para "mínimo 6 caracteres".
- Erros de autenticação são traduzidos para mensagens acionáveis (`authMensagemErro`): 9 códigos mapeados.
- **Pós-login:** primeira conta de uma empresa → abre automaticamente **Minha empresa** com toast "Conta criada! Personalize a identidade da sua empresa: nome, logo e cor."; contas existentes → vão para a home com toast de boas-vindas.
- Sem autenticação, o body recebe `.sem-auth` e esconde abas, menus e botões de voltar.

### 5.2 Home (`src/03-home.html`)

Ordem vertical (fundo branco):

1. **Hero:** logo/monograma 72 px, nome da empresa em destaque (22 px, condensado, caixa alta), cidade com 📍 (12 px, caixa alta), descrição curta do sistema (13 px, máx. 300 px no mobile / 620 px no desktop).
2. **Cartão de busca:** input `🔎 Buscar função... (ex: chegada de máquina)`; ao digitar, lista resultados abaixo no mesmo cartão.
3. **Divisor "Módulos"** (linha com rótulo em caixa alta entre dois traços).
4. **Grade de módulos** com subtítulos `No dia a dia da obra` (5 cards) e `Configuração` (2 cards + Suporte MASTER quando aplicável). Card de módulo:
   - faixa superior de 80 px com **gradiente escuro por módulo** + textura de listras diagonais sutil e emoji grande (36 px) centralizado:
     - Máquinas: azul-marinho (`#08142e → #0d1f4a`), ícone ⚙️
     - Funcionários: azul-noite (`#081020 → #0d1a3a`), ícone 👷
     - Cadastros/Perfil/Suporte: âmbar escuro (`#2b2008 → #4a3a14`), ícones 🗂️ / 🏢 / 🛠️ (Suporte com `hue-rotate(140deg)`)
     - RDO: verde escuro (`#0d2b0d → #14401a`), ícone 🚛
     - Refeições: verde (`#0d2e14 → #1a5c28`), ícone 🍽️
     - Transporte: marrom (`#1a0d00 → #3d1f00`), ícone 🏗️
   - nome (18 px, cor semântica por módulo: destaque, azul, verde, âmbar), descrição de 1–2 linhas, rodapé com status "● Ativo" (ou "● Perfil"/"● MASTER") à esquerda e botão "Acessar →" preenchido na cor de destaque à direita.
   - card inteiro é clicável (`onclick`), com `:active { transform: scale(.98) }`; o botão interno faz `stopPropagation` e tem `aria-label` ("Acessar módulo …").
   - mobile: 1 coluna; ≥700 px: 3 colunas.
5. **Divisor "Backup & dados"** + **tira de backup** (`bkp-strip`): ☁️ + "Tudo salvo automaticamente na nuvem" + "Cópias de segurança, baixar ou restaurar arquivo .json" + "Abrir ›"; `role="button"`, `tabindex="0"`, `aria-label`.
6. **Divisor "Ajuda / Sobre"** + cartão com versão instalada (`rev X · build N`) e orientação "Informe essa identificação ao solicitar suporte".

**Busca global:** índice estático de 19 atalhos (`SEARCH_INDEX`) que combinam rótulo, descrição e palavras-chave; normaliza acentos; cada resultado é um item com título, descrição e chevron; o clique abre o módulo e, quando houver, a aba correspondente. Estado vazio: "🔎 Nenhuma função encontrada".

### 5.3 Minha empresa (`src/13-perfil.html`)

- **Banner de teste** no topo (`role="status"`, `aria-live="polite"`): ícone ⏱ + texto dinâmico + **barra de progresso de 3 px** na base (`#trial-bar`), que representa o consumido (pior entre dias e registros). Estados: padrão (âmbar, `warnL`), `.warn` (vermelho, teste encerrado/assinatura suspensa), `.ok` (verde, MASTER/assinatura ativa). Textos: "Teste grátis: restam N dia(s) · X/Y registros", "Teste encerrado — fale com o criador do sistema para liberar a empresa", "Assinatura suspensa — …", "Assinatura ativa — todos os módulos liberados", "Perfil MASTER (criador do sistema) — sem limite de teste".
- **Aviso contextual** (`pf-aviso`, caixa âmbar): primeiro acesso (convite para personalizar nome/logo/cor), teste encerrado/suspenso, ou "restam ≤ 3 dias" com registros restantes.
- **Cartão "🏢 Dados da sua empresa":** nome*, CNPJ/CPF, telefone/e-mail, logotipo (preview 72 px + "🖼️ Escolher imagem" + "Remover", dica de formato), cidade/UF, cor de destaque (6 amostras 34×34 px com anel de seleção + seletor livre com borda tracejada), botão "Salvar dados da empresa".
- **Cartão "👤 Sua conta":** resumo textual da conta e do estado do teste (`pf-info`), atalho "💾 Backup & dados", "🚪 Sair da conta" (pede confirmação) e "🗑️ Excluir minha conta e dados" (borda/rótulo em vermelho, confirmação em diálogo próprio + possível prompt de senha).
- **Cartão "💎 Planos e valores":** "15 dias grátis… depois R$ 99/mês com todos os módulos liberados" + botão "💬 Falar sobre o plano" (WhatsApp).

### 5.4 Backup & dados (`src/14-backup.html`)

- **Faixa de sincronização** em gradiente azul (`--blu → --bluB`), com ponto luminoso colorido por estado e dois textos (título + explicação): "Salvando na nuvem ✓", "Salvando na nuvem… (N alteração(ões))", "Offline — nada se perde", "Conectando na nuvem…", "Somente no aparelho".
- **Grade de contadores** (3 colunas × 2 linhas): registros, equipamentos, lançamentos, funcionários, diárias, obras.
- **Cartão de cópias de segurança:** dois blocos explicativos (☁️ Nuvem — automático; 📱 No aparelho (APK)) com linha de estado em verde; botões "⬇️ Baixar backup (.json)" (azul), "⬆️ Restaurar de um arquivo .json" (fantasma), "📱 Salvar cópia no aparelho agora" (oculto no que não se aplica); nota de rodapé alertando que restaurar substitui os dados atuais.

### 5.5 Suporte — MASTER (`src/14-suporte.html`)

Painel administrativo do criador: cartão "⏳ Regras do teste (todas as empresas)" com campos numéricos (dias, máx. registros) e botão "💾 Salvar limites"; cartão de instrução + "↻ Recarregar lista"; lista de empresas. Visual idêntico aos demais cartões (sem tratamento "admin" distinto).

### 5.6 Módulos de lançamento (estrutura comum)

Todos seguem o padrão **"formulário em cartão + lista de registros em cartão abaixo"**, com abas para separar lançamento, relatório e cadastros auxiliares:

- **Cabeçalho de seção** (`.sh`): título grande com uma palavra em `<em>` (cor de destaque) — ex.: "Lançamento *Diário*", "Relatório *da Frota*", "Cadastro de *Equipamentos*" — e subtítulo explicativo de uma linha.
- **Cartões de formulário** com título `.ct` ("➕ Novo Equipamento", "🕒 Horários", "🚛 Viagens"), agrupando campos relacionados.
- **Campos:** `.fg` (coluna: label pequena em caixa alta + controle + dica opcional `.field-hint`). Obrigatórios marcados com `*` no label → automaticamente label em destaque + borda esquerda de 3 px no campo (`destacarCamposObrigatorios`).
- **Seletores segmentados:**
  - `.mode-toggle` / `.mode-btn` (pílulas retangulares dentro de uma caixa): escolha do modo de lançamento (ex.: Normal / Fracionado; Caminhão-pipa; tipo de refeição) — ativo com fundo na cor de destaque e texto branco.
  - `.seg` / `.seg-btn` (botões lado a lado): Saída/Chegada, tipo de relatório — ativo com borda e fundo azuis.
  - `.rdo-tempo-btn`: chips arredondados (20 px) para período/tempo no RDO, ativo verde `#15803d`.
- **Seções colapsáveis do RDO** (`.rdo-sec-head` + `.rdo-sec-badge` com contagem + chevron ▾ + `.rdo-sec-body`): reduzem a densidade do formulário diário.
- **Resumos:** `.info-resumo` (caixa azul-clara com pares rótulo/valor `.ii` — usada nos cartões de manutenção, abastecimento, movimentação), `.sums`/`.sc` (grade de indicadores 2 colunas no mobile, 4 no desktop: rótulo 9 px + valor 22 px condensado colorido), `.tgrid`/`.tc` nos relatórios.
- **Listas:** `.eqlist`/`.eqitem` (linha com nome, subtítulo, obra e ações), `.dia-card` (cartão com faixa lateral de 4 px — azul para pendente, verde para pago — avatar circular com iniciais 42 px, nome, metadados e ações), `.rel-card` (detalhe do lançamento), `.transp-item` (ticket com número em destaque, rota, pesos), `.ref-lan-item` (data, tipo almoço/janta em chip colorido, quantidade, total).
- **Ações por registro:** editar (`✎ Editar`, fundo azul tênue) e excluir (`✕ Excluir`, contorno vermelho); nas listas `.eqlist` e `.dia-actions`, botões garantem 44×44 px. Edições abrem **modais** (bottom sheet no mobile) em vez de rolar de volta ao formulário, exceto movimentação de material, que preenche o próprio formulário e mostra indicador de edição + rolagem até o campo.
- **Vazio:** `.empty` centralizado com emoji grande a 35% de opacidade e frase contextual ("Nenhum equipamento cadastrado", "Nenhuma manutenção registrada para este equipamento").
- **Relatórios em tela:** cartões de resumo (`.sums`, `.ref-totais`, `.transp-totais` com valor 26 px condensado na cor semântica), filtros de período/obra/equipamento, seleção de colunas com presets (Todos, Nenhum, Horas, Resumido) e grade de checkboxes `.col-chk` (ativo com borda/fundo de destaque). Mobile exibe **cartões** (`.rel-cards`); desktop exibe **tabela** (`thead` em Barlow Condensed 11 px caixa alta, linhas zebradas no hover, `tfoot` com fundo `--s3` e borda superior de 2 px na cor de destaque, totais em 15 px/900).
- **Transporte** inclui ainda um modal de **leitura de ticket por foto** (`#ocr-modal`, `.gh-modal-bg`): título "📷 Ler ticket por foto", subtítulo com `role="status" aria-live="polite"`, área de progresso com linhas (spinner giratório, ✓ verde, ✕ vermelho).
- **RDO** salva rascunho automático do formulário e, ao reabrir, mostra um cartão de aviso âmbar "📝 Rascunho local encontrado" com obra/data/estado e os botões "Continuar" (restaura) e "Descartar".
- **Botões de relatório** com `📊 Relatório` dentro dos cartões de cadastro e filtros com "🖨️ Imprimir"/"Gerar relatório" abrem a visualização em overlay.

### 5.7 Overlays

- **Visualizador de relatório (`#relatorio-overlay`, `src/41-relatorio.html`):** tela cheia branca sobre tudo (z-index 9999). Barra superior azul fixa `#1a3a8a` com "📊 Relatório" (Barlow Condensed, caixa alta) e dois botões: "🖨️ Imprimir" (branco sobre azul) e "✕ Fechar" (vermelho `#c41c1c` sobre branco). Conteúdo em `<iframe sandbox>` com o HTML do relatório; CSS de impressão injetado evita quebrar linhas de tabela e repete cabeçalhos.
- **Modais de edição/finalização (`.modal-bg`):** fundo `rgba(0,0,0,.45)`, **bottom sheet** no mobile (`align-items:flex-end`, raio superior 16 px, largura total, máx. 540 px, altura máx. 90vh, rolagem interna, padding inferior com safe-area) e **diálogo central** ≥700 px (raio 16 px, largura 90%). Título condensado na cor de destaque com botão ✕ à direita. Todos declaram `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-hidden` e `data-close`.
- **Diálogo de confirmação próprio (`confirmarAcao`):** modal dinâmico com o mesmo visual do app, criado sob demanda e retornando Promise. Título automático pela ação ("Confirmar exclusão", "Sair da conta", "Importar backup" ou "Confirmação"). Botão de ação: vermelho contornado (`btn-er`) para ações destrutivas; verde (`btn-ok`) para sair/confirmar/importar. Botão cancelar compacto "✕" (cinza fantasma). Foco vai para o botão de confirmação; Enter confirma, Esc cancela; clique no fundo escuro cancela. Substituiu o `confirm()` nativo em todos os fluxos destrutivos (≈26 chamadas em 10 arquivos).
- **Modal de atualização (`.gh-modal-bg`):** cartão central (máx. 400 px, padding 24 px, raio 16 px, sombra profunda) com título, subtítulo, caixa de progresso (`.gh-progress`, fundo `--s2`, borda, linhas com spinner/✓/✕) — usado para download/instalação de atualização e leitura OCR.

### 5.8 Relatórios impressos (kit visual `relKitCSS`)

- Página **A4** (retrato ou paisagem conforme o relatório), margens 10 mm × 9 mm via `@page`.
- Tipografia Arial 10,5 px, texto `#16213a` sobre branco — visualizador neutro de documento.
- **Cor de acento** = cor de destaque da empresa (`--relc`): barra inferior do cabeçalho (3 px), nome da empresa, títulos de seção, destaques de obra.
- Cabeçalho: logo/monograma (34 px) + nome da empresa em maiúsculas + subtítulo do relatório à esquerda; bloco de emissão (data/hora, contagem) à direita.
- Caixa de identificação (`.ibox`) em grade de 2 colunas com rótulos de 8,5 px e valores 11,5 px.
- Cartões de totais (`.tgrid`/`.tc`), tabelas com cabeçalho `#31415f` (texto branco), linhas zebradas `#f8fafd`, rodapé de totais na mesma cor do cabeçalho com totais em rosa-claro/verde-claro, rodapé com nome da empresa + cidade + carimbo de geração.
- Regras de impressão: `tr { page-break-inside: avoid }`, `thead` repetido, títulos de seção nunca órfãos.

---

## 6. Padrões de interação e fluxos

### 6.1 Navegação

- **Um único nível de profundidade:** Home → Módulo (abas internas). Não há sub-telas empilhadas; o retorno é sempre "‹ Início" no cabeçalho ou "Início" na barra inferior.
- Troca de tela sem roteador/URL: a `.screen` ativa recebe `.active` e animação `fadeIn`; a rolagem de cada módulo volta ao topo ao abrir. A barra de rolagem fica no contêiner `.mod-scroll`, não no documento.
- **Abas sincronizadas em dois lugares:** no desktop `.topnav` (topo) e no mobile `.mod-bnav` (rodapé). A função `_ativarAba` atualiza simultaneamente painel, botões ativos e `aria-selected` nos dois conjuntos, evitando dessincronização. Na barra mobile, alguns módulos incluem um botão "Início" como primeira posição (máquinas, RDO, transporte); em outros, o retorno é só pelo cabeçalho/botão físico.
- **Desktop:** menu superior com três menus suspensos (Arquivo, Módulos, Ajuda) e setas `aria-expanded`; clicar fora fecha. "Ajuda" exibe versão/build instalada (`role="note"`).
- **Login:** a tela de login substitui o app inteiro; não há navegação visível sem conta (`.sem-auth` oculta abas/menus/voltar).

### 6.2 Feedback e estados de sistema

| Estado | Representação |
|---|---|
| **Sucesso** | Toast verde centralizado/inferior com frase no passado ("Conta criada! …", "Manutenção concluída — tempo parado: 2h 15min", "Dados da empresa salvos e sincronizados!"), 3,2 s, `role="status"`. |
| **Erro / validação** | Toast vermelho (`role="alert"`) com instrução direta ("Selecione equipamento, data e hora!", "Informe o total abastecido (litros)!"), ou texto `.login-erro` no login. Campos obrigatórios ganham borda esquerda de destaque. |
| **Sincronização** | Ponto colorido no cabeçalho com `title`/`aria-label` descritivo; na tela Backup, faixa azul com título + explicação + contadores + linha de estado textual. Cores: verde (sincronizado), amarelo (pendente/conectando), laranja (offline), cinza (somente no aparelho). |
| **Carregamento** | Sem skeletons: telas renderizam com dados locais imediatamente (espera máxima de 2,5 s pela nuvem antes de renderizar a home); spinners aparecem só em progresso de atualização/OCR. |
| **Vazio** | `.empty` com emoji + frase; sem gráficos. |
| **Teste/assinatura** | Banner + barra de progresso em Minha empresa; ao tentar abrir módulo de dados bloqueado, toast vermelho explicativo e retorno forçado à home; Backup continua acessível. |
| **Offline** | Estado normal; status "Offline — nada se perde" e sincronização automática ao voltar. Botões de sincronização não bloqueiam. |

### 6.3 Ações destrutivas e confirmação

- Excluir lançamentos, cadastros, contas, sair, importar backup ou reabrir manutenção → sempre `confirmarAcao(texto)`, com texto explicando consequência ("EXCLUIR CONTA? Todos os dados da sua empresa na nuvem e neste aparelho serão apagados. Essa ação não pode ser desfeita.").
- Exclusão de conta pode exigir reautenticação; nesse caso usa `prompt()` nativo para pedir a senha (pendência conhecida — ver §11).

### 6.4 Backup e restauração

- Exportação: pergunta (via `prompt()` nativo) se quer proteger com senha; em branco → `.json` legível; com senha → `.json.enc` criptografado; toast confirma e lista contagens.
- Importação: restauração substitui os dados atuais após confirmação própria; mensagens de erro acionáveis para arquivo inválido/criptografado.
- Cópia local automática no APK a cada alteração, sem ação do usuário (mencionada na tela Backup).

### 6.5 Atualização do app

- Botão "↻ Atualizar" no cabeçalho (apenas APK/desktop; oculto na web) e item no menu Ajuda/Arquivo. Estado ocupado (`busy`): opacidade reduzida e sem cliques. O progresso aparece no modal `.gh-modal-bg` com etapas. No Windows, download/instalação é feita pelo shell (reinício); no APK, instalação do pacote; em instalação vinda da Play Store, o botão abre a listagem da loja (mudança de comportamento transparente para o usuário).

---

## 7. Microcopy e tom de voz

- **Idioma:** PT-BR, tratamento direto no imperativo ("Selecione…", "Informe…", "Escolha…"), sem "você" excessivo; "você" aparece em textos explicativos da home/login/backup.
- **Títulos de tela:** caixa alta condensada, com um realce em `<em>` colorido. Emojis abrem quase todos os títulos de cartão e botões ("➕ Novo Equipamento", "📋 Equipamentos Cadastrados", "🔧 Finalizar Manutenção", "💾 Salvar limites", "⬇️ Baixar backup (.json)").
- **Explicações curtas abaixo dos títulos:** subtítulos `.ss` em 12 px explicam o propósito da aba; textos de cartão explicam o "porquê" (ex.: "Estes dados preenchem automaticamente o cabeçalho do aplicativo, as telas e os relatórios impressos.").
- **Mensagens de erro:** dizem o que fazer, não só o que falhou. Ex.: "Sem internet — conecte-se para entrar."; "E-mail não encontrado. Crie uma conta da empresa: toque em "Criar conta da empresa" aqui embaixo."; "O arquivo .json inclui… Restaurar substitui os dados atuais… em caso de dúvida, fale com o criador do sistema."
- **Abrandamento de termos técnicos:** "nuvem" em vez de servidor/Firestore; "no aparelho" em vez de armazenamento local.
- **Placeholders de conteúdo ainda provisórios:** preço "R$ 99/mês", telefone WhatsApp `5531999999999`, textos legais da landing com CNPJ/DPO genéricos.

---

## 8. Acessibilidade (o que existe hoje)

- `<html lang="pt-BR">`; `viewport` com `viewport-fit=cover`; `theme-color #f4f5f8`.
- **Foco visível:** `:focus-visible` global com contorno azul `2.5px` (`--bluB`) e offset 2 px; inputs focam com borda de destaque e anel `0 0 0 3px var(--redL)`.
- **Modais acessíveis:** `abrirModalA11y`/`fecharModalA11y` focam o primeiro elemento focável, devolvem o foco ao fechamento, prendem o Tab dentro do modal, fecham com Esc e clique no backdrop (exceto modal de backup em andamento); o diálogo de confirmação é `role="dialog" aria-modal="true"`.
- **Abas ARIA:** `nav.topnav` recebe `role="tablist"`, botões `role="tab"` + `aria-selected`, painéis `role="tabpanel"`; setas ←/→ navegam e ativam abas. Na barra inferior mobile (`.mod-bnav`), os botões recebem os mesmos roles via JS, embora o contêiner `nav.mod-bnav` não seja marcado como `tablist` no código atual.
- **Regiões vivas:** toast (`role="status"`/`alert`, `aria-live="polite"`, `aria-atomic`), banner de teste (`role="status" aria-live="polite"`), faixa de sincronização do backup (`role="status"`), subtítulo do OCR (`role="status" aria-live="polite"`).
- **Rótulos em ícones/botões:** `aria-label` em botões de fechar modal, fechar relatório, acessar módulo, swatches de cor; ícones decorativos de módulos com `aria-hidden="true"`; utilitário `.sr-only`.
- **Alvos de toque:** inputs/selects `min-height:48px`; botões principais `.btn` `min-height:50px`; `.bkp-btn` 46 px; botões em listas 44 px; porém `.btn-sm` fora de listas tem 36 px e vários links/ícones (fechar modal, chevron) são menores.
- **Teclado:** Enter em campos-chave dispara o cadastro; Enter no diálogo de confirmação confirma; Esc fecha modais; menus desktop são botões reais.
- **Preferência de movimento reduzido:** implementada **apenas na landing** (`prefers-reduced-motion`); o app ainda não a respeita.

---

## 9. Acessibilidade e consistência — lacunas observadas no código

(Além do backlog oficial, ver §11.)

1. **Hierarquia de títulos fraca:** o app tem apenas 6 tags de heading (`h1`–`h3`, quase todas em Minha empresa/Backup/Suporte e no relatório de refeições); os títulos de tela são `<div class="st">`, os de cartão são `<div class="ct">` e os modais usam `<div class="modal-title">`. Leitores de tela não percebem a estrutura.
2. **Emojis como ícones:** combinam-se emojis (dependentes de fonte do sistema, aparência variável entre Android/Windows) com ícones SVG de linha (abas, botão voltar, seta de "Acessar"). Não há biblioteca de ícones unificada.
3. **Contraste de texto esmaecido:** `--mu #5d6781` sobre `--s2 #f0f2f6` e textos de 9–11 px (rótulos `.sl`, `.seq-l`, `.bkp-count span`, dicas) tendem a ficar abaixo de WCAG AA.
4. **Nomes legados no CSS** (`--red` azul, `.btn-red` azul, `--blu`/`--bluB` azuis) e várias cores hard-coded em HTML/JS (`#15803d`, `#a01818`, `#1a5c28`, `#b45309`), o que dificulta temas.
5. **`.btn-red:active` / `.btn-acc:active`** usam `#a01818` (vermelho escuro) mesmo com o botão em azul — o estado pressionado muda de matiz.
6. **Estilos inline extensos** nos fragmentos HTML (margens, cores, tamanhos) e estilos de componentes espalhados pelos JS de renderização (cartões de manutenção, abastecimento, movimentação, refeições) — o design system vive em `01-head.html`, mas não é aplicado com consistência total.
7. **`.cad-scroll`** (usado em Minha empresa, Backup e Suporte) não tem regra CSS própria, ao contrário de `.mod-scroll` (flex + rolagem); nessas telas a rolagem depende do documento, o que pode gerar diferença de comportamento e de posição do toast em relação aos módulos.
8. **Toast com z-index 99** fica atrás de modais (200/500) e do overlay de relatório (9999) — mensagens disparadas com modal aberto podem não ser vistas.
9. **Comentários e resíduos desatualizados:** o JS de `atualizarPerfilInfo` diz "Banner fixo no topo da home", mas o banner foi movido para Minha empresa; `.coming-soon` permanece sem uso; `.trial-banner` aparece duplicado no CSS; o card de valores foi retirado da home mas ainda é citado em `MELHORIAS_PENDENTES.md` (linha 116).
10. **`prompt()` nativo** ainda é usado em 4 fluxos (6 chamadas): proteger backup com senha, senha de backup criptografado na importação, senha para excluir conta, e valor/data/forma de pagamento no painel Suporte. Quebra o visual e o comportamento no WebView.
11. **Barra de ação fixa ausente:** em formulários longos (máquinas, RDO, transporte), o botão de salvar fica no meio/rodapé do formulário e exige rolagem.
12. **Sem rota/URL por tela:** o botão voltar físico do Android não tem tratamento dedicado no mapa de telas (depende do comportamento padrão do WebView); não há deep link para um módulo.
13. **Sem modo escuro no app**, embora a landing tenha alternador claro/escuro.
14. **Sem `prefers-reduced-motion` no app** (animações de fade, slide e piscar sempre ativas).

---

## 10. Shell desktop (Electron) e relação com o app

- Janela única `Apont.AI`, 1440×900, mínima 960×640, centralizada, redimensionável (`useContentSize: true`), barra de menu nativa removida (`Menu.setApplicationMenu(null)`), `autoHideMenuBar: true`.
- A UX desktop é entregue **pela própria interface web** em largura ≥700 px: menu superior próprio (`#desktop-menu`), abas no topo, grade de 3 colunas, tabelas em vez de cartões. Não há barra de título customizada nem tema nativo.
- Fecha pelo botão "Fechar" do cabeçalho (que faz backup local antes), por "Arquivo → Fechar aplicativo" ou pelo "X" da janela.
- Links externos são bloqueados (não abre janela); navegação fora de `file://` é impedida.

---

## 11. Landing page (`docs/index.html`) — resumo de design

- **Tema:** escuro por padrão, com alternância para claro via `html[data-theme="light"]` e botão `#temaBtn` (40×40 px, `aria-label="Alternar tema claro e escuro"`).
- **Paleta escura:** fundo `#081c24`, superfícies `rgba(255,255,255,.055)` / `.09`, linhas `rgba(230,245,250,.13)`, texto `#eef7f9`, texto suave `#a9c3cc`, destaque laranja `#ff9f43` / `#ffc46b`, sucesso `#4fd1a5`, erro `#ff7d7d`. **Clara:** fundo `#f2f6f8`, texto `#102a35`, destaque `#c2620a`.
- **Tipografia:** Poppins (títulos, line-height 1,14, letter-spacing −0,3 px) + Inter (texto, 1,65).
- **Layout:** largura máx. 1180 px; raio 18 px; sombra `0 18px 50px rgba(0,0,0,.35)`; scroll suave com `scroll-padding-top: 92px`.
- **Seções:** cabeçalho fixo com logo (SVG: quadrado petróleo + telhado laranja), navegação por âncoras, CTA "Já é cliente? Acessar ↗", CTA "Baixar"; hero com título "Sua obra no **controle total**", subtítulo, dois botões (Android/Windows), nota de teste grátis 15 dias e **mockup composto** (celular com KPIs e lista + janela desktop com tabela do RDO); faixa de números animados (4 / 100% / 3 / 15); módulos em abas/painéis; "Onde você estiver" (offline/nuvem); comparação Android × Desktop; selos de segurança; "Como começar" em 3 passos; download por plataforma; FAQ; contato; rodapé; modais legais (Termos, Privacidade/LGPD) com placeholders.
- **Movimento:** reveal on scroll (`IntersectionObserver`, `.reveal` → translateY 28 px + fade 0,68 s) e contadores animados; desativados com `prefers-reduced-motion: reduce`.
- **Acessibilidade:** skip-link "Pular para o conteúdo" (`.skip`), `:focus-visible` laranja 3 px, ARIA em abas e menu mobile, ícones SVG `aria-hidden`, `aria-expanded` no menu hambúrguer.
- **Divergência de marca:** ver §3.3 — a landing não compartilha tipografia, paleta, tema nem raios com o app.

---

## 12. Sistema visual em resumo (cheat-sheet para análise)

| Dimensão | Escolha atual |
|---|---|
| Tom visual | Utilitário, técnico, limpo, "placa de obra" em caixa alta condensada |
| Tema do app | Claro único; landing escura/clara |
| Cor primária | Azul `#1a3a8a`, personalizável por empresa (6 presets + livre) |
| Cor secundária | Azul vivo `#2550cc` para links/foco e informações |
| Semânticas | Verde sucesso, vermelho erro/perigo, âmbar aviso/teste/transporte |
| Fontes | Barlow + Barlow Condensed (app); Poppins + Inter (landing); Arial (relatórios) |
| Raio | 8 / 10 / 12 / 16 / 20 px |
| Densidade | Média-alta: muitos cartões e campos grandes no mobile; tabelas densas no desktop |
| Ícones | Emojis + SVG de linha (stroke 1,8–2,5) |
| Navegação | Home-hub → módulo com abas (topo no desktop, rodapé no mobile) |
| Feedback | Toasts (3,2 s), estados inline, diálogo de confirmação próprio, bottom sheets |
| Offline | Estado de primeira classe, visível mas não intrusivo |
| Personalização | Logo, nome, cidade e cor por empresa em app + relatórios |

---

## 13. Backlog de UX já registrado no projeto

De `MELHORIAS_PENDENTES.md` (seção "Cenário atual", build 81) — itens reconhecidos e ainda **não** implementados:

- Barra de ação fixa no rodapé dos formulários longos (alcance do polegar).
- Substituir `prompt()` nativo (pagamento no painel Suporte, senha de backup, senha de exclusão de conta) por diálogos próprios.
- Contraste do texto esmaecido (WCAG AA).
- Hierarquia de títulos para leitores de tela.
- Conteúdo provisório: número real de WhatsApp, preço definitivo, textos legais (Termos/LGPD) com placeholders.
- Ideias de conversão para a landing ainda não adotadas: card "Antes × Depois", calculadora de ROI, JSON-LD mais rico.

Itens de UX já aplicados (build 81, mantidos): diálogo de confirmação próprio, home agrupada em "No dia a dia da obra" e "Configuração", barra de progresso do teste, alvos de toque 44 px nas listas, mensagens de erro acionáveis (armazenamento/rede).

---

## 14. Onde cada parte do design vive no repositório

| Arquivo | Conteúdo de design/UX |
|---|---|
| `src/01-head.html` | Todo o design system do app: tokens CSS, componentes, breakpoints, cabeçalho, menu desktop, estilos de modais/toast/relatório, animações |
| `src/02-login.html` | Tela de login + bloco institucional/oferta |
| `src/03-home.html` | Home: hero, busca, grade de módulos, backup, Ajuda/Sobre |
| `src/04-cadastros.html` | Módulo Cadastros Gerais (abas e formulários) |
| `src/05-maquinas.html` | Módulo Máquinas (5 abas) + 4 modais de edição |
| `src/06-funcctrl.html` | Módulo Funcionários (4 abas) |
| `src/07-refeicao.html` | Módulo Refeições (3 abas) + modais |
| `src/08-rdo.html` | Módulo RDO (2 abas, seções colapsáveis) |
| `src/09-transporte.html` | Módulo Transporte (4 abas), modal OCR, elemento `#toast` |
| `src/13-perfil.html` | Minha empresa (banner de teste, identidade, conta, planos) |
| `src/14-backup.html` | Backup & dados |
| `src/14-suporte.html` | Painel Suporte (MASTER) |
| `src/41-relatorio.html` | Overlay do relatório e CSS de impressão |
| `src/31-script-core.html` | Navegação entre telas, `HDRS`, busca global, toast, diálogo de confirmação, acessibilidade de modais/abas, estado de sincronização, `relKitCSS` (kit de relatórios impressos) |
| `src/315-authperfil-js.html` | Fluxo de login, mensagens de erro, banner de teste, identidade da empresa na UI, templates de e-mail/WhatsApp |
| `src/32-*` a `src/38-*` | Renderização dinâmica de listas, cartões, resumos e relatórios em tela |
| `docs/index.html` | Landing page (design próprio: dark/light, Poppins/Inter, laranja) |
| `electron/main.js` | Janela do app desktop |
| `MELHORIAS_PENDENTES.md` | Backlog de UX e pendências de conteúdo |
| `scripts/test-desktop-ui.js`, `scripts/verify-baseline.js` | Testes estáticos que travam invariantes de UI (menu desktop, home, acessibilidade básica) |
