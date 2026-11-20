# 📋 Documento de Melhorias Pendentes — Apont.AI (Angelis Gerenciamento)

**Data:** 19 de Novembro de 2026  
**Projeto:** Apont.AI — Angelis Gerenciamento de Obras  
**Repositório:** `helioangelis/App-Auditado` (branch `main`, commit `04f26e6`)  
**Projeto Firebase:** `angelis-gerenciamento`  
**Classificação:** CONFIDENCIAL / INTERNO

---

## 1. Sumário Executivo

Este documento consolida **apenas as melhorias pendentes** do projeto Apont.AI. Itens já concluídos foram removidos deste documento para focar no que resta fazer.

Inclui:
- Os achados da **Auditoria Consolidada de Segurança (SEC-01 a SEC-15)** que ainda não estão 100% corrigidos.
- Os **itens de hardening técnico** que permanecem em aberto.
- **Requisitos de política do Google Play** aplicáveis ao APK Android.
- **Boas práticas técnicas de segurança** recomendadas para banco de dados, backend e frontend.
- **Pendências de conteúdo da landing** aguardando confirmação do usuário.

> ⚠️ **Restrições do projeto:**  
> - Não mexer no AppManus (repo/token) — nada, nunca.  
> - Não mexer nos outros projetos Firebase ("Ponto Flow" e "CTM GESTAO").  
> - Identificadores mantidos: package `br.com.angelis.gerenciamento`, app id `Angelis-Gerenciamento-V1`.  
> - App Check deixado para depois (decisão do usuário).  
> - Sandbox do Electron removido de propósito (incompatível com Firebase SDK v45).

---

## 2. Achados da Auditoria — Pendentes (SEC-01 a SEC-15)

| SEC | Título | Status | O que falta |
|-----|--------|--------|-------------|
| SEC-01 | Updater RCE (cadeia de atualização desktop) | ⚠️ Parcial | **Authenticode** (certificado de Code Signing pago). SHA-256 + allowlist já estão aplicados. |
| SEC-06 | Electron (sandbox / CSP) | ⚠️ Parcial | **Sandbox do Electron** e **CSP completo** inviáveis sem refatoração do frontend. |
| SEC-10 | Fragmentação 1MiB | ⏳ Deferido | Fase 3 — fragmentação de documentos grandes no Firestore. |
| SEC-11 | Tombstones no merge 3-way | ⏳ Deferido | Fase 3 — marcadores de exclusão na sincronização offline. |
| SEC-15 | App Check + Termos/LGPD | ⏳ Deferido | App Check (Firebase Console) + conteúdo legal do usuário. |

---

## 3. Detalhamento dos Itens Pendentes

### 3.1 SEC-01 — Authenticode (assinatura de código do executável)

**O que falta:**  
Assinar o instalador `.exe` do Windows com um **certificado de Code Signing** (CA pública: DigiCert, Sectigo, GlobalSign, etc.).

**Por que é necessário:**  
Sem Authenticode, o Windows exibe "Editor desconhecido" no UAC e o SmartScreen pode bloquear o instalador. Um atacante que consiga substituir o EXE e o manifesto no repositório de releases burla a verificação de hash se o usuário ignorar avisos.

**Ações necessárias:**
1. Comprar certificado de Code Signing (custo médio R$ 300–900/ano).
2. Adicionar secrets no GitHub Actions: `CSC_LINK` (caminho/base64 do `.pfx`) e `CSC_KEY_PASSWORD`.
3. Configurar `electron-builder` no `package.json` (seção `build.win`):
   ```json
   "win": {
     "target": "nsis",
     "certificateFile": "./certificate.pfx",
     "certificatePassword": "${env:CSC_LINK}"
   }
   ```
4. Verificar assinatura com `signtool verify /v app-release.exe`.
5. Publicar novo build desktop assinado e atualizar o relatório de auditoria.

**Esforço:** Médio (depende da aquisição do certificado).  
**Prioridade:** Alta (fecha o SEC-01 completamente).

---

### 3.2 SEC-06 — Sandbox do Electron e CSP

**Sandbox do Electron:**  
Foi removido no commit `fc7d33b` por incompatibilidade com o Firebase SDK no Electron v45. Re-habilitar exigiria:
- Mover o Firebase SDK para o processo `main` do Electron.
- Expor operações via IPC (`ipcRenderer.invoke` / `ipcMain.handle`) com `contextBridge`.
- Refatorar a camada de dados do renderer.

