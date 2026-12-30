import { expect, test } from "@playwright/test";

test("sense sessió, la capçalera ofereix entrar i les pàgines personals ho demanen", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Entra", exact: true })).toBeVisible();

  await page.goto("/comptabilitat-1/fallades");
  await expect(page.getByText("per veure i practicar les teves fallades")).toBeVisible();

  await page.goto("/comptabilitat-1/estadistiques");
  await expect(page.getByText("per veure les teves estadístiques")).toBeVisible();

  await page.goto("/entrar");
  await expect(page.getByRole("heading", { name: "Entra per desar el progrés" })).toBeVisible();
  await expect(page.getByLabel("Correu electrònic")).toBeVisible();
});

test("en acabar una ronda sense sessió avisa que no s'ha desat", async ({ page }) => {
  await page.goto("/comptabilitat-1/classificacio");
  for (let i = 0; i < 20; i++) {
    await page.getByRole("group", { name: "Classificació" }).getByRole("button").first().click();
    await page.getByRole("button", { name: /Següent|Veure el resultat/ }).click();
  }
  await expect(page.getByText("No s'ha desat")).toBeVisible();
});

test("una redirecció d'entrada externa no s'accepta", async ({ request }) => {
  const res = await request.get("/auth/callback?code=x&next=//evil.com", { maxRedirects: 0 });
  expect(res.status()).toBeGreaterThanOrEqual(300);
  expect(res.headers()["location"]).not.toContain("evil.com");
});

test("la configuració demana entrar si no hi ha sessió", async ({ page }) => {
  await page.goto("/configuracio");
  await expect(page.getByRole("heading", { name: "Configuració" })).toBeVisible();
  await expect(page.getByText("per canviar la configuració")).toBeVisible();
});
