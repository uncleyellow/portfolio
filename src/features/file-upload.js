/**
 * @file Ô đính kèm file trong form liên hệ (chọn file + kéo thả, kiểm tra loại và dung lượng).
 *
 * SOLID:
 * - {@link FileValidator}: chỉ kiểm tra luật, không đụng DOM.
 * - {@link FileUploadWidget}: chỉ lo DOM; validator và hàm dịch được truyền vào.
 * @module features/file-upload
 */

/** Biểu tượng hiển thị theo phần mở rộng. */
export const FILE_ICONS = Object.freeze({ pdf: "📕", doc: "📘", docx: "📘", png: "🖼️", jpg: "🖼️", jpeg: "🖼️" });

/**
 * Lấy biểu tượng cho phần mở rộng.
 * @param {string} extension Phần mở rộng (không có dấu chấm).
 * @returns {string} Emoji biểu tượng.
 */
export const fileIcon = extension => FILE_ICONS[extension] || "📄";

/**
 * Định dạng dung lượng file dễ đọc.
 * @param {number} bytes Số byte.
 * @returns {string} Ví dụ "1.5 MB".
 */
export function formatFileSize(bytes) {
  if (!bytes) return "0 KB";
  const units = ["B", "KB", "MB"];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
}

/**
 * @typedef {object} ValidationResult
 * @property {boolean} ok File hợp lệ hay không.
 * @property {"type"|"size"} [errorKey] Lý do không hợp lệ.
 */

/** Luật kiểm tra file đính kèm. */
export class FileValidator {
  /**
   * Khởi tạo đối tượng với các phụ thuộc / tuỳ chọn được truyền vào.
   * @param {object} [rules] Luật.
   * @param {number} [rules.maxSizeMB=5] Dung lượng tối đa (MB).
   * @param {string[]} [rules.allowedExtensions] Các phần mở rộng cho phép.
   */
  constructor({ maxSizeMB = 5, allowedExtensions = ["pdf", "doc", "docx", "png", "jpg", "jpeg"] } = {}) {
    Object.assign(this, { maxSizeMB, allowedExtensions });
  }

  /**
   * Lấy phần mở rộng chữ thường của tên file.
   * @param {string} name Tên file.
   * @returns {string} Phần mở rộng.
   */
  static extension(name) {
    return name.split(".").pop().toLowerCase();
  }

  /**
   * Kiểm tra một file.
   * @param {{name: string, size: number}} file File cần kiểm tra.
   * @returns {ValidationResult} Kết quả.
   */
  validate(file) {
    if (!this.allowedExtensions.includes(FileValidator.extension(file.name))) return { ok: false, errorKey: "type" };
    if (file.size > this.maxSizeMB * 1024 * 1024) return { ok: false, errorKey: "size" };
    return { ok: true };
  }
}

/** Các id phần tử DOM mà widget sử dụng. */
const ELEMENT_IDS = ["fileUpload", "fileInput", "fileDropZone", "filePreview", "fileName",
  "fileSize", "filePreviewIcon", "fileRemove", "fileError"];

/** Widget đính kèm file trên giao diện. */
export class FileUploadWidget {
  /**
   * Khởi tạo đối tượng với các phụ thuộc / tuỳ chọn được truyền vào.
   * @param {object} deps Phụ thuộc.
   * @param {FileValidator} deps.validator Bộ kiểm tra file.
   * @param {(key: string, fallback: string) => string} deps.t Hàm dịch.
   * @param {Document} [deps.root=document] Tài liệu chứa widget.
   */
  constructor({ validator, t, root = document }) {
    this.validator = validator;
    this.t = t;
    /** @type {Record<string, HTMLElement|null>} Các phần tử DOM theo id. */
    this.el = Object.fromEntries(ELEMENT_IDS.map(id => [id, root.getElementById(id)]));
  }

  /**
   * Gắn sự kiện chọn file, xoá file và kéo thả.
   * @returns {boolean} `false` nếu trang không có widget.
   */
  init() {
    const { fileInput, fileRemove, fileUpload, fileDropZone } = this.el;
    if (!fileInput) return false;
    fileInput.addEventListener("change", () => this.handle(fileInput.files));
    fileRemove?.addEventListener("click", () => this.reset());
    if (fileUpload && fileDropZone) this.bindDragAndDrop(fileUpload, fileDropZone, fileInput);
    return true;
  }

  /**
   * Gắn sự kiện kéo thả.
   * @param {HTMLElement} wrapper Khung bao (để thêm class `drag-over`).
   * @param {HTMLElement} zone Vùng thả file.
   * @param {HTMLInputElement} input Ô input file.
   */
  bindDragAndDrop(wrapper, zone, input) {
    ["dragenter", "dragover"].forEach(name => zone.addEventListener(name, e => {
      e.preventDefault();
      wrapper.classList.add("drag-over");
    }));
    ["dragleave", "drop"].forEach(name => zone.addEventListener(name, e => {
      e.preventDefault();
      wrapper.classList.remove("drag-over");
    }));
    zone.addEventListener("drop", e => {
      const files = e.dataTransfer?.files;
      if (!files?.length) return;
      input.files = files;
      this.handle(files);
    });
  }

  /**
   * Hiển thị hoặc ẩn thông báo lỗi.
   * @param {string} message Nội dung lỗi; chuỗi rỗng để ẩn.
   */
  showError(message) {
    const { fileError } = this.el;
    if (!fileError) return;
    fileError.textContent = message;
    fileError.hidden = !message;
  }

  /**
   * Xử lý file vừa chọn: kiểm tra rồi hiển thị xem trước hoặc báo lỗi.
   * @param {FileList|File[]|null} files Danh sách file.
   * @returns {boolean} `true` nếu file hợp lệ.
   */
  handle(files) {
    if (!files?.length) {
      this.reset();
      return false;
    }
    const file = files[0];
    const result = this.validator.validate(file);
    if (!result.ok) {
      this.reset();
      this.showError(result.errorKey === "type"
        ? this.t("contact.form.file.error.type", "Unsupported file type. Please upload PDF, DOC, DOCX, PNG, JPG, or JPEG.")
        : this.t("contact.form.file.error.size", `File is too large. Maximum size is ${this.validator.maxSizeMB}MB.`));
      return false;
    }
    this.showError("");
    this.el.fileName.textContent = file.name;
    this.el.fileSize.textContent = formatFileSize(file.size);
    this.el.filePreviewIcon.textContent = fileIcon(FileValidator.extension(file.name));
    this.el.filePreview.hidden = false;
    return true;
  }

  /** Xoá file đã chọn và đưa phần xem trước về trạng thái ban đầu. */
  reset() {
    const { fileInput, filePreview, fileName, fileSize, filePreviewIcon } = this.el;
    fileInput.value = "";
    if (fileName) fileName.textContent = this.t("contact.form.file.empty", "No file selected");
    if (fileSize) fileSize.textContent = "—";
    if (filePreviewIcon) filePreviewIcon.textContent = "📄";
    if (filePreview) filePreview.hidden = true;
    this.showError("");
  }
}
