import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Header from "../components/common/Header";
import Footer from "../components/common/Footer";
import { getProductsPage } from "../api/productApi";
import { getCategories } from "../api/categoryApi";
import { getAllPromotions } from "../api/promotionApi";

const fmt = (n) => n.toLocaleString("vi-VN") + "đ";

/* ─────────────────────────── STYLES ─────────────────────────── */
const styles = `
  /* Inherits CSS vars from home.css:
     --h-serif, --h-sans, --h-ink, --h-cream, --h-parchment,
     --h-border, --h-muted, --h-amber, --h-amber-lt, --h-amber-pale,
     --h-amber-deep, --h-red, --h-white, --h-shadow-sm, --h-shadow-md,
     --h-r, --h-r-sm, --h-ease
  */

  .sp-root {
    background: var(--h-cream, #ece6de);
    min-height: 100vh;
    font-family: var(--h-sans, 'Nunito', system-ui, sans-serif);
    color: var(--h-ink, #1C1917);
  }

  /* ── Breadcrumb ─────────────────────────────────── */
  .sp-breadcrumb {
    max-width: 1200px;
    margin: 0 auto;
    padding: 16px 24px 0;
    font-size: 12px;
    color: var(--h-muted, #78716C);
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .sp-breadcrumb a {
    color: var(--h-muted, #78716C);
    text-decoration: none;
    font-weight: 600;
    transition: color var(--h-ease, 0.22s ease);
  }
  .sp-breadcrumb a:hover { color: var(--h-amber, #C2700F); }
  .sp-breadcrumb-sep { opacity: 0.5; }
  .sp-breadcrumb-current { color: var(--h-ink, #1C1917); font-weight: 700; }

  /* ── Body layout ────────────────────────────────── */
  .sp-body {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px 24px 64px;
    display: grid;
    grid-template-columns: 232px 1fr;
    gap: 24px;
    align-items: start;
  }

  @media (max-width: 860px) {
    .sp-body { grid-template-columns: 1fr; }
  }

  /* ── Sidebar ────────────────────────────────────── */
  .sp-sidebar { display: flex; flex-direction: column; gap: 14px; }

  .sp-sidebar-box {
    background: var(--h-white, #fff);
    border: 1.5px solid var(--h-border, #E8DECE);
    border-radius: var(--h-r, 16px);
    padding: 20px;
    box-shadow: var(--h-shadow-sm, 0 2px 8px rgba(28,25,23,.06));
  }

  .sp-sidebar-title {
    font-family: var(--h-sans, 'Nunito', sans-serif);
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    color: var(--h-muted, #78716C);
    margin: 0 0 14px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--h-border, #E8DECE);
  }

  .sp-genre-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 10px;
    border-radius: var(--h-r-sm, 10px);
    cursor: pointer;
    font-size: 13px;
    font-weight: 600;
    color: var(--h-ink, #1C1917);
    transition: all var(--h-ease, 0.22s ease);
    margin-bottom: 2px;
    user-select: none;
  }
  .sp-genre-item:hover { background: var(--h-amber-pale, #FEF3E2); color: var(--h-amber, #C2700F); }
  .sp-genre-item.active {
    background: var(--h-amber-pale, #FEF3E2);
    color: var(--h-amber, #C2700F);
    font-weight: 800;
  }

  .sp-genre-count {
    font-size: 11px;
    color: var(--h-muted, #78716C);
    background: #F0EBE3;
    border-radius: 20px;
    padding: 1px 8px;
    font-weight: 700;
  }
  .sp-genre-item.active .sp-genre-count {
    background: rgba(194,112,15,0.15);
    color: var(--h-amber, #C2700F);
  }

  .sp-category-chevron {
    display: inline-block;
    transition: transform var(--h-ease, 0.22s ease);
    font-size: 10px;
    color: var(--h-muted, #78716C);
  }
  .sp-category-item.expanded .sp-category-chevron { transform: rotate(90deg); }
  .sp-category-item.expanded { color: var(--h-amber, #C2700F); }

  .sp-genre-sublist {
    margin: 2px 0 6px 10px;
    padding-left: 10px;
    border-left: 2px solid var(--h-border, #E8DECE);
  }
  .sp-genre-sublist .sp-genre-item { font-size: 12.5px; padding: 6px 10px; }

  .sp-filter-option {
    padding: 8px 10px;
    border-radius: var(--h-r-sm, 10px);
    cursor: pointer;
    font-size: 13px;
    font-weight: 600;
    color: var(--h-ink, #1C1917);
    transition: all var(--h-ease, 0.22s ease);
    margin-bottom: 2px;
    user-select: none;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .sp-filter-option:hover { background: var(--h-amber-pale, #FEF3E2); color: var(--h-amber, #C2700F); }
  .sp-filter-option.active {
    background: var(--h-amber-pale, #FEF3E2);
    color: var(--h-amber, #C2700F);
    font-weight: 800;
  }

  .sp-stars { color: #F59E0B; letter-spacing: 1px; font-size: 13px; }

  /* ── Main ───────────────────────────────────────── */
  .sp-main { min-width: 0; }

  /* Active filter tags */
  .sp-active-filters {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 16px;
  }
  .sp-filter-tag {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: var(--h-amber-pale, #FEF3E2);
    color: var(--h-amber, #C2700F);
    border: 1px solid rgba(194,112,15,0.25);
    border-radius: 20px;
    padding: 4px 12px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    user-select: none;
    transition: background var(--h-ease, 0.22s ease);
    font-family: var(--h-sans, 'Nunito', sans-serif);
  }
  .sp-filter-tag:hover { background: #FDE8C8; }
  .sp-filter-tag-x { font-size: 1rem; line-height: 1; opacity: 0.6; }

  /* Topbar */
  .sp-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 20px;
    background: var(--h-white, #fff);
    border: 1.5px solid var(--h-border, #E8DECE);
    border-radius: var(--h-r, 16px);
    padding: 14px 20px;
    box-shadow: var(--h-shadow-sm);
  }

  .sp-result-count {
    font-size: 13px;
    color: var(--h-muted, #78716C);
    font-weight: 600;
  }
  .sp-result-count strong { color: var(--h-ink, #1C1917); font-weight: 800; }

  .sp-sort-wrap { display: flex; align-items: center; gap: 8px; }
  .sp-sort-label { font-size: 12px; color: var(--h-muted, #78716C); font-weight: 700; }

  .sp-sort-select {
    border: 1.5px solid var(--h-border, #E8DECE);
    border-radius: var(--h-r-sm, 10px);
    padding: 7px 12px;
    font-size: 13px;
    font-family: var(--h-sans, 'Nunito', sans-serif);
    font-weight: 700;
    color: var(--h-ink, #1C1917);
    background: var(--h-white, #fff);
    cursor: pointer;
    outline: none;
    transition: border-color var(--h-ease, 0.22s ease);
  }
  .sp-sort-select:focus { border-color: var(--h-amber, #C2700F); }

  /* ── Book Grid ──────────────────────────────────── */
  .sp-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 18px;
    margin-bottom: 28px;
  }
  @media (max-width: 1100px) { .sp-grid { grid-template-columns: repeat(3, 1fr); } }
  @media (max-width: 640px)  { .sp-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; } }

  /* ── Book Card (same tokens as ProductSection) ── */
  .sp-bc-link { text-decoration: none; display: block; color: inherit; }

  .sp-bc {
    background: var(--h-white, #fff);
    border-radius: var(--h-r, 16px);
    border: 1.5px solid var(--h-border, #E8DECE);
    overflow: hidden;
    transition: transform var(--h-ease, 0.22s ease), box-shadow var(--h-ease, 0.22s ease), border-color var(--h-ease, 0.22s ease);
    box-shadow: var(--h-shadow-sm);
  }
  .sp-bc:hover {
    transform: translateY(-5px);
    box-shadow: var(--h-shadow-md);
    border-color: var(--h-amber-lt, #E8934A);
  }

  .sp-bc-img-wrap {
    position: relative;
    aspect-ratio: 3/4;
    overflow: hidden;
    background: var(--h-parchment, #F5EFE0);
  }
  .sp-bc-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.4s ease;
  }
  .sp-bc:hover .sp-bc-img { transform: scale(1.06); }

  .sp-bc-overlay {
    position: absolute;
    inset: 0;
    background: rgba(186,158,139,0.45);
    opacity: 0;
    transition: opacity var(--h-ease, 0.22s ease);
    pointer-events: none;
  }
  .sp-bc:hover .sp-bc-overlay { opacity: 1; }

  /* circular badge */
  .sp-badge-discount {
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

  .sp-bc-body { padding: 14px 14px 16px; }

  .sp-bc-category {
    font-size: 10px;
    font-weight: 800;
    color: var(--h-amber, #C2700F);
    text-transform: uppercase;
    letter-spacing: 0.6px;
    margin: 0 0 5px;
  }

  .sp-bc-title {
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
    transition: color var(--h-ease, 0.22s ease);
  }
  .sp-bc:hover .sp-bc-title { color: var(--h-amber, #C2700F); }

  .sp-bc-pricing { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

  .sp-bc-price {
    font-size: 15px;
    font-weight: 800;
    color: var(--h-amber, #C2700F);
    font-family: var(--h-sans, 'Nunito', sans-serif);
  }
  .sp-bc-price-orig {
    font-size: 11px;
    color: var(--h-muted, #78716C);
    text-decoration: line-through;
    font-family: var(--h-sans, 'Nunito', sans-serif);
  }

  /* ── Skeleton ───────────────────────────────────── */
  .sp-sk {
    background: var(--h-white, #fff);
    border: 1.5px solid var(--h-border, #E8DECE);
    border-radius: var(--h-r, 16px);
    overflow: hidden;
  }
  .sp-sk-img {
    aspect-ratio: 3/4;
    background: linear-gradient(90deg, var(--h-parchment,#F5EFE0) 25%, #EDE6D8 50%, var(--h-parchment,#F5EFE0) 75%);
    background-size: 200% 100%;
    animation: sp-shimmer 1.4s infinite;
  }
  .sp-sk-body { padding: 14px 14px 16px; }
  .sp-sk-line {
    height: 11px;
    border-radius: 3px;
    background: linear-gradient(90deg, var(--h-parchment,#F5EFE0) 25%, #EDE6D8 50%, var(--h-parchment,#F5EFE0) 75%);
    background-size: 200% 100%;
    animation: sp-shimmer 1.4s infinite;
    margin-bottom: 8px;
  }
  .sp-sk-line.w80 { width: 80%; }
  .sp-sk-line.w60 { width: 60%; }
  .sp-sk-line.w40 { width: 40%; margin-bottom: 0; }

  @keyframes sp-shimmer {
    0%   { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }

  /* ── Empty ──────────────────────────────────────── */
  .sp-empty {
    grid-column: 1/-1;
    text-align: center;
    padding: 64px 0;
    color: var(--h-muted, #78716C);
  }
  .sp-empty-icon { font-size: 3rem; margin-bottom: 12px; }
  .sp-empty p {
    font-family: var(--h-serif, 'Lora', Georgia, serif);
    font-size: 1rem;
    font-style: italic;
    margin: 0;
  }

  /* ── Pagination ─────────────────────────────────── */
  .sp-pagination {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  .sp-page-btn {
    width: 38px;
    height: 38px;
    border-radius: var(--h-r-sm, 10px);
    border: 1.5px solid var(--h-border, #E8DECE);
    background: var(--h-white, #fff);
    font-size: 13px;
    font-family: var(--h-sans, 'Nunito', sans-serif);
    font-weight: 700;
    color: var(--h-ink, #1C1917);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all var(--h-ease, 0.22s ease);
    box-shadow: var(--h-shadow-sm);
  }
  .sp-page-btn:hover:not(:disabled) {
    border-color: var(--h-amber, #C2700F);
    color: var(--h-amber, #C2700F);
    background: var(--h-amber-pale, #FEF3E2);
  }
  .sp-page-btn.active {
    background: linear-gradient(135deg, var(--h-amber, #C2700F), var(--h-amber-lt, #E8934A));
    border-color: transparent;
    color: #fff;
    box-shadow: 0 4px 14px rgba(194,112,15,0.35);
  }
  .sp-page-btn:disabled { opacity: 0.35; cursor: default; }
  .sp-page-ellipsis {
    width: 38px;
    height: 38px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--h-muted, #78716C);
    font-weight: 700;
    font-size: 13px;
  }
`;

