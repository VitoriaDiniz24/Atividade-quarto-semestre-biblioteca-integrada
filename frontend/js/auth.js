function obterUsuarioLogado() {
    const token = localStorage.getItem('token');
    if (!token) return null;

    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split('')
                .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );
        return JSON.parse(jsonPayload);
    } catch (erro) {
        return null;
    }
}

function isBibliotecario() {
    const usuario = obterUsuarioLogado();
    return Boolean(usuario && usuario.perfil === 'bibliotecario');
}

function exibirUsuarioCabecalho() {
    const elementoInfo = document.getElementById('infoUsuario');
    if (!elementoInfo) return;

    const usuario = obterUsuarioLogado();
    if (!usuario) return;

    const cargo = usuario.perfil === 'bibliotecario' ? 'Bibliotecário' : 'Leitor';
    const identificacao = usuario.nome || usuario.email || `ID ${usuario.id}`;
    elementoInfo.textContent = `${identificacao} (${cargo})`;
}

document.addEventListener('DOMContentLoaded', () => {
    exibirUsuarioCabecalho();

    const loginForm = document.getElementById('loginForm');
    const cadastroForm = document.getElementById('cadastroForm');

    if (loginForm) {
        loginForm.addEventListener('submit', async (evento) => {
            evento.preventDefault();

            const email = document.getElementById('email').value;
            const senha = document.getElementById('senha').value;
            const mensagem = document.getElementById('mensagem');

            try {
                const dados = await apiRequest('/auth/login', {
                    method: 'POST',
                    auth: false,
                    redirectOnUnauthorized: false,
                    body: JSON.stringify({ email, senha })
                });

                localStorage.setItem('token', dados.token);
                mensagem.textContent = 'Login realizado com sucesso!';
                mensagem.className = 'mensagem sucesso';
                window.location.href = 'livros.html';
            } catch (erro) {
                mensagem.textContent = erro.message;
                mensagem.className = 'mensagem erro';
            }
        });
    }

    if (cadastroForm) {
        cadastroForm.addEventListener('submit', async (evento) => {
            evento.preventDefault();

            const nome = document.getElementById('nome').value;
            const email = document.getElementById('email').value;
            const senha = document.getElementById('senha').value;
            const mensagem = document.getElementById('mensagem');

            try {
                await apiRequest('/auth/cadastro', {
                    method: 'POST',
                    auth: false,
                    redirectOnUnauthorized: false,
                    body: JSON.stringify({ nome, email, senha })
                });

                mensagem.textContent = 'Cadastro realizado! Faça seu login.';
                mensagem.className = 'mensagem sucesso';
                cadastroForm.reset();
            } catch (erro) {
                mensagem.textContent = erro.message;
                mensagem.className = 'mensagem erro';
            }
        });
    }
});

function sair() {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
}
