# CTM Gestão — AppManus

Base modular do CTM Gestão. Este repositório separa a evolução da aplicação principal sem alterar o repositório original.

## Primeira etapa

A interface e o comportamento foram preservados, mas o monólito foi dividido em:

- `src/styles.css` — estilos globais;
- `src/js/core/db.js` — Firebase, Firestore, persistência e banco local;
- `src/js/features/backup.js` — exportação/restauração e integração de backup;
- `src/js/app.js` — telas, regras de negócio e relatórios;
- `scripts/build.js` — compõe o HTML e copia os assets modulares para `www/`.

O projeto continua usando o mesmo projeto Firebase e os mesmos nomes de dados para permitir a evolução compartilhada da base.

## Desenvolvimento

```bash
npm ci
npm run build:html
```

> O backup GitHub direto do cliente foi desativado nesta base. O token deve ser mantido exclusivamente em backend/secret manager.
