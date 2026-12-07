import { describe, it, expect, vi } from "vitest";
import { GithubClient, FeaturedRepoPolicy, RepoCardRenderer, GithubSection, DEFAULT_LANGUAGE_COLOR }
  from "../../src/features/github.js";
import { jsonResponse } from "../helpers.js";

const repo = (over = {}) => ({
  name: "repo", description: "desc", language: "TypeScript", html_url: "https://github.com/x/repo",
  stargazers_count: 1, forks_count: 0, fork: false, updated_at: "2026-01-01T00:00:00Z", ...over
});

describe("GithubClient", () => {
  it("gọi đúng URL và trả JSON", async () => {
    const fetcher = vi.fn(async () => jsonResponse([repo()]));
    const client = new GithubClient({ username: "u", apiBase: "https://api/", fetcher });
    expect(await client.repos()).toHaveLength(1);
    expect(fetcher.mock.calls[0][0]).toBe("https://api/u/repos?sort=updated&per_page=100");
  });
  it("ném lỗi khi API lỗi", async () => {
    const client = new GithubClient({ username: "u", apiBase: "a/", fetcher: async () => jsonResponse(null, false, 403) });
    await expect(client.repos()).rejects.toThrow("403");
  });
  it("fetcher mặc định dùng fetch toàn cục", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse([])));
    expect(await new GithubClient({ username: "u", apiBase: "a/" }).repos()).toEqual([]);
    vi.unstubAllGlobals();
  });
});

describe("FeaturedRepoPolicy", () => {
  it("bỏ fork / không mô tả, sắp theo sao rồi ngày, cắt theo limit", () => {
    const list = [
      repo({ name: "old", stargazers_count: 2, updated_at: "2020-01-01" }),
      repo({ name: "new", stargazers_count: 2, updated_at: "2025-01-01" }),
      repo({ name: "top", stargazers_count: 9 }),
      repo({ name: "fork", fork: true }),
      repo({ name: "nodesc", description: null })
    ];
    expect(new FeaturedRepoPolicy(2).select(list).map(r => r.name)).toEqual(["top", "new"]);
    expect(new FeaturedRepoPolicy().limit).toBe(6);
  });
});

describe("RepoCardRenderer", () => {
  const renderer = new RepoCardRenderer(() => "en-US");
  it("escape dữ liệu và hiện ngày", () => {
    const html = renderer.card(repo({ name: "<x>" }));
    expect(html).toContain("&lt;x&gt;");
    expect(html).toContain("Jan 2026");
    expect(html).toContain("#3178c6");
  });
  it("thiếu ngôn ngữ / ngày thì dùng mặc định", () => {
    const html = renderer.card(repo({ language: null, updated_at: undefined }));
    expect(html).toContain("Code");
    expect(html).toContain(DEFAULT_LANGUAGE_COLOR);
    expect(renderer.formatDate(undefined)).toBe("");
  });
});

describe("GithubSection", () => {
  const t = (_k, f) => f;
  const deps = client => ({ client, policy: new FeaturedRepoPolicy(), renderer: new RepoCardRenderer(() => "en-US"), t });

  it("không có container thì bỏ qua", async () => {
    const client = { repos: vi.fn() };
    await new GithubSection({ ...deps(client), container: null }).load();
    expect(client.repos).not.toHaveBeenCalled();
  });
  it("hiển thị thẻ repo", async () => {
    const container = document.createElement("div");
    await new GithubSection({ ...deps({ repos: async () => [repo()] }), container }).load();
    expect(container.querySelectorAll(".github-card")).toHaveLength(1);
    expect(container.classList.contains("loading")).toBe(false);
  });
  it("không có repo thì hiện thông báo rỗng", async () => {
    const container = document.createElement("div");
    await new GithubSection({ ...deps({ repos: async () => [] }), container }).load();
    expect(container.textContent).toContain("No public repositories");
  });
  it("lỗi thì hiện thông báo lỗi", async () => {
    const container = document.createElement("div");
    await new GithubSection({ ...deps({ repos: async () => { throw new Error("x"); } }), container }).load();
    expect(container.textContent).toContain("could not be loaded");
  });
});
