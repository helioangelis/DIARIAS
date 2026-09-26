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

## Dados e backup

Ao iniciar, o aplicativo consulta primeiro o Firebase e somente depois renderiza os registros no aparelho. Se a conexão estiver indisponível, aguarda um limite curto e segue com os dados locais. Após cada alteração, uma cópia local é agendada; ao fechar pelo botão do aplicativo, o backup local é gravado no armazenamento externo específico do app e o aplicativo é encerrado. Não há mais envio de backup para GitHub.

## Pipeline

O repositório possui somente `.github/workflows/build-apk.yml`. Os workflows de Desktop e Firebase Hosting não são executados nesta variante. O pipeline gera `assembleRelease` e publica `app-release.apk`.

Durante o desenvolvimento, o release usa temporariamente o keystore debug já existente para que o APK seja instalável. Antes da distribuição definitiva, deve ser configurado um keystore de produção em secret do GitHub.

O `versionCode` do APK é alimentado pelo número da execução do GitHub Actions. Assim, cada nova Release terá versionCode maior e poderá atualizar a anterior sem desinstalação, desde que o `applicationId` e a chave de assinatura permaneçam os mesmos.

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
