import { expect, test } from "@playwright/test";

test("una ronda de classificació es pot completar i es reinicia en tornar-hi", async ({ page }) => {
  await page.goto("/comptabilitat-1/classificacio");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Classificació de comptes");
  const primer = await page.getByTestId("compte").textContent();

  for (let i = 0; i < 20; i++) {
    await page.getByRole("group", { name: "Classificació" }).getByRole("button").first().click();
    await expect(page.getByTestId("correccio")).toBeVisible();
    await page.getByRole("button", { name: /Següent|Veure el resultat/ }).click();
  }
  await expect(page.getByTestId("resultat")).toContainText("/20");

  // En tornar a entrar, la ronda torna a començar.
  await page.goto("/");
  await page.goto("/comptabilitat-1/classificacio");
  await expect(page.getByText("Compte 1 de 20")).toBeVisible();
  const segon = await page.getByTestId("compte").textContent();
  expect(primer && segon).toBeTruthy();
});

test("es pot respondre amb el teclat", async ({ page }) => {
  await page.goto("/comptabilitat-1/classificacio");
  await expect(page.getByTestId("compte")).toBeVisible();
  await page.keyboard.press("1");
  await expect(page.getByTestId("correccio")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Compte 2 de 20")).toBeVisible();
});
