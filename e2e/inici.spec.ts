import { expect, test } from "@playwright/test";

test("la pàgina d'inici carrega en català", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Plataforma Garnier/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ca");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Plataforma Garnier");
});

test("envia les capçaleres de seguretat", async ({ request }) => {
  const res = await request.get("/");
  expect(res.headers()["x-frame-options"]).toBe("DENY");
  expect(res.headers()["x-content-type-options"]).toBe("nosniff");
  expect(res.headers()["x-powered-by"]).toBeUndefined();
});

test("la teoria té l'índex i tots els temes", async ({ page }) => {
  await page.goto("/teoria");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Teoria");
  await expect(page.getByRole("navigation", { name: "Índex" }).getByRole("link")).toHaveCount(11);
  await page.getByRole("link", { name: "Tancament, PyG i balanç" }).click();
  await expect(
    page.getByRole("heading", { name: "Tancament, PyG i balanç", level: 2 }),
  ).toBeInViewport();
});
