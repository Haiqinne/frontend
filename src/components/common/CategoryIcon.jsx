import { Folder } from "lucide-react";
import { CATEGORY_ICON_MAP } from "../../utils/categoryIcons";

// Render icon Lucide theo tên (fallback Folder nếu tên không hợp lệ/chưa có)
const CategoryIcon = ({ name, size = 18, ...rest }) => {
  const Cmp = CATEGORY_ICON_MAP[name] || Folder;
  return <Cmp size={size} {...rest} />;
};

export default CategoryIcon;
