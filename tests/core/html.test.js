import { describe, it, expect } from "vitest";
import { escapeHTML } from "../../src/core/html.js";

describe("escapeHTML", () => {
  it("escape đủ 5 ký tự đặc biệt", () => {
    expect(escapeHTML(`<a href="x">'&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&#039;&amp;&#039;&lt;/a&gt;");
  });
  it("giá trị mặc định và kiểu không phải chuỗi", () => {
    expect(escapeHTML()).toBe("");
    expect(escapeHTML(42)).toBe("42");
  });
});
