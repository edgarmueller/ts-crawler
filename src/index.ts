import { crawlSiteAsync } from "./crawl";
import { writeJSONReport } from "./report";

function parseArgs() {
  const args = process.argv.slice(2);
  const url = args[0];
  const maxConcurrency = args[1] ? parseInt(args[1], 10) : 5;
  const maxPages = args[2] ? parseInt(args[2], 10) : 100;

  return { url, maxConcurrency, maxPages };
}

async function main() {
  const { url, maxConcurrency, maxPages } = parseArgs();

  if (!url) {
    console.log("Usage: tsx src/index.ts <url> [concurrency] [maxPages]");
    process.exit(1);
  }

  console.log(
    `Crawling URL: ${url} (concurrency: ${maxConcurrency}, max pages: ${maxPages})`,
  );
  const pages = await crawlSiteAsync(url, maxConcurrency, maxPages);
  console.log("Finished crawling.");
  writeJSONReport(pages);
  const firstPage = Object.values(pages)[0];
  if (firstPage) {
    console.log(
      `First page record: ${firstPage["url"]} - ${firstPage["heading"]}`,
    );
  }
}

main().catch((err) => {
  console.error("Error in main:", err);
  process.exit(1);
});
