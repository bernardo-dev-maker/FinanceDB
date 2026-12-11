using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using FinancasApp.Models;


namespace FinancasApp.Repositories
{
    public class CategoriaRepository
    {
        private readonly string _connectionString;

        public CategoriaRepository(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("ConexaoPadrao")
                ?? throw new InvalidOperationException("String de conexão não encontrada.");
        }

        private IDbConnection CriarConexao()
        {
            return new SqlConnection(_connectionString);
        }

        // 1. Método para Listar todas as categorias de um Usuário específico
        public async Task<IEnumerable<Categoria>> ObterPorUsuarioIdAsync(string usuarioId)
        {
            using var conexao = CriarConexao();

            string sql = "SELECT * FROM Categorias WHERE UsuarioId = @UsuarioId ORDER BY Nome;";

            // QueryAsync retorna uma lista de Categorias do banco
            return await conexao.QueryAsync<Categoria>(sql, new { UsuarioId = usuarioId });
        }

        // 2. Método para Adicionar uma nova Categoria
        public async Task<int> AdicionarAsync(Categoria categoria)
        {
            using var conexao = CriarConexao();

            string sql = @"
                INSERT INTO Categorias (UsuarioId, Nome, Tipo)
                VALUES (@UsuarioId, @Nome, @Tipo);
                SELECT CAST(SCOPE_IDENTITY() as int);";

            return await conexao.ExecuteScalarAsync<int>(sql, categoria);
        }
    }
}
