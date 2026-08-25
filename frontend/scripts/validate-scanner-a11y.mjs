import AxeBuilder from "@axe-core/playwright";
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const baseURL = process.env.AUTH_FLOW_BASE_URL || "http://127.0.0.1:3001";
const adminEmail = process.env.QA_ADMIN_EMAIL;
const password = process.env.QA_PASSWORD;
if (!adminEmail || !password) throw new Error("QA admin credentials are required");

const output = path.resolve("..", ".development-loop", "evidence", "scanner-a11y");
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
});

async function login(page) {
  await page.goto(`${baseURL}/admin/login`, { waitUntil: "domcontentloaded" });
  await page.locator('input[type="email"]').fill(adminEmail);
  await page.locator('input[type="password"]').fill(password);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL((url) => !url.pathname.endsWith("/login"));
}

const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
const page = await context.newPage();
await login(page);
await page.goto(`${baseURL}/admin/tickets/scan`, { waitUntil: "networkidle" });

const result = {};
await page.keyboard.press("F3");
result.f3FocusesManualInput = await page.locator('input[type="text"]').evaluate((el) => el === document.activeElement);
await page.locator('input[type="text"]').fill("CATRACA-TK-UNKNOWN");
await page.route("**/api/admin/tickets/scan", async (route) => route.fulfill({ status: 404, contentType: "application/json", body: '{"error":"not found"}' }));
await page.keyboard.press("Enter");
await page.getByText("Ingresso não encontrado", { exact: true }).waitFor();
result.unknownState = true;
result.unknownStateIsAnnounced = (await page.locator('[role="alert"]').filter({ hasText: "Ingresso não encontrado" }).count()) === 1;
await page.keyboard.press("F4");
result.f4ClearsFeedback = (await page.getByText("Ingresso não encontrado", { exact: true }).count()) === 0;

await page.unroute("**/api/admin/tickets/scan");
await page.route("**/api/admin/tickets/scan", async (route) => route.fulfill({
  status: 409,
  contentType: "application/json",
  body: JSON.stringify({ error: "already used", ticket: { qrCode: "CATRACA-TK-USED", status: "USED", usedAt: "2026-08-25T12:00:00Z" } }),
}));
await page.locator('input[type="text"]').fill("CATRACA-TK-USED");
await page.keyboard.press("Enter");
await page.getByText("Já utilizado", { exact: true }).first().waitFor();
result.usedState = true;
result.usedStateIsAnnounced = (await page.locator('[role="alert"]').filter({ hasText: "Já utilizado" }).count()) === 1;
await page.keyboard.press("F4");

await page.unroute("**/api/admin/tickets/scan");
await page.route("**/api/admin/tickets/scan", async (route) => route.fulfill({ status: 409, contentType: "application/json", body: '{"error":"cancelled"}' }));
await page.locator('input[type="text"]').fill("CATRACA-TK-CANCELLED");
await page.keyboard.press("Enter");
await page.getByText("Ingresso cancelado", { exact: true }).first().waitFor();
result.cancelledState = true;
result.cancelledStateIsAnnounced = (await page.locator('[role="alert"]').filter({ hasText: "Ingresso cancelado" }).count()) === 1;
await page.keyboard.press("F4");

await page.keyboard.press("F2");
await page.getByRole("dialog", { name: "Escanear QR do ingresso" }).waitFor();
result.f2OpensCamera = true;
await page.getByText(/Digite o código manualmente/).waitFor({ timeout: 15_000 });
result.cameraFailureHasManualFallback = true;
await page.getByRole("button", { name: "Fechar scanner" }).click();
await page.goto(`${baseURL}/admin/tickets/scan`, { waitUntil: "networkidle" });

