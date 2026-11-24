# TaskFlow - Documento de Design

## 1. Objetivo

Definir a solução estrutural do sistema web TaskFlow, com base no briefing e no documento de requisitos. O design cobre dados, regras, API, telas principais e identidade visual, sem incluir itens fora do escopo.

## 2. Arquitetura geral

O sistema será organizado em camadas simples:

- apresentação: telas web do projeto;
- aplicação: regras de negócio e fluxo do sistema;
- dados: persistência de projetos, integrantes e tarefas;
- validação: permissões, limites de equipe, status e atraso.

### 2.1 Tecnologias definidas

- **Tecnologias:** JavaScript, TypeScript, React, CSS e HTML.
- **Backend:** Node.js 22.5+, Express e SQLite via `node:sqlite`; a API persiste projetos, integrantes e tarefas em banco relacional.
- **Contexto do protótipo:** o usuário é configurado no servidor por `TASKFLOW_USER_NAME` (padrão Ana Lara). As permissões são verificadas por projeto. Esse contexto fixo não substitui autenticação para uma implantação multiusuário.
- **Identidade visual:** logo oficial e estilos definidos no CSS.
- **Qualidade:** validação das regras e testes dos fluxos principais na sessão 08.

Não serão usadas telas ou cadastros para status e prioridade. Esses valores continuarão sendo enums fixos no backend.

### 2.2 Visão funcional do produto

O TaskFlow é pensado como um sistema de gestão escolar colaborativa, em que cada grupo de alunos cria um ambiente fechado de trabalho para um projeto em comum. A partir da criação do projeto, o sistema organiza a equipe, define a divisão das atividades e permite acompanhar o avanço em tempo real. A interface não deve parecer um sistema corporativo pesado; ela precisa ser simples, direta e clara para que estudantes consigam operar rapidamente sem perder tempo entendendo a lógica do app.

O produto deve centralizar a vida do projeto em um único espaço visual. Em vez de espalhar informações por mensagens, grupos de WhatsApp ou planilhas, o usuário entra no sistema e encontra tudo relacionado ao trabalho: quem faz o quê, qual o prazo, em que etapa a tarefa está e quanto do projeto já foi concluído. Esse centro de controle é a base da experiência do TaskFlow.

O projeto é a unidade principal do sistema. Ele deve ser visto como um “espaço de execução” do trabalho acadêmico, com uma identidade própria, responsabilidades definidas e métricas de progresso. Dentro dele, todas as tarefas, integrantes e prazos estão vinculados ao mesmo objetivo. O projeto precisa ser facilmente reconhecível na interface, com dados que ajudam o usuário a responder rapidamente: “o que está sendo feito?”, “quem está levando isso?”, “quais itens estão atrasados?” e “quanto já foi concluído?”.

A tarefa é a unidade mínima de execução. Ela deve ser considerada um item concreto de trabalho, com objetivo claro, responsável, prazo e estado. No sistema, tarefa não é apenas um nome em uma lista; ela representa uma ação que precisa ser feita para o projeto avançar. Por isso, ela deve ser apresentada como um bloco com informações essenciais e com visibilidade suficiente para o integrante saber exatamente o que precisa entregar. Quando a tarefa for visualizada em listagem, ela deve indicar de forma imediata seu status, sua prioridade, seu prazo e seu responsável. Quando aberta em detalhe, deve mostrar o contexto completo e permitir atualização do andamento.

O líder é o responsável pela coordenação do trabalho do projeto. Ele cria o ambiente, define quem entra, organiza a divisão das tarefas e acompanha a situação geral. Em termos de experiência, o líder precisa ter acesso rápido às ações principais: criar projeto, adicionar integrante, remover membro, criar tarefa, editar tarefa, atribuir responsável e alterar status. Essas ações devem ser visualmente destacadas e protegidas por regras de permissão para evitar que qualquer usuário acidentalmente altere dados indevidos.

