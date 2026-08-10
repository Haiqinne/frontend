import { useState, useEffect } from "react";
import { getDashboard } from "../../api/dashboardApi";

const ACTIVITY_DOT = {
  ORDER:   "amber",
  USER:    "blue",
  PRODUCT: "red",
};

// URL public dashboard Metabase — thêm query param để ẩn border/title cho gọn
const METABASE_DASHBOARD_URL =
  "http://localhost:3000/public/dashboard/766fe291-ffdd-48bd-8223-a9d0d6d26364" +
  "?bordered=false&titled=false&theme=night";

const DashboardHome = () => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  // Chỉ còn cần gọi API này để lấy activities (mấy phần khác đã do Metabase render)
  useEffect(() => {
    const load = async () => {
      try {
        const res = await getDashboard();
        setData(res);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const activities = data?.activities ?? [];

  return (
    <div className="adm-page">

      {/* Page header */}
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Tổng quan</h1>
          <p className="adm-page-sub">Chào mừng trở lại, Admin 👋</p>
        </div>
      </div>

      {/* Metabase embedded dashboard — thay cho stat cards + các chart cũ */}
      <div className="adm-card" style={{ padding: 0, overflow: "hidden" }}>
        <iframe
          src={METABASE_DASHBOARD_URL}
          title="Metabase Dashboard"
          frameBorder="0"
          width="100%"
          height="950"
          style={{ display: "block", border: "none" }}
        />
      </div>

      
      </div>

    
  );
};

export default DashboardHome;



// import { useState, useEffect } from "react";
// import { getDashboard } from "../../api/dashboardApi";

// const STATUS_MAP = {
//   PENDING:   { label: "Chờ xác nhận", cls: "amber"  },
//   CONFIRMED: { label: "Đã xác nhận",  cls: "blue"   },
//   SHIPPING:  { label: "Đang giao",    cls: "purple"  },
//   DELIVERED: { label: "Đã giao",      cls: "green"   },
//   CANCELLED: { label: "Đã hủy",       cls: "red"     },
// };

// const ACTIVITY_DOT = {
//   ORDER:   "amber",
//   USER:    "blue",
//   PRODUCT: "red",
// };

// const fmt = (n) => Number(n ?? 0).toLocaleString("vi-VN") + "đ";

// const fmtShort = (n) => {
//   n = Number(n ?? 0);
//   if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + "B";
//   if (n >= 1_000_000)     return (n / 1_000_000).toFixed(1) + "M";
//   if (n >= 1_000)         return (n / 1_000).toFixed(1) + "K";
//   return n.toLocaleString("vi-VN");
// };

// const DashboardHome = () => {
//   const [data,    setData]    = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error,   setError]   = useState(null);

//   // ===== CALL API =====
//   useEffect(() => {
//     const load = async () => {
//       try {
//         const res = await getDashboard();
//         setData(res);
//       } catch (err) {
//         setError(err.message);
//       } finally {
//         setLoading(false);
//       }
//     };
//     load();
//   }, []);

//   // ===== LOADING =====
//   if (loading) return (
//     <div className="adm-page">
//       <div className="adm-page-header">
//         <div>
//           <h1 className="adm-page-title">Tổng quan</h1>
//           <p className="adm-page-sub">Đang tải dữ liệu...</p>
//         </div>
//       </div>
//       <div className="adm-stats">
//         {[1,2,3,4].map(i => (
//           <div key={i} className="adm-stat-card" style={{ opacity: 0.45 }}>
//             <div className="adm-stat-card__icon" style={{ background:"#f0f0f0" }}>⏳</div>
//             <div>
//               <div className="adm-stat-card__val">—</div>
//               <div className="adm-stat-card__label">Đang tải...</div>
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );

//   // ===== ERROR =====
//   if (error) return (
//     <div className="adm-page">
//       <div className="adm-page-header">
//         <h1 className="adm-page-title">Tổng quan</h1>
//       </div>
//       <div className="adm-card" style={{ padding: 32, textAlign: "center" }}>
//         <p style={{ color: "var(--a-danger, #DC2626)", marginBottom: 12 }}>
//           ❌ Không thể tải dữ liệu: {error}
//         </p>
//         <button className="adm-btn adm-btn--primary"
//           onClick={() => window.location.reload()}>
//           Thử lại
//         </button>
//       </div>
//     </div>
//   );

//   const recentOrders = data?.recentOrders ?? [];
//   const activities   = data?.activities   ?? [];

//   // ===== STATS =====
//   const STATS = [
//     {
//       icon: "📦", label: "Tổng đơn hàng",
//       val: Number(data.totalOrders   ?? 0).toLocaleString("vi-VN"),
//       color: "#F59E0B", bg: "rgba(245,158,11,.12)",
//     },
//     {
//       icon: "📚", label: "Sản phẩm",
//       val: Number(data.totalProducts ?? 0).toLocaleString("vi-VN"),
//       color: "#3B82F6", bg: "rgba(59,130,246,.12)",
//     },
//     {
//       icon: "👥", label: "Khách hàng",
//       val: Number(data.totalCustomers ?? 0).toLocaleString("vi-VN"),
//       color: "#10B981", bg: "rgba(16,185,129,.12)",
//     },
//     {
//       icon: "💰", label: "Doanh thu",
//       val: fmtShort(data.totalRevenue ?? 0),
//       color: "#8B5CF6", bg: "rgba(139,92,246,.12)",
//     },
//   ];

//   return (
//     <div className="adm-page">

//       {/* Page header */}
//       <div className="adm-page-header">
//         <div>
//           <h1 className="adm-page-title">Tổng quan</h1>
//           <p className="adm-page-sub">Chào mừng trở lại, Admin 👋</p>
//         </div>
//       </div>

//       {/* Stat cards */}
//       <div className="adm-stats">
//         {STATS.map(s => (
//           <div key={s.label} className="adm-stat-card">
//             <div className="adm-stat-card__icon" style={{ background: s.bg, color: s.color }}>
//               {s.icon}
//             </div>
//             <div>
//               <div className="adm-stat-card__val">{s.val}</div>
//               <div className="adm-stat-card__label">{s.label}</div>
//             </div>
//           </div>
//         ))}
//       </div>

//       {/* Main grid */}
//       <div className="adm-dash-grid">

//         {/* Recent orders */}
//         <div className="adm-card">
//           <div className="adm-card__header">
//             <h3 className="adm-card__title">📦 Đơn hàng gần đây</h3>
//             <a href="/admin/orders" className="adm-btn adm-btn--ghost adm-btn--sm">
//               Xem tất cả
//             </a>
//           </div>
//           <div className="adm-table-wrap">
//             <table className="adm-table">
//               <thead>
//                 <tr>
//                   <th>ID</th>
//                   <th>Khách hàng</th>
//                   <th>Số SP</th>
//                   <th>Tổng tiền</th>
//                   <th>Trạng thái</th>
//                   <th>Ngày</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {recentOrders.length === 0 ? (
//                   <tr>
//                     <td colSpan={6}>
//                       <div className="adm-empty">
//                         <span>📦</span>
//                         <p>Chưa có đơn hàng nào</p>
//                       </div>
//                     </td>
//                   </tr>
//                 ) : recentOrders.map(o => {
//                   const st   = STATUS_MAP[o.status] ?? STATUS_MAP.PENDING;
//                   const date = o.time
//                     ? new Date(o.time).toLocaleDateString("vi-VN")
//                     : "—";
//                   return (
//                     <tr key={o.billId ?? o.id}>
//                       <td className="mono">#{o.billId ?? o.id}</td>
//                       <td>{o.username ?? o.customerName ?? `User #${o.userId}`}</td>
//                       <td className="muted">{o.itemCount ?? o.totalItems ?? 0} SP</td>
//                       <td style={{ fontWeight: 700, color: "#F59E0B" }}>
//                         {fmt(o.totalMoney)}
//                       </td>
//                       <td>
//                         <span className={`adm-badge adm-badge--${st.cls}`}>
//                           {st.label}
//                         </span>
//                       </td>
//                       <td className="muted">{date}</td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         {/* Activity feed */}
//         <div className="adm-card">
//           <div className="adm-card__header">
//             <h3 className="adm-card__title">⚡ Hoạt động gần đây</h3>
//           </div>
//           <div className="adm-activity">
//             {activities.length === 0 ? (
//               <p style={{ color: "var(--a-text3)", fontSize: 13, padding: "8px 0" }}>
//                 Chưa có hoạt động nào.
//               </p>
//             ) : activities.map((a, i) => (
//               <div key={i} className="adm-activity-item">
//                 <div className={`adm-activity-dot adm-activity-dot--${ACTIVITY_DOT[a.type] ?? "blue"}`} />
//                 <div>
//                   <div className="adm-activity-text">{a.message}</div>
//                   {/* timeAgo từ backend */}
//                   <div className="adm-activity-time">{a.timeAgo ?? a.time}</div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>

//       </div>
//     </div>
//   );
// };

// export default DashboardHome;