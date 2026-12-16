export interface CartItemRowProps {
  item: {
    id: string;
    quantity: number;
    product: {
      id: string;
      name: string;
      slug: string;
      price: number;
      imageUrl: string;
      stock: number;
    };
  };
}
