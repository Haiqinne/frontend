import "../../styles/footer.css";

const Footer = () => {
  return (
    <footer className="ftr">

      {/* ── Top band ── */}
      <div className="ftr__top">
        <div className="ftr__top-inner">
          <span className="ftr__top-text">🚚 Miễn phí vận chuyển đơn từ 300K</span>
          <span className="ftr__top-divider" />
          <span className="ftr__top-text">↩️ Đổi trả trong 30 ngày</span>
          <span className="ftr__top-divider" />
          <span className="ftr__top-text">✅ Sách chính hãng 100%</span>
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="ftr__main">
        <div className="ftr__inner">

          {/* Brand column */}
          <div className="ftr__brand">
            <div className="ftr__logo">
              <span className="ftr__logo-icon">📚</span>
              <span className="ftr__logo-text">Haiqin</span>
            </div>
            <p className="ftr__tagline">
              Mỗi cuốn sách là một thế giới mới.<br />
              Khám phá tri thức cùng chúng tôi.
            </p>
            {/* Social links */}
            <div className="ftr__social">
              <a href="#" target="_blank" rel="noreferrer" className="ftr__social-btn ftr__social-btn--fb">
                <span>f</span>
                <span className="ftr__social-label">Facebook</span>
              </a>
              <a href="#" target="_blank" rel="noreferrer" className="ftr__social-btn ftr__social-btn--ig">
                <span>◎</span>
                <span className="ftr__social-label">Instagram</span>
              </a>
              <a href="#" target="_blank" rel="noreferrer" className="ftr__social-btn ftr__social-btn--za">
                <span>Z</span>
                <span className="ftr__social-label">Zalo</span>
              </a>
            </div>
          </div>

          {/* Contact */}
          <div className="ftr__col">
            <h3 className="ftr__col-title">📞 Liên hệ</h3>
            <ul className="ftr__list">
              <li className="ftr__list-item">
                <span className="ftr__list-icon">✉️</span>
                <a href="mailto:bookstore@gmail.com">bookstore@gmail.com</a>
              </li>
              <li className="ftr__list-item">
                <span className="ftr__list-icon">📱</span>
                <a href="tel:0123456789">0123 456 789</a>
              </li>
              <li className="ftr__list-item">
                <span className="ftr__list-icon">🕐</span>
                <span>8:00 – 21:00 mỗi ngày</span>
              </li>
            </ul>
          </div>

          {/* Address */}
          <div className="ftr__col">
            <h3 className="ftr__col-title">📍 Địa chỉ</h3>
            <ul className="ftr__list">
              <li className="ftr__list-item">
                <span className="ftr__list-icon">🏫</span>
                <span>Trường CNTT &amp; TT</span>
              </li>
              <li className="ftr__list-item">
                <span className="ftr__list-icon">🎓</span>
                <span>Đại học Công nghiệp Hà Nội</span>
              </li>
              <li className="ftr__list-item">
                <span className="ftr__list-icon">📌</span>
                <span>Hà Nội, Việt Nam</span>
              </li>
            </ul>
          </div>

          {/* Quick links */}
          <div className="ftr__col">
            <h3 className="ftr__col-title">🔗 Liên kết nhanh</h3>
            <ul className="ftr__list ftr__list--links">
              {[
                ["/", "Trang chủ"],
                ["/shop", "Cửa hàng"],
                ["/shop?sale=true", "Khuyến mãi"],
                ["/profile", "Tài khoản"],
                ["/orders", "Đơn hàng"],
                ["/about", "Giới thiệu"],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} className="ftr__link">→ {label}</a>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="ftr__bottom">
        <div className="ftr__bottom-inner">
          <p className="ftr__copy">© 2026 BookStore. All rights reserved.</p>
          <div className="ftr__bottom-links">
            <a href="#">Chính sách bảo mật</a>
            <span>·</span>
            <a href="#">Điều khoản sử dụng</a>
          </div>
        </div>
      </div>

    </footer>
  );
};

export default Footer;