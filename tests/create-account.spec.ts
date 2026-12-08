import { test } from "@playwright/test";
import { AccountPage } from "../src/pages/AccountPage";
import { buildAccount } from "../src/data/factories";

// ⚠ This test SAVES a real Account in your org.
test("create a new account", { tag: "@smoke" }, async ({ page }) => {
  const accounts = new AccountPage(page);

  const account = buildAccount();

  // Create the account
  await accounts.create(account);

  // Check the saved details
  await accounts.openDetailsTab();
  await accounts.expectDetail("Account Name", account.name);
  await accounts.expectDetail("Phone", account.phone);
  await accounts.expectDetail("Website", account.website);
  await accounts.expectDetail("Type", account.type);
  await accounts.expectDetail("Industry", account.industry);
});
