import { test } from "@playwright/test";
import { LeadPage } from "../src/pages/LeadPage";
import { buildLead } from "../src/data/factories";

// ⚠ This test SAVES a real Lead in your org.
test("create a new lead", async ({ page }) => {
  const leads = new LeadPage(page);

  const lead = { ...buildLead(), salutation: "Ms." };

  // Create the lead (Lead Status is left at its default)
  await leads.create(lead);

  // Check the saved details
  await leads.openDetailsTab();
  await leads.expectDetail("Name", `${lead.firstName} ${lead.lastName}`);
  await leads.expectDetail("Company", lead.company);
  await leads.expectDetail("Title", lead.title);
  await leads.expectDetail("Email", lead.email);
  await leads.expectDetail("Lead Source", lead.leadSource);
  await leads.expectDetail("Lead Status", "Open - Not Contacted"); // the default value
});
