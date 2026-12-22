import { test, expect } from "@playwright/test";

// Kritische User-Flows. Verifiziert die in Stufe 1+2 gebauten Modi end-to-end.

test("Startseite zeigt Fortschritt und vier Aktionen", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Lernfortschritt" })).toBeVisible();
  await expect(page.getByText(/\/223 Fragen bearbeitet/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Schnell lernen/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Prüfung simulieren/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Niedersachsen-Recht/ })).toBeVisible();
});

test("Lernen: Antwort zeigt Feedback, richtige Antwort und Quelle", async ({ page }) => {
  await page.goto("/#/lernen");
  await expect(page.getByText(/^Frage 1\//)).toBeVisible();
  await page.getByRole("listitem").getByRole("button").first().click();
  // nach dem Beantworten: Quelle sichtbar + Weiter aktiv + Optionen gesperrt
  await expect(page.getByText(/Quelle:/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Weiter →" })).toBeEnabled();
  await expect(page.getByRole("listitem").getByRole("button").first()).toBeDisabled();
});

test("Prüfung: 35 Fragen, Timer, Auswertung je Themengebiet", async ({ page }) => {
  await page.goto("/#/pruefung");
  await expect(page.getByText("Frage 1/35")).toBeVisible();
  await expect(page.getByText(/⏱/)).toBeVisible();
  await expect(page.getByText("0/35 beantwortet")).toBeVisible();
  await page.getByRole("button", { name: "Abgeben" }).click();
  await expect(page.getByText("Nicht bestanden ✗")).toBeVisible();
  await expect(page.getByText("0/35 richtig (0%)")).toBeVisible();
  // 5 Themengebiete, jeweils 0/7 -> bestätigt 7 Fragen je Gebiet
  await expect(page.getByRole("row").filter({ hasText: "0/7" })).toHaveCount(5);
});

test("Niedersachsen-Recht Fokusmodus lädt NDS-Fragen", async ({ page }) => {
  await page.goto("/#/nds");
  await expect(page.getByRole("heading", { name: "Niedersachsen-Recht" })).toBeVisible();
  await expect(page.getByText(/^Frage 1\//)).toBeVisible();
});

test("Übungsmodus zeigt generierte Zusatzfragen mit Kennzeichnung", async ({ page }) => {
  await page.goto("/#/uebung");
  await expect(page.getByRole("heading", { name: "Generierte Übungsfragen" })).toBeVisible();
  await expect(page.getByText(/Kein offizielles Prüfungsmaterial/)).toBeVisible();
  await expect(page.getByText(/^Frage 1\//)).toBeVisible();
  // Mindestens eine Frage trägt das "Generiert"-Badge.
  await expect(page.getByText("Generiert", { exact: true }).first()).toBeVisible();
});

test("Statistik-Seite zeigt Auswertungen", async ({ page }) => {
  await page.goto("/#/statistik");
  await expect(page.getByRole("heading", { name: "Statistik" })).toBeVisible();
  await expect(page.getByText("Trefferquote je Themengebiet")).toBeVisible();
  await expect(page.getByText(/Niedersachsen-Rechtsfragen-Score/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Lernstand exportieren" })).toBeVisible();
});