await page.unroute("**/api/admin/tickets/scan");
let attempts = 0;
await page.route("**/api/admin/tickets/scan", async (route) => {
  attempts += 1;
  if (attempts === 1) return route.abort("connectionfailed");
  return route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ qrCode: "CATRACA-TK-RETRY", status: "VALID" }),
  });
});
await page.locator('input[type="text"]').fill("CATRACA-TK-RETRY");
await page.keyboard.press("Enter");
await page.getByRole("button", { name: "Tentar novamente" }).waitFor();
await page.getByRole("button", { name: "Tentar novamente" }).click();
await page.getByText("Ingresso válido", { exact: true }).waitFor();
result.networkRetryRecovers = attempts === 2;
result.validStateIsAnnounced = (await page.locator('[role="status"]').filter({ hasText: "Ingresso válido" }).count()) === 1;

const axe = await new AxeBuilder({ page }).analyze();
result.axeSeriousOrCritical = axe.violations
  .filter((item) => ["serious", "critical"].includes(item.impact))
  .map((item) => ({ id: item.id, nodes: item.nodes.map((node) => ({ target: node.target, summary: node.failureSummary })) }));
await page.keyboard.press("Tab");
result.keyboardFocusVisible = await page.evaluate(() => {
  const el = document.activeElement;
  return el instanceof HTMLElement && el.matches(":focus-visible");
});
result.reducedMotionHonored = await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
await page.evaluate(() => { document.documentElement.style.zoom = "2"; });
result.zoom200HasHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
await page.screenshot({ path: path.join(output, "scanner-desktop.png"), fullPage: false });

const publicPage = await context.newPage();
await publicPage.goto(`${baseURL}/para-organizadores`, { waitUntil: "networkidle" });
const leadValues = {
  name: "Organizadora QA",
  email: "qa-lead@example.test",
  company: "Clube QA",
  phone: "11999999999",
  notes: "Evento de teste em São Paulo",
};
await publicPage.locator("#org-name").fill(leadValues.name);
await publicPage.locator("#org-email").fill(leadValues.email);
await publicPage.locator("#org-company").fill(leadValues.company);
await publicPage.locator("#org-phone").fill(leadValues.phone);
await publicPage.locator("#org-notes").fill(leadValues.notes);

async function assertLeadValuesPreserved() {
  return (
    (await publicPage.locator("#org-name").inputValue()) === leadValues.name &&
    (await publicPage.locator("#org-email").inputValue()) === leadValues.email &&
    (await publicPage.locator("#org-company").inputValue()) === leadValues.company &&
    (await publicPage.locator("#org-phone").inputValue()) === leadValues.phone &&
    (await publicPage.locator("#org-notes").inputValue()) === leadValues.notes
  );
}

await publicPage.route("**/api/leads/organizer", async (route) => route.fulfill({ status: 500, contentType: "application/json", body: '{"error":"temporary failure"}' }));
await publicPage.getByRole("button", { name: /Quero falar com a Catraca/ }).click();
await publicPage.locator("form [role='alert']").waitFor();
result.leadPreservedAfter500 = await assertLeadValuesPreserved();
await publicPage.unroute("**/api/leads/organizer");
await publicPage.route("**/api/leads/organizer", async (route) => route.fulfill({ status: 429, contentType: "application/json", body: '{"error":"too many requests"}' }));
await publicPage.getByRole("button", { name: /Quero falar com a Catraca/ }).click();
await publicPage.locator("form [role='alert']").waitFor();
result.leadPreservedAfter429 = await assertLeadValuesPreserved();
const publicAxe = await new AxeBuilder({ page: publicPage }).analyze();
result.organizerAxeSeriousOrCritical = publicAxe.violations
  .filter((item) => ["serious", "critical"].includes(item.impact))
  .map((item) => ({ id: item.id, nodes: item.nodes.map((node) => ({ target: node.target, summary: node.failureSummary })) }));

await writeFile(path.join(output, "results.json"), JSON.stringify(result, null, 2));
await browser.close();
process.stdout.write(JSON.stringify(result, null, 2) + "\n");
