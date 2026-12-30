import { expect, test } from "@playwright/test";

test("es pot fer i lliurar un examen complet", async ({ page }) => {
  await page.goto("/comptabilitat-1/examen");
  await page.getByRole("button", { name: "Comença l'examen" }).click();

  // Part 1: respon les 20 preguntes amb la primera opció
  for (let i = 0; i < 20; i++) {
    await page.getByRole("list", { name: "Opcions" }).getByRole("button").first().click();
    if (i < 19) await page.getByRole("button", { name: "Següent" }).click();
  }
  await page.getByRole("button", { name: "Vés a la classificació" }).click();

  // Part 2: tot «A»
  const groups = page.getByRole("group", { name: /Classificació de/ });
  await expect(groups).toHaveCount(20);
  for (let i = 0; i < 20; i++)
    await groups.nth(i).getByRole("button", { name: "A", exact: true }).click();
  await page.getByRole("button", { name: "Vés a la PyG i el balanç" }).click();

  // Part 3: un import vàlid i un d'invàlid
  await page.getByRole("textbox", { name: "Resultat de l'exercici" }).fill("1.000");
  await page.getByRole("textbox", { name: "Total actiu corrent" }).fill("abc");
  await expect(page.getByText("No és un import vàlid.")).toBeVisible();

  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Lliura" }).click();
  await expect(page.getByTestId("resultat")).toContainText("Nota de l'examen");
  await expect(page.getByTestId("resultat")).toContainText("PyG i balanç");
});
