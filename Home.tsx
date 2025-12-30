import React, { useState, useEffect } from 'react';
import { dbService } from '@/mocks/dbService';
import NavMenu from '@/components/NavMenu';
import ServerStatus from '@/components/ServerStatus';
import ProductGrid from '@/components/ProductGrid';
import { getFeaturedProducts } from '@/mocks/products';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState(getFeaturedProducts());

  // 组件挂载时或localStorage变化时重新获取数据
  useEffect(() => {
    // 定期从数据库拉取最新数据
    const updateProducts = async () => {
      try {
        // 先从数据库拉取最新数据
        await dbService.pullDataFromDatabase();
        // 然后加载特色商品
        setFeaturedProducts(getFeaturedProducts());
      } catch (error) {
        console.warn('从数据库拉取数据失败，使用本地缓存数据:', error);
        // 出错时使用本地缓存数据
        setFeaturedProducts(getFeaturedProducts());
      }
    };

    // 初始加载
    updateProducts().catch(err => console.warn('初始加载产品数据失败:', err));

     // 添加自定义数据更新事件监听
     const handleDataUpdate = () => {
       updateProducts().catch(err => console.warn('通过数据更新事件更新产品数据失败:', err));
     };
     
     window.addEventListener('fiverpDataUpdate', handleDataUpdate);
     
      // 提高刷新频率到每2秒，确保更快获取最新数据
      const productsInterval = setInterval(() => {
        updateProducts().catch(err => console.warn('定期更新产品数据失败:', err));
      }, 2000);
     
     // 清理事件监听和定时器
     return () => {
       window.removeEventListener('fiverpDataUpdate', handleDataUpdate);
       clearInterval(productsInterval);
     };
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* 导航栏 */}
      <NavMenu />
      
      {/* 英雄区域 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-purple-900/50 to-blue-900/50 z-10"></div>
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(https://space.coze.cn/api/coze_space/gen_image?image_size=landscape_16_9&prompt=Modern%20city%20skyline%20at%20night%20from%20GTA%205%20with%20purple%20blue%20neon%20lights&sign=9c8b566aa2a32f0adbcb872e26005133)`
          }}
        ></div>
        <div className="container mx-auto px-4 py-20 md:py-32 relative z-20">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="max-w-3xl"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-4 leading-tight">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
                欢迎各位游玩XC Role Play！
              </span>
            </h1>
              <p className="text-xl text-gray-200 mb-8 leading-relaxed">
               非常感谢你们的赞助！你们的赞助是我做好的最大的动力了！本站的所有赞助都用到服务器的各种开销上面，赞助不会太大的影响扮演体验，只是玩的舒服一些。（绝对不会有逆天玩意）
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/products">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-lg shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 transition-all flex items-center"
                >
                  <i className="fa-solid fa-battery-full mr-2"></i>
                  为爱发电！
                </motion.button>
              </Link>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-3 bg-gray-800 bg-opacity-70 backdrop-blur-sm text-white font-semibold rounded-lg border border-gray-700 hover:border-purple-500/50 transition-all flex items-center"
              >
                <i className="fa-solid fa-circle-info mr-2"></i>
                了解更多
              </motion.button>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* 主要内容区域 */}
      <div className="container mx-auto px-4 py-12">
        {/* 服务器状态和介绍 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          <div className="lg:col-span-1 space-y-6">
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
            >
              <ServerStatus />
            </motion.div>
            
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.8 }}
              >
               <motion.button
                 whileHover={{ scale: 1.03 }}
                 whileTap={{ scale: 0.97 }}
                 className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold text-lg rounded-xl shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 transition-all flex items-center justify-center"
                 onClick={() => {
                   window.location.href = '/server-guide';
                 }}
               >
                 <i className="fa-solid fa-book mr-2"></i>
                 服务器指南
               </motion.button>
             </motion.div>
          </div>
          
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="lg:col-span-2 bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-purple-900/30 shadow-lg shadow-purple-900/20"
          >
             <h2 className="text-2xl font-bold mb-4 text-white">关于"XC Role Play"</h2>
            <p className="text-gray-300 mb-6 leading-relaxed">
              XC Role Play是一个基于GTA V的角色扮演服务器，致力于为玩家提供沉浸式的扮演体验。在这里，你可以当一名警察伸张正义，也可以当一名毒贩闯出自己的一片天，再或者当一个普普通通的老板姓过着安安稳稳的生活。XC Role Play欢迎每一位扮演者的加入！！
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-gray-700/50 rounded-xl p-4">
                <div className="flex items-center mb-2">
                  <div className="bg-purple-900/50 p-2 rounded-lg mr-3">
                    <i className="fa-solid fa-seedling text-purple-400"></i>
                  </div>
                  <h3 className="font-semibold text-white">全新服务器</h3>
                </div>
                <p className="text-gray-400 text-sm">我们是新开的服务器，期待各位玩家的加入，共同创建活跃社区</p>
              </div>
              
              <div className="bg-gray-700/50 rounded-xl p-4">
                <div className="flex items-center mb-2">
                  <div className="bg-blue-900/50 p-2 rounded-lg mr-3">
                    <i className="fa-solid fa-shield-halved text-blue-400"></i>
                  </div>
                  <h3 className="font-semibold text-white">公平游戏</h3>
                </div><p className="text-gray-400 text-sm">严格的管理团队，确保游戏环境公平公正</p>
              </div>
              
              <div className="bg-gray-700/50 rounded-xl p-4">
                <div className="flex items-center mb-2">
                  <div className="bg-green-900/50 p-2 rounded-lg mr-3">
                    <i className="fa-solid fa-code-fork text-green-400"></i>
                  </div>
                  <h3 className="font-semibold text-white">持续更新</h3>
                </div>
                <p className="text-gray-400 text-sm">定期更新内容和功能，提供更好的游戏体验</p>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-4">
              <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="px-6 py-2 bg-green-600 text-white font-medium rounded-lg hover:shadow-green-500/20 transition-all flex items-center"
                  onClick={() => window.location.href = 'https://kook.vip/tfBOpo'}
                >
                  <i className="fa-solid fa-microphone mr-2"></i>
                  加入我们的官方KOOK社区
                </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:shadow-blue-500/20 transition-all flex items-center"
                onClick={() => window.location.href = 'https://qm.qq.com/q/jB9zAWhtbc'}
              >
                <i className="fa-brands fa-qq mr-2"></i>
                加入我们的官方QQ社区
              </motion.button>
            </div>
          </motion.div>
        </div>
        
        {/* 热门商品 */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.8 }}
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">热门赞助商品</h2>
            <Link 
              to="/products" 
              className="text-purple-400 hover:text-purple-300 font-medium flex items-center"
            >
              查看全部
              <i className="fa-solid fa-arrow-right ml-2 text-sm"></i>
            </Link>
          </div>
          
          <ProductGrid products={featuredProducts} />
        </motion.div>
      </div>

      {/* 页脚 */}
      <footer className="bg-gray-900 border-t border-gray-800 mt-16">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center mb-4">
                <div className="rounded-lg overflow-hidden mr-2">
                  <img 
                    src="https://lf-code-agent.coze.cn/obj/x-ai-cn/311601056770/attachment/IMG_20251210_133008_20251227213126.png" 
                    alt="XC Role Play Logo" 
                    className="h-10 w-auto"
                  />
                </div>
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
                  FIVEM-RP充电中心
                </span>
              </div>
              <p className="text-gray-400 mb-4">
                为FIVEM-RP服务器提供赞助支持，获得专属游戏特权和精美道具。
               </p>
               <div className="flex space-x-4">
                <a href="https://qm.qq.com/q/jB9zAWhtbc" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-purple-400 transition-colors">
                  <i className="fa-brands fa-qq text-xl"></i>
                </a>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4 text-white">快速链接</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-purple-400 transition-colors">首页</a></li>
                <li><a href="#" className="text-gray-400 hover:text-purple-400 transition-colors">赞助商品</a></li>
                <li><a href="#" className="text-gray-400 hover:text-purple-400 transition-colors">服务器状态</a></li>
                <li><a href="#" className="text-gray-400 hover:text-purple-400 transition-colors">游戏指南</a></li>
                <li><a href="#" className="text-gray-400 hover:text-purple-400 transition-colors">社区论坛</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4 text-white">帮助与支持</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-purple-400 transition-colors">常见问题</a></li>
                <li><a href="#" className="text-gray-400 hover:text-purple-400 transition-colors">购买指南</a></li>
                <li><a href="#" className="text-gray-400 hover:text-purple-400 transition-colors">联系客服</a></li>
                <li><a href="#" className="text-gray-400 hover:text-purple-400 transition-colors">退款政策</a></li>
                <li><a href="#" className="text-gray-400 hover:text-purple-400 transition-colors">服务条款</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4 text-white">订阅更新</h3>
              <p className="text-gray-400 mb-4">订阅我们的新闻通讯，获取最新的服务器更新和活动信息。</p>
              <div className="flex">
                <input 
                  type="email" 
                  placeholder="您的邮箱地址" 
                  className="flex-grow px-4 py-2 bg-gray-800 border border-gray-700 rounded-l-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <button className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-r-lg hover:from-purple-700 hover:to-blue-700 transition-all">
                  订阅
                </button>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 text-center text-gray-500 text-sm">
             <p>© 2025 FIVEM-XC Role Play服务器. 所有赞助收入将用于服务器维护和更新。</p>
             <p className="mt-2">通过赞助，您可以获得更好的游戏体验，但不会破坏游戏平衡性。</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;