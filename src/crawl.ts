import { JSDOM } from "jsdom";
import { ConcurrentCrawler } from "./crawler";

export function normalizeURL(url: string): string {
  const urlObj = new URL(url);
  // replace slashes at the end of pathname
  return urlObj.host + urlObj.pathname.replace(/\/$/, "");
}

export function getHeadingFromHTML(html: string): string | null {
  const dom = new JSDOM(html);
  const h1 = dom.window.document.querySelector("h1");
  return h1 ? h1.textContent : null;
}

export function getFirstParagraphFromHTML(html: string): string | null {
  const dom = new JSDOM(html);
  const document = dom.window.document;
  // Try to find <main> first
  const main = document.querySelector("main");
  if (main) {
    const pInMain = main.querySelector("p");
    if (pInMain) {
      return pInMain.textContent;
    }
  }
  // If no <main> or no <p> inside <main>, find the first <p> in the document
  const firstP = document.querySelector("p");
  return firstP ? firstP.textContent : null;
}

export function getURLsFromHTML(html: string, baseURL: string): string[] {
  const dom = new JSDOM(html);
  const document = dom.window.document;
  const urls: string[] = [];
  const anchors = document.querySelectorAll("a[href]");

  anchors.forEach((anchor) => {
    const href = anchor.getAttribute("href");
    if (!href) return;
    try {
      const url = new URL(href, baseURL);
      urls.push(url.href);
    } catch (err) {
      // Skip invalid URLs but keep crawling
      return;
    }
  });

  return urls;
}

export function getImagesFromHTML(html: string, baseURL: string): string[] {
  const dom = new JSDOM(html);
  const document = dom.window.document;
  const images: string[] = [];
  const imgTags = document.querySelectorAll("img[src]");

  imgTags.forEach((img) => {
    const src = img.getAttribute("src");
    if (!src) return;
    try {
      const url = new URL(src, baseURL);
      images.push(url.href);
    } catch (err) {
      // Skip invalid URLs but keep crawling
      return;
    }
  });

  return images;
}

export async function getHTML(url: string, signal?: AbortSignal): Promise<string | undefined> {
  console.log(`Crawling ${url}`);
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "BootCrawler/1.0",
      },
      signal,
    });
    if (response.status >= 400) {
      console.log(
        `Error fetching ${url}: ${response.status} ${response.statusText}`
      );
      return;
    }
    if (!response.headers.get("content-type")?.includes("text/html")) {
      console.log(
        `Non-HTML content at ${url}: ${response.headers.get("content-type")}`
      );
      return;
    }
    const body = await response.text();
    return body
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return;
    }
    console.log(`Error fetching ${url}: ${error}`);
  }
}

function getOrigin(url: string): string {
  const urlObj = new URL(url);
  return `${urlObj.protocol}//${urlObj.host}`;
}

export function isSameOrigin(urlA: string, urlB: string): boolean {
  return getOrigin(urlA) === getOrigin(urlB);
}

export async function crawlSiteAsync(
  url: string,
  maxConcurrency = 5,
  maxPages = 100
): Promise<Record<string, ExtractedPageData>> {
  const crawler = new ConcurrentCrawler(url, maxConcurrency, undefined, maxPages);
  await crawler.crawl();
  return crawler.pages;
}

export type ExtractedPageData = {
  url: string;
  heading: string | null;
  firstParagraph: string | null;
  outgoingUrls: string[];
  imageUrls: string[];
};


export function extractPageData(
  html: string,
  pageURL: string,
): ExtractedPageData {
  return {
    url: pageURL,
    heading: getHeadingFromHTML(html),
    firstParagraph: getFirstParagraphFromHTML(html),
    outgoingUrls: getURLsFromHTML(html, pageURL),
    imageUrls: getImagesFromHTML(html, pageURL),
  };
}