/* ─────────────────────── PRICE RANGES ───────────────────────── */
const PRICE_RANGES = [
  { label: "Dưới 50.000đ",        min: 0,      max: 50000   },
  { label: "50.000 – 100.000đ",   min: 50000,  max: 100000  },
  { label: "100.000 – 200.000đ",  min: 100000, max: 200000  },
  { label: "Trên 200.000đ",       min: 200000, max: Infinity },
];

const PER_PAGE = 8;

/* ─────────────────────── COMPONENTS ─────────────────────────── */
function SkeletonCard() {
  return (
    <div className="sp-sk">
      <div className="sp-sk-img" />
      <div className="sp-sk-body">
        <div className="sp-sk-line w80" />
        <div className="sp-sk-line w60" />
        <div className="sp-sk-line w40" />
      </div>
    </div>
  );
}

function BookCard({ book }) {
  const discounted = Math.round(book.price * (1 - book.discount / 100));
  return (
    <Link to={`/product/${book.id}`} className="sp-bc-link">
      <div className="sp-bc">
        <div className="sp-bc-img-wrap">
          <img className="sp-bc-img" src={book.img} alt={book.title} loading="lazy" />
          <div className="sp-bc-overlay" />
          {book.discount > 0 && (
            <span className="sp-badge-discount">-{book.discount}%</span>
          )}
        </div>
        <div className="sp-bc-body">
          {book.category && <p className="sp-bc-category">{book.category}</p>}
          <h3 className="sp-bc-title">{book.title}</h3>
          <div className="sp-bc-pricing">
            <span className="sp-bc-price">{fmt(discounted)}</span>
            {book.discount > 0 && (
              <span className="sp-bc-price-orig">{fmt(book.price)}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

/* ─────────────────────── PAGE ───────────────────────────────── */
const FILTER_LABEL = {
  sale:       "Sản phẩm giảm giá",
  new:        "Sản phẩm mới nhất",
  bestseller: "Bán chạy nhất",
  all:        "Tất cả sản phẩm",
};

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  /* read ?filter= from URL (set by ProductSection "Xem tất cả") */
  const urlFilter = searchParams.get("filter") || "all";

  const [books,      setBooks]      = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(true);

  const [expandedCategory, setExpandedCategory] = useState(null);
  const [selectedGenre,    setSelectedGenre]    = useState(null);
  const [rating,           setRating]           = useState(0);
  const [priceRange,       setPriceRange]       = useState(null);
  const [sort,              setSort]            = useState(
    urlFilter === "sale" ? "discount" : "default"
  );
  const [page, setPage] = useState(1);
  const genreIdParam    = searchParams.get("genreId");
  const categoryIdParam = searchParams.get("categoryId");

  /* flat list of genres across all categories, for counts/labels */
  const genres = categories.flatMap((c) =>
    (c.genres || []).map((g) => ({ ...g, categoryId: c.categoryId }))
  );

  useEffect(() => {
    if (genreIdParam) {
      const id = Number(genreIdParam);
      setSelectedGenre(id);
      const parent = categories.find((c) =>
        (c.genres || []).some((g) => g.genreId === id)
      );
      if (parent) setExpandedCategory(parent.categoryId);
    }
  }, [genreIdParam, categories]);

  useEffect(() => {
    if (categoryIdParam) setExpandedCategory(Number(categoryIdParam));
  }, [categoryIdParam]);

  /* load categories (each embeds its genres) */
  useEffect(() => {
    getCategories().then(setCategories).catch(console.error);
  }, []);

  /* load products + promotions */
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [productRes, promoRes] = await Promise.allSettled([
          getProductsPage(0, 200),
          getAllPromotions(),
        ]);

        const products = productRes.value?.content || productRes.value || [];

        const promoMap = {};
        if (promoRes.status === "fulfilled") {
          (promoRes.value || []).forEach((promo) => {
            promo.products?.forEach((p) => {
              promoMap[p.productId] = Number(p.promotionPercent) || 0;
            });
          });
        }

        const mapped = products.map((p) => ({
          id:       p.productId,
          title:    p.productName,
          price:    p.price || 0,
          discount: promoMap[p.productId] || 0,
          category: p.genreName || "",
          genreId:  p.genreId,
          img:      p.images?.[0] ||
            "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=540&fit=crop",
        }));

        setBooks(mapped);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  /* genre counts */
  const genreCounts = genres.reduce((acc, g) => {
    acc[g.genreId] = books.filter(b => String(b.genreId) === String(g.genreId)).length;
    return acc;
  }, {});

  /* filter */
  let filtered = books;

  /* apply URL filter first */
  if (urlFilter === "sale")             filtered = filtered.filter(b => b.discount > 0);
  /* "new" and "bestseller" rely on the order from the API, no extra filter needed */

  if (selectedGenre)
    filtered = filtered.filter(b => String(b.genreId) === String(selectedGenre));

  if (priceRange)
    filtered = filtered.filter(b => {
      const eff = Math.round(b.price * (1 - b.discount / 100));
      return eff >= priceRange.min && eff < priceRange.max;
    });

  /* sort */
  const sorted = [...filtered];
  if (sort === "priceAsc")  sorted.sort((a, b) => a.price - b.price);
  if (sort === "priceDesc") sorted.sort((a, b) => b.price - a.price);
  if (sort === "discount")  sorted.sort((a, b) => b.discount - a.discount);
  if (sort === "nameAsc")   sorted.sort((a, b) => a.title.localeCompare(b.title));

  const totalPages   = Math.ceil(sorted.length / PER_PAGE);
  const displayBooks = sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const handleCategory = (id) => {
    setExpandedCategory((prev) => (prev === id ? null : id));
  };
  const handleGenre = (id) => { setSelectedGenre(id); setPage(1); };
  const handlePrice = (r)  => { setPriceRange(prev => prev === r ? null : r); setPage(1); };
  const handleRating = (r) => { setRating(prev => prev === r ? 0 : r); setPage(1); };

  /* clear URL filter */
  const clearUrlFilter = () => {
    setSearchParams({});
    setPage(1);
  };

  /* active tags */
  const tags = [];
  if (urlFilter !== "all") tags.push({ label: FILTER_LABEL[urlFilter], clear: clearUrlFilter });
  if (selectedGenre) {
    const g = genres.find(x => x.genreId === selectedGenre);
    tags.push({ label: g?.genreName || "Thể loại", clear: () => { setSelectedGenre(null); setPage(1); } });
  }
  if (rating > 0)    tags.push({ label: `${rating}★ trở lên`, clear: () => { setRating(0); setPage(1); } });
  if (priceRange)    tags.push({ label: priceRange.label, clear: () => { setPriceRange(null); setPage(1); } });

  /* pagination */
  const pageNums = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const nums = [1];
    if (page > 3)            nums.push("...");
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) nums.push(i);
    if (page < totalPages - 2) nums.push("...");
    nums.push(totalPages);
    return nums;
  };

  const pageTitle = FILTER_LABEL[urlFilter] || "Cửa hàng";

  return (
    <div className="sp-root">
      <style>{styles}</style>
      <Header />

      {/* Breadcrumb */}
      <nav className="sp-breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span className="sp-breadcrumb-sep">›</span>
        <span className="sp-breadcrumb-current">{pageTitle}</span>
      </nav>

      <div className="sp-body">
        {/* ── SIDEBAR ── */}
        <aside className="sp-sidebar">

          {/* Category → Genre */}
          <div className="sp-sidebar-box">
            <p className="sp-sidebar-title">Danh mục</p>
            <div
              className={`sp-genre-item ${!selectedGenre ? "active" : ""}`}
              onClick={() => { handleGenre(null); setExpandedCategory(null); }}
            >
              <span>Tất cả</span>
              <span className="sp-genre-count">{books.length}</span>
            </div>
            {categories.map((c) => {
              const isExpanded = expandedCategory === c.categoryId;
              const catGenres = c.genres || [];
              return (
                <div key={c.categoryId}>
                  <div
                    className={`sp-genre-item sp-category-item ${isExpanded ? "expanded" : ""}`}
                    onClick={() => handleCategory(c.categoryId)}
                  >
                    <span>{c.categoryName}</span>
                    <span className="sp-category-chevron">▶</span>
                  </div>
                  {isExpanded && (
                    <div className="sp-genre-sublist">
                      {catGenres.length === 0 && (
                        <div style={{ fontSize: "12px", color: "var(--h-muted)", padding: "4px 10px" }}>
                          Chưa có thể loại
                        </div>
                      )}
                      {catGenres.map((g) => (
                        <div
                          key={g.genreId}
                          className={`sp-genre-item ${selectedGenre === g.genreId ? "active" : ""}`}
                          onClick={() => handleGenre(g.genreId)}
                        >
                          <span>{g.genreName}</span>
                          <span className="sp-genre-count">{genreCounts[g.genreId] || 0}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Price */}
          <div className="sp-sidebar-box">
            <p className="sp-sidebar-title">Khoảng giá</p>
            {PRICE_RANGES.map((r) => (
              <div
                key={r.label}
                className={`sp-filter-option ${priceRange === r ? "active" : ""}`}
                onClick={() => handlePrice(r)}
              >
                {r.label}
              </div>
            ))}
          </div>

          {/* Rating */}
          <div className="sp-sidebar-box">
            <p className="sp-sidebar-title">Đánh giá</p>
            {[5, 4, 3].map((r) => (
              <div
                key={r}
                className={`sp-filter-option ${rating === r ? "active" : ""}`}
                onClick={() => handleRating(r)}
              >
                <span className="sp-stars">{"★".repeat(r)}{"☆".repeat(5 - r)}</span>
                {r < 5 && <span style={{ fontSize: "12px", color: "var(--h-muted)" }}>trở lên</span>}
              </div>
            ))}
          </div>
        </aside>

        {/* ── MAIN ── */}
        <main className="sp-main">

          {/* Active filter tags */}
          {tags.length > 0 && (
            <div className="sp-active-filters">
              {tags.map((t, i) => (
                <span key={i} className="sp-filter-tag" onClick={t.clear}>
                  {t.label}
                  <span className="sp-filter-tag-x">×</span>
                </span>
              ))}
            </div>
          )}

          {/* Topbar */}
          <div className="sp-topbar">
            <span className="sp-result-count">
              Hiển thị <strong>{displayBooks.length}</strong> / <strong>{sorted.length}</strong> sản phẩm
            </span>
            <div className="sp-sort-wrap">
              <span className="sp-sort-label">Sắp xếp:</span>
              <select
                className="sp-sort-select"
                value={sort}
                onChange={(e) => { setSort(e.target.value); setPage(1); }}
              >
                <option value="default">Mặc định</option>
                <option value="priceAsc">Giá tăng dần</option>
                <option value="priceDesc">Giá giảm dần</option>
                <option value="discount">Giảm giá nhiều nhất</option>
                <option value="nameAsc">Tên A → Z</option>
              </select>
            </div>
          </div>

          {/* Grid */}
          <div className="sp-grid">
            {loading
              ? Array.from({ length: PER_PAGE }).map((_, i) => <SkeletonCard key={i} />)
              : displayBooks.length > 0
                ? displayBooks.map(b => <BookCard key={b.id} book={b} />)
                : (
                  <div className="sp-empty">
                    <div className="sp-empty-icon">📚</div>
                    <p>Không tìm thấy sản phẩm phù hợp</p>
                  </div>
                )
            }
          </div>

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="sp-pagination">
              <button
                className="sp-page-btn"
                onClick={() => setPage(p => p - 1)}
                disabled={page === 1}
              >‹</button>

              {pageNums().map((n, i) =>
                n === "..."
                  ? <span key={`e${i}`} className="sp-page-ellipsis">…</span>
                  : (
                    <button
                      key={n}
                      className={`sp-page-btn ${page === n ? "active" : ""}`}
                      onClick={() => setPage(n)}
                    >{n}</button>
                  )
              )}

              <button
                className="sp-page-btn"
                onClick={() => setPage(p => p + 1)}
                disabled={page === totalPages}
              >›</button>
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default ShopPage;