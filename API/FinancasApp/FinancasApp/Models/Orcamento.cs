namespace FinancasApp.Models
{
    public class Orcamento
    {
        public int Id { get; set; }
        public int UsuarioId { get; set; }
        public int CategoriaId { get; set; }
        public int Mes { get; set; }
        public int Ano { get; set; }
        public decimal ValorLimite { get; set; }
    }
}
