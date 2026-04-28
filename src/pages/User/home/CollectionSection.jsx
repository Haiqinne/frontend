import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getGenres } from "../../../api/genreApi";

// UI giữ nguyên
const STATIC_COLLECTIONS = [
  {
    slug: "van-hoc",
    label: "Văn học",
    icon: "📖",
    img: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&h=200&fit=crop",
    color: "#C2700F",
    bg: "#FEF3E2",
  },
  {
    slug: "ky-nang",
    label: "Kỹ năng sống",
    icon: "🧠",
    img: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=200&fit=crop",
    color: "#2563EB",
    bg: "#EFF6FF",
  },
  {
    slug: "khoa-hoc",
    label: "Khoa học",
    icon: "🔬",
    img: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=300&h=200&fit=crop",
    color: "#15803D",
    bg: "#DCFCE7",
  },
  {
    slug: "thieu-nhi",
    label: "Thiếu nhi",
    icon: "🧒",
    img: "https://images.unsplash.com/photo-1495640388908-05fa85288e61?w=300&h=200&fit=crop",
    color: "#7C3AED",
    bg: "#F5F3FF",
  },
];

// Hàm bỏ dấu tiếng Việt
const normalize = (str) => {
  return str
    ?.toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") || "";
};

const CollectionSection = () => {
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    getGenres()
      .then((data) => {
        console.log("GENRES:", data); // debug
        setGenres(data);
      })
      .catch((err) => console.error(err));
  }, []);

  // merge UI + data backend
  const mergedCollections = STATIC_COLLECTIONS.map((item) => {
    const matched = genres.find((g) =>
      normalize(g.genreName).includes(normalize(item.label))
    );

    return {
      ...item,
      genreId: matched?.genreId || null,
    };
  });

  return (
    <section className="section section--collections">
      <div className="section__header">
        <div>
          <h2 className="section__title">🎨 Bộ sưu tập nổi bật</h2>
          <p className="section__sub">
            Tuyển chọn những đầu sách hay nhất theo chủ đề
          </p>
        </div>
        <Link to="/shop" className="section__see-all">
          Xem tất cả →
        </Link>
      </div>

      <div className="collection-grid">
        {mergedCollections.map((col) => (
          <Link
            key={col.slug}
            to={col.genreId ? `/category/${col.genreId}` : "#"}
            className="collection-card"
          >
            <div className="collection-card__img-wrap">
              <img
                src={col.img}
                alt={col.label}
                className="collection-card__img"
              />
              <div className="collection-card__overlay" />
            </div>

            <div className="collection-card__body">
              <span
                className="collection-card__icon"
                style={{ background: col.bg, color: col.color }}
              >
                {col.icon}
              </span>

              <div>
                <p className="collection-card__label">{col.label}</p>
                <p className="collection-card__count">
                  {col.genreId ? "Xem ngay" : "Chưa có dữ liệu"}
                </p>
              </div>

              <span className="collection-card__arrow">→</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default CollectionSection;