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

## 0. Item 10 — Logging de segurança (pendente por decisão)

Auditoria dos 10 furos comuns (02/12/2026) corrigiu os itens 7 (CRÍTICO), 5 (ALTO) e 4 (MÉDIO). O **item 10 ficou pendente por decisão do usuário**:

- Código pronto: `functions/index.js` (Cloud Function `registrarEventoSeguranca`), ponte em `src/21-vendor.html`, registro no `catch` de `src/315-authperfil-js.html` e coleções fechadas em `firestore.rules`.
- **Bloqueio:** o projeto `angelis-gerenciamento` está no plano **Spark**; Cloud Functions exige **Blaze (pay-as-you-go)**. O deploy foi tentado e barrado pelo Firebase.
- Decisão: **manter plano Spark e aceitar o item como pendente**. O app continua funcionando normalmente — o `fetch` falha silenciosamente e nada é registrado.
- Para retomar: upgrade em `console.firebase.google.com/project/angelis-gerenciamento/usage/details` e rodar o comando em `C:\Users\Angelis\AppData\Local\Temp\opencode\COMANDO-DEPLOY-FUNCTION.md`.

---

## 1. Achados da Auditoria de Segurança (skill security-audit, 27/11/2026)

Auditoria executada com a skill `security-audit` (Cloudflare), perfil `quick`, source-only (sem sandbox OS-enforced, sem execução de código). **0 confirmados, 1 needs_validation, 19 rejected com evidência.**

### 1.1 Needs validation — ação pendente

| Fingerprint | Achado | Ação do dono |
|---|---|---|
| `ci-keystore-artifact-01` | `create-keystore.yml:55-62` publica a keystore de release como artefato baixável do GitHub Actions (retenção 7 dias). | Em Settings → Actions: restringir quem baixa artefatos, deletar o artefato após rotação e garantir senha da keystore apenas em secrets com entropia adequada. |

### 1.2 Hardening notes (da mesma auditoria, não são achados)

- Hook gitleaks local **falha aberto** se o binário não estiver no PATH — compensado pelo gitleaks do CI em todo push/PR.
- App Check não inicializado no código (chaves reCAPTCHA geradas, aguardando Console).
- CSP só nos headers do Firebase Hosting; sem meta tag no shell (desktop `file://` e WebView não a recebem).
- `valorJsonOk` e o sanitizador de backup limitavam strings em um nível — **corrigido no cliente** (02/12/2026): `_higienizar()` em `src/31-script-core.html` valida recursivamente até 12 níveis/5000 nós. No servidor (`firestore.rules`) **não é aplicável**: a linguagem de regras não permite funções recursivas; o teto físico de 1 MiB do Firestore continua como limite final.

### 1.3 Pendências da auditoria consolidada (SEC-01..15)

| SEC | Pendência | Prioridade |
|---|---|---|
| SEC-01 | **Authenticode**: comprar certificado Code Signing (R$ 300–900/ano), secrets `CSC_LINK`/`CSC_KEY_PASSWORD`, configurar `electron-builder` (`build.win`) e verificar com `signtool`. | Alta |
| SEC-06 | **Sandbox do Electron** (mover Firebase ao processo main + IPC) e **CSP completa** (remover handlers inline, scripts externos, nonce). Refatoração grande. | Média/Baixa |
| SEC-10 | Fragmentação de documentos > 1 MiB no Firestore. | Baixa (Fase 3) |
| SEC-11 | Tombstones na sincronização offline 3-way. | Baixa (Fase 3) |
| SEC-15 | **App Check**: ativar no Firebase Console (reCAPTCHA v3 web / Play Integrity Android) + integrar SDK. Chaves já geradas: site `6LfYEikuAAAAAEcgLmmLWEbmeNto6YacLknz2vjB`, secret `6LfYEikuAAAAAFUwGxyayupzJE1se-1Slat3T60m`. **Termos/LGPD**: conteúdo legal + tela de aceitação no primeiro login. | Alta |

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
- Logs de auditoria (quem alterou o quê — LGPD/suporte).
- Rate limiting customizado (import/export por usuário/IP).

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
- Manter Security Scan (osv + npm audit + gitleaks + Semgrep) ativo.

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
| Média | Cloud Functions (validações, logs, rate limit) | Médio | — |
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
