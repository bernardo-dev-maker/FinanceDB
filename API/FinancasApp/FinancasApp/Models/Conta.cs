namespace FinancasApp.Models
{
    public class Conta
    {
        public int Id { get; set; }
        public int UsuarioId { get; set; }
        public string NomeConta { get; set; } = string.Empty; // Ex: Nubank, Carteira
        public string TipoConta { get; set; } = string.Empty; // Ex: Conta corrente, Reserva
        public decimal SaldoInicial { get; set; }
    }
}
