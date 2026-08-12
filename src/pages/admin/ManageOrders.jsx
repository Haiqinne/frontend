import { useState, useEffect } from "react";
import { SearchBar, Pagination } from "./adminUtils";
import { getAllBills, updateBillStatus } from "../../api/billApi";

/*
  BillDTO (đã cập nhật):
    billId, userId, addressId, detailAddress, time, status,
    totalMoney,           ← tổng tiền đã tính giảm giá
    items: BillDetailDTO[]

  BillDetailDTO:
    productId, productName, quantity,
    priceAtPurchase       ← giá tại thời điểm mua (đã tính KM)
*/

const fmt = (n) => Number(n ?? 0).toLocaleString("vi-VN") + "đ";

const STATUS_MAP = {
  PENDING:   { label: "Chờ xác nhận", cls: "amber",  icon: "⏳" },
  CONFIRMED: { label: "Đã xác nhận",  cls: "blue",   icon: "✅" },
  SHIPPING:  { label: "Đang giao",    cls: "purple",  icon: "🚚" },
  DELIVERED: { label: "Đã giao",      cls: "green",   icon: "📦" },
  CANCELLED: { label: "Đã hủy",       cls: "red",     icon: "❌" },
};

// Luồng chuyển trạng thái hợp lệ
const NEXT_STATUS = {
  PENDING:   "CONFIRMED",
  CONFIRMED: "SHIPPING",
  SHIPPING:  "DELIVERED",
};

// Đơn thanh toán QR có thể được backend trả về status khác/rỗng khi vừa
// tạo (trước khi webhook xác nhận) → coi như PENDING để vẫn hiện badge/icon
// và các bước xác nhận, giống hệt đơn COD.
const normalizeStatus = (status) => (STATUS_MAP[status] ? status : "PENDING");

const PER = 8;

