export interface ProductFormValues {
  name: string;
  slug: string;
  description: string;
  /** Price in yuan, as shown in the form (e.g. "399.00") */
  price: string;
  imageUrl: string;
  stock: string;
  categoryId: string;
}

export interface ProductFormProps {
  mode: "create" | "edit";
  productId?: string;
  categories: { id: string; name: string }[];
  defaultValues?: Partial<ProductFormValues>;
}
