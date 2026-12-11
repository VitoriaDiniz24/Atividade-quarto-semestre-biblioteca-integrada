document.addEventListener('DOMContentLoaded', () => {
    if (!exigirAutenticacao()) return;

    const formulario = document.getElementById('emprestimoForm');
    const campoUsuarioContainer = document.getElementById('campoUsuarioContainer');
    const campoUsuario = document.getElementById('usuario_id');
    const campoLivro = document.getElementById('livro_id');
    const campoPrazo = document.getElementById('dias_prazo');
    const filtroStatus = document.getElementById('filtroStatus');
    const listaEmprestimos = document.getElementById('listaEmprestimos');
    const mensagem = document.getElementById('mensagem');
    const mensagemLista = document.getElementById('mensagemLista');
    const subtituloEmprestimos = document.getElementById('subtituloEmprestimos');
    const tituloListaEmprestimos = document.getElementById('tituloListaEmprestimos');

    const bibliotecario = isBibliotecario();

    if (bibliotecario) {
        campoUsuarioContainer.hidden = false;
        campoUsuario.required = true;
        subtituloEmprestimos.textContent = 'Modo balcão: selecione o leitor, realize empréstimos e registre devoluções.';
        tituloListaEmprestimos.textContent = 'Todos os empréstimos cadastrados';
    } else {
        campoUsuarioContainer.hidden = true;
        campoUsuario.required = false;
        subtituloEmprestimos.textContent = 'Autoatendimento: solicite empréstimos para sua conta e acompanhe seus prazos.';
        tituloListaEmprestimos.textContent = 'Meus empréstimos';
    }

    function criarCelulaTexto(texto) {
        const td = document.createElement('td');
        td.textContent = texto;
        return td;
    }

    async function carregarUsuarios() {
        if (!bibliotecario) return;

        try {
            const usuarios = await apiRequest('/usuarios');
            campoUsuario.innerHTML = '<option value="">Selecione um usuário</option>';

            usuarios.forEach(usuario => {
                const opcao = document.createElement('option');
                opcao.value = usuario.id;
                const tipo = usuario.perfil === 'bibliotecario' ? ' - Bibliotecário' : '';
                opcao.textContent = `${usuario.nome} (ID ${usuario.id}${tipo})`;
                campoUsuario.appendChild(opcao);
            });
        } catch (erro) {
            mensagem.textContent = erro.message;
            mensagem.className = 'mensagem erro';
        }
    }

    async function carregarLivros() {
        try {
            const livros = await apiRequest('/livros');
            campoLivro.innerHTML = '<option value="">Selecione um livro</option>';

            const livrosDisponiveis = livros.filter(livro =>
                Number(livro.quantidade_disponivel) > 0
            );

            livrosDisponiveis.forEach(livro => {
                const opcao = document.createElement('option');
                opcao.value = livro.id;
                opcao.textContent = `${livro.titulo} - ${livro.quantidade_disponivel} disponível(is)`;
                campoLivro.appendChild(opcao);
            });
        } catch (erro) {
            mensagem.textContent = erro.message;
            mensagem.className = 'mensagem erro';
        }
    }

    function formatarData(data) {
        if (!data) return '-';

        const partes = String(data).substring(0, 10).split('-');
        if (partes.length !== 3) return data;

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    async function carregarEmprestimos() {
        try {
            const statusSelecionado = filtroStatus.value;
            const url = statusSelecionado
                ? `/emprestimos?status=${encodeURIComponent(statusSelecionado)}`
                : '/emprestimos';

            const emprestimos = await apiRequest(url);
            listaEmprestimos.textContent = '';

            if (emprestimos.length === 0) {
                const tr = document.createElement('tr');
                const td = document.createElement('td');
                td.colSpan = 8;
                td.textContent = 'Nenhum empréstimo cadastrado.';
                tr.appendChild(td);
                listaEmprestimos.appendChild(tr);
                return;
            }

            emprestimos.forEach(emprestimo => {
                const linha = document.createElement('tr');

                const usuario = emprestimo.Usuario
                    ? emprestimo.Usuario.nome
                    : 'Usuário não encontrado';

                const livro = emprestimo.Livro
                    ? emprestimo.Livro.titulo
                    : 'Livro não encontrado';

                const devolvido = emprestimo.status === 'devolvido';

                linha.appendChild(criarCelulaTexto(emprestimo.id));
                linha.appendChild(criarCelulaTexto(usuario));
                linha.appendChild(criarCelulaTexto(livro));
                linha.appendChild(criarCelulaTexto(formatarData(emprestimo.data_emprestimo)));
                linha.appendChild(criarCelulaTexto(formatarData(emprestimo.data_prevista)));
                linha.appendChild(criarCelulaTexto(formatarData(emprestimo.data_devolucao)));
                linha.appendChild(criarCelulaTexto(devolvido ? 'Devolvido' : 'Ativo'));

                const tdAcoes = document.createElement('td');

                if (devolvido) {
                    tdAcoes.textContent = '-';
                } else {
                    if (bibliotecario) {
                        const btnDevolver = document.createElement('button');
                        btnDevolver.type = 'button';
                        btnDevolver.className = 'botao-editar';
                        btnDevolver.dataset.acao = 'devolver';
                        btnDevolver.dataset.id = emprestimo.id;
                        btnDevolver.textContent = 'Devolver';
                        tdAcoes.appendChild(btnDevolver);
                    }

                    const btnAtraso = document.createElement('button');
                    btnAtraso.type = 'button';
                    btnAtraso.className = 'botao-secundario';
                    btnAtraso.dataset.acao = 'atraso';
                    btnAtraso.dataset.id = emprestimo.id;
                    btnAtraso.textContent = 'Atraso';
                    tdAcoes.appendChild(btnAtraso);
                }

                linha.appendChild(tdAcoes);
                listaEmprestimos.appendChild(linha);
            });
        } catch (erro) {
            listaEmprestimos.textContent = '';
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 8;
            td.textContent = 'Erro ao carregar empréstimos.';
            tr.appendChild(td);
            listaEmprestimos.appendChild(tr);

            mensagemLista.textContent = erro.message;
            mensagemLista.className = 'mensagem erro';
        }
    }

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        mensagem.textContent = '';

        const emprestimo = {
            livro_id: Number(campoLivro.value),
            dias_prazo: Number(campoPrazo.value)
        };

        if (bibliotecario) {
            if (!campoUsuario.value) {
                mensagem.textContent = 'Selecione o usuário que receberá o empréstimo.';
                mensagem.className = 'mensagem erro';
                return;
            }
            emprestimo.usuario_id = Number(campoUsuario.value);
        }

        try {
            const resultado = await apiRequest('/emprestimos/realizar', {
                method: 'POST',
                body: JSON.stringify(emprestimo)
            });

            mensagem.textContent = resultado.mensagem || 'Empréstimo realizado com sucesso!';
            mensagem.className = 'mensagem sucesso';

            formulario.reset();
            campoPrazo.value = 7;

            await carregarEmprestimos();
            await carregarLivros();
        } catch (erro) {
            mensagem.textContent = erro.message;
            mensagem.className = 'mensagem erro';
        }
    });

    listaEmprestimos.addEventListener('click', async (evento) => {
        const botao = evento.target.closest('button[data-acao]');
        if (!botao) return;

        const id = botao.dataset.id;
        const acao = botao.dataset.acao;

        if (acao === 'devolver') {
            if (!confirm('Deseja realmente registrar a devolução deste livro?')) return;

            try {
                const resultado = await apiRequest(`/emprestimos/${id}/devolver`, {
                    method: 'PUT'
                });

                mensagemLista.textContent = resultado.mensagem || 'Devolução registrada com sucesso!';
                mensagemLista.className = 'mensagem sucesso';

                await carregarEmprestimos();
                await carregarLivros();
            } catch (erro) {
                mensagemLista.textContent = erro.message;
                mensagemLista.className = 'mensagem erro';
            }
        }

        if (acao === 'atraso') {
            try {
                const resultado = await apiRequest(`/emprestimos/${id}/atraso`);

                if (resultado.dias_atraso > 0) {
                    alert(`Este empréstimo está atrasado há ${resultado.dias_atraso} dia(s).`);
                } else {
                    alert('Este empréstimo não está atrasado.');
                }
            } catch (erro) {
                mensagemLista.textContent = erro.message;
                mensagemLista.className = 'mensagem erro';
            }
        }
    });

    filtroStatus.addEventListener('change', () => {
        carregarEmprestimos();
    });

    async function iniciarPagina() {
        await carregarUsuarios();
        await carregarLivros();
        await carregarEmprestimos();
    }

    iniciarPagina();
});
