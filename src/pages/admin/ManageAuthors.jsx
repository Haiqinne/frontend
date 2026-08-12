import { useState, useEffect } from "react";
import { Modal, ConfirmDelete, SearchBar, Pagination } from "./adminUtils";
import { getProductsPage } from "../../api/productApi";

const API = "/api";
const getToken = () => localStorage.getItem("token") ?? "";
const authHeader = () => ({ Authorization: `Bearer ${getToken()}`, "Content-Type": "application/json" });

const EMPTY = { authorName: "" };

const ManageAuthors = () => {
  const [authors,  setAuthors]  = useState([]);
  const [total,    setTotal]    = useState(0);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [modal,    setModal]    = useState(null);
  const [delId,    setDelId]    = useState(null);
  const [saving,   setSaving]   = useState(false);
  const [page,     setPage]     = useState(1);
  const PER = 10;

  /* ── Fetch authors (API không hỗ trợ phân trang → tải hết rồi phân trang ở FE) ── */
  const fetchAuthors = async () => {
    setLoading(true);
    try {
      const res  = await fetch(`${API}/authors`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      const content = data.content ?? data.data?.content ?? data.data ?? (Array.isArray(data) ? data : []);

      // Ghép sách liên kết theo tên tác giả (sản phẩm chỉ trả về authorNames[], không có authorId)
      const productsRes = await getProductsPage(0, 1000);
      const products = productsRes.content ?? [];
      const booksByAuthor = {};
      products.forEach((prod) => {
        (prod.authorNames ?? []).forEach((name) => {
          const key = name.trim().toLowerCase();
          (booksByAuthor[key] ??= []).push(prod);
        });
      });

      const merged = content.map((a) => ({
        ...a,
        books: booksByAuthor[(a.authorName ?? a.author_name ?? "").trim().toLowerCase()] ?? [],
      }));

      setAuthors(merged);
      setTotal(merged.length);
    } catch (err) { console.error(err); setAuthors([]); setTotal(0); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAuthors(); }, []);

  /* ── Filter + phân trang client-side ── */
  const filteredAll = authors.filter((a) =>
    (a.authorName ?? a.author_name ?? "").toLowerCase().includes(search.toLowerCase())
  );
  const filtered = filteredAll.slice((page - 1) * PER, page * PER);

  /* ── Helpers ── */
  const openAdd  = () => setModal({ mode: "add",  data: { ...EMPTY } });
  const openEdit = (a) => setModal({
    mode: "edit",
    data: {
      authorId:   a.authorId   ?? a.author_id,
      authorName: a.authorName ?? a.author_name ?? "",
    },
  });
  const setField = (k, v) => setModal((m) => ({ ...m, data: { ...m.data, [k]: v } }));

  /* ── Save ── */
  const handleSave = async () => {
    const d = modal.data;
    if (!d.authorName.trim()) { alert("Vui lòng nhập tên tác giả!"); return; }
    setSaving(true);
    try {
      const body = { authorName: d.authorName.trim() };
      let res;
      if (modal.mode === "add") {
        res = await fetch(`${API}/authors`, { method: "POST", headers: authHeader(), body: JSON.stringify(body) });
      } else {
        res = await fetch(`${API}/authors/${d.authorId}`, { method: "PUT", headers: authHeader(), body: JSON.stringify(body) });
      }
      if (!res.ok) { const err = await res.text(); throw new Error(err); }
      setModal(null);
      fetchAuthors();
    } catch (err) { alert("Lỗi: " + err.message); }
    finally { setSaving(false); }
  };

  /* ── Delete ── */
  const handleDelete = async () => {
    try {
      const res = await fetch(`${API}/authors/${delId}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error("Xóa thất bại — tác giả có thể đang liên kết với sách.");
      setDelId(null);
      fetchAuthors();
    } catch (err) { alert(err.message); }
  };

  return (
    <div className="adm-page">
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Tác giả</h1>
          <p className="adm-page-sub">{total} tác giả trong hệ thống</p>
        </div>
        <button className="adm-btn adm-btn--primary" onClick={openAdd}>+ Thêm tác giả</button>
      </div>

      <div className="adm-card">
        <div className="adm-card__header">
          <h3 className="adm-card__title">Danh sách tác giả</h3>
          <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Tìm tên tác giả..." />
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th style={{ width: 60 }}>ID</th>
                <th>Tên tác giả</th>
                <th>Sách liên kết</th>
                <th style={{ width: 120 }}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} style={{ textAlign: "center", padding: 48, color: "var(--a-text3)" }}>
                  <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:10 }}>
                    <span style={{ fontSize: 28 }}>⏳</span>Đang tải...
                  </div>
                </td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={4}><div className="adm-empty"><span>✍️</span><p>Không tìm thấy tác giả nào</p></div></td></tr>
              ) : filtered.map((a) => {
                const id   = a.authorId   ?? a.author_id;
                const name = a.authorName ?? a.author_name ?? "—";
                const books = a.books ?? a.products ?? [];
                return (
                  <tr key={id}>
                    <td className="mono">#{id}</td>
                    <td>
                      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                        {/* Avatar chữ cái đầu */}
                        <div style={{
                          width: 36, height: 36, borderRadius: "50%",
                          background: "var(--a-amber-pale)", border: "2px solid var(--a-amber-glow)",
                          display:"flex", alignItems:"center", justifyContent:"center",
                          fontSize: 14, fontWeight: 700, color: "var(--a-amber)", flexShrink: 0,
                        }}>
                          {name[0]?.toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 600, color: "var(--a-text)" }}>{name}</span>
                      </div>
                    </td>
                    <td>
                      {books.length > 0 ? (
                        <div style={{ display:"flex", flexWrap:"wrap", alignItems:"center", gap:4 }}>
                          <span className="adm-badge adm-badge--blue" style={{ fontWeight:700 }}>{books.length} sách</span>
                          {books.slice(0, 3).map((b, i) => (
                            <span key={i} className="adm-badge adm-badge--gray" style={{ fontSize:10 }}>
                              {b.productName ?? b.name ?? `Sách ${i+1}`}
                            </span>
                          ))}
                          {books.length > 3 && (
                            <span className="adm-badge adm-badge--gray" style={{ fontSize:10 }}>+{books.length-3}</span>
                          )}
                        </div>
                      ) : (
                        <span className="adm-badge adm-badge--gray">Chưa có sách</span>
                      )}
                    </td>
                    <td>
                      <div className="adm-actions-cell">
                        <button className="adm-icon-btn adm-icon-btn--edit" onClick={() => openEdit(a)} title="Sửa">✏️</button>
                        <button className="adm-icon-btn adm-icon-btn--del"  onClick={() => setDelId(id)} title="Xóa">🗑️</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination page={page} total={filteredAll.length} perPage={PER} onChange={setPage} />
      </div>

      {/* Modal */}
      {modal && (
        <Modal
          title={modal.mode === "add" ? "➕ Thêm tác giả" : "✏️ Sửa tác giả"}
          onClose={() => setModal(null)}
          onSave={handleSave}
          saveLabel={saving ? "Đang lưu..." : "Lưu"}
        >
          <div className="adm-form-grid adm-form-grid--1">
            <div className="adm-field">
              <label className="adm-field__label">Tên tác giả *</label>
              <input
                className="adm-field__input"
                placeholder="VD: Dale Carnegie"
                value={modal.data.authorName}
                onChange={(e) => setField("authorName", e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSave()}
                autoFocus
              />
            </div>
          </div>
        </Modal>
      )}

      {delId && (
        <ConfirmDelete
          name={authors.find((a) => (a.authorId ?? a.author_id) === delId)?.authorName}
          onClose={() => setDelId(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
};

export default ManageAuthors;