# TaskFlow - Documento de Requisitos

## 1. Visão geral

O TaskFlow é um sistema web para gerenciamento de projetos e tarefas em grupos de trabalho escolares. Seu objetivo é centralizar a organização das atividades, reduzir a dispersão de informações em canais de comunicação e dar visibilidade clara do andamento real das entregas.

O sistema deve apoiar a rotina de alunos e grupos escolares em três pontos principais:

- criação e acompanhamento de projetos;
- distribuição de tarefas por integrante;
- acompanhamento de progresso e de atrasos por prazo.

## 2. Objetivo do sistema

O sistema deve permitir que grupos escolares organizem projetos, distribuam responsabilidades e acompanhem o progresso das tarefas com foco em entregas acadêmicas, evitando que informações importantes fiquem dispersas em conversas e mensagens.

## 2.1 Definições de domínio

### Projeto

Projeto é o contexto principal do trabalho escolar. Ele representa uma entrega, atividade ou tema de grupo, como um trabalho de disciplina, apresentação, pesquisa, desenvolvimento de aplicação ou tarefa coletiva. Cada projeto deve possuir um nome, uma breve descrição e um conjunto de pessoas responsáveis pela execução. O projeto funciona como um espaço fechado, dentro do qual todas as tarefas, membros e indicadores pertencem ao mesmo objetivo. A estrutura do projeto deve ser simples de entender para um aluno, mas suficientemente rigorosa para manter organização e controle.

Cada projeto deve ter exatamente um líder, que é a pessoa responsável por iniciar, organizar e supervisionar o andamento do trabalho. O líder também é quem define quem participa do projeto e como as tarefas serão distribuídas. O sistema deve tratar o projeto como a unidade central de gestão, e todas as ações do usuário passam a ser interpretadas dentro do escopo desse projeto.

### Líder

O líder é a pessoa responsável pela criação e coordenação do projeto. Ele é quem decide a composição da equipe e é o único perfil autorizado a adicionar ou remover integrantes, criar ou excluir tarefas e editar informações gerais do projeto. O líder também acompanha o progresso do trabalho como um todo e toma decisões sobre ajustes, reatribuição de responsabilidades e organização da entrega final.

Na interface, o líder deve ter acesso a ações administrativas e à visão geral do projeto, como criação de tarefa, remoção de membros, edição de dados e acompanhamento de indicadores de desempenho. O sistema deve manter esse papel visível e sempre garantir que as ações sensíveis sejam protegidas por regras de permissão.

### Integrante

Integrante é a pessoa que participa do projeto e executa as tarefas atribuídas a ele. Ele pode visualizar o projeto, acompanhar o que foi designado para si e alterar o status de suas próprias tarefas conforme o progresso. O integrante não é responsável por definir a estrutura do projeto, criar tarefas em nome do grupo ou remover outros membros, pois essas ações ficam restritas ao líder.

Cada integrante deve pertencer ao projeto como membro ativo e deve ter sua participação registrada no contexto da equipe. Ele também deve ser identificado pelo papel dentro do projeto, que pode ser “Líder” ou “Integrante”. O sistema deve garantir que não haja ambiguidade em relação a quem pode alterar o quê.

### Tarefa

Tarefa é a unidade de trabalho dentro do projeto. Ela representa uma atividade específica que precisa ser executada para contribuir para a entrega final. Uma tarefa normalmente inclui um título, uma descrição, um responsável, um prazo, uma prioridade e um status de progresso. Ela existe como um item de execução individual, mas sempre está vinculada ao contexto maior do projeto.

Uma tarefa deve ser clara o suficiente para que qualquer integrante consiga entender o que precisa ser feito. Ela pode ser algo como “revisar introdução”, “montar slides”, “organizar pesquisa”, “finalizar apresentação” ou “validar resultados”. O sistema deve permitir que a tarefa tenha um único responsável e que esse responsável esteja dentro do mesmo projeto, evitando conflitos de atribuição ou fraudes de responsabilidade.

### Responsável da tarefa

O responsável da tarefa é o integrante designado para executá-la. Cada tarefa deve ter exatamente um responsável, e esse responsável deve fazer parte da equipe do projeto. Quando um integrante é removido do projeto, o sistema deve impedir que ele continue sendo responsável por tarefas sem que elas sejam reatribuídas. A responsabilidade é um elemento essencial da organização e deve ser facilmente visualizada em todas as listagens e telas de detalhe da tarefa.

### Status da tarefa

