import { expect, test } from "@playwright/test";

test("la pàgina d'inici carrega en català", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Plataforma Garnier/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ca");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Plataforma\s*Garnier/);
});

test("es tria l'assignatura i després què s'hi vol fer", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("main")
    .getByRole("link", { name: /Comptabilitat II/ })
    .click();
  await expect(page).toHaveURL("/comptabilitat-2");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Comptabilitat II");
  const seccions = page.getByRole("navigation", { name: "Seccions" });
  await expect(seccions.getByRole("link")).toHaveText([
    "Estudi",
    "Examen",
    "Fallades",
    "Teoria",
    "Estadístiques",
  ]);
  await page.getByRole("link", { name: "← Assignatures" }).click();
  await page
    .getByRole("main")
    .getByRole("link", { name: /Comptabilitat I / })
    .click();
  await expect(page).toHaveURL("/comptabilitat-1");
  await expect(seccions.getByRole("link", { name: "Classificació" })).toBeVisible();
});

test("les adreces antigues porten a Comptabilitat I", async ({ request }) => {
  for (const s of ["classificacio", "estudi", "examen", "fallades", "teoria", "estadistiques"]) {
    const res = await request.get(`/${s}`, { maxRedirects: 0 });
    expect(res.status()).toBe(307);
    expect(res.headers()["location"]).toBe(`/comptabilitat-1/${s}`);
  }
});

test("envia les capçaleres de seguretat", async ({ request }) => {
  const res = await request.get("/");
  expect(res.headers()["x-frame-options"]).toBe("DENY");
  expect(res.headers()["x-content-type-options"]).toBe("nosniff");
  expect(res.headers()["x-powered-by"]).toBeUndefined();
});

test("la teoria es llegeix seguida amb pestanyes per tema", async ({ page }) => {
  await page.goto("/comptabilitat-1/teoria");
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
  await page.getByRole("link", { name: /Següent: Compres i vendes amb IVA/ }).click();
  await expect(
    page.getByRole("heading", { name: "Compres i vendes amb IVA", level: 2 }),
  ).toBeInViewport();
});
