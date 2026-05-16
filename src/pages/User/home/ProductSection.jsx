import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getAllProducts, getNewArrivals } from "../../../api/productApi";
import { getAllPromotions } from "../../../api/promotionApi";

const fmt = (n) => n.toLocaleString("vi-VN") + "đ";

/*
  Dùng đúng CSS variables từ home.css:
  --h-serif, --h-sans, --h-ink, --h-cream, --h-parchment,
  --h-border, --h-muted, --h-amber, --h-amber-lt, --h-amber-pale,
  --h-amber-deep, --h-red, --h-white, --h-shadow-sm, --h-shadow-md,
  --h-r, --h-r-sm, --h-ease
*/

const styles = `
  .ps-wrap {
    font-family: var(--h-sans, 'Nunito', system-ui, sans-serif);
    background: transparent;
    padding: 0;
  }

  /* ── Section header ─────────────────────────────── */
  .ps-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    margin-bottom: 24px;
    gap: 16px;
  }

  .ps-head-title {
    font-family: var(--h-serif, 'Lora', Georgia, serif);
    font-size: 24px;
    font-weight: 700;
    color: var(--h-ink, #1C1917);
    margin: 0 0 4px;
    line-height: 1.2;
  }

  .ps-head-sub {
    font-size: 13px;
    color: var(--h-muted, #78716C);
    margin: 0;
  }

  .ps-see-more {
    font-size: 13px;
    font-weight: 700;
    color: var(--h-amber, #C2700F);
    text-decoration: none;
    white-space: nowrap;
    flex-shrink: 0;
    transition: color var(--h-ease, 0.22s ease);
  }
  .ps-see-more:hover { color: var(--h-amber-deep, #92400E); }

  /* ── Carousel wrapper ───────────────────────────── */
  .ps-carousel-wrap { position: relative; }

  .ps-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 18px;
  }

  @media (max-width: 1024px) { .ps-grid { grid-template-columns: repeat(4, 1fr); } }
  @media (max-width: 768px)  { .ps-grid { grid-template-columns: repeat(3, 1fr); } }
  @media (max-width: 480px)  { .ps-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; } }

  /* ── Nav arrows ─────────────────────────────────── */
  .ps-arrow {
    position: absolute;
    top: 38%;
    transform: translateY(-50%);
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: var(--h-white, #fff);
    border: 1.5px solid var(--h-border, #E8DECE);
    box-shadow: 0 2px 8px rgba(28,25,23,0.12);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
    color: var(--h-muted, #78716C);
    transition: box-shadow 0.22s ease, color 0.22s ease, border-color 0.22s ease;
  }
  .ps-arrow:hover {
    box-shadow: 0 4px 16px rgba(28,25,23,0.18);
    color: var(--h-amber, #C2700F);
    border-color: var(--h-amber, #C2700F);
  }
  .ps-arrow.prev { left: -18px; }
  .ps-arrow.next { right: -18px; }

  /* ── Book Card ──────────────────────────────────── */
  .bc-link { text-decoration: none; display: block; color: inherit; }

  .bc {
    background: var(--h-white, #fff);
    border-radius: var(--h-r, 16px);
    border: 1.5px solid var(--h-border, #E8DECE);
    overflow: hidden;
    transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
    box-shadow: 0 2px 8px rgba(28,25,23,0.06);
  }
  .bc:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 28px rgba(28,25,23,0.10);
    border-color: var(--h-amber-lt, #E8934A);
  }

  .bc-img-wrap {
    position: relative;
    width: 100%;
    aspect-ratio: 3/4;
    overflow: hidden;
    background: var(--h-parchment, #F5EFE0);
  }
  .bc-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.4s ease;
  }
  .bc:hover .bc-img { transform: scale(1.06); }

  .bc-hover-overlay {
    position: absolute;
    inset: 0;
    background: rgba(186,158,139,0.45);
    opacity: 0;
    transition: opacity 0.22s ease;
    pointer-events: none;
  }
  .bc:hover .bc-hover-overlay { opacity: 1; }

  /* circular discount badge */
  .bc-badge-discount {
    position: absolute;
    top: 10px;
    right: 10px;
    width: 42px;
    height: 42px;
    border-radius: 50%;
    background: var(--h-red, #DC2626);
    color: #fff;
    font-size: 0.68rem;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2;
    box-shadow: 0 2px 6px rgba(220,38,38,0.4);
    font-family: var(--h-sans, 'Nunito', sans-serif);
    line-height: 1.1;
    text-align: center;
  }

  .bc-badge-new {
    position: absolute;
    top: 10px;
    right: 10px;
    background: #2563EB;
    color: #fff;
    font-size: 0.6rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    padding: 3px 9px;
    border-radius: 20px;
    z-index: 2;
    text-transform: uppercase;
    font-family: var(--h-sans, 'Nunito', sans-serif);
  }

  .bc-badge-hot {
    position: absolute;
    top: 10px;
    left: 10px;
    background: #EA580C;
    color: #fff;
    font-size: 0.6rem;
    font-weight: 800;
    letter-spacing: 0.06em;
    padding: 3px 9px;
    border-radius: 20px;
    z-index: 2;
    text-transform: uppercase;
    font-family: var(--h-sans, 'Nunito', sans-serif);
  }

  .bc-body { padding: 14px 14px 16px; }

  .bc-category {
    font-size: 10px;
    font-weight: 800;
    color: var(--h-amber, #C2700F);
    text-transform: uppercase;
    letter-spacing: 0.6px;
    margin: 0 0 5px;
  }

  .bc-title {
    font-family: var(--h-serif, 'Lora', Georgia, serif);
    font-size: 14px;
    font-weight: 700;
    color: var(--h-ink, #1C1917);
    line-height: 1.35;
    margin: 0 0 8px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    min-height: 2.4em;
    transition: color 0.22s ease;
  }
  .bc:hover .bc-title { color: var(--h-amber, #C2700F); }

  .bc-pricing { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

  .bc-price {
    font-size: 15px;
    font-weight: 800;
    color: var(--h-amber, #C2700F);
    font-family: var(--h-sans, 'Nunito', sans-serif);
  }
  .bc-price-orig {
    font-size: 11px;
    color: var(--h-muted, #78716C);
    text-decoration: line-through;
    font-family: var(--h-sans, 'Nunito', sans-serif);
  }

  /* ── Skeleton ───────────────────────────────────── */
  .bc-sk {
    background: var(--h-white, #fff);
    border-radius: var(--h-r, 16px);
    border: 1.5px solid var(--h-border, #E8DECE);
    overflow: hidden;
  }
  .bc-sk-img {
    aspect-ratio: 3/4;
    background: linear-gradient(90deg, var(--h-parchment,#F5EFE0) 25%, #EDE6D8 50%, var(--h-parchment,#F5EFE0) 75%);
    background-size: 200% 100%;
    animation: ps-shimmer 1.5s infinite;
  }
  .bc-sk-body { padding: 14px 14px 16px; }
  .bc-sk-line {
    height: 11px;
    border-radius: 3px;
    background: linear-gradient(90deg, var(--h-parchment,#F5EFE0) 25%, #EDE6D8 50%, var(--h-parchment,#F5EFE0) 75%);
    background-size: 200% 100%;
    animation: ps-shimmer 1.5s infinite;
    margin-bottom: 8px;
  }
  .bc-sk-line.w80 { width: 80%; }
  .bc-sk-line.w60 { width: 60%; }
  .bc-sk-line.w40 { width: 40%; margin-bottom: 0; }

  @keyframes ps-shimmer {
    0%   { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }

  .ps-empty {
    grid-column: 1/-1;
    text-align: center;
    padding: 48px 0;
    color: var(--h-muted, #78716C);
    font-size: 0.9rem;
    font-family: var(--h-sans, 'Nunito', sans-serif);
  }
    .ps-arrow svg {
  width: 18px;
  height: 18px;
  stroke: #78716C;
  transition: 0.2s;
}

.ps-arrow:hover svg {
  stroke: #C2700F;
}
`;

