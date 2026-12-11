using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using FinancasApp.Models;


namespace FinancasApp.Repositories
{
    public class UsuarioRepository
    {
        private readonly string _connectionString;

        // O Construtor recebe a String de Conexão que configuramos no appsettings.json
        public UsuarioRepository(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("ConexaoPadrao")
                ?? throw new InvalidOperationException("String de conexão não encontrada.");
        }

        // Método para criar uma conexão com o SQL Server
        private IDbConnection CriarConexao()
        {
            return new SqlConnection(_connectionString);
        }

        // 1. Método para Inserir um novo Usuário no Banco
        public async Task<int> AdicionarAsync(Usuario usuario)
        {
            using var conexao = CriarConexao();

            // O SQL que vai rodar no SQL Server
            string sql = @"
                INSERT INTO Usuarios (Nome, Email, SenhaHash, DataCadastro)
                VALUES (@Nome, @Email, @SenhaHash, @DataCadastro);
                SELECT CAST(SCOPE_IDENTITY() as int);"; // Retorna o ID que o SQL acabou de gerar

            // O Dapper executa a query e injeta as propriedades da classe 'usuario' nos parâmetros @
            int idGerado = await conexao.ExecuteScalarAsync<int>(sql, usuario);

            return idGerado;
        }

        // 2. Método para Buscar um Usuário pelo E-mail (Usado no Login e Validação)
        public async Task<Usuario?> ObterPorEmailAsync(string email)
        {
            using var conexao = CriarConexao();

            string sql = "SELECT * FROM Usuarios WHERE  Email = @Email;";

            // O Dapper executa a consulta e transforma a linha do SQL no objeto Usuario
            // QueryFirstOrDefaultAsync retorna o usuário se achar, ou null se não existir

            return await conexao.QueryFirstOrDefaultAsync<Usuario>(sql, new { Email = email });
        }
    }
}