O status representa em que fase a tarefa se encontra dentro do fluxo de execução. Os valores permitidos são fixos e limitados a:

- A fazer- Em andamento
- Concluída

A tarefa deve transitar de acordo com uma sequência lógica: A fazer → Em andamento → Concluída. Contudo, o sistema também permite retorno para fases anteriores, quando necessário. Isso permite que o grupo reabra uma tarefa, retorne uma atividade para revisão ou ajuste e continue o acompanhamento do projeto sem perder o histórico do processo.

### Prazo e atraso

O prazo é a data limite definida para a tarefa. Quando a tarefa está vencida e ainda não está concluída, ela deve ser marcada como atrasada. Esse atraso não deve ser confundido com status da tarefa, pois a tarefa continua sendo, por exemplo, “Em andamento” mesmo que tenha passado do prazo. A marcação de atraso funciona como sinal de alerta para ajudar o grupo a priorizar as entregas e agir antes da data final da atividade.

### Progresso do projeto

O progresso do projeto é o percentual de tarefas concluídas em relação ao total de tarefas dentro daquele projeto. A fórmula é simples: tarefas concluídas ÷ total de tarefas. Esse cálculo deve ser exibido para mostrar o nível de avanço da entrega geral e deve ser atualizado automaticamente conforme as tarefas mudam de status.

### Painel do projeto

O painel do projeto é a área de visão geral, onde o usuário consegue acompanhar o estado do trabalho sem ter que abrir cada tarefa individualmente. Esse painel deve mostrar indicadores como o percentual de progresso, número de tarefas, quantidade de tarefas concluídas, quantidade de tarefas atrasadas e distribuição dos itens por status ou por responsável. O painel é especialmente importante para líderes e integrantes que precisam tomar decisão rápida sobre o que precisa ser ajustado antes da entrega.

### Visão funcional do sistema

O sistema deve ser compreendido como um ambiente de organização entre pessoas, tarefas e prazos. A criação do projeto define o contexto; a equipe organiza a execução; as tarefas dividem o trabalho; os status registram o progresso; os prazos identificam riscos; e o painel transforma essa informação em visão geral útil para tomada de decisão. Em poucas palavras, o TaskFlow deve permitir que o grupo veja “quem faz o quê, em que etapa, até quando e quanto do projeto já foi concluído”.

## 3. Requisitos funcionais

### 3.1 Cadastro e gerenciamento de projetos

- RF01: O sistema deve permitir que o líder cadastre um novo projeto com informações mínimas necessárias para identificação do trabalho.
- RF02: O sistema deve permitir que o líder edite os dados do projeto, quando necessário.
- RF03: O sistema deve permitir que o líder exclua um projeto, desde que a operação seja confirmada e respeite as regras de negócio.
- RF04: O sistema deve associar cada projeto a exatamente um líder.
- RF05: O sistema deve permitir que o líder adicione integrantes ao projeto.
- RF06: O sistema deve permitir que apenas o líder remova integrantes do projeto.
- RF07: A equipe de um projeto deve manter a regra de 2 a 6 integrantes, além do líder.

### 3.2 Gerenciamento da equipe

- RF08: O sistema deve listar os integrantes do projeto em uma área de equipe.
- RF09: O sistema deve permitir a visualização do papel de cada pessoa no projeto (líder ou integrante).
- RF10: O sistema deve impedir que um integrante seja removido se houver tarefas a ele atribuídas sem reatribuição.
- RF11: O sistema deve exigir que qualquer tarefa responsável por um integrante removido seja reatribuída antes que o projeto continue em operação regular.

### 3.3 Criação e gerenciamento de tarefas

- RF12: O sistema deve permitir que o líder crie tarefas vinculadas a um projeto.
- RF13: O sistema deve permitir que o líder exclua tarefas do projeto.
- RF14: O sistema deve permitir que o líder edite os dados das tarefas.
- RF15: Cada tarefa deve possuir exatamente um responsável, que deve pertencer ao projeto.
- RF16: O sistema deve impedir a atribuição de responsável fora do projeto.
- RF17: O sistema deve permitir a reatribuição de uma tarefa para outro integrante do projeto.
- RF18: O sistema deve manter o campo de prazo da tarefa.
- RF19: O sistema deve permitir que a tarefa tenha prioridade de acordo com a lista fixa: Baixa, Média, Alta.

### 3.4 Atualização de status

