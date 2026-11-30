# Stocker Web

Aplicação web para controle de estoque de pequenos negócios. O sistema permite
gerenciar produtos e categorias, registrar entradas e saídas e acompanhar alertas
de estoque baixo.

## Escopo e funcionalidades

- Login e logout com autenticação JWT.
- Dashboard com indicadores, alertas, gráfico e movimentações recentes.
- Cadastro, consulta, edição, busca/filtro e inativação de produtos.
- Cadastro, consulta, edição e exclusão de categorias.
- Registro e estorno de movimentações de estoque.
- Interface responsiva, rotas protegidas e página 404.

## Navegação

| Rota | Acesso | Tela |
| --- | --- | --- |
| `/login` | Público | Autenticação |
| `/dashboard` | Protegido | Visão geral do estoque |
| `/produtos` | Protegido | Produtos e movimentação rápida |
| `/movimentacoes` | Protegido | Histórico, busca, filtro e estorno |
| `/categorias` | Protegido | Cadastro e organização de categorias |
| Demais rotas | — | Página 404 |

## Tecnologias

- React, React Router e Vite
- JavaScript
- Vitest, React Testing Library, `user-event` e jsdom para testes de componentes.

## Como executar

### Requisitos

- Node.js
- npm
- A Stocker API em execução e acessível pelo navegador.

### Executar localmente

1. Baixe o ZIP ou clone o projeto no seu dispositivo

2. Extraia (caso tenha baixado pelo ZIP) e acesse a pasta do projeto

3. Abra um terminal na pasta e instale as dependências:

   ```sh
   npm install
   ```

4. Crie um arquivo `.env.local` na raiz do projeto:

   ```env
   VITE_API_URL=(substituir pelo endereço onde a API está rondando)
   ```

   Essa variável de ambiente define qual é o endereço da Stocker API que o app deve acessar.

   Observações:  
   - Se essa variável não for definida, o front-end usa `http://localhost:8080` automaticamente.

   - Não coloque senhas, tokens ou outras informações privadas em variáveis que começam com `VITE_*`: elas são incluídas no código enviado ao navegador.

5. Inicie a API e o banco de dados seguindo as instruções do projeto de back-end.

6. Inicie o front-end:

   ```sh
   npm run dev
   ```

   > O Vite informa no terminal o endereço local da aplicação. Normalmente é algo como `http://localhost:5173`.

O sistema automaticamente cria uma conta **admin** com senha **123456**.

## Comandos

```sh
npm run dev       # inicia o servidor de desenvolvimento
npm run test      # executa os testes uma vez
npm run lint      # verifica o código com Oxlint
npm run build     # gera a versão de produção em dist/
npm run preview   # serve localmente a versão de produção
```

> Os testes de componentes simulam as respostas da API; eles não substituem a verificação manual da integração com a API real.

## Integração com a API

O front-end envia e recebe JSON. O login é público; as demais rotas abaixo exigem o cabeçalho `Authorization: Bearer <token>`. O token é recebido no login e enviado pelo serviço `apiFetch`.

| Método e rota | Uso no front-end | Resposta de sucesso |
| --- | --- | --- |
| `POST /auth/login` | Autenticar usuário. Corpo: `{"username":"...","password":"..."}` | `200`; `{token, id, nome, username, role}` |
| `GET /dashboard/resumo` | Carregar indicadores do dashboard | `200`; `{totalProdutos, totalUnidadesEmEstoque, valorTotalEstoque, produtosEmAlerta, produtosSemEstoque, entradasHoje, saidasHoje}` |
| `GET /alertas` | Listar produtos com estoque baixo | `200`; lista de `{produtoId, produtoNome, categoriaNome, imagemUrl, quantidadeAtual, estoqueMinimo, quantidadeFaltante, percentualEstoque, severidade}` |
| `GET /dashboard/movimentacoes-por-dia?dias=7` | Dados diários do gráfico | `200`; lista de `{data, entradas, saidas}` |
| `GET /dashboard/movimentacoes-recentes?limite=6` | Movimentações recentes do dashboard | `200`; lista de movimentações |
| `GET /categorias` | Listar categorias | `200`; lista de `{id, nome, descricao}` |
| `POST /categorias` | Criar categoria. Corpo: `{nome, descricao}` | `201`; categoria criada |
| `PUT /categorias/{id}` | Editar categoria. Corpo: `{nome, descricao}` | `200`; categoria atualizada |
| `DELETE /categorias/{id}` | Excluir categoria sem produtos vinculados | `204`; sem corpo |
| `GET /produtos` | Listar produtos | `200`; lista de produtos |
| `GET /produtos/opcoes-categorias` | Carregar categorias para filtros e formulários | `200`; lista de `{id, nome, descricao}` |
| `POST /produtos` | Criar produto. Corpo: `{nome, preco, quantidadeAtual, estoqueMinimo, imagemUrl, categoriaId}` | `201`; produto criado |
| `PUT /produtos/{id}` | Editar produto. Corpo: `{nome, preco, estoqueMinimo, imagemUrl, categoriaId}` | `200`; produto atualizado |
| `DELETE /produtos/{id}` | Inativar produto, preservando o histórico | `204`; sem corpo |
| `GET /movimentacoes?size=50&sort=data,desc` | Listar movimentações recentes | `200`; página com a lista no campo `content` |
| `POST /movimentacoes` | Registrar movimento. Corpo: `{produtoId, tipo, quantidade, observacao}` | `201`; movimentação criada |
| `POST /movimentacoes/{id}/estornar` | Estornar movimento e reverter o saldo | `200`; movimentação atualizada |
| `DELETE /movimentacoes` | Limpar o histórico, após confirmação na interface | `204`; sem corpo |

- Uma resposta de produto contém `{id, nome, preco, quantidadeAtual,
estoqueMinimo, imagemUrl, ativo, categoriaId, categoriaNome, estoqueBaixo}`.

- Uma resposta de movimentação contém `{id, produtoId, produtoNome, imagemUrl, categoriaNome, tipo, quantidade, estoqueAnterior, estoquePosterior, observacao, data, estornada}`. `tipo` é `ENTRADA` ou `SAIDA`.

- O cadastro de produto inicia o saldo em zero. Se for informada uma quantidade inicial, o front-end registra uma movimentação de entrada separada. Alterações posteriores de saldo também devem ser feitas por movimentações.

### Erros e validações

A API retorna erros JSON com os campos `status`, `error`, `message`,
`timestamp` e, quando aplicável, `fieldErrors`. Códigos comuns:

- `400 Bad Request`: dados inválidos.
- `401 Unauthorized`: credenciais inválidas ou token ausente, inválido ou expirado. O front-end remove a sessão e retorna à tela de login.
- `403 Forbidden`: usuário sem permissão.
- `404 Not Found`: recurso inexistente.
- `409 Conflict`: conflito de regra de negócio, como categoria vinculada a produtos.

## Publicação

Configure `VITE_API_URL` no ambiente de build com a URL pública da API. A API deve permitir a origem do site via CORS e, quando publicado, ser acessada por HTTPS. Não use `localhost` na configuração de produção.

**URL do app publicado:** (ainda falta fazer o deploy para preencher)

## Equipe

| Integrante | Responsabilidade inicial |
| --- | --- |
| Davi Lopes | Fundação e login |
| Adam Costa | Dashboard |
| Luiz Felipe Benedito | Produtos |
| Gabriel Henrique | Movimentações |
| Lucas Albuquerque | Categorias e qualidade |
