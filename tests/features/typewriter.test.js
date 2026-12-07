import { describe, it, expect, vi } from "vitest";
import { Typewriter } from "../../src/features/typewriter.js";

const make = (phrases, element = document.createElement("span")) => {
  const schedule = vi.fn();
  const tw = new Typewriter({ element, getPhrases: () => phrases, schedule });
  return { tw, element, schedule };
};

describe("Typewriter", () => {
  it("chưa có câu thì chờ retryMs", () => {
    const { tw, schedule } = make([]);
    expect(tw.tick()).toBe(200);
    expect(schedule).toHaveBeenCalledWith(expect.any(Function), 200);
  });
  it("không có element thì cũng chờ", () => {
    const { tw } = make(["ab"], null);
    expect(tw.tick()).toBe(200);
  });
  it("gõ, giữ, xoá rồi sang câu mới", () => {
    const { tw, element } = make(["ab", "c"]);
    expect(tw.step(["ab", "c"])).toBe(90);
    expect(element.textContent).toBe("a");
    expect(tw.step(["ab", "c"])).toBe(1800);
    expect(element.textContent).toBe("ab");
    expect(tw.step(["ab", "c"])).toBe(50);
    expect(tw.step(["ab", "c"])).toBe(50);
    expect(element.textContent).toBe("");
    expect(tw.index).toBe(1);
    tw.step(["ab", "c"]);
    expect(element.textContent).toBe("c");
  });
  it("start gọi tick và hàm hẹn giờ gọi lại tick", () => {
    const { tw, schedule } = make(["x"]);
    tw.start();
    const again = schedule.mock.calls[0][0];
    again();
    expect(schedule).toHaveBeenCalledTimes(2);
  });
  it("reset đưa về đầu", () => {
    const { tw } = make(["x"]);
    tw.index = 3;
    tw.deleting = true;
    tw.reset();
    expect([tw.index, tw.char, tw.deleting]).toEqual([0, 0, false]);
  });
  it("schedule mặc định dùng setTimeout", () => {
    vi.useFakeTimers();
    const element = document.createElement("span");
    const tw = new Typewriter({ element, getPhrases: () => ["hi"] });
    tw.start();
    vi.advanceTimersByTime(90);
    expect(element.textContent).toBe("hi");
    vi.useRealTimers();
  });
});
