import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../../context/CartContext";
import Header from "../../../components/common/Header";
import Footer from "../../../components/common/Footer";
import "../../../styles/cart.css";

/*
  CartItemDTO từ backend:
  { productId, productName, price, salePrice, quantity, total, image }
*/

const VALID_COUPONS = {
  SACH10:  { type: "percent", value: 10,    label: "Giảm 10%"     },
  WELCOME: { type: "percent", value: 15,    label: "Giảm 15%"     },
  SAVE20K: { type: "fixed",   value: 20000, label: "Giảm 20.000đ" },
};

const fmt = (n) => Number(n ?? 0).toLocaleString("vi-VN") + "đ";

const Cart = () => {
  const navigate = useNavigate();
  const { cart, loading, updateItem, removeCartItem } = useCart();

  const [note,          setNote]          = useState("");
  const [couponInput,   setCouponInput]   = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError,   setCouponError]   = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");
  const [removingId,    setRemovingId]    = useState(null);
  const [updatingId,    setUpdatingId]    = useState(null);

  const items = cart?.items ?? [];

  /* ── Cập nhật số lượng ── */
  const handleUpdateQty = async (productId, newQty) => {
    if (newQty < 1) return;
    setUpdatingId(productId);
    try { await updateItem(productId, newQty); }
    catch (err) { alert(err.message); }
    finally { setUpdatingId(null); }
  };

  /* ── Xóa SP ── */
  const handleRemove = async (productId) => {
    setRemovingId(productId);
    try { await removeCartItem(productId); }
    catch (err) { alert(err.message); }
    finally { setRemovingId(null); }
  };

  /* ── Tính tiền dùng item.total từ backend (đã tính salePrice) ── */
  const subtotal = items.reduce((sum, i) => sum + (i.total ?? 0), 0);
  const SHIPPING_THRESHOLD = 300000;
  const shippingFee = subtotal >= SHIPPING_THRESHOLD ? 0 : 30000;

  const discountAmount = (() => {
    if (!appliedCoupon) return 0;
    return appliedCoupon.type === "percent"
      ? Math.round(subtotal * appliedCoupon.value / 100)
      : appliedCoupon.value;
  })();

  const total = subtotal + shippingFee - discountAmount;

  /* ── Mã giảm giá ── */
  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    setCouponError(""); setCouponSuccess("");
    if (!code) { setCouponError("Vui lòng nhập mã."); return; }
    const coupon = VALID_COUPONS[code];
    if (!coupon) { setCouponError("Mã không hợp lệ hoặc đã hết hạn."); return; }
    setAppliedCoupon({ code, ...coupon });
    setCouponSuccess(`Áp dụng thành công: ${coupon.label}!`);
    setCouponInput("");
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponSuccess(""); setCouponError("");
  };

  /* ── Chuyển sang Checkout ──
     ✅ FIX: truyền đủ image + dùng total từ backend
  ── */
  const handleCheckout = () => {
    navigate("/checkout", {
      state: {
        cartItems: items.map(i => ({
          id:        i.productId,
          name:      i.productName,
          price:     i.salePrice ?? i.price, // giá thực tế (đã tính KM)
          quantity:  i.quantity,
          image:     i.image ?? null,        // ✅ truyền ảnh
          total:     i.total,
          fromCart: true
        })),
        note,
        discount:     discountAmount,
        shippingFee,
        total,
        fromCart: true, // ✅ đánh dấu nguồn từ giỏ hàng → Checkout sẽ clearAll sau khi đặt
      },
    });
  };

  if (loading) return (
    <>
      <Header />
      <div style={{ display:"flex", alignItems:"center", justifyContent:"center",
        minHeight:"60vh", color:"var(--h-muted,#78716C)" }}>
        Đang tải giỏ hàng...
      </div>
      <Footer />
    </>
  );

  return (
    <>
      <Header />
      <div className="cart-page">
        <div className="cart-heading">
          <h2 className="cart-heading__title">Giỏ hàng của bạn</h2>
          <span className="cart-heading__count">{items.length} sản phẩm</span>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty__icon">🛒</div>
            <p className="cart-empty__text">Giỏ hàng đang trống</p>
            <p className="cart-empty__sub">Hãy thêm sách bạn yêu thích vào giỏ!</p>
            <button className="cart-empty__btn" onClick={() => navigate("/shop")}>
              Tiếp tục mua sắm
            </button>
          </div>
        ) : (
          <div className="cart-layout">

            {/* ── Cột trái ── */}
            <div className="cart-left">
              {shippingFee > 0 ? (
                <div className="cart-ship-notice">
                  🚚 Mua thêm <strong>{fmt(SHIPPING_THRESHOLD - subtotal)}</strong>{" "}
                  để được <strong>miễn phí vận chuyển</strong>!
                  <div className="cart-ship-bar">
                    <div className="cart-ship-bar__fill"
                      style={{ width:`${Math.min((subtotal/SHIPPING_THRESHOLD)*100,100)}%` }} />
                  </div>
                </div>
              ) : (
                <div className="cart-ship-notice cart-ship-notice--done">
                  🎉 Bạn được <strong>miễn phí vận chuyển</strong> cho đơn này!
                </div>
              )}

              <div className="cart-list">
                {items.map((item) => {
                  const isRemoving = removingId === item.productId;
                  const isUpdating = updatingId === item.productId;
                  const hasSale    = item.salePrice != null && item.salePrice < item.price;

                  return (
                    <div key={item.productId}
                      className={`cart-item ${isRemoving ? "cart-item--removing" : ""}`}
                      style={{ opacity: isUpdating ? 0.6 : 1, transition:"opacity .2s" }}>

                      {/* ── Ảnh (image từ CartItemDTO) ── */}
                      <div className="cart-item__img-wrap" style={{
                        background:"#f5f0e8", display:"flex",
                        alignItems:"center", justifyContent:"center",
                        borderRadius:8, minWidth:72, height:96, overflow:"hidden",
                        flexShrink:0,
                      }}>
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.productName}
                            style={{ width:"100%", height:"100%", objectFit:"cover" }}
                            onError={e => {
                              e.target.style.display = "none";
                              e.target.parentElement.innerHTML = "<span style='font-size:28px'>📖</span>";
                            }}
                          />
                        ) : (
                          <span style={{ fontSize:28 }}>📖</span>
                        )}
                      </div>

                      {/* ── Thông tin ── */}
                      <div className="cart-item__body">
                        <p className="cart-item__name">{item.productName}</p>
                        <div className="cart-item__row">
                          {/* Số lượng */}
                          <div className="cart-qty">
                            <button className="cart-qty__btn"
                              onClick={() => handleUpdateQty(item.productId, item.quantity - 1)}
                              disabled={item.quantity <= 1 || isUpdating}>−</button>
                            <span className="cart-qty__val">{item.quantity}</span>
                            <button className="cart-qty__btn"
                              onClick={() => handleUpdateQty(item.productId, item.quantity + 1)}
                              disabled={isUpdating}>+</button>
                          </div>

                          {/* Giá */}
                          <div className="cart-item__prices">
                            {hasSale ? (
                              <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:2 }}>
                                <span className="cart-item__unit" style={{ color:"#DC2626" }}>
                                  {fmt(item.salePrice)} / cuốn
                                </span>
                                <span style={{
                                  fontSize:11, color:"var(--h-muted,#78716C)",
                                  textDecoration:"line-through",
                                }}>
                                  {fmt(item.price)}
                                </span>
                              </div>
                            ) : (
                              <span className="cart-item__unit">
                                {fmt(item.price)} / cuốn
                              </span>
                            )}
                            {/* Thành tiền — item.total từ backend đã đúng */}
                            <span className="cart-item__subtotal">{fmt(item.total)}</span>
                          </div>
                        </div>
                      </div>

                      <button className="cart-item__remove"
                        onClick={() => handleRemove(item.productId)}
                        disabled={isRemoving} aria-label="Xóa">✕</button>
                    </div>
                  );
                })}
              </div>

              <div className="cart-note">
                <label className="cart-note__label" htmlFor="cart-note">📝 Ghi chú đơn hàng</label>
                <textarea id="cart-note" className="cart-note__input"
                  placeholder="Ví dụ: Giao giờ hành chính, để trước cửa..."
                  rows={3} value={note} onChange={e => setNote(e.target.value)} />
              </div>

              <button className="cart-back" onClick={() => navigate("/shop")}>
                ← Tiếp tục mua sắm
              </button>
            </div>

            {/* ── Cột phải ── */}
            <aside className="cart-summary">
              <h3 className="cart-summary__title">Tóm tắt đơn hàng</h3>
              <div className="cart-summary__lines">
                <div className="cart-summary__line">
                  <span>Tạm tính ({items.reduce((s,i)=>s+i.quantity,0)} sản phẩm)</span>
                  <span>{fmt(subtotal)}</span>
                </div>
                <div className="cart-summary__line">
                  <span>Phí vận chuyển</span>
                  <span className={shippingFee===0 ? "cart-summary__free" : ""}>
                    {shippingFee === 0 ? "Miễn phí" : fmt(shippingFee)}
                  </span>
                </div>
                {appliedCoupon && (
                  <div className="cart-summary__line cart-summary__line--discount">
                    <span>Giảm giá ({appliedCoupon.code})</span>
                    <span>−{fmt(discountAmount)}</span>
                  </div>
                )}
              </div>

              <div className="cart-coupon">
                <p className="cart-coupon__label">🎟 Mã giảm giá</p>
                {appliedCoupon ? (
                  <div className="cart-coupon__applied">
                    <span className="cart-coupon__tag">✓ {appliedCoupon.code} — {appliedCoupon.label}</span>
                    <button className="cart-coupon__remove" onClick={removeCoupon}>✕</button>
                  </div>
                ) : (
                  <div className="cart-coupon__row">
                    <input className="cart-coupon__input" placeholder="Nhập mã tại đây..."
                      value={couponInput}
                      onChange={e => { setCouponInput(e.target.value); setCouponError(""); }}
                      onKeyDown={e => e.key==="Enter" && applyCoupon()} />
                    <button className="cart-coupon__btn" onClick={applyCoupon}>Áp dụng</button>
                  </div>
                )}
                {couponError   && <p className="cart-coupon__msg cart-coupon__msg--err">{couponError}</p>}
                {couponSuccess && <p className="cart-coupon__msg cart-coupon__msg--ok">{couponSuccess}</p>}
                <p className="cart-coupon__hint">
                  Thử:{" "}
                  {["SACH10","WELCOME","SAVE20K"].map(c => (
                    <button key={c} onClick={() => setCouponInput(c)} className="cart-coupon__demo">{c}</button>
                  ))}
                </p>
              </div>

              <div className="cart-summary__total">
                <span>Tổng cộng</span>
                <span className="cart-summary__total-amt">{fmt(total)}</span>
              </div>

              <button className="cart-checkout-btn" onClick={handleCheckout}>
                Thanh toán →
              </button>

              <div className="cart-trust">
                {["🔒 Thanh toán an toàn","↩️ Đổi trả 30 ngày","✅ Sách chính hãng"].map(b => (
                  <span key={b} className="cart-trust__badge">{b}</span>
                ))}
              </div>
            </aside>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default Cart;