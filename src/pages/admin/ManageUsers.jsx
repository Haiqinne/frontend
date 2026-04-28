import { useState, useEffect } from "react";
import { Modal, ConfirmDelete, SearchBar, Pagination } from "./adminUtils";

const API = "/api";
const getToken   = () => localStorage.getItem("token") ?? "";
const authHeader = () => ({ Authorization: `Bearer ${getToken()}`, "Content-Type": "application/json" });

// UserDTO: { id, username, email, role }
// UserRequest: { username, email, password, role }

const EMPTY = { username: "", email: "", password: "", role: "USER" };

const ManageUsers = () => {
  const [users,   setUsers]   = useState([]);
  const [total,   setTotal]   = useState(0);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [filter,  setFilter]  = useState("all");
  const [modal,   setModal]   = useState(null);
  const [delId,   setDelId]   = useState(null);
  const [saving,  setSaving]  = useState(false);
  const [page,    setPage]    = useState(1);
  const PER = 10;

  /* ── Fetch users — GET /api/users ── */
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res  = await fetch(`${API}/users`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      // getAll() trả List<UserDTO> trực tiếp hoặc wrapped
      const list = Array.isArray(data) ? data : (data.data ?? data.content ?? []);
      setUsers(list);
      setTotal(list.length);
    } catch (_) { setUsers([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  /* ── Filter & pagination (client-side) ── */
  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    const matchQ = (u.username ?? "").toLowerCase().includes(q) ||
                   (u.email    ?? "").toLowerCase().includes(q);
    const matchF = filter === "all" || u.role === filter;
    return matchQ && matchF;
  });
  const paged = filtered.slice((page - 1) * PER, page * PER);

  const setField = (k, v) => setModal(m => ({ ...m, data: { ...m.data, [k]: v } }));

  /* ── Create — POST /api/users ── */
  /* ── Update — PUT  /api/users/{id} ── */
  const handleSave = async () => {
    const d = modal.data;
    if (!d.username?.trim() || !d.email?.trim()) {
      alert("Vui lòng nhập Tên đăng nhập và Email!");
      return;
    }
    if (modal.mode === "add" && !d.password?.trim()) {
      alert("Vui lòng nhập mật khẩu!");
      return;
    }
    setSaving(true);
    try {
      // UserRequest: { username, email, password, role }
      const body = {
        username: d.username.trim(),
        email:    d.email.trim(),
        role:     d.role,
        // password: chỉ gửi nếu có nhập (update có thể để trống để giữ nguyên)
        ...(d.password?.trim() ? { password: d.password.trim() } : {}),
      };

      if (modal.mode === "add") {
        // POST /api/users
        const res = await fetch(`${API}/users`, {
          method:  "POST",
          headers: authHeader(),
          body:    JSON.stringify(body),
        });
        if (!res.ok) { const e = await res.text(); throw new Error(e); }
      } else {
        // PUT /api/users/{id}
        const res = await fetch(`${API}/users/${d.id}`, {
          method:  "PUT",
          headers: authHeader(),
          body:    JSON.stringify(body),
        });
        if (!res.ok) { const e = await res.text(); throw new Error(e); }
      }

      await fetchUsers();
      setModal(null);
    } catch (err) { alert("Lỗi: " + err.message); }
    finally { setSaving(false); }
  };

  /* ── Delete — DELETE /api/users/{id} ── */
  const handleDelete = async () => {
    try {
      const res = await fetch(`${API}/users/${delId}`, {
        method:  "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error("Xóa thất bại");
      await fetchUsers();
      setDelId(null);
    } catch (err) { alert(err.message); }
  };

  /* ── Stats ── */
  const adminCount = users.filter(u => u.role === "ADMIN").length;
  const userCount  = users.filter(u => u.role === "USER").length;

  return (
    <div className="adm-page">
      {/* Header */}
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Người dùng</h1>
          <p className="adm-page-sub">{total} tài khoản trong hệ thống</p>
        </div>
        <button className="adm-btn adm-btn--primary"
          onClick={() => setModal({ mode: "add", data: { ...EMPTY } })}>
          + Thêm người dùng
        </button>
      </div>

      {/* Stat cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:24 }}>
        {[
          { icon:"👥", label:"Tổng tài khoản", val: total,       cls:"blue"  },
          { icon:"🛡️", label:"Admin",           val: adminCount,  cls:"amber" },
          { icon:"👤", label:"Người dùng",      val: userCount,   cls:"green" },
        ].map(s => (
          <div key={s.label} className="adm-stat-card">
            <div className="adm-stat-card__icon"
              style={{ background:`var(--a-${s.cls}-pale)`, color:`var(--a-${s.cls})`, fontSize:22 }}>
              {s.icon}
            </div>
            <div>
              <div className="adm-stat-card__val">{s.val}</div>
              <div className="adm-stat-card__label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="adm-card">
        <div className="adm-card__header">
          <h3 className="adm-card__title">Danh sách tài khoản</h3>
          <div className="adm-card__actions">
            <SearchBar value={search} onChange={v => { setSearch(v); setPage(1); }}
              placeholder="Tên đăng nhập, email..." />
            <select className="adm-select" value={filter}
              onChange={e => { setFilter(e.target.value); setPage(1); }}>
              <option value="all">Tất cả</option>
              <option value="ADMIN">Admin</option>
              <option value="USER">User</option>
            </select>
          </div>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th style={{ width:60 }}>ID</th>
                <th>Tài khoản</th>
                <th>Email</th>
                <th>Vai trò</th>
                <th style={{ width:120 }}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} style={{ textAlign:"center", padding:48, color:"var(--a-text3)" }}>
                  <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:10 }}>
                    <span style={{ fontSize:28 }}>⏳</span>Đang tải...
                  </div>
                </td></tr>
              ) : paged.length === 0 ? (
                <tr><td colSpan={5}><div className="adm-empty"><span>👥</span><p>Không tìm thấy tài khoản</p></div></td></tr>
              ) : paged.map(u => (
                <tr key={u.id}>
                  <td className="mono">#{u.id}</td>
                  <td>
                    {/* Avatar chữ cái đầu */}
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <div style={{
                        width:34, height:34, borderRadius:"50%", flexShrink:0,
                        background: u.role==="ADMIN" ? "var(--a-amber-pale)" : "var(--a-blue-pale)",
                        border: `2px solid ${u.role==="ADMIN" ? "var(--a-amber-glow)" : "rgba(59,130,246,.2)"}`,
                        display:"flex", alignItems:"center", justifyContent:"center",
                        fontSize:13, fontWeight:700,
                        color: u.role==="ADMIN" ? "var(--a-amber)" : "var(--a-blue)",
                      }}>
                        {(u.username ?? "?")[0].toUpperCase()}
                      </div>
                      <span style={{ fontWeight:600, color:"var(--a-text)", fontSize:13 }}>
                        {u.username ?? "—"}
                      </span>
                    </div>
                  </td>
                  <td style={{ fontSize:13, color:"var(--a-text2)" }}>{u.email ?? "—"}</td>
                  <td>
                    <span className={`adm-badge adm-badge--${u.role==="ADMIN" ? "amber" : "blue"}`}>
                      {u.role}
                    </span>
                  </td>
                  <td>
                    <div className="adm-actions-cell">
                      <button className="adm-icon-btn adm-icon-btn--edit"
                        onClick={() => setModal({ mode:"edit", data:{ ...u, password:"" } })}
                        title="Sửa">✏️</button>
                      <button className="adm-icon-btn adm-icon-btn--del"
                        onClick={() => setDelId(u.id)}
                        title="Xóa"
                        disabled={u.role === "ADMIN"}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} total={filtered.length} perPage={PER} onChange={setPage} />
      </div>

      {/* Modal thêm / sửa */}
      {modal && (
        <Modal
          title={modal.mode==="add" ? "➕ Thêm người dùng" : "✏️ Sửa người dùng"}
          onClose={() => setModal(null)}
          onSave={handleSave}
          saveLabel={saving ? "Đang lưu..." : "Lưu"}
        >
          <div className="adm-form-grid">

            {/* Username — UserRequest.username */}
            <div className="adm-field adm-field--full">
              <label className="adm-field__label">Tên đăng nhập *</label>
              <input className="adm-field__input"
                placeholder="nguyenvana"
                value={modal.data.username ?? ""}
                onChange={e => setField("username", e.target.value)}
                autoFocus />
            </div>

            {/* Email — UserRequest.email */}
            <div className="adm-field">
              <label className="adm-field__label">Email *</label>
              <input className="adm-field__input" type="email"
                placeholder="email@gmail.com"
                value={modal.data.email ?? ""}
                onChange={e => setField("email", e.target.value)} />
            </div>

            {/* Role — UserRequest.role */}
            <div className="adm-field">
              <label className="adm-field__label">Vai trò</label>
              <select className="adm-field__select"
                value={modal.data.role}
                onChange={e => setField("role", e.target.value)}>
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>

            {/* Password — UserRequest.password */}
            <div className="adm-field adm-field--full">
              <label className="adm-field__label">
                Mật khẩu {modal.mode==="add" ? "*" : "(để trống = giữ nguyên)"}
              </label>
              <input className="adm-field__input" type="password"
                placeholder={modal.mode==="add" ? "Nhập mật khẩu..." : "••••••••"}
                value={modal.data.password ?? ""}
                onChange={e => setField("password", e.target.value)} />
            </div>

          </div>
        </Modal>
      )}

      {/* Confirm delete */}
      {delId && (
        <ConfirmDelete
          name={users.find(u => u.id === delId)?.username}
          onClose={() => setDelId(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
};

export default ManageUsers;