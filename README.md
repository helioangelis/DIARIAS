# Angelis Gerenciamento de Obras

Aplicativo próprio, multiempresa, com infraestrutura independente (Firebase, assinatura, atualização e identidade visual).

## Arquitetura

- Código: `src/` dividido em **módulos por tela** (markup + JavaScript de cada módulo em arquivos próprios), listados em `src/manifest.json` e unidos pelo build;
- Build: `scripts/build.js` — une os módulos em `www/index.html`;
- Dados: projeto Firebase **`angelis-gerenciamento`** (Firestore em São Paulo, `southamerica-east1`);
- Multiempresa: cada empresa tem conta própria (Firebase Auth e-mail/senha) e dados isolados em `usuarios/{uid}/dados`;
- Regras de Firestore em modo produção: fechadas por padrão, acesso por dono da conta + MASTER (criador do sistema) para manutenção;
- Perfil da empresa: nome, CNPJ/contato, cidade, cor de destaque e **logotipo** (upload de imagem ou monograma com as iniciais) aplicados ao cabeçalho, à tela inicial e aos relatórios impressos;
- Contas de teste: limite de dias e de registros (`config/limites`), MASTER sempre ilimitado;
- Backup local: salvo no aparelho em `Angelis/backup_local.json`;
- Backup GitHub: removido do aplicativo.

## Identidade

- Nome: **Angelis Gerenciamento de Obras**;
- Android: `br.com.angelis.gerenciamento`;
- Desktop: `br.com.angelis.gerenciamento.desktop`.

O aplicativo é independente e não depende de nenhum outro sistema instalado.

## Interface desktop

O desktop usa uma navegação própria, sem a página inicial empilhada do celular:

- menu superior estilo Windows com **Arquivo**, **Módulos** e **Ajuda**;
- atalhos para os módulos e para exportar/importar backup;
- grade responsiva de módulos na tela inicial;
- conteúdo com largura fluida, limites e espaçamentos adaptáveis ao tamanho da janela;
- janela Electron redimensionável, inicialmente em `1440 × 900`, com mínimo de `960 × 640`.

O menu superior fica oculto no APK móvel, que mantém a navegação inferior e os controles próprios para tela pequena. O teste `npm run test:desktop-ui` protege essa separação.

## RDO — regras atuais

- **Máquinas na obra:** o lançamento mostra somente equipamentos cadastrados na obra selecionada.
- **Parada/manutenção:** cada máquina selecionada possui uma observação própria para registrar parada, manutenção ou outra ocorrência do dia.
- **Atividades do dia:** ao selecionar uma atividade, o RDO consulta os transportes da mesma obra, atividade e data e preenche automaticamente o total de viagens.
- **Sem viagem:** a atividade pode ser registrada sem quantidade; nesse caso o RDO não informa viagens nem material.
- **Material:** o material manual foi retirado desta etapa do RDO; os registros de transporte continuam mantendo seus próprios dados de material.

## Dados e backup

Ao iniciar, o aplicativo consulta primeiro o Firebase e somente depois renderiza os registros no aparelho. Se a conexão estiver indisponível, aguarda um limite curto e segue com os dados locais. Após cada alteração, uma cópia local é agendada; ao fechar pelo botão do aplicativo, o backup local é gravado no armazenamento externo específico do app e o aplicativo é encerrado. Não há mais envio de backup para GitHub.

## Pipeline

O workflow automático de alterações continua sendo `.github/workflows/build-apk.yml`, que gera `assembleRelease` e publica `angelis-gerenciamento.apk`. O desktop possui um workflow separado, `.github/workflows/build-desktop.yml`, acionado manualmente em **Actions → Build Angelis Desktop → Run workflow**, para gerar o instalador Windows sem dispará-lo em cada atualização do APK.

Durante o desenvolvimento, o release usa temporariamente o keystore debug já existente para que o APK seja instalável. Antes da distribuição definitiva, deve ser configurado um keystore de produção em secret do GitHub.

O `versionCode` do APK é alimentado pelo número da execução do GitHub Actions. Assim, cada nova Release terá versionCode maior e poderá atualizar a anterior sem desinstalação, desde que o `applicationId` e a chave de assinatura permaneçam os mesmos.

## Atualização pelo botão

O botão **Atualizar** consulta o manifesto público em `https://angelis-gerenciamento.web.app/updates/manifest.json`.

- No APK, uma nova APK é baixada e encaminhada ao instalador do Android; a confirmação final de instalação continua sendo exigida pelo sistema.
- No desktop, o instalador Windows é baixado automaticamente e aberto pelo Electron somente após validar o SHA-256 do binário contra o manifesto.
- Downloads de atualização aceitam apenas URLs do repositório público `helioangelis/Angelis-Gerenciamento-Releases` (CDN do GitHub só após redirect).
- O manifesto (`version`, `build`, `fileName`, `url`, `sha256`) é publicado no Firebase Hosting pelos workflows; os instaladores ficam nas Releases (tags `angelis-build-N` e `angelis-desktop-N`).
- Os workflows precisam do secret `FIREBASE_SERVICE_ACCOUNT_ANGELIS_GERENCIAMENTO`, com uma conta de serviço autorizada a publicar no projeto Firebase `angelis-gerenciamento`.

