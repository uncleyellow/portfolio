import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { IntroSequence, GREETINGS } from "../../src/features/intro.js";

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = '<div id="s"><span id="l"></span></div>';
});
afterEach(() => vi.useRealTimers());

const make = () => new IntroSequence({ screen: document.getElementById("s"), label: document.getElementById("l"),
  greetings: ["a", "b"], stepMs: 10, endMs: 5 });

describe("IntroSequence", () => {
  it("thiếu phần tử thì không chạy", () => {
    expect(new IntroSequence({ screen: null, label: null }).start()).toBe(false);
    expect(new IntroSequence({ screen: null, label: null }).greetings).toBe(GREETINGS);
  });
  it("chạy hết các câu rồi ẩn", () => {
    const intro = make();
    expect(intro.start()).toBe(true);
    expect(document.getElementById("l").textContent).toBe("a");
    vi.advanceTimersByTime(10);
    expect(document.getElementById("l").textContent).toBe("b");
    vi.advanceTimersByTime(5);
    expect(document.getElementById("s").classList.contains("hidden")).toBe(true);
    intro.next();
    expect(document.getElementById("l").textContent).toBe("b");
  });
  it("click hoặc Escape để bỏ qua; phím khác thì không", () => {
    const intro = make();
    intro.start();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "a" }));
    expect(intro.stopped).toBe(false);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(intro.stopped).toBe(true);
    const intro2 = make();
    intro2.start();
    document.getElementById("s").click();
    expect(document.getElementById("s").getAttribute("aria-hidden")).toBe("true");
  });
});
