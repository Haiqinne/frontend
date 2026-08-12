import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/common/Header";
import Footer from "../components/common/Footer";
import "../styles/profile.css";

import { getUserById, updateUser, changePassword }          from "../api/userApi";
import { getAddressByUser, createAddress,
         updateAddress, deleteAddress }     from "../api/addressApi";
import { getBillsByUser, updateBillStatus } from "../api/billApi";

/*
  BillDTO (đã cập nhật):
    billId, userId, addressId, detailAddress, time, status,
    totalMoney,          ← MỚI
    items: BillDetailDTO[]

  BillDetailDTO (đã cập nhật):
    productId, productName, quantity,
    priceAtPurchase,     ← MỚI (giá tại thời điểm mua, đã tính giảm giá)
    productImage          ← MỚI (URL ảnh sản phẩm)

  UserDTO:    { id, username, email, role }
  AddressDTO: { addressId, userId, city, street, detailAddress, name, phoneNumber }
*/

const fmt          = (n) => Number(n ?? 0).toLocaleString("vi-VN") + "đ";
const getStoredId  = ()  => localStorage.getItem("userId");

/* ─────────────────────── Constants ───────────────────────────── */
const STATUS_CONFIG = {
  PENDING:   { label: "Chờ xác nhận", color: "#C2700F", bg: "#FEF3E2", border: "#FDE8C8", icon: "⏳" },
  CONFIRMED: { label: "Đã xác nhận",  color: "#2563EB", bg: "#EFF6FF", border: "#BFDBFE", icon: "✅" },
  SHIPPING:  { label: "Đang giao",    color: "#7C3AED", bg: "#F5F3FF", border: "#DDD6FE", icon: "🚚" },
  DELIVERED: { label: "Đã giao",      color: "#15803D", bg: "#DCFCE7", border: "#BBF7D0", icon: "📦" },
  CANCELLED: { label: "Đã hủy",       color: "#DC2626", bg: "#FEE2E2", border: "#FECACA", icon: "❌" },
};

// Đơn thanh toán QR có thể trả về status khác/rỗng lúc vừa tạo (trước khi
// webhook xác nhận) → coi như PENDING để badge/icon và tab lọc vẫn hoạt động
// giống hệt đơn COD.
const normalizeStatus = (status) => (STATUS_CONFIG[status] ? status : "PENDING");

const ORDER_TABS = [
  { id: "all",       label: "Tất cả"       },
  { id: "PENDING",   label: "Chờ xác nhận" },
  { id: "CONFIRMED", label: "Đã xác nhận"  },
  { id: "SHIPPING",  label: "Đang giao"    },
  { id: "DELIVERED", label: "Đã giao"      },
  { id: "CANCELLED", label: "Đã hủy"       },
];

const MENU = [
  { id: "info",    icon: "👤", label: "Thông tin cá nhân" },
  { id: "address", icon: "📍", label: "Sổ địa chỉ"        },
  { id: "orders",  icon: "📦", label: "Đơn hàng của tôi"  },
];

const EMPTY_ADDR = { name: "", phoneNumber: "", city: "", street: "", detailAddress: "" };

