import { Locator, Page, expect } from "@playwright/test";

/**
 * A read-only field on a record's Details tab: Name, Account Name, Email...
 * Found by its label. Only the Details layout is searched (not the highlights panel).
 */
export class DetailField {
  readonly root: Locator;

  constructor(
    page: Page,
    readonly label: string,
  ) {
    this.root = page
      .locator(`records-record-layout-item[field-label="${label}"]`) // ⚠ check this tag + attribute in your org
      .filter({ visible: true });
  }

  async expectValue(value: string) {
    await expect(this.root).toContainText(value);
  }
}

/**
 * DetailField is a small component for one job: 
 * finding a read-only field on a record's Details tab by its label. 
 * Tests use it after saving a record, to check that the value was stored correctly.

// src/components/DetailField.ts
this.root = page
  .locator(`records-record-layout-item[field-label="${label}"]`)
  .filter({ visible: true });

Why it exists as its own class

1. The tricky locator lives in one place. On the Details tab, 
Salesforce Lightning doesn't show values in normal <label> and <input> pairs, 
so getByLabel("Phone") won't find them. 
Each field is a records-record-layout-item element with a field-label attribute. 
That selector depends on Salesforce's internal markup (hence the ⚠ comment). If Salesforce changes it, you fix one line instead of every test.

2. It skips hidden copies of the page. 
Lightning keeps earlier record pages loaded but hidden in the background. .filter({ visible: true }) makes sure the check reads the record you're looking at, not an old hidden one.
3. It's reused in three places:
   - BasePage.expectDetail(label, value) (src/pages/BasePage.ts:41) is behind every expectDetail("Phone", …) call in the tests.
   - ContactPage.openAccount() (src/pages/ContactPage.ts:49) clicks the account link inside the "Account Name" field.
   - OpportunityPage.openAccount() (src/pages/OpportunityPage.ts:36) does the same for opportunities.

   It exposes .root, so a page can either check the text (expectValue) or look inside the field, for example for a link.
4. It matches the other components. 
TextField, Picklist, DateField and Lookup handle editable fields in forms. 
DetailField is the read-only counterpart for viewing a saved record. 
Each kind of Salesforce field gets one class that knows how to find and use it, 
so page objects stay short and tests never touch selectors.

How it flows in a test:

test:       await accounts.expectDetail("Industry", account.industry);
BasePage:   new DetailField(page, "Industry").expectValue("Technology")
DetailField: records-record-layout-item[field-label="Industry"] (visible) → toContainText("Technology")

Without it, every page object would repeat that selector and the visible filter, and a single Salesforce markup change would break tests in many places.

Sautéed for 15s · done 10:39 AM

recap: We added faker test data factories and a cleanup run, and pushed them to main; just now I explained why DetailField exists. Nothing is waiting on me, so next is your call, such as renaming the builders when you're ready. (turn off recaps in /config)

 */
