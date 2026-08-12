import { useEffect, useState } from "react";
import { Modal, ConfirmDelete, SearchBar } from "./adminUtils";
import { getCategories, createCategory, updateCategory, deleteCategory } from "../../api/categoryApi";
import { Folder } from "lucide-react";
import {
  CATEGORY_ICON_MAP as ICON_MAP,
  CATEGORY_ICON_NAMES as ICON_NAMES,
  DEFAULT_CATEGORY_ICON as DEFAULT_ICON,
} from "../../utils/categoryIcons";
import CategoryIcon from "../../components/common/CategoryIcon";

const EMPTY = { name: "", slug: "", desc: "", status: "active", icon: DEFAULT_ICON };

const toSlug = (str) =>
  str.toLowerCase().normalize("NFD")
    .replace(/\p{Diacritic}/gu, "").replace(/đ/g, "d")
    .replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, "-");

// Màu badge xoay vòng theo index
const CAT_COLORS = [
  { bg: "var(--a-amber-pale)",  text: "var(--a-amber)",  border: "var(--a-amber-glow)" },
  { bg: "var(--a-blue-pale)",   text: "var(--a-blue)",   border: "rgba(59,130,246,.2)" },
  { bg: "var(--a-green-pale)",  text: "var(--a-green)",  border: "rgba(16,185,129,.2)" },
  { bg: "var(--a-purple-pale)", text: "var(--a-purple)", border: "rgba(139,92,246,.2)"  },
  { bg: "var(--a-red-pale)",    text: "var(--a-red)",    border: "rgba(239,68,68,.2)"   },
];

