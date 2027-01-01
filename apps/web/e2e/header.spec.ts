import { test, expect } from "@playwright/test";
import { creatorsFixture } from "./fixtures/creators";
import { projectsFixture } from "./fixtures/projects";

test("les liens gardent leur position quand la rubrique active change", async ({
  page,
}) => {
  await creatorsFixture(page);
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Navigation principale" });
  const home = nav.getByRole("link", { name: "clik. — Accueil" });
  const links = nav.locator(".header-nav-links a");
  const positions = () =>
    links.evaluateAll((items) =>
      items.map((item) => {
        const { x, width } = item.getBoundingClientRect();
        return { x, width };
      }),
    );

  await expect(links).toHaveCount(3);
  const initial = await positions();
  for (const link of await links.all()) {
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "page");
    expect(await positions()).toEqual(initial);
    await home.click();
    await expect(home).toHaveAttribute("aria-current", "page");
  }
});

test("la navigation reste accessible au clavier et indique la page courante", async ({
  page,
}, info) => {
  await creatorsFixture(page);
  await page.goto("/projects");
  await expect(page.locator(".projects-count")).toContainText("affichée");
  const header = page.locator(".site-header");
  const nav = header.getByRole("navigation", { name: "Navigation principale" });
  await expect(
    nav.getByRole("link", { name: "Mes créations" }),
  ).toHaveAttribute("aria-current", "page");
  await nav.getByRole("link", { name: "La galerie" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/gallery$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "La galerie",
  );
  await expect(nav.getByRole("link", { name: "La galerie" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(
    nav.getByRole("link", { name: "Mes créations" }),
  ).not.toHaveAttribute("aria-current", "page");
  await nav.getByRole("link", { name: "L’atelier" }).click();
  await expect(page.getByLabel("Nom du projet")).toBeEnabled();
  await expect(nav.getByRole("link", { name: "L’atelier" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  for (const width of [1440, 1100, 900]) {
    await page.setViewportSize({ width, height: 1000 });
    const footer = (await page.locator(".editor-footer").boundingBox())!;
    expect(footer.y + footer.height).toBeLessThanOrEqual(1001);
    await expect(page.locator(".editor-footer")).toBeInViewport();
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({
    path: `/tmp/clik-header-editor-${info.project.name}.png`,
  });
  const home = nav.getByRole("link", { name: "clik. — Accueil" });
  await home.click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Un petit clik.",
  );
  await expect(home).toHaveAttribute("aria-current", "page");
  await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
  await page.screenshot({
    path: `/tmp/clik-header-home-${info.project.name}.png`,
  });
});

test("toutes les rubriques restent disponibles sur mobile et la connexion garde le retour", async ({
  page,
}, info) => {
  await creatorsFixture(page);
  await page.goto("/projects");
  await expect(page.locator(".projects-count")).toContainText("affichée");
  const header = page.locator(".site-header");
  const nav = header.getByRole("navigation", { name: "Navigation principale" });
  const workshop = nav.getByRole("link", { name: "L’atelier" });
  const trigger = nav.getByRole("button", { name: "Explorer les rubriques" });
  for (const width of [
    1440, 1200, 1101, 1100, 1024, 900, 800, 761, 760, 681, 680, 640, 390, 320,
  ]) {
    await page.setViewportSize({ width, height: 900 });
    const compact = width <= 680;
    const before = (await header.boundingBox())!;
    expect(before.height).toBe(compact ? 62 : 64);
    const brand = (await header.locator(".brand").boundingBox())!;
    const account = (await header.locator(".header-account").boundingBox())!;
    expect(
      Math.abs(brand.y + brand.height / 2 - account.y - account.height / 2),
    ).toBeLessThan(2);
    await expect(workshop).toBeInViewport();
    if (compact) await trigger.click();
    for (const name of ["La galerie", "Les défis", "Mes créations"]) {
      const item = compact
        ? page.getByRole("menuitem", { name })
        : nav.getByRole("link", { name });
      await expect(item).toBeVisible();
      await expect(item).toBeInViewport();
    }
    if (compact) {
      await expect(page.getByRole("menuitem")).toHaveCount(3);
      await expect(
        page.getByRole("menuitem", { name: "Mes créations" }),
      ).toHaveAttribute("aria-current", "page");
      if (width === 320) {
        await page.screenshot({
          path: `/tmp/clik-header-menu-${width}-${info.project.name}.png`,
        });
      }
      expect((await header.boundingBox())!.height).toBe(before.height);
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
    }
    if ([1440, 900, 681, 680, 320].includes(width))
      await header.screenshot({
        path: `/tmp/clik-header-simple-${width}-${info.project.name}.png`,
      });
    await expect(
      header.getByRole("link", { name: "Se connecter" }),
    ).toBeInViewport();
    expect(
      await header.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await trigger.press("Enter");
  await page.getByRole("menuitem", { name: "La galerie" }).click();
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(page).toHaveURL(/\/gallery$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "La galerie",
  );
  await page.screenshot({
    path: `/tmp/clik-header-mobile-${info.project.name}.png`,
  });
  await workshop.click();
  await expect(page).toHaveURL(/\/editor(?:\?|$)/);
  await expect(page.locator(".mobile-editor")).toBeVisible();
  await expect(workshop).toHaveAttribute("aria-current", "page");
  await trigger.click();
  await page.getByRole("menuitem", { name: "Mes créations" }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await trigger.click();
  await page.setViewportSize({ width: 900, height: 900 });
  // Wait for the compact menu to unmount, not only for its CSS to hide it.
  await expect(trigger).toHaveCount(0);
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(nav.getByRole("link", { name: "Mes créations" })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await header.getByRole("link", { name: "Se connecter" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
  expect(
    await page.evaluate(() => sessionStorage.getItem("clik-return-to")),
  ).toBe("/projects");
});

test("le compte reste utilisable avec un nom long et son menu tient sur mobile", async ({
  page,
}, info) => {
  const name = "Camille de la Vallée des Constructions Extraordinaires";
  const email = "camille.constructions.extraordinaires@example.test";
  await projectsFixture(page, { userName: name, userEmail: email });
  await page.goto("/");
  const account = page.getByRole("button", {
    name: `Compte de ${name}`,
    exact: true,
  });
  await expect(account).toBeVisible();
  for (const width of [1440, 1101, 1100, 900, 761, 760, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(account).toBeInViewport();
    expect(
      await page
        .locator(".site-header")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    await account.click();
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();
    await expect(menu.getByText(email, { exact: true })).toBeVisible();
    for (const label of [
      "Mes créations",
      "Ma page publique",
      "Paramètres",
      "Se déconnecter",
    ]) {
      await expect(
        menu.getByRole("menuitem", { name: label, exact: true }),
      ).toBeInViewport();
    }
    const box = (await menu.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    if ([1440, 900, 320].includes(width))
      await page.screenshot({
        path: `/tmp/clik-header-account-${width}-${info.project.name}.png`,
      });
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(account).toBeFocused();
  }
  await account.press("Enter");
  await page
    .getByRole("menuitem", { name: "Mes créations", exact: true })
    .click();
  await expect(page).toHaveURL(/\/projects$/);
});
