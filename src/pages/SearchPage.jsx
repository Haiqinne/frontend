import { useEffect, useState, useCallback } from "react";
import { useLocation, useNavigate, Link }   from "react-router-dom";
import Header from "../components/common/Header";
import Footer from "../components/common/Footer";
import { searchProducts } from "../api/productApi";
import { useCart }        from "../context/CartContext";
import "../styles/search.css";

const fmt = (n) => Number(n ?? 0).toLocaleString("vi-VN") + "đ";

/* Lấy ảnh đầu tiên từ images[] — hỗ trợ cả string lẫn object */
const getImg = (images) => {
  if (!images?.length) return null;
  const img = images[0];
  return typeof img === "string" ? img : img?.image ?? img?.imageUrl ?? null;
};

/* Lấy tên tác giả */
const getAuthor = (p) => {
  if (Array.isArray(p.authors) && p.authors.length > 0)
    return p.authors.map(a => a.authorName ?? "").filter(Boolean).join(", ");
  if (p.author?.authorName) return p.author.authorName;
  if (typeof p.author === "string") return p.author;
  return null;
};

/* ── Skeleton card ── */
function SkeletonCard() {
  return (
    <div className="sp-card sp-card--skeleton">
      <div className="sp-card__img-wrap sp-skeleton" />
      <div className="sp-card__body">
        <div className="sp-skeleton sp-skeleton--line" style={{ width:"80%", height:14 }} />
        <div className="sp-skeleton sp-skeleton--line" style={{ width:"55%", height:12, marginTop:6 }} />
        <div className="sp-skeleton sp-skeleton--line" style={{ width:"40%", height:16, marginTop:10 }} />
      </div>
    </div>
  );
}

