# Gestão de Projetos de Grupo

## Equipe 5 — Givanna e Ana Lara

### Contexto: grupos de trabalho da escola precisam organizar as tarefas dos seus projetos.

### Problema: as tarefas se perdem em conversas de WhatsApp e ninguém sabe o status real na véspera da entrega.

### Atores: Líder do grupo (cria o projeto, monta a equipe e distribui tarefas), Integrante (executa e atualiza suas
 tarefas).

### Entidades principais: Projeto · Tarefa · Integrante.

## Funcionalidades macro:
    1. Cadastro de projetos (título, descrição, prazo final) e da equipe de integrantes
    2. Criação de tarefas com responsável, prazo, prioridade e status
    3. Listagem de tarefas com filtro por status, responsável e atraso
    4. Atualização de status da tarefa pelo responsável
    5. Painel com progresso do projeto (% concluído) e tarefas atrasadas

## Regras de negócio:
1. Cada projeto tem 1 líder e de 2 a 6 integrantes. Só o líder adiciona/remove integrantes e cria/exclui tarefas.
2. Toda tarefa tem exatamente um responsável, que precisa ser integrante do projeto.
3. O integrante só altera o status das tarefas em que é responsável; o líder altera qualquer uma.
4. Fluxo de status: A fazer → Em andamento → Concluída, podendo voltar. Ao concluir, o sistema grava a data.
5. Tarefa com prazo vencido e não concluída recebe o marcador Atrasada (marcador visual, não um status).
6. Progresso = tarefas concluídas ÷ total. Integrante removido não pode continuar responsável por tarefas — precisam ser reatribuídas.

## Listas fixas: Status da tarefa: A fazer · Em andamento · Concluída. Prioridade: Baixa · Média · Alta.

### Fora do escopo (não fazer):
    1. Comentários, chat ou histórico de conversa na tarefa
    2. Anexos e arquivos
    3. Subtarefas, checklist interno ou dependência entre tarefas
    4. Controle de horas trabalhadas, gráfico de Gantt e kanban com arrastar-e-soltar — a listagem simples basta


///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

## AVALIAÇÃO — 3º BIMESTRE

### 1\. SPECS

Os três arquivos de especificação devem ser entregues **completos**:

- `REQUIREMENTS.md`
- `DESIGN.md`
- `TASKS.md`

#### 1.1 `REQUIREMENTS.md` — Requisitos

O arquivo deve:

- Definir claramente o **propósito principal do projeto**.
- Começar pelo problema/objetivo central do sistema.
- Corrigir, ajustar e **limitar os requisitos ao escopo principal**.
- Não incluir funcionalidades que não sejam necessárias para cumprir o propósito principal.
- Servir como referência para impedir a criação de funcionalidades fora do escopo.

**Regra principal:** o projeto deve começar pelo que ele realmente precisa fazer.

> Exemplo: se o projeto é uma padaria, o foco inicial é **fazer pão**, e não criar um dashboard administrativo.

---

#### 1.2 `DESIGN.md` — Design e Arquitetura

O arquivo deve apresentar a arquitetura completa da solução.

##### Backend

Deve deixar claro que existe um **backend com API**, especificando:

- Tecnologia utilizada, por exemplo:
- Node.js
- Express
- PostgreSQL
- Sequelize ou outro ORM
- Estrutura da aplicação.
- Responsabilidades do backend.
- Modelos/entidades principais.
- Rotas da API.
- Métodos HTTP.
- Parâmetros necessários.
- Respostas esperadas.
- Regras importantes de cada rota.

**As rotas precisam ser testáveis.**

A definição das rotas deve estar detalhada no `DESIGN.md`, pois **a implementação e os testes das rotas serão a primeira etapa do desenvolvimento**.

##### Frontend

O design do frontend deve especificar os componentes **por página**.

Para cada página, indicar:

- Objetivo da página.
- Componentes necessários.
- Dados consumidos.
- Interações principais.
- Comunicação com a API.

**Importante:** não começar pelo dashboard. O frontend deve começar pelas telas necessárias para realizar o propósito principal do projeto.

##### Código

O `DESIGN.md` **deve conter código quando necessário**, especialmente para exemplificar:

- Estrutura de rotas.
- Contratos da API.
- Interfaces/tipos.
- Estruturas relevantes da arquitetura.

---

#### 1.3 `TASKS.md` — Tasks

As tarefas devem estar organizadas em **ordem de implementação**.

A regra principal é:

**BACKEND → FRONTEND**

Primeiro devem ser criadas e validadas as partes fundamentais do backend. Depois, o desenvolvimento deve avançar para o frontend.

O `TASKS.md` também **deve conter código quando necessário**, relacionado às tarefas de implementação.

---

### 2\. PROTÓTIPO

Após a definição das specs, desenvolver o protótipo seguindo **estritamente o que foi definido nos três arquivos**.

A implementação deve respeitar:

1. `REQUIREMENTS.md` → **o que o sistema precisa fazer**
2. `DESIGN.md` → **como o sistema será construído**
3. `TASKS.md` → **em qual ordem será construído**

---

## REGRAS DA AVALIAÇÃO

### O que NÃO fazer

1. **Não gerar código aleatoriamente.**
2. Nenhum código deve ser criado "na doida".
3. Toda implementação deve estar fundamentada nas specs.

2. **Não começar pelo dashboard.**
3. O desenvolvimento deve começar pelo propósito principal do projeto.

3. **Não criar funcionalidades fora do escopo.**
4. Não adicionar telas, componentes, APIs ou funcionalidades que não sejam necessárias ao objetivo principal.

### Foco principal

1. **Começar pelo propósito principal do projeto.**
2. **Corrigir, ajustar e limitar os requisitos** no `REQUIREMENTS.md`.
3. **Definir a arquitetura e as rotas da API** no `DESIGN.md`.
4. **Detalhar e tornar as rotas testáveis.**
5. **Especificar os componentes do frontend por página.**
6. **Organizar as tasks na ordem correta**, começando pelo backend e depois seguindo para o frontend.

## ORDEM ESPERADA

**Propósito → Requisitos → Design/Arquitetura → API/Rotas → Testes das rotas → Frontend → Protótipo**

### Entrega final

Devem ser entregues **3 arquivos completos**:

```
REQUIREMENTS.md
DESIGN.md
TASKS.md
```

E então o protótipo deve ser implementado **seguindo esses documentos, sem extrapolar o escopo definido**.