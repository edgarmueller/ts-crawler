import pLimit, { LimitFunction } from "p-limit";
import { ExtractedPageData, extractPageData, getHTML, isSameOrigin, normalizeURL } from "./crawl";

export class ConcurrentCrawler {
  private _pages: Record<string, ExtractedPageData> = {};
  private seen: Set<string> = new Set();
  private fetchLimit: LimitFunction;
  private shouldStop: boolean = false;
  private abortController: AbortController = new AbortController();

  constructor(
    private baseURL: string,
    maxConcurrency: number = 5,
    private maxDepth: number = 50,
    private maxPages: number = 100
  ) {
    this._pages = {};
    this.fetchLimit = pLimit(maxConcurrency);
  }

  get pages() {
    return this._pages;
  }

  private addPageVisit(normalizedURL: string): boolean {
    if (this.shouldStop) {
      return false;
    }
    if (this.seen.size >= this.maxPages) {
      console.log("Reached maximum number of pages to crawl.");
      this.abortController.abort();
      this.shouldStop = true;
      return false;
    }
    if (this.seen.has(normalizedURL)) {
      return false;
    }
    this.seen.add(normalizedURL);
    return true;
  }

  private async crawlPage(currentURL: string, currentDepth = 0) {
    if (currentDepth > this.maxDepth || this.shouldStop) {
      return;
    }

    if (!isSameOrigin(this.baseURL, currentURL)) {
      return;
    }

    const normalizedCurrentURL = normalizeURL(currentURL);
    const isNewPage = this.addPageVisit(normalizedCurrentURL);
    if (!isNewPage) {
      return;
    }

    // Throttle fetch concurrency; parsing/recursion remain synchronous.
    const html = await this.fetchLimit(() => getHTML(currentURL, this.abortController.signal));
    if (this.shouldStop || !html) {
      return;
    }

    const data = extractPageData(html, currentURL)
    this._pages[normalizedCurrentURL] = data;
    const crawlPromises: Promise<void>[] = [];

    for (const url of data.outgoingUrls) {
      crawlPromises.push(this.crawlPage(url, currentDepth + 1));
    }

    await Promise.all(crawlPromises);
  }

  async crawl() {
    await this.crawlPage(this.baseURL, 0);
    return this._pages;
  }
}
