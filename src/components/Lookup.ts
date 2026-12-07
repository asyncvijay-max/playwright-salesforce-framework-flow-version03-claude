import { Locator, expect } from "@playwright/test";

/**
 * A Salesforce lookup: Account Name, Contact Name, Owner...
 * You type a record's name, then pick it from the search results.
 * Found by its label, always inside a scope (usually the popup).
 */
export class Lookup {
  readonly field: Locator;

  constructor(
    private readonly scope: Locator,
    readonly label: string,
  ) {
    this.field = scope.getByRole("combobox", { name: label, exact: true });
  }

  option(recordName: string): Locator {
    return this.scope
      .getByRole("option")
      .filter({ hasText: recordName })
      .filter({ hasNotText: "Show more results" });
  }

  async select(recordName: string) {
    // A record made outside the browser (CLI or API) can take a while to appear in search,
    // so clear the field and search again until it does.
    await expect(async () => {
      await this.field.fill("");
      await this.field.click();
      // Salesforce only searches on real key presses: fill() pastes the text and no results appear.
      await this.field.pressSequentially(recordName, { delay: 20 });
      await expect(this.option(recordName)).toBeVisible({ timeout: 5_000 });
    }).toPass({ timeout: 45_000, intervals: [1_000, 2_000, 5_000] });

    await this.option(recordName).click();
    await this.expectValue(recordName);
  }

  async expectValue(recordName: string) {
    await expect(this.field).toHaveValue(recordName);
  }
}
