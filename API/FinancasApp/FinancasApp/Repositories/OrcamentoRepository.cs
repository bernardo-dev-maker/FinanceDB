using Dapper;
using Microsoft.Data.SqlClient;
using FinancasApp.Models;

namespace FinancasApp.Repositories
{
    public class OrcamentoRepository
    {
        // Usa a mesma string de conexão fixa ou método padrão dos seus outros Repositories
        private readonly string _connectionString = "Server=localhost;Database=FinancasDB;Trusted_Connection=True;TrustServerCertificate=True;";

        private SqlConnection CriarConexao() => new SqlConnection(_connectionString);

        public async Task<int> AdicionarAsync(Orcamento orcamento)
        {
            using var conexao = CriarConexao();

            string sql = @"
                INSERT INTO Orcamentos (UsuarioId, CategoriaId, Mes, Ano, ValorLimite)
                VALUES (@UsuarioId, @CategoriaId, @Mes, @Ano, @ValorLimite);
                SELECT CAST(SCOPE_IDENTITY() as int);";

            return await conexao.ExecuteScalarAsync<int>(sql, orcamento);
        }
    }
}