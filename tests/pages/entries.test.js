import { describe, it, expect, vi } from "vitest";

const home = vi.fn();
const certs = vi.fn();
const cv = vi.fn();
vi.mock("../../src/pages/home.js", () => ({ bootstrapHome: home }));
vi.mock("../../src/pages/certificates.js", () => ({ bootstrapCertificates: certs }));
vi.mock("../../src/pages/cv.js", () => ({ bootstrapCv: cv }));

describe("entries", () => {
  it("mỗi entry gọi đúng hàm khởi động", async () => {
    await import("../../src/entries/home.js");
    await import("../../src/entries/certificates.js");
    await import("../../src/entries/cv.js");
    expect(home).toHaveBeenCalledTimes(1);
    expect(certs).toHaveBeenCalledTimes(1);
    expect(cv).toHaveBeenCalledTimes(1);
  });
});
