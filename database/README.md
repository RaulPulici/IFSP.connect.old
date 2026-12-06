# Banco de dados MySQL

## 1. Criar o banco

Importe o arquivo `schema.sql` em MySQL Workbench ou execute:

```sql
SOURCE database/schema.sql;
```

O script cria o banco `ifsp_connect`, as tabelas e os cursos iniciais.
Ele também cria a tabela `usuarios` para as contas de acesso.

## 2. Configurar a API

Copie `.env.example` para `.env` e informe os dados locais do MySQL:

```text
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=ifsp_connect
DB_USER=usuario_mysql
DB_PASSWORD=senha_mysql
```

Nunca envie o arquivo `.env` ao controle de versão.

## 3. Executar o projeto

Inicie o projeto em um servidor PHP configurado com a extensão `pdo_mysql`, por exemplo:

```powershell
php -S localhost:5500
```

Depois acesse `http://localhost:5500`.

## 4. Criar uma conta de acesso

Com o MySQL configurado, crie um usuário pelo terminal:

```powershell
php api/criar_usuario.php
```

O nome de usuário aceita letras sem acento, números, ponto, hífen e sublinhado.
A senha precisa ter ao menos 12 caracteres. O banco armazena somente o hash da
senha. Depois, use o botão **Entrar** no cabeçalho do site.

A senha é digitada no terminal durante a criação da conta. Em produção, publique
o site apenas por HTTPS e proteja o acesso ao terminal e ao arquivo `.env`.
