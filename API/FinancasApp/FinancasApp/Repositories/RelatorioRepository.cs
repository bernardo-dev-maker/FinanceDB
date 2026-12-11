using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using FinancasApp.Models;
using System.Threading.Channels;


namespace FinancasApp.Repositories
{
    public class RelatorioRepository
    {
        public readonly string _connectionString;

        public RelatorioRepository(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("ConexaoPadrao")
                ?? throw new InvalidOperationException("String de conexao não encontrada.");
        }

        private IDbConnection CriarConexao()
        {
            return new SqlConnection(_connectionString);
        }
        // 1. Cadastra o limite na tabela 'Orcamentos'
        public async Task<int> SalvarOrcamentoAsync(Orcamento orcamento)
        {
            using var conexao = CriarConexao();

            string sql = @"
                INSERT INTO Orcamentos (UsuarioId, CategoriaId, Mes, Ano, ValorLimite)
                VALUES (@UsuarioId, @CategoriaId, @Mes, @Ano, @ValorLimite);
                SELECT CAST(SCOPE_IDENTITY() as int);";

            return await conexao.ExecuteScalarAsync<int>(sql, orcamento);
        }

        // 2. Consulta a VIEW de progresso para montar as barras de porcentagens na tela
        public async Task<IEnumerable<ProgressoOrcamentoDto>> ObterProgressoOrcamentoAsync(int usuarioId, int mes, int ano)
        {
            using var conexao = CriarConexao();

            string sql = @"
                SELECT * FROM vw_ProgressoOrcamentoMensal
                WHERE UsuarioId = @UsuarioId AND Mes = @Mes AND Ano = @Ano;";

            return await conexao.QueryAsync<ProgressoOrcamentoDto>(sql, new { UsuarioId = usuarioId, Mes = mes, Ano = ano });
        }
    }
}
