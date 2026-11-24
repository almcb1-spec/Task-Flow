# TaskFlow - Documento de Tasks

## 1. Objetivo

Descrever o plano de implementação do sistema TaskFlow em 8 sessões sequenciais, com dependências claras entre tarefas. Cada sessão constrói sobre as anteriores, partindo da infraestrutura básica até validação final e fechamento.

## 2. Estrutura geral

O projeto segue uma progressão técnica clara:

- Sessões 01-02: infraestrutura, permissões e persistência
- Sessões 03-04: entidades principais e CRUD
- Sessões 05-06: regras de negócio e filtros
- Sessões 07-08: visualização, dashboard e validação

## 2.1 Stack técnica e direção visual

As tecnologias definidas são JavaScript, TypeScript, React, CSS e HTML. Elas serão utilizadas na construção da interface, dos componentes, dos estilos e das interações do sistema.

A estética seguirá uma direção editorial escolar contemporânea: logo oficial no header, fundo marfim, superfícies claras, azul acinzentado como ação principal, azul profundo para texto, verde sálvia para conclusão e amarelo queimado para alertas. A tipografia será Inter, com fallback sans-serif. O layout usará shell centralizado, navegação lateral, painéis translúcidos, bordas finas, sombras discretas e responsividade para uma coluna em telas menores.

---

## 3. Sessão 01 — Setup, navegação e segurança

### 3.1 T01.01 — Preparar base + logo + identidade visual

Estruturar a aplicação web com suporte à marca oficial do TaskFlow.

Deve ser feito:

- criar estrutura base (pastas, componentes principais, organização de projeto)
- disponibilizar logo oficial como asset
- aplicar a logo no header e interfaces principais
- estabelecer paleta visual consistente

Regras:

- identidade visual deve refletir a marca oficial do TaskFlow
- não devem existir telas de cadastro para status ou prioridade
- logo deve aparecer em pontos visuais centrais

Dependências: nenhuma.

### 3.2 T01.02 — Navegação entre telas principais

Definir o shell da aplicação e rotas para as principais telas.

Deve ser feito:

- montar shell com header, sidebar/navegação lateral
- definir rotas: listagem de projetos, detalhe do projeto, equipe, tarefas, dashboard
- organizar layouts de listagem e detalhe
- garantir navegação consistente entre telas

Regras:

- navegação deve ser acessível a partir de qualquer tela
- layouts devem respeitar a organização definida no design
- funcionalidade deve estar pronta para receber módulos nas sessões seguintes

Dependências: T01.01

### 3.2.1 T01.02A — Home e navegação contextual

Deve ser feito:

- definir a Home como rota inicial da aplicação;
- criar navegação lateral com Início, Dashboard, Projetos, Equipe, Tarefas e Relatórios;
- destacar visualmente a rota ativa;
- criar cards de projetos recentes e links para o detalhe de cada projeto;
- evitar atalhos repetidos para Tarefas dentro do Dashboard;
- manter o shell compartilhado entre todas as telas.

Regras:

- quando não houver rota, abrir a Home;
- o menu deve permanecer acessível em qualquer tela;
- a rota de detalhe deve carregar somente o projeto selecionado;
- o perfil do cabeçalho deve mostrar apenas nome e ícone, sem cargo.

Dependências: T01.01, T01.02

### 3.3 T01.03 — Contexto de usuário, perfis e permissões

Implementar o sistema de controle de acesso por projeto.

Deve ser feito:

- criar contexto de usuário que rastreie perfil (líder ou integrante) dentro de cada projeto
- definir regras de acesso: líder gerencia projeto e todas as tarefas; integrante altera só suas tarefas
- validar permissões antes de persistir qualquer operação sensível
- bloquear operações não autorizadas com resposta clara

Regras:

- existem apenas dois perfis relevantes: líder e integrante
- líder pode acessar e modificar projeto, equipe e qualquer tarefa
- integrante pode visualizar o projeto e alterar apenas status de tarefas suas
- validação ocorre em cada operação crítica

