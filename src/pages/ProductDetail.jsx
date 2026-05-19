import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation }       from "react-router-dom";
import Header from "../components/common/Header";
import Footer from "../components/common/Footer";
import "../styles/product-detail.css";

import { getProductById, getProductsByGenre } from "../api/productApi";
import { getReviewsByProduct, createReview }  from "../api/reviewApi";
import { getAllPromotions }                    from "../api/promotionApi";
import { getBillsByUser } from "../api/billApi";
import { useCart }                            from "../context/CartContext"; // ← dùng context

const fmt = (n) => Number(n ?? 0).toLocaleString("vi-VN") + "đ";

/* ── Field helpers ── */
const getAuthors = (p) => {
  if (Array.isArray(p.authors) && p.authors.length > 0)
    return p.authors.map(a => a.authorName ?? a.author_name ?? "").filter(Boolean).join(", ");
  if (p.author?.authorName) return p.author.authorName;
  if (typeof p.author === "string") return p.author;
  return "—";
};

const getPublisher = (p) => {
  if (p.publisher?.publisherName)  return p.publisher.publisherName;
  if (p.publisher?.publisher_name) return p.publisher.publisher_name;
  if (typeof p.publisher === "string") return p.publisher;
  return "—";
};

const getGenre = (p) => {
  if (p.genre?.genreName)  return p.genre.genreName;
  if (p.genre?.genre_name) return p.genre.genre_name;
  return "—";
};

const getCategory = (p) => {
  if (p.genre?.category?.categoryName)  return p.genre.category.categoryName;
  if (p.genre?.category?.category_name) return p.genre.category.category_name;
  if (p.category?.categoryName)         return p.category.categoryName;
  return "—";
};

const getGenreId = (p) => p.genre?.genreId ?? p.genre?.genre_id ?? p.genreId ?? null;

const getImages = (p) => {
  if (!p.images?.length) return ["/images/default.jpg"];
  return p.images
    .map(img => typeof img === "string" ? img : (img.image ?? img.imageUrl ?? img.url ?? ""))
    .filter(Boolean);
};

/* ── Promotion helpers ── */
const findActivePromo = (promotions, productId) => {
  const now = new Date();
  for (const promo of promotions) {
    const start  = promo.startDate ? new Date(promo.startDate) : null;
    const end    = promo.endDate   ? new Date(promo.endDate)   : null;
    const active = (!start || now >= start) && (!end || now <= end);
    if (!active) continue;
    const detail = (promo.products ?? []).find(p => String(p.productId) === String(productId));
    if (detail) return { name: promo.promotionName, detail };
  }
  return null;
};

const calcSalePrice = (price, detail) => {
  if (!detail) return null;
  if (detail.promotionPrice   != null) return Number(detail.promotionPrice);
  if (detail.promotionPercent != null)
    return Math.round(price * (1 - detail.promotionPercent / 100));
  return null;
};

/* ─────────────────────── Stars ───────────────────────────────── */
function StarDisplay({ rating, size = "sm" }) {
  return (
    <span className={`stars stars--${size}`}>
      {[1,2,3,4,5].map(s => {
        const cls = s <= Math.floor(rating) ? "full" : s - 0.5 <= rating ? "half" : "empty";
        return <span key={s} className={`star star--${cls}`}>★</span>;
      })}
    </span>
  );
}

function StarInput({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
    <span className="stars stars--input">
      {[1,2,3,4,5].map(s => (
        <button key={s} type="button"
          className={`star star--clickable ${s <= (hovered||value) ? "star--full" : "star--empty"}`}
          onMouseEnter={() => setHovered(s)} onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(s)}>★</button>
      ))}
    </span>
  );
}

/* ─────────────────────── Skeleton ────────────────────────────── */
function Skeleton() {
  const s = { background: "#f0e8dc", borderRadius: 8, animation: "pd-fade-in 1.2s ease infinite alternate" };
  return (
    <main className="pd-page">
      <div className="pd-top">
        <div style={{ ...s, aspectRatio: "3/4", borderRadius: 16 }} />
        <div style={{ display:"flex", flexDirection:"column", gap:16, paddingTop:4 }}>
          {[50,30,70,50,90,60].map((w,i) => (
            <div key={i} style={{ ...s, height: i===2?80:22, width:`${w}%` }} />
          ))}
        </div>
      </div>
    </main>
  );
}

