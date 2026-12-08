import { faker } from "@faker-js/faker";
import { uniqueId } from "./testData";
import { daysFromNow } from "./dates";

/**
 * Test data factories: each call returns a new, valid record.
 * - Names that must be unique use uniqueId().
 * - Picklist values are fixed (⚠ check they exist in your org).
 * - faker fills fields where any value works (first name, job title).
 */

export function buildAccount() {
  return {
    name: `PW Account ${uniqueId()}`,
    phone: "020 7946 0000",
    website: "www.acme.example",
    type: "Prospect",
    industry: "Technology",
  };
}

export function buildContact(accountName?: string) {
  const id = uniqueId();
  return {
    firstName: faker.person.firstName(),
    lastName: `Contact ${id}`,
    email: `pw.contact.${id}@example.com`,
    phone: "020 7946 0001",
    accountName,
  };
}

export function buildLead() {
  const id = uniqueId();
  return {
    firstName: faker.person.firstName(),
    lastName: `PW Lead ${id}`,
    company: `PW Company ${id}`,
    title: faker.person.jobTitle(),
    email: `pw.${id}@example.com`,
    leadSource: "Web",
  };
}

export function buildOpportunity(accountName?: string) {
  return {
    name: `PW Opportunity ${uniqueId()}`,
    closeDate: daysFromNow(30),
    stage: "Prospecting",
    amount: "25000",
    accountName,
  };
}