O integrante é o executor direto do trabalho. Ele visualiza o que foi atribuído a ele, acompanha o prazo, atualiza o status conforme avança e identifica rapidamente se há tarefas atrasadas. A experiência do integrante deve priorizar foco em execução e organização pessoal. Em vez de expor muitos controles administrativos, a interface deve mostrar tarefas por responsabilidade, status atual e próximos vencimentos. O integrante não precisa ter acesso a todas as funções de gestão do projeto, mas precisa ter clareza sobre sua parte no trabalho coletivo.

A interação do sistema deve ser orientada por ações simples e feedback imediato. Quando o líder cria um projeto, a aplicação mostra o novo projeto na listagem. Quando adiciona um integrante, a equipe atualiza em tempo real. Quando cria uma tarefa, ela aparece imediatamente na lista com seus dados principais. Quando o status muda, a tarefa recebe novo visual, atualiza o cálculo de progresso e passa a afetar o painel geral. Esse ciclo de retorno visual é essencial porque o aluno precisa sentir que o sistema responde corretamente ao trabalho real do grupo.

A apresentação visual deve favorecer leitura rápida. Cada tarefa pode ser mostrada em card ou linha, com destaque para o que importa: descrições em texto curto, badges de status, prioridade e prazo, além de nome do responsável. O atraso deve estar visível sem transformar o status em outra coisa; isso é importante para o aluno enxergar risco sem perder a noção do estado atual da atividade. O painel do projeto deve resumir os dados da equipe e do trabalho, servindo como “centro de comando” do projeto.

## 3. Modelo de dados

### 3.1 Entidade Projeto

Campos principais:

- id
- nome
- descricao
- liderId
- dataCriacao
- dataAtualizacao

Regras:

- todo projeto tem 1 líder;
- o projeto tem 1 líder e de 2 a 6 integrantes;
- integrantes podem ser informados por nome ou identificador `@usuario`, mesmo sem participação em outras equipes;
- tarefas iniciais podem ser enviadas na criação do projeto e devem apontar para um integrante ativo desse mesmo projeto;
- o projeto pode ter várias tarefas;
- a estrutura do projeto deve ser consistente com sua equipe e suas tarefas em todas as telas.

Comportamento esperado:

- ao criar um projeto, o sistema registra automaticamente o criador como líder;
- o nome do projeto deve ser legível na listagem e no header das telas de detalhe;
- a descrição deve servir como contexto do trabalho e não como campo técnico incompreensível;
- a edição do projeto deve manter os dados visíveis, atualizados e consistentes com a equipe vinculada.

### 3.2 Entidade Integrante

Campos principais:

- id
- projetoId
- nome
- papel: "Líder" ou "Integrante" (enum fixo)
- dataEntrada
- dataSaida (preenchida quando removido)

Regras:

- cada integrante pertence a um projeto;
- papel "Líder" é um cargo especial (um por projeto);
- integrante removido (dataSaida preenchida) não pode continuar como responsável por tarefas;
- o integrante deve aparecer na equipe do projeto com identificação clara de papel e participação.

Comportamento esperado:

- o nome do integrante deve aparecer em lista de equipe e em filtros de tarefa;
- o papel deve ser exibido visivelmente como “Líder” ou “Integrante”; 
- quando removido, o integrante deixa de ser elegível para atribuição de novas tarefas;
- as tarefas atribuídas a ele devem ser reatribuídas antes de a remoção ser concluída.

### 3.3 Entidade Tarefa

Campos principais:

- id
- projetoId
- titulo
- descricao
- responsavelId
- prioridade: Baixa, Média, Alta
- status: A fazer, Em andamento, Concluída
- prazo
- dataInicio
- dataConclusao
- dataCriacao
- dataAtualizacao
- atrasada: indicador derivado, calculado automaticamente

Regras:

- cada tarefa tem exatamente 1 responsável;
- o responsável deve pertencer ao projeto;
- atraso não é status, é um marcador visual;
- a tarefa pode voltar para status anterior conforme o fluxo definido;
- a tarefa precisa ser interpretável de forma isolada, mas também dentro do contexto do projeto.

Comportamento esperado:

- em listagem, a tarefa deve exibir título, responsável, prazo, prioridade e status;
- em detalhe, a tarefa deve abrir com descrição completa, histórico de estados e ações de atualização;
- ao mudar de status, a tarefa deve refletir automaticamente o novo cálculo de progresso e risco de atraso;
- cada tarefa deve estar sempre vinculada ao projeto correto e ao responsável permitido.

### 3.4 Relacionamentos

- Projeto 1:N com Integrante
- Projeto 1:N com Tarefa
- Tarefa N:1 com Integrante (responsável)

### 3.5 Modelo relacional e cardinalidades

As entidades serão persistidas nas tabelas `projetos`, `integrantes` e `tarefas`:

| Tabela | Chave primária | Chaves estrangeiras | Cardinalidade |
| --- | --- | --- | --- |
| `projetos` | `id` | `lider_id` referencia `integrantes.id` | 1 projeto possui 1 líder e 2 a 6 integrantes |
| `integrantes` | `id` | `projeto_id` referencia `projetos.id` | cada integrante pertence a 1 projeto |
| `tarefas` | `id` | `projeto_id` referencia `projetos.id`; `responsavel_id` referencia `integrantes.id` | cada tarefa pertence a 1 projeto e possui 1 responsável |

Regras de integridade:

- `projetos.lider_id` é obrigatório e identifica exatamente um integrante com papel `Líder`;
- `integrantes.projeto_id` garante a relação Projeto 1:N Integrante;
- `tarefas.projeto_id` garante a relação Projeto 1:N Tarefa;
- `tarefas.responsavel_id` garante a relação Integrante 1:N Tarefa, representada também como Tarefa N:1 Integrante;
- o responsável da tarefa deve pertencer ao mesmo projeto da tarefa;
- integrantes removidos não podem receber novas tarefas;
- exclusões devem respeitar as tarefas vinculadas e exigir reatribuição quando necessário.

### 3.6 Enumerações fixas

Status:

- A fazer
- Em andamento
- Concluída

Prioridade:

- Baixa
- Média
- Alta

Os valores de prioridade são calculados pelo prazo: Alta se atrasada, Média quando faltam até 5 dias (incluindo o dia do vencimento) e Baixa quando faltam mais de 5 dias. Não devem ser escolhidos manualmente. Tarefas concluídas permanecem na lista, mas mostram somente o status de conclusão.

## 4. Regras de negócio no design

### 4.1 Permissões

Líder:

- cria e edita o projeto;
- adiciona e remove integrantes;
- cria, edita e exclui tarefas;
- reatribui qualquer tarefa;
- altera o status de qualquer tarefa do projeto;
- visualiza o painel geral e as tarefas atrasadas.

Integrante:

- visualiza o projeto e a equipe;
- visualiza as tarefas do projeto;
- altera o status apenas das tarefas das quais é responsável;
- não pode adicionar/remover integrantes;
- não pode criar/excluir tarefas;
- não pode reatribuir tarefas de outros integrantes.

### 4.2 Status e datas

- fluxo permitido: A fazer → Em andamento → Concluída, com possibilidade de retorno;
- ao mover para Em andamento, registra a data de início;
- ao mover para Concluída, registra a data de conclusão;
- se a tarefa voltar para status anterior, a data de conclusão deve refletir o estado atual com consistência.

### 4.3 Atraso e progresso

- prazo vencido + tarefa não concluída = marcada como atrasada;
- atraso é um indicador visual, não um status;
- progresso do projeto = tarefas concluídas ÷ total de tarefas.

### 4.4 Consistência de dados