**Content-Security-Policy (CSP):**  
O app usa handlers inline (`onclick="..."`, scripts embutidos no `www/index.html` gerado pelo `build.js`). Um CSP rígido quebraria o app. Seria necessário:
- Remover todos os handlers inline.
- Mover scripts para arquivos `.js` externos.
- Adicionar `nonce`/`hash` aos scripts permitidos.
- Configurar `Content-Security-Policy` no `firebase.json` e nas meta tags HTML.

**Decisão do usuário:** Ambos deixados para depois (inviáveis sem refatoração grande).

**Prioridade:** Baixa/Média (depende de refatoração de frontend).

---

### 3.3 SEC-11 — Tombstones no merge 3-way

**O que falta:**  
Implementar mecanismo de "tombstones" (marcadores de exclusão) na sincronização offline de 3 vias do Firestore, para que excluídos em um dispositivo sejam propagados corretamente aos outros.

**Fase:** Fase 3 (não é bloqueante para produção).  
**Prioridade:** Baixa.

---

### 3.4 SEC-10 — Fragmentação 1MiB

**O que falta:**  
Implementar fragmentação de documentos grandes (>1MiB) no Firestore, respeitando o limite físico do documento.

**Fase:** Fase 3.  
**Prioridade:** Baixa.

---

### 3.5 SEC-15 — App Check e Termos/LGPD

**Firebase App Check:**  
- Não está ativado. Exige configuração no **Firebase Console** → Project Settings → App Check (reCAPTCHA v3 para web, App Attest/Play Integrity para Android).
- Impede que scripts/bots acessem o Firestore diretamente, mesmo que as regras estejam abertas.
- **Não pode ser feito apenas de código**; requer ativação no Console e integração do SDK no app.

**Chaves do reCAPTCHA já geradas (aguardando ativação no Firebase Console):**
- Site key: `6LfYEikuAAAAAEcgLmmLWEbmeNto6YacLknz2vjB`
- Secret key: `6LfYEikuAAAAAFUwGxyayupzJE1se-1Slat3T60m`
- Domínio: `apontaiapp.web.app`

**Termos de Uso e LGPD:**  
- O app ainda não possui tela de termos de uso, política de privacidade ou consentimento LGPD.
- Precisa de conteúdo legal fornecido pelo usuário (texto dos termos, dados do responsável pelo tratamento, contato DPO, etc.).
- Após o conteúdo, deve ser adicionada uma tela de aceitação no primeiro login e links no rodapé do site.

**Prioridade:** Alta (App Check fecha uma porta importante; Termos/LGPD exigem conteúdo do usuário).

---

## 4. Itens de Hardening Técnico — Pendentes

Na revisão dos 20 itens de segurança, estes permanecem em aberto:

| # | Item | Status | Comentário |
|---|------|--------|------------|
| 1 | Esconder chaves de API | ⚠️ Parcial | API key do Firebase é pública por design (proteção = Security Rules + App Check). Não há como esconder totalmente no cliente. |
| 7 | Travar acesso a logs | ⏳ Pendente | Logs de erro/local não são expostos publicamente, mas não há política de retenção nem rotação. |
| 12 | Proteções contra bots | ⏳ Pendente | **Firebase App Check** (requer Firebase Console). |

Todos os outros 17 itens estão concluídos ou não se aplicam à arquitetura (sem backend próprio, Firebase Auth gerencia senhas/cookies, etc.).

---

## 5. Requisitos de Política do Google Play (APK Android)

O APK do Apont.AI é publicado no repositório público `helioangelis/Angelis-Gerenciamento-Releases` e distribuído via GitHub Releases. Mesmo não estando na Play Store, segue abaixo os requisitos da **Política do Google Play** que se aplicariam caso o app seja submetido à loja:

### 5.1 Declaração de Dados (Data Safety)
Se submetido à Play Store, é obrigatório preencher a seção **Data Safety** no Google Play Console, declarando:
- Quais dados são coletados (ex.: nome da empresa, CNPJ, e-mail, dados de equipamentos/lançamentos).
- Se os dados são compartilhados com terceiros (Firebase/Google).
- Se os dados são criptografados em trânsito (HTTPS — sim) e em repouso (Firestore criptografa automaticamente).
- Se o usuário pode solicitar exclusão de dados.

### 5.2 Permissões do Android
O APK usa Capacitor com plugins: `Filesystem`, `Share`, `App`, `Printer`. Verificar:
- `Filesystem` com `Directory.DATA` (apenas interno do app) — já corrigido (SEC-08). Não requer permissão de storage externo perigosa.
- Se usar `android:requestLegacyExternalStorage`, deve ser justificado.
- Não declarar permissões desnecessárias (ex.: `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` se não usados).