/* ─────────────────────── Tab: Mô tả ──────────────────────────── */
function TabDescription({ product }) {
  return (
    <div className="tab-description">
      <h3 className="tab-description__title">Giới thiệu sách</h3>
      <p className="tab-description__text">{product.description || "Chưa có mô tả."}</p>
      <div className="tab-description__specs">
        {[
          ["Tác giả",      product.authorNames?.join(", ")],
          ["Nhà xuất bản", product.publisherName],
          ["Số trang",     product.pageNumber ?? product.page_number ?? "—"],
          ["Năm XB",       product.publicationYear ?? product.publication_year ?? "—"],
          ["Thể loại",     product.genreName],
          ["Danh mục",     product.categoryName],
        ].map(([k, v]) => (
          <div key={k} className="spec-row">
            <span className="spec-row__key">{k}</span>
            <span className="spec-row__value">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────── Tab: Đánh giá ──────────────────────── */
function TabReviews({ productId, reviews, setReviews,  canReview }) {
  const navigate = useNavigate();
  const [rating, setRating]     = useState(5);
  const [comment, setComment]   = useState("");
  const [submitting, setSubmitting] = useState(false);

  const avg = reviews.length > 0
    ? reviews.reduce((s, r) => s + (r.rating ?? 0), 0) / reviews.length : 0;

  const handleSubmit = async () => {
    if (!comment.trim()) return;
    if (!localStorage.getItem("token")) {

  // lưu review tạm
  localStorage.setItem(
    "pendingReview",
    JSON.stringify({
      productId: Number(productId),
      rating,
      comment
    })
  );

  // lưu trang hiện tại
  localStorage.setItem(
    "redirectAfterLogin",
    window.location.pathname
  );

  alert("Vui lòng đăng nhập để đánh giá!");

  navigate("/login");

  return;
}
    setSubmitting(true);
    try {
      const res  = await createReview({ productId: Number(productId), rating, comment });
      setReviews(prev => [res?.data ?? res, ...prev]);
      setComment(""); setRating(5);
    } catch (err) { alert("Gửi thất bại: " + err.message); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="tab-reviews">
      <div style={{ display:"flex", gap:20, alignItems:"center",
        background:"var(--pd-parchment)", borderRadius:12,
        padding:"20px 24px", marginBottom:24, border:"1px solid var(--pd-border)" }}>
        <div style={{ textAlign:"center", minWidth:72 }}>
          <div style={{ fontFamily:"var(--pd-font-serif)", fontSize:48,
            fontWeight:700, color:"var(--pd-amber)", lineHeight:1 }}>
            {avg.toFixed(1)}
          </div>
          <StarDisplay rating={avg} size="md" />
          <div style={{ fontSize:12, color:"var(--pd-muted)", marginTop:4 }}>
            {reviews.length} đánh giá
          </div>
        </div>
        <div style={{ flex:1 }}>
          {[5,4,3,2,1].map(star => {
            const count = reviews.filter(r => Math.round(r.rating ?? 0) === star).length;
            const pct   = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
            return (
              <div key={star} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5 }}>
                <span style={{ fontSize:12, color:"var(--pd-muted)", width:10 }}>{star}</span>
                <span style={{ color:"#F59E0B", fontSize:12 }}>★</span>
                <div style={{ flex:1, height:6, background:"#E8DECE", borderRadius:3, overflow:"hidden" }}>
                  <div style={{ width:`${pct}%`, height:"100%", background:"var(--pd-amber)", borderRadius:3 }} />
                </div>
                <span style={{ fontSize:11, color:"var(--pd-muted)", width:18 }}>{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {canReview ? (

<div className="review-form">
        <h4 className="review-form__title">Viết đánh giá</h4>
        <div className="review-form__rating-row">
          <span className="review-form__label">Số sao:</span>
          <StarInput value={rating} onChange={setRating} />
        </div>
        <textarea className="review-form__textarea"
          placeholder="Chia sẻ cảm nhận của bạn..." rows={4}
          value={comment} onChange={e => setComment(e.target.value)} />
        <button className="review-form__submit" onClick={handleSubmit}
          disabled={submitting || !comment.trim()}>
          {submitting ? "Đang gửi..." : "Gửi đánh giá"}
        </button>
      </div>
) : (
  <div
    style={{
      padding: "16px",
      background: "#FEF3E2",
      border: "1px solid #FDE8C8",
      borderRadius: 10,
      marginBottom: 20,
      color: "#92400E",
      fontSize: 14,
    }}
  >
    Bạn cần mua và nhận sản phẩm trước khi đánh giá.
  </div>

)}
      <div className="review-list">
        {reviews.length === 0 && (
          <p style={{ color:"var(--pd-muted)", textAlign:"center", padding:"24px 0", fontSize:14 }}>
            Chưa có đánh giá nào.
          </p>
        )}
        {reviews.map((r, i) => {
          const userName = r.user?.username ?? r.userName ?? r.user ?? "Ẩn danh";
          const content  = r.comment ?? r.content ?? r.review ?? "";
          const date     = r.time ?? r.createdAt ?? r.date ?? "";
          return (
            <div key={r.reviewId ?? r.id ?? i} className="review-item">
              <div className="review-item__avatar">{String(userName)[0].toUpperCase()}</div>
              <div className="review-item__body">
                <div className="review-item__header">
                  <span className="review-item__name">{userName}</span>
                  <StarDisplay rating={r.rating ?? 0} size="sm" />
                  <span className="review-item__date">
                    {date ? new Date(date).toLocaleDateString("vi-VN") : ""}
                  </span>
                </div>
                <p className="review-item__comment">{content}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─────────────────────── Tab: Sách liên quan ─────────────────── */
function TabRelated({ related, promotions }) {
  const navigate = useNavigate();
  if (related.length === 0) return (
    <div style={{ textAlign:"center", padding:"48px 0", color:"var(--pd-muted)" }}>
      <div style={{ fontSize:48, marginBottom:12 }}>📚</div>
      <p style={{ margin:0, fontSize:14 }}>Không có sách liên quan.</p>
    </div>
  );
  return (
    <div className="related-grid">
      {related.map(b => {
        const imgs      = getImages(b);
        const price     = b.price ?? 0;
        const name      = b.productName ?? "—";
        const promo     = findActivePromo(promotions, b.productId);
        const salePrice = promo ? calcSalePrice(price, promo.detail) : null;
        const discPct   = promo?.detail?.promotionPercent;
        return (
          <button key={b.productId} className="related-card"
            onClick={() => { navigate(`/product/${b.productId}`); window.scrollTo(0,0); }}>
            <div className="related-card__img-wrap" style={{ position:"relative" }}>
              <img src={imgs[0]} alt={name} className="related-card__img" />
              {discPct != null && (
                <span style={{
                  position:"absolute", top:8, right:8,
                  width:36, height:36, borderRadius:"50%",
                  background:"#DC2626", color:"#fff",
                  fontSize:"0.65rem", fontWeight:800,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  boxShadow:"0 2px 6px rgba(220,38,38,.4)",
                }}>-{discPct}%</span>
              )}
            </div>
            <div className="related-card__info">
              <p className="related-card__name">{name}</p>
              <div className="related-card__bottom">
                {salePrice != null && salePrice < price ? (
                  <>
                    <span style={{ fontWeight:700, color:"#DC2626", fontSize:14 }}>{fmt(salePrice)}</span>
                    <span style={{ fontSize:11, color:"var(--pd-muted)", textDecoration:"line-through", marginLeft:6 }}>
                      {fmt(price)}
                    </span>
                  </>
                ) : (
                  <span className="related-card__price">{fmt(price)}</span>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

/* ─────────────────────── Qty Input ───────────────────────────── */
function QtyInput({ value, onChange, min = 1, max }) {
  const inputRef = useRef(null);
  const clamp    = (v) => Math.min(Math.max(v, min), max ?? Infinity);
  return (
    <div className="pd-quantity__control">
      <button className="pd-quantity__btn"
        onClick={() => onChange(clamp(Number(value) - 1))}
        disabled={Number(value) <= min}>−</button>
      <input ref={inputRef} type="number" className="pd-quantity__input"
        value={value} min={min} max={max}
        onChange={e => {
          const raw = e.target.value;
          if (raw === "") { onChange(""); return; }
          const n = parseInt(raw, 10);
          if (!isNaN(n)) onChange(clamp(n));
        }}
        onBlur={e => {
          const n = parseInt(e.target.value, 10);
          onChange(isNaN(n) || n < min ? min : clamp(n));
        }}
        style={{
          width:56, textAlign:"center", border:"1.5px solid var(--pd-border)",
          borderRadius:8, padding:"6px 0", fontSize:15, fontWeight:700,
          fontFamily:"inherit",
          background:"var(--pd-parchment, #F5EFE0)",
          color:"var(--pd-ink, #1C1917)",
          MozAppearance:"textfield",
        }}
      />
      <button className="pd-quantity__btn"
        onClick={() => onChange(clamp(Number(value) + 1))}
        disabled={max != null && Number(value) >= max}>+</button>
    </div>
  );
}

/* ─────────────────────── Main Page ───────────────────────────── */
const ProductDetail = () => {
  const { id }   = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  /* ── useCart: addItem cập nhật CartContext → Header tự re-render ── */
  const { addItem } = useCart();

  const [product,    setProduct]    = useState(null);
  const [reviews,    setReviews]    = useState([]);
  const [related,    setRelated]    = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [activeImg,  setActiveImg]  = useState(0);
  const [qty,        setQty]        = useState(1);
  const [tab,        setTab]        = useState("desc");
  const [added,      setAdded]      = useState(false);
  const [adding,     setAdding]     = useState(false);
  const [canReview, setCanReview] = useState(false);
useEffect(() => {

  const allowReview = location.state?.allowReview;

  setCanReview(allowReview === true);

}, [location.state]);

  useEffect(() => {
    if (!id) return;
    setLoading(true); setError(null); setActiveImg(0); setQty(1); setTab("desc");

    const load = async () => {
      try {
        const raw  = await getProductById(id);
        const prod = raw?.data ?? raw;
        if (!prod) throw new Error("Không tìm thấy sản phẩm.");
        setProduct(prod);

        try {
          const rvRaw  = await getReviewsByProduct(id);
          const rvList = rvRaw?.data ?? rvRaw ?? [];
          setReviews(Array.isArray(rvList) ? rvList : []);
        } catch { setReviews([]); }

        const genreId = getGenreId(prod);
        if (genreId) {
          try {
            const relRaw  = await getProductsByGenre(genreId, 0, 6);
            const content = relRaw?.content ?? relRaw?.data?.content ?? relRaw ?? [];
            setRelated(content.filter(b => String(b.productId) !== String(id)).slice(0, 4));
          } catch { setRelated([]); }
          // kiểm tra user đã mua sách chưa

        }

        try {
          const promos = await getAllPromotions();
          setPromotions(Array.isArray(promos) ? promos : (promos?.data ?? []));
        } catch { setPromotions([]); }

      } catch (err) { setError(err.message); }
      finally { setLoading(false); }
    };

    load();
  }, [id]);

  /* ── Thêm vào giỏ — dùng addItem từ CartContext
       → backend trả cart mới → CartContext cập nhật cartCount
       → Header re-render ngay, không cần reload ── */
  const handleAddToCart = async () => {

  const quantity = Number(qty) || 1;

  // kiểm tra tồn kho
  if (quantity > stock) {
    alert(`Chỉ còn ${stock} cuốn trong kho`);
    return;
  }

  // CHƯA LOGIN
  if (!localStorage.getItem("token")) {

    // lưu sản phẩm muốn thêm
    localStorage.setItem(
      "pendingCart",
      JSON.stringify({
        productId: Number(id),
        quantity: quantity
      })
    );

    alert("Vui lòng đăng nhập");

    navigate("/login");

    return;
  }

  // ĐÃ LOGIN
  setAdding(true);

  try {

    await addItem(Number(id), quantity);

    setAdded(true);

    setTimeout(() => {
      setAdded(false);
    }, 2000);

  } catch (err) {

    alert("Thêm vào giỏ thất bại");

  } finally {

    setAdding(false);

  }
};
  const handleBuyNow = () => {

  const quantity = Number(qty) || 1;

  const finalPrice =
    (salePrice != null && salePrice < price)
      ? salePrice
      : price;

  // chưa login
  if (!localStorage.getItem("token")) {

    localStorage.setItem(
      "pendingBuyNow",
      JSON.stringify({
        productId: product.productId,
        quantity: quantity,
        price: finalPrice,
        name: product.productName,
        image: getImages(product)[0]
      })
    );

    navigate("/login");

    return;
  }

  // đã login
  navigate("/checkout", {
    state: {
      cartItems: [
        {
          id: product.productId,
          name: product.productName,
          price: finalPrice,
          quantity: quantity,
          image: getImages(product)[0],
          fromCart: false
        }
      ],
      discount: 0
    }
  });
};

  
  if (loading) return <><Header /><Skeleton /><Footer /></>;

  if (error || !product) return (
    <>
      <Header />
      <main className="pd-page" style={{ display:"flex", alignItems:"center", justifyContent:"center", minHeight:"60vh" }}>
        <div style={{ textAlign:"center" }}>
          <div style={{ fontSize:56, marginBottom:16 }}>😕</div>
          <h2>{error ?? "Không tìm thấy sản phẩm"}</h2>
          <button className="pd-actions__buy" style={{ marginTop:20, padding:"12px 28px" }}
            onClick={() => navigate("/shop")}>Quay lại cửa hàng</button>
        </div>
      </main>
      <Footer />
    </>
  );

  /* ── Derived values ── */
  const name        = product.productName ?? "—";
  const price       = product.price       ?? 0;
  const stock       = Number(product.productQuantity ?? product.stock ?? 0);
  const images      = getImages(product);
  const genreName   = product.genreName;
  const catName     = product.categoryName;
  const avgRating   = reviews.length > 0
    ? reviews.reduce((s, r) => s + (r.rating ?? 0), 0) / reviews.length : 0;

  const activePromo  = findActivePromo(promotions, id);
  const promoDetail  = activePromo?.detail ?? null;
  const promoName    = activePromo?.name   ?? "";
  const salePrice    = calcSalePrice(price, promoDetail);
  const discPct      = promoDetail?.promotionPercent ?? null;

  const TABS = [
    { id: "desc",    label: "Mô tả" },
    { id: "reviews", label: `Đánh giá (${reviews.length})` },
    { id: "related", label: `Liên quan (${related.length})` },
  ];

  return (
    <>
      <Header />
      <main className="pd-page">

        {/* Breadcrumb */}
        <nav className="pd-breadcrumb">
          <a href="/" className="pd-breadcrumb__link">Trang chủ</a>
          <span className="pd-breadcrumb__sep">›</span>
          <a href="/shop" className="pd-breadcrumb__link">Cửa hàng</a>
          <span className="pd-breadcrumb__sep">›</span>
          <span className="pd-breadcrumb__current">{name}</span>
        </nav>

        <div className="pd-top">
          {/* Gallery */}
          <div className="pd-gallery">
            <div className="pd-gallery__main-wrap" style={{ position:"relative" }}>
              <img key={activeImg} src={images[activeImg]} alt={name} className="pd-gallery__main-img" />
              {discPct != null && (
                <div style={{
                  position:"absolute", top:14, right:14,
                  width:52, height:52, borderRadius:"50%",
                  background:"#DC2626", color:"#fff",
                  fontSize:"0.75rem", fontWeight:800,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  boxShadow:"0 4px 12px rgba(220,38,38,.45)", zIndex:2,
                }}>-{discPct}%</div>
              )}
            </div>
            {images.length > 1 && (
              <div className="pd-gallery__thumbs">
                {images.map((src, i) => (
                  <button key={i}
                    className={`pd-gallery__thumb ${i === activeImg ? "pd-gallery__thumb--active" : ""}`}
                    onClick={() => setActiveImg(i)}>
                    <img src={src} alt={`Ảnh ${i+1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="pd-info">
            <span className="pd-info__category">{genreName !== "—" ? genreName : ""}</span>
            <h1 className="pd-info__title">{name}</h1>

            <div className="pd-info__meta-row">
              <StarDisplay rating={avgRating} size="md" />
              <span className="pd-info__review-count">({reviews.length} đánh giá)</span>
            </div>

            {/* Promotion banner */}
            {promoDetail && (
              <div style={{
                display:"inline-flex", alignItems:"center", gap:8,
                background:"linear-gradient(135deg,#DC2626,#EF4444)",
                color:"#fff", borderRadius:8, padding:"6px 14px",
                fontSize:13, fontWeight:700, marginBottom:10,
              }}>
                🏷️ {promoName}
                {discPct != null && (
                  <span style={{ background:"rgba(255,255,255,0.25)", borderRadius:4, padding:"1px 7px", fontSize:12 }}>
                    -{discPct}%
                  </span>
                )}
              </div>
            )}

            {/* Price */}
            <div className="pd-price-block">
              {salePrice != null && salePrice < price ? (
                <>
                  <span className="pd-price-block__final" style={{ color:"#DC2626" }}>{fmt(salePrice)}</span>
                  <span style={{ fontSize:16, color:"var(--pd-muted)", textDecoration:"line-through", marginLeft:10 }}>
                    {fmt(price)}
                  </span>
                  <span style={{ marginLeft:10, background:"#DC2626", color:"#fff",
                    fontSize:12, fontWeight:700, padding:"3px 8px", borderRadius:6 }}>
                    -{discPct ?? Math.round((1 - salePrice / price) * 100)}%
                  </span>
                </>
              ) : (
                <span className="pd-price-block__final">{fmt(price)}</span>
              )}
            </div>

            {/* Meta grid */}
            <div className="pd-meta-grid">
              {[
                ["✍️", "Tác giả",      product.authorNames?.join(", ")],
                ["🏢", "Nhà xuất bản", product.publisherName],
                ["📄", "Số trang",     product.pageNumber ?? product.page_number ?? "—"],
                ["📦", "Tồn kho",      stock > 0 ? `${stock} cuốn` : "Hết hàng"],
              ].map(([icon, label, value]) => (
                <div key={label} className="pd-meta-item">
                  <span className="pd-meta-item__icon">{icon}</span>
                  <div>
                    <p className="pd-meta-item__label">{label}</p>
                    <p className={`pd-meta-item__value ${
                      label === "Tồn kho" && stock === 0 ? "pd-meta-item__value--out" :
                      label === "Tồn kho" ? "pd-meta-item__value--in" : ""
                    }`}>{value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Qty */}
            <div className="pd-quantity">
              <span className="pd-quantity__label">Số lượng:</span>
              <QtyInput value={qty} onChange={setQty} min={1} max={stock || undefined} />
              <span className="pd-quantity__hint">({stock} có sẵn)</span>
            </div>

            {/* Actions */}
            <div className="pd-actions">
              <button
                className={`pd-actions__cart ${added ? "pd-actions__cart--added" : ""}`}
                onClick={handleAddToCart}
                disabled={stock === 0 || adding}>
                {adding ? "Đang thêm..." : added ? "✓ Đã thêm!" : "🛒 Thêm vào giỏ"}
              </button>
              <button className="pd-actions__buy" onClick={handleBuyNow} disabled={stock === 0}>
                ⚡ Mua ngay
              </button>
            </div>

            <div className="pd-badges">
              {["🚚 Giao hàng toàn quốc","↩️ Đổi trả 30 ngày","✅ Sách chính hãng"].map(b => (
                <span key={b} className="pd-badges__item">{b}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="pd-tabs">
          <div className="pd-tabs__header">
            {TABS.map(t => (
              <button key={t.id}
                className={`pd-tabs__tab ${tab === t.id ? "pd-tabs__tab--active" : ""}`}
                onClick={() => setTab(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
          <div className="pd-tabs__body">
            {tab === "desc"    && <TabDescription product={product} />}
            {tab === "reviews" && <TabReviews productId={id} reviews={reviews} setReviews={setReviews} canReview={canReview} />}
            {tab === "related" && <TabRelated related={related} promotions={promotions} />}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default ProductDetail;