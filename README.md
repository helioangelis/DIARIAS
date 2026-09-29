# CTM Manus

Base funcional restaurada a partir da **tag `build-62` do CTMGESTAO**, escolhida como referência estável. Esta variante mantém a mesma base Firebase e usa identidade própria para poder ser instalada ao lado do CTM Gestão.

## Base de referência

- Origem funcional: `helioangelis/CTMGESTAO`, tag `build-62`;
- Código principal: `src/app.html` — monólito original preservado para evitar regressões;
- Build: `scripts/build.js` — processo original da build 62;
- Dados: mesmo projeto Firebase `ctm-gestao` e mesmos nomes de coleções;
- Fonte online: Firebase Firestore no projeto `ctm-gestao`;
- Backup local: salvo no aparelho em `CTM_Manus/backup_local.json`;
- Backup GitHub: removido do aplicativo.

## Identidade paralela

- Nome: **CTM Manus**;
- Android: `br.com.ctm.manus`;
- Desktop: `br.com.ctm.manus.desktop`.

O APK pode coexistir com o CTM Gestão atual sem exigir desinstalação.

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

O workflow automático de alterações continua sendo `.github/workflows/build-apk.yml`, que gera `assembleRelease` e publica `app-release.apk`. O desktop possui um workflow separado, `.github/workflows/build-desktop.yml`, acionado manualmente em **Actions → Build CTM Manus Desktop → Run workflow**, para gerar o instalador Windows sem dispará-lo em cada atualização do APK.

Durante o desenvolvimento, o release usa temporariamente o keystore debug já existente para que o APK seja instalável. Antes da distribuição definitiva, deve ser configurado um keystore de produção em secret do GitHub.

O `versionCode` do APK é alimentado pelo número da execução do GitHub Actions. Assim, cada nova Release terá versionCode maior e poderá atualizar a anterior sem desinstalação, desde que o `applicationId` e a chave de assinatura permaneçam os mesmos.

## Atualização pelo botão

O botão **Atualizar** consulta o manifesto público em `https://ctm-gestao.web.app/updates/manifest.json`.

- No APK, uma nova APK é baixada e encaminhada ao instalador do Android; a confirmação final de instalação continua sendo exigida pelo sistema.
- No desktop, o instalador Windows é baixado automaticamente e aberto pelo Electron.
- O manifesto e os arquivos `ctm-manus.apk` e `ctm-manus-desktop.exe` são publicados no Firebase Hosting pelos workflows de APK e desktop.
- Os workflows precisam do secret `FIREBASE_SERVICE_ACCOUNT_CTM_GESTAO`, com uma conta de serviço autorizada a publicar no projeto Firebase `ctm-gestao`.

## Controle de versão

A versão visível do aplicativo fica no arquivo `VERSION_NAME` e segue o formato `1.0`, `1.1`, `1.2` etc. Para uma nova etapa, altere esse arquivo e publique; o workflow usa essa versão no APK e mantém o `versionCode` crescente da execução. A build 9 possui `versionCode` 9; se o aparelho já tiver uma build posterior, o Android rejeita a instalação por downgrade. Nesse caso, use a Release mais recente ou desinstale apenas se for necessário testar uma versão antiga.

O workflow também verifica a assinatura da APK com `apksigner` antes de publicar. A Release continua usando a mesma chave debug estável do projeto durante o desenvolvimento. Se o Android mostrar “aplicativo não verificado”, habilite a instalação de fontes desconhecidas para o aplicativo usado para abrir o APK e confirme que não está tentando instalar uma build antiga sobre uma mais nova.

## Transporte e tickets

A primeira melhoria isolada valida que o peso líquido não seja maior que o peso bruto. A etapa seguinte alerta sobre tickets com o mesmo número na mesma data, permitindo confirmação antes de registrar. Agora a lista avançada também exibe resumo dos filtros aplicados — tickets, peso bruto, peso líquido, tara e caminhões — rejeita intervalos de datas invertidos e permite exportar os resultados filtrados em CSV UTF-8. As regras são cobertas por `npm run test:transporte` e não alteram o formato dos registros existentes. O OCR permanece intocado para uma etapa posterior.

## Cadastros Gerais — status atual

O módulo está ativo e acessível pela home. Ele contém as três bases centrais usadas pelos lançamentos:

- **Equipamentos** — frota, empresa e obra vinculada;
- **Obras** — locais usados nos lançamentos;
- **Atividades** — atividades usadas no RDO, com M³ por viagem opcional.

Funcionários e Restaurante permanecem em seus módulos próprios. A abertura de Cadastros Gerais recarrega as três listas e suas seleções relacionadas. O teste `npm run test:cadastros` protege esse acesso enquanto novas implementações forem adicionadas.

## Desenvolvimento

```bash
npm ci
npm run build:html
npm run test:baseline
```

## Próxima etapa — proteção da base estável

Antes de novas alterações funcionais, o projeto executa `test:baseline`. Essa verificação confirma que a aplicação continua baseada na escala e nos módulos da build-62, que o Firebase compartilhado não mudou, que a identidade paralela permanece `CTM Manus` e que somente o workflow de APK está habilitado.
