# 📋 Documento de Melhorias Pendentes — Apont.AI (Angelis Gerenciamento)

**Data:** 27 de Novembro de 2026
**Projeto:** Apont.AI — Angelis Gerenciamento de Obras
**Repositório:** `helioangelis/App-Auditado` (branch `main`)
**Projeto Firebase:** `angelis-gerenciamento`
**Classificação:** CONFIDENCIAL / INTERNO

> ⚠️ **Restrições do projeto:**
> - Não mexer no AppManus (repo/token) — nada, nunca.
> - Não mexer nos outros projetos Firebase ("Ponto Flow" e "CTM GESTAO").
> - Identificadores mantidos: package `br.com.angelis.gerenciamento`, app id `Angelis-Gerenciamento-V1`.
> - Sandbox do Electron removido de propósito (incompatível com Firebase SDK v45).

---

---

## 1. Achados da Auditoria de Segurança (skill security-audit, 27/11/2026)

Auditoria executada com a skill `security-audit` (Cloudflare), perfil `quick`, source-only (sem sandbox OS-enforced, sem execução de código). **0 confirmados, 1 needs_validation, 19 rejected com evidência.**

### 1.1 Needs validation — corrigido

| Fingerprint | Achado | Como foi corrigido |
|---|---|---|
| `ci-keystore-artifact-01` | `create-keystore.yml` publicava a keystore como artefato baixável por 7 dias. | Resolvido (02/12/2026): keystore publicada como secret `ANGELIS_KEYSTORE_BASE64` (via `gh secret set`), sem artefato. Workflow gerador **removido em 12/12/2026**: o escopo `secrets: write` não é válido no GITHUB_TOKEN (workflow invalidado pelo GitHub, gerava run falha a cada push) e regenerar a keystore por engano quebraria a assinatura dos APKs já instalados. Arquivo preservado no histórico do git. |

### 1.2 Hardening notes (da mesma auditoria, não são achados)

- Hook gitleaks local **falha aberto** se o binário não estiver no PATH — mitigado mantendo o gitleaks instalado/configurado (`git config gitleaks.path`); o workflow `security-scan.yml` do CI foi removido em 20/12/2026.
- App Check não inicializado no código (chaves reCAPTCHA geradas, aguardando Console).
- CSP em **duas camadas**: headers do Firebase Hosting (`firebase.json`) e meta tag idêntica no shell (`src/01-head.html`) — cobre também desktop `file://` e WebView.
- `valorJsonOk` e o sanitizador de backup limitavam strings em um nível — **corrigido no cliente** (02/12/2026): `_higienizar()` em `src/31-script-core.html` valida recursivamente até 12 níveis/5000 nós. No servidor (`firestore.rules`) **não é aplicável**: a linguagem de regras não permite funções recursivas; o teto físico de 1 MiB do Firestore continua como limite final.

### 1.3 Pendências da auditoria consolidada (SEC-01..15)

| SEC | Pendência | Prioridade |
|---|---|---|
| SEC-01 | **Authenticode**: comprar certificado Code Signing (R$ 300–900/ano), secrets `CSC_LINK`/`CSC_KEY_PASSWORD`, configurar `electron-builder` (`build.win`) e verificar com `signtool`. | Alta |
| SEC-06 | **Sandbox do Electron** (mover Firebase ao processo main + IPC) e **CSP completa** (remover handlers inline, scripts externos, nonce). Refatoração grande. | Média/Baixa |
| SEC-10 | Fragmentação de documentos > 1 MiB no Firestore. | Baixa (Fase 3) |
| SEC-11 | Tombstones na sincronização offline 3-way. | Baixa (Fase 3) |
| SEC-15 | **App Check**: ativar no Firebase Console (reCAPTCHA v3 web / Play Integrity Android) + integrar SDK. Site key já gerada: `6LfYEikuAAAAAEcgLmmLWEbmeNto6YacLknz2vjB`; a secret key foi removida deste documento e deve ser mantida apenas no Console/secret manager (recomendado rotacioná-la, pois já esteve no histórico do Git). **Termos/LGPD**: conteúdo legal + tela de aceitação no primeiro login. | Alta |

### 1.4 Hardening técnico restante (dos 20 itens)

| # | Item | Pendência |
|---|---|---|
| 1 | Chaves de API | Parcial — apiKey é pública por design; proteção real = Rules + App Check + restrição de referrer no Google Cloud Console. |
| 7 | Logs | Sem política de retenção/rotação. |
| 12 | Anti-bots | App Check (Console). |

---

## 2. Google Play (se publicar na loja)

- **Data Safety**: declarar dados coletados, compartilhamento (Firebase/Google), criptografia em trânsito/repouso e exclusão de dados.
- **Permissões**: manter apenas `INTERNET`; `Filesystem` já usa `Directory.DATA` (sem storage externo); justificar `requestLegacyExternalStorage` se usado.
- **Target API**: 34+ (verificar `targetSdkVersion`).
- **Assinatura**: mesma keystore sempre (SEC-13 já garante fail-fast no CI); backup seguro da `angelis-release.keystore`.
- **LGPD**: política de privacidade acessível + exclusão de conta/dados.

---

## 3. Melhorias Técnicas Pendentes

### 3.1 Banco (Firestore)
- App Check.
- Índices compostos para consultas de relatório.
- Backup programado (export Firestore → Cloud Storage).

### 3.2 Backend (Cloud Functions)
- Validações de negócio server-side (limites por plano, comissões, pagamentos).

