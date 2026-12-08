import { test } from "@playwright/test";
import { ContactPage } from "../src/pages/ContactPage";
import { createAccountWithCli } from "../src/data/sfData";
import { buildAccount, buildContact } from "../src/data/factories";

// ⚠ This test SAVES a real Account and Contact in your org.
test("create a new contact", { tag: "@smoke" }, async ({ page }) => {
  test.setTimeout(120_000); // allows for the CLI, and for the lookup to find the new account

  const contacts = new ContactPage(page);

  const account = buildAccount();
  const contact = buildContact(account.name);

  // Create this test's own account with the Salesforce CLI, so it shares no data with other tests
  await createAccountWithCli(account.name);

  // Create the contact
  await contacts.create(contact);

  // Check the saved details (Salesforce shows First + Last as one "Name" field)
  await contacts.openDetailsTab();
  await contacts.expectDetail("Name", ContactPage.fullName(contact));
  await contacts.expectDetail("Email", contact.email);
  await contacts.expectDetail("Phone", contact.phone);
  await contacts.expectDetail("Account Name", account.name);
});
