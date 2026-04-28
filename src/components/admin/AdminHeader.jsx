import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";

const PAGE_TITLES = {
  "/admin":             ["Dashboard",    "Tổng quan hệ thống"],
  "/admin/books":       ["Sản phẩm",     "Quản lý danh sách sách"],
  "/admin/categories":  ["Danh mục",     "Quản lý danh mục sách"],
  "/admin/genres":      ["Thể loại",     "Quản lý thể loại sách"],
  "/admin/orders":      ["Đơn hàng",     "Quản lý đơn hàng"],
  "/admin/users":       ["Người dùng",   "Quản lý tài khoản"],
  "/admin/promotions":  ["Khuyến mãi",   "Quản lý chương trình khuyến mãi"],
  "/admin/reviews":     ["Đánh giá",     "Kiểm duyệt đánh giá sản phẩm"],
};

const AdminHeader = ({ onMenuClick }) => {
  const location = useLocation();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const [title, sub] = PAGE_TITLES[location.pathname] || ["Admin", ""];
  const fmt = (d) =>
    `${d.getHours().toString().padStart(2,"0")}:${d.getMinutes().toString().padStart(2,"0")}:${d.getSeconds().toString().padStart(2,"0")}`;

  return (
    <header className="adm-header">
      {/* Hamburger — only visible on mobile via CSS */}
      <button className="adm-hamburger" onClick={onMenuClick} aria-label="Menu" style={{ display: "none" }}>
        <span /><span /><span />
      </button>

      <div className="adm-header__left">
        <div className="adm-header__title">{title}</div>
        {sub && <div className="adm-header__breadcrumb">Admin / {title}</div>}
      </div>

      <div className="adm-header__right">
        <div className="adm-header__time">{fmt(time)}</div>
        <button className="adm-header__btn" title="Thông báo">
          🔔
          <span className="adm-header__notif-dot" />
        </button>
        <button className="adm-header__btn" title="Cài đặt">⚙️</button>
      </div>
    </header>
  );
};

export default AdminHeader;