/* ── Product card ── */
function ProductCard({ product, onAddCart }) {
  const navigate = useNavigate();
  const img      = getImg(product.images);
  const author   = getAuthor(product);
  const price    = product.price ?? 0;
  const [adding, setAdding] = useState(false);
  const [added,  setAdded]  = useState(false);

  const handleAdd = async (e) => {
    e.stopPropagation();
    setAdding(true);
    try {
      await onAddCart(product.productId);
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    } catch { /* handled by parent */ }
    finally { setAdding(false); }
  };

  return (
    <div className="sp-card" onClick={() => navigate(`/product/${product.productId}`)}>
      <div className="sp-card__img-wrap">
        {img ? (
          <img src={img} alt={product.productName} className="sp-card__img"
            onError={e => { e.target.style.display="none"; e.target.nextSibling.style.display="flex"; }} />
        ) : null}
        <div className="sp-card__img-fallback" style={{ display: img ? "none" : "flex" }}>
          📖
        </div>
        <div className="sp-card__overlay">
          <button className="sp-card__quick-view"
            onClick={e => { e.stopPropagation(); navigate(`/product/${product.productId}`); }}>
            Xem chi tiết
          </button>
        </div>
      </div>

      <div className="sp-card__body">
        {product.genre?.genreName && (
          <span className="sp-card__genre">{product.genre.genreName}</span>
        )}
        <h3 className="sp-card__name">{product.productName}</h3>
        {author && <p className="sp-card__author">{author}</p>}

        <div className="sp-card__footer">
          <span className="sp-card__price">{fmt(price)}</span>
          <button
            className={`sp-card__btn ${added ? "sp-card__btn--added" : ""}`}
            onClick={handleAdd}
            disabled={adding || (product.stock ?? product.productQuantity ?? 0) === 0}
          >
            {adding ? "..." : added ? "✓" : "+"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── SORT OPTIONS ── */
const SORT_OPTIONS = [
  { value: "default",    label: "Mặc định"       },
  { value: "price_asc",  label: "Giá tăng dần"   },
  { value: "price_desc", label: "Giá giảm dần"   },
  { value: "name_asc",   label: "Tên A → Z"      },
  { value: "name_desc",  label: "Tên Z → A"      },
];

/* ── MAIN ── */
const SearchPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const query = new URLSearchParams(location.search).get("q") ?? "";

  const [products,  setProducts]  = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [total,     setTotal]     = useState(0);
  const [page,      setPage]      = useState(0);
  const [sort,      setSort]      = useState("default");
  const [localQ,    setLocalQ]    = useState(query);
  const SIZE = 20;

  /* Load kết quả */
  const load = useCallback(async (q, p) => {
    if (!q.trim()) return;
    setLoading(true);
    try {
      /* Thử lấy từ sessionStorage trước (đồng bộ với search từ Header) */
      const cached = sessionStorage.getItem("searchResult");
      if (cached && p === 0) {
        const parsed = JSON.parse(cached);
        const list   = parsed.content ?? (Array.isArray(parsed) ? parsed : []);
        if (list.length > 0) {
          setProducts(list);
          setTotal(parsed.totalElements ?? list.length);
          setLoading(false);
          sessionStorage.removeItem("searchResult");
          return;
        }
      }
      /* Fallback: gọi API */
      // 🔥 tách keyword + year giống Header
const parts = q.trim().split(" ");

let year = null;
let keyword = [];

parts.forEach(p => {
  if (!isNaN(p) && p.length === 4) {
    year = p;
  } else {
    keyword.push(p);
  }
});

keyword = keyword.join(" ");

const res = await searchProducts(keyword, year, p, SIZE);
      const list   = res?.content ?? (Array.isArray(res) ? res : []);
      setProducts(list);
      setTotal(res?.totalElements ?? list.length);
    } catch { setProducts([]); setTotal(0); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    setLocalQ(query);
    setPage(0);
    setSort("default");
    load(query, 0);
  }, [query, load]);

  /* Sorted */
  const sorted = [...products].sort((a, b) => {
    if (sort === "price_asc")  return (a.price ?? 0) - (b.price ?? 0);
    if (sort === "price_desc") return (b.price ?? 0) - (a.price ?? 0);
    if (sort === "name_asc")   return (a.productName ?? "").localeCompare(b.productName ?? "");
    if (sort === "name_desc")  return (b.productName ?? "").localeCompare(a.productName ?? "");
    return 0;
  });

  const handleLocalSearch = (e) => {
    e.preventDefault();
    if (!localQ.trim()) return;
    navigate(`/search?q=${encodeURIComponent(localQ.trim())}`);
  };

  const handleAddCart = async (productId) => {

  // chưa login
  if (!localStorage.getItem("token")) {

    // lưu sản phẩm chờ thêm
    localStorage.setItem(
      "pendingCart",
      JSON.stringify({
        productId: productId,
        quantity: 1
      })
    );

    // lưu trang hiện tại
    localStorage.setItem(
      "redirectAfterLogin",
      location.pathname + location.search
    );

    navigate("/login");
    return;
  }

  // đã login
  await addItem(productId, 1);
};

  return (
    <>
      <Header />
      <div className="sp-page">

       

        <div className="sp-container">

          {/* ── Toolbar ── */}
          <div className="sp-toolbar">
            <div className="sp-toolbar__left">
              {query && !loading && (
                <p className="sp-toolbar__info">
                  {total > 0
                    ? <><strong>{total}</strong> kết quả cho "<em>{query}</em>"</>
                    : `Không có kết quả nào cho "${query}"`}
                </p>
              )}
            </div>
            <div className="sp-toolbar__right">
              <label className="sp-toolbar__sort-label">Sắp xếp:</label>
              <select className="sp-toolbar__sort"
                value={sort} onChange={e => setSort(e.target.value)}>
                {SORT_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* ── Grid ── */}
          {loading ? (
            <div className="sp-grid">
              {Array(10).fill(0).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : sorted.length === 0 ? (
            <div className="sp-empty">
              <div className="sp-empty__icon">🔍</div>
              <h3 className="sp-empty__title">Không tìm thấy sách nào</h3>
              <p className="sp-empty__sub">
                Thử tìm với từ khóa khác hoặc duyệt qua cửa hàng của chúng tôi.
              </p>
              <div className="sp-empty__actions">
                <Link to="/shop" className="sp-empty__btn sp-empty__btn--primary">
                  Xem tất cả sách
                </Link>
                <button className="sp-empty__btn sp-empty__btn--outline"
                  onClick={() => { setLocalQ(""); navigate("/search"); }}>
                  Xóa tìm kiếm
                </button>
              </div>
            </div>
          ) : (
            <div className="sp-grid">
              {sorted.map(p => (
                <ProductCard key={p.productId} product={p} onAddCart={handleAddCart} />
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default SearchPage;