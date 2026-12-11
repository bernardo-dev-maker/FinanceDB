# 💰 Financial Aurora — Controle Financeiro Pessoal

Aplicação Fullstack para gestão de finanças pessoais, permitindo o controle de múltiplas contas, registro de transações (receitas e despesas) e acompanhamento visual da saúde financeira.

##  Sobre o Projeto
Este projeto foi desenvolvido para consolidar conhecimentos avançados em desenvolvimento Fullstack, aplicando regras de negócio reais, integração entre front-end e back-end, e foco em uma excelente Experiência do Usuário (UX).

##  Tecnologias Utilizadas
*   **Front-end:** Vue.js 3, JavaScript, Bootstrap 5, ApexCharts (Gráficos), SweetAlert2 (Alertas).
*   **Back-end:** C# / .NET 9, ASP.NET Core Web API, **Dapper** (Micro-ORM).
*   **Banco de Dados:** SQL Server (utilizando Queries manuais, Stored Procedures e Views para otimização de consultas).

##  Destaques Técnicos e Funcionalidades
*   **Alta Performance com Dapper:** Utilização do micro-ORM Dapper para mapeamento rápido de dados e execução de queries complexas diretamente no SQL Server.
*   **Dashboard Interativo:** Gráficos dinâmicos (ApexCharts) para visualização de gastos por categoria e fluxo de caixa mensal.
*   **Gestão de Múltiplas Contas:** Cadastro de contas bancárias e carteiras com controle de saldo inicial.
*   **Orçamento Mensal:** Barra de progresso que calcula o percentual da renda comprometida no mês, consumindo dados de uma View do banco (`vw_ProgressoOrcamentoMensal`).
*   **Privacidade de Dados (UX):** Botão para ocultar/mostrar os saldos na tela (funcionalidade "Privacy Mode").
*   **Arquitetura Back-end:** Camadas bem definidas com Controllers, Repositories (utilizando injeção de dependência) e Models.

##  Como executar o projeto localmente
1. Clone o repositório.
2. Execute os scripts SQL para criar o banco de dados `FinancasDB` no seu SQL Server (incluindo tabelas, views e procedures).
3. Abra a solução no Visual Studio (`FinancasApp.sln`), ajuste a string de conexão no `appsettings.json` e inicie a API.
4. Abra o arquivo `index.html` da pasta do front-end no navegador (ou utilize a extensão Live Server).

---
Desenvolvido por [Bernardo Joaquim Domingos](https://github.com/bernardo-dev-maker)
