import { useState, useEffect, useRef } from "react";
import { Modal, ConfirmDelete, SearchBar, Pagination, fmt } from "./adminUtils";
import {
  getProductsPage,
  searchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../../api/productApi";
import { uploadImage } from "../../api/imageApi";

const API = "/api";
const getToken   = () => localStorage.getItem("token") ?? "";
const authHeader = () => ({ Authorization: `Bearer ${getToken()}`, "Content-Type": "application/json" });

const EMPTY = {
  productName:     "",
  authorId:        "",
  publisherId:     "",
  price:           "",
  productQuantity: "",
  pageNumber:      "",
  publicationYear: "",
  description:     "",
  genreId:         "",
  categoryName:    "", // tự điền khi chọn thể loại
  img:             "",
  imgFile:         null,
};

/* ── Image Upload Field ──────────────────────────────────── */
const ImageUploadField = ({ productId, value, onChange }) => {
  const fileRef = useRef(null);
  const [dragOver,  setDragOver]  = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    // Preview ngay bằng blob URL
    onChange({ url: URL.createObjectURL(file), file });
    if (productId) {
      setUploading(true);
      try {
        // Dùng uploadImage từ imageApi.js → POST /api/images/upload/{productId}
        const data = await uploadImage(productId, file);
        // ImageServiceImpl trả về ImageDTO: {imageId, imageUrl, description}
        const serverUrl = data?.imageUrl ?? data?.data?.imageUrl ?? "";
        if (serverUrl) onChange({ url: serverUrl, file: null });
      } catch (_) {} finally { setUploading(false); }
    }
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
      {value ? (
        <div style={{ position:"relative", width:90, height:120, borderRadius:8, overflow:"hidden", border:"2px solid var(--a-border)" }}>
          <img src={value} alt="preview" style={{ width:"100%", height:"100%", objectFit:"cover" }} />
          {uploading && (
            <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,.5)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:11 }}>Đang tải...</div>
          )}
          <button onClick={() => { onChange({ url:"", file:null }); if (fileRef.current) fileRef.current.value = ""; }}
            style={{ position:"absolute", top:4, right:4, width:20, height:20, borderRadius:"50%", background:"rgba(0,0,0,.6)", border:"none", color:"#fff", cursor:"pointer", fontSize:11, display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
        </div>
      ) : (
        <div onClick={() => fileRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
          style={{ border:`2px dashed ${dragOver?"var(--a-amber)":"var(--a-border)"}`, borderRadius:8, padding:"18px 16px", textAlign:"center", cursor:"pointer", background:dragOver?"var(--a-amber-pale)":"var(--a-surface2)", transition:"all .18s" }}>
          <div style={{ fontSize:26, marginBottom:6 }}>🖼️</div>
          <div style={{ fontSize:12, color:"var(--a-text2)" }}>Kéo thả hoặc <span style={{ color:"var(--a-amber)", fontWeight:700 }}>chọn từ máy</span></div>
          <div style={{ fontSize:11, color:"var(--a-text3)", marginTop:3 }}>JPG, PNG, WEBP</div>
        </div>
      )}
      <input ref={fileRef} type="file" accept="image/*" style={{ display:"none" }} onChange={(e) => handleFile(e.target.files[0])} />
      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
        <div style={{ flex:1, height:1, background:"var(--a-border)" }} />
        <span style={{ fontSize:11, color:"var(--a-text3)" }}>hoặc URL</span>
        <div style={{ flex:1, height:1, background:"var(--a-border)" }} />
      </div>
      <input className="adm-field__input" placeholder="https://..." value={value && !value.startsWith("blob:") ? value : ""} onChange={(e) => onChange({ url:e.target.value, file:null })} />
      <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => fileRef.current?.click()} style={{ alignSelf:"flex-start" }}>📁 Chọn ảnh từ máy</button>
    </div>
  );
};

