import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const Banner = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      tag: "✨ Khám phá tri thức mới",
      heading: ["Mỗi cuốn sách là", "một thế giới mới"],
      accent: "một thế giới mới",
      sub: "Hàng nghìn đầu sách chất lượng từ văn học, khoa học, kỹ năng sống và nhiều thể loại hấp dẫn.",
      cta: "Mua sắm ngay",
      link: "/shop",
      stats: [["1000+", "Đầu sách"], ["50+", "Thể loại"], ["10K+", "Khách hàng"]],
      bg: "linear-gradient(135deg, #1C1917 0%, #2D2520 55%, #3D2B1F 100%)",
    },
    {
      tag: "🔥 Khuyến mãi đặc biệt",
      heading: ["Giảm đến 50%", "toàn bộ sách kỹ năng"],
      accent: "toàn bộ sách kỹ năng",
      sub: "Cơ hội sở hữu những cuốn sách hay nhất với mức giá cực ưu đãi. Chỉ trong tuần này!",
      cta: "Xem ưu đãi",
      link: "/shop?sale=true",
      stats: [["50%", "Giảm tối đa"], ["200+", "Sách sale"], ["3 ngày", "Còn lại"]],
      bg: "linear-gradient(135deg, #1C1917 0%, #2B1F1A 55%, #4A2210 100%)",
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => setCurrentSlide((s) => (s + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const slide = slides[currentSlide];

  return (
    <section className="banner" style={{ background: slide.bg }}>
      {/* Background decoration */}
      <div className="banner__deco banner__deco--1">📚</div>
      <div className="banner__deco banner__deco--2">📕</div>
      <div className="banner__deco banner__deco--3">📖</div>

      <div className="banner__inner">
        <div className="banner__content">
          {/* Tag */}
          <div className="banner__tag">
            <span className="banner__tag-dot" />
            {slide.tag}
          </div>

          {/* Heading */}
          <h1 className="banner__heading">
            {slide.heading[0]}<br />
            <span className="banner__heading-accent">{slide.heading[1]}</span>
          </h1>

          {/* Sub */}
          <p className="banner__sub">{slide.sub}</p>

          {/* CTAs */}
          <div className="banner__actions">
            <Link to={slide.link} className="banner__btn banner__btn--primary">
              {slide.cta} →
            </Link>
            <Link to="/shop" className="banner__btn banner__btn--ghost">
              Khám phá thể loại
            </Link>
          </div>

          {/* Stats */}
          <div className="banner__stats">
            {slide.stats.map(([num, label]) => (
              <div key={label} className="banner__stat">
                <span className="banner__stat-num">{num}</span>
                <span className="banner__stat-label">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Floating book cards */}
        <div className="banner__visual">
          <div className="banner__book banner__book--main">
            <img
              src="https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=240&h=320&fit=crop"
              alt="book"
            />
            <div className="banner__book-badge">Bestseller</div>
          </div>
          <div className="banner__book banner__book--sm1">
            <img src="https://images.unsplash.com/photo-1512820790803-83ca734da794?w=120&h=160&fit=crop" alt="" />
          </div>
          <div className="banner__book banner__book--sm2">
            <img src="https://images.unsplash.com/photo-1532012197267-da84d127e765?w=120&h=160&fit=crop" alt="" />
          </div>
        </div>
      </div>

      {/* Slide indicators */}
      <div className="banner__dots">
        {slides.map((_, i) => (
          <button
            key={i}
            className={`banner__dot ${i === currentSlide ? "banner__dot--active" : ""}`}
            onClick={() => setCurrentSlide(i)}
          />
        ))}
      </div>
    </section>
  );
};

export default Banner;