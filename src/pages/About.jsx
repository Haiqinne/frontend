import React from "react";
import Header from "../components/common/Header";
import Footer from "../components/common/Footer";

const About = () => {
  return (
    <>
      <Header />
      <div style={{ padding: "40px", maxWidth: "1000px", margin: "0 auto" }}>
        <h1>📖 Giới thiệu</h1>
        <p>
          Chào mừng bạn đến với website bán sách của chúng tôi!
        </p>

        <p>
          Website cung cấp đa dạng các thể loại sách như:
          Tiểu thuyết, Kinh doanh, Công nghệ, Tâm lý...
        </p>

        <p>
          Mục tiêu của chúng tôi là mang đến trải nghiệm mua sắm tiện lợi,
          nhanh chóng và chất lượng.
        </p>
      </div>
      <Footer />
    </>
  );
};

export default About;