Dependências: T01.02

---

## 4. Sessão 02 — Banco de dados

### 4.1 T02.01 — Entidade Projeto

Implementar a tabela/entidade principal que centraliza o projeto e seus dados.

Deve ser feito:

- criar entidade Projeto com campos: id, nome, descricao, liderId, dataCriacao, dataAtualizacao
- definir chave primária e relacionamentos com líder, integrantes e tarefas
- estruturar o registro de `projetos` com `id` como chave primária e `lider_id` como referência obrigatória
- persistir dados de forma consistente e validada

Regras:

- cada projeto tem 1 líder obrigatoriamente
- o projeto mantém vínculo com integrantes (1:N) e tarefas (1:N)
- dados básicos do projeto devem estar validados antes de persistência

Dependências: T01.03

### 4.2 T02.02 — Entidade Integrante

Persistir a equipe do projeto e seus papéis.

Deve ser feito:

- criar entidade Integrante com campos: id, projetoId, nome, papel (Líder/Integrante), dataEntrada, dataSaída
- associar cada integrante a um projeto de forma obrigatória
- estruturar o registro de `integrantes` com `id` como chave primária e `projeto_id` como referência obrigatória
- registrar datas de entrada e saída quando aplicáveis (saída é preenchida ao remover)

Regras:

- cada integrante pertence a um único projeto
- o papel deve ser válido (Líder ou Integrante)
- integrante removido (dataSaída preenchida) não pode continuar como responsável por tarefas

Dependências: T02.01

### 4.3 T02.03 — Entidade Tarefa

Implementar a entidade central que representa o trabalho a ser executado.

Deve ser feito:

- criar entidade Tarefa com campos: id, projetoId, titulo, descricao, responsavelId, status, prioridade, prazo, dataInicio, dataConclusao, dataCriacao, dataAtualizacao
- associar tarefa ao projeto e ao responsável (integrante)
- estruturar o registro de `tarefas` com `id`, `projeto_id` e `responsavel_id` como referências correspondentes
- garantir que responsável pertence ao projeto da tarefa

Regras:

- cada tarefa tem exatamente 1 responsável obrigatório
- responsável deve ser integrante ativo do projeto
- status e prioridade usam enumerações fixas (sem flexibilidade)
- tarefa pode voltar para status anterior conforme regras de fluxo

Dependências: T02.02

### 4.4 T02.04 — Enums fixos e validações estruturais

Definir as enumerações e limites do sistema.

Deve ser feito:

- definir enum Status: A fazer, Em andamento, Concluída
- definir enum Prioridade: Baixa, Média, Alta
- implementar validação de limite de equipe: 1 líder + 2 a 6 integrantes por projeto
- rejeitar qualquer tentativa de criar dados fora dessas especificações

Regras:

- status e prioridade são listas fixas e não podem ser customizadas
- limite mínimo de equipe: 2 integrantes + 1 líder (total 3)
- limite máximo de equipe: 6 integrantes + 1 líder (total 7)
- nenhuma tela de cadastro deve existir para status ou prioridade

Dependências: T02.03

### 4.5 T02.05 — Integridade relacional e persistência

Deve ser feito:

- configurar a persistência dos dados;
- habilitar chaves estrangeiras;
- garantir Projeto 1:N Integrante;
- garantir Projeto 1:N Tarefa;
- garantir Integrante 1:N Tarefa, ou Tarefa N:1 Integrante;
- impedir responsável de tarefa pertencente a outro projeto;
- substituir o armazenamento temporário sem alterar as regras de negócio.

Regras:

- toda relação obrigatória deve rejeitar registros órfãos;
- remoção de integrante com tarefas atribuídas exige reatribuição;
- a cardinalidade e as restrições devem ser cobertas por testes.

Dependências: T02.01, T02.02, T02.03, T02.04

---

## 5. Sessão 03 — Projeto e equipe

### 5.1 T03.01 — Criar e listar projetos

Permitir ao líder registrar projetos e visualizá-los.

Deve ser feito:

