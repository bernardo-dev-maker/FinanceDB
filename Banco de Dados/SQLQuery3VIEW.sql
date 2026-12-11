USE FinancasDB;
GO

-- View: Total de gastos agrupados por categoria e por ano
CREATE VIEW vw_RelatorioAnualPorCategoria AS
SELECT
	t.UsuarioId,
	c.Nome AS Categoria,
	YEAR(t.DataVencimento) AS Ano,
	SUM(t.Valor) AS TotalGastoAnual
FROM Transacoes t
INNER JOIN Categorias c ON t.CategoriaId = c.Id
WHERE t.Tipo = 'Despesa' AND t.Status = 'Pago'
GROUP BY t.UsuarioId, c.Nome, YEAR(t.DataVencimento);
GO

-- View: Comparativo de Orçamento vs Gasto Real (Porcentagem de Consumo)
CREATE VIEW vw_ProgressoOrcamentoMensal AS
SELECT
	o.UsuarioId,
	c.Nome AS Categoria,
	o.Mes,
	o.Ano,
	o.ValorLimite AS MetaEstipulada,
	ISNULL(SUM(t.Valor), 0) AS TotalGastoNoMes,
	CASE
		WHEN o.ValorLimite = 0 THEN 0
		ELSE ROUND((ISNULL(SUM(t.Valor), 0) * 100.0) / o.ValorLimite, 2)
	END AS PercentualConsumido
FROM Orcamentos o
INNER JOIN Categorias c ON o.CategoriaId = c.Id
LEFT JOIN Transacoes t ON o.CategoriaId = t.CategoriaId
	AND o.UsuarioId = t.UsuarioId
	AND MONTH(t.DataVencimento) = o.Mes
	AND YEAR(t.DataVencimento) = o.Ano
	AND t.Tipo = 'Despesa'
	AND t.Status = 'Pago'
GROUP BY o.UsuarioId, c.Nome, o.Mes, o.Ano, o.ValorLimite;
GO

