import { useState, useEffect } from "react";
import { Modal, ConfirmDelete, SearchBar, Pagination } from "./adminUtils";
import { getProductsPage } from "../../api/productApi";

const API = "/api";
const getToken = () => localStorage.getItem("token") ?? "";
const authHeader = () => ({ Authorization: `Bearer ${getToken()}`, "Content-Type": "application/json" });

const EMPTY = { publisherName: "" };

// Màu badge theo index
const BADGE_COLORS = ["amber","blue","green","purple","red"];

const ManagePublishers = () => {
  const [publishers, setPublishers] = useState([]);
  const [total,      setTotal]      = useState(0);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState("");
  const [modal,      setModal]      = useState(null);
  const [delId,      setDelId]      = useState(null);
  const [saving,     setSaving]     = useState(false);
  const [page,       setPage]       = useState(1);
  const PER = 10;

  /* ── Fetch publishers (API không hỗ trợ phân trang → tải hết rồi phân trang ở FE) ── */
  const fetchPublishers = async () => {
    setLoading(true);
    try {
      const res  = await fetch(`${API}/publishers`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      const content = data.content ?? data.data?.content ?? data.data ?? (Array.isArray(data) ? data : []);

      // Ghép số sách/đầu sách liên kết từ danh sách sản phẩm (API publisher không trả kèm)
      const productsRes = await getProductsPage(0, 1000);
      const products = productsRes.content ?? [];
      const booksByPublisher = {};
      products.forEach((prod) => {
        const pid = prod.publisherId;
        if (pid == null) return;
        (booksByPublisher[pid] ??= []).push(prod);
      });

      const merged = content.map((p) => ({
        ...p,
        products: booksByPublisher[p.publisherId ?? p.publisher_id] ?? [],
      }));

      setPublishers(merged);
      setTotal(merged.length);
    } catch (err) { console.error(err); setPublishers([]); setTotal(0); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchPublishers(); }, []);

  /* ── Filter + phân trang client-side ── */
  const filteredAll = publishers.filter((p) =>
    (p.publisherName ?? p.publisher_name ?? "").toLowerCase().includes(search.toLowerCase())
  );
  const filtered = filteredAll.slice((page - 1) * PER, page * PER);

  /* ── Helpers ── */
  const openAdd  = () => setModal({ mode: "add",  data: { ...EMPTY } });
  const openEdit = (p) => setModal({
    mode: "edit",
    data: {
      publisherId:   p.publisherId   ?? p.publisher_id,
      publisherName: p.publisherName ?? p.publisher_name ?? "",
    },
  });
  const setField = (k, v) => setModal((m) => ({ ...m, data: { ...m.data, [k]: v } }));

  /* ── Save ── */
  const handleSave = async () => {
    const d = modal.data;
    if (!d.publisherName.trim()) { alert("Vui lòng nhập tên nhà xuất bản!"); return; }
    setSaving(true);
    try {
      const body = { publisherName: d.publisherName.trim() };
      let res;
      if (modal.mode === "add") {
        res = await fetch(`${API}/publishers`, { method: "POST", headers: authHeader(), body: JSON.stringify(body) });
      } else {
        res = await fetch(`${API}/publishers/${d.publisherId}`, { method: "PUT", headers: authHeader(), body: JSON.stringify(body) });
      }
      if (!res.ok) { const err = await res.text(); throw new Error(err); }
      setModal(null);
      fetchPublishers();
    } catch (err) { alert("Lỗi: " + err.message); }
    finally { setSaving(false); }
  };

  /* ── Delete ── */
  const handleDelete = async () => {
    try {
      const res = await fetch(`${API}/publishers/${delId}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error("Xóa thất bại — NXB có thể đang liên kết với sách.");
      setDelId(null);
      fetchPublishers();
    } catch (err) { alert(err.message); }
  };

  return (
    <div className="adm-page">
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Nhà xuất bản</h1>
          <p className="adm-page-sub">{total} nhà xuất bản trong hệ thống</p>
        </div>
        <button className="adm-btn adm-btn--primary" onClick={openAdd}>+ Thêm NXB</button>
      </div>

      {/* Summary cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, marginBottom:24 }}>
        {[
          { icon:"🏢", label:"Tổng NXB",      val: total,                          cls:"blue"   },
          { icon:"📚", label:"Có sách",        val: publishers.filter(p=>(p.products??p.books??[]).length>0).length, cls:"green"  },
          { icon:"📋", label:"Chưa có sách",   val: publishers.filter(p=>(p.products??p.books??[]).length===0).length,cls:"gray"   },
        ].map((s) => (
          <div key={s.label} className="adm-stat-card">
            <div className="adm-stat-card__icon" style={{ background:`var(--a-${s.cls}-pale)`, color:`var(--a-${s.cls})`, fontSize:22 }}>{s.icon}</div>
            <div>
              <div className="adm-stat-card__val">{s.val}</div>
              <div className="adm-stat-card__label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="adm-card">
        <div className="adm-card__header">
          <h3 className="adm-card__title">Danh sách nhà xuất bản</h3>
          <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Tìm nhà xuất bản..." />
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th style={{ width: 60 }}>ID</th>
                <th>Tên nhà xuất bản</th>
                <th>Sách liên kết</th>
                <th style={{ width: 120 }}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} style={{ textAlign:"center", padding:48, color:"var(--a-text3)" }}>
                  <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:10 }}>
                    <span style={{ fontSize:28 }}>⏳</span>Đang tải...
                  </div>
                </td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={4}><div className="adm-empty"><span>🏢</span><p>Không tìm thấy nhà xuất bản nào</p></div></td></tr>
              ) : filtered.map((p, idx) => {
                const id    = p.publisherId   ?? p.publisher_id;
                const name  = p.publisherName ?? p.publisher_name ?? "—";
                const books = p.products ?? p.books ?? [];
                const color = BADGE_COLORS[idx % BADGE_COLORS.length];
                return (
                  <tr key={id}>
                    <td className="mono">#{id}</td>
                    <td>
                      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                        {/* Icon NXB */}
                        <div style={{
                          width: 38, height: 38, borderRadius: 8,
                          background: `var(--a-${color}-pale)`,
                          border: `1.5px solid var(--a-${color === "gray" ? "border" : color}-${color === "gray" ? "" : "pale"})`,
                          display:"flex", alignItems:"center", justifyContent:"center",
                          fontSize: 18, flexShrink: 0,
                        }}>🏢</div>
                        <div>
                          <div style={{ fontWeight:600, color:"var(--a-text)", fontSize:13 }}>{name}</div>
                          <div style={{ fontSize:11, color:"var(--a-text3)" }}>
                            {books.length > 0 ? `${books.length} đầu sách` : "Chưa có sách"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      {books.length > 0 ? (
                        <div style={{ display:"flex", flexWrap:"wrap", alignItems:"center", gap:4 }}>
                          <span className="adm-badge adm-badge--amber" style={{ fontSize:10, fontWeight:700 }}>
                            {books.length} sách
                          </span>
                          {books.slice(0, 3).map((b, i) => (
                            <span key={i} className="adm-badge adm-badge--gray" style={{ fontSize:10 }}>
                              {b.productName ?? b.name ?? `Sách ${i+1}`}
                            </span>
                          ))}
                          {books.length > 3 && (
                            <span className="adm-badge adm-badge--blue" style={{ fontSize:10 }}>+{books.length-3}</span>
                          )}
                        </div>
                      ) : (
                        <span className="adm-badge adm-badge--gray">Chưa có sách</span>
                      )}
                    </td>
                    <td>
                      <div className="adm-actions-cell">
                        <button className="adm-icon-btn adm-icon-btn--edit" onClick={() => openEdit(p)} title="Sửa">✏️</button>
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
          title={modal.mode === "add" ? "➕ Thêm nhà xuất bản" : "✏️ Sửa nhà xuất bản"}
          onClose={() => setModal(null)}
          onSave={handleSave}
          saveLabel={saving ? "Đang lưu..." : "Lưu"}
        >
          <div className="adm-form-grid adm-form-grid--1">
            <div className="adm-field">
              <label className="adm-field__label">Tên nhà xuất bản *</label>
              <input
                className="adm-field__input"
                placeholder="VD: NXB Trẻ"
                value={modal.data.publisherName}
                onChange={(e) => setField("publisherName", e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSave()}
                autoFocus
              />
            </div>
          </div>
        </Modal>
      )}

      {delId && (
        <ConfirmDelete
          name={publishers.find((p) => (p.publisherId ?? p.publisher_id) === delId)?.publisherName}
          onClose={() => setDelId(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
};

export default ManagePublishers;