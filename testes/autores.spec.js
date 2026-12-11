
const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {

    // Realizar login
    await page.goto('http://localhost:5500/frontend/index.html');

    await page.locator('#email').fill('vitoria@bookflow.com');

    await page.locator('#senha').fill('123456');

    await page.locator('button[type="submit"]').click();

    await expect(page).toHaveURL(/livros/);

    // Abrir a página de autores
    await page.goto('http://localhost:5500/frontend/autores.html');

});

test('Verificar abertura da página de autores', async ({ page }) => {

    await expect(page.locator('h2')).toHaveText('Gerenciamento de autores');

});

test('Verificar campos do formulário de autores', async ({ page }) => {

    await expect(page.locator('#nome')).toBeVisible();

    await expect(page.locator('#nacionalidade')).toBeVisible();

    await expect(page.locator('#autorForm')).toBeVisible();

});

test('Cadastrar autor com campos obrigatórios vazios', async ({ page }) => {

    await page.locator('#autorForm button[type="submit"]').click();

    await expect(page.locator('#nome')).toBeVisible();

    await expect(page.locator('#nome')).toBeFocused();

});

test('Cadastrar um autor', async ({ page, browserName }) => {

    const nomeAutor = `Autor Teste Playwright ${browserName}`;

    await expect(page.locator('#painelCadastroAutor')).toBeVisible();

    await page.locator('#nome').fill(nomeAutor);
    await page.locator('#nacionalidade').fill('Brasileira');

    await page.locator('#autorForm button[type="submit"]').click();

    // Verificar se o sistema apresentou uma mensagem
    await expect(page.locator('#mensagem')).not.toBeEmpty();

    // Verificar se o autor foi listado
    await expect(page.locator('#listaAutores'))
        .toContainText(nomeAutor, { timeout: 10000 });

});

test('Verificar listagem de autores cadastrados', async ({ page }) => {

    await expect(page.locator('table')).toBeVisible();

    await expect(page.locator('#listaAutores')).toBeAttached();

});