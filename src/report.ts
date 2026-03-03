import { stringify } from "csv-stringify/sync";
import * as fs from "node:fs";
import { ExtractedPageData } from "./crawl";
import * as path from "node:path";

export function writeCSVReport(
  pageData: Record<string, ExtractedPageData>,
  filename = "report.csv"
): void {
  const columns = [
    "page_url",
    "heading",
    "first_paragraph",
    "outgoing_link_urls",
    "image_urls",
  ];

  const data = Object.values(pageData).map((page) => ({
    page_url: page.url,
    heading: page.heading,
    first_paragraph: page.firstParagraph,
    outgoing_link_urls: page.outgoingUrls.join(" | "),
    image_urls: page.imageUrls.join(" | "),
  }));
  const output = stringify(data, { header: true, columns, delimiter: ";" });
  fs.writeFileSync(filename, output);
}

export function writeJSONReport(
  pageData: Record<string, ExtractedPageData>,
  filename = "report.json"
): void {
  // sort pages by URL for consistent output
  const sortedPageData = Object.fromEntries(
    Object.entries(pageData).sort(([urlA], [urlB]) => urlA.localeCompare(urlB))
  );
  const resolvedPath = path.resolve(process.cwd(), filename)
  console.log({ message: "Writing JSON report", filename: resolvedPath });
  fs.writeFileSync(resolvedPath, JSON.stringify(sortedPageData, null, 2));
} 