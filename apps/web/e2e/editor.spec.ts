import { dragLibrary } from "./drag-library";
import { test, expect } from "@playwright/test";
test("construction, couleurs, historique et récupération du brouillon", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/editor");
  await expect(
    page.getByRole("button", { name: "Brique 1 × 1" }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Brique 1 × 1" }).click();
  await expect(page.locator(".viewport-bottom")).toContainText("1 / 1 000");
  await expect(page.locator("canvas").first()).toBeVisible();
  await page.getByRole("button", { name: "Rouge", exact: true }).click();
  await page.keyboard.down("Control");
  await page.keyboard.down("d");
  await page.keyboard.down("d"); // Holding Ctrl+D must create only one copy.
  await page.keyboard.up("d");
  await page.keyboard.up("Control");
  await expect(page.locator(".viewport-bottom")).toContainText("2 / 1 000");
  await expect(page.getByLabel("position X", { exact: true })).toHaveValue(
    "2.5",
  );
  await expect(page.locator(".overlap")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Annuler (⌘/Ctrl Z)", exact: true })
    .click();
  await expect(page.locator(".viewport-bottom")).toContainText("1 / 1 000");
  await page.getByRole("button", { name: "Rétablir", exact: true }).click();
  await expect(page.locator(".viewport-bottom")).toContainText("2 / 1 000");
  await page.getByLabel("Nom du projet").fill("Ma construction test");
  await page.getByLabel("Nom du projet").press("Tab");
  await expect(
    page.getByLabel("Projet et sauvegarde").getByRole("status"),
  ).toContainText("Enregistré");
  await page.reload();
  await expect(page.locator(".viewport-bottom")).toContainText("2 / 1 000");
  await expect(page.getByLabel("Nom du projet")).toHaveValue(
    "Ma construction test",
  );
  await expect(page.locator("canvas").first()).toHaveAttribute(
    "data-rendered",
    "2",
  );
  await page.screenshot({
    path: `/tmp/clik-editor-${test.info().project.name}.png`,
  });
  expect(errors).toEqual([]);
});
test("un formulaire ne déclenche pas les raccourcis de suppression ou duplication", async ({
  page,
}) => {
  await page.goto("/editor");
  await page.getByRole("button", { name: "Brique 1 × 1" }).click();
  const input = page.getByLabel("Nom du projet");
  await input.focus();
  await input.press("Backspace");
  await input.press("d");
  await expect(input).toHaveValue(/d/);
  await expect(page.locator(".viewport-bottom")).toContainText("1 / 1 000");
});
test("conflit entre deux onglets sans écrasement silencieux", async ({
  page,
  context,
}) => {
  await page.goto("/editor");
  await page.getByRole("button", { name: "Brique 1 × 1" }).click();
  await expect(page.getByRole("status")).toContainText("Enregistré");
  const second = await context.newPage();
  await second.goto("/editor");
  await expect(second.locator(".viewport-bottom")).toContainText("1 / 1 000");
  await page.getByRole("button", { name: "Brique 2 × 2" }).click();
  await expect(second.getByRole("alert")).toContainText("autre onglet");
  await second.getByRole("button", { name: "Recharger", exact: true }).click();
  await expect(second.locator(".viewport-bottom")).toContainText("2 / 1 000");
  await second.close();
});
test("galerie et consultation mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/gallery");
  await expect(
    page.getByRole("heading", { name: "La galerie." }),
  ).toBeVisible();
  await page.goto("/editor");
  await expect(
    page.getByRole("heading", { name: "Un peu plus de place pour construire" }),
  ).toBeVisible();
  await expect(page.locator(".editor")).toBeHidden();
});
test("hors ligne : le brouillon local reste enregistré", async ({
  page,
  context,
}) => {
  await page.goto("/editor");
  await page.getByRole("button", { name: "Brique 1 × 1", exact: true }).click();
  const status = page.getByLabel("Projet et sauvegarde").getByRole("status");
  await expect(status).toHaveText("Enregistré sur cet appareil");
  await context.setOffline(true);
  await page.getByRole("button", { name: "Brique 2 × 2", exact: true }).click();
  await expect(status).toHaveText("Enregistré sur cet appareil");
  await context.setOffline(false);
  await expect(status).toHaveText("Enregistré sur cet appareil");
  await page.reload();
  await expect(page.locator(".viewport-bottom")).toContainText("2 / 1 000");
});
test("copie locale en cas de conflit conserve les deux brouillons", async ({
  page,
  context,
}) => {
  await page.goto("/editor");
  await page.getByRole("button", { name: "Brique 1 × 1", exact: true }).click();
  await expect(
    page.getByLabel("Projet et sauvegarde").getByRole("status"),
  ).toContainText("Enregistré");
  const second = await context.newPage();
  await second.goto("/editor");
  await expect(second.locator(".viewport-bottom")).toContainText("1 / 1 000");
  await page.getByRole("button", { name: "Brique 2 × 2", exact: true }).click();
  await expect(second.getByRole("alert")).toContainText("autre onglet");
  await second
    .getByRole("button", { name: "Sauvegarder une copie locale" })
    .click();
  await expect(second).toHaveURL(/draft=/);
  await expect(second.locator(".viewport-bottom")).toContainText("1 / 1 000");
  await expect(page.locator(".viewport-bottom")).toContainText("2 / 1 000");
  await second.close();
});

