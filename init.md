Passo a passo para rodar o projeto
1. Verifique o docker-compose.yml
Seu Docker provavelmente está configurando o banco de dados (PostgreSQL) na porta 5434. Isso significa que o banco estará acessível em localhost:5434 para sua aplicação.

2. Suba o container do banco
No terminal, execute:

docker compose up -d

Isso vai iniciar o banco de dados.

3. Configure o arquivo .env
No seu projeto, edite o arquivo .env para que o Prisma use o banco do Docker:

DATABASE_URL="postgresql://usuario:senha@localhost:5434/nome_do_banco?schema=public"
PORT=3001

Troque usuario, senha e nome_do_banco pelos valores definidos no docker-compose.yml.

4. Instale as dependências
Se ainda não fez:

pnpm install

5. Gere o Prisma Client
Você já fez, mas se mudar o schema, rode:

pnpx prisma generate

6. Rode as migrações do banco
Para criar as tabelas no banco:

pnpx prisma migrate dev

Ou, se já tem as tabelas:
pnpm start:dev

7. Inicie o backend NestJS
pnpm start:dev

8. Acesse sua API
Abra o navegador em localhost:3001 para acessar sua aplicação NestJS.