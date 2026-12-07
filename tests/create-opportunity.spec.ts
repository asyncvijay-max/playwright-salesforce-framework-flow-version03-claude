import { test } from "@playwright/test";
import { OpportunityPage } from "../src/pages/OpportunityPage";
import { createAccountWithCli } from "../src/data/sfData";
import { uniqueId } from "../src/data/testData";
import { daysFromNow } from "../src/data/dates";

// ⚠ This test SAVES a real Account and Opportunity in your org.
test("create an opportunity linked to a new account", { tag: "@smoke" }, async ({
  page,
}) => {
  test.setTimeout(120_000); // allows for the CLI, and for the lookup to find the new account

  const opportunities = new OpportunityPage(page);

  const id = uniqueId();
  const account = { name: `PW Account ${id}` };
  const opportunity = {
    name: `PW Opportunity ${id}`,
    closeDate: daysFromNow(30),
    stage: "Prospecting",
    accountName: account.name,
    amount: "25000",
  };

  // Create this test's own account with the Salesforce CLI, so it shares no data with other tests
  await createAccountWithCli(account.name);

  // Create the opportunity
  await opportunities.create(opportunity);

  // Check the saved details
  await opportunities.openDetailsTab();
  await opportunities.expectDetail("Opportunity Name", opportunity.name);
  await opportunities.expectDetailDate("Close Date", opportunity.closeDate);
  await opportunities.expectDetail("Stage", opportunity.stage);
  await opportunities.expectDetail("Account Name", opportunity.accountName);
  await opportunities.expectDetail("Amount", "25,000");
});
