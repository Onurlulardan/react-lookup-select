

// Mock data with rich information for custom rendering
export const products = [
  {
    productId: 1,
    name: 'iPhone 15 Pro',
    category: 'Electronics',
    price: 999,
    rating: 4.8,
    image: 'https://via.placeholder.com/40x40/007ACC/FFFFFF?text=IP',
    brand: 'Apple',
    inStock: true,
    description: 'Latest iPhone with pro camera system',
  },
  {
    productId: 2,
    name: 'MacBook Pro 16"',
    category: 'Electronics',
    price: 2499,
    rating: 4.9,
    image: 'https://via.placeholder.com/40x40/333333/FFFFFF?text=MB',
    brand: 'Apple',
    inStock: false,
    description: 'Professional laptop for developers',
  },
  {
    productId: 3,
    name: 'AirPods Pro',
    category: 'Audio',
    price: 249,
    rating: 4.7,
    image: 'https://via.placeholder.com/40x40/FF6B6B/FFFFFF?text=AP',
    brand: 'Apple',
    inStock: true,
    description: 'Wireless earbuds with noise cancellation',
  },
  {
    productId: 4,
    name: 'Samsung Galaxy S24',
    category: 'Electronics',
    price: 899,
    rating: 4.6,
    image: 'https://via.placeholder.com/40x40/4ECDC4/FFFFFF?text=SG',
    brand: 'Samsung',
    inStock: true,
    description: 'Latest Samsung flagship smartphone',
  },
  {
    productId: 5,
    name: 'Sony WH-1000XM4',
    category: 'Audio',
    price: 349,
    rating: 4.8,
    image: 'https://via.placeholder.com/40x40/45B7D1/FFFFFF?text=SH',
    brand: 'Sony',
    inStock: true,
    description: 'Premium noise-canceling headphones',
  },
];

// Product mapper
export const productMapper = {
  getId: (product: any) => product.productId,
  getText: (product: any) => product.name,
};