- criar formulário de criação de projeto com campos: nome, descrição
- implementar API de criação de projeto (POST /api/projetos)
- implementar listagem de projetos do usuário (GET /api/projetos)
- exibir em cada projeto: nome, descrição, líder, número de integrantes, progresso geral

Regras:

- somente líder pode criar projetos
- projeto deve ter líder válido e estrutura de equipe conforme regras de limite
- listagem exibe apenas projetos aos quais o usuário tem acesso

Dependências: T02.01, T02.02

### 5.1.1 T03.01A — Resumo e detalhe individual do projeto

Deve ser feito:

- transformar cada projeto da listagem em um resumo clicável;
- exibir no resumo nome, descrição curta, total de tarefas, integrantes, progresso e data de atualização;
- não exibir a lista completa de tarefas ou equipe no resumo;
- criar rota de detalhe identificada pelo id do projeto;
- exibir no detalhe datas de criação e atualização;
- criar link de retorno para a listagem de Projetos;
- garantir que Ana Lara visualize os dois projetos dos quais participa.

Regras:

- a tela Projetos deve ocupar a largura normal disponível;
- o detalhe nunca pode misturar tarefas ou integrantes de projetos diferentes;
- os projetos do estado inicial devem ter datas distintas: Matemática em 18/05/2026 e Ciências em 03/07/2026;
- atualizações iniciais devem ser 15/08/2026 e 20/08/2026, respectivamente.

Dependências: T03.01, T02.01, T02.02, T02.03

### 5.2 T03.02 — Editar e excluir projetos

Permitir ao líder manter o projeto atualizado ou removê-lo.

Deve ser feito:

- implementar edição de projeto (PUT /api/projetos/{id})
- implementar exclusão de projeto com confirmação (DELETE /api/projetos/{id})
- validar que apenas o líder pode executar essas operações
- exigir confirmação antes de excluir

Regras:

- somente líder pode editar ou excluir o projeto
- operações devem validar permissão antes de persistência
- exclusão deve exigir confirmação explícita do usuário

Dependências: T03.01

### 5.3 T03.03 — Gestão da equipe

Permitir ao líder gerenciar quem integra o projeto.

Deve ser feito:

- criar tela de equipe exibindo lista de integrantes
- implementar listagem de integrantes (GET /api/projetos/{id}/integrantes)
- implementar adição de integrante (POST /api/projetos/{id}/integrantes)
- validar limite de 2 a 6 integrantes além do líder
- mostrar papel de cada pessoa (líder ou integrante)

Regras:

- somente líder pode adicionar integrantes
- sistema deve bloquear adição se limite máximo for atingido
- cada integrante deve ser validado como pertencente ao projeto

Dependências: T03.01, T02.02

### 5.4 T03.04 — Remoção de integrante com reatribuição

Permitir ao líder remover integrantes mantendo integridade de tarefas.

Deve ser feito:

- implementar remoção de integrante (DELETE /api/projetos/{id}/integrantes/{integranteId})
- validar existência de tarefas atribuídas ao integrante
- bloquear remoção enquanto houver tarefas pendentes de reatribuição
- exigir que o líder reatribua todas as tarefas antes de finalizar remoção

Regras:

- integrante removido não pode continuar como responsável por tarefas
- remoção deve ser bloqueada com mensagem clara sobre tarefas pendentes
- após reatribuição de todas as tarefas, operação pode ser concluída

Dependências: T03.03, T04.03

### 5.5 T03.05 — Ações administrativas no detalhe do projeto

Deve ser feito:

- exibir o botão de adicionar integrante somente para o líder do projeto;
- exibir o botão de remoção para integrantes que não sejam o líder;
- impedir a remoção do líder;
- solicitar confirmação antes da remoção;
- exibir mensagem clara quando houver tarefas que exigem reatribuição;
- exibir o formulário de nova tarefa somente para o líder;
- usar exclusivamente integrantes e nomes válidos já existentes.

Regras:

- Ana Lara pode administrar o Trabalho de Matemática, onde é líder;
- Ana Lara pode consultar o Projeto de Ciências, onde é integrante;
- esconder um botão não substitui a validação obrigatória no backend;
- após uma operação bem-sucedida, o detalhe deve ser atualizado com os dados atuais.

Dependências: T03.01A, T03.03, T03.04, T04.02

---

## 6. Sessão 04 — CRUD de tarefas

### 6.1 T04.01 — Listagem de tarefas

Exibir as tarefas do projeto para consulta e acompanhamento.

Deve ser feito:

- implementar listagem de tarefas por projeto (GET /api/projetos/{id}/tarefas)
- exibir para cada tarefa: título, descrição, responsável, status, prioridade, prazo
- preparar a estrutura para filtros nas sessões seguintes
- garantir que usuário vê apenas dados do projeto ao qual tem acesso

Regras:

- tarefa deve aparecer no contexto do projeto correto
- dados exibidos devem estar consistentes com a persistência
- usuário só acessa dados de projeto em que participa (validar permissão)

Dependências: T03.01, T02.03

### 6.2 T04.02 — Criar, editar e excluir tarefas

Permitir ao líder gerenciar o ciclo completo de tarefas.

Deve ser feito:

- implementar criação de tarefa (POST /api/projetos/{id}/tarefas) com campos: título, descrição, responsável e prazo; a prioridade é calculada automaticamente
- implementar edição de tarefa (PUT /api/projetos/{id}/tarefas/{tarefaId})
- implementar exclusão de tarefa (DELETE /api/projetos/{id}/tarefas/{tarefaId}) com confirmação
- validar autorização (apenas líder) antes de cada operação
- validar que responsável pertence ao projeto

Regras:

- somente líder pode criar, editar e excluir tarefas
- responsável deve ser integrante ativo do projeto
- prioridade e status devem usar valores das enumerações fixas
- tarefas fora do projeto não são aceitas

Dependências: T04.01, T03.03

### 6.3 T04.03 — Reatribuição de responsável

Permitir troca de responsável sem quebrar integridade do projeto.

Deve ser feito:

- implementar operação de reatribuição de responsável
- validar que novo responsável é integrante ativo do projeto
- atualizar a tarefa refletindo mudança em listagem e detalhe
- refletir mudança em tempo real nas telas relevantes

Regras:

- novo responsável deve pertencer ao projeto
- líder pode reatribuir qualquer tarefa do projeto
- sistema rejeita responsável fora do projeto com mensagem clara

Dependências: T04.02, T03.04

---

## 7. Sessão 05 — Status, prioridade e regras de negócio

### 7.1 T05.01 — Implementar fluxo de status

Aplicar a transição correta de status na tarefa.

Deve ser feito:

- criar lógica de status com três estados: A fazer, Em andamento, Concluída
- validar sequência permitida de transição (A fazer → Em andamento → Concluída)
- permitir retorno para fases anteriores dentro do fluxo
- refletir status na API (PATCH /api/projetos/{id}/tarefas/{tarefaId}/status) e nas telas

Regras:

- fluxo permitido: A fazer → Em andamento → Concluída, com possibilidade de retorno a estados anteriores
- status fora da lista fixa não é aceito
- validação deve ocorrer antes de persistência

Dependências: T04.02

### 7.2 T05.02 — Implementar autorização de alteração de status

Garantir que o perfil correto altere o status das tarefas.

Deve ser feito:

- validar que líder pode alterar qualquer tarefa do projeto
- validar que integrante altera apenas tarefas de sua responsabilidade
- bloquear operação indevida com resposta clara
- implementar em cada endpoint de alteração de status

Regras:

- integrante só altera status de tarefas das quais é responsável
- líder pode alterar status de qualquer tarefa do projeto
- validação ocorre antes de persistência; operação rejeitada se não autorizada

Dependências: T05.01, T01.03

### 7.3 T05.03 — Registrar datas de início e conclusão

Persistir as datas relevantes do ciclo da tarefa.

Deve ser feito:

- ao mudar tarefa para "Em andamento", registrar dataInicio automaticamente
- ao mudar tarefa para "Concluída", registrar dataConclusao automaticamente
- exibir datas no detalhe da tarefa
- manter datas consistentes no fluxo (ex: se voltar para fases anteriores, limpar dataConclusao se necessário)

Regras:

- dataInicio preenchida apenas ao iniciar tarefa (primeira vez que entra em "Em andamento")
- dataConclusao preenchida ao concluir tarefa (entra em "Concluída")
- datas devem refletir o estado atual da tarefa

Dependências: T05.01

### 7.4 T05.04 — Calcular prioridade pelo prazo

Calcular a prioridade da tarefa conforme os dias restantes até o prazo.

Deve ser feito:

- calcular prioridade alta para tarefa atrasada
- calcular prioridade média quando faltarem até 5 dias, incluindo o dia do vencimento
- calcular prioridade baixa quando faltarem mais de 5 dias
- exibir prioridade na listagem e no detalhe

Regras:

- prioridade deve ser recalculada com base no prazo atual
- os valores exibidos são Baixa, Média e Alta
- prioridade não pode ser escolhida manualmente

Dependências: T04.02, T02.04

---

## 8. Sessão 06 — Atraso, filtros e listagem

### 8.1 T06.01 — Implementar indicador de tarefa atrasada

Identificar automaticamente tarefas vencidas e não concluídas.

Deve ser feito:

- calcular atraso conforme regra: prazo vencido + tarefa não concluída = atrasada
- expor o indicador em listagem e detalhe da tarefa
- manter status e atraso separados visualmente (atraso é um marcador, não um status)
- recalcular automaticamente quando prazo, status ou data mudarem

Regras:

- atraso não é status; a tarefa mantém seu status original
- tarefa concluída nunca aparece como atrasada (mesmo se prazo vencido)
- indicador visual deve deixar claro que é um aviso, não uma mudança de estado

Dependências: T05.01, T05.03

### 8.1.1 T06.01A — Calcular prioridade pelo prazo

Deve ser feito:

- calcular a quantidade de dias restantes até o prazo;
- classificar como Alta tarefas atrasadas;
- classificar como Média tarefas com prazo em até 5 dias, incluindo o dia do vencimento;
- classificar como Baixa tarefas com prazo em mais de 5 dias;
- exibir a prioridade calculada ao lado do status sem substituir o status original;
- aplicar a mesma classificação em listagens e detalhes.

Regras:

- a data atual deve participar do cálculo;
- a prioridade deve ser recalculada conforme o prazo;
- prazo e status continuam sendo dados próprios da tarefa;
- atraso é um marcador separado e não altera o status;
- tarefas concluídas permanecem listadas, mas exibem somente o status de conclusão.

Dependências: T05.03, T06.01

### 8.2 T06.02 — Implementar filtros de tarefa

Permitir consulta organizada da lista de tarefas por critérios múltiplos.

Deve ser feito:

- implementar filtros: status, responsável, prioridade, prazo, atraso
- permitir combinação de filtros simultaneamente
- garantir que filtros usam apenas valores definidos no projeto
- refletir filtros na API (query parameters) e nas telas

Regras:

- filtros usam apenas valores válidos (enums fixos ou membros reais do projeto)
- responsável deve ser integrante ativo do projeto
- combinações de filtros devem produzir resultados coerentes

Dependências: T04.01, T06.01

---

## 9. Sessão 07 — Dashboard e progresso

### 9.1 T07.01 — Implementar cálculo de progresso do projeto

Calcular o percentual de conclusão do projeto com base em tarefas concluídas.

Deve ser feito:

- contar total de tarefas do projeto
- contar tarefas com status "Concluída"
- calcular progresso = tarefas concluídas ÷ total de tarefas (resultado em percentual)
- expor resultado no resumo do projeto e no painel
- implementar endpoint (GET /api/projetos/{id}/dashboard ou similar)

Regras:

- cálculo deve seguir exatamente a fórmula definida
- resultado deve ser atualizado sempre que status mudar
- tratamento de caso especial: projeto com zero tarefas (ex: 0%)