### 5.3 Target API Level
O `build.gradle` deve targetar o nível de API exigido pelo Google Play (atualmente **API 34 / Android 14** para novos apps e atualizações). Verificar `compileSdkVersion` e `targetSdkVersion` no `android/app/build.gradle`.

### 5.4 Assinatura do APK
O APK deve ser assinado com a **mesma keystore** em todas as atualizações. O SEC-13 já garante fail-fast se a keystore de release estiver ausente no CI. Manter backup seguro do `angelis-release.keystore`.

### 5.5 Privacidade e LGPD
- Política de privacidade acessível (link no app e no site).
- Mecanismo de exclusão de conta/dados (LGPD Art. 18).
- Consentimento para coleta de dados (se aplicável).

---

## 6. Boas Práticas Técnicas de Segurança — Recomendações Pendentes

### 6.1 Banco de Dados (Firestore)
1. **Ativar Firebase App Check** — evita acesso direto de bots/scripts.
2. **Índices compostos** — evitar consultas sem índice em coleções grandes.
3. **Backup programado** — exportar Firestore periodicamente para Cloud Storage (disaster recovery).

### 6.2 Backend (Firebase / Cloud Functions)
1. **Cloud Functions para validações de negócio** — ex.: limitar registros por plano, calcular comissões, validar pagamentos.
2. **Logs de auditoria** — gravar quem alterou o quê e quando (útil para LGPD e suporte).
3. **Rate limiting customizado** — além do Firebase Auth, limitar importações/exportações por usuário/IP.

### 6.3 Frontend (Web + Android + Desktop)
1. **CSP completo** — remover handlers inline e mover scripts para arquivos externos (alta complexidade).
2. **TypeScript** — reduzir bugs de tipo e facilitar manutenção.
3. **Testes E2E (Cypress/Playwright)** — cobrir fluxos críticos (login, importação de backup, pagamento).
4. **PWA / Service Worker** — melhorar cache e experiência offline no navegador.
5. **Lazy loading** — o `www/index.html` tem ~570 KB; carregar módulos sob demanda melhora o primeiro render.
6. **Validação client-side robusta** — validar antes de enviar ao Firestore (economia de operações + melhor UX).

### 6.4 Operações e CI/CD
1. **Renovação do certificado de Code Signing** — acompanhar validade anual.
2. **Rotação de secrets** — PATs e secrets do GitHub Actions devem ser rotacionados periodicamente.
3. **Monitoramento de vulnerabilidades** — o Security Scan já roda `osv` + `npm audit`; manter ativo.

---

## 7. Pendências de Conteúdo da Landing (aguardando usuário)

| Item | Valor provisório | Status |
|------|------------------|--------|
| Número do WhatsApp | `5531999999999` (`src/02-login.html:27`) | Aguardando confirmação do usuário |
| Preço da assinatura | R$ 99/mês (`src/02-login.html:23`) | Aguardando confirmação do usuário |

---

## 8. Roadmap Sugerido por Prioridade

| Prioridade | Item | Esforço | Dependência |
|------------|------|---------|-------------|
| **Alta** | Firebase App Check (SEC-15) | Baixo | Firebase Console |
| **Alta** | Authenticode (SEC-01) | Médio | Compra de certificado Code Signing |
| **Alta** | Termos de Uso + LGPD (SEC-15) | Baixo | Conteúdo legal do usuário |
| **Alta** | WhatsApp e preço na landing | Baixo | Resposta do usuário |
| **Média** | Cloud Functions para validações de negócio | Médio | — |
| **Média** | CSP completo (SEC-06) | Alto | Refatoração de frontend |
| **Média** | Sandbox do Electron (SEC-06) | Alto | Refatoração da camada de dados |
| **Baixa** | Tombstones merge 3-way (SEC-11) | Médio | Fase 3 |
| **Baixa** | Fragmentação 1MiB (SEC-10) | Médio | Fase 3 |
| **Baixa** | Política de retenção de logs (Item 7) | Baixo | — |
| **Baixa** | TypeScript / Testes E2E | Alto | — |

---

## 9. Contato e Responsável

- **Repositório principal:** `helioangelis/App-Auditado` (privado)
- **Repositório de releases:** `helioangelis/Angelis-Gerenciamento-Releases` (público)
- **Sites:** `https://apontaiapp.web.app` e `https://angelis-gerenciamento.web.app`
- **Projeto Firebase:** `angelis-gerenciamento`

---

*Documento gerado automaticamente com base nas decisões e checkpoints do projeto. Revisar a cada novo ciclo de lançamento.*
