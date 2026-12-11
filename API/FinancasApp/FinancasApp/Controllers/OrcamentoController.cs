using Microsoft.AspNetCore.Mvc;
using FinancasApp.Models;
using FinancasApp.Repositories;

namespace FinancasApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrcamentoController : ControllerBase
    {
        private readonly OrcamentoRepository _orcamentoRepository;

        public OrcamentoController(OrcamentoRepository orcamentoRepository)
        {
            _orcamentoRepository = orcamentoRepository;
        }

        [HttpPost("cadastrar")]
        public async Task<IActionResult> Cadastrar([FromBody] Orcamento orcamento)
        {
            int idGerado = await _orcamentoRepository.AdicionarAsync(orcamento);
            return Ok(new { mensagem = "Orçamento definido com sucesso!", id = idGerado });
        }
    }
}