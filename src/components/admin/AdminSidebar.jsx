import { NavLink, useNavigate } from "react-router-dom";

const NAV = [
  {
    section: "Tổng quan",
    items: [{ to: "/admin", icon: "▦", label: "Dashboard", end: true }],
  },
  {
    section: "Quản lý nội dung",
    items: [
      { to: "/admin/books",      icon: "📚", label: "Sản phẩm" },
      { to: "/admin/categories", icon: "🗂", label: "Danh mục" },
      { to: "/admin/genres",     icon: "🏷", label: "Thể loại" },
      { to: "/admin/authors",    icon: "✍️", label: "Tác giả" },
      { to: "/admin/publishers", icon: "🏢", label: "Nhà xuất bản" },
    ],
  },
  {
    section: "Vận hành",
    items: [
      { to: "/admin/orders", icon: "📦", label: "Đơn hàng", badge: 3 },
      { to: "/admin/users",  icon: "👥", label: "Người dùng" },
    ],
  },
  {
    section: "Marketing",
    items: [
      { to: "/admin/promotions", icon: "🎁", label: "Khuyến mãi" },
      { to: "/admin/reviews",    icon: "⭐", label: "Đánh giá", badge: 5 },
    ],
  },
];

const AdminSidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
    window.location.reload();
  };

  return (
    <aside className={`adm-sidebar ${isOpen ? "open" : ""}`}>
      {/* Brand */}
      <div
        className="adm-sidebar__brand"
        onClick={() => navigate("/")}
      >
        <div className="adm-sidebar__brand-icon">📚</div>
        <div>
          <div className="adm-sidebar__brand-name">Haiqin Admin</div>
          <div className="adm-sidebar__brand-sub">Control Panel</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="adm-sidebar__nav">
        {NAV.map((group) => (
          <div key={group.section}>
            <div className="adm-sidebar__section-label">{group.section}</div>
            {group.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `adm-nav-link ${isActive ? "active" : ""}`}
                onClick={onClose}
              >
                <span className="adm-nav-link__icon">{item.icon}</span>
                <span>{item.label}</span>
                {item.badge && (
                  <span className="adm-nav-link__badge">{item.badge}</span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="adm-sidebar__footer">
        <div className="adm-sidebar__user">
          <div className="adm-sidebar__avatar">👤</div>
          <div>
            <div className="adm-sidebar__uname">Admin</div>
            <div className="adm-sidebar__urole">Quản trị viên</div>
          </div>
        </div>
        <button
          className="adm-nav-link"
          style={{ color: "#EF4444", marginTop: 4 }}
          onClick={handleLogout}
        >
          <span className="adm-nav-link__icon">🚪</span>
          Đăng xuất
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;