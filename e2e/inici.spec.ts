import { expect, test } from "@playwright/test";

test("la pàgina d'inici carrega en català", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Plataforma Garnier/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ca");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Plataforma\s*Garnier/);
});

test("envia les capçaleres de seguretat", async ({ request }) => {
  const res = await request.get("/");
  expect(res.headers()["x-frame-options"]).toBe("DENY");
  expect(res.headers()["x-content-type-options"]).toBe("nosniff");
  expect(res.headers()["x-powered-by"]).toBeUndefined();
});

test("la teoria es llegeix seguida amb pestanyes per tema", async ({ page }) => {
  await page.goto("/teoria");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Teoria");
  const tabs = page.getByRole("tablist", { name: "Temes" }).getByRole("tab");
  await expect(tabs).toHaveCount(11);
  await expect(page.getByRole("tabpanel")).toHaveCount(11);
  // Saltar a un tema amb la pestanya
  await tabs.filter({ hasText: "Tancament, PyG i balanç" }).click();
  await expect(
    page.getByRole("heading", { name: "Tancament, PyG i balanç", level: 2 }),
  ).toBeInViewport();
  await expect(tabs.filter({ hasText: "Tancament, PyG i balanç" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  // El botó «Següent» porta al tema següent
  await tabs.first().click();
  await page.getByRole("button", { name: /Següent: Compres i vendes amb IVA/ }).click();
  await expect(
    page.getByRole("heading", { name: "Compres i vendes amb IVA", level: 2 }),
  ).toBeInViewport();
});
