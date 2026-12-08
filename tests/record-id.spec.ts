import { test, expect } from "@playwright/test";
import { AccountPage } from "../src/pages/AccountPage";
import { buildAccount } from "../src/data/factories";

// ⚠ This test SAVES a real Account in your org.
test("recordId gives the Id of the saved account", async ({ page }) => {
  const accounts = new AccountPage(page);
  const account = buildAccount();

  // 1. Create the account, then read its Id from the page address
  await accounts.create(account);
  const accountId = await accounts.recordId();

  // 2. Check the Id: 15 or 18 characters, starting with 001 (Account)
  expect(accountId).toMatch(/^[a-zA-Z0-9]{15}([a-zA-Z0-9]{3})?$/);
  expect(accountId.startsWith("001")).toBe(true);

  // 3. Leave the record, then open it again directly by its Id
  await page.goto("/lightning/page/home");
  await page.goto(`/lightning/r/Account/${accountId}/view`);

  // 4. Same record: the Id matches and the saved details are shown
  expect(await accounts.recordId()).toBe(accountId);
  await accounts.openDetailsTab();
  await accounts.expectDetail("Account Name", account.name);
  await accounts.expectDetail("Industry", account.industry);
});
