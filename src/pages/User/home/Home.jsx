import React from "react";
import { Link } from "react-router-dom";
import Footer from "../../../components/common/Footer";
import Header from "../../../components/common/Header";
import Navbar from "./Navbar";
import Banner from "./Banner";
import ProductSection from "./ProductSection";
import CollectionSection from "./CollectionSection";
import "../../../styles/home.css";
import { useEffect, useState } from "react";
import { getGenres } from "../../../api/genreApi";
import { useNavigate } from "react-router-dom";

function CategoryGrid() {
  const [genres, setGenres] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    getGenres()
      .then(setGenres)
      .catch(console.error);
  }, []);
  const genreIcons = {
  "Tiểu thuyết": "📖",
  "Truyện ngắn": "✍️",
  "Kinh doanh": "💼",
  "Marketing": "📢",
  "Phát triển bản thân": "🌱",
  "Truyện tranh": "🦸",
  "Lập trình": "💻",
  "AI": "🤖",
};

  return (
    <section className="section section--categories">
      <div className="section__header">
        <h2 className="section__title">🏷️ Thể loại sách</h2>
      </div>

      <div className="category-grid">
        {genres.map((g) => (
          <div
            key={g.genreId}
            className="category-card"
            onClick={() => navigate(`/shop?genreId=${g.genreId}`)}
          >
            <span className="category-card__icon">
  {genreIcons[g.genreName] || "📚"}
</span>
            <span className="category-card__label">{g.genreName}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─── Flash sale section with countdown ─────────────────── */
function useCountdown(targetHours = 23, targetMins = 45, targetSecs = 0) {
  const [time, setTime] = React.useState({
    h: targetHours, m: targetMins, s: targetSecs,
  });
  React.useEffect(() => {
    const tick = setInterval(() => {
      setTime((prev) => {
        let { h, m, s } = prev;
        s -= 1;
        if (s < 0) { s = 59; m -= 1; }
        if (m < 0) { m = 59; h -= 1; }
        if (h < 0) { h = 23; m = 59; s = 59; }
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(tick);
  }, []);
  return time;
}

function FlashSaleSection() {
  const { h, m, s } = useCountdown(11, 32, 47);
  const pad = (n) => String(n).padStart(2, "0");

  return (
    <section className="section section--flash">
      <div className="flash__head">
        <div className="flash__title-group">
          <h2 className="flash__title">⚡ Flash Sale</h2>
          <p className="flash__sub">Ưu đãi có thời hạn — nhanh tay kẻo hết!</p>
        </div>
        <div className="flash__timer">
          <span className="flash__timer-label">Kết thúc sau:</span>
          <div className="flash__timer-blocks">
            {[[pad(h), "Giờ"], [pad(m), "Phút"], [pad(s), "Giây"]].map(([val, unit]) => (
              <div key={unit} className="flash__time-block">
                <span className="flash__time-num">{val}</span>
                <span className="flash__time-unit">{unit}</span>
              </div>
            ))}
          </div>
        </div>
        <Link to="/shop?sale=true" className="section__see-all">Xem tất cả →</Link>
      </div>
      <ProductSection title="" filter="sale" limit={5} />
    </section>
  );
}

/* ─── Trust strip ───────────────────────────────────────── */
function TrustStrip() {
  const items = [
    { icon: "🚚", title: "Miễn phí vận chuyển", sub: "Đơn hàng từ 300K" },
    { icon: "↩️", title: "Đổi trả 30 ngày",      sub: "Nếu sách bị lỗi" },
    { icon: "✅", title: "Sách chính hãng",        sub: "100% hàng chính hãng" },
    { icon: "🔒", title: "Thanh toán an toàn",    sub: "Bảo mật thông tin" },
  ];
  return (
    <div className="trust-strip">
      {items.map((item) => (
        <div key={item.title} className="trust-item">
          <span className="trust-item__icon">{item.icon}</span>
          <div>
            <p className="trust-item__title">{item.title}</p>
            <p className="trust-item__sub">{item.sub}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Newsletter ────────────────────────────────────────── */


/* ─── Main Home ─────────────────────────────────────────── */
const Home = () => {
  return (
    <>
      <Header />
      <Navbar />
      <Banner />
      <TrustStrip />
      <div className="home-content">
        <CategoryGrid />
        <FlashSaleSection  />
        <br></br>
        <br></br>
        <ProductSection title="🆕 Sản phẩm mới nhất" filter="new" limit={5} />
        <br></br>
        <br></br>
        <ProductSection title="🔥 Sản phẩm bán chạy" filter="all" limit={10} />
        <br></br>
        <br></br>
        <br></br>
        <br></br>
        <br></br>
        <br></br>
        
        
      </div>
      <Footer />
    </>
  );
};

export default Home;