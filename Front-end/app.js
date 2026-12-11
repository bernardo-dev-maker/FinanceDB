// [JS PURO]: Extrai a função 'createApp' da biblioteca do Vue que importamos no HTML
const { createApp } = Vue;

// [VUE.JS]: Cria e configura a nossa aplicação
createApp({

    // [VUE.JS]: Variáveis que vão alimentar o HTML
    data() {
        return {
            carregando: true,
            transacoes: [],
            filtroAtual: 'todos',
            apiUrl: 'https://localhost:44382/api/Transacao/usuario/2/mes/9/ano/2026',

            contas: [],
            categorias: [],

            novaTransacao: {
                usuarioId: null,
                contaId: null,
                categoriaId: null,
                descricao: '',
                valor: null,
                tipo: 'Despesa',
                dataPagamento: new Date().toISOString(),
                dataVencimento: new Date().toISOString(),
                status: 'Pago',
                observacao: ''
            },

            usuarioLogado: null,  // Guarda o usuário retornado do C#

            formLogin: {
                email: '',
                senhaHash: '' // Enviaremos a senha digitada aqui
            },

            formCadastro: {
                nome: '',
                email: '',
                senhaHash: ''
            },

            formConta: {
                nomeConta: '',
                tipoConta: 'Corrente', // valor padrão para não ir vazio
                saldoInicial: 0
            },

            formCategoria: {
                nome: '',
                tipo: 'Despesa',
            },


        }
    },

    // [VUE.JS]: Ciclo de vida 'mounted'. Executa automaticamente assim que a página carrega no navegador
    mounted() {
        this.buscarTransacoes();
        this.carregarContas();

        setTimeout(() => {
            this.renderizarGraficos();
        }, 500);
    },

    // [VUE.JS]: Propriedades Computadas (recalculam de forma reativa e automática)
    computed: {

        // [JS PURO]: Método que filtra apenas o que é 'Receita' e soma os valores
        totalReceitas() {
            if (!Array.isArray(this.transacoes)) return 0;
            return this.transacoes
                .filter(item => item.tipo === 'Receita')
                .reduce((soma, item) => soma + item.valor, 0);
        },

        // [JS PURO]: Filtra apenas o que é 'Despesa' e soma os valores
        totalDespesas() {
            if (!Array.isArray(this.transacoes)) return 0;
            return this.transacoes
                .filter(item => item.tipo === 'Despesa')
                .reduce((soma, item) => soma + item.valor, 0);
        },

        saldoTotal() {
            return this.totalReceitas - this.totalDespesas;
        },

        transacoesFiltradas() {
            if (this.filtroAtual === 'Receita') {
                return this.transacoes.filter(item => item.tipo === 'Receita');
            }
            if (this.filtroAtual === 'Despesa') {
                return this.transacoes.filter(item => item.tipo === 'Despesa');
            }
            return this.transacoes;
        },

        percentualUsoRenda() {
            const receitas = Number(this.totalReceitas) || 0;
            const despesas = Number(this.totalDespesas) || 0;
            if (receitas === 0) return 0;
            const percentual = (despesas / receitas) * 100;
            return percentual > 100 ? 100 : percentual;
        }

    },

    // [VUE.JS]: Métodos e funções da aplicação
    methods: {

        formatarMoeda(valor) {
            if (valor === undefined || valor === null) return 'R$ 0,00';
            return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        },

        // [JS PURO + FETCH API]: Função assíncrona que chama o C#
        async buscarTransacoes() {
            this.carregando = true;

            // Garante que carrega as contas e categorias sempre que busca as transações
            this.buscarContasECategorias();

            try {
                const resposta = await fetch(this.apiUrl);

                if (resposta.ok) {
                    // Se a API responder 200 OK, grava a lista vinda do banco
                    this.transacoes = await resposta.json();
                } else {
                    // Se a API retornar erro (400, 404, etc), mantêm array vazio para não quebrar o .filter()
                    console.warn("Nenhuma transação encontrada ou erro na requisição:", resposta.status);
                    this.transacoes = [];
                }

            } catch (erro) {
                console.error('Erro ao buscar transações:', erro);
                this.transacoes = [];
            } finally {
                this.carregando = false;
            }
        },

        async buscarContasECategorias() {
            if (!this.usuarioLogado || !this.usuarioLogado.id) return;

            try {
                // 1. Busca as contas cadastradas para este UsuarioId
                const respContas = await fetch(`https://localhost:44382/api/Conta/usuario/${this.usuarioLogado.id}`);
                if (respContas.ok) {
                    this.contas = await respContas.json();
                    console.log('Contas carregadas do banco:', this.contas);
                    // Define a primeira conta como selecionada por padrão
                    if (this.contas.length > 0 && !this.novaTransacao.contaId) {
                        this.novaTransacao.contaId = this.contas[0].id;
                    }
                }

                // 2. Busca as categorias cadastradas para este UsuarioId
                const respCategorias = await fetch(`https://localhost:44382/api/Categoria/usuario/${this.usuarioLogado.id}`);
                if (respCategorias.ok) {
                    this.categorias = await respCategorias.json();
                    console.log("Categorias carregadas do banco:", this.categorias);
                    // Define a primeira categoria como selecionada por padrão
                    if (this.categorias.length > 0 && !this.novaTransacao.categoriaId) {
                        this.novaTransacao.categoriaId = this.categorias[0].id;
                    }
                }
            } catch (erro) {
                console.error("Erro ao carregar contas e categorias:", erro);
            }
        },

        // [JS PURO]: Função para deixar a data amigável (DD/MM/AAAA)
        formatarData(dataIso) {
            if (!dataIso) return '';
            const data = new Date(dataIso);
            return data.toLocaleDateString('pt-BR');
        },

        async salvarTransacao() {
            try {
                // 1. Trata o valor numérico
                let valorTratado = 0;
                if (this.novaTransacao.valor) {
                    const valorString = String(this.novaTransacao.valor).replace(',', '.');
                    valorTratado = parseFloat(valorString) || 0;
                }

                // 2. Garante uma data formatada em ISO válida
                let dataIsoSegura = new Date().toISOString();
                if (this.novaTransacao.dataVencimento) {
                    const dataParsed = new Date(this.novaTransacao.dataVencimento);
                    if (!isNaN(dataParsed.getTime())) {
                        dataIsoSegura = dataParsed.toISOString();
                    }
                }

                // 3. Monta o payload garantindo o ID do usuário logado e IDs válidos
                const payload = {
                    usuarioId: this.usuarioLogado ? this.usuarioLogado.id : 1,
                    contaId: Number(this.novaTransacao.contaId) || 1,
                    categoriaId: Number(this.novaTransacao.categoriaId) || 1,
                    descricao: this.novaTransacao.descricao || 'Sem descrição',
                    valor: valorTratado,
                    tipo: this.novaTransacao.tipo || 'Despesa',
                    dataVencimento: dataIsoSegura,
                    dataPagamento: dataIsoSegura,
                    status: this.novaTransacao.status || 'Pago',
                    observacao: this.novaTransacao.observacao || ''
                };

                // 4. Utiliza o endpoint /cadastrar para bater com a rota do Controller C#
                const resposta = await fetch('https://localhost:44382/api/Transacao/cadastrar', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                if (resposta.ok) {
                    await this.buscarTransacoes();

                    // Limpa o formulário após gravar
                    this.novaTransacao = {
                        descricao: '',
                        valor: null,
                        tipo: 'Despesa',
                        dataVencimento: '',
                        observacao: ''
                    };

                    // Fecha o modal do Bootstrap
                    const modalElemento = document.getElementById('modalTransacao');
                    const modalInstancia = bootstrap.Modal.getInstance(modalElemento);
                    if (modalInstancia) {
                        modalInstancia.hide();
                    }

                    alert("Transação salva com sucesso!");
                } else {
                    alert("Erro ao salvar transação no servidor. Verifique se o ContaId e CategoriaId existem no banco.");
                }
            } catch (erro) {
                console.error("Erro na requisição POST:", erro);
                alert("Erro de conexão com o servidor.");
            }
        },

        async fazerLogin() {
            try {
                const resposta = await fetch('https://localhost:44382/api/Usuario/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(this.formLogin)
                });

                if (resposta.ok) {
                    const usuarioAutenticado = await resposta.json();
                    console.log("Resposta do Login API:", usuarioAutenticado);

                    // Garante captura do ID independente de maiúscula/minúscula
                    const idValido = usuarioAutenticado.id || usuarioAutenticado.usuarioId;

                    if (!idValido) {
                        alert("Erro ao obter ID do usuário.");
                        return;
                    }

                    // Atribui o objeto e força a presença da propriedade 'id'
                    this.usuarioLogado = { ...usuarioAutenticado, id: idValido };

                    // Atualiza a URL base
                    this.apiUrl = `https://localhost:44382/api/Transacao/usuario/${idValido}/mes/9/ano/2026`;

                    // Chama as buscas de forma isolada e sequencial
                    await this.carregarContas();
                    await this.buscarTransacoes();

                    // Limpa o formulário
                    this.formLogin.email = '';
                    this.formLogin.senhaHash = '';

                    // Fecha o modal de autenticação
                    const el = document.getElementById('modalAuth');
                    const modal = bootstrap.Modal.getInstance(el);
                    if (modal) modal.hide();

                    alert(`Bem-vindo, ${this.usuarioLogado.nome}!`);

                } else {
                    alert('E-mail ou senha incorretos.');
                }

            } catch (erro) {
                console.error('Erro ao conectar com a API:', erro);
                alert('Erro de conexão com o servidor.');
            }
        },

        deslogar() {
            this.usuarioLogado = null;
            this.transacoes = [];
        },

        async cadastrarUsuario() {
            // Captura os valores do formulário independentemente do nome do objeto no data()
            const nomeDigitado = this.formCadastro?.nome || this.usuarioCadastro?.nome || '';
            const emailDigitado = this.formCadastro?.email || this.usuarioCadastro?.email || '';
            const senhaDigitada = this.formCadastro?.senhaHash || this.formCadastro?.senha || this.usuarioCadastro?.senha || '';

            // Payload idêntico ao "Example Value" do Swagger
            const payload = {
                id: 0,
                nome: nomeDigitado,
                email: emailDigitado,
                senhaHash: senhaDigitada,
                dataCadastro: new Date().toISOString()
            };

            console.log("Payload exato do Swagger sendo enviado:", payload);

            try {
                const resposta = await fetch('https://localhost:44382/api/Usuario/cadastrar', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                if (resposta.ok) {
                    alert('Usuário cadastrado com sucesso!');

                    // Limpa o formulário
                    if (this.formCadastro) {
                        this.formCadastro.nome = '';
                        this.formCadastro.email = '';
                        this.formCadastro.senhaHash = '';
                    } else if (this.usuarioCadastro) {
                        this.usuarioCadastro.nome = '';
                        this.usuarioCadastro.email = '';
                        this.usuarioCadastro.senha = '';
                    }

                    // Alterna para a aba de Login
                    const tabLoginEl = document.getElementById('tab-login');
                    if (tabLoginEl) {
                        const tab = new bootstrap.Tab(tabLoginEl);
                        tab.show();
                    }
                } else {
                    const erroDetalhado = await resposta.text();
                    console.error("Detalhes do Erro 400:", erroDetalhado);
                    alert(`Erro ao cadastrar (400): ${erroDetalhado}`);
                }
            } catch (erro) {
                console.error('Erro de conexão:', erro);
            }
        },

        async cadastrarConta() {
            // 1. Valida se usuarioLogado existe e se possui a propriedade id
            if (!this.usuarioLogado || !this.usuarioLogado.id) {
                alert("Sua sessão não é válida ou expirou. Por favor, faça login novamente.");
                console.error("Tentativa de cadastrar conta sem usuarioLogado definido:", this.usuarioLogado);
                return;
            }

            // 2. Monta o payload garantindo tipos corretos
            const payload = {
                id: 0,
                usuarioId: Number(this.usuarioLogado.id),
                nomeConta: this.formConta.nomeConta,
                tipoConta: this.formConta.tipoConta,
                saldoInicial: parseFloat(this.formConta.saldoInicial) || 0
            };

            console.log("Enviando payload:", payload);

            try {
                const resposta = await fetch('https://localhost:44382/api/Conta/cadastrar', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (resposta.ok) {
                    alert("Conta cadastrada com sucesso!");

                    this.formConta = { nomeConta: '', tipoConta: 'Corrente', saldoInicial: 0 };

                    const el = document.getElementById('modalNovaConta');
                    const modal = bootstrap.Modal.getInstance(el);
                    if (modal) modal.hide();

                    await this.carregarContas();
                } else {
                    const erroTexto = await resposta.text();
                    alert(`Erro na API (${resposta.status}): ${erroTexto}`);
                }
            } catch (erro) {
                console.error("Erro na requisição:", erro);
                alert("Erro de conexão ao tentar salvar.");
            }
        },

        async carregarContas() {
            // Valida se o usuário está logado e se o ID existe
            if (!this.usuarioLogado || !this.usuarioLogado.id) {
                console.warn("Nenhum usuário autenticado para carregar contas.");
                return;
            }

            try {
                const resposta = await fetch(`https://localhost:44382/api/Conta/usuario/${this.usuarioLogado.id}`);
                if (resposta.ok) {
                    this.contas = await resposta.json();
                    console.log("Contas carregadas:", this.contas);
                }
            } catch (erro) {
                console.error("Erro ao buscar contas:", erro);
            }
        },

        async cadastrarCategoria() {

            // 1. Verifica se existe usuário logado
            if (!this.usuarioLogado || !this.usuarioLogado.id) {

                alert("Você precisa estar logado para cadastrar uma categoria.");

                console.error(
                    "Tentativa de cadastrar categoria sem usuário logado:",
                    this.usuarioLogado
                );

                return;
            }


            // 2. Monta o objeto que será enviado para a API
            const payload = {

                usuarioId: Number(this.usuarioLogado.id),

                nome: this.formCategoria.nome,

                tipo: this.formCategoria.tipo
            };


            console.log(
                "Enviando categoria:",
                payload
            );


            try {

                // 3. Envia para API
                const resposta = await fetch(
                    'https://localhost:44382/api/Categoria/cadastrar',
                    {
                        method: 'POST',

                        headers: {
                            'Content-Type': 'application/json'
                        },

                        body: JSON.stringify(payload)
                    }
                );


                // 4. Verifica resposta
                if (resposta.ok) {

                    const resultado = await resposta.json();

                    console.log(
                        "Categoria cadastrada:",
                        resultado
                    );


                    alert("Categoria cadastrada com sucesso!");


                    // 5. Limpa formulário
                    this.formCategoria = {
                        nome: '',
                        tipo: 'Despesa'
                    };


                    // 6. Busca novamente as categorias
                    await this.buscarContasECategorias();


                    // 7. Fecha modal
                    const el =
                        document.getElementById('modalNovaCategoria');

                    const modal =
                        bootstrap.Modal.getInstance(el);

                    if (modal) {
                        modal.hide();
                    }


                } else {

                    const erroTexto =
                        await resposta.text();

                    console.error(
                        "Erro ao cadastrar categoria:",
                        erroTexto
                    );

                    alert(
                        `Erro ao cadastrar categoria: ${erroTexto}`
                    );
                }


            } catch (erro) {

                console.error(
                    "Erro na requisição de categoria:",
                    erro
                );

                alert(
                    "Erro de conexão ao cadastrar categoria."
                );
            }
        },

        async carregarCategorias() {

            if (!this.usuarioLogado || !this.usuarioLogado.id) {

                console.warn(
                    "Nenhum usuário autenticado para carregar categorias."
                );

                return;
            }


            try {

                const resposta = await fetch(
                    `https://localhost:44382/api/Categoria/usuario/${this.usuarioLogado.id}`
                );


                if (resposta.ok) {

                    this.categorias =
                        await resposta.json();


                    console.log(
                        "Categorias carregadas:",
                        this.categorias
                    );


                    if (
                        this.categorias.length > 0 &&
                        !this.novaTransacao.categoriaId
                    ) {

                        this.novaTransacao.categoriaId =
                            this.categorias[0].id;
                    }
                }


            } catch (erro) {

                console.error(
                    "Erro ao buscar categorias:",
                    erro
                );
            }
        },

        async cadastrarCategoria() {

            if (!this.usuarioLogado || !this.usuarioLogado.id) {

                alert("Você precisa estar logado para cadastrar uma categoria.");

                return;
            }


            const payload = {

                usuarioId: Number(this.usuarioLogado.id),

                nome: this.formCategoria.nome,

                tipo: this.formCategoria.tipo
            };


            console.log("Enviando categoria:", payload);


            try {

                const resposta = await fetch(
                    'https://localhost:44382/api/Categoria/cadastrar',
                    {
                        method: 'POST',

                        headers: {
                            'Content-Type': 'application/json'
                        },

                        body: JSON.stringify(payload)
                    }
                );


                if (resposta.ok) {

                    const resultado =
                        await resposta.json();

                    console.log(
                        "Categoria cadastrada:",
                        resultado
                    );


                    alert(
                        "Categoria cadastrada com sucesso!"
                    );


                    // Limpa o formulário
                    this.formCategoria = {
                        nome: '',
                        tipo: 'Despesa'
                    };


                    // Atualiza contas e categorias
                    await this.buscarContasECategorias();


                    // Fecha o modal
                    const elemento =
                        document.getElementById(
                            'modalNovaCategoria'
                        );

                    const modal =
                        bootstrap.Modal.getInstance(elemento);

                    if (modal) {

                        modal.hide();

                    }


                } else {

                    const erroTexto =
                        await resposta.text();

                    alert(
                        `Erro ao cadastrar categoria: ${erroTexto}`
                    );
                }


            } catch (erro) {

                console.error(
                    "Erro ao cadastrar categoria:",
                    erro
                );

                alert(
                    "Erro de conexão ao cadastrar categoria."
                );
            }
        },

        renderizarGraficos() {
            // 1. Configuração do Gráfico de Categorias (Donut)
            const optionsCategorias = {
                chart: {
                    type: 'donut',
                    height: 250,
                    foreColor: '#94a3b8'
                },
                series: [1278.64, 845.00], // Valores de teste (depois conectamos com a API)
                labels: ['Educação (USC)', 'Mercado'],
                colors: ['#f43f5e', '#f59e0b', '#3b82f6', '#10b981', '#8b5cf6'],
                stroke: { show: false },
                legend: { position: 'bottom' },
                dataLabels: { enabled: false },
                tooltip: { theme: 'dark' }
            };

            if (this.chartCategorias) this.chartCategorias.destroy();
            this.chartCategorias = new ApexCharts(document.querySelector("#chart-categorias"), optionsCategorias);
            this.chartCategorias.render();

            // 2. Configuração do Gráfico de Fluxo (Barras)
            const optionsFluxo = {
                chart: {
                    type: 'bar',
                    height: 250,
                    toolbar: { show: false },
                    foreColor: '#94a3b8'
                },
                series: [{
                    name: 'Valor',
                    data: [this.totalReceitas || 0, this.totalDespesas || 0]
                }],
                xaxis: {
                    categories: ['Entradas', 'Saídas']
                },
                colors: ['#10b981', '#f43f5e'],
                plotOptions: {
                    bar: { distributed: true, borderRadius: 8, columnWidth: '40%' }
                },
                legend: { show: false },
                tooltip: { theme: 'dark' }
            };

            if (this.chartFluxo) this.chartFluxo.destroy();
            this.chartFluxo = new ApexCharts(document.querySelector("#chart-fluxo"), optionsFluxo);
            this.chartFluxo.render();
        },

        // Método para buscar as contas cadastradas na API .NET 9
        async carregarContas() {
            try {
                const response = await fetch('https://localhost:7000/api/Contas', {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${this.usuarioLogado?.token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (response.ok) {
                    const dados = await response.json();
                    this.contas = dados;
                } else {
                    console.error('Erro ao buscar contas do banco de dados');
                }
            } catch (error) {
                console.error('Falha na requisição de contas:', error);
            }
        }
    }
}).mount('#app'); // [VUE.JS + DOM]: "Conecte essa lógica na div que tem o id='app'"
