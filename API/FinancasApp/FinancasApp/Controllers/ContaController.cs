using Microsoft.AspNetCore.Mvc;
using FinancasApp.Models;
using FinancasApp.Repositories;

namespace FinancasApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ContaController : ControllerBase
    {
        private readonly ContaRepository _contaRepository;

        public ContaController(ContaRepository contaRepository)
        {
            _contaRepository = contaRepository;
        }

        [HttpPost("cadastrar")]
        public async Task<IActionResult> Cadastrar([FromBody] Conta conta)
        {
            int idGerado = await _contaRepository.AdicionarAsync(conta);
            return Ok(new { mensagem = "Conta cadastrada com sucessp!", id = idGerado });
        }

        [HttpGet("usuario/{usuarioId}")]
        public async Task<IActionResult> ListarPorProduto(int usuarioId)
        {
            var contas = await _contaRepository.ObterPorUsuarioIdAsync(usuarioId);
            return Ok(contas);
        }
    }
}
