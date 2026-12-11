document.addEventListener('DOMContentLoaded', () => {
    if (!exigirAutenticacao()) return;

    const painelCadastro = document.getElementById('painelCadastroLivro');
    const subtituloLivros = document.getElementById('subtituloLivros');
    const colunaAcoesLivros = document.getElementById('colunaAcoesLivros');
    const formulario = document.getElementById('livroForm');
    const lista = document.getElementById('listaLivros');
    const mensagem = document.getElementById('mensagem');
    const mensagemLista = document.getElementById('mensagemLista');
    const campoId = document.getElementById('livroId');
    const botaoCancelar = document.getElementById('cancelarEdicao');
    const campoBusca = document.getElementById('buscaLivro');
    const filtroAutor = document.getElementById('filtroAutor');

    const buscaAutor = document.getElementById('buscaAutor');
    const listaSugestoesAutores = document.getElementById('listaSugestoesAutores');
    const campoAutorId = document.getElementById('autor_id');

    const bibliotecario = isBibliotecario();

    if (bibliotecario) {
        painelCadastro.hidden = false;
    } else {
        painelCadastro.hidden = true;
        if (colunaAcoesLivros) colunaAcoesLivros.hidden = true;
        if (subtituloLivros) {
            subtituloLivros.textContent = 'Consulte os livros disponíveis no acervo da biblioteca.';
        }
    }

    let livros = [];
    let autores = [];

    function criarCelulaTexto(texto) {
        const td = document.createElement('td');
        td.textContent = texto;
        return td;
    }

    async function carregarAutores() {
        try {
            autores = await apiRequest('/autores');

            filtroAutor.innerHTML = '<option value="">Todos os autores</option>';
            autores.forEach(autor => {
                const opcao = document.createElement('option');
                opcao.value = autor.id;
                opcao.textContent = autor.nome;
                filtroAutor.appendChild(opcao);
            });
        } catch (erro) {
            mensagem.textContent = erro.message;
            mensagem.className = 'mensagem erro';
        }
    }

    buscaAutor.addEventListener('input', () => {
        const termo = buscaAutor.value.toLowerCase().trim();

        campoAutorId.value = '';
        listaSugestoesAutores.textContent = '';

        if (termo === '') return;

        const autoresFiltrados = autores.filter(autor =>
            autor.nome.toLowerCase().includes(termo)
        );

        autoresFiltrados.forEach(autor => {
            const sugestao = document.createElement('div');
            sugestao.textContent = autor.nome;
            sugestao.classList.add('sugestao-autor');

            sugestao.addEventListener('click', () => {
                buscaAutor.value = autor.nome;
                campoAutorId.value = autor.id;
                listaSugestoesAutores.textContent = '';
            });

            listaSugestoesAutores.appendChild(sugestao);
        });

        if (autoresFiltrados.length === 0) {
            const aviso = document.createElement('div');
            aviso.textContent = 'Nenhum autor encontrado.';
            aviso.classList.add('sugestao-autor');
            listaSugestoesAutores.appendChild(aviso);
        }
    });

    async function listarLivros() {
        try {
            const params = new URLSearchParams();
            const termoTitulo = campoBusca.value.trim();
            const autorSelecionado = filtroAutor.value;

            if (termoTitulo) {
                params.set('titulo', termoTitulo);
            }
            if (autorSelecionado) {
                params.set('autor_id', autorSelecionado);
            }

            const queryString = params.toString() ? `?${params.toString()}` : '';
            livros = await apiRequest(`/livros${queryString}`);

            lista.textContent = '';

            livros.forEach(livro => {
                const linha = document.createElement('tr');
                const autorNome = livro.Autor ? livro.Autor.nome : livro.autor_id;

                linha.appendChild(criarCelulaTexto(livro.id));
                linha.appendChild(criarCelulaTexto(livro.titulo));
                linha.appendChild(criarCelulaTexto(livro.isbn || '-'));
                linha.appendChild(criarCelulaTexto(livro.ano_publicacao || '-'));
                linha.appendChild(criarCelulaTexto(autorNome));
                linha.appendChild(criarCelulaTexto(livro.quantidade_total));
                linha.appendChild(criarCelulaTexto(livro.quantidade_disponivel));

                if (bibliotecario) {
                    const tdAcoes = document.createElement('td');

                    const btnEditar = document.createElement('button');
                    btnEditar.type = 'button';
                    btnEditar.className = 'botao-editar';
                    btnEditar.dataset.id = livro.id;
                    btnEditar.textContent = 'Editar';

                    const btnExcluir = document.createElement('button');
                    btnExcluir.type = 'button';
                    btnExcluir.className = 'botao-excluir';
                    btnExcluir.dataset.id = livro.id;
                    btnExcluir.textContent = 'Excluir';

                    tdAcoes.appendChild(btnEditar);
                    tdAcoes.appendChild(btnExcluir);
                    linha.appendChild(tdAcoes);
                }

                lista.appendChild(linha);
            });

            if (livros.length === 0) {
                mensagemLista.textContent = termoTitulo || autorSelecionado
                    ? 'Nenhum livro encontrado com os filtros aplicados.'
                    : 'Nenhum livro cadastrado.';
                mensagemLista.className = 'mensagem';
            } else {
                mensagemLista.textContent = '';
            }
        } catch (erro) {
            mensagemLista.textContent = erro.message;
            mensagemLista.className = 'mensagem erro';
        }
    }

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        if (!campoAutorId.value) {
            mensagem.textContent = 'Selecione um autor da lista de sugestões.';
            mensagem.className = 'mensagem erro';
            return;
        }

        const id = campoId.value;
        const anoRaw = document.getElementById('ano_publicacao').value.trim();
        const anoPublicacao = anoRaw === '' ? null : Number(anoRaw);

        const payload = {
            titulo: document.getElementById('titulo').value.trim(),
            isbn: document.getElementById('isbn').value.trim() || null,
            ano_publicacao: anoPublicacao,
            autor_id: Number(campoAutorId.value),
            quantidade_total: Number(document.getElementById('quantidade_total').value)
        };

        try {
            let resultado;

            if (id) {
                resultado = await apiRequest(`/livros/${id}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload)
                });
            } else {
                resultado = await apiRequest('/livros', {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });
            }

            mensagem.textContent = resultado.mensagem || 'Livro salvo com sucesso!';
            mensagem.className = 'mensagem sucesso';

            formulario.reset();
            campoId.value = '';
            campoAutorId.value = '';
            document.getElementById('tituloFormulario').textContent = 'Cadastrar livro';
            botaoCancelar.hidden = true;
            listaSugestoesAutores.textContent = '';

            await listarLivros();
        } catch (erro) {
            mensagem.textContent = erro.message;
            mensagem.className = 'mensagem erro';
        }
    });

    lista.addEventListener('click', async (evento) => {
        const botao = evento.target.closest('button[data-id]');
        if (!botao) return;

        const id = botao.dataset.id;

        if (botao.classList.contains('botao-editar')) {
            const livro = livros.find(item => String(item.id) === String(id));
            if (!livro) return;

            campoId.value = livro.id;
            document.getElementById('titulo').value = livro.titulo;
            document.getElementById('isbn').value = livro.isbn || '';
            document.getElementById('ano_publicacao').value = livro.ano_publicacao ?? '';

            campoAutorId.value = livro.autor_id;
            const autor = autores.find(item => String(item.id) === String(livro.autor_id));
            buscaAutor.value = autor ? autor.nome : (livro.Autor ? livro.Autor.nome : '');

            document.getElementById('quantidade_total').value = livro.quantidade_total;

            document.getElementById('tituloFormulario').textContent = 'Editar livro';
            botaoCancelar.hidden = false;
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        if (botao.classList.contains('botao-excluir')) {
            if (!confirm('Deseja realmente excluir este livro?')) return;

            try {
                const resultado = await apiRequest(`/livros/${id}`, {
                    method: 'DELETE'
                });

                mensagemLista.textContent = resultado.mensagem || 'Livro excluído com sucesso!';
                mensagemLista.className = 'mensagem sucesso';

                await listarLivros();
            } catch (erro) {
                mensagemLista.textContent = erro.message;
                mensagemLista.className = 'mensagem erro';
            }
        }
    });

    botaoCancelar.addEventListener('click', () => {
        formulario.reset();
        campoId.value = '';
        campoAutorId.value = '';
        listaSugestoesAutores.textContent = '';
        document.getElementById('tituloFormulario').textContent = 'Cadastrar livro';
        botaoCancelar.hidden = true;
        mensagem.textContent = '';
    });

    campoBusca.addEventListener('input', () => {
        listarLivros();
    });

    filtroAutor.addEventListener('change', () => {
        listarLivros();
    });

    carregarAutores();
    listarLivros();
});
