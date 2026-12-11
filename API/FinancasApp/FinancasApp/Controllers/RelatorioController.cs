using Microsoft.AspNetCore.Mvc;
using FinancasApp.Repositories;

namespace FinancasApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class RelatorioController : ControllerBase
    {
        private readonly RelatorioRepository _relatorioRepository;

        public RelatorioController(RelatorioRepository relatorioRepository)
        {
            _relatorioRepository = relatorioRepository;
        }

        [HttpGet("mensal/usuario/{usuarioId}/mes/{mes}/ano/{ano}")]
        public async Task<IActionResult> ObterProgressoOrcamentoAsync(int usuarioId, int mes, int ano)
        {
            var resumo = await _relatorioRepository.ObterProgressoOrcamentoAsync(usuarioId, mes, ano);
            return Ok(resumo);
        }
    }
}
