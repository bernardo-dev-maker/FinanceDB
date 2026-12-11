using Microsoft.AspNetCore.Mvc;
using FinancasApp.Models;
using FinancasApp.Repositories;


namespace FinancasApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CategoriaController : ControllerBase
    {
        private readonly CategoriaRepository _categoriaRepository;

        public CategoriaController(CategoriaRepository categoriaRepository)
        {
            _categoriaRepository = categoriaRepository;
        }

        [HttpPost("cadastrar")]
        public async Task<IActionResult> Cadastrar([FromBody] Categoria categoria)
        {
            int idGerado = await _categoriaRepository.AdicionarAsync(categoria);
            return Ok(new { mensagem = "Categoria cadastrada com sucesso!", id = idGerado });
        }

        [HttpGet("usuario/{usuarioId}")]
        public async Task<IActionResult> ListarPorUsuario(int usuarioId)
        {
            var categorias = await _categoriaRepository.ObterPorUsuarioIdAsync(usuarioId.ToString());
            return Ok(categorias);
        }
    }
}