- responsável da tarefa deve existir na equipe do projeto;
- ao remover integrante, todas as tarefas dele devem ser reatribuídas antes da operação continuar;
- a equipe deve respeitar 2 a 6 integrantes, além do líder;
- status e prioridade devem usar somente os valores fixos definidos.

## 5. API proposta

Base: /api

### 5.1 Projetos

- GET /api/projetos
- GET /api/projetos/{id}
- POST /api/projetos — nome, descrição, 2 a 6 integrantes iniciais por nome ou `@usuário`, e tarefas iniciais opcionais; o criador é cadastrado como líder
- PUT /api/projetos/{id}
- DELETE /api/projetos/{id} — requer confirmação explícita

### 5.2 Integrantes

- GET /api/projetos/{id}/integrantes
- POST /api/projetos/{id}/integrantes — aceita pessoas por nome ou `@usuário`, mesmo sem participação em outras equipes
- DELETE /api/projetos/{id}/integrantes/{integranteId}

### 5.3 Tarefas

- GET /api/projetos/{id}/tarefas
- GET /api/projetos/{id}/tarefas/{tarefaId}
- POST /api/projetos/{id}/tarefas
- PUT /api/projetos/{id}/tarefas/{tarefaId}
- DELETE /api/projetos/{id}/tarefas/{tarefaId} — requer confirmação explícita
- PATCH /api/projetos/{id}/tarefas/{tarefaId}/responsavel
- PATCH /api/projetos/{id}/tarefas/{tarefaId}/status

### 5.4 Dashboard

- GET /api/projetos/{id}/dashboard
- GET /api/tarefas — lista tarefas dos projetos acessíveis, com filtros
- GET /api/relatorios — resumo calculado dos projetos acessíveis

Resposta esperada:
```json
{
  "totalTarefas": 10,
  "tarefasConcluidas": 3,
  "progresso": 30,
  "tarefasAtrasadas": [{ "id": 1, "titulo": "...", "prazo": "2026-08-20", "responsavel": "João" }],
  "tarefasPorStatus": { "A fazer": 5, "Em andamento": 2, "Concluída": 3 },
  "tarefasPorResponsavel": [{ "nome": "João", "quantidade": 4 }]
}
```

## 6. Telas principais

### 6.1 Listagem de projetos

- header com logo do TaskFlow;
- cards com resumo do projeto;
- botão **Fazer projeto**, que abre uma página dedicada de criação;
- indicadores de membros, tarefas e progresso.

### 6.1.1 Criação do projeto

A página de criação ocupa a área principal disponível e se adapta a telas menores. O líder pode adicionar de 2 a 6 integrantes, incluindo usuários informados pelo identificador `@usuario`, e incluir tarefas iniciais. Para cada tarefa, seleciona um responsável da própria equipe e prazo; a prioridade é calculada automaticamente. O projeto, os integrantes e as tarefas são persistidos juntos, com as tarefas vinculadas ao projeto e ao integrante escolhido.

### 6.2 Detalhe do projeto

- nome do projeto;
- resumo e ações do líder;
- painel de progresso;
- lista de tarefas atrasadas;
- navegação para equipe, tarefas e dashboard.

### 6.3 Gestão da equipe

- lista de integrantes;
- papel de cada membro;
- botão de adicionar integrante (somente líder);
- botão de remover integrante (somente líder);
- bloqueio da remoção quando houver tarefas pendentes de reatribuição.

### 6.4 Listagem de tarefas

- filtros por status, responsável, prioridade e prazo;
- visão da tarefa com status, prioridade, prazo e responsável;
- botão de criação de tarefa para o líder;
- destaque visual para tarefas atrasadas.

### 6.5 Detalhe da tarefa

- título, descrição, responsável, prioridade e prazo;
- status atual;
- data de início e conclusão;
- indicador de atraso;
- ação de alteração de status conforme permissão.

### 6.6 Dashboard do projeto

