import { describe, it, expect, beforeEach } from "vitest";
import { FileValidator, FileUploadWidget, formatFileSize, fileIcon } from "../../src/features/file-upload.js";

const t = (_k, f) => f;
const html = `
  <div id="fileUpload"><input id="fileInput" type="file"><label id="fileDropZone"></label>
  <div id="filePreview" hidden><span id="filePreviewIcon"></span><span id="fileName"></span><span id="fileSize"></span>
  <button id="fileRemove"></button></div><div id="fileError" hidden></div></div>`;

describe("helpers", () => {
  it("formatFileSize", () => {
    expect(formatFileSize(0)).toBe("0 KB");
    expect(formatFileSize(500)).toBe("500 B");
    expect(formatFileSize(2048)).toBe("2.0 KB");
    expect(formatFileSize(3 * 1024 * 1024)).toBe("3.0 MB");
    expect(formatFileSize(5 * 1024 ** 3)).toBe("5120.0 MB");
  });
  it("fileIcon", () => {
    expect(fileIcon("pdf")).toBe("📕");
    expect(fileIcon("zip")).toBe("📄");
  });
});

describe("FileValidator", () => {
  const v = new FileValidator();
  it("hợp lệ / sai loại / quá lớn", () => {
    expect(v.validate({ name: "a.PDF", size: 10 })).toEqual({ ok: true });
    expect(v.validate({ name: "a.exe", size: 10 })).toEqual({ ok: false, errorKey: "type" });
    expect(v.validate({ name: "a.pdf", size: 6 * 1024 * 1024 })).toEqual({ ok: false, errorKey: "size" });
  });
});

describe("FileUploadWidget", () => {
  beforeEach(() => { document.body.innerHTML = html; });
  const widget = () => new FileUploadWidget({ validator: new FileValidator(), t });

  it("không có input thì init trả false", () => {
    document.body.innerHTML = "";
    expect(widget().init()).toBe(false);
  });
  it("chọn file hợp lệ thì hiện xem trước", () => {
    const w = widget();
    expect(w.init()).toBe(true);
    expect(w.handle([{ name: "cv.pdf", size: 2048 }])).toBe(true);
    expect(document.getElementById("fileName").textContent).toBe("cv.pdf");
    expect(document.getElementById("filePreview").hidden).toBe(false);
  });
  it("file sai loại / quá lớn thì báo lỗi", () => {
    const w = widget();
    w.handle([{ name: "x.exe", size: 1 }]);
    expect(document.getElementById("fileError").textContent).toContain("Unsupported");
    w.handle([{ name: "x.pdf", size: 9e9 }]);
    expect(document.getElementById("fileError").textContent).toContain("5MB");
    expect(document.getElementById("fileError").hidden).toBe(false);
  });
  it("danh sách rỗng thì reset", () => {
    expect(widget().handle([])).toBe(false);
    expect(widget().handle(null)).toBe(false);
  });
  it("sự kiện change, xoá và kéo thả", () => {
    const w = widget();
    w.init();
    const input = document.getElementById("fileInput");
    input.dispatchEvent(new Event("change"));
    document.getElementById("fileRemove").click();
    expect(document.getElementById("filePreview").hidden).toBe(true);
    const zone = document.getElementById("fileDropZone");
    zone.dispatchEvent(new Event("dragover"));
    expect(document.getElementById("fileUpload").classList.contains("drag-over")).toBe(true);
    zone.dispatchEvent(new Event("dragleave"));
    expect(document.getElementById("fileUpload").classList.contains("drag-over")).toBe(false);
    const drop = new Event("drop");
    zone.dispatchEvent(drop);
    const dt = { files: [{ name: "a.png", size: 1 }] };
    const drop2 = Object.assign(new Event("drop"), { dataTransfer: dt });
    Object.defineProperty(input, "files", { writable: true, value: null });
    zone.dispatchEvent(drop2);
    expect(document.getElementById("fileName").textContent).toBe("a.png");
    const drop3 = Object.assign(new Event("drop"), { dataTransfer: { files: [] } });
    zone.dispatchEvent(drop3);
  });
  it("thiếu phần tử phụ vẫn không lỗi", () => {
    document.body.innerHTML = '<input id="fileInput" type="file">';
    const w = widget();
    expect(w.init()).toBe(true);
    w.reset();
    w.showError("x");
    expect(w.el.fileError).toBeNull();
  });
  it("root mặc định là document", () => {
    expect(new FileUploadWidget({ validator: new FileValidator(), t }).el.fileInput).not.toBeNull();
  });
});