function BookCard({ book, showNew, showHot }) {
  const discounted = Math.round(book.price * (1 - book.discount / 100));

  return (
    <Link to={`/product/${book.id}`} className="bc-link">
      <div className="bc">
        <div className="bc-img-wrap">
          <img className="bc-img" src={book.img} alt={book.title} loading="lazy" />
          <div className="bc-hover-overlay" />
          {book.discount > 0 && (
            <span className="bc-badge-discount">-{book.discount}%</span>
          )}
          {showNew && !book.discount && (
            <span className="bc-badge-new">Mới</span>
          )}
          {showHot && (
            <span className="bc-badge-hot">🔥 Hot</span>
          )}
        </div>
        <div className="bc-body">
          {book.category && <p className="bc-category">{book.category}</p>}
          <h3 className="bc-title">{book.title}</h3>
          <div className="bc-pricing">
            <span className="bc-price">{fmt(discounted)}</span>
            {book.discount > 0 && (
              <span className="bc-price-orig">{fmt(book.price)}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

function SkeletonCard() {
  return (
    <div className="bc-sk">
      <div className="bc-sk-img" />
      <div className="bc-sk-body">
        <div className="bc-sk-line w80" />
        <div className="bc-sk-line w60" />
        <div className="bc-sk-line w40" />
      </div>
    </div>
  );
}

const VISIBLE = 5;

const ProductSection = ({ title, subtitle, filter = "all", limit = 10 }) => {
  const [books,   setBooks]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [page,    setPage]    = useState(0);

  useEffect(() => {
    setPage(0);
    const fetchData = async () => {
      setLoading(true);
      try {
        const productData =
          filter === "new" ? await getNewArrivals() : await getAllProducts();

        const products = productData?.content || productData || [];

        let promotions = [];
        try { promotions = await getAllPromotions(); } catch {}

        const promoMap = {};
        promotions.forEach((promo) => {
          promo.products?.forEach((p) => {
            promoMap[p.productId] = Number(p.promotionPercent) || 0;
          });
        });

        const mapped = products.map((p) => ({
          id:       p.productId,
          title:    p.productName,
          price:    p.price || 0,
          discount: promoMap[p.productId] || 0,
          category: p.genreName || "",
          img:      p.images?.[0] ||
            "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400",
        }));

        const final =
          filter === "sale" ? mapped.filter((b) => b.discount > 0) : mapped;

        setBooks(final.slice(0, limit));
      } catch (err) {
        console.error(err);
        setBooks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [filter, limit]);

  const totalPages = Math.ceil(books.length / VISIBLE);
  const visible    = books.slice(page * VISIBLE, page * VISIBLE + VISIBLE);

  const showNew = filter === "new";
  const showHot = filter === "bestseller";

  /* "Xem tất cả" link → /shop?filter=<filter> */
  const shopLink = filter === "all" ? "/shop" : `/shop?filter=${filter}`;

  return (
    <>
      <style>{styles}</style>
      <section className="ps-wrap">
        {/* Header — dùng class từ home.css */}
        <div className="section__header ps-head">
          <div>
            <h2 className="section__title ps-head-title">{title}</h2>
            {subtitle && <p className="section__sub ps-head-sub">{subtitle}</p>}
          </div>
          <Link to={shopLink} className="section__see-all ps-see-more">
            Xem tất cả →
          </Link>
        </div>

        <div className="ps-carousel-wrap">
          {!loading && page > 0 && (
            <button
  className="ps-arrow prev"
  onClick={() => setPage(p => p - 1)}
  aria-label="Trước"
>
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="15 18 9 12 15 6" />
  </svg>
</button>
          )}

          <div className="ps-grid">
            {loading
              ? Array.from({ length: VISIBLE }).map((_, i) => <SkeletonCard key={i} />)
              : visible.length > 0
                ? visible.map((b) => (
                    <BookCard key={b.id} book={b} showNew={showNew} showHot={showHot} />
                  ))
                : <p className="ps-empty">Không có sản phẩm</p>
            }
          </div>

          {!loading && page < totalPages - 1 && (
            <button
  className="ps-arrow next"
  onClick={() => setPage(p => p + 1)}
  aria-label="Tiếp"
>
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="9 18 15 12 9 6" />
  </svg>
</button>
          )}
        </div>
      </section>
    </>
  );
};

export default ProductSection;