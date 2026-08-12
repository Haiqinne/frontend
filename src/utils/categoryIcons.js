import {
  Folder, BookOpen, Book, Library, GraduationCap, Briefcase, Baby, Palette,
  Cpu, Brain, Heart, Globe, Newspaper, Rocket, Feather, Building2, Music,
  Film, Gamepad2, Utensils, Dumbbell, Leaf, FlaskConical, Landmark, Scale,
  Sparkles, Star, Trophy, Compass, Users,
} from "lucide-react";

// Icon Lucide có thể chọn cho danh mục — value lưu ở backend là tên icon (PascalCase)
export const CATEGORY_ICON_MAP = {
  Folder, BookOpen, Book, Library, GraduationCap, Briefcase, Baby, Palette,
  Cpu, Brain, Heart, Globe, Newspaper, Rocket, Feather, Building2, Music,
  Film, Gamepad2, Utensils, Dumbbell, Leaf, FlaskConical, Landmark, Scale,
  Sparkles, Star, Trophy, Compass, Users,
};
export const CATEGORY_ICON_NAMES = Object.keys(CATEGORY_ICON_MAP);
export const DEFAULT_CATEGORY_ICON = "Folder";
