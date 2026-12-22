# Apont.AI (Angelis Gerenciamento de Obras)

## Fluxo obrigatório
- **Sempre sincronizar os arquivos locais com o Git**: após **qualquer** alteração (código ou documentação), commit + push para `main`, e manter o repo em `E:\Inteligencia Artificial\Projeto\Angelis Gerenciamento\App-Auditado` alinhado com `origin/main` (`git fetch origin && git reset --hard origin/main`). Nunca deixar o computador divergir do GitHub.
- **Build UNIFICADA (desde 14/12/2026)**: um único workflow `build-unificado.yml` dispara no push para `main` (ou `workflow_dispatch`) e gera **APK + EXE + site + landing** com o MESMO número de build, lido do arquivo `BUILD_NUMBER`. NÃO disparar workflows separados — não existem mais (`build-apk.yml`, `build-desktop.yml`, `deploy-site.yml`, `deploy-landing.yml` foram removidos em 14/12/2026 e `security-scan.yml` em 20/12/2026).
- Número de build: incrementar o arquivo `BUILD_NUMBER` a cada nova release (começou em **80** na v1.8.1; atual **82**). É ele que vira `APP_BUILD` no bundle, `versionCode` do APK e a tag `angelis-N` (tags antigas `angelis-build-N` / `angelis-desktop-N` são aceitas pelo atualizador e pela landing).
- Sempre gerar **APK novo + EXE novo**. Uma ÚNICA release por build em `helioangelis/Angelis-Gerenciamento-Releases` (tag `angelis-N`, com o APK e o EXE juntos; o site não gera release — publica sozinho). Manifesto `updates/manifest.json` com SHA-256 de ambas as plataformas é publicado UMA vez pelo job `publicar` via REST.
- Disparo manual (se precisar): `POST /repos/helioangelis/App-Auditado/actions/workflows/build-unificado.yml/dispatches` com `{"ref":"main"}`. PAT tem Contents + Actions + Workflows + Secrets.
- Secrets do repo: `RELEASES_REPO_TOKEN`, `FIREBASE_SERVICE_ACCOUNT_ANGELIS_GERENCIAMENTO`, `ANGELIS_KEYSTORE_BASE64`, `ANGELIS_KEYSTORE_PASSWORD`, `ANGELIS_KEY_ALIAS`, `ANGELIS_KEY_PASSWORD`.

## Versões e tags
- `VERSION_NAME` é a versão do produto (aceita `1.x` e `1.x.y`). Atual: **1.8.1** (v8.1, build 82). Tags antigas (`versao-final-01`, `versao-revisada`) são preservadas - não apagar nem mover.
- A cada marco: atualizar `VERSION_NAME` (+ `BUILD_NUMBER` se for release), commitar, criar tag `rev-<versao>` e fazer push da tag.

## Hostings e identidade
- `apontaiapp` → app (`www`), `https://apontaiapp.web.app`. `angelis-gerenciamento` → landing/painel (`docs/`), `https://angelis-gerenciamento.web.app`.
- Site `apontai` está reservado por outro projeto - não usar.
- Firebase: somente `angelis-gerenciamento` (Firestore em `southamerica-east1`). Não tocar em "Ponto Flow" nem "CTM GESTAO".
- Identificadores fixos: package `br.com.angelis.gerenciamento`, app id `Angelis-Gerenciamento-V1`, desktop `br.com.angelis.gerenciamento.desktop`. Renome para Apont.AI foi só o nome.
- Não operar o AppManus (repo/token) - nada, nunca.

## Código e build
- `src/` são fragmentos HTML; `scripts/build.js` os concatena na ordem exata de `src/manifest.json` → `www/index.html` (gerado, gitignored: nunca editar direto).
- `build:html` substitui `__APP_VERSION__` (de `VERSION_NAME`) e `__APP_BUILD__` (env `APP_BUILD` = `BUILD_NUMBER` no CI). Versão do EXE vem do `package.json` ("version") — manter em sincronia com `VERSION_NAME`.
- Updater: allowlist só do repo de releases; SHA-256 obrigatório para desktop e APK; `senderFrame` validado no IPC do Electron.

## Comandos (armadilhas)
- `npm ci --legacy-peer-deps` (conflito de peer `rules-unit-testing` ↔ firebase 12).
- `npm run build:html` antes de qualquer teste.
- Suítes: `test:baseline` (33), `test:import`, `test:update`, `test:transporte` (26), `test:backup-local`, `test:desktop-ui`, `test:multiempresa`, `test:cadastros`, `test:rdo`, `test:refeicoes`, `test:diarias-horas`.
- `node scripts/test-rules-runtime.js` exige emulador Firestore na porta 8080 (JDK 21 + `firebase-tools`, que é devDependency: `npx firebase emulators:start --only auth,firestore`).
- Electron: se `node_modules/electron/dist/electron.exe` estiver ausente após `npm ci`, rodar `node node_modules/electron/install.js`.
- Segurança: `npm run test:baseline`, `test:update` e a CSP de `src/01-head.html`/`firebase.json` protegem allowlist do updater e liberação do OCR (jsDelivr + wasm + worker).
- Commits longos: `git commit -F <arquivo>` — hook gitleaks bloqueia `-m` complexo e detecta segredos; exceções ficam em `.gitleaks.toml`.

## Validação
- Sem emulação nem testes em navegador automatizado, salvo pedido explícito. Por padrão, checagens estáticas apenas.
- Skill `security-audit` (Cloudflare) instalada em `~/.config/opencode/skill/security-audit` — usar em auditorias/vulnerabilidades em qualquer projeto.

## Referências
- `MELHORIAS_PENDENTES.md` — pendências; `Relatorio_Auditoria_Consolidada_ApontAI.pdf` — achados SEC-01..15.
