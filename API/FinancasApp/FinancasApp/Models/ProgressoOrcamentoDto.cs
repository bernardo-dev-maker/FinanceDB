namespace FinancasApp.Models
{
    public class ProgressoOrcamentoDto
    {
        public int UsuarioId { get; set; }
        public string Categoria { get; set; } = string.Empty;
        public int Mes { get; set; }
        public int Ano { get; set; }
        public decimal MetaEstipulada { get; set; }
        public decimal TotalGastoNoMes { get; set; }
        public decimal PercentualConsumido { get; set; }
    }
}
