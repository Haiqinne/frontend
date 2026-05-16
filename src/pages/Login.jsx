import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/auth.css";
import { useCart } from "../context/CartContext"; // ✅ thêm

const Login = () => {

  const navigate = useNavigate();

  const { fetchCart } = useCart(); // ✅ lấy từ context

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {

      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email,
          password: password
        })
      });

      const data = await response.json();

      if (response.ok) {

        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.role);
        localStorage.setItem("username", data.username);
        localStorage.setItem("userId",   data.userId);
        localStorage.setItem("email", email);

        // ✅ QUAN TRỌNG NHẤT
        await fetchCart(); // 👉 load cart ngay sau//  login

           // kiểm tra có sản phẩm chờ thêm không
const pendingCart = localStorage.getItem("pendingCart");

if (pendingCart) {

  const cartData = JSON.parse(pendingCart);

  try {

    // gọi API thêm vào giỏ
    await fetch("http://localhost:8080/api/cart/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data.token}`
      },
      body: JSON.stringify({
        productId: cartData.productId,
        quantity: cartData.quantity
      })
    });

    // load lại cart
    await fetchCart();

    // xóa pending
    localStorage.removeItem("pendingCart");

  } catch (err) {

    console.error(err);

  }
}
// ===============================
// REVIEW
// ===============================
const pendingReview = localStorage.getItem("pendingReview");

if (pendingReview) {

  const reviewData = JSON.parse(pendingReview);

  try {

    await fetch("http://localhost:8080/api/reviews", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data.token}`
      },
      body: JSON.stringify({
        productId: reviewData.productId,
        rating: reviewData.rating,
        comment: reviewData.comment
      })
    });

    localStorage.removeItem("pendingReview");

  } catch (err) {

    console.error(err);

  }
}
// ===============================
// BUY NOW
// ===============================
const pendingBuyNow = localStorage.getItem("pendingBuyNow");

if (pendingBuyNow) {

  const buyData = JSON.parse(pendingBuyNow);

  localStorage.removeItem("pendingBuyNow");

  navigate("/checkout", {
    state: {
      cartItems: [
        {
          id: buyData.productId,
          name: buyData.name,
          price: buyData.price,
          quantity: buyData.quantity,
          image: buyData.image,
          fromCart: false
        }
      ],
      discount: 0
    }
  });

  return;
}

        alert("Đăng nhập thành công");

// lấy trang trước khi login
const redirectAfterLogin = localStorage.getItem("redirectAfterLogin");

// xóa sau khi dùng
localStorage.removeItem("redirectAfterLogin");

if (data.role === "ADMIN") {

  navigate("/admin");

} else {

  navigate(redirectAfterLogin || "/");

}

      } else {
        alert("Sai email hoặc mật khẩu");
      }

    } catch (error) {
      console.error(error);
      alert("Không kết nối được server");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>🔐 Đăng nhập</h1>

        <form onSubmit={handleSubmit}>
          <div className="auth-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-group">
            <label>Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button className="auth-button" type="submit">
            Đăng nhập
          </button>
        </form>

        <div className="auth-footer">
          <br />
          Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
        </div>

      </div>
    </div>
  );
};

export default Login;