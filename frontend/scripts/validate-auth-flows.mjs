import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const baseURL = process.env.AUTH_FLOW_BASE_URL || "http://127.0.0.1:3001";
const userEmail = process.env.QA_USER_EMAIL;
const adminEmail = process.env.QA_ADMIN_EMAIL;
const password = process.env.QA_PASSWORD;
if (!userEmail || !adminEmail || !password) throw new Error("QA credentials are required");

const output = path.resolve("..", ".development-loop", "evidence", "auth-flows");
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" });

async function login(page, url, email) {
  const failures = [];
  page.on("requestfailed", (request) => failures.push(`${request.method()} ${request.url()} ${request.failure()?.errorText || ""}`));
  await page.goto(baseURL + url, { waitUntil: "domcontentloaded", timeout: 20_000 });
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.locator('button[type="submit"]').click();
  try {
    await page.waitForURL((current) => !current.pathname.endsWith("/login"), { timeout: 20_000 });
  } catch {
    const visible = (await page.locator("body").innerText()).replaceAll(email, "[email]").slice(0, 1200);
    throw new Error(`login remained at ${page.url()}\n${visible}\nrequest failures: ${failures.join(" | ")}`);
  }
}

const observations = {};
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await login(page, "/login?redirect=/tickets", userEmail);
  await page.goto(baseURL + "/tickets", { waitUntil: "networkidle", timeout: 20_000 });
  const ticket = page.getByText("Catraca QA", { exact: false }).first();
  await ticket.waitFor({ timeout: 20_000 });
  observations.walletHasRealQr = (await page.locator('svg[aria-label*="QR"], canvas[aria-label*="QR"]').count()) > 0;
  observations.walletInstruction = await page.getByText("Abra para acessar o QR", { exact: true }).count();
  await ticket.click();
  await page.getByText("Anunciado", { exact: true }).waitFor({ timeout: 20_000 });
  observations.listedBadge = await page.getByText("Anunciado", { exact: true }).count();
  observations.validBadgeWhileListed = await page
    .locator(".badge")
    .filter({ hasText: /^Válido$/ })
    .count();
  observations.blockedMessage = await page.getByText(/QR e ações de titular ficam bloqueados/).count();
  observations.walletButtons = await page.getByText(/Adicionar ao (Google|Apple) Wallet/).count();
  observations.transferAction = await page.getByRole("button", { name: /Transferir/ }).count();
  await page.screenshot({ path: path.join(output, "listed-ticket-desktop.png"), fullPage: false });
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
  await login(page, "/admin/login", adminEmail);
  await page.goto(baseURL + "/admin/leads", { waitUntil: "networkidle", timeout: 20_000 });
  await page.getByText("Leads de organizadores", { exact: true }).waitFor({ timeout: 20_000 });
  observations.leadsHeading = await page.getByText("Leads de organizadores", { exact: true }).count();
  observations.qualifiedLead = await page.getByText("Qualificado", { exact: true }).count();
  observations.adminHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  await page.screenshot({ path: path.join(output, "leads-admin-mobile.png"), fullPage: false });
  await page.close();
}

await browser.close();
process.stdout.write(JSON.stringify(observations, null, 2) + "\n");
