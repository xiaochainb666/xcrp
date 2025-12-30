import React, { useState, useEffect } from 'react';
import NavMenu from '@/components/NavMenu';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { dbService } from '@/mocks/dbService';

interface WalletData {
  balance: number;
  hasPaymentPassword: boolean;
  transactionHistory: Transaction[];
}

interface Transaction {
  id: string;
  type: 'recharge' | 'payment' | 'refund';
  amount: number;
  date: string;
  description: string;
}

interface CDK {
  code: string;
  amount: number;
  status: 'used' | 'unused';
  usedBy?: string;
  usedAt?: string;
  usageLimit: number;
  usageCount: number;
  type: 'balance' | 'product';  // balance: 余额CDK, product: 商品CDK
  productId?: string;  // 商品CDK时存储对应的商品ID
}

  const Wallet: React.FC = () => {
  const navigate = useNavigate();
  const [wallet, setWallet] = useState<WalletData>({
    balance: 0,
    hasPaymentPassword: false,
    transactionHistory: []
  });
  const [cdkInput, setCdkInput] = useState('');
  const [isSettingPassword, setIsSettingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [loading, setLoading] = useState(true);

  // 初始化钱包数据
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (user) {
      const savedWallet = localStorage.getItem(`wallet_${user.username}`);
      if (savedWallet) {
        setWallet(JSON.parse(savedWallet));
      } else {
        // 创建新的钱包数据
        const newWallet: WalletData = {
          balance: 0,
          hasPaymentPassword: false,
          transactionHistory: []
        };
        setWallet(newWallet);
        localStorage.setItem(`wallet_${user.username}`, JSON.stringify(newWallet));
      }
    }
    setLoading(false);
  }, []);

  // 保存钱包数据到localStorage
  const saveWalletData = (updatedWallet: WalletData) => {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (user) {
      localStorage.setItem(`wallet_${user.username}`, JSON.stringify(updatedWallet));
      setWallet(updatedWallet);
    }
  };

   // 处理CDK兑换
  const handleCdkRedeem = () => {
    if (!cdkInput.trim()) {
      toast.error('请输入CDK');
      return;
    }

    // 获取所有CDK
    try {
    const cdks: CDK[] = JSON.parse(localStorage.getItem('cdks') || '[]');
    const cdk = cdks.find(c => c.code === cdkInput.trim() && c.status === 'unused' && c.usageCount < c.usageLimit);

    if (cdk) {
      const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
      if (user) {
        // 更新CDK状态
        const updatedCdks = cdks.map(c => {
          if (c.code === cdk.code) {
            return {
              ...c,
              usageCount: c.usageCount + 1,
              status: c.usageCount + 1 >= c.usageLimit ? 'used' : 'unused',
              usedBy: user.username,
              usedAt: new Date().toISOString()
            };
          }
          return c;
        });
        localStorage.setItem('cdks', JSON.stringify(updatedCdks));

        if (cdk.type === 'balance') {
          // 更新用户余额 - 余额CDK
          const updatedWallet: WalletData = {
            ...wallet,
            balance: wallet.balance + cdk.amount,
            transactionHistory: [
              {
                id: Date.now().toString(),
                type: 'recharge',
                amount: cdk.amount,
                date: new Date().toISOString(),
                description: `余额CDK兑换: ${cdk.code}`
              },
              ...wallet.transactionHistory
            ]
          };
          saveWalletData(updatedWallet);

          toast.success(`成功兑换余额CDK，获得 ${cdk.amount} 元`);
        } else if (cdk.type === 'product' && cdk.productId) {
          // 处理商品CDK
          const products = JSON.parse(localStorage.getItem('adminProducts') || '[]');
          const product = products.find((p: any) => p.id === cdk.productId);
          
          if (product) {
            // 添加商品到用户的订单
            const orders = JSON.parse(localStorage.getItem('orders') || '[]');
            const newOrder = {
              id: `ORD-${Date.now()}`,
              date: new Date().toISOString(),
              status: 'completed' as const,
              items: [{
                id: product.id,
                name: product.name,
                price: 0, // 商品CDK兑换，价格为0
                quantity: 1,
                image: product.image,
                deliveryMethod: product.deliveryMethod || 'auto'
              }],
              total: 0,
              paymentMethod: 'CDK兑换',
              username: user.username
            };
            orders.push(newOrder);
            localStorage.setItem('orders', JSON.stringify(orders));

            // 记录交易历史
            const updatedWallet: WalletData = {
              ...wallet,
              transactionHistory: [
                {
                  id: Date.now().toString(),
                  type: 'recharge',
                  amount: 0, // 商品CDK不涉及金额变动
                  date: new Date().toISOString(),
                  description: `商品CDK兑换: ${product.name}`
                },
                ...wallet.transactionHistory
              ]
            };
            saveWalletData(updatedWallet);

            toast.success(`成功兑换商品CDK，获得 ${product.name}`);
          } else {
            toast.error('兑换失败：对应的商品不存在');
            return;
          }
        }
        setCdkInput('');
      }
    } else {
      toast.error('无效的CDK或已被使用');
    }
    } catch (error) {
      console.error('CDK兑换失败:', error);
      toast.error('CDK兑换失败，请稍后再试');
    }
  };

  // 设置支付密码
  const handleSetPassword = () => {
    if (!newPassword || newPassword.length < 6) {
      toast.error('密码长度至少为6位');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('两次输入的密码不一致');
      return;
    }

    // 保存支付密码 (实际项目中应该加密存储)
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (user) {
      const updatedWallet: WalletData = {
        ...wallet,
        hasPaymentPassword: true
      };
      saveWalletData(updatedWallet);
      
      // 单独存储支付密码
      localStorage.setItem(`payment_password_${user.username}`, newPassword);
      
      toast.success('支付密码设置成功');
      setIsSettingPassword(false);
      setNewPassword('');
      setConfirmPassword('');
    }
  };

   // 修改支付密码
  const handleChangePassword = () => {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (user) {
      // 使用数据库服务获取支付密码
      const storedPassword = dbService.getPaymentPassword(user.username);
      
      if (isChangingPassword) {
        // 验证当前密码
        if (currentPassword !== storedPassword) {
          toast.error('当前密码错误');
          return;
        }
        
        if (!newPassword || newPassword.length < 6) {
          toast.error('新密码长度至少为6位');
          return;
        }
        
        if (newPassword !== confirmPassword) {
          toast.error('两次输入的新密码不一致');
          return;
        }
        
        // 使用数据库服务更新支付密码
        dbService.setPaymentPassword(user.username, newPassword);
        toast.success('支付密码修改成功');
        setIsChangingPassword(false);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setIsChangingPassword(true);
      }
    }
  };

  // 格式化日期
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  // 获取交易类型中文名称
  const getTransactionTypeText = (type: string): string => {
    switch (type) {
      case 'recharge': return '充值';
      case 'payment': return '消费';
      case 'refund': return '退款';
      default: return '其他';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-300">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <NavMenu />
      
      <div className="container mx-auto px-4 py-8 flex-grow">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">我的钱包</h1>
            <p className="text-gray-400">管理您的账户余额和交易记录</p>
          </div>

          {/* 钱包余额卡片 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 rounded-2xl p-6 border border-purple-500/30 shadow-lg mb-8"
          >
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div>
                <h2 className="text-lg text-gray-300 mb-1">当前余额</h2>
                <p className="text-4xl font-bold text-white">¥{wallet.balance.toFixed(2)}</p>
              </div>
              <div className="mt-4 md:mt-0">
                  <div className="flex space-x-3">
                    <button 
                      onClick={() => setIsSettingPassword(!isSettingPassword)}
                      className="px-4 py-2 bg-gray-800 bg-opacity-80 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      {wallet.hasPaymentPassword ? '修改支付密码' : '设置支付密码'}
                    </button>
                    <button 
                      onClick={() => navigate('/recharge')}
                      className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:shadow-lg hover:shadow-green-500/20 transition-all"
                    >
                      <i className="fa-solid fa-plus-circle mr-1"></i>充值
                    </button>
                  </div>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* 左侧 - CDK充值 */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="lg:col-span-1 space-y-6"
            >
              <div className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-purple-900/30 shadow-lg">
                <h3 className="text-xl font-bold mb-4 flex items-center">
                  <i className="fa-solid fa-ticket text-purple-400 mr-2"></i>
                  CDK充值
                </h3>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="cdk" className="block text-sm font-medium text-gray-300 mb-1">
                      输入CDK
                    </label>
                    <input
                      type="text"
                      id="cdk"
                      value={cdkInput}
                      onChange={(e) => setCdkInput(e.target.value)}
                      placeholder="请输入CDK代码"
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleCdkRedeem}
                    className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg"
                  >
                    兑换
                  </motion.button>
                  <p className="text-xs text-gray-400 text-center">
                    CDK可通过管理员获取，用于为您的账户充值余额
                  </p>
                </div>
              </div>

              {/* 支付密码设置 */}
              {isSettingPassword && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-purple-900/30 shadow-lg"
                >
                  <h3 className="text-xl font-bold mb-4 flex items-center">
                    <i className="fa-solid fa-lock text-purple-400 mr-2"></i>
                    {wallet.hasPaymentPassword ? '修改支付密码' : '设置支付密码'}
                  </h3>
                  <div className="space-y-4">
                    {wallet.hasPaymentPassword && isChangingPassword && (
                      <div>
                        <label htmlFor="current-password" className="block text-sm font-medium text-gray-300 mb-1">
                          当前密码
                        </label>
                        <input
                          type="password"
                          id="current-password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="请输入当前支付密码"
                          className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                      </div>
                    )}
                    <div>
                      <label htmlFor="new-password" className="block text-sm font-medium text-gray-300 mb-1">
                        新密码
                      </label>
                      <input
                        type="password"
                        id="new-password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="请输入新的支付密码（至少6位）"
                        className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-300 mb-1">
                        确认密码
                      </label>
                      <input
                        type="password"
                        id="confirm-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="请再次输入新密码"
                        className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <div className="flex space-x-3">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={wallet.hasPaymentPassword ? handleChangePassword : handleSetPassword}
                        className="flex-1 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg"
                      >
                        {wallet.hasPaymentPassword ? (isChangingPassword ? '确认修改' : '下一步') : '设置密码'}
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          setIsSettingPassword(false);
                          setIsChangingPassword(false);
                          setCurrentPassword('');
                          setNewPassword('');
                          setConfirmPassword('');
                        }}
                        className="flex-1 py-2.5 bg-gray-700 text-white font-medium rounded-lg"
                      >
                        取消
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>

            {/* 右侧 - 交易记录 */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="lg:col-span-2 bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-purple-900/30 shadow-lg"
            >
              <h3 className="text-xl font-bold mb-4 flex items-center">
                <i className="fa-solid fa-clock-rotate-left text-purple-400 mr-2"></i>
                交易记录
              </h3>
              {wallet.transactionHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="bg-gray-700 rounded-full p-4 mb-4">
                    <i className="fa-solid fa-file-invoice-dollar text-2xl text-gray-500"></i>
                  </div>
                  <h4 className="text-lg font-medium text-white mb-1">暂无交易记录</h4>
                  <p className="text-gray-400">您的钱包还没有任何交易记录</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[500px] overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(124, 58, 237, 0.5) transparent' }}>
                  {wallet.transactionHistory.map((transaction) => (
                    <div key={transaction.id} className="flex justify-between items-center p-4 bg-gray-700/50 rounded-xl">
                      <div>
                        <div className="flex items-center">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            transaction.type === 'recharge' ? 'bg-green-900/50 text-green-400' : 
                            transaction.type === 'payment' ? 'bg-red-900/50 text-red-400' : 
                            'bg-blue-900/50 text-blue-400'
                          }`}>
                            {getTransactionTypeText(transaction.type)}
                          </span>
                          <span className="text-gray-400 text-sm ml-2">{formatDate(transaction.date)}</span>
                        </div>
                        <p className="text-white mt-1">{transaction.description}</p>
                      </div>
                      <span className={`font-bold ${
                        transaction.type === 'recharge' || transaction.type === 'refund' ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {transaction.type === 'recharge' || transaction.type === 'refund' ? '+' : '-'}{transaction.amount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>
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

export default Wallet;