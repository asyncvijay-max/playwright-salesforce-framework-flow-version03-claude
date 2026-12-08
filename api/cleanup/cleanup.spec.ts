/**
 * Deletes the test data the UI tests leave behind. Run it on its own:
 *   npm run cleanup
 * Dry run (only lists what would be deleted):
 *   PowerShell: $env:CLEANUP_DRY_RUN=1; npm run cleanup
 *   bash:       CLEANUP_DRY_RUN=1 npm run cleanup
 *
 * Records are found by the names the tests give them (see src/data/factories.ts).
 * ⚠ If you change those names, change the patterns below too.
 * Deleted records go to the Recycle Bin (recoverable for 15 days).
 */
import { test, expect, APIRequestContext } from "@playwright/test";
import { getSfAuth } from "../config/sfAuth";

/** Children first, parents last. */
const TARGETS = [
  { sObject: "Opportunity", where: "Name LIKE 'PW Opportunity %'" },
  { sObject: "Contact", where: "Email LIKE 'pw.%@example.com'" },
  { sObject: "Lead", where: "LastName LIKE 'PW Lead %'" },
  {
    sObject: "Account",
    // "PW Company ..." accounts are made by lead conversion
    where: "Name LIKE 'PW Account %' OR Name LIKE 'PW API Account %' OR Name LIKE 'PW Company %'",
  },
];

const DRY_RUN = !!process.env.CLEANUP_DRY_RUN;

type DeleteResult = { id: string; success: boolean; errors: { message: string }[] };

/** All matching record ids (follows the query's next pages). */
async function findIds(api: APIRequestContext, base: string, soql: string): Promise<string[]> {
  const ids: string[] = [];
  let response = await api.get(`${base}/query`, { params: { q: soql } });
  while (true) {
    expect(response.status(), `Query failed: ${soql}`).toBe(200);
    const body = (await response.json()) as { records: { Id: string }[]; nextRecordsUrl?: string };
    ids.push(...body.records.map((r) => r.Id));
    if (!body.nextRecordsUrl) return ids;
    response = await api.get(body.nextRecordsUrl);
  }
}

test("delete test data left in the org", async ({ playwright }) => {
  const auth = getSfAuth();
  const base = `/services/data/v${auth.apiVersion}`;
  const api = await playwright.request.newContext({
    baseURL: auth.instanceUrl,
    extraHTTPHeaders: { Authorization: `Bearer ${auth.accessToken}`, Accept: "application/json" },
  });

  for (const { sObject, where } of TARGETS) {
    const ids = await findIds(api, base, `SELECT Id FROM ${sObject} WHERE ${where}`);

    if (DRY_RUN || ids.length === 0) {
      console.log(`${sObject}: ${ids.length} found${DRY_RUN ? " (dry run, nothing deleted)" : ""}`);
      continue;
    }

    let deleted = 0;
    const failed: string[] = [];
    // The composite API deletes up to 200 records per call
    for (let i = 0; i < ids.length; i += 200) {
      const batch = ids.slice(i, i + 200);
      const response = await api.delete(`${base}/composite/sobjects`, {
        params: { ids: batch.join(","), allOrNone: "false" },
      });
      expect(response.status(), `Delete call failed for ${sObject}`).toBe(200);
      for (const r of (await response.json()) as DeleteResult[]) {
        if (r.success) deleted++;
        else failed.push(`${r.id}: ${r.errors.map((e) => e.message).join("; ")}`);
      }
    }

    console.log(`${sObject}: ${ids.length} found, ${deleted} deleted, ${failed.length} failed`);
    failed.forEach((f) => console.log(`  ✗ ${f}`));
  }

  await api.dispose();
});
