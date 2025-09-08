Expondo local para Baggy (ngrok)

Se a Baggy precisa alcançar sua máquina local, use ngrok para criar uma URL pública que encaminha para seu `localhost:3000`.

1. Instale e autentique o ngrok: https://ngrok.com/download
2. Inicie o servidor local (`node src/index.js`) e, em outro terminal, rode:

```powershell
.\scripts\start_ngrok.ps1 -Port 3000
```

3. O script exibirá a URL pública e definirá `WEBHOOK_URL` na sessão. Copie o valor exibido e cole na página de webhooks da Baggy (adicione `/webhook` se necessário).

4. Para testes, envie o `sample_order.json` para a URL pública ou local conforme preferir.

# Baggy webhook listener

Pequeno serviço em Node.js que recebe webhooks da Baggy e persiste em PostgreSQL (quando `DATABASE_URL` estiver configurado) ou grava em `data/orders.json` como fallback.

Como usar

1. Instale dependências:

```powershell
npm install
```

2. Configure variáveis em `.env` (opcional):

```text
# .env
DATABASE_URL=postgres://user:pass@host:5432/dbname
PORT=3000
```

3. Criar tabela (opcional se usar fallback):

```powershell
npm run migrate
```

4. Iniciar o listener:

```powershell
npm start
```

5. Teste local (envie sample):

```powershell
npm run test:send
```

Arquivos importantes

- `src/index.js` — servidor Express
- `src/db.js` — persiste em Postgres ou `data/orders.json`
- `src/migrate.js` — cria a tabela no Postgres
- `sample_order.json` — payload exemplo
"# Baggyproject" 