- RF20: O sistema deve disponibilizar os status predefinidos: A fazer, Em andamento e Concluída.
- RF21: O sistema deve permitir que a tarefa transite entre status conforme a sequência: A fazer → Em andamento → Concluída, com possibilidade de retorno em qualquer ponto da sequência.
- RF22: Quando uma tarefa for movida para Em andamento, o sistema deve registrar a data de início.
- RF23: Quando uma tarefa for movida para Concluída, o sistema deve registrar a data de conclusão.
- RF24: O integrante só pode alterar o status de tarefas das quais é responsável.
- RF25: O líder pode alterar o status de qualquer tarefa do projeto.
- RF26: O sistema deve manter o status da tarefa independente do marcador "Atrasada", que não é um status.

### 3.5 Listagem, filtros e visão geral

- RF27: O sistema deve listar as tarefas do projeto com filtros por status, responsável, prioridade e prazo.
- RF28: O sistema deve permitir que o usuário visualize todas as tarefas do projeto de forma agrupada ou individualizada.
- RF29: O sistema deve exibir o percentual de progresso do projeto conforme a regra: tarefas concluídas ÷ total de tarefas.
- RF30: O sistema deve destacar tarefas atrasadas quando o prazo estiver vencido e a tarefa ainda não estiver concluída.
- RF31: O sistema deve apresentar um painel com o progresso geral do projeto e as tarefas atrasadas.
- RF32: O sistema deve permitir que o líder e os integrantes consultem a situação geral do projeto sem expor dados fora do escopo.

## 4. Requisitos não funcionais

### 5.1 Usabilidade

- RNF01: A interface deve ser clara e objetiva, com pouca curva de aprendizado para uso em ambiente escolar.
- RNF02: As ações principais devem estar acessíveis em poucos passos.

### 5.2 Performance

- RNF03: O sistema deve responder rapidamente para listagens e alterações de tarefas em projetos com quantidade moderada de dados.
- RNF04: O sistema deve manter navegação fluida mesmo com múltiplas tarefas e membros na mesma tela.

### 5.3 Confiabilidade

- RNF05: O sistema deve impedir a atribuição de responsáveis inválidos.
- RNF06: O sistema deve evitar inconsistências de status e de equipe em processos de remoção e reatribuição.

### 5.4 Manutenibilidade

- RNF07: A estrutura do sistema deve separar regras de negócio, dados e apresentação para facilitar manutenção futura.

### 5.5 Acessibilidade e identidade visual

- RNF08: A interface deve respeitar princípios básicos de contraste e legibilidade.
- RNF09: A identidade visual deve incorporar a logo oficial do TaskFlow, conforme a disponibilidade da arte fornecida pela equipe.

## 6. Histórias de usuário

### 6.1 Líder

- HU01: Como líder, eu quero criar um projeto para organizar o trabalho do grupo escolar.
- HU02: Como líder, eu quero adicionar e remover integrantes para montar a equipe correta.
- HU03: Como líder, eu quero criar e excluir tarefas para dividir o trabalho da equipe.
- HU04: Como líder, eu quero atribuir uma tarefa a um integrante do projeto para distribuir responsabilidades.
- HU05: Como líder, eu quero atualizar o status de qualquer tarefa para acompanhar o andamento do projeto.
- HU06: Como líder, eu quero visualizar o progresso do projeto e as tarefas atrasadas para tomar decisões antes da entrega.

### 6.2 Integrante

- HU07: Como integrante, eu quero visualizar as tarefas que me foram atribuídas para saber o que preciso fazer.
- HU08: Como integrante, eu quero alterar o status das minhas tarefas para registrar o que foi concluído e o que está em andamento.
- HU09: Como integrante, eu quero saber se uma tarefa está atrasada para priorizar a entrega.
- HU10: Como integrante, eu quero receber a reatribuição de tarefas quando o projeto for ajustado para continuar fazendo meu trabalho corretamente.

## 7. Regras de negócio obrigatórias