/* ════════════════════════════════════════════════════════
   ORDER DETAIL MODAL
════════════════════════════════════════════════════════ */
function OrderDetailModal({ order, onClose, onUpdateStatus }) {
  const statusKey = normalizeStatus(order.status);
  const st    = STATUS_MAP[statusKey];
  const items = order.items ?? [];
  const next  = NEXT_STATUS[statusKey];
  const [updating, setUpdating] = useState(false);

  const handleUpdate = async (status) => {
    setUpdating(true);
    try {
      await onUpdateStatus(order.billId, status);
      onClose();
    } catch { /* error handled in parent */ }
    finally { setUpdating(false); }
  };

  return (
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-modal adm-modal--lg" style={{ maxHeight: "90vh" }}
        onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="adm-modal__header">
          <div>
            <h3 className="adm-modal__title">Chi tiết đơn #{order.billId}</h3>
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 6, flexWrap: "wrap" }}>
              <span className={`adm-badge adm-badge--${st?.cls}`}>{st?.icon} {st?.label}</span>
              <span style={{ fontSize: 12, color: "var(--a-text3)" }}>
                📅 {order.time ? new Date(order.time).toLocaleString("vi-VN") : "—"}
              </span>
              <span style={{ fontSize: 12, color: "var(--a-text3)" }}>
                👤 User #{order.userId}
              </span>
            </div>
          </div>
          <button className="adm-modal__close" onClick={onClose}>✕</button>
        </div>

        <div className="adm-modal__body" style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Địa chỉ giao hàng */}
          {order.detailAddress && (
            <div style={{ padding: "12px 16px", background: "var(--a-surface2)",
              border: "1px solid var(--a-border)", borderRadius: 10, fontSize: 13 }}>
              <span style={{ fontWeight: 700, color: "var(--a-text)", marginRight: 8 }}>📍 Giao đến:</span>
              <span style={{ color: "var(--a-text3)" }}>{order.detailAddress}</span>
            </div>
          )}

          {/* Danh sách sản phẩm */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: "var(--a-text3)",
              textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 10 }}>
              Sản phẩm ({items.length})
            </div>
            <div style={{ border: "1px solid var(--a-border)", borderRadius: 10, overflow: "hidden" }}>
              {items.map((item, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "12px 16px",
                  borderBottom: i < items.length - 1 ? "1px solid var(--a-border)" : "none",
                  background: i % 2 === 0 ? "transparent" : "var(--a-surface2)",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    {/* BillDetailDTO không có ảnh → dùng icon */}
                    <div style={{
                      width: 40, height: 56, background: "var(--a-amber-pale)",
                      borderRadius: 6, display: "flex", alignItems: "center",
                      justifyContent: "center", fontSize: 20, flexShrink: 0,
                    }}>📖</div>
                    <div>
                      {/* productName từ BillDetailDTO */}
                      <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: "var(--a-text)" }}>
                        {item.productName}
                      </p>
                      <p style={{ margin: "3px 0 0", fontSize: 12, color: "var(--a-text3)" }}>
                        Số lượng: <strong>{item.quantity}</strong>
                      </p>
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    {/* priceAtPurchase — giá thực tế đã trả tại lúc mua */}
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "var(--a-amber)" }}>
                      {fmt(item.priceAtPurchase)} / cuốn
                    </p>
                    <p style={{ margin: "3px 0 0", fontSize: 12, color: "var(--a-text3)" }}>
                      Thành tiền: <strong>{fmt((item.priceAtPurchase ?? 0) * item.quantity)}</strong>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tổng tiền — totalMoney từ BillDTO (đã tính giảm giá ở backend) */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            padding: "16px 18px", background: "var(--a-amber-pale)",
            border: "1px solid var(--a-amber-glow)", borderRadius: 10,
          }}>
            <div>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "var(--a-text)" }}>Tổng thanh toán</p>
              <p style={{ margin: "3px 0 0", fontSize: 11, color: "var(--a-text3)" }}>
                (đã tính khuyến mãi tại thời điểm đặt hàng)
              </p>
            </div>
            <span style={{ fontSize: 22, fontWeight: 800, color: "var(--a-amber)" }}>
              {fmt(order.totalMoney)}
            </span>
          </div>

          {/* Cập nhật trạng thái */}
          {statusKey !== "DELIVERED" && statusKey !== "CANCELLED" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "var(--a-text3)",
                textTransform: "uppercase", letterSpacing: "0.8px" }}>
                Cập nhật trạng thái
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {/* Nút tiến trình tiếp theo */}
                {next && (
                  <button
                    className="adm-btn adm-btn--primary"
                    onClick={() => handleUpdate(next)}
                    disabled={updating}
                    style={{ flex: 1 }}
                  >
                    {updating ? "Đang cập nhật..." : `${STATUS_MAP[next]?.icon} Chuyển sang: ${STATUS_MAP[next]?.label}`}
                  </button>
                )}
                {/* Nút hủy — chỉ hiện khi chưa giao */}
                {statusKey !== "SHIPPING" && statusKey !== "DELIVERED" && (
                  <button
                    className="adm-btn adm-btn--danger"
                    onClick={() => handleUpdate("CANCELLED")}
                    disabled={updating}
                  >
                    ❌ Hủy đơn
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="adm-modal__footer">
          <button className="adm-btn adm-btn--ghost" onClick={onClose}>Đóng</button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   MAIN: ManageOrders
════════════════════════════════════════════════════════ */
const ManageOrders = () => {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [filter,  setFilter]  = useState("all");
  const [detail,  setDetail]  = useState(null);
  const [page,    setPage]    = useState(1);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      // GET /api/bills → BillDTO[]
      const data = await getAllBills();
      const list = Array.isArray(data) ? data : (data?.data ?? []);
      setOrders(list);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, []);

  /* PUT /api/bills/:id/status */
  const handleUpdateStatus = async (billId, status) => {
    try {
      await updateBillStatus(billId, status);
      setOrders((prev) =>
        prev.map((o) => o.billId === billId ? { ...o, status } : o)
      );
      // cập nhật detail đang mở nếu có
      setDetail((prev) => prev?.billId === billId ? { ...prev, status } : prev);
    } catch (err) { alert("Cập nhật thất bại: " + err.message); }
  };

  /* Stats */
  const counts = Object.keys(STATUS_MAP).reduce((acc, k) => {
    acc[k] = orders.filter((o) => normalizeStatus(o.status) === k).length;
    return acc;
  }, {});

  /* Filter + search */
  const filtered = orders.filter((o) => {
    const q = search.toLowerCase();
    const matchQ = String(o.billId).includes(q)
      || String(o.userId).includes(q)
      || (o.detailAddress ?? "").toLowerCase().includes(q);
    const matchF = filter === "all" || normalizeStatus(o.status) === filter;
    return matchQ && matchF;
  });

  const paged = filtered.slice((page - 1) * PER, page * PER);

  return (
    <div className="adm-page">
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Đơn hàng</h1>
          <p className="adm-page-sub">{orders.length} đơn hàng</p>
        </div>
      </div>

      {/* Stats cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 12, marginBottom: 24 }}>
        {Object.entries(STATUS_MAP).map(([k, v]) => (
          <div key={k} className="adm-stat-card" style={{ cursor: "pointer" }}
            onClick={() => { setFilter(k); setPage(1); }}>
            <div className="adm-stat-card__icon"
              style={{ fontSize: 20, background: `var(--a-${v.cls}-pale)`, color: `var(--a-${v.cls})` }}>
              {v.icon}
            </div>
            <div>
              <div className="adm-stat-card__val">{counts[k] ?? 0}</div>
              <div className="adm-stat-card__label" style={{ fontSize: 11 }}>{v.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="adm-card">
        <div className="adm-card__header">
          <h3 className="adm-card__title">Danh sách đơn hàng</h3>
          <div className="adm-card__actions">
            <SearchBar
              value={search}
              onChange={(v) => { setSearch(v); setPage(1); }}
              placeholder="Tìm theo ID, địa chỉ..."
            />
            <select className="adm-select" value={filter}
              onChange={(e) => { setFilter(e.target.value); setPage(1); }}>
              <option value="all">Tất cả trạng thái</option>
              {Object.entries(STATUS_MAP).map(([k, v]) => (
                <option key={k} value={k}>{v.icon} {v.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>User</th>
                <th>Địa chỉ</th>
                <th>Sản phẩm</th>
                <th>Tổng tiền</th>
                <th>Ngày đặt</th>
                <th>Trạng thái</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: "center", padding: 48, color: "var(--a-text3)" }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 28 }}>⏳</span>Đang tải...
                    </div>
                  </td>
                </tr>
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className="adm-empty"><span>📦</span><p>Không có đơn hàng nào</p></div>
                  </td>
                </tr>
              ) : paged.map((o) => {
                const statusKey = normalizeStatus(o.status);
                const st    = STATUS_MAP[statusKey];
                const items = o.items ?? [];
                const next  = NEXT_STATUS[statusKey];
                return (
                  <tr key={o.billId}>
                    <td className="mono">#{o.billId}</td>
                    <td style={{ color: "var(--a-text3)", fontSize: 12 }}>User #{o.userId}</td>
                    <td style={{ fontSize: 12, color: "var(--a-text3)", maxWidth: 160,
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {o.detailAddress || "—"}
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <span className="adm-badge adm-badge--gray">{items.length} cuốn</span>
                    </td>
                    {/* totalMoney — hiển thị đúng tổng từ BillDTO */}
                    <td style={{ fontWeight: 700, color: "var(--a-amber)" }}>
                      {fmt(o.totalMoney)}
                    </td>
                    <td style={{ fontSize: 12, color: "var(--a-text3)" }}>
                      {o.time ? new Date(o.time).toLocaleDateString("vi-VN") : "—"}
                    </td>
                    <td>
                      <span className={`adm-badge adm-badge--${st?.cls}`}>
                        {st?.icon} {st?.label}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        {/* Nút xem chi tiết */}
                        <button className="adm-icon-btn" onClick={() => setDetail(o)} title="Xem chi tiết">
                          👁
                        </button>
                        {/* Quick action: chuyển trạng thái tiếp theo */}
                        {next && (
                          <button
                            className="adm-btn adm-btn--xs adm-btn--primary"
                            onClick={() => handleUpdateStatus(o.billId, next)}
                            title={`Chuyển sang: ${STATUS_MAP[next]?.label}`}
                            style={{ fontSize: 11, padding: "3px 8px" }}
                          >
                            {STATUS_MAP[next]?.icon}
                          </button>
                        )}
                        {/* Quick action: hủy đơn (chỉ PENDING, CONFIRMED) */}
                        {(statusKey === "PENDING" || statusKey === "CONFIRMED") && (
                          <button
                            className="adm-icon-btn adm-icon-btn--del"
                            onClick={() => {
                              if (window.confirm(`Hủy đơn #${o.billId}?`))
                                handleUpdateStatus(o.billId, "CANCELLED");
                            }}
                            title="Hủy đơn"
                          >❌</button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <Pagination page={page} total={filtered.length} perPage={PER} onChange={setPage} />
      </div>

      {/* Detail modal */}
      {detail && (
        <OrderDetailModal
          order={detail}
          onClose={() => setDetail(null)}
          onUpdateStatus={handleUpdateStatus}
        />
      )}
    </div>
  );
};

export default ManageOrders;