import { expect, test } from "@playwright/test";

test("es pot triar un tema i fer una ronda d'assentaments", async ({ page }) => {
  await page.goto("/comptabilitat-1/estudi");
  const comenca = page.getByRole("button", { name: "Comença" });
  await expect(comenca).toBeDisabled();
  await page.getByLabel(/3\. IVA i impost sobre societats/).check();
  await comenca.click();

  for (let i = 0; i < 10; i++) {
    await expect(page.getByText("Tema 3 · IVA i impost sobre societats")).toBeVisible();
    await page.getByRole("list", { name: "Opcions" }).getByRole("button").first().click();
    await expect(page.getByTestId("correccio")).toBeVisible();
    await page.getByRole("button", { name: /Següent|Veure el resultat/ }).click();
  }
  await expect(page.getByTestId("resultat")).toContainText("/10");
  await page.getByRole("button", { name: "Canvia de temes" }).click();
  await expect(page.getByRole("button", { name: "Comença" })).toBeVisible();
});
