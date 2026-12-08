import { test } from "@playwright/test";
import { OpportunityPage } from "../src/pages/OpportunityPage";
import { createAccountWithCli } from "../src/data/sfData";
import { buildAccount, buildOpportunity } from "../src/data/factories";

// ⚠ This test SAVES a real Account and Opportunity in your org.
test("create an opportunity linked to a new account", { tag: "@smoke" }, async ({
  page,
}) => {
  test.setTimeout(120_000); // allows for the CLI, and for the lookup to find the new account

  const opportunities = new OpportunityPage(page);

  const account = buildAccount();
  const opportunity = buildOpportunity(account.name);

  // Create this test's own account with the Salesforce CLI, so it shares no data with other tests
  await createAccountWithCli(account.name);

  // Create the opportunity
  await opportunities.create(opportunity);

  // Check the saved details
  await opportunities.openDetailsTab();
  await opportunities.expectDetail("Opportunity Name", opportunity.name);
  await opportunities.expectDetailDate("Close Date", opportunity.closeDate);
  await opportunities.expectDetail("Stage", opportunity.stage);
  await opportunities.expectDetail("Account Name", account.name);
  await opportunities.expectDetail("Amount", "25,000");
});