Dependências: T04.01, T05.01

### 9.2 T07.02 — Implementar dashboard do projeto

Mostrar estado geral do projeto para acompanhamento de progresso e riscos.

Deve ser feito:

- criar painel exibindo: progresso geral (percentual), total de tarefas, tarefas concluídas
- listar tarefas atrasadas em seção destacada
- mostrar distribuição de tarefas por status
- incluir resumo de tarefas por responsável (quantas cada integrante tem)
- acessível para líder e integrantes do projeto

Regras:

- painel deve refletir dados reais do projeto
- atraso não deve aparecer como status no painel
- atualização de dados deve ser consistente com outras telas

Dependências: T06.01, T07.01

### 9.3 T07.03 — Dashboard separado por projeto

Deve ser feito:

- criar um bloco independente para cada projeto acessível;
- mostrar descrição e identificação do projeto;
- exibir gráfico ou indicador circular de progresso;
- exibir total de tarefas, concluídas, atrasadas e percentual do próprio projeto;
- listar as tarefas daquele projeto com responsável, status, prazo e prioridade calculada;
- evitar métricas globais dentro do bloco de um projeto;
- manter o Dashboard sem atalhos repetidos para Tarefas.

Regras:

- o Trabalho de Matemática e o Projeto de Ciências devem possuir blocos separados;
- alterar ou adicionar tarefa em um projeto deve atualizar somente os valores relacionados a ele e os totais gerais necessários;
- nenhum bloco pode apresentar tarefa de outro projeto.

Dependências: T03.01A, T06.01A, T07.01, T07.02

### 9.4 T07.04 — Página exclusiva do projeto

Deve ser feito:

- montar o cabeçalho contextual do projeto;
- apresentar gráfico circular de progresso;
- apresentar lista completa das tarefas;
- apresentar equipe do projeto;
- adicionar tarefa por formulário com título, descrição, prazo e responsável;
- adicionar integrante por formulário;
- remover integrante com confirmação e regra de reatribuição;
- ocultar ações administrativas de usuários que não sejam líderes.

Regras:

- a página deve ser acessada a partir do card em Projetos ou Home;
- os dados exibidos devem pertencer exclusivamente ao id presente na rota;
- o responsável da tarefa deve ser um integrante ativo do projeto;
- a criação e a inclusão devem atualizar a tela após resposta bem-sucedida.

Dependências: T03.05, T04.02, T04.03, T07.03

---

## 10. Sessão 08 — Validação e encerramento

### 10.1 T08.01 — Validação integrada de regras de negócio

Garantir que todas as regras definidas no design funcionam juntas sem conflitos.

Deve ser feito:

- testar fluxos completos: criar projeto, adicionar equipe, criar tarefas, alterar status
- validar permissões funcionam conforme design (líder vs integrante)
- verificar cálculos corretos (progresso, atraso)
- testar limite de equipe (rejeita < 2 integrantes ou > 6)
- validar relacionamentos mantêm integridade (tarefa não pode ter responsável fora do projeto)
- documentar testes realizados

Regras:

- fluxos devem refletir exatamente as regras do documento de design
- nenhuma operação deve quebrar integridade das entidades
- sistema rejeita dados inválidos com mensagens claras

Dependências: T07.02, T05.02, T03.04

### 10.2 T08.02 — Verificação de cobertura de escopo

Confirmar que sistema implementa todas as funcionalidades do documento de requisitos.

Deve ser feito:

- mapear cada requisito funcional (RF01-RF32) para tarefa realizada
- mapear cada requisito não-funcional para implementação correspondente
- listar funcionalidades entregues e confirmar cobertura
- documentar qualquer funcionalidade fora de escopo ou não realizada
- resolver pendências ou justificar exclusões com evidência

Regras:

- todas as funcionalidades descritas no escopo devem estar implementadas
- requisitos não-funcionais (segurança, performance) devem ser atendidos
- desvios devem ser documentados e justificados

Dependências: T08.01
