import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Tự động cuộn trang lên đầu mỗi khi đường dẫn (pathname) thay đổi.
 * Đặt component này bên trong <BrowserRouter>, ngoài <Routes>.
 * Không render ra bất kỳ UI nào, chỉ side-effect.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}