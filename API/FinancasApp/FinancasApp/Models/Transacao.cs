
namespace FinancasApp.Models
{
    public class Transacao
    {
        public int Id { get; set; }
        public int UsuarioId { get; set; }
        public int ContaId { get; set; }
        public int CategoriaId { get; set; }
        public string Descricao { get; set; } = string.Empty;
        public decimal Valor { get; set; }
        public string Tipo { get; set; } = string.Empty; // "Receita" ou "Despesa"
        public DateTime DataVencimento { get; set; }
        public DateTime? DataPagamento { get; set; } // Nullable? pois pode estar pendente
        public string Status { get; set; } = "Pendente";
        public string? Observacao { get; set; }
    }
}
