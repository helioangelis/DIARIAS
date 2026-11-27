# Instruções do Projeto — Apont.AI (Angelis Gerenciamento)

## ⚠️ REGRA CRÍTICA — SEMPRE gerar novos APK e EXE e atualizar o `main`

**Toda vez que houver mudança de código** (ou a cada tarefa concluída), é obrigatório:

1. **Gerar um novo APK** — via workflow `Build Apont.AI APK` (`.github/workflows/build-apk.yml`).
2. **Gerar um novo EXE (Desktop)** — via workflow `Build Apont.AI Desktop` (`.github/workflows/build-desktop.yml`).
3. **Atualizar o site web** — via workflow `Deploy Apont.AI Site` (`.github/workflows/deploy-site.yml`).
4. **Commitar e fazer push para o `main`** — o `main` deve estar sempre atualizado com o código final.

> O APK e o EXE são publicados no repositório público `helioangelis/Angelis-Gerenciamento-Releases` com tags `angelis-build-<run>` e `angelis-desktop-<run>`. O manifesto de atualização (`updates/manifest.json`) é publicado via REST no Firebase Hosting e contém SHA-256 de ambos.

### Como disparar os workflows
- O token do GitHub tem permissões **Contents + Actions + Workflows + Secrets** — pode usar a API REST do GitHub (`gh` ou `curl`/`Invoke-RestMethod`) para:
  - Listar/disparar workflows: `POST /repos/helioangelis/App-Auditado/actions/workflows/<arquivo>/dispatches` com `{"ref":"main"}`.
  - O `Security Scan` (`.github/workflows/security-scan.yml`) e o `Build APK` disparam **automaticamente** a cada push no `main`.
  - `Build Desktop` e `Deploy Site` são `workflow_dispatch` — **disparar manualmente após o push**.

### Secrets necessários (já configurados no repo)
- `RELEASES_REPO_TOKEN` — PAT com acesso ao repo público de releases (atualizado em 16/11/2026).
- `FIREBASE_SERVICE_ACCOUNT_ANGELIS_GERENCIAMENTO` — conta de serviço para deploy de regras/manifesto.
- `ANGELIS_KEYSTORE_BASE64` / `ANGELIS_KEYSTORE_PASSWORD` / `ANGELIS_KEY_ALIAS` / `ANGELIS_KEY_PASSWORD` — keystore de release do APK.

---

## Outras regras do projeto

- **Não mexer no AppManus** (repo/token) — nada, nunca. Não mencionar.
- **Projeto Firebase**: usar somente `angelis-gerenciamento`. Não mexer em "Ponto Flow" (`ponto-flow-4ba01`) nem "CTM GESTAO" (`ctm-gestao`).
- **Domínio web único do app**: `https://apontaiapp.web.app` (não há mais site `apontai`; o nome está reservado por outro projeto). O `angelis-gerenciamento.web.app` serve a **landing de apresentação + painel de controle/manutenção** (`docs/`), sob controle do usuário (não público).
- **Identificadores inalterados**: package `br.com.angelis.gerenciamento`, app id `Angelis-Gerenciamento-V1`. A renomeação para Apont.AI foi somente o nome.
- **Renovação do token**: PATs e secrets do GitHub Actions devem ser rotacionados periodicamente.

## Validação

- **Skill de auditoria de segurança**: `security-audit` (Cloudflare) instalada globalmente em `~/.config/opencode/skill/security-audit` — usar para auditorias, revisões de vulnerabilidades e pentests em **todos** os projetos.

- **Não fazer emulação nem testes em navegador automatizado** — somente quando **expressamente solicitado pelo usuário**. O usuário testa por conta própria; por padrão, valide apenas com checagens estáticas.
- Validar apenas com checagens estáticas: `npm run build:html`, `npm run test:baseline`, `npm run test:update`, `npm run test:transporte`, validação de `firebase.json` e `gitleaks`.
- Suítes de regras do Firestore (`scripts/test-rules-runtime.js`) exigem emulador local (JDK portátil + porta 8080).
- Commits longos: usar `git commit -F <arquivo>` (o hook gitleaks bloqueia `-m` complexos e detecta segredos).

## Estado atual (referência)

- Branch `main`, projeto `helioangelis/App-Auditado` (privado).
- Relatório de melhorias pendentes: `MELHORIAS_PENDENTES.md`.
- Auditoria consolidada: `Relatorio_Auditoria_Consolidada_ApontAI.pdf` (SEC-01..15).
