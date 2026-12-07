import { exec } from "child_process";
import { promisify } from "util";
import { SF_ORG_ALIAS } from "../config/org";

const execAsync = promisify(exec);

/** The parts of the sf CLI's JSON output that we use. */
type SfResult = { result?: { id?: string }; message?: string };

/** Reads the CLI's JSON, even if it printed extra text first. */
function parseJson(output: string): SfResult | undefined {
  try {
    return JSON.parse(output.slice(output.indexOf("{"))) as SfResult;
  } catch {
    return undefined;
  }
}

/**
 * Creates an Account with the Salesforce CLI (no browser) and returns its id.
 * Use it for data a test NEEDS, not for the record the test is checking.
 * ⚠ The Account is real and is not deleted afterwards.
 */
export async function createAccountWithCli(name: string): Promise<string> {
  // The name goes into a terminal command, so only allow safe characters
  if (!/^[A-Za-z0-9 -]+$/.test(name)) {
    throw new Error(`Account name "${name}" can only use letters, numbers, spaces and hyphens.`);
  }

  // Always pass the org: the CLI's default org may be a different one
  const command =
    `sf data create record --sobject Account --values "Name='${name}'" ` +
    `--target-org "${SF_ORG_ALIAS}" --json`;

  let output: string;
  try {
    const { stdout } = await execAsync(command, {
      timeout: 45_000,
      env: {
        ...process.env,
        SF_SKIP_NEW_VERSION_CHECK: "true", // hide "update available" warning
        NO_COLOR: "1",
      },
    });
    output = stdout;
  } catch (error) {
    // With --json, the CLI puts the reason for a failure in stdout
    const { stdout = "" } = error as { stdout?: string };
    const reason =
      parseJson(stdout)?.message ??
      `no reason given (it may have timed out). Check that the sf CLI is installed and logged in to "${SF_ORG_ALIAS}".`;
    throw new Error(`Salesforce CLI could not create Account "${name}": ${reason}`);
  }

  const id = parseJson(output)?.result?.id;
  if (!id) {
    throw new Error(`Salesforce CLI did not return an id for Account "${name}".`);
  }
  return id;
}
