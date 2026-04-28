import { useState, useEffect } from "react";
import { ConfirmDelete, SearchBar } from "./adminUtils";
import {
  getAllPromotions,
  createPromotion,
  updatePromotion,
  deletePromotion,
  applyPromotion,
  searchProducts,
} from "../../api/promotionApi";

const fmtDate  = (d) => d ? String(d).split("T")[0] : "—";
const fmtPrice = (n) => n ? Number(n).toLocaleString("vi-VN") + "đ" : "—";

const getStatus = (start, end) => {
  const now = new Date(), s = new Date(start), e = new Date(end);
  if (!start && !end) return { label: "Không giới hạn", cls: "gray"  };
  if (now < s)        return { label: "Sắp diễn ra",    cls: "blue"  };
  if (now > e)        return { label: "Hết hạn",         cls: "red"   };
  return                     { label: "Đang hoạt động",  cls: "green" };
};

/* ════════════════════════════════════════════════════════
   PRODUCT DETAIL PANEL — hiện khi click vào 1 promotion
════════════════════════════════════════════════════════ */
const ProductPanel = ({ promotion, onClose }) => {
  if (!promotion) return null;
  const products = promotion.products ?? [];
  const st = getStatus(promotion.startDate, promotion.endDate);

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)",
          zIndex: 200, transition: "opacity .2s",
        }}
      />
      {/* Drawer từ phải */}
      <div style={{
        position: "fixed", top: 0, right: 0, bottom: 0, width: 420,
        background: "var(--a-surface, #fff)",
        boxShadow: "-4px 0 32px rgba(0,0,0,0.15)",
        zIndex: 201, display: "flex", flexDirection: "column",
        animation: "slideInRight .2s ease",
      }}>
        <style>{`
          @keyframes slideInRight {
            from { transform: translateX(60px); opacity: 0; }
            to   { transform: translateX(0);    opacity: 1; }
          }
        `}</style>

        {/* Header */}
        <div style={{
          padding: "20px 24px 16px",
          borderBottom: "1px solid var(--a-border)",
          display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12,
        }}>
          <div>
            <div style={{ fontSize: 12, color: "var(--a-text3)", marginBottom: 4 }}>
              #{promotion.promotionId}
            </div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "var(--a-text)", lineHeight: 1.3 }}>
              {promotion.promotionName}
            </h3>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
              <span className={`adm-badge adm-badge--${st.cls}`}>{st.label}</span>
              {promotion.startDate && (
                <span style={{ fontSize: 11, color: "var(--a-text3)" }}>
                  📅 {fmtDate(promotion.startDate)} → {fmtDate(promotion.endDate)}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "var(--a-surface2)", border: "none", borderRadius: 8,
              width: 32, height: 32, cursor: "pointer", fontSize: 16,
              color: "var(--a-text3)", flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >✕</button>
        </div>

        {/* Summary bar */}
        <div style={{
          padding: "12px 24px",
          background: "var(--a-surface2)",
          borderBottom: "1px solid var(--a-border)",
          display: "flex", gap: 20,
        }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: "var(--a-amber)" }}>{products.length}</div>
            <div style={{ fontSize: 11, color: "var(--a-text3)" }}>Sản phẩm</div>
          </div>
        </div>

        {/* Product list */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px" }}>
          {products.length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 0", color: "var(--a-text3)" }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>🏷️</div>
              <p style={{ margin: 0, fontSize: 14 }}>Chưa có sản phẩm nào được áp dụng</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {products.map((p, i) => (
                <div key={p.productId ?? i} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "12px 14px",
                  background: "var(--a-surface2)",
                  border: "1px solid var(--a-border)",
                  borderRadius: 10,
                }}>
                  {/* Index */}
                  <div style={{
                    width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                    background: "var(--a-amber-pale)", color: "var(--a-amber)",
                    fontSize: 11, fontWeight: 800,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>{i + 1}</div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontWeight: 600, fontSize: 13, color: "var(--a-text)",
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>
                      {p.productName}
                    </div>
                    <div style={{ fontSize: 11, color: "var(--a-text3)", marginTop: 3, display: "flex", gap: 8 }}>
                      {p.promotionPercent != null && (
                        <span style={{ color: "var(--a-green)", fontWeight: 700 }}>
                          -{p.promotionPercent}%
                        </span>
                      )}
                      {p.promotionPrice != null && (
                        <span style={{ color: "var(--a-green)", fontWeight: 700 }}>
                          -{fmtPrice(p.promotionPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Badge */}
                  {p.promotionPercent != null && (
                    <span className="adm-badge adm-badge--green" style={{ fontSize: 12, flexShrink: 0 }}>
                      -{p.promotionPercent}%
                    </span>
                  )}
                  {p.promotionPrice != null && (
                    <span className="adm-badge adm-badge--amber" style={{ fontSize: 12, flexShrink: 0 }}>
                      -{fmtPrice(p.promotionPrice)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

/* ════════════════════════════════════════════════════════
   CREATE MODAL
   Logic: check overlap TRƯỚC khi tạo promotion
   - Bước 2: chọn sp + check overlap realtime
   - Chỉ cho submit khi không còn sp nào bị trùng
════════════════════════════════════════════════════════ */
const CreateModal = ({ onClose, onCreated, existingPromotions }) => {
  const [form, setForm] = useState({
    promotionName: "",
    startDate:     "",
    endDate:       "",
    discountType:  "percent",
    discountValue: "",
  });

  const [step,      setStep]      = useState(1);
  const [keyword,   setKeyword]   = useState("");
  const [searching, setSearching] = useState(false);
  const [results,   setResults]   = useState([]);
  const [searched,  setSearched]  = useState(false);
  const [selected,  setSelected]  = useState([]); // { productId, productName, price, conflict? }
  const [saving,    setSaving]    = useState(false);
  const [errors,    setErrors]    = useState({});

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  /* ── Kiểm tra 1 productId có bị trùng thời gian không ──
     Dùng dữ liệu existingPromotions đã load (không cần gọi API thêm)
     Logic: tìm promotion khác đang áp dụng cho sản phẩm đó
     và thời gian overlap với [startDate, endDate] của form
  */
  const checkOverlap = (productId) => {
    if (!form.startDate || !form.endDate) return null; // Không giới hạn → không check
    const newStart = new Date(form.startDate);
    const newEnd   = new Date(form.endDate);

    for (const promo of existingPromotions) {
      if (!promo.startDate || !promo.endDate) continue; // bỏ qua KMai không giới hạn
      const pStart = new Date(promo.startDate);
      const pEnd   = new Date(promo.endDate);

      // Overlap nếu: newStart <= pEnd && newEnd >= pStart
      const isOverlap = newStart <= pEnd && newEnd >= pStart;
      if (!isOverlap) continue;

      const conflict = (promo.products ?? []).find(p => p.productId === productId);
      if (conflict) return promo.promotionName; // tên promotion đang trùng
    }
    return null;
  };

  /* ── Tìm sản phẩm ── */
  const handleSearch = async () => {
    if (!keyword.trim()) return;
    setSearching(true); setSearched(true);
    try {
      const data = await searchProducts(keyword.trim());
      const list = data?.content ?? data?.data?.content ?? (Array.isArray(data) ? data : []);
      setResults(list);
    } catch { setResults([]); }
    finally { setSearching(false); }
  };

  /* ── Toggle chọn sản phẩm + gắn cờ conflict ngay ── */
  const toggleProduct = (p) => {
    setSelected(prev => {
      const exists = prev.find(x => x.productId === p.productId);
      if (exists) return prev.filter(x => x.productId !== p.productId);
      const conflict = checkOverlap(p.productId);
      return [...prev, {
        productId:   p.productId,
        productName: p.productName,
        price:       p.price,
        conflict,    // tên promotion trùng, hoặc null
      }];
    });
  };

  /* ── Khi đổi ngày ở bước 1 → re-check tất cả sp đã chọn ── */
  const recheckSelected = (newForm) => {
    setSelected(prev => prev.map(p => ({
      ...p,
      conflict: (() => {
        if (!newForm.startDate || !newForm.endDate) return null;
        const newStart = new Date(newForm.startDate);
        const newEnd   = new Date(newForm.endDate);
        for (const promo of existingPromotions) {
          if (!promo.startDate || !promo.endDate) continue;
          const pStart = new Date(promo.startDate);
          const pEnd   = new Date(promo.endDate);
          if (newStart <= pEnd && newEnd >= pStart) {
            const cf = (promo.products ?? []).find(x => x.productId === p.productId);
            if (cf) return promo.promotionName;
          }
        }
        return null;
      })(),
    })));
  };

  const setFieldAndRecheck = (k, v) => {
    const newForm = { ...form, [k]: v };
    setForm(newForm);
    if (k === "startDate" || k === "endDate") recheckSelected(newForm);
  };

  const isSelected    = (p) => selected.some(x => x.productId === p.productId);
  const conflictCount = selected.filter(x => x.conflict).length;
  const canSubmit     = selected.length > 0 && conflictCount === 0;

  const previewPrice = (price) => {
    if (!form.discountValue || !price) return null;
    return form.discountType === "percent"
      ? price * (1 - +form.discountValue / 100)
      : Math.max(0, price - +form.discountValue);
  };

  const validateStep1 = () => {
    const e = {};
    if (!form.promotionName.trim())                                    e.promotionName = "Bắt buộc";
    if (!form.discountValue || +form.discountValue <= 0)               e.discountValue = "Nhập giá trị > 0";
    if (form.discountType === "percent" && +form.discountValue > 100)  e.discountValue = "Tối đa 100%";
    if (form.startDate && form.endDate && form.endDate < form.startDate)
                                                                       e.endDate       = "Ngày kết thúc phải sau ngày bắt đầu";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* ── Submit: check lần cuối → tạo → apply ── */
  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSaving(true); setErrors({});
    try {
      // POST /api/promotions
      const created     = await createPromotion({
        promotionName: form.promotionName.trim(),
        startDate:     form.startDate || null,
        endDate:       form.endDate   || null,
      });
      const promotionId = created?.promotionId ?? created?.data?.promotionId;
      if (!promotionId) throw new Error("Không lấy được promotionId");

      // POST /api/promotions/apply từng sản phẩm
      await Promise.all(
        selected.map(p =>
          applyPromotion({
            promotionId,
            productId:        p.productId,
            promotionPrice:   form.discountType === "price"   ? +form.discountValue : null,
            promotionPercent: form.discountType === "percent" ? +form.discountValue : null,
          })
        )
      );

      onCreated();
      onClose();
    } catch (err) {
      setErrors({ submit: err.message ?? "Tạo thất bại. Vui lòng thử lại." });
    } finally { setSaving(false); }
  };

  return (
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-modal adm-modal--lg" style={{ maxHeight: "92vh" }}
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="adm-modal__header">
          <div>
            <h3 className="adm-modal__title">➕ Tạo chương trình khuyến mãi</h3>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
              {[{ n: 1, label: "Thông tin" }, { n: 2, label: "Chọn sản phẩm" }].map((s, i) => (
                <div key={s.n} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{
                    width: 22, height: 22, borderRadius: "50%", fontSize: 11, fontWeight: 700,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: step >= s.n ? "var(--a-amber)" : "var(--a-surface2)",
                    color:      step >= s.n ? "#fff" : "var(--a-text3)",
                    border: `1.5px solid ${step >= s.n ? "var(--a-amber)" : "var(--a-border)"}`,
                    transition: "all .2s",
                  }}>{s.n}</div>
                  <span style={{ fontSize: 11, fontWeight: step === s.n ? 700 : 400,
                    color: step === s.n ? "var(--a-amber)" : "var(--a-text3)" }}>
                    {s.label}
                  </span>
                  {i < 1 && <div style={{ width: 24, height: 1, background: "var(--a-border)" }} />}
                </div>
              ))}
            </div>
          </div>
          <button className="adm-modal__close" onClick={onClose}>✕</button>
        </div>

        <div className="adm-modal__body">

          {/* ── Bước 1: Thông tin ── */}
          {step === 1 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="adm-field">
                <label className="adm-field__label">Tên chương trình *</label>
                <input className="adm-field__input" autoFocus
                  placeholder="VD: Giảm giá tháng 7, Sale hè 2025..."
                  value={form.promotionName}
                  onChange={e => setField("promotionName", e.target.value)} />
                {errors.promotionName && <span style={{ fontSize: 11, color: "var(--a-red)" }}>{errors.promotionName}</span>}
              </div>

              <div className="adm-form-grid">
                <div className="adm-field">
                  <label className="adm-field__label">Ngày bắt đầu</label>
                  <input type="date" className="adm-field__input"
                    value={form.startDate}
                    onChange={e => setFieldAndRecheck("startDate", e.target.value)} />
                </div>
                <div className="adm-field">
                  <label className="adm-field__label">Ngày kết thúc</label>
                  <input type="date" className="adm-field__input"
                    value={form.endDate}
                    onChange={e => setFieldAndRecheck("endDate", e.target.value)} />
                  {errors.endDate && <span style={{ fontSize: 11, color: "var(--a-red)" }}>{errors.endDate}</span>}
                </div>
              </div>

              <div className="adm-field">
                <label className="adm-field__label">Loại giảm giá *</label>
                <div style={{ display: "flex", gap: 10 }}>
                  {[
                    { val: "percent", icon: "📊", label: "Giảm theo %",          hint: "VD: 20 → giảm 20%" },
                    { val: "price",   icon: "💰", label: "Giảm số tiền cố định", hint: "VD: 50000 → giảm 50.000đ" },
                  ].map(opt => (
                    <div key={opt.val}
                      onClick={() => { setField("discountType", opt.val); setField("discountValue", ""); }}
                      style={{
                        flex: 1, padding: "14px 16px", borderRadius: 10, cursor: "pointer",
                        border: `2px solid ${form.discountType === opt.val ? "var(--a-amber)" : "var(--a-border)"}`,
                        background: form.discountType === opt.val ? "var(--a-amber-pale)" : "var(--a-surface2)",
                        transition: "all .15s",
                      }}>
                      <div style={{ fontSize: 20, marginBottom: 6 }}>{opt.icon}</div>
                      <div style={{ fontWeight: 700, fontSize: 13, color: "var(--a-text)", marginBottom: 3 }}>{opt.label}</div>
                      <div style={{ fontSize: 11, color: "var(--a-text3)" }}>{opt.hint}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="adm-field">
                <label className="adm-field__label">
                  {form.discountType === "percent" ? "Phần trăm giảm (%) *" : "Số tiền giảm (đ) *"}
                </label>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <input className="adm-field__input" type="number"
                    style={{ borderRadius: "var(--a-r-sm) 0 0 var(--a-r-sm)", borderRight: "none" }}
                    placeholder={form.discountType === "percent" ? "VD: 20" : "VD: 50000"}
                    min="1" max={form.discountType === "percent" ? 100 : undefined}
                    value={form.discountValue}
                    onChange={e => setField("discountValue", e.target.value)} />
                  <div style={{
                    padding: "9px 14px", background: "var(--a-surface2)",
                    border: "1.5px solid var(--a-border)",
                    borderRadius: "0 var(--a-r-sm) var(--a-r-sm) 0",
                    fontSize: 13, fontWeight: 700, color: "var(--a-amber)",
                  }}>
                    {form.discountType === "percent" ? "%" : "đ"}
                  </div>
                </div>
                {errors.discountValue && <span style={{ fontSize: 11, color: "var(--a-red)" }}>{errors.discountValue}</span>}
              </div>

              {form.discountValue && +form.discountValue > 0 && (
                <div style={{ background: "var(--a-green-pale)", border: "1px solid rgba(16,185,129,.25)",
                  borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "var(--a-green)", fontWeight: 600 }}>
                  {form.discountType === "percent"
                    ? `📊 Mỗi sản phẩm được giảm ${form.discountValue}% so với giá gốc`
                    : `💰 Mỗi sản phẩm được giảm ${fmtPrice(+form.discountValue)} so với giá gốc`}
                </div>
              )}
            </div>
          )}

          {/* ── Bước 2: Chọn sản phẩm ── */}
          {step === 2 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

              {/* Summary */}
              <div style={{ background: "var(--a-surface2)", border: "1px solid var(--a-border)",
                borderRadius: 10, padding: "12px 16px", display: "flex", gap: 12,
                flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ fontWeight: 700, fontSize: 13, color: "var(--a-text)" }}>{form.promotionName}</span>
                <span className={`adm-badge adm-badge--${form.discountType === "percent" ? "purple" : "amber"}`}>
                  {form.discountType === "percent" ? `-${form.discountValue}%` : `-${fmtPrice(+form.discountValue)}`}
                </span>
                {form.startDate && (
                  <span style={{ fontSize: 11, color: "var(--a-text3)" }}>
                    {form.startDate} → {form.endDate || "..."}
                  </span>
                )}
              </div>

              {/* Banner cảnh báo conflict */}
              {conflictCount > 0 && (
                <div style={{
                  padding: "12px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600,
                  background: "var(--a-red-pale)", color: "var(--a-red)",
                  border: "1px solid rgba(239,68,68,.3)", lineHeight: 1.6,
                }}>
                  ⚠️ {conflictCount} sản phẩm bị trùng thời gian với khuyến mãi khác.
                  Vui lòng bỏ chọn các sản phẩm bị trùng hoặc thay đổi thời gian trước khi tạo.
                </div>
              )}

              {/* Search */}
              <div className="adm-field">
                <label className="adm-field__label">🔍 Tìm sản phẩm để áp dụng</label>
                <div style={{ display: "flex", gap: 8 }}>
                  <input className="adm-field__input" autoFocus
                    placeholder="Nhập tên sách rồi nhấn Tìm hoặc Enter..."
                    value={keyword}
                    onChange={e => setKeyword(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleSearch()}
                    style={{ flex: 1 }} />
                  <button className="adm-btn adm-btn--primary"
                    onClick={handleSearch} disabled={searching} style={{ flexShrink: 0 }}>
                    {searching ? "..." : "🔍 Tìm"}
                  </button>
                </div>
              </div>

              {/* Kết quả tìm kiếm */}
              {searched && (
                <div style={{ border: "1px solid var(--a-border)", borderRadius: 10, overflow: "hidden" }}>
                  <div style={{ padding: "8px 14px", background: "var(--a-surface2)",
                    borderBottom: "1px solid var(--a-border)",
                    fontSize: 11, color: "var(--a-text3)", fontWeight: 600 }}>
                    {searching ? "Đang tìm..." : results.length === 0
                      ? "Không tìm thấy"
                      : `${results.length} kết quả — click để chọn`}
                  </div>
                  <div style={{ maxHeight: 240, overflowY: "auto" }}>
                    {results.map(p => {
                      const sel      = isSelected(p);
                      const after    = previewPrice(p.price);
                      const conflict = checkOverlap(p.productId);
                      return (
                        <div key={p.productId} onClick={() => toggleProduct(p)} style={{
                          display: "flex", alignItems: "center", gap: 12,
                          padding: "10px 14px", cursor: "pointer", transition: "background .12s",
                          background: sel
                            ? (conflict ? "rgba(239,68,68,.06)" : "var(--a-amber-pale)")
                            : "transparent",
                          borderBottom: "1px solid var(--a-border)",
                          opacity: (!sel && conflict) ? 0.65 : 1,
                        }}>
                          {/* Checkbox */}
                          <div style={{
                            width: 18, height: 18, borderRadius: 4, flexShrink: 0,
                            border: `2px solid ${sel ? (conflict ? "var(--a-red)" : "var(--a-amber)") : "var(--a-border)"}`,
                            background: sel ? (conflict ? "var(--a-red)" : "var(--a-amber)") : "transparent",
                            display: "flex", alignItems: "center", justifyContent: "center",
                          }}>
                            {sel && <span style={{ color: "#fff", fontSize: 10, fontWeight: 900 }}>✓</span>}
                          </div>
                          {/* Thumbnail */}
                          {p.images?.[0] && (
                            <img
                              src={typeof p.images[0] === "string" ? p.images[0] : p.images[0]?.imageUrl}
                              alt="" style={{ width: 30, height: 42, objectFit: "cover", borderRadius: 4, flexShrink: 0 }} />
                          )}
                          {/* Info */}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 600, fontSize: 13, color: "var(--a-text)",
                              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {p.productName}
                            </div>
                            <div style={{ fontSize: 11, color: "var(--a-text3)", display: "flex", gap: 8, marginTop: 2, flexWrap: "wrap" }}>
                              <span>Giá gốc: {fmtPrice(p.price)}</span>
                              {after !== null && !conflict && (
                                <span style={{ color: "var(--a-green)", fontWeight: 600 }}>→ {fmtPrice(after)}</span>
                              )}
                              {/* Hiển thị tên promotion trùng */}
                              {conflict && (
                                <span style={{ color: "var(--a-red)", fontWeight: 600 }}>
                                  ⚠️ Đã có KM: "{conflict}"
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Sản phẩm đã chọn */}
              {selected.length > 0 && (
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "var(--a-text)", marginBottom: 8 }}>
                    Đã chọn {selected.length} sản phẩm
                    {conflictCount > 0 && (
                      <span style={{ color: "var(--a-red)", marginLeft: 6 }}>
                        ({conflictCount} bị trùng ⚠️)
                      </span>
                    )}:
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {selected.map(p => (
                      <div key={p.productId} style={{
                        display: "flex", alignItems: "center", gap: 6,
                        padding: "4px 10px",
                        background: p.conflict ? "rgba(239,68,68,.08)" : "var(--a-amber-pale)",
                        border: `1px solid ${p.conflict ? "rgba(239,68,68,.3)" : "var(--a-amber-glow)"}`,
                        borderRadius: 20,
                        fontSize: 12, fontWeight: 600,
                        color: p.conflict ? "var(--a-red)" : "var(--a-amber)",
                      }}>
                        {p.conflict && "⚠️ "}
                        {p.productName}
                        <button onClick={(e) => { e.stopPropagation(); toggleProduct(p); }} style={{
                          background: "none", border: "none", cursor: "pointer",
                          color: p.conflict ? "var(--a-red)" : "var(--a-amber)",
                          fontSize: 13, padding: 0, lineHeight: 1,
                        }}>✕</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {errors.products && (
                <div style={{ fontSize: 12, color: "var(--a-red)", fontWeight: 600 }}>{errors.products}</div>
              )}
              {errors.submit && (
                <div style={{ padding: "12px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600,
                  background: "var(--a-red-pale)", color: "var(--a-red)",
                  border: "1px solid rgba(239,68,68,.3)", whiteSpace: "pre-line", lineHeight: 1.7 }}>
                  ⚠️ {errors.submit}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="adm-modal__footer">
          {step === 1 ? (
            <>
              <button className="adm-btn adm-btn--ghost" onClick={onClose}>Hủy</button>
              <button className="adm-btn adm-btn--primary"
                onClick={() => { if (validateStep1()) { setStep(2); setErrors({}); } }}>
                Tiếp theo →
              </button>
            </>
          ) : (
            <>
              <button className="adm-btn adm-btn--ghost"
                onClick={() => { setStep(1); setErrors({}); }}>← Quay lại</button>
              <button
                className="adm-btn adm-btn--primary"
                onClick={handleSubmit}
                disabled={saving || !canSubmit}
                title={!canSubmit && conflictCount > 0 ? "Còn sản phẩm bị trùng thời gian" : ""}
                style={{ opacity: canSubmit ? 1 : 0.5 }}
              >
                {saving
                  ? "Đang tạo..."
                  : conflictCount > 0
                    ? `⚠️ Còn ${conflictCount} sản phẩm bị trùng`
                    : `✅ Tạo & áp dụng cho ${selected.length} sản phẩm`}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   EDIT MODAL
════════════════════════════════════════════════════════ */
const EditModal = ({ promotion, onClose, onUpdated }) => {
  const [form, setForm] = useState({
    promotionName: promotion.promotionName ?? "",
    startDate:     promotion.startDate ? String(promotion.startDate).split("T")[0] : "",
    endDate:       promotion.endDate   ? String(promotion.endDate).split("T")[0]   : "",
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.promotionName.trim()) e.promotionName = "Bắt buộc";
    if (form.startDate && form.endDate && form.endDate < form.startDate)
      e.endDate = "Ngày kết thúc phải sau ngày bắt đầu";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await updatePromotion(promotion.promotionId, {
        promotionName: form.promotionName.trim(),
        startDate:     form.startDate || null,
        endDate:       form.endDate   || null,
      });
      onUpdated();
      onClose();
    } catch (err) {
      setErrors({ submit: err.message ?? "Cập nhật thất bại." });
    } finally { setSaving(false); }
  };

  return (
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-modal" onClick={e => e.stopPropagation()}>
        <div className="adm-modal__header">
          <h3 className="adm-modal__title">✏️ Chỉnh sửa khuyến mãi</h3>
          <button className="adm-modal__close" onClick={onClose}>✕</button>
        </div>
        <div className="adm-modal__body">
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="adm-field">
              <label className="adm-field__label">Tên chương trình *</label>
              <input className="adm-field__input" autoFocus
                value={form.promotionName}
                onChange={e => setField("promotionName", e.target.value)} />
              {errors.promotionName && <span style={{ fontSize: 11, color: "var(--a-red)" }}>{errors.promotionName}</span>}
            </div>
            <div className="adm-form-grid">
              <div className="adm-field">
                <label className="adm-field__label">Ngày bắt đầu</label>
                <input type="date" className="adm-field__input"
                  value={form.startDate} onChange={e => setField("startDate", e.target.value)} />
              </div>
              <div className="adm-field">
                <label className="adm-field__label">Ngày kết thúc</label>
                <input type="date" className="adm-field__input"
                  value={form.endDate} onChange={e => setField("endDate", e.target.value)} />
                {errors.endDate && <span style={{ fontSize: 11, color: "var(--a-red)" }}>{errors.endDate}</span>}
              </div>
            </div>

            {promotion.products?.length > 0 && (
              <div className="adm-field">
                <label className="adm-field__label">Sản phẩm đang áp dụng ({promotion.products.length})</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                  {promotion.products.map((p, i) => (
                    <span key={i} className="adm-badge adm-badge--gray" style={{ fontSize: 11 }}>
                      {p.productName}
                      {p.promotionPercent ? ` -${p.promotionPercent}%` : ""}
                      {p.promotionPrice   ? ` -${fmtPrice(p.promotionPrice)}` : ""}
                    </span>
                  ))}
                </div>
                <p style={{ fontSize: 11, color: "var(--a-text3)", marginTop: 6 }}>
                  ℹ️ Thay đổi ngày sẽ được kiểm tra trùng lịch với tất cả sản phẩm trên.
                </p>
              </div>
            )}

            {errors.submit && (
              <div style={{ padding: "12px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600,
                background: "var(--a-red-pale)", color: "var(--a-red)",
                border: "1px solid rgba(239,68,68,.3)", lineHeight: 1.7 }}>
                ⚠️ {errors.submit}
              </div>
            )}
          </div>
        </div>
        <div className="adm-modal__footer">
          <button className="adm-btn adm-btn--ghost" onClick={onClose}>Hủy</button>
          <button className="adm-btn adm-btn--primary" onClick={handleSave} disabled={saving}>
            {saving ? "Đang lưu..." : "💾 Lưu thay đổi"}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   MAIN
════════════════════════════════════════════════════════ */
const ManagePromotions = () => {
  const [list,       setList]       = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [editItem,   setEditItem]   = useState(null);
  const [delId,      setDelId]      = useState(null);
  const [panelItem,  setPanelItem]  = useState(null); // promotion đang xem SP

  useEffect(() => { fetchPromotions(); }, []);

  const fetchPromotions = async () => {
    setLoading(true);
    try {
      const data = await getAllPromotions();
      setList(Array.isArray(data) ? data : (data?.data ?? []));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleDelete = async () => {
    try {
      await deletePromotion(delId);
      if (panelItem?.promotionId === delId) setPanelItem(null);
      await fetchPromotions();
      setDelId(null);
    } catch (err) { alert("Xóa thất bại: " + err.message); }
  };

  const filtered = list.filter(p =>
    (p.promotionName ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const active   = list.filter(p => getStatus(p.startDate, p.endDate).cls === "green").length;
  const upcoming = list.filter(p => getStatus(p.startDate, p.endDate).cls === "blue").length;
  const expired  = list.filter(p => getStatus(p.startDate, p.endDate).cls === "red").length;

  return (
    <div className="adm-page">
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Khuyến mãi</h1>
          <p className="adm-page-sub">{list.length} chương trình</p>
        </div>
        <button className="adm-btn adm-btn--primary" onClick={() => setShowCreate(true)}>
          + Tạo khuyến mãi
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 24 }}>
        {[
          { icon: "✅", label: "Đang hoạt động", val: active,   cls: "green" },
          { icon: "⏳", label: "Sắp diễn ra",    val: upcoming, cls: "blue"  },
          { icon: "❌", label: "Hết hạn",         val: expired,  cls: "red"   },
        ].map(s => (
          <div key={s.label} className="adm-stat-card">
            <div className="adm-stat-card__icon"
              style={{ background: `var(--a-${s.cls}-pale)`, color: `var(--a-${s.cls})`, fontSize: 22 }}>
              {s.icon}
            </div>
            <div>
              <div className="adm-stat-card__val">{s.val}</div>
              <div className="adm-stat-card__label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="adm-card">
        <div className="adm-card__header">
          <h3 className="adm-card__title">Danh sách khuyến mãi</h3>
          <SearchBar value={search} onChange={setSearch} placeholder="Tìm theo tên..." />
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tên khuyến mãi</th>
                <th>Thời gian</th>
                <th>Sản phẩm</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: 48, color: "var(--a-text3)" }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 28 }}>⏳</span>Đang tải...
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="adm-empty"><span>🎁</span><p>Chưa có khuyến mãi nào</p></div>
                  </td>
                </tr>
              ) : filtered.map(p => {
                const st       = getStatus(p.startDate, p.endDate);
                const products = p.products ?? [];
                const isActive = panelItem?.promotionId === p.promotionId;

                return (
                  <tr
                    key={p.promotionId}
                    onClick={() => setPanelItem(isActive ? null : p)}
                    style={{
                      cursor: "pointer",
                      background: isActive ? "var(--a-amber-pale)" : undefined,
                      transition: "background .15s",
                    }}
                    title="Click để xem sản phẩm áp dụng"
                  >
                    <td className="mono">#{p.promotionId}</td>
                    <td style={{ fontWeight: 600, color: "var(--a-text)" }}>{p.promotionName}</td>
                    <td className="muted" style={{ fontSize: 12 }}>
                      <div>{fmtDate(p.startDate)}</div>
                      <div style={{ color: "var(--a-text3)" }}>→ {fmtDate(p.endDate)}</div>
                    </td>
                    <td>
                      <span className={`adm-badge adm-badge--${products.length > 0 ? "blue" : "gray"}`}>
                        {products.length} sản phẩm
                      </span>
                    </td>
                    <td>
                      <span className={`adm-badge adm-badge--${st.cls}`}>{st.label}</span>
                    </td>
                    <td onClick={e => e.stopPropagation()}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="adm-icon-btn adm-icon-btn--edit"
                          onClick={() => setEditItem(p)} title="Chỉnh sửa">✏️</button>
                        <button className="adm-icon-btn adm-icon-btn--del"
                          onClick={() => setDelId(p.promotionId)} title="Xóa">🗑️</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product detail panel (drawer) */}
      {panelItem && (
        <ProductPanel
          promotion={panelItem}
          onClose={() => setPanelItem(null)}
        />
      )}

      {showCreate && (
        <CreateModal
          onClose={() => setShowCreate(false)}
          onCreated={fetchPromotions}
          existingPromotions={list}
        />
      )}

      {editItem && (
        <EditModal
          promotion={editItem}
          onClose={() => setEditItem(null)}
          onUpdated={() => { fetchPromotions(); setEditItem(null); }}
        />
      )}

      {delId && (
        <ConfirmDelete
          name={list.find(p => p.promotionId === delId)?.promotionName}
          onClose={() => setDelId(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
};

export default ManagePromotions;