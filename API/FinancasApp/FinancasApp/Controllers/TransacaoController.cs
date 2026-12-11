using Microsoft.AspNetCore.Mvc;
using FinancasApp.Models;
using FinancasApp.Repositories;

namespace FinancasApp.Controllers
{

    [ApiController]
    [Route("api/[controller]")]
    public class TransacaoController : ControllerBase
    {
        private readonly TransacaoRepository _transacaoRepository;
        public TransacaoController(TransacaoRepository transacaoRepository)
        {
            _transacaoRepository = transacaoRepository;
        }

        [HttpPost("cadastrar")]
        public async Task<IActionResult> Cadastrar([FromBody] Transacao transacao)
        {
            int idGerado = await _transacaoRepository.AdicionarAsync(transacao);
            return Ok(new { mensagem = "Transação registrada com sucesso!", id = idGerado });
        }

        [HttpGet("usuario/{usuarioId}/mes/{mes}/ano/{ano}")]
        public async Task<IActionResult> ListarPorUsuario(int usuarioId, int mes, int ano)
        {
            var transacoes = await _transacaoRepository.ObterPorMesEAnoAsync(usuarioId, mes, ano);
            return Ok(transacoes);
        }
    }
}
