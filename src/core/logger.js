/**
 * @file Ghi log tập trung. Ở bản production (`build`) log bị tắt nên console luôn sạch;
 * khi dev có thể bật bằng `?debug=1`.
 * Các module không gọi `console.*` trực tiếp (Sonar rule S106/S2228).
 * @module core/logger
 */

/**
 * Tạo logger.
 * @param {object} [options] Cấu hình.
 * @param {boolean} [options.enabled] Bật log hay không; mặc định bật khi URL có `?debug=1`.
 * @param {Pick<Console, "warn"|"error">} [options.sink=console] Nơi ghi log thật.
 * @returns {{warn: (...args: unknown[]) => void, error: (...args: unknown[]) => void}} Logger.
 */
export function createLogger({
  enabled = new URLSearchParams(globalThis.location?.search ?? "").has("debug"),
  sink = globalThis.console
} = {}) {
  const noop = () => {};
  return {
    warn: enabled ? (...args) => sink.warn(...args) : noop,
    error: enabled ? (...args) => sink.error(...args) : noop
  };
}

/** Logger mặc định của ứng dụng. */
export const logger = createLogger();
