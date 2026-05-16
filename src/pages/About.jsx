import Header from "../components/common/Header";
import Footer from "../components/common/Footer";

/* ── Nhất quán với design system của Haiqin:
   Font: Lora (serif) + Nunito Sans
   Colors: --sp-amber #C2700F, cream #FDFAF5, ink #1C1917
── */

const STATS = [
  { value: "10,000+", label: "Đầu sách" },
  { value: "50,000+", label: "Khách hàng" },
  { value: "500+",    label: "Tác giả"    },
  { value: "4.9★",    label: "Đánh giá"   },
];

const VALUES = [
  {
    icon: "📚",
    title: "Đa dạng thể loại",
    desc: "Từ tiểu thuyết văn học, kinh doanh, tâm lý đến công nghệ — chúng tôi mang đến kho sách phong phú cho mọi độc giả.",
  },
  {
    icon: "✅",
    title: "Sách chính hãng",
    desc: "100% sách được nhập từ các nhà xuất bản uy tín, đảm bảo chất lượng in ấn và nội dung chuẩn xác.",
  },
  {
    icon: "🚚",
    title: "Giao hàng nhanh",
    desc: "Giao toàn quốc trong 2–4 ngày làm việc. Đơn hàng trên 300.000đ được miễn phí vận chuyển.",
  },
  {
    icon: "↩️",
    title: "Đổi trả dễ dàng",
    desc: "Chính sách đổi trả 30 ngày nếu sách bị lỗi in hoặc không đúng với mô tả sản phẩm.",
  },
];

const TEAM = [
  { name: "Trần Hải Quân",  role: "Founder & CEO",       avatar: "https://i.pravatar.cc/150?img=11" },
  { name: "Nguyễn Thị Lan", role: "Giám đốc nội dung",   avatar: "https://i.pravatar.cc/150?img=47" },
  { name: "Lê Minh Đức",    role: "Trưởng kho & Vận hành", avatar: "https://i.pravatar.cc/150?img=15" },
];

