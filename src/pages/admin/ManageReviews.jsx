import { useState, useEffect } from "react";
import { ConfirmDelete, SearchBar, Pagination } from "./adminUtils";
import { getAllReviews, deleteReview } from "../../api/reviewApi"; // ← đổi sang getAllReviews

/* ⭐ Component hiển thị sao */
function Stars({ n }) {
  return (
    <span className="adm-stars">
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={`adm-star ${s <= n ? "adm-star--on" : ""}`}>
          ★
        </span>
      ))}
    </span>
  );
}

const ManageReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [filter,  setFilter]  = useState("all"); // lọc theo số sao
  const [delId,   setDelId]   = useState(null);
  const [page,    setPage]    = useState(1);
  const PER = 8;

  /* ── Load TẤT CẢ review qua GET /api/reviews ── */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getAllReviews(); // ← gọi getAllReviews thay vì getReviewsByProduct(1)
        const list = Array.isArray(data) ? data : (data?.data ?? []);
        setReviews(list);
      } catch (err) {
        console.error("Lỗi load review:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  /* ── Filter + search ── */
  const filtered = reviews.filter((r) => {
    const q = search.toLowerCase();
    const matchQ =
      (r.username    ?? "").toLowerCase().includes(q) ||
      (r.comment     ?? "").toLowerCase().includes(q) ||
      (r.productName ?? "").toLowerCase().includes(q);
    const matchRating = filter === "all" || String(r.rating) === filter;
    return matchQ && matchRating;
  });

  const paged = filtered.slice((page - 1) * PER, page * PER);

  /* ── Delete ── */
  const handleDelete = async () => {
    try {
      await deleteReview(delId);
      setReviews((prev) => prev.filter((r) => r.reviewId !== delId));
      setDelId(null);
    } catch {
      alert("Xóa thất bại");
    }
  };

  /* ── Avg rating ── */
  const avgRating = reviews.length > 0
    ? (reviews.reduce((s, r) => s + (r.rating ?? 0), 0) / reviews.length).toFixed(1)
    : "—";

  return (
    <div className="adm-page">
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Đánh giá</h1>
          <p className="adm-page-sub">
            {reviews.length} đánh giá · Trung bình: ⭐ {avgRating}
          </p>
        </div>
      </div>

      <div className="adm-card">
        <div className="adm-card__header">
          <h3 className="adm-card__title">Danh sách đánh giá</h3>
          <div className="adm-card__actions">
            <SearchBar
              value={search}
              onChange={(v) => { setSearch(v); setPage(1); }}
              placeholder="Tìm theo người dùng, sản phẩm, nội dung..."
            />
            <select className="adm-select" value={filter}
              onChange={(e) => { setFilter(e.target.value); setPage(1); }}>
              <option value="all">Tất cả sao</option>
              {[5, 4, 3, 2, 1].map((s) => (
                <option key={s} value={String(s)}>{s} ★</option>
              ))}
            </select>
          </div>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Người dùng</th>
                <th>Sản phẩm</th>
                <th>Đánh giá</th>
                <th>Nội dung</th>
                <th>Ngày</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: 40 }}>
                    Đang tải...
                  </td>
                </tr>
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="adm-empty">
                      <span>⭐</span>
                      <p>Không có đánh giá</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paged.map((r) => (
                  <tr key={r.reviewId}>
                    <td style={{ fontWeight: 600 }}>
                      {r.username || "Ẩn danh"}
                    </td>

                    {/* ← hiển thị productName thay vì #productId */}
                    <td style={{ fontSize: 13, color: "var(--a-text2)" }}>
                      {r.productName ?? `#${r.productId}`}
                    </td>

                    <td>
                      <Stars n={r.rating} />
                    </td>

                    <td style={{ maxWidth: 220 }}>
                      <p style={{
                        fontSize: 12, color: "var(--a-text2)", margin: 0,
                        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                      }}>
                        {r.comment}
                      </p>
                    </td>

                    <td className="muted">
                      {r.time ? new Date(r.time).toLocaleDateString("vi-VN") : "—"}
                    </td>

                    <td>
                      <div className="adm-actions-cell">
                        <button className="adm-icon-btn adm-icon-btn--del"
                          onClick={() => setDelId(r.reviewId)}>
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination page={page} total={filtered.length} perPage={PER} onChange={setPage} />
      </div>

      {delId && (
        <ConfirmDelete
          name={`review #${delId}`}
          onClose={() => setDelId(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
};

export default ManageReviews;