- RB01: Cada projeto deve possuir um líder e de 2 a 6 integrantes.
- RB02: O líder é o único usuário autorizado a adicionar e remover integrantes.
- RB03: O líder é o único usuário autorizado a criar e excluir tarefas.
- RB04: Cada tarefa deve ter exatamente um responsável, e esse responsável deve ser integrante do projeto.
- RB05: Integrantes só podem alterar o status das tarefas das quais são responsáveis.
- RB06: O líder pode alterar o status de qualquer tarefa do projeto.
- RB07: Os status permitidos são: A fazer, Em andamento e Concluída.
- RB08: A sequência de status é A fazer → Em andamento → Concluída, podendo voltar para qualquer etapa anterior.
- RB09: Ao mover uma tarefa para Em andamento, deve ser registrada a data de início.
- RB10: Ao mover uma tarefa para Concluída, deve ser registrada a data de conclusão.
- RB11: Prazo vencido + tarefa não concluída = marcador Atrasada, que não é um status.
- RB12: O progresso do projeto deve ser calculado como: tarefas concluídas ÷ total de tarefas.
- RB13: Integrantes removidos não podem continuar sendo responsáveis por tarefas; as tarefas devem ser reatribuídas.
- RB14: O sistema deve respeitar as listas fixas de status e prioridade, sem criar telas de cadastro para esses valores.

## 8. Listas fixas

### 8.1 Status

- A fazer
- Em andamento
- Concluída

### 8.2 Prioridade

- Baixa
- Média
- Alta

Essas listas devem ser tratadas como valores fixos e reutilizáveis em formulários e filtros, sem se tornarem telas independentes de cadastro ou manutenção.

## 9. Fora do escopo

Os seguintes itens estão fora do escopo do TaskFlow neste momento:

- comentários;
- chat;
- histórico de conversa;
- anexos;
- arquivos;
- subtarefas;
- checklist;
- dependências;
- controle de horas;
- Gantt;
- Kanban com drag-and-drop;
- recuperação de senha;
- confirmação de e-mail;
- login social;
- mais de 2 perfis;
- notificações;
- pagamentos;
- aplicativo mobile;
- PWA;
- exportação;
- impressão formatada;
- LGPD;
- backup;
- deploy em produção;
- integrações externas.

## 10. Resumo do escopo funcional principal

O sistema deve cobrir a criação de projetos, a montagem da equipe, a criação e distribuição de tarefas, o acompanhamento de status, os filtros de listagem, o cálculo de progresso e o destaque de tarefas atrasadas. Esse conjunto é suficiente para dar suporte ao problema principal do briefing: a perda de controle sobre as tarefas de trabalhos escolares na véspera da entrega.

## 11. Critérios de aceite principais

- CA01: Um projeto só pode existir com um líder definido e uma equipe válida de 2 a 6 integrantes.
- CA02: Um integrante não pode alterar o status de uma tarefa que não seja sua.
- CA03: O líder consegue alterar qualquer tarefa dentro do projeto.
- CA04: Tarefas com prazo vencido e não concluídas aparecem como atrasadas sem alterar o status da tarefa.
- CA05: O progresso do projeto é calculado corretamente a partir das tarefas concluídas sobre o total.
- CA06: Ao remover um integrante, suas tarefas devem ser reatribuídas antes de continuar o fluxo regular.

## 12. Observação de produto

A logo oficial do TaskFlow deve ser considerada como parte da identidade visual do sistema e deve ser incorporada futuramente em elementos de UI, como header, navegação, marca e páginas principais, conforme o design do produto.

## 13. Especificações complementares da interface

Esta seção registra decisões posteriores ao escopo inicial e deve ser usada junto com os requisitos anteriores. Em caso de dúvida sobre a apresentação visual, estas regras descrevem o comportamento esperado das telas implementadas.

### 13.1 Usuário atual e visibilidade

- O usuário usado no estado inicial da interface é **Ana Lara**.
- Ana Lara participa dos dois projetos disponíveis: **Trabalho de Matemática** e **Projeto de Ciências**.
- A tela Projetos deve exibir somente projetos nos quais Ana Lara esteja cadastrada como integrante ativa.
- Como ela participa dos dois projetos, os dois devem aparecer na listagem atual.
- A participação da usuária em um projeto não deve duplicar ou misturar os dados de outro projeto.
- Os nomes dos integrantes devem ser obtidos dos dados já existentes no projeto. Não devem ser inventados nomes para preencher a interface.

### 13.2 Perfil no cabeçalho

- O cabeçalho deve mostrar somente o nome **Ana Lara** e o ícone/avatar correspondente.
- O cabeçalho não deve exibir “Líder”, “Integrante”, “Administrador” ou outro cargo ao lado ou abaixo do nome.
- A remoção do cargo visual do cabeçalho não remove o papel armazenado no projeto.
- Os papéis continuam sendo necessários para autorização e podem aparecer na tela Equipe, onde têm significado funcional.

### 13.3 Home e navegação

