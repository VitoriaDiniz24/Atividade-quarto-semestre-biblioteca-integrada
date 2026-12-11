
const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {

    // Realizar login
    await page.goto('http://localhost:5500/frontend/index.html');

    await page.locator('#email').fill('vitoria@bookflow.com');

    await page.locator('#senha').fill('123456');

    await page.locator('button[type="submit"]').click();

    await expect(page).toHaveURL(/livros/);

    // Abrir a página de empréstimos
    await page.goto('http://localhost:5500/frontend/emprestimos.html');

});

test('Verificar abertura da página de empréstimos', async ({ page }) => {

    await expect(page.locator('h2')).toHaveText('Gerenciamento de empréstimos');

});

test('Verificar campos do formulário de empréstimos', async ({ page }) => {

    await expect(page.locator('#livro_id')).toBeVisible();

    await expect(page.locator('#dias_prazo')).toBeVisible();

    await expect(page.locator('#emprestimoForm')).toBeVisible();

});

test('Realizar empréstimo sem selecionar livro', async ({ page }) => {

    await page.locator('#dias_prazo').fill('7');

    await page.locator('#emprestimoForm button[type="submit"]').click();

    await expect(page.locator('#livro_id')).toBeVisible();

    await expect(page.locator('#livro_id')).toHaveValue('');

});

test('Verificar filtro de empréstimos por status', async ({ page }) => {

    await expect(page.locator('#filtroStatus')).toBeVisible();

    await expect(
        page.locator('#filtroStatus option').first()
    ).toHaveText('Todos');

});

test('Verificar tabela de empréstimos cadastrados', async ({ page }) => {

    await expect(page.locator('table')).toBeVisible();

    await expect(page.locator('#listaEmprestimos')).toBeAttached();

});
