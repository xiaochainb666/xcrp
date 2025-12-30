import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import { useContext } from 'react';
import { AuthContext } from '@/contexts/authContext';
import { motion, AnimatePresence } from 'framer-motion';
import AuthModal from './AuthModal';
import AdminModal from './AdminModal';
import CustomerServiceModal from './CustomerServiceModal';

const NavMenu: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  // 新增状态来控制下拉菜单的显示
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, logout, setIsAuthenticated } = useContext(AuthContext);
  // 用于存储定时器ID
  const timerRef = useRef<number | null>(null);
  // 购物车商品数量
  const [cartItemCount, setCartItemCount] = useState(0);

  const navItems = [
    { name: '首页', icon: 'home', path: '/' },
    { name: '赞助商品', icon: 'box', path: '/products' },
    { name: '购物车', icon: 'cart-shopping', path: '/cart' },
    // 将"帮助中心"替换为"咨询客服"
    { name: '咨询客服', icon: 'headset', path: '#', isService: true },
  ];

  // 检查本地存储中的登录状态
  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
      setIsAuthenticated(true);
    }
  }, [setIsAuthenticated]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // 获取购物车商品数量
  const getCartItemCount = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    return cart.reduce((total: number, item: any) => total + item.quantity, 0);
  };

  // 初始化和监听购物车数量变化
  useEffect(() => {
    // 初始化时获取购物车数量
    setCartItemCount(getCartItemCount());

    // 监听storage事件，当其他页面修改购物车时更新数量
    const handleStorageChange = () => {
      setCartItemCount(getCartItemCount());
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleLogout = () => {
    logout();
    localStorage.removeItem('currentUser');
    setIsOpen(false);
    setDropdownOpen(false);
  };

  const handleOpenAuthModal = () => {
    setIsAuthModalOpen(true);
  };

  const handleCloseAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const handleCloseServiceModal = () => {
    setIsServiceModalOpen(false);
  };

  const handleCloseAdminModal = () => {
    setIsAdminModalOpen(false);
  };

  // 处理下拉菜单的点击显示/隐藏
  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  // 处理鼠标离开下拉菜单
  const handleMouseLeave = () => {
    // 5秒后关闭下拉菜单
    timerRef.current = setTimeout(() => {
      setDropdownOpen(false);
    }, 5000);
  };

  // 处理鼠标进入下拉菜单
  const handleMouseEnter = () => {
    // 清除定时器，防止菜单关闭
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // 处理点击菜单选项
  const handleMenuClick = () => {
    // 点击后关闭下拉菜单
    setDropdownOpen(false);
  };

  // 处理客服按钮点击
  const handleServiceClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsServiceModalOpen(true);
  };

  return (
    <nav className="bg-gray-900 bg-opacity-80 backdrop-blur-md border-b border-purple-900/30 sticky top-0 z-50 shadow-lg shadow-purple-900/10">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center">
              <div className="rounded-lg mr-2 overflow-hidden">
                <img 
                  src="https://lf-code-agent.coze.cn/obj/x-ai-cn/311601056770/attachment/IMG_20251210_133008_20251227214023.png" 
                  alt="XC Role Play Logo" 
                  className="h-10 w-auto"
                />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
                XC Role Play
              </span>
            </Link>
          </div>

          {/* 桌面导航 */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              // 处理咨询客服特殊情况
              item.isService ? (
                <motion.button
                  key={item.name}
                  onClick={handleServiceClick}
                  className="flex items-center text-gray-300 hover:text-purple-400 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <i className={`fa-solid fa-${item.icon} mr-1`}></i>
                  <span>{item.name}</span>
                </motion.button>
              ) : (
                <Link
                  key={item.name}
                  to={item.path}
                  className="flex items-center text-gray-300 hover:text-purple-400 transition-colors"
                >
                  <div className="relative">
                    <i className={`fa-solid fa-${item.icon} mr-1`}></i>
                    {/* 显示购物车数量 */}
                    {item.icon === 'cart-shopping' && cartItemCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {cartItemCount}
                      </span>
                    )}
                  </div>
                  <span>{item.name}</span>
                </Link>
              )
            ))}

            <div className="flex items-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={toggleTheme}
                className="p-2 rounded-full bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors"
              >
                <i className={theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon'}></i>
              </motion.button>

              {isAuthenticated ? (
                <>
                  <div className="relative">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-3 py-1 rounded-full text-sm"
                      onClick={toggleDropdown}
                    >
                      <i className="fa-solid fa-user"></i>
                      <span>已登录</span>
                    </motion.button>
                    <AnimatePresence>
                      {dropdownOpen && (
                        <motion.div 
                          className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-lg shadow-xl py-2 z-10"
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                       >
                       <Link 
                          to="/wallet" 
                          className="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700"
                          onClick={handleMenuClick}
                        >
                          <i className="fa-solid fa-wallet mr-2"></i> 我的钱包
                        </Link>
                        <Link 
                          to="/profile" 
                          className="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700"
                          onClick={handleMenuClick}
                        >
                          <i className="fa-solid fa-user-pen mr-2"></i> 我的信息
                        </Link>
                        <Link 
                          to="/orders" 
                          className="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700"
                          onClick={handleMenuClick}
                        >
                          <i className="fa-solid fa-receipt mr-2"></i> 我的订单
                        </Link>
                        <button 
                          onClick={() => {
                            handleMenuClick();
                            setIsAdminModalOpen(true);
                          }} 
                          className="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700"
                        >
                           <i className="fa-solid fa-user-gear mr-2"></i> 管理员菜单
                        </button>
                        <button 
                          onClick={() => {
                            handleLogout();
                            handleMenuClick();
                          }} 
                          className="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700"
                        >
                          <i className="fa-solid fa-right-from-bracket mr-2"></i> 退出登录
                        </button>
                      </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  
                  {/* 管理员密码验证模态框 */}
                  <AdminModal 
                    isOpen={isAdminModalOpen} 
                    onClose={handleCloseAdminModal} 
                  />
                  
                  {/* 客服咨询模态框 */}
                  <CustomerServiceModal 
                    isOpen={isServiceModalOpen} 
                    onClose={handleCloseServiceModal} 
                  />
                </>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-medium rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all"
                  onClick={handleOpenAuthModal}
                >
                  登录 / 注册
                </motion.button>
              )}
            </div>
          </div>

          {/* 移动端菜单按钮 */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
            >
              <i className={`fa-solid ${isOpen ? 'fa-times' : 'fa-bars'}`}></i>
            </button>
          </div>
        </div>
      </div>

      {/* 移动端导航菜单 */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden"
        >
          <div className="px-2 pt-2 pb-3 space-y-1 bg-gray-800">
            {navItems.map((item) => (
              item.isService ? (
                <button
                  key={item.name}
                  onClick={() => {
                    setIsOpen(false);
                    setIsServiceModalOpen(true);
                  }}
                  className="block w-full px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:text-white hover:bg-gray-700 flex items-center"
                >
                  <i className={`fa-solid fa-${item.icon} mr-2`}></i>
                  <span>{item.name}</span>
                </button>
              ) : (
                <Link
                  key={item.name}
                   to={item.path}
                  onClick={() => setIsOpen(false)}
                  className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:text-white hover:bg-gray-700 flex items-center"
                >
                  <div className="relative">
                    <i className={`fa-solid fa-${item.icon} mr-2`}></i>
                    {/* 移动端显示购物车数量 */}
                    {item.icon === 'cart-shopping' && cartItemCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {cartItemCount}
                      </span>
                    )}
                  </div>
                  <span>{item.name}</span>
                </Link>
              )
            ))}
            <div className="pt-2 border-t border-gray-700 flex justify-between px-3">
              <button onClick={toggleTheme} className="flex items-center text-gray-300 hover:text-white">
                <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'} mr-2`}></i>
                <span>{theme === 'dark' ? '切换亮色' : '切换暗色'}</span>
              </button>
              {isAuthenticated ? (
                <button onClick={handleLogout} className="text-gray-300 hover:text-white">
                  <i className="fa-solid fa-right-from-bracket"></i>
                </button>
              ) : (
                <button 
                  className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-3 py-1 rounded text-sm"
                  onClick={handleOpenAuthModal}
                >
                  登录
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* 登录/注册模态框 */}
      <AuthModal isOpen={isAuthModalOpen} onClose={handleCloseAuthModal} />
    </nav>
  );
};

// 已从framer-motion直接导入AnimatePresence

export default NavMenu;