import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "../../../styles/navbar.css";
import { getCategories } from "../../../api/categoryApi";
import { DEFAULT_CATEGORY_ICON } from "../../../utils/categoryIcons";
import CategoryIcon from "../../../components/common/CategoryIcon";

const Navbar = () => {
  const [dropOpen, setDropOpen] = useState(false);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();

        const mapped = data.map((c) => ({
          id: c.categoryId,
          label: c.categoryName,
          icon: c.icon || DEFAULT_CATEGORY_ICON,
        }));

        setCategories(mapped);
      } catch (err) {
        console.error("Load categories error:", err);
      }
    };

    fetchCategories();
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar__inner">
        <ul className="navbar__menu">

          <li className="navbar__item">
            <Link to="/" className="navbar__link">Trang chủ</Link>
          </li>

          <li
            className={`navbar__item navbar__item--dropdown ${dropOpen ? "open" : ""}`}
            onMouseEnter={() => setDropOpen(true)}
            onMouseLeave={() => setDropOpen(false)}
          >
            <span className="navbar__link navbar__link--drop">
              Danh mục
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"
                style={{
                  marginLeft: 4,
                  transition: "transform 0.2s",
                  transform: dropOpen ? "rotate(180deg)" : "rotate(0)"
                }}>
                <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5"
                  strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>

            <div className="navbar__dropdown">
              <div className="navbar__dropdown-inner">
                <p className="navbar__dropdown-heading">Chọn thể loại sách</p>

                <div className="navbar__dropdown-grid">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/shop?categoryId=${cat.id}`}
                      className="navbar__dropdown-item"
                    >
                      <span className="navbar__dropdown-icon">
                        <CategoryIcon name={cat.icon} size={18} />
                      </span>
                      <span>{cat.label}</span>
                    </Link>
                  ))}
                </div>

                <div className="navbar__dropdown-footer">
                  <Link to="/shop" className="navbar__dropdown-all">
                    Xem tất cả thể loại →
                  </Link>
                </div>
              </div>
            </div>
          </li>

          <li className="navbar__item">
            <Link to="/shop?sale=true" className="navbar__link navbar__link--sale">
              🛍️ Mua sắm
            </Link>
          </li>

          <li className="navbar__item">
            <Link to="/about" className="navbar__link">Giới thiệu</Link>
          </li>

        </ul>

        <div className="navbar__right">
          <span className="navbar__badge">🚚 Miễn phí ship đơn từ 300K</span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;