test("déposer une pièce et annuler un placement avec Échap", async ({
  page,
}) => {
  await page.goto("/editor");
  const canvas = page.locator("canvas").first();
  await expect(canvas).toHaveAttribute("data-rendered", "0");
  const bounds = (await canvas.boundingBox())!;
  const x = bounds.x + bounds.width / 2,
    y = bounds.y + bounds.height / 2;
  await dragLibrary(page, "Brique 2 × 4", x, y);
  await page.keyboard.press("Escape");
  await expect(page.locator(".piece-card.active")).toHaveCount(0);
  await page.mouse.up();
  await expect(page.locator(".viewport-bottom")).toContainText("0 / 1 000");
  await dragLibrary(page, "Brique 2 × 4", x, y);
  await page.mouse.up();
  await expect(page.locator(".viewport-bottom")).toContainText("1 / 1 000");
});
test("groupement, propriétés numériques et dissociation", async ({ page }) => {
  await page.goto("/editor");
  await page.getByRole("button", { name: "Brique 1 × 1", exact: true }).click();
  await page.getByRole("button", { name: "Brique 2 × 2", exact: true }).click();
  await page
    .locator(".tree-name")
    .first()
    .click({ modifiers: ["Shift"] });
  await page.getByRole("button", { name: "Grouper", exact: true }).click();
  await expect(page.locator(".tree-name")).toHaveCount(3);
  await page.getByLabel("position X", { exact: true }).fill("5");
  await page.getByLabel("position X", { exact: true }).press("Tab");
  await expect(page.getByLabel("position X", { exact: true })).toHaveValue("5");
  await page.getByRole("button", { name: "Dissocier", exact: true }).click();
  await expect(page.locator(".tree-name")).toHaveCount(2);
  await page.locator(".tree-name").first().click();
  await expect(page.getByLabel("position X", { exact: true })).toHaveValue(
    "5.5",
  );
});

test("WebGL indisponible : message explicite", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (type.startsWith("webgl") || type === "experimental-webgl")
        return null;
      return (original as any).call(this, type, ...args);
    } as typeof original;
  });
  await page.goto("/editor");
  await expect(
    page.getByRole("heading", { name: "La 3D n’est pas disponible" }),
  ).toBeVisible();
});
test("accueil Clik et construction du robot au clavier", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Un petit clik. Une grande idée." }),
  ).toBeVisible();
  const robot = page.getByRole("img", { name: /robot en briques/ });
  const logo = robot.locator(".robot-wordmark");
  const replay = page.getByRole("button", {
    name: "Rejouer la construction du robot",
  });
  await expect(replay).toBeVisible();
  await expect(logo).toHaveCSS("opacity", "1");
  await replay.press("Enter");
  await expect(logo).toHaveCSS("opacity", "0");
  await expect(
    page.getByRole("button", { name: "Créer une construction" }),
  ).toBeEnabled();
  await expect(robot.locator('[data-part="leftSole"]')).toHaveCSS(
    "transform",
    "none",
  );
  await expect(robot.locator('[data-part="light"]')).toHaveCSS("opacity", "0");
  await expect(logo).toHaveCSS("opacity", "1");
  await expect(replay).toBeFocused();
  await page.screenshot({ path: `/tmp/clik-home-${info.project.name}.png` });
});