- A Home é a primeira tela aberta quando não existe rota selecionada.
- A Home deve conter saudação, resumo de indicadores, projetos recentes, próximas tarefas e atividade recente.
- Os indicadores da Home devem ser calculados a partir dos dados atuais: projetos ativos, tarefas pendentes, tarefas em andamento e tarefas concluídas.
- Projetos recentes devem permitir abrir o detalhe do projeto correspondente.
- Próximas tarefas devem ser ordenadas pelo prazo, sem criar tarefas fictícias.
- A navegação lateral deve oferecer Início, Dashboard, Projetos, Equipe, Tarefas e Relatórios.
- O Dashboard não deve repetir vários links para a página Tarefas. A navegação lateral é o acesso global para essa página.

### 13.4 Tela Projetos

- Projetos é uma tela de resumo, não uma tela de execução detalhada.
- Cada projeto deve ocupar uma área de leitura confortável na largura normal do conteúdo.
- O resumo deve mostrar nome, descrição curta, quantidade de tarefas, quantidade de integrantes, percentual concluído e data de atualização.
- O resumo não deve listar todas as tarefas do projeto.
- O resumo não deve listar a equipe completa do projeto.
- A equipe deve ser consultada na tela Equipe ou no detalhe do projeto.
- Cada resumo deve ser clicável e abrir a página exclusiva daquele projeto.

### 13.5 Página exclusiva do projeto

- Cada projeto deve possuir uma página de detalhe identificada pelo seu id, por exemplo `#projeto/proj-1`.
- O detalhe deve mostrar nome, descrição, data de criação e data da última atualização.
- O detalhe deve apresentar um gráfico de progresso do projeto.
- O detalhe deve mostrar, separadamente, percentual de progresso, total de tarefas, tarefas concluídas, tarefas atrasadas e quantidade de integrantes.
- O gráfico e as métricas devem considerar somente as tarefas daquele projeto.
- A lista de tarefas do detalhe deve mostrar título, descrição, responsável, status, prazo, urgência e indicador de atraso.
- O detalhe deve mostrar a equipe vinculada ao projeto, sem misturar integrantes de outros projetos.
- O detalhe deve oferecer um link de retorno para Projetos.

### 13.6 Permissões e ações do líder

- Quando Ana Lara for líder do projeto, o detalhe deve mostrar ações para adicionar integrante, remover integrante e criar tarefa.
- O líder não pode ser removido pelo botão de remoção de integrante.
- A remoção de integrante deve exigir confirmação explícita.
- A remoção deve ser recusada quando o integrante ainda possuir tarefas atribuídas, pois as tarefas precisam ser reatribuídas primeiro.
- A mensagem de recusa deve explicar que existem tarefas pendentes de reatribuição.
- O formulário de inclusão deve usar somente nomes válidos e ainda não cadastrados naquele projeto.
- O formulário de criação de tarefa deve exigir título, descrição, prazo e responsável.
- O responsável selecionado deve ser um integrante ativo do projeto atual.
- Quando Ana Lara for somente integrante, o detalhe deve permitir consulta, mas não deve mostrar ações administrativas de líder.
- A interface deve refletir a autorização real do projeto; não basta esconder uma ação se o backend não validar a operação.

### 13.7 Datas dos projetos

- Os projetos devem possuir datas distintas para não parecerem criados no mesmo momento.
- O Trabalho de Matemática deve usar 18/05/2026 como data de criação e 15/08/2026 como última atualização.
- O Projeto de Ciências deve usar 03/07/2026 como data de criação e 20/08/2026 como última atualização.
- As datas devem ser exibidas em formato legível no resumo ou no detalhe.
- A data de atualização deve ser posterior à data de criação do mesmo projeto.
- As datas das tarefas podem ser diferentes das datas dos projetos e devem continuar representando o ciclo de cada tarefa.

### 13.8 Status, prioridade e urgência

- Status e urgência são informações diferentes.
- Os status continuam sendo somente A fazer, Em andamento e Concluída.
- Atrasada é um marcador visual e nunca deve substituir o status.
- A interface deve calcular a urgência operacional usando o prazo da tarefa:
	- Alta: tarefa atrasada ou com até 9 dias restantes;
	- Média: prazo entre 10 e 15 dias restantes;
	- Baixa: prazo com mais de 15 dias restantes.
- A página Tarefas deve permitir filtrar por status, responsável e urgência.
- Os filtros podem ser combinados e devem atualizar a lista sem alterar os dados persistidos.
- A prioridade fixa original do domínio continua existindo para validação; a urgência exibida é uma classificação operacional baseada no prazo.
