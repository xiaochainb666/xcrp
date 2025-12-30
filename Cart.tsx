import React, { useState, useEffect } from 'react';
import NavMenu from '@/components/NavMenu';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { dbService } from '@/mocks/dbService';

import { Order } from './Orders';

  const Cart: React.FC = () => {
  const navigate = useNavigate();
  // 从localStorage中读取购物车数据，如果没有则使用空数组
  // 生成模拟卡密
  const generateMockCDKs = (quantity: number): string[] => {
    const cdks: string[] = [];
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    
    for (let i = 0; i < quantity; i++) {
      let cdk = '';
      for (let j = 0; j < 4; j++) {
        let segment = '';
        for (let k = 0; k < 4; k++) {
          segment += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        cdk += segment;
        if (j < 3) cdk += '-';
      }
      cdks.push(cdk);
    }
    
    return cdks;
  };
  
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  const [isCouponApplied, setIsCouponApplied] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [paymentPassword, setPaymentPassword] = useState('');
  const [showFireworks, setShowFireworks] = useState(false);

  const handleRemoveItem = (id: string) => {
    const updatedCart = cartItems.filter(item => item.id !== id);
    setCartItems(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart)); // 更新localStorage
    toast.success('已从购物车移除商品');
  };

  const handleUpdateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    const updatedCart = cartItems.map(item => 
      item.id === id ? { ...item, quantity: newQuantity } : item
    );
    setCartItems(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart)); // 更新localStorage
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const calculateDiscount = () => {
    return isCouponApplied ? calculateSubtotal() * 0.1 : 0; // 10% 折扣
  };

  const calculateTotal = () => {
    return calculateSubtotal() - calculateDiscount();
  };

  // 获取用户余额
  const getUserBalance = (): number => {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (user) {
      const walletData = localStorage.getItem(`wallet_${user.username}`);
      if (walletData) {
        const wallet = JSON.parse(walletData);
        return wallet.balance || 0;
      }
    }
    return 0;
  };

  // 检查用户是否设置了支付密码
  const hasPaymentPassword = (): boolean => {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (user) {
      const password = localStorage.getItem(`payment_password_${user.username}`);
      return !!password;
    }
    return false;
  };

  // 验证支付密码
  const verifyPaymentPassword = (password: string): boolean => {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (user) {
      const storedPassword = localStorage.getItem(`payment_password_${user.username}`);
      return storedPassword === password;
    }
    return false;
  };

  // 处理支付密码验证
  const handlePasswordSubmit = () => {
    if (!paymentPassword) {
      toast.error('请输入支付密码');
      return;
    }

    if (verifyPaymentPassword(paymentPassword)) {
      // 密码验证成功，执行支付
      processPayment();
      setIsPasswordModalOpen(false);
      setPaymentPassword('');
    } else {
      toast.error('支付密码错误');
    }
  };

  // 处理支付流程
  const processPayment = () => {
    const total = calculateTotal();
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    if (user) {
      const walletData = localStorage.getItem(`wallet_${user.username}`);
      if (walletData) {
        const wallet = JSON.parse(walletData);
        
        if (wallet.balance >= total) {
            // 创建订单记录
            const order: any = {
              date: new Date().toISOString(),
              status: 'completed',
              items: cartItems.map(item => ({
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                image: item.image,
                deliveryMethod: item.deliveryMethod || 'auto',
                // 为商品生成模拟卡密
                cdks: generateMockCDKs(item.quantity)
              })),
              total: total,
              paymentMethod: '余额支付',
              username: user.username
            };
           
           // 使用数据库服务添加订单
           dbService.addOrder(order);
          
           // 扣除余额
           const updatedWallet = {
             ...wallet,
             balance: wallet.balance - total,
             transactionHistory: [
               {
                 id: Date.now().toString(),
                 type: 'payment',
                 amount: total,
                 date: new Date().toISOString(),
                 description: `订单号: ${order.id}`
               },
               ...wallet.transactionHistory
             ]
           };
          
          localStorage.setItem(`wallet_${user.username}`, JSON.stringify(updatedWallet));
          
           // 清空购物车
           localStorage.removeItem('cart');
           setCartItems([]); // 同时更新本地状态
           
           // 触发烟花效果
           setShowFireworks(true);
            
            // 3秒后关闭烟花效果
            setTimeout(() => {
              setShowFireworks(false);
            }, 3000);
            
            // 模拟跳转订单确认页
            setTimeout(() => {
              navigate('/orders');
            }, 1500);
        } else {
          toast.error('余额不足');
        }
      }
    }
  };

  const handleApplyCoupon = () => {
    if (couponCode.toLowerCase() === 'fiverp10') {
      setIsCouponApplied(true);
      toast.success('优惠券已应用，享受10%折扣');
    } else {
      toast.error('无效的优惠券代码');
    }
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      toast.error('购物车为空，请添加商品');
      return;
    }
    
    const total = calculateTotal();
    const balance = getUserBalance();
    
    if (balance < total) {
      toast.error('余额不足，请先充值');
      return;
    }
    
    if (!hasPaymentPassword()) {
      toast.info('请先设置支付密码');
      setTimeout(() => {
        navigate('/wallet');
      }, 1000);
      return;
    }
    
    // 显示支付密码输入框
    setIsPasswordModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <NavMenu />
      
      <div className="container mx-auto px-4 py-8 flex-grow">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">购物车</h1>
          <p className="text-gray-400">
            {cartItems.length > 0 
              ? `您的购物车中有 ${cartItems.length} 件商品` 
              : '您的购物车是空的'}
          </p>
        </div>

        {cartItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-8 text-center border border-gray-700"
          >
            <div className="bg-gray-700 rounded-full p-6 inline-block mb-4">
              <i className="fa-solid fa-shopping-cart text-4xl text-gray-500"></i>
            </div>
            <h2 className="text-xl font-bold mb-2">购物车为空</h2>
            <p className="text-gray-400 mb-6">您还没有添加任何商品到购物车</p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/products')}
              className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg"
            >
              浏览商品
            </motion.button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* 购物车商品列表 */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-xl p-4 flex flex-col sm:flex-row gap-4 border border-gray-700 hover:border-purple-700/50 transition-all"
                >
                  <div className="sm:w-24 h-24 rounded-lg overflow-hidden bg-gray-700 flex-shrink-0">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <div className="flex-grow flex flex-col justify-between">
                    <div>
                      <h3 className="font-medium text-white">{item.name}</h3>
                      <p className="text-gray-400 text-sm mt-1">¥{item.price}</p>
                    </div>
                    
                    <div className="flex justify-between items-center mt-4 sm:mt-0">
                      <div className="flex items-center border border-gray-700 rounded-lg overflow-hidden">
                        <button 
                          onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center bg-gray-700 text-gray-300 hover:bg-gray-600 transition-colors"
                        >
                          <i className="fa-solid fa-minus text-xs"></i>
                        </button>
                        <span className="w-12 h-8 flex items-center justify-center text-white font-medium">
                          {item.quantity}
                        </span>
                        <button 
                          onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center bg-gray-700 text-gray-300 hover:bg-gray-600 transition-colors"
                        >
                          <i className="fa-solid fa-plus text-xs"></i>
                        </button>
                      </div>
                      
                      <button 
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <i className="fa-solid fa-trash-can"></i>
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* 订单摘要 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="lg:col-span-1 bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-xl p-6 border border-gray-700 sticky top-20 self-start"
            >
              <h2 className="text-xl font-bold mb-4">订单摘要</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-400">商品小计</span>
                  <span className="text-white">¥{calculateSubtotal().toFixed(2)}</span>
                </div>
                {isCouponApplied && (
                  <div className="flex justify-between">
                    <span className="text-green-500">折扣优惠</span>
                    <span className="text-green-500">-¥{calculateDiscount().toFixed(2)}</span>
                  </div>
                )}
                <div className="pt-3 border-t border-gray-700 flex justify-between">
                  <span className="font-medium text-white">总计</span>
                  <span className="text-xl font-bold text-white">¥{calculateTotal().toFixed(2)}</span>
                </div>
              </div>

              {/* 优惠券输入 */}
              {!isCouponApplied && (
                <div className="mb-6">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="输入优惠券代码"
                      className="flex-grow px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      应用
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">尝试使用优惠码: FIVERP10</p>
                </div>
              )}

              {/* 支付方式 - 只保留余额支付 */}
              <div className="mb-6">
                <h3 className="font-medium mb-3">支付方式</h3>
                <div className="space-y-2">
                  <label className="flex items-center p-3 bg-gray-700 rounded-lg cursor-pointer border border-purple-500 transition-colors">
                    <input type="radio" name="payment" className="mr-3" defaultChecked readOnly />
                    <i className="fa-solid fa-wallet text-purple-500 mr-2"></i>
                    <span>余额支付</span>
                    <span className="ml-auto text-sm text-gray-400">
                      当前余额: ¥{getUserBalance().toFixed(2)}
                    </span>
                  </label>
                </div>
                {calculateTotal() > getUserBalance() && (
                  <p className="text-red-500 text-sm mt-2">
                    余额不足，请先充值
                  </p>
                )}
              </div>

              {/* 结算按钮 */}
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleCheckout}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-xl shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 transition-all"
              >
                <i className="fa-solid fa-lock mr-2"></i>
                安全结算
              </motion.button>
              
              <div className="text-center mt-4 text-gray-500 text-sm">
                <p>支付即表示您同意我们的</p>
                <p className="mt-1 text-purple-400 hover:underline cursor-pointer">服务条款</p>
              </div>
            </motion.div>
          </div>
        )}
      </div>

      {/* 支付密码弹窗 */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            className="bg-gray-800 rounded-2xl border border-purple-900/30 shadow-xl shadow-purple-500/20 w-full max-w-md overflow-hidden"
          >
            <div className="py-6 px-8">
              <h2 className="text-xl font-bold text-white mb-4">输入支付密码</h2>
              <p className="text-gray-400 mb-6">请输入您的支付密码以完成支付</p>
              
              <div className="mb-6">
                <label htmlFor="payment-password" className="block text-sm font-medium text-gray-300 mb-1">
                  支付密码
                </label>
                <input
                  type="password"
                  id="payment-password"
                  value={paymentPassword}
                  onChange={(e) => setPaymentPassword(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="请输入支付密码"
                  autoFocus
                  onKeyPress={(e) => e.key === 'Enter' && handlePasswordSubmit()}
                />
              </div>
              
              <div className="flex space-x-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handlePasswordSubmit}
                  className="flex-1 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg"
                >
                  确认支付
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setIsPasswordModalOpen(false);
                    setPaymentPassword('');
                  }}
                  className="flex-1 py-2.5 bg-gray-700 text-white font-medium rounded-lg"
                >
                  取消
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* 页脚 */}
      <footer className="bg-gray-900 border-t border-gray-800 mt-12">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-gray-500 text-sm">
            <p>© 2025 FIVEM-RP服务器. 所有赞助收入将用于服务器维护和更新。</p>
            <p className="mt-2">通过赞助，您可以获得更好的游戏体验，但不会破坏游戏平衡性。</p>
          </div>
        </div>
      </footer>

      {/* 烟花效果组件 */}
      <AnimatePresence>
        {showFireworks && (
          <motion.div 
            className="fixed inset-0 pointer-events-none z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* 生成烟花粒子 */}
            {Array.from({ length: 50 }).map((_, index) => (
              <motion.div
                key={index}
                className="absolute rounded-full bg-green-500"
                style={{
                  width: Math.random() * 4 + 2,
                  height: Math.random() * 4 + 2,
                  left: `${Math.random() * 100}%`,
                  bottom: 0,
                }}
                initial={{ y: 0, opacity: 1 }}
                animate={{
                  y: [-Math.random() * 300 - 100],
                  opacity: [1, 0.7, 0],
                }}
                transition={{
                  duration: Math.random() * 2 + 1,
                  delay: Math.random() * 0.5,
                  ease: "easeOut",
                }}
              />
            ))}
            
            {/* 生成爆发性烟花 */}
            {Array.from({ length: 20 }).map((_, index) => (
              <motion.div
                key={`burst-${index}`}
                className="absolute rounded-full bg-green-400"
                style={{
                  width: Math.random() * 6 + 3,
                  height: Math.random() * 6 + 3,
                  left: `${Math.random() * 100}%`,
                  bottom: `${Math.random() * 30 + 70}%`,
                }}
                initial={{ scale: 0, opacity: 1 }}
                animate={{
                  scale: [0, Math.random() * 8 + 4],
                  opacity: [1, 0],
                }}
                transition={{
                  duration: Math.random() * 1.5 + 0.5,
                  delay: Math.random() * 0.8 + 0.2,
                  ease: "easeOut",
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Cart;