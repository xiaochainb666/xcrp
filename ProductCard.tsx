import React, { useContext } from 'react';
import { Product } from '@/mocks/products';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { AuthContext } from '@/contexts/authContext';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  const { isAuthenticated } = useContext(AuthContext);
  
  const handleAddToCart = () => {
    // 额外检查localStorage，确保状态一致性
    const currentUser = localStorage.getItem('currentUser');
    const isUserAuthenticated = isAuthenticated || !!currentUser;
    
    if (isUserAuthenticated && onAddToCart) {
      onAddToCart(product);
      toast.success(`已将 ${product.name} 添加到购物车`);
    } else {
      toast.info(`请先登录以添加商品`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl overflow-hidden border border-purple-900/30 shadow-lg hover:shadow-purple-500/20 transition-all group"
    >
  <div className="relative overflow-hidden h-48">
    <motion.img
      src={product.image}
      alt={product.name}
      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
      whileHover={{ scale: 1.1 }}
    />
           <div className="absolute top-3 left-3 flex items-center space-x-2">
          {product.featured && (
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs px-2 py-1 rounded-full font-medium">
              热门推荐
            </div>
          )}
          {product.hasCdk && (
            <div className="bg-red-600 text-white text-xs px-2 py-1 rounded-full font-medium flex items-center">
              <i className="fa-solid fa-key mr-1"></i>
              含卡密
            </div>
          )}
          {product.deliveryMethod && (
            <div className={`text-white text-xs px-2 py-1 rounded-full font-medium flex items-center ${
              product.deliveryMethod === 'auto' 
                ? 'bg-green-600' 
                : 'bg-yellow-600'
            }`}>
          <i className={`fa-solid mr-1 ${
            product.deliveryMethod === 'auto' 
              ? 'fa-shipping-fast' 
              : 'fa-user'
          }`}></i>
          {product.deliveryMethod === 'auto' ? '自助发货' : '人工发货'}
        </div>
      )}
    </div>
    {product.originalPrice && (
      <div className="absolute top-3 right-3 bg-red-500 text-white text-xs px-2 py-1 rounded-full font-medium">
        省{product.originalPrice - product.price}元
      </div>
    )}
  </div>

      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-white group-hover:text-purple-400 transition-colors">
            {product.name}
          </h3>
          <div className="text-right">
            <p className="text-lg font-bold text-white">¥{product.price}</p>
            {product.originalPrice && (
              <p className="text-sm text-gray-400 line-through">¥{product.originalPrice}</p>
            )}
          </div>
        </div>

        <p className="text-gray-400 text-sm mb-4 line-clamp-2">
          {product.description}
        </p>

        <div className="flex space-x-2">
          {product.tags.slice(0, 2).map((tag, index) => (
            <span key={index} className="bg-gray-700 text-gray-300 text-xs px-2 py-1 rounded-full">
              {tag}
            </span>
          ))}
          {product.tags.length > 2 && (
            <span className="bg-gray-700 text-gray-300 text-xs px-2 py-1 rounded-full">
              +{product.tags.length - 2}
            </span>
          )}
        </div>

        <div className="flex space-x-2 mt-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleAddToCart}
            className="flex-1 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-medium rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all"
          >
            加入购物车
          </motion.button>
          <Link to={`/product/${product.id}`}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-3 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-all"
            >
              <i className="fa-solid fa-info"></i>
            </motion.button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;