- percentual de progresso;
- total de tarefas;
- tarefas concluídas;
- tarefas atrasadas;
- distribuição por status.

## 7. Componentes principais da interface

- header com logo;
- navegação por projeto;
- cards de resumo;
- badge de status;
- badge de prioridade;
- badge de atraso;
- tabela ou lista de tarefas;
- filtros;
- formulário de projeto;
- formulário de tarefa;
- modal de confirmação para exclusão ou remoção.

## 8. Identidade visual

- **Direção:** editorial escolar contemporânea, acolhedora e organizada, sem aparência de sistema corporativo pesado.
- **Paleta:** fundo marfim `#F4EFE8`, superfície clara `#F9F5EF`, azul acinzentado principal `#7E9BB0`, azul profundo para textos `#1D3745`, verde sálvia para conclusão `#7EA58D`, amarelo queimado para alertas `#C89C52` e bordas azuladas translúcidas.
- **Tipografia:** Inter para leitura e interface, com pesos 400, 500, 600, 700 e 800; Serif para indisponibilidade da fonte.
- **Composição:** shell centralizado, header com logo, navegação lateral persistente e conteúdo em colunas responsivas.
- **Superfícies:** transparências suaves, bordas finas, sombras discretas e cantos arredondados de até 22px nos painéis principais.
- **Hierarquia:** títulos em azul profundo, textos auxiliares em azul acinzentado, ações primárias em azul, status concluído em verde e alertas em amarelo.
- **Navegação:** a home é a tela inicial; Dashboard, Projetos, Equipe, Tarefas e Relatórios são acessados pelo menu lateral.
- **Feedback:** badges distinguem status, prioridade e atraso; atraso é sempre um marcador visual separado do status.
- **Responsividade:** em telas menores, as colunas viram uma única coluna e a navegação permanece legível e acessível.
- **Acessibilidade:** contraste adequado, foco visível, textos objetivos e controles com áreas de toque confortáveis.

## 9. Cobertura do design em relação ao requisito

O design cobre os itens obrigatórios do projeto:

- projeto, equipe e tarefas;
- papéis de líder e integrante;
- listas fixas de status e prioridade;
- permissões por perfil;
- atualização de status com datas;
- integração de atraso, filtros e progresso;
- visão geral do projeto e da tarefa;
- ausência de telas de cadastro para listas fixas;
- itens fora do escopo não contemplados.

## 10. Especificação detalhada das telas implementadas

### 10.1 Shell global

Todas as telas usam o mesmo shell visual, composto por header, logo, perfil resumido, botão de ação principal, navegação lateral e área de conteúdo. O perfil mostra apenas o nome e o ícone de Ana Lara. A navegação mantém a tela atual destacada e não deve exibir “API ativa” ou outros indicadores técnicos para o usuário final.

### 10.2 Home

A Home é a entrada padrão da aplicação. Sua composição é inspirada em um painel diário de acompanhamento, com hierarquia visual clara:

1. Saudação para Ana Lara e texto curto de contexto.
2. Quatro indicadores: projetos ativos, tarefas pendentes, tarefas em andamento e tarefas concluídas.
3. Lista resumida de projetos recentes, com progresso e link para o detalhe.
4. Lista de próximas tarefas, ordenada pelos prazos mais próximos.
5. Atividade recente associada aos integrantes e tarefas reais dos projetos.

Nenhum nome utilizado na Home pode ser inventado apenas para preencher espaço. Os nomes devem vir dos integrantes existentes nos projetos.

### 10.3 Projetos

Projetos é uma tela de seleção e resumo. Cada projeto dos quais Ana Lara participa aparece em uma área de largura confortável, contendo somente as informações necessárias para decidir qual abrir. A lista não deve repetir a equipe inteira nem a lista completa de tarefas.

Cada resumo é um link para o detalhe do respectivo projeto. A rota deve carregar o identificador do projeto, evitando que o usuário veja tarefas ou integrantes de outro projeto.

