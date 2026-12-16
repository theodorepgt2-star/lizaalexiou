import { describe, expect, it } from "vitest";
import { createRootRoute, createRoute, createRouter } from "@tanstack/react-router";
import { sitemapStaticPaths, sitemapXML } from "./sitemap";

describe("public sitemap inventory", () => {
  it("includes the homepage and excludes the admin subtree and sitemap endpoint", () => {
    const root = createRootRoute({ staticData: { sitemap: false } });
    const home = createRoute({ getParentRoute: () => root, path: "/", staticData: { sitemap: true } });
    const admin = createRoute({ getParentRoute: () => root, path: "admin", staticData: { sitemap: "exclude-subtree" } });
    const child = createRoute({ getParentRoute: () => admin, path: "services", staticData: { sitemap: true } });
    const sitemap = createRoute({ getParentRoute: () => root, path: "sitemap.xml", staticData: { sitemap: false } });
    const router = createRouter({ routeTree: root.addChildren([home, admin.addChildren([child]), sitemap]) });
    expect(sitemapStaticPaths(router)).toEqual(["/"]);
  });

  it("uses the published domain and omits lastmod without a content timestamp", () => {
    const xml = sitemapXML("https://liza-nails.example", [{ path: "/" }]);
    expect(xml).toContain("<loc>https://liza-nails.example/</loc>");
    expect(xml).not.toContain("<lastmod>");
  });
});