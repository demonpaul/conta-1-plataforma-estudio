import { expect, test } from "@playwright/test";

test("es pot estudiar un tema d'Estadística I", async ({ page }) => {
  await page.goto("/estadistica-1");
  await page
    .getByRole("main")
    .getByRole("link", { name: /^Per temes Estudi/ })
    .click();
  await page.getByLabel(/3\. Medidas de una variable/).check();
  await page.getByRole("button", { name: "Comença" }).click();
  for (let i = 0; i < 10; i++) {
    await page.getByRole("list", { name: "Opcions" }).getByRole("button").first().click();
    await expect(page.getByTestId("correccio")).toBeVisible();
    await page.getByRole("button", { name: /Següent|Veure el resultat/ }).click();
  }
  await expect(page.getByTestId("resultat")).toContainText("/10");
});

test("es pot fer un examen d'un altre any", async ({ page }) => {
  await page.goto("/estadistica-1/anteriors");
  await page.getByRole("button", { name: /Enero de 2015/ }).click();
  await page.getByRole("button", { name: "Comença l'examen" }).click();
  await expect(page.getByText("Pregunta 1 de 18")).toBeVisible();
  await page.getByRole("button", { name: "80", exact: false }).first().click();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Lliura", exact: true }).click();
  const r = page.getByTestId("resultat");
  await expect(r).toContainText("× 0,33");
  await expect(r).toContainText("En blanc (17)");
});

test("la teoria d'Estadística I té la taula de la normal", async ({ page }) => {
  await page.goto("/estadistica-1/teoria");
  await expect(page.getByRole("tabpanel")).toHaveCount(11);
  await expect(page.getByRole("cell", { name: "0,9750", exact: true })).toBeAttached();
});

test("els vídeos d'Estadística I s'obren des de la teoria i es poden saltar", async ({
  page,
  request,
}) => {
  await page.goto("/estadistica-1/teoria");
  await page.getByRole("link", { name: "Vídeos", exact: true }).click();
  await expect(page).toHaveURL("/estadistica-1/teoria/videos");
  await page.getByRole("button", { name: /Tema 7/ }).click();
  await expect(page.locator("video source")).toHaveAttribute("src", "/videos/est/episodi-7.mp4");
  await expect(page.getByRole("button", { name: /Poisson/ })).toBeVisible();
  for (let n = 0; n <= 7; n++) {
    const res = await request.get(`/videos/est/episodi-${n}.mp4`, {
      headers: { range: "bytes=1000-1999" },
    });
    expect(res.status()).toBe(206);
  }
});
