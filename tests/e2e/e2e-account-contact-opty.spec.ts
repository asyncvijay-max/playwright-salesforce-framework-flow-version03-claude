import { test } from "@playwright/test";
import { AccountPage } from "../../src/pages/AccountPage";
import { ContactPage } from "../../src/pages/ContactPage";
import { OpportunityPage } from "../../src/pages/OpportunityPage";
import { buildAccount, buildContact, buildOpportunity } from "../../src/data/factories";

// ⚠ This test SAVES a real Account, Contact and Opportunity in your org.
test("create an account, then a contact and an opportunity linked to it", { tag: "@e2e" }, async ({
  page,
}) => {
  test.setTimeout(180_000); // three records in one test needs more than the default 60s

  const accounts = new AccountPage(page);
  const contacts = new ContactPage(page);
  const opportunities = new OpportunityPage(page);

  const account = buildAccount();
  const contact = buildContact(account.name);
  const opportunity = buildOpportunity(account.name);

  await test.step("Create the account", async () => {
    await accounts.create(account);
    await accounts.openDetailsTab();
    await accounts.expectDetail("Account Name", account.name);
    await accounts.expectDetail("Phone", account.phone);
    await accounts.expectDetail("Type", account.type);
    await accounts.expectDetail("Industry", account.industry);
  });

  await test.step("Create a contact linked to the account", async () => {
    await contacts.create(contact);
    await contacts.openDetailsTab();
    await contacts.expectDetail("Name", ContactPage.fullName(contact));
    await contacts.expectDetail("Email", contact.email);
    await contacts.expectDetail("Phone", contact.phone);
    await contacts.expectDetail("Account Name", account.name);
  });

  await test.step("Create an opportunity linked to the account", async () => {
    await opportunities.create(opportunity);
    await opportunities.openDetailsTab();
    await opportunities.expectDetail("Opportunity Name", opportunity.name);
    await opportunities.expectDetailDate("Close Date", opportunity.closeDate);
    await opportunities.expectDetail("Stage", opportunity.stage);
    await opportunities.expectDetail("Amount", "25,000");
    await opportunities.expectDetail("Account Name", account.name);
  });

  await test.step("The account lists both the contact and the opportunity", async () => {
    await opportunities.openAccount(account.name);
    await accounts.expectRelatedRecord("Contacts", contact.lastName);
    await accounts.expectRelatedRecord("Opportunities", opportunity.name);
  });
});
