import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation }     from "react-router-dom";
import Header from "../components/common/Header";
import Footer from "../components/common/Footer";
import { getAddressByUser, createAddress } from "../api/addressApi";
import { createBill }                       from "../api/billApi";
import { useCart }                          from "../context/CartContext";

const fmt = (n) => Number(n ?? 0).toLocaleString("vi-VN") + "đ";

const getStoredUserId = () => {
  const id = localStorage.getItem("userId");
  return id ? Number(id) : null;
};

const Checkout = () => {
  const navigate       = useNavigate();
  const location       = useLocation();
  const { cart, clearAll } = useCart();

  /* ── Resolve items ── */
  const state = location.state ?? {};
  const fromCart = state.fromCart ?? false;

  const resolveItems = () => {
    if (state.cartItems?.length > 0) return state.cartItems;
    if (state.product) {
      const p = state.product;
      return [{
        id:       p.productId,
        name:     p.productName,
        price:    p.price ?? 0,
        quantity: state.quantity ?? 1,
        image:    p.images?.[0]?.image ?? p.images?.[0]?.imageUrl ?? p.images?.[0] ?? null,
      }];
    }
    return (cart?.items ?? []).map(i => ({
      id:       i.productId,
      name:     i.productName,
      price:    i.salePrice ?? i.price,
      quantity: i.quantity,
      image:    i.image ?? null,
      total:    i.total,
    }));
  };

  const cartItems   = resolveItems();
  const discount    = state.discount    ?? 0;
  const passedShip  = state.shippingFee;
  const passedTotal = state.total;
  const subtotal    = cartItems.reduce((s, i) => s + (i.price ?? 0) * (i.quantity ?? 1), 0);
  const shippingFee = passedShip  ?? (subtotal - discount >= 300000 ? 0 : 30000);
  const total       = passedTotal ?? (subtotal - discount + shippingFee);

  const userId = getStoredUserId();

  /* ── State ── */
  const [addresses,     setAddresses]     = useState([]);
  const [selectedAddr,  setSelectedAddr]  = useState(null);
  const [loadingAddr,   setLoadingAddr]   = useState(true);
  const [submitting,    setSubmitting]    = useState(false);
  const [success,       setSuccess]       = useState(false);
  const [billId,        setBillId]        = useState(null);
  const [error,         setError]         = useState(null);

  /* ── Payment method state ── */
  const [paymentMethod, setPaymentMethod] = useState("COD");
  // QR
  const [showQR,        setShowQR]        = useState(false);
  const [paid,          setPaid]          = useState(false);
  const qrPollRef = useRef(null);

  const [cardError,     setCardError]     = useState("");

  /* ── Address form ── */
  const [showNewAddr,  setShowNewAddr]  = useState(false);
  const [newAddr,      setNewAddr]      = useState({
    name:"", phoneNumber:"", city:"", street:"", detailAddress:"",
  });
  const [savingAddr,  setSavingAddr]  = useState(false);
  const [addrError,   setAddrError]   = useState("");

  /* ── Load addresses ── */
  useEffect(() => {
    if (!userId) { setLoadingAddr(false); return; }
    getAddressByUser(userId)
      .then(raw => {
        const list = Array.isArray(raw) ? raw : (raw?.data ?? []);
        setAddresses(list);
        if (list.length > 0) setSelectedAddr(list[0].addressId);
      })
      .catch(() => setAddresses([]))
      .finally(() => setLoadingAddr(false));
  }, [userId]);

  /* ── QR: polling check payment ── */
  useEffect(() => {
    if (!showQR || !billId) return;
    qrPollRef.current = setInterval(async () => {
      try {
        const res    = await fetch(`/api/payment/check/${billId}?amount=${total}`);
        const result = await res.json();
        if (result === true) {
          clearInterval(qrPollRef.current);
          setPaid(true);
          setSuccess(true);

          if (fromCart) {
            try {
              await clearAll();
            } catch {}
          }
        }
      } catch { /* ignore */ }
    }, 3000);
    return () => clearInterval(qrPollRef.current);
  }, [showQR, billId, total, fromCart, clearAll]);

  /* ── ✅ FIX: đổi phương thức → ẩn QR + clear state liên quan ── */
  const handleChangeMethod = (method) => {
    setPaymentMethod(method);
    // Nếu đang hiện QR mà chuyển sang phương thức khác → ẩn QR
    if (method !== "QR") {
      setShowQR(false);
      clearInterval(qrPollRef.current);
    }
    setCardError("");
    setError(null);
  };

  /* ── Thêm địa chỉ mới ── */
  const handleSaveNewAddr = async () => {
    if (!newAddr.name || !newAddr.phoneNumber || !newAddr.detailAddress) {
      setAddrError("Vui lòng điền đầy đủ thông tin bắt buộc."); return;
    }
    setSavingAddr(true); setAddrError("");
    try {
      const created = await createAddress({ userId, ...newAddr });
      const addr    = created?.data ?? created;
      setAddresses(prev => [...prev, addr]);
      setSelectedAddr(addr.addressId);
      setShowNewAddr(false);
      setNewAddr({ name:"", phoneNumber:"", city:"", street:"", detailAddress:"" });
    } catch (err) {
      setAddrError("Lưu thất bại: " + err.message);
    } finally { setSavingAddr(false); }
  };

  /* ── Đặt hàng ── */
  const handleOrder = async () => {
    if (!userId)       { setError("Vui lòng đăng nhập."); return; }
    if (!selectedAddr) { setError("Vui lòng chọn địa chỉ."); return; }
    if (cartItems.length === 0) { setError("Không có sản phẩm."); return; }

    // Validate card trước khi gọi API
    if (paymentMethod === "CARD") {
      const err = validateCard();
      if (err) { setCardError(err); return; }
    }

    setSubmitting(true); setError(null); setCardError("");
    try {
      const payload = {
        userId,
        addressId: selectedAddr,
        items: cartItems.map(i => ({
          productId: i.id ?? i.productId,
          quantity:  i.quantity,
        })),
      };

      const res  = await createBill(payload);
      const bill = res?.data ?? res;
      setBillId(bill.billId);

      if (paymentMethod === "QR") {
        // Hiện QR, chờ polling xác nhận
        setShowQR(true);
      } else {
        // COD đặt hàng thành công ngay
        if (fromCart) {
          try {
            await clearAll();
          } catch {}
        }
        setSuccess(true);
        
      }
    } catch (err) {
      setError("Đặt hàng thất bại: " + err.message);
    } finally { setSubmitting(false); }
  };

  /* ── Chưa đăng nhập ── */
  if (!localStorage.getItem("token")) return (
    <>
      <Header />
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center",
        justifyContent:"center", minHeight:"60vh", gap:16 }}>
        <div style={{ fontSize:48 }}>🔐</div>
        <p style={{ color:"#78716C" }}>Bạn cần đăng nhập để thanh toán.</p>
        <button onClick={() => navigate("/login")} style={{
          background:"#C2700F", color:"#fff", padding:"10px 28px",
          borderRadius:10, border:"none", cursor:"pointer", fontWeight:700,
        }}>Đăng nhập</button>
      </div>
      <Footer />
    </>
  );

  /* ── Thành công ── */
  if (success) return (
    <>
      <Header />
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center",
        justifyContent:"center", minHeight:"60vh", gap:20, padding:"40px 16px" }}>
        <div style={{ fontSize:72 }}>🎉</div>
        <h2 style={{ fontFamily:"Georgia,serif", color:"#1C1917", margin:0 }}>
          Đặt hàng thành công!
        </h2>
        <p style={{ color:"#78716C", fontSize:15, margin:0 }}>
          Mã đơn hàng: <strong style={{ color:"#C2700F" }}>#{billId}</strong>
        </p>
        <p style={{ color:"#78716C", fontSize:14, textAlign:"center", maxWidth:360 }}>
          {paymentMethod === "QR"
            ? "Đã xác nhận thanh toán. Đơn hàng đang được xử lý."
            : paymentMethod === "CARD"
            ? "Thẻ đã được xác thực. Đơn hàng đang được xử lý."
            : "Đơn hàng đã được ghi nhận. Chúng tôi sẽ liên hệ sớm nhất."}
        </p>
        <div style={{ display:"flex", gap:12, flexWrap:"wrap", justifyContent:"center" }}>
          <button onClick={() => navigate("/profile")} style={{
            background:"#C2700F", color:"#fff", padding:"12px 28px",
            borderRadius:10, border:"none", cursor:"pointer", fontWeight:700, fontSize:14,
          }}>Xem đơn hàng</button>
          <button onClick={() => navigate("/shop")} style={{
            background:"transparent", color:"#C2700F", padding:"12px 28px",
            borderRadius:10, border:"2px solid #C2700F",
            cursor:"pointer", fontWeight:700, fontSize:14,
          }}>Tiếp tục mua sắm</button>
        </div>
      </div>
      <Footer />
    </>
  );

  const selectedAddrObj = addresses.find(a => a.addressId === selectedAddr);

  /* ── Màu viền phương thức thanh toán ── */
  const methodBorder = (m) => ({
    display:"flex", alignItems:"center", gap:12, padding:"13px 16px",
    borderRadius:12, cursor:"pointer", transition:"all .15s",
    border: paymentMethod===m ? "2px solid #C2700F" : "1.5px solid #E8DECE",
    background: paymentMethod===m ? "#FEF3E2" : "#fff",
    marginBottom:10,
  });

  return (
    <>
      <Header />
      <div style={{ maxWidth:1100, margin:"0 auto", padding:"32px 16px 64px",
        fontFamily:"'Nunito Sans',sans-serif" }}>

        <div style={{ marginBottom:32 }}>
          <h1 style={{ fontFamily:"Georgia,serif", fontSize:28, color:"#1C1917", margin:0 }}>
            Thanh toán
          </h1>
          <p style={{ color:"#78716C", margin:"6px 0 0", fontSize:14 }}>
            Kiểm tra lại đơn hàng và chọn địa chỉ giao hàng
          </p>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 380px", gap:28, alignItems:"start" }}>

          {/* ════ CỘT TRÁI ════ */}
          <div style={{ display:"flex", flexDirection:"column", gap:24 }}>

            {/* 1. Địa chỉ */}
            <section style={{ background:"#fff", borderRadius:16, padding:24,
              border:"1px solid #E8DECE", boxShadow:"0 1px 4px rgba(0,0,0,.04)" }}>
              <div style={{ display:"flex", justifyContent:"space-between",
                alignItems:"center", marginBottom:16 }}>
                <h3 style={{ margin:0, fontSize:16, fontWeight:700, color:"#1C1917" }}>
                  📍 Địa chỉ giao hàng
                </h3>
                <button onClick={() => setShowNewAddr(true)} style={{
                  background:"none", border:"1.5px solid #C2700F", color:"#C2700F",
                  borderRadius:8, padding:"5px 14px", cursor:"pointer", fontSize:13, fontWeight:700,
                }}>+ Thêm mới</button>
              </div>

              {loadingAddr ? (
                <p style={{ color:"#78716C", fontSize:14 }}>Đang tải địa chỉ...</p>
              ) : addresses.length === 0 ? (
                <p style={{ color:"#78716C", fontSize:14, textAlign:"center", padding:"16px 0" }}>
                  Chưa có địa chỉ. Bấm "+ Thêm mới" để thêm.
                </p>
              ) : (
                <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                  {addresses.map(addr => {
                    const sel = selectedAddr === addr.addressId;
                    return (
                      <label key={addr.addressId} style={{
                        display:"flex", alignItems:"flex-start", gap:12, padding:"14px 16px",
                        borderRadius:12, cursor:"pointer",
                        border: sel ? "2px solid #C2700F" : "1.5px solid #E8DECE",
                        background: sel ? "#FEF3E2" : "#fff", transition:"all .15s",
                      }}>
                        <input type="radio" name="address" checked={sel}
                          onChange={() => setSelectedAddr(addr.addressId)}
                          style={{ marginTop:3, accentColor:"#C2700F" }} />
                        <div>
                          <p style={{ margin:"0 0 3px", fontWeight:700, fontSize:14, color:"#1C1917" }}>
                            {addr.name}
                            <span style={{ fontWeight:400, color:"#78716C", marginLeft:10, fontSize:13 }}>
                              {addr.phoneNumber}
                            </span>
                          </p>
                          <p style={{ margin:0, fontSize:13, color:"#78716C" }}>
                            {addr.detailAddress}
                            {addr.street ? `, ${addr.street}` : ""}
                            {addr.city   ? `, ${addr.city}`   : ""}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </section>

            {/* 2. Phương thức thanh toán */}
            <section style={{ background:"#fff", borderRadius:16, padding:24,
              border:"1px solid #E8DECE", boxShadow:"0 1px 4px rgba(0,0,0,.04)" }}>
              <h3 style={{ margin:"0 0 16px", fontSize:16, fontWeight:700, color:"#1C1917" }}>
                💳 Phương thức thanh toán
              </h3>

              {/* COD */}
              <label style={methodBorder("COD")} onClick={() => handleChangeMethod("COD")}>
                <input type="radio" name="payment" value="COD"
                  checked={paymentMethod==="COD"}
                  onChange={() => handleChangeMethod("COD")}
                  style={{ accentColor:"#C2700F" }} />
                <div>
                  <p style={{ margin:0, fontWeight:700, fontSize:14, color:"#1C1917" }}>
                    💵 Thanh toán khi nhận hàng (COD)
                  </p>
                  <p style={{ margin:"3px 0 0", fontSize:12, color:"#78716C" }}>
                    Trả tiền mặt khi nhận sách tại địa chỉ giao
                  </p>
                </div>
              </label>

              {/* QR SePay */}
              <label style={methodBorder("QR")} onClick={() => handleChangeMethod("QR")}>
                <input type="radio" name="payment" value="QR"
                  checked={paymentMethod==="QR"}
                  onChange={() => handleChangeMethod("QR")}
                  style={{ accentColor:"#C2700F" }} />
                <div>
                  <p style={{ margin:0, fontWeight:700, fontSize:14, color:"#1C1917" }}>
                    📱 Thanh toán bằng QR 
                  </p>
                  <p style={{ margin:"3px 0 0", fontSize:12, color:"#78716C" }}>
                    Quét mã QR để thanh toán qua ngân hàng
                  </p>
                </div>
              </label>

              {/* ✅ QR hiện chỉ khi method=QR và đã đặt hàng */}
              {paymentMethod === "QR" && showQR && billId && (
                <div style={{
                  margin:"4px 0 4px 28px", padding:20,
                  background:"#FEFCF8", border:"1px solid #E8DECE",
                  borderRadius:12, textAlign:"center",
                }}>
                  <p style={{ margin:"0 0 12px", fontSize:13, color:"#78716C" }}>
                    Quét mã QR để thanh toán
                  </p>
                  <img
                    src={`https://img.vietqr.io/image/MB-0855578332-compact.png?amount=${total}&addInfo=DH${billId}`}
                    alt="QR thanh toán"
                    style={{ width:200, borderRadius:8 }}
                  />
                  <p style={{ margin:"12px 0 4px", fontSize:12, color:"#78716C" }}>
                    Nội dung chuyển khoản:
                  </p>
                  <p style={{ margin:0, fontWeight:800, fontSize:14, color:"#C2700F",
                    letterSpacing:"0.5px" }}>
                    DH{billId}
                  </p>
                  <p style={{ margin:"10px 0 0", fontSize:12, color:"#78716C" }}>
                    {paid ? "✅ Đã xác nhận thanh toán" : "⏳ Đang chờ xác nhận..."}
                  </p>
                </div>
              )}
            </section>

            {/* 3. Sản phẩm */}
            <section style={{ background:"#fff", borderRadius:16, padding:24,
              border:"1px solid #E8DECE", boxShadow:"0 1px 4px rgba(0,0,0,.04)" }}>
              <h3 style={{ margin:"0 0 16px", fontSize:16, fontWeight:700, color:"#1C1917" }}>
                📦 Sản phẩm ({cartItems.length})
              </h3>
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                {cartItems.map((item, i) => {
                  const pid = item.id ?? item.productId;
                  return (
                    <div key={pid ?? i} style={{
                      display:"flex", alignItems:"center", gap:14, paddingBottom:12,
                      borderBottom: i < cartItems.length-1 ? "1px solid #F0EBE3" : "none",
                    }}>
                      <div style={{ width:52, height:72, borderRadius:8, overflow:"hidden",
                        background:"#f5f0e8", flexShrink:0,
                        display:"flex", alignItems:"center", justifyContent:"center", fontSize:24 }}>
                        {item.image ? (
                          <img src={item.image} alt={item.name ?? item.productName}
                            style={{ width:"100%", height:"100%", objectFit:"cover" }}
                            onError={e => {
                              e.target.style.display="none";
                              e.target.parentElement.innerHTML="<span style='font-size:24px'>📖</span>";
                            }} />
                        ) : <span>📖</span>}
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <p style={{ margin:0, fontWeight:600, fontSize:14, color:"#1C1917",
                          whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                          {item.name ?? item.productName}
                        </p>
                        <p style={{ margin:"4px 0 0", fontSize:13, color:"#78716C" }}>
                          Số lượng: {item.quantity}
                        </p>
                      </div>
                      <div style={{ textAlign:"right", flexShrink:0 }}>
                        <p style={{ margin:0, fontWeight:700, fontSize:14, color:"#C2700F" }}>
                          {fmt((item.price ?? 0) * (item.quantity ?? 1))}
                        </p>
                        <p style={{ margin:"3px 0 0", fontSize:11, color:"#78716C" }}>
                          {fmt(item.price)} / cuốn
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* ════ CỘT PHẢI ════ */}
          <aside style={{ background:"#fff", borderRadius:16, padding:24,
            border:"1px solid #E8DECE", boxShadow:"0 1px 4px rgba(0,0,0,.04)",
            position:"sticky", top:24 }}>
            <h3 style={{ margin:"0 0 20px", fontSize:16, fontWeight:700, color:"#1C1917" }}>
              Tóm tắt đơn hàng
            </h3>

            {selectedAddrObj && (
              <div style={{ padding:"10px 14px", background:"#FEF3E2", borderRadius:10,
                border:"1px solid #FDE8C8", marginBottom:16, fontSize:13 }}>
                <p style={{ margin:"0 0 3px", fontWeight:700, color:"#1C1917" }}>
                  📍 {selectedAddrObj.name}
                </p>
                <p style={{ margin:0, color:"#78716C" }}>
                  {selectedAddrObj.detailAddress}
                  {selectedAddrObj.street ? `, ${selectedAddrObj.street}` : ""}
                  {selectedAddrObj.city   ? `, ${selectedAddrObj.city}`   : ""}
                </p>
              </div>
            )}

            <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:16 }}>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:14, color:"#78716C" }}>
                <span>Tạm tính ({cartItems.reduce((s,i)=>s+(i.quantity??1),0)} sản phẩm)</span>
                <span>{fmt(subtotal)}</span>
              </div>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:14, color:"#78716C" }}>
                <span>Phí vận chuyển</span>
                <span style={{ color: shippingFee===0 ? "#15803D" : undefined }}>
                  {shippingFee === 0 ? "Miễn phí" : fmt(shippingFee)}
                </span>
              </div>
              {discount > 0 && (
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:14, color:"#DC2626" }}>
                  <span>Giảm giá</span>
                  <span>−{fmt(discount)}</span>
                </div>
              )}
            </div>

            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
              padding:"14px 0", borderTop:"1.5px solid #E8DECE", marginBottom:20 }}>
              <span style={{ fontWeight:700, fontSize:15, color:"#1C1917" }}>Tổng thanh toán</span>
              <span style={{ fontWeight:800, fontSize:22, color:"#C2700F" }}>{fmt(total)}</span>
            </div>

            {/* Badge phương thức đang chọn */}
            <div style={{ display:"flex", alignItems:"center", gap:8,
              padding:"10px 14px", borderRadius:10, marginBottom:20, fontSize:13,
              background: paymentMethod==="COD" ? "#F0FDF4" : paymentMethod==="QR" ? "#EFF6FF" : "#FEF3E2",
              border: `1px solid ${paymentMethod==="COD"?"#BBF7D0":paymentMethod==="QR"?"#BFDBFE":"#FDE8C8"}`,
            }}>
              <span>{paymentMethod==="COD"?"💵":paymentMethod==="QR"?"📱":"💳"}</span>
              <span style={{
                color: paymentMethod==="COD"?"#15803D":paymentMethod==="QR"?"#1D4ED8":"#C2700F",
                fontWeight:600,
              }}>
                {paymentMethod==="COD"
                  ? "Thanh toán khi nhận hàng"
                  : paymentMethod==="QR"
                  ? "Thanh toán QR SePay"
                  : "Thanh toán bằng thẻ"}
              </span>
            </div>

            {error && (
              <div style={{ padding:"10px 14px", background:"#FEE2E2", borderRadius:10,
                border:"1px solid #FECACA", marginBottom:16, fontSize:13, color:"#DC2626" }}>
                {error}
              </div>
            )}

            <button onClick={handleOrder}
              disabled={submitting || addresses.length === 0 || (paymentMethod==="QR" && showQR)}
              style={{
                width:"100%", padding:"14px", borderRadius:12, border:"none",
                background: (submitting || (paymentMethod==="QR" && showQR)) ? "#E8DECE" : "#C2700F",
                color: (submitting || (paymentMethod==="QR" && showQR)) ? "#78716C" : "#fff",
                fontWeight:800, fontSize:16,
                cursor: (submitting || (paymentMethod==="QR" && showQR)) ? "not-allowed" : "pointer",
                transition:"background .2s",
              }}>
              {submitting ? "Đang xử lý..."
                : paymentMethod==="QR" && showQR ? "⏳ Đang chờ thanh toán..."
                : "🛒 Đặt hàng ngay"}
            </button>

            {/* Nút hủy QR nếu đang hiện */}
            {paymentMethod==="QR" && showQR && (
              <button onClick={() => { setShowQR(false); if (qrPollRef.current) clearInterval(qrPollRef.current); }}
                style={{ width:"100%", marginTop:10, padding:"10px", borderRadius:12,
                  border:"1.5px solid #E8DECE", background:"#fff",
                  color:"#78716C", cursor:"pointer", fontWeight:600, fontSize:14 }}>
                Đổi phương thức thanh toán
              </button>
            )}

            {addresses.length === 0 && !loadingAddr && (
              <p style={{ textAlign:"center", fontSize:12, color:"#78716C", marginTop:10 }}>
                Thêm địa chỉ để tiếp tục đặt hàng
              </p>
            )}

            <div style={{ display:"flex", gap:8, justifyContent:"center", marginTop:16, flexWrap:"wrap" }}>
              {["🔒 An toàn","↩️ Đổi trả 30 ngày","✅ Chính hãng"].map(b => (
                <span key={b} style={{ fontSize:11, color:"#78716C", background:"#F5EFE0",
                  padding:"4px 10px", borderRadius:20 }}>{b}</span>
              ))}
            </div>
          </aside>
        </div>
      </div>

      {/* ── Modal thêm địa chỉ ── */}
      {showNewAddr && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.45)",
          display:"flex", alignItems:"center", justifyContent:"center",
          zIndex:9999, padding:16 }} onClick={() => setShowNewAddr(false)}>
          <div style={{ background:"#fff", borderRadius:20, padding:28,
            width:"100%", maxWidth:480, boxShadow:"0 20px 60px rgba(0,0,0,.15)" }}
            onClick={e => e.stopPropagation()}>
            <div style={{ display:"flex", justifyContent:"space-between",
              alignItems:"center", marginBottom:20 }}>
              <h3 style={{ margin:0, fontSize:18, fontWeight:700, color:"#1C1917" }}>
                Thêm địa chỉ mới
              </h3>
              <button onClick={() => setShowNewAddr(false)} style={{
                background:"none", border:"none", fontSize:20, cursor:"pointer", color:"#78716C",
              }}>✕</button>
            </div>
            {addrError && <p style={{ color:"#DC2626", fontSize:13, marginBottom:12 }}>{addrError}</p>}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              {[
                { label:"Họ và tên *",        key:"name",          ph:"Nguyễn Văn A",       full:false },
                { label:"Số điện thoại *",    key:"phoneNumber",   ph:"09xx xxx xxx",        full:false },
                { label:"Tỉnh / Thành phố",   key:"city",          ph:"Hà Nội",             full:false },
                { label:"Đường / Phường",     key:"street",        ph:"Lê Lợi, Phường 1",  full:false },
                { label:"Địa chỉ chi tiết *", key:"detailAddress", ph:"Số nhà, tòa nhà...", full:true  },
              ].map(({ label, key, ph, full }) => (
                <div key={key} style={{ gridColumn: full ? "1/-1" : "auto" }}>
                  <label style={{ display:"block", fontSize:12, fontWeight:700, color:"#78716C",
                    marginBottom:5, textTransform:"uppercase", letterSpacing:"0.5px" }}>{label}</label>
                  <input style={{ width:"100%", padding:"10px 14px", borderRadius:10,
                    border:"1.5px solid #E8DECE", fontSize:14, outline:"none",
                    boxSizing:"border-box", background:"#FEFCF8" }}
                    placeholder={ph} value={newAddr[key]}
                    onChange={e => setNewAddr(prev => ({ ...prev, [key]: e.target.value }))} />
                </div>
              ))}
            </div>
            <div style={{ display:"flex", gap:10, marginTop:20 }}>
              <button onClick={() => setShowNewAddr(false)} style={{
                flex:1, padding:"12px", borderRadius:10, border:"1.5px solid #E8DECE",
                background:"#fff", color:"#78716C", cursor:"pointer", fontWeight:600, fontSize:14,
              }}>Hủy</button>
              <button onClick={handleSaveNewAddr} disabled={savingAddr} style={{
                flex:2, padding:"12px", borderRadius:10, border:"none",
                background: savingAddr ? "#E8DECE" : "#C2700F",
                color: savingAddr ? "#78716C" : "#fff",
                cursor: savingAddr ? "not-allowed" : "pointer", fontWeight:700, fontSize:14,
              }}>{savingAddr ? "Đang lưu..." : "Lưu địa chỉ"}</button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

export default Checkout;