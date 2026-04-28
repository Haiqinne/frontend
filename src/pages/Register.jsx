import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/auth.css";

const Register = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post("http://localhost:8080/api/auth/register", form);

      alert("Đăng ký thành công!");
      navigate("/login"); // chuyển sang trang login

    } catch (error) {
      console.error(error);
      alert("Đăng ký thất bại!");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>📝 Đăng ký</h1>

        <form onSubmit={handleSubmit}>
          <div className="auth-group">
            <label>Họ tên</label>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-group">
            <label>Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-group">
            <label>Mật khẩu</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <button className="auth-button" type="submit">
            Đăng ký
          </button>
        </form>

        <div className="auth-footer">
          <br />
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;