/* ── Main ─────────────────────────────────────────────────── */
const ManageBooks = () => {
  const [books,      setBooks]      = useState([]);
  const [total,      setTotal]      = useState(0);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState("");
  const [genreFilter,setGenreFilter]= useState("all");
  const [modal,      setModal]      = useState(null);
  const [delId,      setDelId]      = useState(null);
  const [saving,     setSaving]     = useState(false);
  const [page,       setPage]       = useState(1);
  const PER = 10;

  // Dropdown data
  const [authors,    setAuthors]    = useState([]);
  const [publishers, setPublishers] = useState([]);
  // allGenres: flat list [{genreId, genreName, categoryId, categoryName}]
  const [allGenres,  setAllGenres]  = useState([]);
  // filterGenres: dùng cho dropdown lọc bảng
  const [filterGenres, setFilterGenres] = useState([]);

  /* ── Fetch tất cả dropdown data ── */
  useEffect(() => {
    const h = { Authorization: `Bearer ${getToken()}` };

    // Authors
    fetch(`${API}/authors?page=0&size=200`, { headers: h })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data) return;
        const list = data.content ?? data.data?.content ?? (Array.isArray(data) ? data : []);
        setAuthors(list);
      }).catch(() => {});

    // Publishers
    fetch(`${API}/publishers?page=0&size=200`, { headers: h })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data) return;
        const list = data.content ?? data.data?.content ?? (Array.isArray(data) ? data : []);
        setPublishers(list);
      }).catch(() => {});

    // Categories (có genres[] bên trong) — đồng bộ với ManageGenres
    fetch(`${API}/categories`, { headers: h })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data) return;
        const catList = Array.isArray(data) ? data : (data.content ?? data.data ?? []);
        // Flat thành [{genreId, genreName, categoryId, categoryName}]
        const flat = [];
        catList.forEach(c => {
          (c.genres ?? []).forEach(g => {
            flat.push({
              genreId:      g.genreId,
              genreName:    g.genreName,
              categoryId:   c.categoryId,
              categoryName: c.categoryName,
            });
          });
        });
        setAllGenres(flat);
        setFilterGenres(flat);
      }).catch(() => {});
  }, []);

  /* ── Fetch books — dùng productApi.js ── */
  const fetchBooks = async () => {
    setLoading(true);
    try {
      const data = search
        ? await searchProducts(search, page - 1, PER)
        : await getProductsPage(page - 1, PER);
      const content = data.content ?? data.data?.content ?? data.data ?? [];
      const totalEl = data.totalElements ?? data.data?.totalElements ?? content.length;
      setBooks(content);
      setTotal(totalEl);
    } catch (_) { setBooks([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBooks(); }, [page, search]);

  /* ── Helpers ── */
  const getGenreId   = (b) => b.genreId ?? b.genre?.genreId ?? "";
  const getGenreName = (b) => b.genreName ?? b.genre?.genreName ?? "—";
  // ProductDTO có categoryName, categoryId, genreName, genreId trực tiếp (flat)
  const getCatName   = (b) => b.categoryName ?? b.genre?.category?.categoryName ?? "—";
  // ProductDTO trả images là List<String> (chỉ imageUrl, không phải object)
  const IMG_BASE = "http://localhost:8080";

const getImg = (b) => {
  const first = b.images?.[0];
  if (!first) return "";

  const url = typeof first === "string"
    ? first
    : (first.imageUrl ?? "");

  return url.startsWith("http")
    ? url
    : `${IMG_BASE}${url}`;
};
  const getStock     = (b) => b.productQuantity ?? b.stock ?? 0;

  // Khi chọn thể loại → tự điền categoryName
  const handleGenreSelect = (genreId) => {
    const found = allGenres.find(g => String(g.genreId) === String(genreId));
    setModal(m => ({
      ...m,
      data: {
        ...m.data,
        genreId,
        categoryName: found ? found.categoryName : "",
      }
    }));
  };

  const openAdd  = () => setModal({ mode:"add",  data:{ ...EMPTY } });
  const openEdit = (b) => {
    // ProductDTO: genreId, genreName, categoryId, categoryName — flat fields
    // publisherId, publisherName — flat fields
    // author: từ author_detail, có thể là object hoặc list
    const authorObj = Array.isArray(b.authors)
      ? b.authors[0]        // nếu trả về List<Author>
      : (typeof b.author === "object" ? b.author : null);

    setModal({
      mode: "edit",
      data: {
        productId:       b.productId,
        productName:     b.productName     ?? "",
        authorId:        authorObj?.authorId ?? b.authorId ?? "",
        publisherId:     b.publisherId      ?? "",
        price:           b.price            ?? "",
        productQuantity: b.productQuantity  ?? "",
        pageNumber:      b.pageNumber       ?? "",
        publicationYear: b.publicationYear  ?? "",
        description:     b.description      ?? "",
        genreId:         getGenreId(b),
        // categoryName flat từ ProductDTO
        categoryName:    b.categoryName ?? b.genre?.category?.categoryName ?? "",
        img:             getImg(b),
        imgFile:         null,
      },
    });
  };

  const setField = (k, v) => setModal(m => ({ ...m, data:{ ...m.data, [k]:v } }));
  const handleImageChange = ({ url, file }) => setModal(m => ({ ...m, data:{ ...m.data, img:url, imgFile:file } }));

  /* ── Save ── */
  const handleSave = async () => {
    const d = modal.data;
    if (!d.productName || !d.authorId || !d.price || !d.genreId) {
      alert("Vui lòng nhập đủ: Tên sách, Tác giả, Giá và chọn Thể loại!");
      return;
    }
    setSaving(true);
    try {
      // ProductRequest fields khớp với ProductServiceImpl:
      // request.getGenreId(), request.getPublisherId() — flat, không lồng object
      const body = {
        productName:     d.productName,
        price:           +d.price,
        productQuantity: +d.productQuantity || 0,
        stock:           +d.productQuantity || 0,
        pageNumber:      +d.pageNumber      || null,
        publicationYear: +d.publicationYear || null,
        description:     d.description      || "",
        genreId:         +d.genreId,
        publisherId:     d.publisherId ? +d.publisherId : null,
        // authorId nếu ProductRequest có field này
        authorId:        d.authorId ? +d.authorId : null,
      };

      let savedProduct;
      if (modal.mode === "add") {
        // POST /api/products — createProduct từ productApi.js
        const json = await createProduct(body);
        savedProduct = json.data ?? json;
      } else {
        // PUT /api/products/{id} — updateProduct từ productApi.js
        const json = await updateProduct(d.productId, body);
        savedProduct = json.data ?? json;
      }

      // Upload ảnh — uploadImage từ imageApi.js → POST /api/images/upload/{productId}
      const savedId = savedProduct?.productId ?? savedProduct?.id;
      if (d.imgFile && savedId) {
        await uploadImage(savedId, d.imgFile);
      }

      setModal(null);
      fetchBooks();
    } catch (err) { alert("Lỗi: " + err.message); }
    finally { setSaving(false); }
  };

  /* ── Delete ── */
  const handleDelete = async () => {
    try {
      // DELETE /api/products/{id} — deleteProduct từ productApi.js
      await deleteProduct(delId);
      setDelId(null);
      fetchBooks();
    } catch (_) { alert("Xóa thất bại."); }
  };

  const filtered = genreFilter === "all"
    ? books
    : books.filter(b => String(getGenreId(b)) === genreFilter);

  /* ── Render ── */
  return (
    <div className="adm-page">
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Sản phẩm</h1>
          <p className="adm-page-sub">{total} đầu sách trong hệ thống</p>
        </div>
        <button className="adm-btn adm-btn--primary" onClick={openAdd}>+ Thêm sách</button>
      </div>

      <div className="adm-card">
        <div className="adm-card__header">
          <h3 className="adm-card__title">Danh sách sách</h3>
          <div className="adm-card__actions">
            <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Tìm tên, tác giả..." />
            {/* Filter dropdown dùng allGenres — luôn mới nhất từ API */}
            <select className="adm-select" value={genreFilter} onChange={(e) => { setGenreFilter(e.target.value); setPage(1); }}>
              <option value="all">Tất cả thể loại</option>
              {filterGenres.map(g => (
                <option key={g.genreId} value={String(g.genreId)}>
                  {g.genreName} ({g.categoryName})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>ID</th><th>Sản phẩm</th><th>Danh mục</th><th>Thể loại</th>
                <th>Giá</th><th>Tồn kho</th><th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign:"center", padding:40, color:"var(--a-text3)" }}>Đang tải...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7}><div className="adm-empty"><span>📭</span><p>Không tìm thấy sản phẩm</p></div></td></tr>
              ) : filtered.map(b => {
                const stock = getStock(b);
                return (
                  <tr key={b.productId}>
                    <td className="mono">#{b.productId}</td>
                    <td>
                      <div className="adm-book-cell">
                        {getImg(b) && <img src={getImg(b)} className="adm-book-thumb" alt="" />}
                        <div>
                          <div className="adm-book-name">{b.productName}</div>
                          <div className="adm-book-author">
                            {/* ProductDTO: authors là List hoặc author là object */}
                            {Array.isArray(b.authors) && b.authors.length > 0
                              ? b.authors.map(a => a.authorName ?? a.author_name).join(", ")
                              : typeof b.author === "object"
                                ? (b.author?.authorName ?? "—")
                                : (b.author ?? "—")}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td><span className="adm-badge adm-badge--blue">{getCatName(b)}</span></td>
                    <td><span className="adm-badge adm-badge--purple">{getGenreName(b)}</span></td>
                    <td style={{ color:"#F59E0B", fontWeight:700 }}>{fmt(b.price ?? 0)}</td>
                    <td>
                      <span className={`adm-badge adm-badge--${stock===0?"red":stock<=5?"amber":"green"}`}>
                        {stock===0 ? "Hết hàng" : `${stock} quyển`}
                      </span>
                    </td>
                    <td>
                      <div className="adm-actions-cell">
                        <button className="adm-icon-btn adm-icon-btn--edit" onClick={() => openEdit(b)} title="Sửa">✏️</button>
                        <button className="adm-icon-btn adm-icon-btn--del"  onClick={() => setDelId(b.productId)} title="Xóa">🗑️</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination page={page} total={total} perPage={PER} onChange={setPage} />
      </div>

      {/* ── Modal ── */}
      {modal && (
        <Modal
          title={modal.mode==="add" ? "➕ Thêm sách mới" : "✏️ Chỉnh sửa sách"}
          onClose={() => setModal(null)}
          onSave={handleSave}
          saveLabel={saving ? "Đang lưu..." : "Lưu"}
          size="lg"
        >
          <div className="adm-form-grid">

            {/* Tên sách */}
            <div className="adm-field adm-field--full">
              <label className="adm-field__label">Tên sách *</label>
              <input className="adm-field__input" placeholder="Đắc Nhân Tâm"
                value={modal.data.productName}
                onChange={(e) => setField("productName", e.target.value)} />
            </div>

            {/* Tác giả */}
            <div className="adm-field">
              <label className="adm-field__label">Tác giả *</label>
              <select className="adm-field__select" value={modal.data.authorId}
                onChange={(e) => setField("authorId", e.target.value)}>
                <option value="">-- Chọn tác giả --</option>
                {authors.length === 0 && <option disabled>Đang tải...</option>}
                {authors.map(a => (
                  <option key={a.authorId ?? a.author_id} value={a.authorId ?? a.author_id}>
                    {a.authorName ?? a.author_name ?? "—"}
                  </option>
                ))}
              </select>
            </div>

            {/* Nhà xuất bản */}
            <div className="adm-field">
              <label className="adm-field__label">Nhà xuất bản</label>
              <select className="adm-field__select" value={modal.data.publisherId}
                onChange={(e) => setField("publisherId", e.target.value)}>
                <option value="">-- Chọn NXB --</option>
                {publishers.length === 0 && <option disabled>Đang tải...</option>}
                {publishers.map(p => (
                  <option key={p.publisherId ?? p.publisher_id} value={p.publisherId ?? p.publisher_id}>
                    {p.publisherName ?? p.publisher_name ?? "—"}
                  </option>
                ))}
              </select>
            </div>

            {/* Thể loại — chọn trước */}
            <div className="adm-field">
              <label className="adm-field__label">Thể loại *</label>
              <select className="adm-field__select" value={modal.data.genreId}
                onChange={(e) => handleGenreSelect(e.target.value)}>
                <option value="">-- Chọn thể loại --</option>
                {allGenres.length === 0 && <option disabled>Đang tải...</option>}
                {allGenres.map(g => (
                  <option key={g.genreId} value={g.genreId}>{g.genreName}</option>
                ))}
              </select>
            </div>

            {/* Danh mục — tự điền, chỉ đọc */}
            <div className="adm-field">
              <label className="adm-field__label">Danh mục</label>
              <div style={{
                display:"flex", alignItems:"center", gap:8,
                background:"var(--a-surface2)", border:"1px solid var(--a-border)",
                borderRadius:"var(--a-r-sm)", padding:"9px 12px", minHeight:38,
              }}>
                {modal.data.categoryName ? (
                  <>
                    <span style={{ fontSize:14 }}>🗂</span>
                    <span style={{ fontSize:13, fontWeight:600, color:"var(--a-text)" }}>
                      {modal.data.categoryName}
                    </span>
                    <span className="adm-badge adm-badge--blue" style={{ marginLeft:"auto", fontSize:10 }}>
                      Tự động
                    </span>
                  </>
                ) : (
                  <span style={{ fontSize:12, color:"var(--a-text3)" }}>
                    ← Chọn thể loại để hiện danh mục
                  </span>
                )}
              </div>
            </div>

            {/* Giá */}
            <div className="adm-field">
              <label className="adm-field__label">Giá (đ) *</label>
              <input className="adm-field__input" type="number" placeholder="120000"
                value={modal.data.price}
                onChange={(e) => setField("price", e.target.value)} />
            </div>

            {/* Số lượng */}
            <div className="adm-field">
              <label className="adm-field__label">Số lượng</label>
              <input className="adm-field__input" type="number" placeholder="50"
                value={modal.data.productQuantity}
                onChange={(e) => setField("productQuantity", e.target.value)} />
            </div>

            {/* Số trang */}
            <div className="adm-field">
              <label className="adm-field__label">Số trang</label>
              <input className="adm-field__input" type="number" placeholder="320"
                value={modal.data.pageNumber}
                onChange={(e) => setField("pageNumber", e.target.value)} />
            </div>

            {/* Năm xuất bản */}
            <div className="adm-field">
              <label className="adm-field__label">Năm xuất bản</label>
              <input className="adm-field__input" type="number" placeholder="2020"
                value={modal.data.publicationYear}
                onChange={(e) => setField("publicationYear", e.target.value)} />
            </div>

            {/* Mô tả */}
            <div className="adm-field adm-field--full">
              <label className="adm-field__label">Mô tả</label>
              <textarea className="adm-field__textarea" placeholder="Mô tả ngắn về sách..."
                value={modal.data.description}
                onChange={(e) => setField("description", e.target.value)} />
            </div>

            {/* Ảnh bìa */}
            <div className="adm-field adm-field--full">
              <label className="adm-field__label">Ảnh bìa</label>
              <ImageUploadField
                productId={modal.mode==="edit" ? modal.data.productId : null}
                value={modal.data.img}
                onChange={handleImageChange}
              />
            </div>

          </div>
        </Modal>
      )}

      {delId && (
        <ConfirmDelete
          name={books.find(b => b.productId === delId)?.productName}
          onClose={() => setDelId(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
};

export default ManageBooks;