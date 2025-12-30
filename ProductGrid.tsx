import React, { useContext } from 'react';
import ProductCard from './ProductCard';
import { Product } from '@/mocks/products';
import { AuthContext } from '@/contexts/authContext';

interface ProductGridProps {
  products: Product[];
  onAddToCart?: (product: Product) => void;
}

const ProductGrid: React.FC<ProductGridProps> = ({ products, onAddToCart }) => {
  const { isAuthenticated } = useContext(AuthContext);
  
  // 根据用户是否登录来决定是否传递onAddToCart函数
  const cartHandler = isAuthenticated ? onAddToCart : undefined;
  
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="bg-gray-800 rounded-full p-4 mb-4">
          <i className="fa-solid fa-box-open text-4xl text-gray-500"></i>
        </div>
        <h3 className="text-xl font-bold text-white mb-2">暂无商品</h3>
        <p className="text-gray-400 max-w-md">该分类下暂无可用商品，请尝试其他分类或稍后再来查看。</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={cartHandler}
        />
      ))}
    </div>
  );
};

export default ProductGrid;