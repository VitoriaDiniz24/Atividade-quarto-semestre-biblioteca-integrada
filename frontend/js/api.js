const API_URL = 'http://localhost:3000';

async function apiRequest(url, opcoes = {}) {
    const token = localStorage.getItem('token');

    const cabecalhos = {
        ...opcoes.headers
    };

    if (opcoes.body && !(opcoes.body instanceof FormData)) {
        cabecalhos['Content-Type'] = 'application/json';
    }

    if (token && opcoes.auth !== false) {
        cabecalhos['Authorization'] = `Bearer ${token}`;
    }

    try {
        const resposta = await fetch(API_URL + url, {
            ...opcoes,
            headers: cabecalhos
        });

        const dados = await resposta.json().catch(() => ({}));

        if (
            resposta.status === 401 &&
            opcoes.redirectOnUnauthorized !== false
        ) {
            localStorage.removeItem('token');
            window.location.href = 'index.html';
            throw new Error('Sessão expirada ou inválida. Faça login novamente.');
        }

        if (!resposta.ok) {
            throw new Error(
                dados.mensagem ||
                dados.erro ||
                'Ocorreu um erro na requisição.'
            );
        }

        return dados;
    } catch (erro) {
        if (erro instanceof TypeError) {
            throw new Error('Não foi possível conectar ao servidor.');
        }

        throw erro;
    }
}

function exigirAutenticacao() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}
