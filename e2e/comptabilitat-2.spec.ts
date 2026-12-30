import { expect, test } from "@playwright/test";

test("es pot estudiar un tema de Comptabilitat II", async ({ page }) => {
  await page.goto("/comptabilitat-2/estudi");
  await page.getByLabel(/6\. Las inversiones financieras/).check();
  await page.getByRole("button", { name: "Comença" }).click();
  for (let i = 0; i < 10; i++) {
    await expect(page.getByText("Tema 6 · Las inversiones financieras")).toBeVisible();
    await page.getByRole("list", { name: "Opcions" }).getByRole("button").first().click();
    await expect(page.getByTestId("correccio")).toBeVisible();
    await page.getByRole("button", { name: /Següent|Veure el resultat/ }).click();
  }
  await expect(page.getByTestId("resultat")).toContainText("/10");
});

test("es pot fer i lliurar un examen de 60 preguntes", async ({ page }) => {
  await page.goto("/comptabilitat-2/examen");
  await page.getByRole("button", { name: "Comença l'examen" }).click();
  await expect(page.getByText("Pregunta 1 de 60")).toBeVisible();
  for (let i = 0; i < 59; i++) {
    await page.getByRole("list", { name: "Opcions" }).getByRole("button").first().click();
    await page.getByRole("button", { name: "Següent" }).click();
  }
  // La darrera es queda en blanc: avisa abans de lliurar.
  await expect(page.getByText("59/60 respostes")).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Lliura", exact: true }).click();
  const r = page.getByTestId("resultat");
  await expect(r).toContainText("Nota de l'examen");
  await expect(r).toContainText("En blanc (1)");
  await r.getByRole("button", { name: "Totes (60)" }).click();
  await expect(r.getByText(/^Pregunta \d+ · Tema \d+$/)).toHaveCount(60);
});

test("els apunts i els vídeos són a la teoria", async ({ page }) => {
  await page.goto("/comptabilitat-2/teoria");
  await expect(page.getByRole("tabpanel")).toHaveCount(34);
  await expect(page.locator("math").first()).toBeAttached();
  await page
    .getByRole("navigation", { name: "Parts de la teoria" })
    .getByRole("link", { name: "Vídeos" })
    .click();
  await expect(page).toHaveURL("/comptabilitat-2/teoria/videos");
  await expect(page.getByRole("button", { name: /^\S*\s*Episodi \d/ })).toHaveCount(5);
  await page.getByRole("button", { name: /Episodi 5/ }).click();
  await expect(page.locator("video source")).toHaveAttribute("src", "/videos/c2/episodi-5.mp4");
  await expect(page.locator("video track")).toHaveAttribute("src", "/videos/c2/episodi-5.vtt");
});

test("els vídeos es poden demanar a trossos (per saltar de capítol)", async ({ request }) => {
  for (let n = 1; n <= 5; n++) {
    const res = await request.get(`/videos/c2/episodi-${n}.mp4`, {
      headers: { range: "bytes=1000-1999" },
    });
    expect(res.status()).toBe(206);
    expect(res.headers()["content-type"]).toBe("video/mp4");
  }
});

test("les pàgines personals de Comptabilitat II demanen entrar", async ({ page }) => {
  await page.goto("/comptabilitat-2/fallades");
  await expect(page.getByRole("link", { name: "Entra", exact: true }).last()).toHaveAttribute(
    "href",
    "/entrar?next=/comptabilitat-2/fallades",
  );
  await page.goto("/comptabilitat-2/estadistiques");
  await expect(page.getByText("per veure les teves estadístiques")).toBeVisible();
});