### 10.4 Detalhe do projeto

O detalhe é a tela de execução e administração contextual. Ele contém:

- identificação visual do projeto;
- descrição completa;
- data de criação e data de atualização;
- gráfico circular ou equivalente de progresso;
- total de tarefas, concluídas, atrasadas e integrantes;
- barra de progresso;
- lista completa das tarefas do projeto;
- responsável, status, prazo, prioridade calculada e atraso de cada tarefa;
- equipe exclusivamente daquele projeto;
- controles administrativos visíveis apenas ao líder.

O controle “Nova tarefa” abre um formulário com título, descrição, prazo e responsável. O controle “Integrante” abre a inclusão de uma pessoa ainda não cadastrada. Cada integrante que não seja o líder possui ação de remoção. A confirmação e a validação de reatribuição são obrigatórias antes da remoção.

### 10.5 Dashboard

O Dashboard não mistura os indicadores dos projetos em um único bloco detalhado. Ele exibe um bloco independente para cada projeto. Cada bloco calcula seus próprios valores e lista somente as tarefas vinculadas a ele:

- percentual de progresso;
- total de tarefas;
- tarefas concluídas;
- tarefas atrasadas;
- barra ou gráfico de progresso;
- tarefas do projeto com responsável, status, prazo e prioridade calculada.

O Dashboard não deve apresentar dois ou mais atalhos equivalentes para a página global de Tarefas. O menu lateral permanece como acesso principal.

### 10.6 Equipe

A tela Equipe lista integrantes reais, agrupados ou identificados pelo projeto ao qual pertencem. O papel Líder/Integrante pode ser mostrado nesta tela porque explica a autorização e a composição da equipe. Esse papel não deve ser repetido no perfil do cabeçalho.

### 10.7 Tarefas

A tela global Tarefas exibe tarefas dos projetos acessíveis ao usuário. Cada item deve informar título, descrição, projeto, responsável, status, prazo e prioridade calculada. Os filtros previstos são status, responsável e prioridade. O filtro não modifica os dados, apenas altera a visualização.

### 10.8 Relatórios

Cada projeto possui um relatório separado com descrição, contagem de tarefas e atrasos, distribuição por status e lista de tarefas com responsáveis e prioridades. Não são exibidos integrantes nem bloco de progresso geral. Os dados devem pertencer exclusivamente ao projeto selecionado.

## 11. Regras de interação e estados

- carregamento sem hash abre `home`;
- mudança de hash atualiza a tela sem recarregar toda a página;
- clique em um resumo de projeto abre o projeto correspondente;
- criação de tarefa atualiza o detalhe e seus indicadores;
- inclusão ou remoção de integrante atualiza a equipe do projeto;
- remoção com tarefas atribuídas apresenta erro e não altera o projeto;
- falha de comunicação não deve apagar permanentemente os dados já carregados na interface;
- listas vazias devem mostrar uma mensagem contextual, como “Nenhuma tarefa cadastrada neste projeto”;
- controles administrativos não aparecem para integrantes que não sejam líderes daquele projeto.

## 12. Cenário inicial documentado

O estado inicial contém dois projetos acessíveis por Ana Lara:

| Projeto | Criado em | Atualizado em | Tarefas iniciais |
| --- | --- | --- | --- |
| Trabalho de Matemática | 18/05/2026 | 15/08/2026 | Revisar exercícios; Montar apresentação |
| Projeto de Ciências | 03/07/2026 | 20/08/2026 | Preparar experimento; Coletar dados; Montar relatório final |

Ana Lara é líder do Trabalho de Matemática e integrante do Projeto de Ciências. Por isso, pode administrar o primeiro projeto e apenas consultar o segundo. Os demais nomes utilizados devem ser os integrantes já registrados: Eduardo Caio, Giovanna, Alana, Milena, Luísa e Yasmim.