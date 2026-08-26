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

// Pinned so the "already used at HH:MM" assertion does not depend on the
// machine running the suite.
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "reduce",
  locale: "pt-BR",
  timezoneId: "America/Sao_Paulo",
});
const page = await context.newPage();
await login(page);
await page.goto(`${baseURL}/admin/tickets/scan`, { waitUntil: "networkidle" });

const result = {};
const codeField = page.getByLabel("Código do ingresso");

// The gate collapses eight outcomes into three verdicts, so a headline alone
// cannot prove the operator can tell them apart. Each case asserts the verdict
// (what to do), the detail (what happened) and the recovery (what to do next).
async function scanExpecting(code, { verdict, detail, recovery, role }) {
  await codeField.fill(code);
  await page.keyboard.press("Enter");
  const box = page.locator(`[role="${role}"]`).filter({ hasText: detail });
  await box.waitFor();
  return {
    verdict: (await box.getByRole("heading", { name: verdict, exact: true }).count()) === 1,
    detail: true,
    recovery: (await box.getByText(recovery, { exact: true }).count()) === 1,
    announced: (await box.count()) === 1,
  };
}

await page.keyboard.press("F3");
result.f3FocusesManualInput = await codeField.evaluate((el) => el === document.activeElement);

await page.route("**/api/admin/tickets/scan", async (route) => route.fulfill({ status: 404, contentType: "application/json", body: '{"error":"not found"}' }));
result.unknownState = await scanExpecting("CATRACA-TK-UNKNOWN", {
  verdict: "Tente de novo",
  detail: "Nenhum ingresso com este código.",
  recovery: "Confira o código e leia de novo.",
  role: "alert",
});
await page.keyboard.press("F4");
result.f4ClearsFeedback = (await page.getByText("Nenhum ingresso com este código.", { exact: true }).count()) === 0;

await page.unroute("**/api/admin/tickets/scan");
await page.route("**/api/admin/tickets/scan", async (route) => route.fulfill({
  status: 409,
  contentType: "application/json",
  body: JSON.stringify({ error: "already used", ticket: { qrCode: "CATRACA-TK-USED", status: "USED", usedAt: "2026-08-25T12:00:00Z" } }),
}));
result.usedState = await scanExpecting("CATRACA-TK-USED", {
  verdict: "Não entra",
  detail: "Este ingresso já entrou às 09:00.",
  recovery: "Chame o supervisor com o código CATRACA-TK-USED.",
  role: "alert",
});
await page.keyboard.press("F4");

await page.unroute("**/api/admin/tickets/scan");
await page.route("**/api/admin/tickets/scan", async (route) => route.fulfill({ status: 409, contentType: "application/json", body: '{"error":"cancelled"}' }));
result.cancelledState = await scanExpecting("CATRACA-TK-CANCELLED", {
  verdict: "Não entra",
  detail: "Este ingresso foi cancelado ou reembolsado.",
  recovery: "Encaminhe à bilheteria com o código CATRACA-TK-CANCELLED.",
  role: "alert",
});
await page.keyboard.press("F4");

// A ticket for another fixture must be refused, not admitted. Without the
// event scope this case reads green, which is the whole point of the check.
await page.unroute("**/api/admin/tickets/scan");
await page.route("**/api/admin/tickets/scan", async (route) => route.fulfill({ status: 409, contentType: "application/json", body: '{"code":"TICKET_WRONG_EVENT","error":"wrong event"}' }));
result.wrongEventState = await scanExpecting("CATRACA-TK-OTHEREVENT", {
  verdict: "Não entra",
  detail: "Este ingresso é de outro evento.",
  recovery: "Confira a data no ingresso do torcedor.",
  role: "alert",
});
await page.keyboard.press("F4");

// A QR that is not ours used to be discarded in silence, which is
// indistinguishable from a broken camera.
result.foreignQrState = await scanExpecting("https://example.test/not-a-ticket", {
  verdict: "Tente de novo",
  detail: "Este QR não é um ingresso Catraca.",
  recovery: "Peça o ingresso no app da Catraca.",
  role: "alert",
});
await page.keyboard.press("F4");

await page.keyboard.press("F2");
await page.getByRole("dialog", { name: "Escanear QR do ingresso" }).waitFor();
result.f2OpensCamera = true;
// F4 behind an open overlay used to reset the verdict the operator cannot see.
await page.keyboard.press("F4");
result.f4GuardedWhileScannerOpen = await page.getByRole("dialog", { name: "Escanear QR do ingresso" }).isVisible();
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
await codeField.fill("CATRACA-TK-RETRY");
await page.keyboard.press("Enter");
await page.getByText("Sem conexão com o servidor.", { exact: true }).waitFor();
// Offline is the one state that must offer letting the fan through anyway.
result.offlineOffersAdmitAndFlag = (await page.getByRole("button", { name: "Liberar e registrar" }).count()) === 1;
await page.getByRole("button", { name: "Tentar novamente" }).click();
await page.getByText("Ingresso válido.", { exact: true }).waitFor();
result.networkRetryRecovers = attempts === 2;
result.validStateIsAnnounced = (await page.locator('[role="status"]').filter({ hasText: "Ingresso válido." }).count()) === 1;

// Re-reading the same ticket within 90s is the operator's own double-tap, not
// a fraud attempt, and must not be dressed as a refusal.
await codeField.fill("CATRACA-TK-RETRY");
await page.keyboard.press("Enter");
const doubleTap = page.locator('[role="status"]').filter({ hasText: "Você já validou este ingresso agora há pouco." });
await doubleTap.waitFor();
result.ownDoubleScanIsNotAnAccusation =
  (await doubleTap.getByRole("heading", { name: "Pode entrar", exact: true }).count()) === 1;

// The verdict has to be the first and largest thing on the screen.
result.verdictHierarchy = await page.evaluate(() => {
  const verdict = document.querySelector(".gate-verdict");
  const headline = document.querySelector(".gate-verdict__headline");
  const field = document.querySelector(".gate-field");
  if (!verdict || !headline || !field) return null;
  return {
    verdictAboveField: verdict.getBoundingClientRect().top < field.getBoundingClientRect().top,
    verdictTop: Math.round(verdict.getBoundingClientRect().top),
    headlinePx: Math.round(parseFloat(getComputedStyle(headline).fontSize)),
  };
});

// Every control an operator hits mid-shift, standing up, has to clear 44px.
result.touchTargetsUnder44 = await page.evaluate(() =>
  [...document.querySelectorAll(".gate button, .gate a.btn, .gate input, .gate select")]
    .map((el) => ({ label: el.textContent?.trim().slice(0, 24) || el.tagName, h: Math.round(el.getBoundingClientRect().height) }))
    .filter((item) => item.h > 0 && item.h < 44));

// The shift log is the operator's only account of who they let through.
await page.reload({ waitUntil: "networkidle" });
result.shiftSurvivesReload = (await page.locator(".gate-recent").count()) > 0;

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
