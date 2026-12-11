document.addEventListener('DOMContentLoaded', () => {
    if (!exigirAutenticacao()) return;

    const painelCadastro = document.getElementById('painelCadastroAutor');
    const subtituloAutores = document.getElementById('subtituloAutores');
    const colunaAcoesAutores = document.getElementById('colunaAcoesAutores');
    const formulario = document.getElementById('autorForm');
    const lista = document.getElementById('listaAutores');
    const mensagem = document.getElementById('mensagem');
    const mensagemLista = document.getElementById('mensagemLista');
    const campoId = document.getElementById('autorId');
    const botaoCancelar = document.getElementById('cancelarEdicao');

    const bibliotecario = isBibliotecario();

    if (bibliotecario) {
        painelCadastro.hidden = false;
    } else {
        painelCadastro.hidden = true;
        if (colunaAcoesAutores) colunaAcoesAutores.hidden = true;
        if (subtituloAutores) {
            subtituloAutores.textContent = 'Consulte os autores cadastrados na biblioteca.';
        }
    }

    let autores = [];

    function criarCelulaTexto(texto) {
        const td = document.createElement('td');
        td.textContent = texto;
        return td;
    }

    async function listarAutores() {
        try {
            autores = await apiRequest('/autores');
            lista.textContent = '';

            autores.forEach(autor => {
                const linha = document.createElement('tr');

                linha.appendChild(criarCelulaTexto(autor.id));
                linha.appendChild(criarCelulaTexto(autor.nome));
                linha.appendChild(criarCelulaTexto(autor.nacionalidade || '-'));

                if (bibliotecario) {
                    const tdAcoes = document.createElement('td');

                    const btnEditar = document.createElement('button');
                    btnEditar.type = 'button';
                    btnEditar.className = 'botao-editar';
                    btnEditar.dataset.id = autor.id;
                    btnEditar.textContent = 'Editar';

                    const btnExcluir = document.createElement('button');
                    btnExcluir.type = 'button';
                    btnExcluir.className = 'botao-excluir';
                    btnExcluir.dataset.id = autor.id;
                    btnExcluir.textContent = 'Excluir';

                    tdAcoes.appendChild(btnEditar);
                    tdAcoes.appendChild(btnExcluir);
                    linha.appendChild(tdAcoes);
                }

                lista.appendChild(linha);
            });

            mensagemLista.textContent = autores.length === 0
                ? 'Nenhum autor cadastrado.'
                : '';
            mensagemLista.className = 'mensagem';
        } catch (erro) {
            mensagemLista.textContent = erro.message;
            mensagemLista.className = 'mensagem erro';
        }
    }

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        const id = campoId.value;
        const autor = {
            nome: document.getElementById('nome').value.trim(),
            nacionalidade: document.getElementById('nacionalidade').value.trim() || null
        };

        try {
            let resultado;

            if (id) {
                resultado = await apiRequest(`/autores/${id}`, {
                    method: 'PUT',
                    body: JSON.stringify(autor)
                });
            } else {
                resultado = await apiRequest('/autores', {
                    method: 'POST',
                    body: JSON.stringify(autor)
                });
            }

            mensagem.textContent = resultado.mensagem || 'Autor salvo com sucesso!';
            mensagem.className = 'mensagem sucesso';

            formulario.reset();
            campoId.value = '';
            document.getElementById('tituloFormulario').textContent = 'Cadastrar autor';
            botaoCancelar.hidden = true;

            await listarAutores();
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
            const autor = autores.find(item => String(item.id) === String(id));
            if (!autor) return;

            campoId.value = autor.id;
            document.getElementById('nome').value = autor.nome;
            document.getElementById('nacionalidade').value = autor.nacionalidade || '';

            document.getElementById('tituloFormulario').textContent = 'Editar autor';
            botaoCancelar.hidden = false;
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        if (botao.classList.contains('botao-excluir')) {
            if (!confirm('Deseja realmente excluir este autor?')) return;

            try {
                const resultado = await apiRequest(`/autores/${id}`, {
                    method: 'DELETE'
                });

                mensagemLista.textContent = resultado.mensagem || 'Autor excluído com sucesso!';
                mensagemLista.className = 'mensagem sucesso';

                await listarAutores();
            } catch (erro) {
                mensagemLista.textContent = erro.message;
                mensagemLista.className = 'mensagem erro';
            }
        }
    });

    botaoCancelar.addEventListener('click', () => {
        formulario.reset();
        campoId.value = '';
        document.getElementById('tituloFormulario').textContent = 'Cadastrar autor';
        botaoCancelar.hidden = true;
        mensagem.textContent = '';
    });

    listarAutores();
});
