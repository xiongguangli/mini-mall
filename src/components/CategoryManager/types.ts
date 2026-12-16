export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  productCount: number;
}

export interface CategoryManagerProps {
  categories: CategoryItem[];
}
