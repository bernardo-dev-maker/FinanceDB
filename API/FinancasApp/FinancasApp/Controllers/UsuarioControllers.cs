using Microsoft.AspNetCore.Mvc;
using FinancasApp.Models;
using FinancasApp.Repositories;
using Microsoft.AspNetCore.Http.HttpResults;
using BCrypt.Net;

namespace FinancasApp.Controllers
{

        [ApiController]
        [Route("api/[controller]")]
        public class UsuarioController : ControllerBase
        {
            private readonly UsuarioRepository _usuarioRepository;

            public UsuarioController(UsuarioRepository usuarioRepository)
            {
                _usuarioRepository = usuarioRepository;
            }



            [HttpPost("cadastrar")]
            public async Task<IActionResult> Cadastrar([FromBody] Usuario usuario)
            {
                var usuarioExiste = await _usuarioRepository.ObterPorEmailAsync(usuario.Email);

                if (usuarioExiste != null)
                {
                    return BadRequest(new { mensagem = "Este e-mail já está cadastrado!" });
                }

            // Criptografa a senha plana antes de enviar para o repositório
            usuario.SenhaHash = BCrypt.Net.BCrypt.HashPassword(usuario.SenhaHash);

            int idGerado = await _usuarioRepository.AdicionarAsync(usuario);

                return Ok(new { mensagem = "Usuario cadastrado com sucesso!", id = idGerado });
            }

            [HttpPost("login")]
            public async Task<IActionResult> Login([FromBody] Usuario loginDto)
            {
                var usuario = await _usuarioRepository.ObterPorEmailAsync(loginDto.Email);

                if (usuario == null)
                {
                    return Unauthorized(new { mensagem = "E-mail ou senha incorreta!" });
                }


            // Compara a senha digitada com o hash salvo no banco
                bool senhaValida = BCrypt.Net.BCrypt.Verify(loginDto.SenhaHash, usuario.SenhaHash);

                if (!senhaValida)
                {
                    return Unauthorized(new { mensagem = "E-mail ou senha incorretos!" });
                }

                return Ok(new
                {
                    mensagem = "Login efetuado com sucesso!",
                    usuarioId = usuario.Id,
                    nome = usuario.Nome
                });
            }
        }
}
