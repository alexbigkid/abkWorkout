import { CATEGORIES, type Category, type Guide } from "../models/domain";

export interface GuideGroup {
  category: Category;
  guides: Guide[];
}

/** Groups Guides by Category in the fixed Category order; a Guide shows in each of its Categories. */
export function groupGuidesByCategory(guides: readonly Guide[]): GuideGroup[] {
  return CATEGORIES.map((category) => ({
    category,
    guides: guides.filter((guide) => guide.categories.includes(category)),
  })).filter((group) => group.guides.length > 0);
}
