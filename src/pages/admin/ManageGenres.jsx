import { useEffect, useState } from "react";
import { Modal, ConfirmDelete, SearchBar } from "./adminUtils";
import { getGenres, createGenre, updateGenre, deleteGenre } from "../../api/genreApi";
import { getProductsPage } from "../../api/productApi";

const COLORS = ["#F59E0B","#3B82F6","#10B981","#EF4444","#8B5CF6","#F97316","#06B6D4","#EC4899"];
const ICONS  = ["📚","📖","✍️","🔬","💼","📊","🎨","👶","🌍","💻","🧠","❤️","🔍","🚀","📝"];

// ❌ Bỏ categories hardcode — fetch từ API thay thế

const EMPTY = { name: "", icon: "📚", color: "#F59E0B", desc: "", categoryId: "" };

const ManageGenres = () => {
  const [list,       setList]       = useState([]);
  const [categories, setCategories] = useState([]); // ✅ fetch từ API
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState("");
  const [catFilter,  setCatFilter]  = useState("all");
  const [modal,      setModal]      = useState(null);
  const [delId,      setDelId]      = useState(null);
  const [saving,     setSaving]     = useState(false);
  const [view,       setView]       = useState("grid");

  // Fetch categories (đã có genres[] bên trong) + dùng làm nguồn cho cả 2
  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      // Số sách theo từng thể loại (API danh mục/thể loại không trả kèm count)
      const productsRes = await getProductsPage(0, 1000);
      const products = productsRes.content ?? [];
      const countByGenre = {};
      products.forEach((p) => {
        if (p.genreId == null) return;
        countByGenre[p.genreId] = (countByGenre[p.genreId] ?? 0) + 1;
      });

      const token = localStorage.getItem("token") ?? "";
      const res   = await fetch("/api/categories", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Lỗi fetch");
      const data = await res.json();
      // API trả về mảng trực tiếp: [{categoryId, categoryName, genres:[...]}]
      const catList = Array.isArray(data) ? data : (data.content ?? data.data ?? []);

      // Set categories cho dropdown
      setCategories(catList.map(c => ({
        id:   c.categoryId,
        name: c.categoryName,
      })));

      // Flat genres từ tất cả categories
      const genreList = [];
      catList.forEach((c) => {
        (c.genres ?? []).forEach((g) => {
          const idx = genreList.length;
          genreList.push({
            id:           g.genreId,
            name:         g.genreName,
            icon:         ICONS[idx % ICONS.length],
            color:        COLORS[idx % COLORS.length],
            desc:         g.desc ?? "",
            count:        countByGenre[g.genreId] ?? 0,
            categoryId:   c.categoryId,
            categoryName: c.categoryName,
          });
        });
      });
      setList(genreList);
    } catch (err) {
      console.error(err);
      // Fallback: gọi getGenres() nếu categories API không có genres[]
      try {
        const data = await getGenres();
        const productsRes = await getProductsPage(0, 1000);
        const products = productsRes.content ?? [];
        const countByGenre = {};
        products.forEach((p) => {
          if (p.genreId == null) return;
          countByGenre[p.genreId] = (countByGenre[p.genreId] ?? 0) + 1;
        });
        const mapped = data.map((g, i) => ({
          id:           g.genreId,
          name:         g.genreName,
          icon:         ICONS[i % ICONS.length],
          color:        COLORS[i % COLORS.length],
          desc:         g.desc ?? "",
          count:        countByGenre[g.genreId] ?? 0,
          categoryId:   g.category?.categoryId ?? g.categoryId ?? null,
          categoryName: g.category?.categoryName ?? g.categoryName ?? "—",
        }));
        setList(mapped);
      } catch (err2) { console.error(err2); alert("Lỗi load thể loại"); }
    } finally { setLoading(false); }
  };

  // Alias để dùng sau khi save/delete
  const fetchData = fetchAll;

  const filtered = list.filter((g) => {
    const matchSearch = g.name.toLowerCase().includes(search.toLowerCase());
    const matchCat    = catFilter === "all" || String(g.categoryId) === catFilter;
    return matchSearch && matchCat;
  });

  const setField = (k, v) => setModal((m) => ({ ...m, data: { ...m.data, [k]: v } }));

  const handleSave = async () => {
    const d = modal.data;
    if (!d.name.trim() || !d.categoryId) {
      alert("Vui lòng nhập tên và chọn danh mục!");
      return;
    }
    setSaving(true);
    try {
      if (modal.mode === "add") {
        await createGenre({ genreName: d.name.trim(), categoryId: +d.categoryId });
      } else {
        await updateGenre(d.id, { genreName: d.name.trim(), categoryId: +d.categoryId });
      }
      await fetchData();
      setModal(null);
    } catch (err) { console.error(err); alert("Lỗi lưu thể loại"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await deleteGenre(delId);
      await fetchData();
      setDelId(null);
    } catch (err) { console.error(err); alert("Xóa thất bại — thể loại có thể đang có sách liên kết."); }
  };

  return (
    <div className="adm-page">
      {/* Header */}
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Thể loại</h1>
          <p className="adm-page-sub">{list.length} thể loại · {list.reduce((s,g)=>s+(g.count??0),0)} sản phẩm</p>
        </div>
        <div style={{display:"flex",gap:8}}>
          {/* Toggle view */}
          <div style={{display:"flex",border:"1px solid var(--a-border)",borderRadius:8,overflow:"hidden"}}>
            {["grid","table"].map((v)=>(
              <button key={v} onClick={()=>setView(v)}
                className={`adm-btn adm-btn--sm ${view===v?"adm-btn--primary":"adm-btn--ghost"}`}
                style={{borderRadius:0}}>
                {v==="grid"?"⊞":"☰"}
              </button>
            ))}
          </div>
          <button className="adm-btn adm-btn--primary"
            onClick={()=>setModal({mode:"add",data:{...EMPTY}})}>
            + Thêm thể loại
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="adm-card" style={{marginBottom:20}}>
        <div className="adm-card__header" style={{flexWrap:"wrap",gap:10}}>
          <h3 className="adm-card__title">Danh sách thể loại</h3>
          <div className="adm-card__actions">
            <SearchBar value={search} onChange={setSearch} placeholder="Tìm thể loại..." />
            <select className="adm-select" value={catFilter} onChange={(e)=>setCatFilter(e.target.value)}>
              <option value="all">Tất cả danh mục</option>
              {categories.map(c=>(
                <option key={c.id} value={String(c.id)}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* GRID VIEW */}
        {view === "grid" && (
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:14,padding:20}}>
            {loading ? (
              Array(6).fill(0).map((_,i)=>(
                <div key={i} style={{background:"var(--a-surface2)",borderRadius:10,padding:"18px",height:110,opacity:.4}} />
              ))
            ) : filtered.length === 0 ? (
              <div className="adm-empty" style={{gridColumn:"1/-1"}}>
                <span>🏷</span><p>Không tìm thấy thể loại</p>
              </div>
            ) : filtered.map((g)=>(
              <div key={g.id} style={{
                background:"var(--a-surface2)",
                border:"1px solid var(--a-border)",
                borderRadius:10, padding:"16px 18px",
                borderTop:`3px solid ${g.color}`,
                transition:"all .2s ease",
                cursor:"default",
              }}
                onMouseEnter={e=>e.currentTarget.style.borderColor=g.color}
                onMouseLeave={e=>e.currentTarget.style.borderColor="var(--a-border)"}
              >
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                  <span style={{fontSize:22}}>{g.icon}</span>
                  <span style={{fontWeight:700,fontSize:14,color:"var(--a-text)"}}>{g.name}</span>
                </div>
                {/* Category badge */}
                <div style={{marginBottom:10}}>
                  <span className="adm-badge adm-badge--gray" style={{fontSize:10}}>{g.categoryName}</span>
                </div>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span className="adm-badge adm-badge--blue" style={{fontSize:10}}>{g.count} sách</span>
                  <div style={{display:"flex",gap:4}}>
                    <button className="adm-icon-btn adm-icon-btn--edit"
                      onClick={()=>setModal({mode:"edit",data:{...g}})}>✏️</button>
                    <button className="adm-icon-btn adm-icon-btn--del"
                      onClick={()=>setDelId(g.id)}>🗑️</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TABLE VIEW */}
        {view === "table" && (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr><th style={{width:60}}>ID</th><th>Thể loại</th><th>Danh mục</th><th>Màu</th><th>Số sách</th><th style={{width:110}}>Hành động</th></tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} style={{textAlign:"center",padding:48,color:"var(--a-text3)"}}>
                    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:10}}><span style={{fontSize:28}}>⏳</span>Đang tải...</div>
                  </td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={6}><div className="adm-empty"><span>🏷</span><p>Không tìm thấy</p></div></td></tr>
                ) : filtered.map((g)=>(
                  <tr key={g.id}>
                    <td className="mono">#{g.id}</td>
                    <td>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <span style={{fontSize:18}}>{g.icon}</span>
                        <span style={{fontWeight:600,color:"var(--a-text)"}}>{g.name}</span>
                      </div>
                    </td>
                    <td><span className="adm-badge adm-badge--gray">{g.categoryName}</span></td>
                    <td>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        <div style={{width:18,height:18,borderRadius:5,background:g.color,flexShrink:0}} />
                        <code style={{fontSize:10,color:"var(--a-text3)"}}>{g.color}</code>
                      </div>
                    </td>
                    <td><span className="adm-badge adm-badge--blue">{g.count} sách</span></td>
                    <td>
                      <div className="adm-actions-cell">
                        <button className="adm-icon-btn adm-icon-btn--edit"
                          onClick={()=>setModal({mode:"edit",data:{...g}})}>✏️</button>
                        <button className="adm-icon-btn adm-icon-btn--del"
                          onClick={()=>setDelId(g.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length > 0 && (
          <div style={{padding:"10px 20px",borderTop:"1px solid var(--a-border)",fontSize:12,color:"var(--a-text3)"}}>
            Hiển thị {filtered.length} / {list.length} thể loại
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <Modal
          title={modal.mode==="add"?"➕ Thêm thể loại":"✏️ Sửa thể loại"}
          onClose={()=>setModal(null)}
          onSave={handleSave}
          saveLabel={saving?"Đang lưu...":"Lưu"}
        >
          <div className="adm-form-grid adm-form-grid--1">
            {/* Tên */}
            <div className="adm-field">
              <label className="adm-field__label">Tên thể loại *</label>
              <input className="adm-field__input" placeholder="VD: Tiểu thuyết"
                value={modal.data.name}
                onChange={(e)=>setField("name",e.target.value)}
                onKeyDown={(e)=>e.key==="Enter"&&handleSave()}
                autoFocus />
            </div>

            {/* Danh mục */}
            <div className="adm-field">
              <label className="adm-field__label">Thuộc danh mục *</label>
              <select className="adm-field__select" value={modal.data.categoryId}
                onChange={(e)=>setField("categoryId",e.target.value)}>
                <option value="">-- Chọn danh mục --</option>
                {categories.map(c=>(
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Icon emoji */}
            <div className="adm-field">
              <label className="adm-field__label">Icon</label>
              <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:8}}>
                {ICONS.map(ic=>(
                  <button key={ic} type="button" onClick={()=>setField("icon",ic)}
                    style={{
                      width:36,height:36,borderRadius:7,fontSize:18,
                      border:`2px solid ${modal.data.icon===ic?"var(--a-amber)":"var(--a-border)"}`,
                      background:modal.data.icon===ic?"var(--a-amber-pale)":"var(--a-surface2)",
                      cursor:"pointer",transition:"all .15s",
                    }}>
                    {ic}
                  </button>
                ))}
              </div>
            </div>

            {/* Màu */}
            <div className="adm-field">
              <label className="adm-field__label">Màu sắc</label>
              <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                {COLORS.map(c=>(
                  <button key={c} type="button" onClick={()=>setField("color",c)}
                    style={{
                      width:28,height:28,borderRadius:7,background:c,cursor:"pointer",
                      border:modal.data.color===c?"3px solid #fff":"2px solid transparent",
                      boxShadow:modal.data.color===c?`0 0 0 2px ${c}`:"none",
                      transition:"all .15s",
                    }} />
                ))}
              </div>
            </div>
          </div>

          {/* Live preview */}
          {modal.data.name && (
            <div style={{marginTop:16,padding:"14px 18px",background:"var(--a-surface2)",borderRadius:10,border:"1px solid var(--a-border)",borderLeft:`4px solid ${modal.data.color}`}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <span style={{fontSize:22}}>{modal.data.icon}</span>
                <div>
                  <div style={{fontWeight:700,fontSize:14,color:"var(--a-text)"}}>{modal.data.name}</div>
                  {modal.data.categoryId && (
                    <div style={{fontSize:11,color:"var(--a-text3)"}}>
                      {categories.find(c=>String(c.id)===String(modal.data.categoryId))?.name ?? ""}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </Modal>
      )}

      {delId && (
        <ConfirmDelete
          name={list.find(g=>g.id===delId)?.name}
          onClose={()=>setDelId(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
};

export default ManageGenres;