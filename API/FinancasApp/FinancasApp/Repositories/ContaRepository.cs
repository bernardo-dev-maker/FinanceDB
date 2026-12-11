using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using FinancasApp.Models;


namespace FinancasApp.Repositories
{
    public class ContaRepository
    {
        private readonly string _connectionString;
        public ContaRepository(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("ConexaoPadrao")
            ?? throw new InvalidOperationException("String de conexão não encontrada.");
        }

        private IDbConnection CriarConexao()
        {
            return new SqlConnection(_connectionString);
        }


        // 1. Listar todas as contas cadastradas de um usuário
        public async Task<IEnumerable<Conta>> ObterPorUsuarioIdAsync(int usuarioId)
        {
            using var conexao = CriarConexao();

            string sql = "SELECT * FROM Contas WHERE UsuarioId = @UsuarioId ORDER BY NomeConta;";

            return await conexao.QueryAsync<Conta>(sql, new { UsuarioId = usuarioId });
        }


        // 2. Cadastrar uma nova conta (ex: Reserva Financeira)
        public async Task<int> AdicionarAsync(Conta conta)
        {
            using var conexao = CriarConexao();

            string sql = @"
                INSERT INTO Contas (UsuarioId, NomeConta, TipoConta, SaldoInicial)
                VALUES (@UsuarioId, @NomeConta, @TipoConta, @SaldoInicial);
                SELECT CAST(SCOPE_IDENTITY() as int);";

            return await conexao.ExecuteScalarAsync<int>(sql, conta);
        }

    }
}
