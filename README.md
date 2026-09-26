# CTM Manus

Base modular do CTM Manus. Este repositório separa a evolução da aplicação principal sem alterar o repositório original.

## Primeira etapa

A interface e o comportamento foram preservados, mas o monólito foi dividido em:

- `src/styles.css` — estilos globais;
- `src/js/core/db.js` — Firebase, Firestore, persistência e banco local;
- `src/js/features/backup.js` — exportação/restauração e integração de backup;
- `src/js/modules/` — telas, regras de negócio e relatórios separados por domínio;
- `src/js/modules.json` — ordem de composição do bundle funcional;
- `scripts/build.js` — compõe o HTML e copia os assets modulares para `www/`.

O projeto continua usando o mesmo projeto Firebase e os mesmos nomes de dados para permitir a evolução compartilhada da base.

## Desenvolvimento

```bash
npm ci
npm run build:html
```

> O backup GitHub direto do cliente foi desativado nesta base. O token deve ser mantido exclusivamente em backend/secret manager.

## Segunda etapa

O antigo `src/js/app.js` foi dividido em módulos independentes de edição:

- `00-shared-ui.js` — estado visual, navegação, acessibilidade e utilitários;
- `10-equipamentos.js` — equipamentos e lançamentos;
- `20-funcionarios-diarias.js` — funcionários, diárias e relatórios de máquinas;
- `30-refeicoes.js` — restaurante e refeições;
- `40-rdo.js` — RDO, atividades, efetivo e relatórios;
- `50-transporte.js` — transporte avançado, simples, OCR e relatórios;
- `60-materiais.js` — chegada e saída de materiais;
- `90-inicializacao.js` — inicialização e migrações.

O build concatena esses módulos em `www/js/app.js`, mantendo a compatibilidade com os handlers existentes enquanto a base evolui para módulos ES reais.

## Identidade paralela

Esta variante se chama **CTM Manus** e usa identificadores próprios:

- Android: `br.com.ctm.manus`;
- Desktop: `br.com.ctm.manus.desktop`.

Por isso, o APK/instalador CTM Manus pode coexistir com o CTM Gestão atual sem exigir desinstalação. A configuração do Firebase permanece apontando para o projeto `ctm-gestao`, portanto os módulos continuam compartilhando a mesma base de dados.

## Pipeline de build

O AppManus possui somente o workflow de **build do APK Android** em `.github/workflows/build-apk.yml`.

Os workflows de Desktop e Firebase Hosting foram removidos desta variante para evitar builds e deploys automáticos enquanto a nova versão estiver em desenvolvimento. O código Electron e a configuração de Hosting permanecem no repositório para uma etapa futura, mas não são executados pelo GitHub Actions.
