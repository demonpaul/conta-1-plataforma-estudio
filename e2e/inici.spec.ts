import { expect, test } from "@playwright/test";

test("la pàgina d'inici carrega en català", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Comptabilitat I/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ca");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Comptabilitat I");
});

test("envia les capçaleres de seguretat", async ({ request }) => {
  const res = await request.get("/");
  expect(res.headers()["x-frame-options"]).toBe("DENY");
  expect(res.headers()["x-content-type-options"]).toBe("nosniff");
  expect(res.headers()["x-powered-by"]).toBeUndefined();
});
