import { describe, expect, it } from "vitest";
import { initialRecords, recordSearchText } from "@/data/mock-data";
import leads from "@/data/showcase-leads.json";

describe("Synthetic lead showcase", () => {
  it("keeps all 150 companies as prospects and their contacts as linked showcase records", () => {
    const prospects = initialRecords.filter((record) => record.kind === "prospect");
    const contacts = initialRecords.filter((record) => record.kind === "contact");
    expect(prospects).toHaveLength(150);
    expect(contacts).toHaveLength(150);
    expect(new Set(initialRecords.map((record) => record.id)).size).toBe(initialRecords.length);
    leads.forEach((lead, index) => {
      expect(prospects[index]).toMatchObject({ organization: lead["Business Name"], contact: lead["Contact Person Name"], owner: lead["Assign To"], status: lead["Status"], amount: 0, due: "Not specified", lead });
      expect(contacts[index]).toMatchObject({ organization: lead["Business Name"], title: lead["Contact Person Name"], lead });
    });
    expect(prospects.filter((record) => record.lead?.["Country"] === "USA")).toHaveLength(75);
    expect(prospects.filter((record) => record.lead?.["Country"] === "Mexico")).toHaveLength(75);
  });

  it("includes uploaded location and contact details in search", () => {
    const record = initialRecords.find((item) => item.organization === "D.R. Horton" && item.kind === "prospect");
    expect(record).toBeDefined();
    if (!record) throw new Error("Showcase prospect missing");
    expect(recordSearchText(record)).toContain("arlington");
    expect(recordSearchText(record)).toContain("info@drhorton.com");
    expect(recordSearchText(record)).toContain("residential development");
  });
});