const About = () => {
  return (
    <>
      <Header />

      <div style={{
        fontFamily: "'Nunito', system-ui, sans-serif",
        color: "#1C1917",
        background: "#FDFAF5",
      }}>

        {/* ══ HERO ══ */}
        <section style={{
          background: "linear-gradient(135deg, #1C1917 0%, #2D2520 60%, #3D2B1F 100%)",
          padding: "80px 16px 100px",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}>
          {/* Decorative circles */}
          {[
            { w:320, h:320, top:-80, left:-80, op:0.04 },
            { w:200, h:200, top:20,  right:-40, op:0.06 },
            { w:140, h:140, bottom:-40, left:"40%", op:0.05 },
          ].map((c, i) => (
            <div key={i} style={{
              position: "absolute",
              width: c.w, height: c.h,
              borderRadius: "50%",
              border: "1.5px solid rgba(232,147,74,0.4)",
              top: c.top, left: c.left, right: c.right, bottom: c.bottom,
              opacity: c.op * 10,
              pointerEvents: "none",
            }} />
          ))}

          <div style={{ position: "relative", maxWidth: 680, margin: "0 auto" }}>
            <p style={{
              fontFamily: "'Lora', Georgia, serif",
              fontSize: 13, fontWeight: 600,
              letterSpacing: "3px", textTransform: "uppercase",
              color: "#E8934A", margin: "0 0 20px",
            }}>
              Về chúng tôi
            </p>
            <h1 style={{
              fontFamily: "'Lora', Georgia, serif",
              fontSize: "clamp(32px, 5vw, 52px)",
              fontWeight: 700,
              color: "#FDFAF5",
              margin: "0 0 20px",
              lineHeight: 1.2,
            }}>
              Nơi những cuốn sách<br />
              <em style={{ color: "#E8934A", fontStyle: "normal" }}>tìm đến bạn đọc</em>
            </h1>
            <p style={{
              fontSize: 17, color: "rgba(255,255,255,0.65)",
              maxWidth: 480, margin: "0 auto", lineHeight: 1.8,
            }}>
              Haiqin Books ra đời từ tình yêu với sách — mang tri thức và cảm xúc
              đến tay từng độc giả trên khắp Việt Nam.
            </p>
          </div>
        </section>

        {/* ══ STATS ══ */}
        <section style={{
          maxWidth: 900, margin: "-36px auto 0",
          padding: "0 16px",
          position: "relative", zIndex: 10,
        }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 16,
          }}>
            {STATS.map(s => (
              <div key={s.label} style={{
                background: "#fff",
                borderRadius: 16,
                padding: "28px 20px",
                textAlign: "center",
                boxShadow: "0 4px 24px rgba(0,0,0,.08)",
                border: "1px solid #F0EBE3",
              }}>
                <div style={{
                  fontFamily: "'Lora', Georgia, serif",
                  fontSize: "clamp(24px, 3vw, 32px)",
                  fontWeight: 700,
                  color: "#C2700F",
                  lineHeight: 1,
                  marginBottom: 8,
                }}>
                  {s.value}
                </div>
                <div style={{ fontSize: 13, color: "#78716C", fontWeight: 600 }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ══ STORY ══ */}
        <section style={{
          maxWidth: 900, margin: "80px auto",
          padding: "0 16px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 48, alignItems: "center",
        }}>
          {/* Text */}
          <div>
            <p style={{
              fontFamily: "'Lora', Georgia, serif",
              fontSize: 12, fontWeight: 600,
              letterSpacing: "2.5px", textTransform: "uppercase",
              color: "#C2700F", margin: "0 0 16px",
            }}>
              Câu chuyện của chúng tôi
            </p>
            <h2 style={{
              fontFamily: "'Lora', Georgia, serif",
              fontSize: "clamp(22px, 2.5vw, 30px)",
              fontWeight: 700, color: "#1C1917",
              margin: "0 0 20px", lineHeight: 1.35,
            }}>
              Từ một góc nhỏ yêu sách đến cửa hàng của cả nước
            </h2>
            <p style={{
              fontSize: 15, color: "#57534E", lineHeight: 1.85,
              margin: "0 0 16px",
            }}>
              Haiqin Books được thành lập năm 2020, bắt đầu từ một cửa hàng nhỏ
              tại Hà Tĩnh với mong muốn đơn giản: mỗi người đều xứng đáng được
              tiếp cận với những cuốn sách hay.
            </p>
            <p style={{
              fontSize: 15, color: "#57534E", lineHeight: 1.85,
              margin: 0,
            }}>
              Sau hơn 4 năm phát triển, chúng tôi đã phục vụ hơn 50,000 khách hàng
              trên toàn quốc với kho sách hơn 10,000 đầu sách thuộc đủ thể loại —
              từ văn học kinh điển đến sách kỹ năng hiện đại.
            </p>
          </div>

          {/* Visual */}
          <div style={{ position: "relative" }}>
            <div style={{
              background: "linear-gradient(135deg, #FEF3E2, #F5EFE0)",
              borderRadius: 20,
              padding: 40,
              textAlign: "center",
              border: "1px solid #E8DECE",
            }}>
              <div style={{ fontSize: 72, marginBottom: 16 }}>📚</div>
              <p style={{
                fontFamily: "'Lora', Georgia, serif",
                fontSize: 18, fontStyle: "italic",
                color: "#C2700F", margin: 0, lineHeight: 1.6,
              }}>
                "Một cuốn sách hay có thể thay đổi cả một cuộc đời."
              </p>
              <p style={{ fontSize: 13, color: "#78716C", margin: "12px 0 0" }}>
                — Trần Hải Quân, Founder
              </p>
            </div>
            {/* Decorative dot */}
            <div style={{
              position: "absolute", width: 60, height: 60,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #C2700F, #E8934A)",
              top: -16, right: -16, opacity: 0.15,
            }} />
          </div>
        </section>

        {/* ══ VALUES ══ */}
        <section style={{
          background: "#fff",
          padding: "72px 16px",
          borderTop: "1px solid #F0EBE3",
          borderBottom: "1px solid #F0EBE3",
        }}>
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 48 }}>
              <p style={{
                fontFamily: "'Lora', Georgia, serif",
                fontSize: 12, fontWeight: 600,
                letterSpacing: "2.5px", textTransform: "uppercase",
                color: "#C2700F", margin: "0 0 12px",
              }}>
                Cam kết của chúng tôi
              </p>
              <h2 style={{
                fontFamily: "'Lora', Georgia, serif",
                fontSize: "clamp(22px, 2.5vw, 30px)",
                fontWeight: 700, color: "#1C1917", margin: 0,
              }}>
                Tại sao chọn Haiqin Books?
              </h2>
            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: 20,
            }}>
              {VALUES.map(v => (
                <div key={v.title} style={{
                  padding: "28px 28px",
                  borderRadius: 16,
                  border: "1.5px solid #E8DECE",
                  background: "#FDFAF5",
                  display: "flex", gap: 18, alignItems: "flex-start",
                  transition: "all 0.2s",
                }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12,
                    background: "linear-gradient(135deg, #FEF3E2, #F5EFE0)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 22, flexShrink: 0,
                    border: "1px solid #FDE8C8",
                  }}>
                    {v.icon}
                  </div>
                  <div>
                    <h3 style={{
                      margin: "0 0 8px",
                      fontSize: 15, fontWeight: 800, color: "#1C1917",
                    }}>
                      {v.title}
                    </h3>
                    <p style={{
                      margin: 0, fontSize: 14, color: "#78716C", lineHeight: 1.7,
                    }}>
                      {v.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══ TEAM ══ */}
        <section style={{
          maxWidth: 900, margin: "0 auto",
          padding: "72px 16px",
        }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <p style={{
              fontFamily: "'Lora', Georgia, serif",
              fontSize: 12, fontWeight: 600,
              letterSpacing: "2.5px", textTransform: "uppercase",
              color: "#C2700F", margin: "0 0 12px",
            }}>
              Con người
            </p>
            <h2 style={{
              fontFamily: "'Lora', Georgia, serif",
              fontSize: "clamp(22px, 2.5vw, 30px)",
              fontWeight: 700, color: "#1C1917", margin: 0,
            }}>
              Đội ngũ sáng lập
            </h2>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 24,
          }}>
            {TEAM.map(m => (
              <div key={m.name} style={{
                textAlign: "center",
                padding: "32px 20px",
                borderRadius: 16,
                border: "1.5px solid #E8DECE",
                background: "#fff",
              }}>
                <img
                  src={m.avatar} alt={m.name}
                  style={{
                    width: 80, height: 80, borderRadius: "50%",
                    objectFit: "cover", marginBottom: 16,
                    border: "3px solid #FDE8C8",
                  }}
                />
                <p style={{
                  margin: "0 0 4px",
                  fontWeight: 800, fontSize: 15, color: "#1C1917",
                }}>
                  {m.name}
                </p>
                <p style={{
                  margin: 0, fontSize: 13, color: "#C2700F", fontWeight: 600,
                }}>
                  {m.role}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ══ CTA ══ */}
        <section style={{
          background: "linear-gradient(135deg, #1C1917 0%, #3D2B1F 100%)",
          padding: "64px 16px",
          textAlign: "center",
        }}>
          <h2 style={{
            fontFamily: "'Lora', Georgia, serif",
            fontSize: "clamp(22px, 3vw, 32px)",
            fontWeight: 700, color: "#FDFAF5",
            margin: "0 0 16px",
          }}>
            Bắt đầu hành trình đọc sách hôm nay
          </h2>
          <p style={{
            fontSize: 16, color: "rgba(255,255,255,0.6)",
            margin: "0 0 32px", maxWidth: 400,
            marginLeft: "auto", marginRight: "auto", lineHeight: 1.7,
          }}>
            Khám phá hàng ngàn đầu sách hay đang chờ bạn tại Haiqin Books.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <a href="/shop" style={{
              background: "linear-gradient(135deg, #C2700F, #E8934A)",
              color: "#fff", padding: "14px 32px",
              borderRadius: 12, textDecoration: "none",
              fontWeight: 800, fontSize: 15,
              boxShadow: "0 4px 16px rgba(194,112,15,.4)",
            }}>
              🛍️ Khám phá ngay
            </a>
            <a href="/contact" style={{
              background: "rgba(255,255,255,.08)",
              color: "rgba(255,255,255,.8)",
              padding: "14px 32px", borderRadius: 12,
              textDecoration: "none", fontWeight: 700, fontSize: 15,
              border: "1.5px solid rgba(255,255,255,.15)",
            }}>
              Liên hệ chúng tôi
            </a>
          </div>
        </section>
      </div>

      <Footer />
    </>
  );
};

export default About;