import React, { useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import NavMenu from '@/components/NavMenu';
import { getProductById } from '@/mocks/products';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { AuthContext } from '@/contexts/authContext';

const ProductDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = getProductById(id || '');
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const { isAuthenticated } = useContext(AuthContext);

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex flex-col">
        <NavMenu />
        <div className="container mx-auto px-4 py-8 flex-grow flex items-center justify-center">
          <div className="text-center">
            <div className="bg-gray-800 rounded-full p-6 inline-block mb-4">
              <i className="fa-solid fa-box-open text-4xl text-gray-500"></i>
            </div>
            <h1 className="text-2xl font-bold mb-2">商品不存在</h1>
            <p className="text-gray-400 mb-6">您访问的商品不存在或已被移除</p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/products')}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg"
            >
              返回商品列表
            </motion.button>
          </div>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    if (isAuthenticated) {
      // 这里实现实际的添加到购物车逻辑
      // 从localStorage获取当前购物车
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      
      // 检查商品是否已在购物车中
      const existingItemIndex = cart.findIndex((item: any) => item.id === product.id);
      
      if (existingItemIndex >= 0) {
        // 如果已存在，增加数量
        cart[existingItemIndex].quantity += 1;
      } else {
        // 如果不存在，添加新商品
        cart.push({
          ...product,
          quantity: 1
        });
      }
      
      // 保存购物车到localStorage
      localStorage.setItem('cart', JSON.stringify(cart));
      
      toast.success(`已将 ${product.name} 添加到购物车`);
    } else {
      toast.info('请先登录以添加商品');
    }
  };

  const getCurrentPrice = () => {
    if (!selectedOption || !product.options) return product.price;
    const option = product.options.find(opt => opt.name === selectedOption);
    return option ? option.price : product.price;
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <NavMenu />
      
      <div className="container mx-auto px-4 py-8 flex-grow">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-400 hover:text-purple-400 mb-6 transition-colors"
        >
          <i className="fa-solid fa-arrow-left mr-2"></i>
          <span>返回</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 商品图片 */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-gray-800 p-6 rounded-2xl overflow-hidden border border-purple-900/30 shadow-lg shadow-purple-900/20"
          >
            <img 
              src={product.image} 
              alt={product.name} 
              className="w-full h-auto max-h-[400px] object-contain rounded-xl"
            />
          </motion.div>

          {/* 商品信息 */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-6"
          >
            <div>
              <div className="flex flex-wrap gap-2 mb-2">
                {product.tags.map((tag, index) => (
                  <span key={index} className="bg-gray-800 text-gray-300 text-xs px-2 py-1 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">{product.name}</h1>
              <div className="flex items-baseline">
                <span className="text-3xl font-bold text-white">¥{getCurrentPrice()}</span>
                {product.originalPrice && (
                  <span className="text-gray-400 line-through ml-3">¥{product.originalPrice}</span>
                )}
                {product.originalPrice && (
                  <span className="ml-3 text-sm bg-red-500/20 text-red-400 px-2 py-1 rounded">
                    省¥{product.originalPrice - getCurrentPrice()}
                  </span>
                )}
              </div>
            </div>

            <div className="bg-gray-800 bg-opacity-70 backdrop-blur-sm p-4 rounded-xl border border-gray-700">
              <h2 className="text-lg font-semibold mb-2">商品描述</h2>
              <p className="text-gray-300">{product.description}</p>
            </div>

            {/* 选项选择 */}
            {product.options && product.options.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-3">选择选项</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {product.options.map((option, index) => (
                    <motion.div
                      key={index}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedOption(option.name)}
                      className={`p-4 rounded-xl border ${
                        selectedOption === option.name 
                          ? 'border-purple-500 bg-purple-900/20' 
                          : 'border-gray-700 bg-gray-800 hover:border-purple-700/50'
                      } cursor-pointer transition-all`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium">{option.name}</h3>
                        <span className="text-lg font-bold">¥{option.price}</span>
                      </div>
                      <p className="text-sm text-gray-400">{option.description}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* 商品优势 */}
            {product.benefits && product.benefits.length > 0 && (
              <div className="bg-gray-800 bg-opacity-70 backdrop-blur-sm p-4 rounded-xl border border-gray-700">
                <h2 className="text-lg font-semibold mb-3">包含内容</h2>
                <ul className="space-y-2">
                  {product.benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start">
                      <i className="fa-solid fa-check-circle text-green-500 mt-1 mr-2"></i>
                      <span className="text-gray-300">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 购买按钮 */}
            <div className="pt-4">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleAddToCart}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-xl text-lg shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 transition-all"
              >
                <i className="fa-solid fa-cart-plus mr-2"></i>
                加入购物车
              </motion.button>
              
              <div className="flex justify-center space-x-4 mt-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-2 bg-gray-800 text-gray-300 font-medium rounded-lg hover:bg-gray-700 transition-all"
                >
                  分享
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-2 bg-gray-800 text-gray-300 font-medium rounded-lg hover:bg-gray-700 transition-all"
                >
                  收藏
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* 页脚 */}
      <footer className="bg-gray-900 border-t border-gray-800 mt-12">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-gray-500 text-sm">
            <p>© 2025 FIVEM-RP服务器. 所有赞助收入将用于服务器维护和更新。</p>
            <p className="mt-2">通过赞助，您可以获得更好的游戏体验，但不会破坏游戏平衡性。</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ProductDetail;