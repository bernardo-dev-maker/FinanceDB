USE FinancasDB;
GO

---Tabela de Usuários---
CREATE TABLE Usuarios (
	Id INT IDENTITY(1,1) PRIMARY KEY,
	Nome VARCHAR(100) NOT NULL,
	Email VARCHAR(100) NOT NULL UNIQUE,
	SenhaHash VARCHAR(255) NOT NULL,
	DatatCadastro DATETIME DEFAULT GETDATE()
);



---Tabela de Categorias---
CREATE TABLE Categorias (
	Id INT IDENTITY(1,1) PRIMARY KEY,
	UsuarioId INT NOT NULL,
	Nome VARCHAR(50) NOT NULL,
	Tipo VARCHAR(10) NOT NULL,
	FOREIGN KEY (UsuarioId) REFERENCES Usuarios(Id)
);


-----Tabela de Contas
CREATE TABLE Contas (
	Id INT IDENTITY(1,1) PRIMARY KEY,
	UsuarioId INT NOT NULL,
	NomeConta VARCHAR(50) NOT NULL, ---eX: Nubank, carteira,reserva de emergência
	TipoConta VARCHAR(30) NOT NULL, ---Ex: Conta corrente, Dinheiro,
	SaldoInicial DECIMAL(18,2) NOT NULL DEFAULT 0.00,
	FOREIGN KEY (UsuarioId) REFERENCES Usuarios(Id)
);

---Tabelas de Transações(Movimentações Financeiras)
CREATE TABLE Transacoes (
	Id INT IDENTITY(1,1) PRIMARY KEY,
	UsuarioId INT NOT NULL,
	ContaId INT NOT NULL,
	CategoriaId INT NOT NULL,
	Descricao VARCHAR(150) NOT NULL,
	Valor DECIMAL(18,2) NOT NULL,
	Tipo VARCHAR(10) NOT NULL, ---RECEITA OU DESPESA
	DataVencimento DATE NOT NULL,
	DataPagamento DATE NULL, ---Pode ser NULL se ainda estiver 'Pendente'
	Status VARCHAR(10) NOT NULL DEFAULT 'Pendente',
	Observacao VARCHAR(MAX) NULL,
	FOREIGN KEY (UsuarioId) REFERENCES Usuarios(Id),
	FOREIGN KEY (ContaId) REFERENCES Contas(Id),
	FOREIGN KEY (CategoriaId) REFERENCES Categorias(Id)
);


----Tabela de Orçamentos(Teto de Gastos por Categorias)
CREATE TABLE Orcamentos (
	Id INT IDENTITY(1,1) PRIMARY KEY,
	UsuarioId INT NOT NULL,
	CategoriaId INT NOT NULL,
	Mes INT NOT NULL,
	Ano INT NOT NULL,
	ValorLimite DECIMAL(18,2) NOT NULL,
	FOREIGN KEY (UsuarioId) REFERENCES Usuarios(Id),
	FOREIGN KEY (CategoriaId) REFERENCES Categorias(Id),

	-- Regra de Unicidade: impede cadastrar dois orçamentos para a mesma categoria no mesmo mês/ano
	CONSTRAINT UQ_Orcamento_Usuario_Categoria_Mes_ano UNIQUE (UsuarioId, CategoriaId, Mes, Ano)
);