
const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {

    // Realizar login
    await page.goto('http://localhost:5500/frontend/index.html');

    await page.locator('#email').fill('vitoria@bookflow.com');

    await page.locator('#senha').fill('123456');

    await page.locator('button[type="submit"]').click();

    await expect(page).toHaveURL(/livros/);

    // Abrir a página de livros
    await page.goto('http://localhost:5500/frontend/livros.html');

});

test('Verificar abertura da página de livros', async ({ page }) => {

    await expect(page.locator('h2')).toHaveText('Gerenciamento de livros');

});

test('Verificar campos do formulário de livros', async ({ page }) => {

    await expect(page.locator('#titulo')).toBeVisible();

    await expect(page.locator('#isbn')).toBeVisible();

    await expect(page.locator('#ano_publicacao')).toBeVisible();

    await expect(page.locator('#buscaAutor')).toBeVisible();

    await expect(page.locator('#quantidade_total')).toBeVisible();

});

test('Cadastrar livro com campos obrigatórios vazios', async ({ page }) => {

    await page.locator('#livroForm button[type="submit"]').click();

    await expect(page.locator('#titulo')).toBeVisible();

    await expect(page.locator('#titulo')).toBeFocused();

});

test('Verificar campo de pesquisa de livros', async ({ page }) => {

    await expect(page.locator('#buscaLivro')).toBeVisible();

    await page.locator('#buscaLivro').fill('Dom Casmurro');

    await expect(page.locator('#buscaLivro')).toHaveValue('Dom Casmurro');

});

test('Verificar filtro de livros por autor', async ({ page }) => {

    await expect(page.locator('#filtroAutor')).toBeVisible();

    await expect(
        page.locator('#filtroAutor option').first()
    ).toHaveText('Todos os autores');

});