### 3.3 Frontend
- CSP completa (remover handlers inline).
- TypeScript.
- Testes E2E (Cypress/Playwright): login, import de backup, pagamento.
- PWA/Service Worker.
- Lazy loading (`www/index.html` ~580 KB).
- Validação client-side antes de enviar ao Firestore.

### 3.4 CI/CD e operação
- Renovar certificado Code Signing anualmente.
- Rotacionar PATs e secrets periodicamente.
- Manter o hook local do gitleaks ativo; rodar `npm audit`/`osv-scanner`/Semgrep localmente quando necessário (o workflow Security Scan do CI foi removido em 20/12/2026).

---

## 4. Inspiração Marcenar.IA — Ideias de Landing/Produto (analisadas 27/11/2026)

Site de referência: `https://marcenar-ia.com/#features` — visual dark premium com glassmorphism e alta taxa de conversão. Ideias aplicáveis ao Apont.AI **sem copiar conteúdo**:

### 4.1 Alta prioridade (conversão)
- **Card "Antes x Depois"**: dois blocos contrastantes — vermelho "Sem Apont.AI" (planilhas, papéis perdidos, RDO atrasado, horas somadas na calculadora) vs ciano "Com Apont.AI" (lançamento em 1 minuto, offline incluso, relatório pronto). Persuasão clássica e eficaz.
- **Calculadora de ROI interativa** com sliders: "quantos lançamentos/dia você faz?", "quantas horas por semana gasta controlando em papel?" → mostra **horas e R$ economizados por mês**. Engajamento alto e prova de valor.
- **JSON-LD mais rico**: `@graph` com `SoftwareApplication` + `Organization` (com WhatsApp/contactPoint) + `HowTo` (3 passos de uso) — melhora rich results no Google.

### 4.2 Média prioridade (visual)
- **Canvas animados de fundo** (2 canvases: blobs difusos + scan wireframe) em vez de gradientes CSS — visual "tech premium" sem imagens pesadas.
- **Mockup do hero com abas de módulos** (RDO → Transporte → Relatório) contando a história do produto em 3 etapas dentro do próprio mockup.
- **Glassmorphism**: painéis translúcidos com blur e bordas sutis.

### 4.3 Baixa prioridade (extra)
- Consentimento de analytics **negado por padrão** (já compatível com LGPD).
- Multi-idioma (`hreflang`) se expandir para outros mercados.
- FAQ expandido com schema `FAQPage`.

---

## 5. Pendências de Conteúdo (aguardando usuário)

| Item | Valor provisório | Onde |
|---|---|---|
| WhatsApp real | `5531999999999` | `src/02-login.html:27`, `src/03-home.html` (card valores), `docs/index.html` |
| Preço real | R$ 99/mês | `src/02-login.html:23`, `src/03-home.html`, `docs/index.html` |
| CNPJ, DPO, foro, textos legais finais | placeholders | `docs/index.html` (templates legais) |

---

## 6. Roadmap por Prioridade

| Prioridade | Item | Esforço | Dependência |
|---|---|---|---|
| Alta | App Check (SEC-15) | Baixo | Firebase Console |
| Alta | Authenticode (SEC-01) | Médio | Certificado Code Signing |
| Alta | Termos/LGPD + texto legal real (SEC-15) | Baixo | Conteúdo do usuário |
| Alta | WhatsApp/preço reais na landing e no app | Baixo | Usuário |
| Alta | Restringir artefato de keystore no Actions (auditoria) | Baixo | GitHub Settings |
| Alta | Card Antes x Depois + Calculadora ROI (Marcenar.IA) | Médio | — |

| Média | JSON-LD rico + HowTo (Marcenar.IA) | Baixo | — |
| Média | CSP completa + Sandbox Electron (SEC-06) | Alto | Refatoração |
| Baixa | Tombstones (SEC-11), Fragmentação (SEC-10) | Médio | Fase 3 |
| Baixa | Retenção de logs, TypeScript, E2E, PWA, lazy loading | Alto | — |

---

## 7. Contato

- **Repositório principal:** `helioangelis/App-Auditado` (privado)
- **Releases:** `helioangelis/Angelis-Gerenciamento-Releases` (público, máx. 5 versões por tipo)
- **App web:** `https://apontaiapp.web.app` · **Landing/painel:** `https://angelis-gerenciamento.web.app`
- **Projeto Firebase:** `angelis-gerenciamento`

## Cenário atual (15/12/2026)

- **Build unificada**: `build-unificado.yml` — 1 push gera APK+AAB+EXE+site+landing com o número de `BUILD_NUMBER` e UMA release (`angelis-N`) com os três instaláveis; manifesto único com SHA-256 de APK e desktop, publicado depois de site/landing (sem corrida). Binários trafegam por rascunho da release (sem artifacts do Actions).
- **UX aplicada (build 81)**: diálogo de confirmação próprio em todos os fluxos destrutivos (fim do confirm() nativo), home agrupada em "No dia a dia da obra" e "Configuração", barra de progresso do período de teste, alvos de toque 44px nas listas, mensagens de erro acionáveis (armazenamento/rede).
- **Aguardando decisão/dados do usuário**: número real do WhatsApp (placeholder 5531999999999), preço definitivo do plano (R$ 99/mês provisório), regra LGPD de autoexclusão do perfil no Firestore (exige deploy de rules), propagar renome de equipamento/funcionário ao histórico (hoje mantém snapshot da época).
- **Backlog de UX (próxima leva)**: barra de ação fixa no rodapé dos formulários longos (polegar), substituir prompt() nativo (pagamento/senha/senha de backup) por diálogos próprios, contraste do texto esmaecido (WCAG AA) e hierarquia de títulos para leitores de tela.
