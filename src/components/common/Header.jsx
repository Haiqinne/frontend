import { useState, useEffect, useRef } from "react";
import { Link, useNavigate }           from "react-router-dom";
import "../../styles/header.css";
import { searchProducts } from "../../api/productApi";
import { useCart }        from "../../context/CartContext";
import logo from "../../assets/logo.png";

const Header = () => {
  const navigate = useNavigate();
  const token    = localStorage.getItem("token");
  const username = localStorage.getItem("username");

  const [search,      setSearch]      = useState("");
  const [menuOpen,    setMenuOpen]    = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggest, setShowSuggest] = useState(false);
  const searchRef = useRef();

  const { cartCount } = useCart();

  const handleLogout = () => {
    ["token","userId","username","role"].forEach(k => localStorage.removeItem(k));
    setMenuOpen(false);
    navigate("/");
    window.location.reload();
  };

  /* ── Search debounce ── */
  useEffect(() => {
    if (!search.trim()) { setSuggestions([]); setShowSuggest(false); return; }
    const t = setTimeout(async () => {
      try {
        // tách giống handleSearch
const parts = search.trim().split(" ");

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

const res = await searchProducts(keyword, year, 0, 5);
        const list = res?.content ?? [];
        setSuggestions(list);
        setShowSuggest(list.length > 0);
      } catch { /* ignore */ }
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  /* ── Click outside ── */
  useEffect(() => {
    const fn = (e) => {
      if (!searchRef.current?.contains(e.target)) setShowSuggest(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  /* ── Close mobile menu on resize ── */
  useEffect(() => {
    const fn = () => { if (window.innerWidth > 640) setMenuOpen(false); };
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  const handleSearch = async (e) => {
  e?.preventDefault();
  if (!search.trim()) return;

  // 🔥 tách keyword và year
  const parts = search.trim().split(" ");

  let year = null;
  let keyword = [];

  parts.forEach(p => {
    if (!isNaN(p) && p.length === 4) {
      year = p; // nếu là số 4 chữ số → year
    } else {
      keyword.push(p);
    }
  });

  keyword = keyword.join(" ");

  const res = await searchProducts(keyword, year);

  sessionStorage.setItem("searchResult", JSON.stringify(res));
  navigate(`/search?q=${encodeURIComponent(search.trim())}`);

  setShowSuggest(false);
  setMenuOpen(false);
};

  const goDetail = (id) => {
    navigate(`/product/${id}`);
    setShowSuggest(false);
    setSearch("");
  };

  const getImgSrc = (images) => {
    if (!images?.length) return "";
    const img = images[0];
    return typeof img === "string" ? img : img?.image ?? img?.imageUrl ?? "";
  };

  return (
    <header className="hdr">
      <div className="hdr__inner">

        {/* Logo */}
        <Link to="/" className="hdr__logo">
  <img src={logo} alt="Haiqin" className="hdr__logo-img" />
  <span className="hdr__logo-text">Haiqin</span>
</Link>


        {/* Search */}
        <form className="hdr__search" onSubmit={handleSearch} ref={searchRef}>
          <span className="hdr__search-icon">🔍</span>
          <input
            className="hdr__search-input"
            type="text"
            placeholder="Tìm kiếm sách, tác giả..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowSuggest(true)}
            autoComplete="off"
          />
          <button type="submit" className="hdr__search-btn">Tìm</button>

          {/* Suggest dropdown */}
          {showSuggest && suggestions.length > 0 && (
            <div className="hdr__suggest">
              {suggestions.map(p => (
                <div key={p.productId} className="hdr__suggest-item"
                  onMouseDown={() => goDetail(p.productId)}>
                  <img src={getImgSrc(p.images)} alt="" />
                  <div>
                    <p>{p.productName}</p>
                    <span>{p.price?.toLocaleString("vi-VN")}đ</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </form>

        {/* Desktop Actions */}
        <div className="hdr__actions">
          <Link to="/cart" className="hdr__cart">
            <span className="hdr__cart-icon">🛒</span>
            <span className="hdr__cart-label">Giỏ hàng</span>
            {cartCount > 0 && (
              <span className="hdr__cart-badge">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          {token ? (
            <div className="hdr__user">
              <Link to="/profile" className="hdr__avatar" title={username ?? "Tài khoản"}>
                👤
              </Link>
              <button className="hdr__logout" onClick={handleLogout}>
                Đăng xuất
              </button>
            </div>
          ) : (
            <div className="hdr__auth">
              <Link to="/login"    className="hdr__login">Đăng nhập</Link>
              <Link to="/register" className="hdr__register">Đăng ký</Link>
            </div>
          )}
        </div>

        {/* Hamburger (mobile) */}
        <button className="hdr__hamburger" onClick={() => setMenuOpen(v => !v)}
          aria-label="Menu">
          <span className={`hdr__ham-line ${menuOpen ? "open" : ""}`} />
          <span className={`hdr__ham-line ${menuOpen ? "open" : ""}`} />
          <span className={`hdr__ham-line ${menuOpen ? "open" : ""}`} />
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="hdr__mobile">
          <form className="hdr__mobile-search"
            onSubmit={e => { handleSearch(e); }}>
            <input
              placeholder="Tìm kiếm sách..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button type="submit">Tìm</button>
          </form>

          <div className="hdr__mobile-links">
            <Link to="/"      onClick={() => setMenuOpen(false)}>🏠 Trang chủ</Link>
            <Link to="/shop"  onClick={() => setMenuOpen(false)}>🛍️ Cửa hàng</Link>
            <Link to="/cart"  onClick={() => setMenuOpen(false)}>
              🛒 Giỏ hàng {cartCount > 0 && `(${cartCount})`}
            </Link>
            {token ? (
              <>
                <Link to="/profile" onClick={() => setMenuOpen(false)}>👤 Tài khoản</Link>
                <button onClick={handleLogout}>🚪 Đăng xuất</button>
              </>
            ) : (
              <>
                <Link to="/login"    onClick={() => setMenuOpen(false)}>Đăng nhập</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)}>Đăng ký</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;