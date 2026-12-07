import { describe, it, expect, vi } from "vitest";
import { createLogger, logger } from "../../src/core/logger.js";

describe("createLogger", () => {
  it("bật: chuyển log sang sink", () => {
    const sink = { warn: vi.fn(), error: vi.fn() };
    const log = createLogger({ enabled: true, sink });
    log.warn("w");
    log.error("e");
    expect(sink.warn).toHaveBeenCalledWith("w");
    expect(sink.error).toHaveBeenCalledWith("e");
  });
  it("tắt: không ghi gì", () => {
    const sink = { warn: vi.fn(), error: vi.fn() };
    const log = createLogger({ enabled: false, sink });
    log.warn("w");
    log.error("e");
    expect(sink.warn).not.toHaveBeenCalled();
    expect(sink.error).not.toHaveBeenCalled();
  });
  it("mặc định tắt khi URL không có ?debug", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    createLogger().error("x");
    logger.warn("x");
    expect(spy).not.toHaveBeenCalled();
  });
  it("mặc định bật khi URL có ?debug=1", () => {
    globalThis.history.replaceState(null, "", "/?debug=1");
    const spy = vi.spyOn(console, "warn").mockImplementation(() => {});
    createLogger().warn("y");
    expect(spy).toHaveBeenCalledWith("y");
    globalThis.history.replaceState(null, "", "/");
  });
  it("không có location thì vẫn tắt", () => {
    const original = globalThis.location;
    vi.stubGlobal("location", undefined);
    const sink = { warn: vi.fn(), error: vi.fn() };
    createLogger({ sink }).warn("z");
    expect(sink.warn).not.toHaveBeenCalled();
    vi.stubGlobal("location", original);
    vi.unstubAllGlobals();
  });
});