test("duplication d’un groupe à côté de l’original, annuler et rétablir", async ({
  page,
}) => {
  await page.goto("/editor");
  await page.getByRole("button", { name: "Brique 1 × 1", exact: true }).click();
  await page.getByRole("button", { name: "Brique 2 × 2", exact: true }).click();
  await page.getByLabel("position X", { exact: true }).fill("3");
  await page.getByLabel("position X", { exact: true }).press("Tab");
  await page
    .locator(".tree-name")
    .first()
    .click({ modifiers: ["Shift"] });
  await page.getByRole("button", { name: "Grouper", exact: true }).click();
  await page.getByRole("button", { name: "Dupliquer", exact: true }).click();
  await expect(page.locator(".viewport-bottom")).toContainText("4 / 1 000");
  await expect(page.getByLabel("position Z", { exact: true })).toHaveValue("3");
  await expect(page.locator(".overlap")).toHaveCount(0);
  await expect(page.locator(".tree-name")).toHaveCount(6);
  await page
    .getByRole("button", { name: "Annuler (⌘/Ctrl Z)", exact: true })
    .click();
  await expect(page.locator(".viewport-bottom")).toContainText("2 / 1 000");
  await page.getByRole("button", { name: "Rétablir", exact: true }).click();
  await expect(page.locator(".viewport-bottom")).toContainText("4 / 1 000");
  await expect(page.locator(".overlap")).toHaveCount(0);
});

test("ajouts par clic dans un espace libre, avec et sans aimantation", async ({
  page,
}) => {
  await page.goto("/editor");
  for (const [i, name] of [
    "Brique 2 × 4",
    "Brique 2 × 4",
    "Plaque 2 × 2",
    "Pente 2 × 2",
  ].entries()) {
    if (i === 2)
      await page
        .getByRole("button", { name: "Aimantation", exact: true })
        .click();
    await page.locator(`.piece-card[aria-label="${name}"]`).click();
    await expect(page.locator(".viewport-bottom")).toContainText(
      `${i + 1} / 1 000`,
    );
    await expect(page.locator(".overlap")).toHaveCount(0);
    await expect(page.locator(".tree-row.selected .tree-name")).toHaveText(
      name,
    );
    await expect(page.getByLabel("position Y", { exact: true })).toHaveValue(
      "0",
    );
  }
  const position = async () =>
    Promise.all(
      ["X", "Y", "Z"].map((axis) =>
        page.getByLabel(`position ${axis}`, { exact: true }).inputValue(),
      ),
    );
  const addedPosition = await position();
  expect(addedPosition).not.toEqual(["0", "0", "0"]);
  await page
    .getByRole("button", { name: "Annuler (⌘/Ctrl Z)", exact: true })
    .click();
  await expect(page.locator(".viewport-bottom")).toContainText("3 / 1 000");
  await page.getByRole("button", { name: "Rétablir", exact: true }).click();
  await expect(page.locator(".viewport-bottom")).toContainText("4 / 1 000");
  await page.locator(".tree-name").last().click();
  expect(await position()).toEqual(addedPosition);
  await expect(page.getByRole("status")).toContainText("Enregistré");
  await page.reload();
  await expect(page.locator(".viewport-bottom")).toContainText("4 / 1 000");
  await expect(page.locator(".overlap")).toHaveCount(0);
  await page.locator(".tree-name").last().click();
  expect(await position()).toEqual(addedPosition);
});
