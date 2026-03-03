import { test } from "vitest";
import { ExtractedPageData } from "./crawl";
import { writeCSVReport } from "./report";

export const pageData: Record<string, ExtractedPageData> = {
  "blog.boot.dev": {
    url: "https://blog.boot.dev",
    heading: "Learn Backend Development",
    firstParagraph: "Boot.dev teaches backend development...",
    outgoingUrls: ["https://boot.dev/courses", "https://boot.dev/about"],
    imageUrls: ["https://blog.boot.dev/logo.png"],
  },
};

test("writeCSVReport writes a CSV file", () => {
    writeCSVReport(pageData, "test_report.csv");
});