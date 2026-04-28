// adminUtils.jsx — shared helpers used by all manage pages

export const fmt = (n) => n.toLocaleString("vi-VN") + "đ";

export function Modal({ title, onClose, onSave, saveLabel = "Lưu", children, size = "" }) {
  return (
    <div className="adm-overlay" onClick={onClose}>
      <div className={`adm-modal ${size ? `adm-modal--${size}` : ""}`} onClick={(e) => e.stopPropagation()}>
        <div className="adm-modal__header">
          <h3 className="adm-modal__title">{title}</h3>
          <button className="adm-modal__close" onClick={onClose}>✕</button>
        </div>
        <div className="adm-modal__body">{children}</div>
        <div className="adm-modal__footer">
          <button className="adm-btn adm-btn--ghost" onClick={onClose}>Hủy</button>
          <button className="adm-btn adm-btn--primary" onClick={onSave}>{saveLabel}</button>
        </div>
      </div>
    </div>
  );
}

export function ConfirmDelete({ name, onClose, onConfirm }) {
  return (
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-modal adm-modal--sm" onClick={(e) => e.stopPropagation()}>
        <div className="adm-modal__header">
          <h3 className="adm-modal__title">Xác nhận xóa</h3>
          <button className="adm-modal__close" onClick={onClose}>✕</button>
        </div>
        <div className="adm-modal__body" style={{ textAlign: "center" }}>
          <div className="adm-confirm-icon">🗑️</div>
          <p className="adm-confirm-text">
            Bạn có chắc muốn xóa <span className="adm-confirm-name">"{name}"</span>?<br />
            Hành động này không thể hoàn tác.
          </p>
        </div>
        <div className="adm-modal__footer">
          <button className="adm-btn adm-btn--ghost" onClick={onClose}>Hủy</button>
          <button className="adm-btn adm-btn--danger" onClick={onConfirm}>Xóa</button>
        </div>
      </div>
    </div>
  );
}

export function SearchBar({ value, onChange, placeholder = "Tìm kiếm..." }) {
  return (
    <div className="adm-search">
      <span className="adm-search__icon">🔍</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

export function Pagination({ page, total, perPage = 10, onChange }) {
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  if (totalPages <= 1) return null;
  return (
    <div className="adm-pagination">
      <span>Hiển thị {Math.min((page - 1) * perPage + 1, total)}–{Math.min(page * perPage, total)} / {total}</span>
      <div className="adm-pagination__pages">
        <button className="adm-pagination__btn" onClick={() => onChange(page - 1)} disabled={page === 1}>‹</button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <button key={p} className={`adm-pagination__btn ${p === page ? "active" : ""}`} onClick={() => onChange(p)}>
            {p}
          </button>
        ))}
        <button className="adm-pagination__btn" onClick={() => onChange(page + 1)} disabled={page === totalPages}>›</button>
      </div>
    </div>
  );
}