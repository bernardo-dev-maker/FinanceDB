using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using FinancasApp.Models;

namespace FinancasApp.Repositories
{
    public class TransacaoRepository
    {
        private readonly string _connectionString;

        public TransacaoRepository(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("ConexaoPadrao")
                ?? throw new InvalidOperationException("String de conexao não encontrada.");
        }

        private IDbConnection CriarConexao()
        {
            return new SqlConnection(_connectionString);
        }

        // 1. Cadastrar uma nova Transação (Receita ou Despesa)
        public async Task<int> AdicionarAsync(Transacao transacao)
        {
            using var conexao = CriarConexao();

            string sql = @"
                INSERT INTO Transacoes (UsuarioId, ContaId, CategoriaId, Descricao, Valor, Tipo, DataVencimento, DataPagamento, Status, Observacao)
                VALUES (@UsuarioId, @ContaId, @CategoriaId, @Descricao, @Valor, @Tipo, @DataVencimento, @DataPagamento, @Status, @Observacao);
                SELECT CAST(SCOPE_IDENTITY() as int);";

            return await conexao.ExecuteScalarAsync<int>(sql, transacao);
        }

          // 2. Buscar lançamento de um mês  específico para o extrato
        public async Task<IEnumerable<Transacao>> ObterPorMesEAnoAsync(int usuarioId, int mes, int ano)
        {
            using var conexao = CriarConexao();

            string sql = @"
                SELECT * FROM Transacoes
                WHERE UsuarioId = @UsuarioId
                    AND MONTH(DataVencimento) = @Mes
                    AND YEAR(DataVencimento) = @Ano
                ORDER BY DataVencimento DESC;";

            return await conexao.QueryAsync<Transacao>(sql, new { UsuarioId = usuarioId, Mes = mes, Ano = ano });
        }  
    }
}
