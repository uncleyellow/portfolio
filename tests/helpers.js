/**
 * @file Tiện ích dùng chung cho test.
 */

/**
 * Tạo Storage giả lập trong bộ nhớ.
 * @param {Record<string, string>} [initial] Giá trị ban đầu.
 * @returns {Storage} Storage giả.
 */
export function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: key => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: key => map.delete(key),
    clear: () => map.clear(),
    key: i => [...map.keys()][i] ?? null,
    get length() { return map.size; }
  };
}

/**
 * Tạo Response giả cho fetch.
 * @param {unknown} body Dữ liệu JSON.
 * @param {boolean} [ok=true] Trạng thái thành công.
 * @param {number} [status=200] Mã HTTP.
 * @returns {{ok: boolean, status: number, json: () => Promise<unknown>}} Response giả.
 */
export const jsonResponse = (body, ok = true, status = 200) => ({ ok, status, json: async () => body });