/* ════════════════════════════════════════════════════════
   Product Thumbnail (dùng chung cho modal chi tiết + list đơn hàng)
════════════════════════════════════════════════════════ */
function ProductThumb({ src, w = 36, h = 50, fontSize = 18 }) {
  const [err, setErr] = useState(false);
  const show = src && !err;
  return (
    <div style={{
      width: w, height: h, background: "#F5EFE0", borderRadius: 6,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize, flexShrink: 0, overflow: "hidden",
    }}>
      {show
        ? <img src={src} alt="" onError={() => setErr(true)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        : "📖"}
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   PANEL: Thông tin cá nhân
════════════════════════════════════════════════════════ */
function PanelInfo({ user, setUser }) {
  const [editing, setEditing] = useState(false);
  const [draft,   setDraft]   = useState(user);
  const [saved,   setSaved]   = useState(false);
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState(null);
  const [pwdForm, setPwdForm] = useState({
  oldPassword: "",
  newPassword: "",
  confirmPassword: "",
});
  const [showChangePassword, setShowChangePassword] = useState(false);

const [pwdLoading, setPwdLoading] = useState(false);
const [pwdMsg, setPwdMsg] = useState("");

  useEffect(() => { setDraft(user); }, [user]);

  const handleChange = (e) =>
    setDraft((d) => ({ ...d, [e.target.name]: e.target.value }));

const handlePwdChange = (e) => {
  setPwdForm((p) => ({
    ...p,
    [e.target.name]: e.target.value,
  }));
};

  const handleSave = async () => {
    setSaving(true); setError(null);
    try {
      const res = await updateUser(user.id, {
        username: draft.username,
        email:    draft.email,
        role:     user.role,
        password: "",
      });
      const u = res?.data ?? res;
      setUser((prev) => ({
        ...prev,
        username: u.username ?? draft.username,
        email:    u.email    ?? draft.email,
      }));
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError("Cập nhật thất bại: " + err.message);
    } finally { setSaving(false); }
  };

  const handleChangePassword = async () => {

  setPwdMsg("");

  if (
    !pwdForm.oldPassword ||
    !pwdForm.newPassword ||
    !pwdForm.confirmPassword
  ) {
    setPwdMsg("Vui lòng nhập đầy đủ thông tin");
    return;
  }

  if (pwdForm.newPassword !== pwdForm.confirmPassword) {
    setPwdMsg("Mật khẩu xác nhận không khớp");
    return;
  }

  try {

    setPwdLoading(true);

    const res = await changePassword(user.id, {
      oldPassword: pwdForm.oldPassword,
      newPassword: pwdForm.newPassword,
      confirmPassword: pwdForm.confirmPassword,
    });

    setPwdMsg(
      res?.message ||
      res?.data?.message ||
      "Đổi mật khẩu thành công"
    );

    setPwdForm({
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

  } catch (err) {

    const errorMessage =
      err.response?.data?.message ||
      err.response?.data ||
      "Nhập mật khẩu không đúng";

    setPwdMsg(errorMessage);

  } finally {

    setPwdLoading(false);

  }
};
  return (
    <div className="pf-panel">
      <div className="pf-panel__header">
        <div>
          <h2 className="pf-panel__title">Thông tin cá nhân</h2>
          <p className="pf-panel__sub">Quản lý thông tin hồ sơ của bạn</p>
        </div>
        {!editing && (
          <button className="pf-btn pf-btn--outline"
            onClick={() => { setDraft(user); setEditing(true); }}>
            ✏️ Chỉnh sửa
          </button>
        )}
      </div>

      {saved && <div className="pf-toast">✓ Cập nhật thành công!</div>}
      {error && <div className="pf-toast pf-toast--error">{error}</div>}

      <div className="pf-info-layout">
        <div className="pf-avatar-wrap">
          <img src={`https://i.pravatar.cc/150?u=${user.username}`} alt="avatar" className="pf-avatar" />
          <div className="pf-avatar-badge">✓</div>
        </div>

        <div className="pf-fields">
          {[
            { label: "Tên đăng nhập", name: "username", type: "text",  editable: true  },
            { label: "Email",         name: "email",    type: "email", editable: false,
              note: "Email không thể thay đổi" },
          ].map(({ label, name, type, editable, note }) => (
            <div key={name} className="pf-field">
              <label className="pf-field__label">{label}</label>
              <input
                className={`pf-field__input ${(!editable || !editing) ? "pf-field__input--disabled" : "pf-field__input--active"}`}
                type={type} name={name}
                value={editing ? (draft[name] ?? "") : (user[name] ?? "")}
                disabled={!editable || !editing}
                onChange={handleChange}
              />
              {note && editing && <span className="pf-field__note">{note}</span>}
            </div>
          ))}

          <div className="pf-field">
            <label className="pf-field__label">Vai trò</label>
            <span style={{
              display: "inline-block", padding: "5px 14px", borderRadius: 20,
              fontSize: 13, fontWeight: 700,
              background: user.role === "ADMIN" ? "#FEF3E2" : "#EFF6FF",
              color:      user.role === "ADMIN" ? "#C2700F"  : "#2563EB",
            }}>
              {user.role === "ADMIN" ? "👑 Admin" : "👤 Người dùng"}
            </span>
          </div>

          {editing && (
            <div className="pf-field-actions">
              <button className="pf-btn pf-btn--ghost"
                onClick={() => { setDraft(user); setEditing(false); setError(null); }}>Hủy</button>
              <button className="pf-btn pf-btn--primary" onClick={handleSave} disabled={saving}>
                {saving ? "Đang lưu..." : "💾 Lưu thay đổi"}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="pf-divider" />
      <div className="pf-section">
        <h3 className="pf-section__title">Bảo mật tài khoản</h3>
        <div className="pf-security-row">

  {!showChangePassword ? (

    <div>
      <p className="pf-security-row__label">Mật khẩu</p>
      <p className="pf-security-row__val">••••••••••••</p>

      <button
        className="pf-btn pf-btn--outline pf-btn--sm"
        onClick={() => setShowChangePassword(true)}
      >
        Đổi mật khẩu
      </button>
    </div>

  ) : (

    <div
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 12
      }}
    >

      <input
        type="password"
        name="oldPassword"
        placeholder="Mật khẩu cũ"
        value={pwdForm.oldPassword}
        onChange={handlePwdChange}
        className="pf-field__input pf-field__input--active"
      />

      <input
        type="password"
        name="newPassword"
        placeholder="Mật khẩu mới"
        value={pwdForm.newPassword}
        onChange={handlePwdChange}
        className="pf-field__input pf-field__input--active"
      />

      <input
        type="password"
        name="confirmPassword"
        placeholder="Xác nhận mật khẩu mới"
        value={pwdForm.confirmPassword}
        onChange={handlePwdChange}
        className="pf-field__input pf-field__input--active"
      />

      {pwdMsg && (
        <p
          style={{
            fontSize: 13,
            color: pwdMsg.includes("thành công")
              ? "green"
              : "red"
          }}
        >
          {pwdMsg}
        </p>
      )}

      <div
        style={{
          display: "flex",
          gap: 10
        }}
      >

        <button
          className="pf-btn pf-btn--outline pf-btn--sm"
          onClick={() => {
            setShowChangePassword(false);

            setPwdForm({
              oldPassword: "",
              newPassword: "",
              confirmPassword: "",
            });

            setPwdMsg("");
          }}
        >
          Hủy
        </button>

        <button
          className="pf-btn pf-btn--primary pf-btn--sm"
          onClick={handleChangePassword}
          disabled={pwdLoading}
        >
          {pwdLoading ? "Đang đổi..." : "Xác nhận"}
        </button>

      </div>

    </div>

  )}

</div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   PANEL: Sổ địa chỉ
════════════════════════════════════════════════════════ */
function PanelAddress({ userId }) {
  const [addresses,     setAddresses]     = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [modalOpen,     setModalOpen]     = useState(false);
  const [editTarget,    setEditTarget]    = useState(null);
  const [form,          setForm]          = useState(EMPTY_ADDR);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [saving,        setSaving]        = useState(false);
  const [error,         setError]         = useState(null);

  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    getAddressByUser(userId)
      .then((raw) => { const l = raw?.data ?? raw ?? []; setAddresses(Array.isArray(l) ? l : []); })
      .catch(() => setAddresses([]))
      .finally(() => setLoading(false));
  }, [userId]);

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const openAdd = () => { setEditTarget(null); setForm(EMPTY_ADDR); setError(null); setModalOpen(true); };
  const openEdit = (addr) => {
    setEditTarget(addr.addressId);
    setForm({
      name:          addr.name          ?? "",
      phoneNumber:   addr.phoneNumber   ?? "",
      city:          addr.city          ?? "",
      street:        addr.street        ?? "",
      detailAddress: addr.detailAddress ?? "",
    });
    setError(null); setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.phoneNumber || !form.detailAddress) {
      setError("Vui lòng điền đầy đủ thông tin bắt buộc."); return;
    }
    setSaving(true); setError(null);
    try {
      const payload = { userId, city: form.city, street: form.street,
        detailAddress: form.detailAddress, name: form.name, phoneNumber: form.phoneNumber };
      if (editTarget) {
        const res = await updateAddress(editTarget, payload);
        const u = res?.data ?? res;
        setAddresses((prev) => prev.map((a) => a.addressId === editTarget ? { ...a, ...u } : a));
      } else {
        const res = await createAddress(payload);
        const c = res?.data ?? res;
        setAddresses((prev) => [...prev, c]);
      }
      setModalOpen(false);
    } catch (err) { setError("Lưu thất bại: " + err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try { await deleteAddress(id); setAddresses((prev) => prev.filter((a) => a.addressId !== id)); setDeleteConfirm(null); }
    catch (err) { alert("Xóa thất bại: " + err.message); }
  };

  if (loading) return <div className="pf-panel"><p style={{ padding: 40, textAlign: "center", color: "#78716C" }}>Đang tải...</p></div>;

  return (
    <div className="pf-panel">
      <div className="pf-panel__header">
        <div><h2 className="pf-panel__title">Sổ địa chỉ</h2><p className="pf-panel__sub">{addresses.length} địa chỉ đã lưu</p></div>
        <button className="pf-btn pf-btn--primary" onClick={openAdd}>+ Thêm địa chỉ</button>
      </div>

      <div className="pf-addr-list">
        {addresses.length === 0 && <p style={{ color: "#78716C", textAlign: "center", padding: "32px 0", fontSize: 14 }}>Chưa có địa chỉ nào.</p>}
        {addresses.map((addr) => (
          <div key={addr.addressId} className="pf-addr-card">
            <div className="pf-addr-card__left"><div className="pf-addr-card__icon">📍</div></div>
            <div className="pf-addr-card__body">
              <div className="pf-addr-card__top">
                <span className="pf-addr-card__name">{addr.name}</span>
                <span className="pf-addr-card__phone">{addr.phoneNumber}</span>
              </div>
              <p className="pf-addr-card__detail">
                {addr.detailAddress}{addr.street ? `, ${addr.street}` : ""}{addr.city ? `, ${addr.city}` : ""}
              </p>
            </div>
            <div className="pf-addr-card__actions">
              <button className="pf-addr-btn pf-addr-btn--edit" onClick={() => openEdit(addr)}>✏️</button>
              <button className="pf-addr-btn pf-addr-btn--del" onClick={() => setDeleteConfirm(addr.addressId)}>🗑️</button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="pf-modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="pf-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pf-modal__header">
              <h3>{editTarget ? "Chỉnh sửa địa chỉ" : "Thêm địa chỉ mới"}</h3>
              <button className="pf-modal__close" onClick={() => setModalOpen(false)}>✕</button>
            </div>
            <div className="pf-modal__body">
              {error && <p style={{ color: "#DC2626", fontSize: 13, marginBottom: 12 }}>{error}</p>}
              <div className="pf-form-grid">
                {[
                  { label: "Họ và tên *",        key: "name",          ph: "Nguyễn Văn A",             full: false },
                  { label: "Số điện thoại *",    key: "phoneNumber",   ph: "09xx xxx xxx",              full: false },
                  { label: "Tỉnh / Thành phố",   key: "city",          ph: "TP. Hồ Chí Minh",          full: false},
                  { label: "Đường / Phường",     key: "street",        ph: "Lê Lợi, Phường 1",         full: false },
                  { label: "Địa chỉ chi tiết *", key: "detailAddress", ph: "Số nhà, tòa nhà...",        full: true  },
                ].map(({ label, key, ph, full, select }) => (
                  <div key={key} className={`pf-field ${full ? "pf-field--full" : ""}`}>
                    <label className="pf-field__label">{label}</label>
                    {select ? (
                      <select className="pf-field__input pf-field__input--active" value={form[key]} onChange={(e) => setField(key, e.target.value)}>
                        <option value="">Chọn...</option>
                        {select.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    ) : (
                      <input className="pf-field__input pf-field__input--active" placeholder={ph} value={form[key]} onChange={(e) => setField(key, e.target.value)} />
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="pf-modal__footer">
              <button className="pf-btn pf-btn--ghost" onClick={() => setModalOpen(false)}>Hủy</button>
              <button className="pf-btn pf-btn--primary" onClick={handleSave} disabled={saving}>
                {saving ? "Đang lưu..." : editTarget ? "Lưu thay đổi" : "Thêm địa chỉ"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="pf-modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="pf-modal pf-modal--sm" onClick={(e) => e.stopPropagation()}>
            <div className="pf-modal__header">
              <h3>Xóa địa chỉ</h3>
              <button className="pf-modal__close" onClick={() => setDeleteConfirm(null)}>✕</button>
            </div>
            <div className="pf-modal__body">
              <p style={{ fontSize: 14, color: "#78716C", lineHeight: 1.6 }}>Bạn có chắc muốn xóa địa chỉ này?</p>
            </div>
            <div className="pf-modal__footer">
              <button className="pf-btn pf-btn--ghost" onClick={() => setDeleteConfirm(null)}>Hủy</button>
              <button className="pf-btn pf-btn--danger" onClick={() => handleDelete(deleteConfirm)}>Xóa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   ORDER DETAIL MODAL
════════════════════════════════════════════════════════ */
function OrderDetailModal({ order, onClose }) {
  const st    = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.PENDING;
  const items = order.items ?? [];

  return (
    <div className="pf-modal-overlay" onClick={onClose}>
      <div className="pf-modal" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
        <div className="pf-modal__header">
          <div>
            <h3 style={{ margin: 0 }}>Chi tiết đơn #{order.billId}</h3>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: "#78716C" }}>
              📅 {order.time ? new Date(order.time).toLocaleString("vi-VN") : "—"}
            </p>
          </div>
          <button className="pf-modal__close" onClick={onClose}>✕</button>
        </div>

        <div className="pf-modal__body" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Status + địa chỉ */}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <span className="pf-order-status-badge"
              style={{ color: st.color, background: st.bg, border: `1px solid ${st.border}`,
                padding: "4px 12px", borderRadius: 20, fontSize: 13, fontWeight: 700 }}>
              {st.icon} {st.label}
            </span>
            {order.detailAddress && (
              <span style={{ fontSize: 12, color: "#78716C" }}>📍 {order.detailAddress}</span>
            )}
          </div>

          {/* Danh sách sản phẩm */}
          <div style={{ border: "1px solid #E8DECE", borderRadius: 10, overflow: "hidden" }}>
            <div style={{ padding: "8px 14px", background: "#F5EFE0",
              borderBottom: "1px solid #E8DECE", fontSize: 11, fontWeight: 700, color: "#78716C" }}>
              SẢN PHẨM ({items.length})
            </div>
            {items.map((item, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "12px 14px", borderBottom: i < items.length - 1 ? "1px solid #F0EBE3" : "none",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {/* Ảnh sản phẩm — productImage từ BillDetailDTO, fallback icon nếu thiếu/lỗi */}
                  <ProductThumb src={item.productImage} />
                  <div>
                    {/* productName từ BillDetailDTO */}
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#1C1917" }}>{item.productName}</p>
                    <p style={{ margin: "3px 0 0", fontSize: 11, color: "#78716C" }}>
                      Số lượng: {item.quantity}
                    </p>
                  </div>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  {/* priceAtPurchase — giá thực tế đã trả (đã tính giảm giá) */}
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#C2700F" }}>
                    {fmt(item.priceAtPurchase)}
                  </p>
                  <p style={{ margin: "3px 0 0", fontSize: 11, color: "#78716C" }}>
                    × {item.quantity} = {fmt((item.priceAtPurchase ?? 0) * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Tổng tiền — totalMoney từ BillDTO */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
            padding: "14px 16px", background: "#FEF3E2", borderRadius: 10,
            border: "1px solid #FDE8C8" }}>
            <span style={{ fontWeight: 700, fontSize: 14, color: "#1C1917" }}>Tổng thanh toán</span>
            <span style={{ fontWeight: 800, fontSize: 18, color: "#C2700F" }}>
              {fmt(order.totalMoney)}
            </span>
          </div>
        </div>

        <div className="pf-modal__footer">
          <button className="pf-btn pf-btn--ghost" onClick={onClose}>Đóng</button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   PANEL: Đơn hàng
   BillDTO: { billId, userId, addressId, detailAddress, time, status, totalMoney, items[] }
   BillDetailDTO: { productId, productName, quantity, priceAtPurchase, productImage }
════════════════════════════════════════════════════════ */
function PanelOrders({ userId }) {
  const navigate = useNavigate();
  const [orders,      setOrders]      = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [activeTab,   setActiveTab]   = useState("all");
  const [detailOrder, setDetailOrder] = useState(null);
  const [reviewItems, setReviewItems] = useState(null);
  const [reviewBillId, setReviewBillId] = useState(null);

  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    // GET /api/bills/user/:userId → BillDTO[]
    getBillsByUser(userId)
      .then((raw) => { const l = raw?.data ?? raw ?? []; setOrders(Array.isArray(l) ? l : []); })
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [userId]);

  const handleCancel = async (billId) => {
    if (!window.confirm("Bạn có chắc muốn hủy đơn hàng này?")) return;
    try {
      // PUT /api/bills/:id/status  { status: "CANCELLED" }
      await updateBillStatus(billId, "CANCELLED");
      setOrders((prev) => prev.map((o) => o.billId === billId ? { ...o, status: "CANCELLED" } : o));
      // Cập nhật luôn order đang xem chi tiết nếu đang mở
      setDetailOrder((prev) => prev?.billId === billId ? { ...prev, status: "CANCELLED" } : prev);
    } catch (err) { alert("Hủy đơn thất bại: " + err.message); }
  };

  const filtered = activeTab === "all"
    ? orders
    : orders.filter((o) => normalizeStatus(o.status) === activeTab);

  if (loading) return <div className="pf-panel"><p style={{ padding: 40, textAlign: "center", color: "#78716C" }}>Đang tải...</p></div>;

  return (
    <div className="pf-panel">
      <div className="pf-panel__header">
        <div>
          <h2 className="pf-panel__title">Đơn hàng của tôi</h2>
          <p className="pf-panel__sub">{orders.length} đơn hàng</p>
        </div>
      </div>

      <div className="pf-order-tabs">
        {ORDER_TABS.map((t) => {
          const count = t.id === "all" ? orders.length : orders.filter((o) => normalizeStatus(o.status) === t.id).length;
          return (
            <button key={t.id}
              className={`pf-order-tab ${activeTab === t.id ? "pf-order-tab--active" : ""}`}
              onClick={() => setActiveTab(t.id)}>
              {t.label}
              {count > 0 && <span className={`pf-order-tab__count ${activeTab === t.id ? "active" : ""}`}>{count}</span>}
            </button>
          );
        })}
      </div>

      <div className="pf-order-list">
        {filtered.length === 0 ? (
          <div className="pf-order-empty"><span>📭</span><p>Không có đơn hàng nào</p></div>
        ) : filtered.map((order) => {
          const st    = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.PENDING;
          const items = order.items ?? [];
          return (
            <div key={order.billId} className="pf-order-card">
              <div className="pf-order-card__header">
                <div className="pf-order-card__meta">
                  <span className="pf-order-card__id">#{order.billId}</span>
                  <span className="pf-order-card__date">
                    📅 {order.time ? new Date(order.time).toLocaleDateString("vi-VN") : "—"}
                  </span>
                </div>
                <span className="pf-order-status-badge"
                  style={{ color: st.color, background: st.bg, borderColor: st.border }}>
                  {st.icon} {st.label}
                </span>
              </div>

              {order.detailAddress && (
                <p style={{ fontSize: 12, color: "#78716C", margin: "8px 0 4px", padding: "0 4px" }}>
                  📍 {order.detailAddress}
                </p>
              )}

              {/* Product thumbnails */}
              <div className="pf-order-card__items">
                {items.slice(0, 3).map((item, i) => (
                  <div key={i} className="pf-order-item">
                    <div className="pf-order-item__img-wrap" style={{
                      background: "#f5f0e8", display: "flex",
                      alignItems: "center", justifyContent: "center",
                      fontSize: 20, borderRadius: 8, position: "relative", overflow: "hidden",
                    }}>
                      {item.productImage
                        ? <img src={item.productImage} alt={item.productName}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        : "📖"}
                      {item.quantity > 1 && (
                        <span className="pf-order-item__qty">×{item.quantity}</span>
                      )}
                    </div>
                    <p className="pf-order-item__name">{item.productName}</p>
                  </div>
                ))}
                {items.length > 3 && (
                  <div className="pf-order-item pf-order-item--more">+{items.length - 3}</div>
                )}
              </div>

              <div className="pf-order-card__footer">
                {/* totalMoney từ BillDTO — hiển thị đúng tổng tiền */}
                <div className="pf-order-card__total">
                  <span>Tổng tiền:</span>
                  <span className="pf-order-card__total-amt">{fmt(order.totalMoney)}</span>
                </div>
                <div className="pf-order-card__btns">
                  {normalizeStatus(order.status) === "PENDING" && (
                    <button className="pf-btn pf-btn--danger pf-btn--sm"
                      onClick={() => handleCancel(order.billId)}>Hủy đơn</button>
                  )}
                  {order.status === "DELIVERED" && (
  <button
    className="pf-btn pf-btn--outline pf-btn--sm"
    onClick={() => {

      // Nếu chỉ có 1 sản phẩm
      if (order.items.length === 1) {

  const productId = order.items[0].productId;

  navigate(`/product/${productId}`, {
    state: {
      allowReview: true,
      billId: order.billId
    }
  });
}

      // Nếu nhiều sản phẩm -> hiện popup
      else {

        setReviewItems(order.items);
        setReviewBillId(order.billId);
      }
    }}
  >
    ⭐ Đánh giá
  </button>
)}
                  <button className="pf-btn pf-btn--ghost pf-btn--sm"
                    onClick={() => setDetailOrder(order)}>Xem chi tiết</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {detailOrder && (
        <OrderDetailModal order={detailOrder} onClose={() => setDetailOrder(null)} />
      )}
      {reviewItems && (
  <div
    className="pf-modal-overlay"
    onClick={() => setReviewItems(null)}
  >
    <div
      className="pf-modal"
      style={{ maxWidth: 500 }}
      onClick={(e) => e.stopPropagation()}
    >

      <div className="pf-modal__header">
        <h3>Chọn sản phẩm để đánh giá</h3>

        <button
          className="pf-modal__close"
          onClick={() => setReviewItems(null)}
        >
          ✕
        </button>
      </div>

      <div
        className="pf-modal__body"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {reviewItems.map((item, index) => (

          <div
            key={index}
            style={{
              border: "1px solid #E8DECE",
              borderRadius: 10,
              padding: 14,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <ProductThumb src={item.productImage} w={40} h={56} />
              <div>
                <p
                  style={{
                    margin: 0,
                    fontWeight: 700,
                    fontSize: 14,
                  }}
                >
                  {item.productName}
                </p>

                <p
                  style={{
                    margin: "4px 0 0",
                    fontSize: 12,
                    color: "#78716C",
                  }}
                >
                  Số lượng: {item.quantity}
                </p>
              </div>
            </div>

            <button
              className="pf-btn pf-btn--outline pf-btn--sm"
              onClick={() => {

  navigate(`/product/${item.productId}`, {
    state: {
      allowReview: true,
      billId: reviewBillId
    }
  });
setReviewItems(null);
}}
            >
              Chọn
            </button>

          </div>
        ))}
      </div>

    </div>
  </div>
)}
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════════════════════ */
const Profile = () => {
  const [activeMenu, setActiveMenu] = useState("info");
  const [user,       setUser]       = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [authError,  setAuthError]  = useState(null);

  useEffect(() => {
    const token  = localStorage.getItem("token");
    const userId = getStoredId();
    if (!token)  { setAuthError("Bạn chưa đăng nhập."); setLoading(false); return; }
    if (!userId) { setAuthError("Không tìm thấy thông tin phiên đăng nhập. Vui lòng đăng nhập lại."); setLoading(false); return; }

    // GET /api/users/:id → UserDTO: { id, username, email, role }
    getUserById(userId)
      .then((raw) => {
        const u = raw?.data ?? raw;
        setUser({ id: u.id, username: u.username ?? "", email: u.email ?? "", role: u.role ?? "USER" });
      })
      .catch(() => setUser({
        id: userId,
        username: localStorage.getItem("username") ?? "Người dùng",
        email: "", role: localStorage.getItem("role") ?? "USER",
      }))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    ["token","userId","username","role"].forEach((k) => localStorage.removeItem(k));
    window.location.href = "/login";
  };

  if (authError) return (
    <>
      <Header />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center",
        justifyContent: "center", minHeight: "60vh", gap: 16 }}>
        <div style={{ fontSize: 48 }}>🔐</div>
        <p style={{ color: "#78716C", fontSize: 15 }}>{authError}</p>
        <a href="/login" style={{ background: "#C2700F", color: "#fff",
          padding: "10px 28px", borderRadius: 10, textDecoration: "none", fontWeight: 700 }}>
          Đăng nhập
        </a>
      </div>
      <Footer />
    </>
  );

  if (loading || !user) return (
    <>
      <Header />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
        <p style={{ color: "#78716C" }}>Đang tải thông tin...</p>
      </div>
      <Footer />
    </>
  );

  return (
    <>
      <Header />
      <div className="pf-page">
        <aside className="pf-sidebar">
          <div className="pf-sidebar__user">
            <img src={`https://i.pravatar.cc/150?u=${user.username}`} alt="avatar" className="pf-sidebar__avatar" />
            <div className="pf-sidebar__user-info">
              <p className="pf-sidebar__name">{user.username}</p>
              <p className="pf-sidebar__email">{user.email || "—"}</p>
            </div>
          </div>
          <nav className="pf-sidebar__nav">
            {MENU.map((item) => (
              <button key={item.id}
                className={`pf-sidebar__link ${activeMenu === item.id ? "pf-sidebar__link--active" : ""}`}
                onClick={() => setActiveMenu(item.id)}>
                <span className="pf-sidebar__link-icon">{item.icon}</span>
                <span>{item.label}</span>
                {activeMenu === item.id && <span className="pf-sidebar__link-arrow">›</span>}
              </button>
            ))}
          </nav>
          <button className="pf-sidebar__logout" onClick={handleLogout}>🚪 Đăng xuất</button>
        </aside>

        <main className="pf-main">
          {activeMenu === "info"    && <PanelInfo    user={user} setUser={setUser} />}
          {activeMenu === "address" && <PanelAddress userId={user.id} />}
          {activeMenu === "orders"  && <PanelOrders  userId={user.id} />}
        </main>
      </div>
      <Footer />
    </>
  );
};

export default Profile;