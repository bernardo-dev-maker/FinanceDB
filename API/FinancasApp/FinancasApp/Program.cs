using FinancasApp.Repositories;

var builder = WebApplication.CreateBuilder(args);


builder.Services.AddCors(options =>
{
    options.AddPolicy("PermitirTudo", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});


// 1. Adiciona o suporte aos Controllers (já existente no seu)
builder.Services.AddControllers();

// 2. Adiciona o suporte ao gerador do Swagger (Interface de testes)
//builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// 3. REGISTRO DOS REPOSITÓRIOS (Injeção de Dependência)
// Registramos para o .NET saber criar as classes e injetar o Dapper quando as Controllers chamarem
builder.Services.AddScoped<UsuarioRepository>();
builder.Services.AddScoped<CategoriaRepository>();
builder.Services.AddScoped<ContaRepository>();
builder.Services.AddScoped<TransacaoRepository>();
builder.Services.AddScoped<RelatorioRepository>();
builder.Services.AddScoped<OrcamentoRepository>();

var app = builder.Build();

// 4. Configura a tela do Swagger no ambiente de desenvolvimento
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(); // Ativa a tela gráfica acessível no navegador
}

app.UseHttpsRedirection();

app.UseCors("PermitirTudo");

app.UseAuthorization();
app.MapControllers();

app.Run();