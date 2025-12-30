import React, { useState, useEffect, useContext } from 'react';
import NavMenu from '@/components/NavMenu';
import ProductGrid from '@/components/ProductGrid';
import { getProductsByCategory } from '@/mocks/products';
import { motion } from 'framer-motion';
import { AuthContext } from '@/contexts/authContext';
import { toast } from 'sonner';
import { dbService } from '@/mocks/dbService';

const Products: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [products, setProducts] = useState(getProductsByCategory('all'));
  const { isAuthenticated } = useContext(AuthContext);

  const categories = [
    { id: 'all', name: '全部商品', icon: 'box' },
    { id: 'membership', name: '会员套餐', icon: 'crown' },
    { id: 'currency', name: '游戏货币', icon: 'money-bill-wave' },
    { id: 'customization', name: '自定义内容', icon: 'paint-brush' },
    { id: 'license', name: '许可证', icon: 'certificate' },
    { id: 'service', name: '服务', icon: 'wrench' }
  ];

  const handleCategoryChange = (categoryId: string) => {
    setActiveCategory(categoryId);
    if (categoryId === 'all') {
      // 使用数据库服务获取所有产品
      setProducts(dbService.getProducts());
    } else {
      setProducts(getProductsByCategory(categoryId));
    }
  };

  // 添加到购物车的处理函数
  const handleAddToCart = (product: any) => {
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

  // 组件挂载时或localStorage变化时重新获取数据
  useEffect(() => {
    // 定期从数据库拉取最新数据
    const fetchProducts = async () => {
      try {
        // 先尝试从数据库拉取最新数据
        await dbService.pullDataFromDatabase();
        
        // 然后更新本地产品列表
        if (activeCategory === 'all') {
          setProducts(dbService.getProducts());
        } else {
          setProducts(getProductsByCategory(activeCategory));
        }
      } catch (error) {
        console.warn('从数据库拉取数据失败，使用本地缓存数据:', error);
        // 出错时使用本地缓存数据
        if (activeCategory === 'all') {
          setProducts(dbService.getProducts());
        } else {
          setProducts(getProductsByCategory(activeCategory));
        }
      }
    };

    // 初始加载
    fetchProducts();

     // 添加自定义数据更新事件监听
     const handleDataUpdate = () => {
       fetchProducts();
     };
     
     window.addEventListener('fiverpDataUpdate', handleDataUpdate);
     
      // 提高刷新频率到每2秒，确保更快获取最新数据
      const interval = setInterval(fetchProducts, 2000);
     
     // 清理事件监听和定时器
     return () => {
       window.removeEventListener('fiverpDataUpdate', handleDataUpdate);
       clearInterval(interval);
     };
  }, [activeCategory]);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <NavMenu />
      
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="container mx-auto px-4 py-8"
      >
        <div className="mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
            赞助商品
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            选择您需要的赞助套餐，提升您在FIVEM-RP服务器中的游戏体验。所有赞助收入将用于服务器维护和更新。
          </p>
        </div>

        {/* 分类选择器 */}
        <div className="mb-8 overflow-x-auto pb-2">
          <motion.div 
            className="flex space-x-2 min-w-max justify-center"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {categories.map((category) => (
              <motion.button
                key={category.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCategoryChange(category.id)}
                className={`flex items-center px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  activeCategory === category.id
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/20'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                <i className={`fa-solid fa-${category.icon} mr-2`}></i>
                <span>{category.name}</span>
              </motion.button>
            ))}
          </motion.div>
        </div>

        {/* 商品列表 */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <ProductGrid products={products} onAddToCart={handleAddToCart} />
        </motion.div>
      </motion.div>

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
}

export default Products;