## Controle de versão

A versão do produto fica no arquivo `VERSION_NAME` e segue o formato `1.0`, `1.1`, `1.2` etc. O número do build é o `github.run_number` do workflow correspondente; APK e desktop têm sequências independentes. O usuário encontra versão e build no menu **Ajuda** do desktop e em **Ajuda / Sobre** na tela inicial móvel. No APK, o número do build também alimenta o `versionCode`.

O workflow verifica a assinatura do APK com `apksigner` antes de publicar e requer a keystore de release nos secrets `ANGELIS_KEYSTORE_BASE64`, `ANGELIS_KEYSTORE_PASSWORD`, `ANGELIS_KEY_ALIAS` e `ANGELIS_KEY_PASSWORD`. Uma compilação local sem essas variáveis usa a chave debug; esse APK é apenas de teste e pode não atualizar uma instalação assinada pela chave de produção. Não versione nem compartilhe keystores ou senhas. Se o Android mostrar “aplicativo não verificado”, habilite a instalação de fontes desconhecidas para o aplicativo usado para abrir o APK e confirme que não está tentando instalar uma build antiga sobre uma mais nova.

## Transporte e tickets

A primeira melhoria isolada valida que o peso líquido não seja maior que o peso bruto. A etapa seguinte alerta sobre tickets com o mesmo número na mesma data, permitindo confirmação antes de registrar. Agora a lista avançada também exibe resumo dos filtros aplicados — tickets, peso bruto, peso líquido, tara e caminhões — rejeita intervalos de datas invertidos e permite exportar os resultados filtrados em CSV UTF-8. As regras são cobertas por `npm run test:transporte` e não alteram o formato dos registros existentes. O OCR permanece intocado para uma etapa posterior.

## Cadastros Gerais — status atual

O módulo está ativo e acessível pela home. Ele contém as três bases centrais usadas pelos lançamentos:

- **Equipamentos** — frota, empresa e obra vinculada;
- **Obras** — locais usados nos lançamentos;
- **Atividades** — atividades usadas no RDO, com M³ por viagem opcional.

Funcionários e Restaurante permanecem em seus módulos próprios. A abertura de Cadastros Gerais recarrega as três listas e suas seleções relacionadas. O teste `npm run test:cadastros` protege esse acesso enquanto novas implementações forem adicionadas.

## Módulos do código-fonte

Para facilitar alterações, o antigo `src/app.html` monolítico foi dividido e cada módulo tem seus arquivos próprios:

| Arquivo | Conteúdo |
| --- | --- |
| `src/01-head.html` | `<head>`, CSS e menu desktop |
| `src/03-home.html` … `src/09-transporte.html` | markup de cada tela |
| `src/21-vendor.html` | tags dos SDKs do Firebase |
| `src/31-script-core.html` | config Firebase, sync online/offline, DB, export/import, colunas, builders, toast, acessibilidade e navegação de telas |
| `src/32-cadastros-js.html` | JavaScript dos Cadastros Gerais (equipamentos e obras) |
| `src/33-maquinas-js.html` | JavaScript do módulo Máquinas (lançamentos, modo fracionado, caminhão-pipa, cálculo, edição) |
| `src/34-funcctrl-js.html` | JavaScript do módulo Funcionários (diárias, horas, relatórios, restauração e backup local) |
| `src/35-refeicao-js.html` | JavaScript do módulo Restaurante |
| `src/36-rdo-js.html` | JavaScript do RDO completo |
| `src/37-transporte-js.html` | JavaScript do módulo Transporte (tickets, OCR, filtros, resumo, CSV) |
| `src/38-finais-js.html` | JavaScript de manutenção, chegada/saída de materiais e init |
| `src/41-relatorio.html` | overlay de relatórios |
| `src/51-tail.html` | fechamento `</body></html>` |

A ordem de união está em `src/manifest.json`; ao criar um módulo novo, adicione-o nessa lista. O build une os arquivos exatamente nessa ordem.

## Desenvolvimento

```bash
npm ci
npm run build:html
npm run test:baseline
```

## Próxima etapa — proteção da base estável

Antes de novas alterações funcionais, o projeto executa `test:baseline`. Essa verificação confirma que a aplicação mantém a escala e os módulos atuais, que o Firebase aponta para o projeto próprio `angelis-gerenciamento`, que o canal de atualização usa o Firebase Hosting próprio e que a identidade permanece Angelis.