const ManageCategories = () => {
  const [list,    setList]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [modal,   setModal]   = useState(null);
  const [delId,   setDelId]   = useState(null);
  const [saving,  setSaving]  = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getCategories();
      // API trả về: [{categoryId, categoryName, icon, genres:[{genreId, genreName},...]}]
      const mapped = data.map((c) => ({
        id:     c.categoryId,
        name:   c.categoryName,
        slug:   toSlug(c.categoryName),
        desc:   c.desc ?? "",
        // ✅ đếm số thể loại từ mảng genres[] trong response
        count:  Array.isArray(c.genres) ? c.genres.length : (c.count ?? 0),
        genres: c.genres ?? [],
        status: c.status ?? "active",
        // Icon Lucide (tên PascalCase); fallback Folder nếu chưa có/không hợp lệ
        icon:   ICON_MAP[c.icon] ? c.icon : DEFAULT_ICON,
      }));
      setList(mapped);
    } catch (err) {
      console.error(err);
      alert("Lỗi load danh mục");
    } finally { setLoading(false); }
  };

  const filtered = list.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.slug.includes(search.toLowerCase())
  );

  const setField = (k, v) =>
    setModal((m) => {
      const updated = { ...m.data, [k]: v };
      if (k === "name") updated.slug = toSlug(v);
      return { ...m, data: updated };
    });

  const handleSave = async () => {
    const d = modal.data;
    if (!d.name.trim()) return;
    setSaving(true);
    try {
      const body = { categoryName: d.name.trim(), icon: d.icon || DEFAULT_ICON };
      if (modal.mode === "add") {
        await createCategory(body);
      } else {
        await updateCategory(d.id, body);
      }
      await fetchData();
      setModal(null);
    } catch (err) { console.error(err); alert("Lỗi lưu dữ liệu"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await deleteCategory(delId);
      await fetchData();
      setDelId(null);
    } catch (err) { console.error(err); alert("Xóa thất bại — danh mục có thể đang có thể loại liên kết."); }
  };

  return (
    <div className="adm-page">
      {/* Header */}
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Danh mục</h1>
          <p className="adm-page-sub">{list.length} danh mục · {list.reduce((s,c)=>s+(c.count??0),0)} thể loại</p>
        </div>
        <button className="adm-btn adm-btn--primary"
          onClick={() => setModal({ mode: "add", data: { ...EMPTY } })}>
          + Thêm danh mục
        </button>
      </div>

      {/* Stat cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:14, marginBottom:24 }}>
        {loading
          ? Array(3).fill(0).map((_,i)=>(
              <div key={i} className="adm-stat-card" style={{ opacity:.4 }}>
                <div className="adm-stat-card__icon" style={{ background:"var(--a-surface2)" }}><Folder size={20} /></div>
                <div><div className="adm-stat-card__val">—</div><div className="adm-stat-card__label">Đang tải</div></div>
              </div>
            ))
          : list.slice(0,5).map((c,i)=>{
              const col = CAT_COLORS[i % CAT_COLORS.length];
              return (
                <div key={c.id} className="adm-stat-card" style={{ cursor:"pointer" }}
                  onClick={()=>setSearch(c.name)}>
                  <div className="adm-stat-card__icon"
                    style={{ background:col.bg, color:col.text, fontSize:20 }}>
                    <CategoryIcon name={c.icon} size={20} />
                  </div>
                  <div>
                    <div className="adm-stat-card__val" style={{ fontSize:16 }}>{c.name}</div>
                    <div className="adm-stat-card__label">{c.count} thể loại</div>
                  </div>
                </div>
              );
            })
        }
      </div>

      {/* Table card */}
      <div className="adm-card">
        <div className="adm-card__header">
          <h3 className="adm-card__title">Danh sách danh mục</h3>
          <SearchBar value={search} onChange={setSearch} placeholder="Tìm tên, slug..." />
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr><th style={{width:60}}>ID</th><th>Tên danh mục</th><th>Slug</th><th>Thể loại</th><th>Trạng thái</th><th style={{width:110}}>Hành động</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{textAlign:"center",padding:48,color:"var(--a-text3)"}}>
                  <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:10}}>
                    <span style={{fontSize:28}}>⏳</span>Đang tải...
                  </div>
                </td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6}><div className="adm-empty"><Folder size={32} /><p>Không tìm thấy danh mục nào</p></div></td></tr>
              ) : filtered.map((c, i) => {
                const col = CAT_COLORS[i % CAT_COLORS.length];
                return (
                  <tr key={c.id}>
                    <td className="mono">#{c.id}</td>
                    <td>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <div style={{
                          width:36,height:36,borderRadius:8,
                          background:col.bg,border:`1.5px solid ${col.border}`,
                          display:"flex",alignItems:"center",justifyContent:"center",
                          color:col.text,flexShrink:0,
                        }}>
                          <CategoryIcon name={c.icon} size={18} />
                        </div>
                        <span style={{fontWeight:600,color:"var(--a-text)"}}>{c.name}</span>
                      </div>
                    </td>
                    <td>
                      <code style={{
                        fontSize:11,color:"var(--a-text3)",
                        background:"var(--a-surface2)",padding:"2px 8px",
                        borderRadius:5,border:"1px solid var(--a-border)",
                      }}>{c.slug}</code>
                    </td>
                    <td>
                      {/* ✅ Hiển thị tên từng thể loại từ genres[] */}
                      {c.genres && c.genres.length > 0 ? (
                        <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
                          {c.genres.slice(0, 3).map((g) => (
                            <span key={g.genreId} className="adm-badge adm-badge--blue"
                              style={{fontSize:10}}>
                              {g.genreName}
                            </span>
                          ))}
                          {c.genres.length > 3 && (
                            <span className="adm-badge adm-badge--gray" style={{fontSize:10}}>
                              +{c.genres.length - 3}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="adm-badge adm-badge--gray" style={{fontSize:11}}>
                          Chưa có thể loại
                        </span>
                      )}
                    </td>
                    <td>
                      <label className="adm-toggle" title={c.status==="active"?"Hiển thị":"Ẩn"}>
                        <input type="checkbox" checked={c.status==="active"} readOnly />
                        <span className="adm-toggle__slider" />
                      </label>
                    </td>
                    <td>
                      <div className="adm-actions-cell">
                        <button className="adm-icon-btn adm-icon-btn--edit"
                          onClick={()=>setModal({mode:"edit",data:{...c}})} title="Sửa">✏️</button>
                        <button className="adm-icon-btn adm-icon-btn--del"
                          onClick={()=>setDelId(c.id)} title="Xóa">🗑️</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer count */}
        {filtered.length > 0 && (
          <div style={{padding:"10px 20px",borderTop:"1px solid var(--a-border)",fontSize:12,color:"var(--a-text3)"}}>
            Hiển thị {filtered.length} / {list.length} danh mục
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <Modal
          title={modal.mode==="add" ? "➕ Thêm danh mục" : "✏️ Sửa danh mục"}
          onClose={()=>setModal(null)}
          onSave={handleSave}
          saveLabel={saving?"Đang lưu...":"Lưu"}
        >
          <div className="adm-form-grid adm-form-grid--1">
            <div className="adm-field">
              <label className="adm-field__label">Tên danh mục *</label>
              <input className="adm-field__input" placeholder="VD: Văn học"
                value={modal.data.name}
                onChange={(e)=>setField("name",e.target.value)}
                onKeyDown={(e)=>e.key==="Enter"&&handleSave()}
                autoFocus />
            </div>
            <div className="adm-field">
              <label className="adm-field__label">Slug (tự động)</label>
              <input className="adm-field__input" value={modal.data.slug}
                onChange={(e)=>setField("slug",e.target.value)}
                style={{fontFamily:"var(--a-mono)",fontSize:12,color:"var(--a-text3)"}} />
            </div>

            {/* Chọn icon Lucide */}
            <div className="adm-field">
              <label className="adm-field__label">Icon</label>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                {ICON_NAMES.map((iconName) => (
                  <button key={iconName} type="button"
                    onClick={()=>setField("icon", iconName)}
                    title={iconName}
                    style={{
                      width:36,height:36,padding:0,boxSizing:"border-box",flexShrink:0,
                      borderRadius:7,
                      display:"flex",alignItems:"center",justifyContent:"center",
                      border:`2px solid ${modal.data.icon===iconName?"var(--a-amber)":"var(--a-border)"}`,
                      background:modal.data.icon===iconName?"var(--a-amber-pale)":"var(--a-surface2)",
                      color:modal.data.icon===iconName?"var(--a-amber)":"var(--a-text2)",
                      cursor:"pointer",transition:"all .15s",
                    }}>
                    <CategoryIcon name={iconName} size={18} />
                  </button>
                ))}
              </div>
            </div>
          </div>
          {/* Preview */}
          {modal.data.name && (
            <div style={{marginTop:16,padding:"12px 16px",background:"var(--a-surface2)",borderRadius:8,border:"1px solid var(--a-border)",display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:36,height:36,borderRadius:8,background:"var(--a-amber-pale)",display:"flex",alignItems:"center",justifyContent:"center",color:"var(--a-amber)"}}>
                <CategoryIcon name={modal.data.icon} size={18} />
              </div>
              <div>
                <div style={{fontWeight:700,fontSize:13,color:"var(--a-text)"}}>{modal.data.name}</div>
                <div style={{fontSize:11,color:"var(--a-text3)"}}>/{modal.data.slug}</div>
              </div>
            </div>
          )}
        </Modal>
      )}

      {delId && (
        <ConfirmDelete
          name={list.find(c=>c.id===delId)?.name}
          onClose={()=>setDelId(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
};

export default ManageCategories;
