import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

interface Transaction {
  id: string;
  username: string;
  email: string;
  amount: number;
  date: string;
  description: string;
  type: string;
}

interface User {
  username: string;
  email: string;
  balance: number;
  transactionHistory: Transaction[];
}

interface UserBalanceDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const UserBalanceDetailModal: React.FC<UserBalanceDetailModalProps> = ({ isOpen, onClose }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // 加载所有用户的余额和交易记录
  useEffect(() => {
    if (isOpen) {
      loadUserData();
    }
  }, [isOpen]);

  const loadUserData = () => {
    setLoading(true);
    try {
      // 获取所有用户数据
      const usersData = JSON.parse(localStorage.getItem('users') || '[]');
      const loadedUsers: User[] = [];
      
      // 遍历每个用户，获取其钱包数据
      usersData.forEach((user: any) => {
        const walletKey = `wallet_${user.username}`;
        const walletData = localStorage.getItem(walletKey);
        
        let userData: User = {
          username: user.username,
          email: user.email,
          balance: 0,
          transactionHistory: []
        };
        
        if (walletData) {
          const wallet = JSON.parse(walletData);
          userData.balance = wallet.balance || 0;
          
          // 转换交易记录格式
          if (wallet.transactionHistory) {
            userData.transactionHistory = wallet.transactionHistory
              .map((transaction: any) => ({
                ...transaction,
                username: user.username,
                email: user.email
              }))
              .sort((a: Transaction, b: Transaction) => new Date(b.date).getTime() - new Date(a.date).getTime());
          }
        }
        
        loadedUsers.push(userData);
      });
      
      // 按余额排序（降序）
      loadedUsers.sort((a, b) => b.balance - a.balance);
      
      setUsers(loadedUsers);
      setFilteredUsers(loadedUsers);
    } catch (error) {
      console.error('加载用户数据失败:', error);
      toast.error('加载用户数据失败，请稍后再试');
    } finally {
      setLoading(false);
    }
  };

  // 应用搜索筛选
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredUsers(users);
    } else {
      const query = searchQuery.toLowerCase();
      setFilteredUsers(users.filter(user => 
        user.username.toLowerCase().includes(query) || 
        user.email.toLowerCase().includes(query)
      ));
    }
  }, [searchQuery, users]);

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

  // 获取交易类型中文名称和样式
  const getTransactionTypeInfo = (type: string): { text: string; className: string } => {
    switch (type) {
      case 'recharge':
        return { text: '充值', className: 'bg-green-900/50 text-green-400' };
      case 'payment':
        return { text: '消费', className: 'bg-red-900/50 text-red-400' };
      case 'refund':
        return { text: '退款', className: 'bg-blue-900/50 text-blue-400' };
      default:
        return { text: '其他', className: 'bg-gray-700 text-gray-300' };
    }
  };

  // 计算筛选后用户的总余额
  const calculateTotalBalance = (): string => {
    return filteredUsers.reduce((sum, user) => sum + user.balance, 0).toFixed(2);
  };

  // 处理外部点击关闭
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-auto"
            style={{ minHeight: '100vh' }}
            onClick={handleOverlayClick}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="bg-gray-800 rounded-2xl border border-blue-900/30 shadow-xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col"
              onClick={e => e.stopPropagation()}
            >
              {/* 模态框头部 */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-emerald-600 opacity-10 rounded-t-2xl"></div>
                <div className="py-6 px-8 relative flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="bg-blue-900/50 rounded-full p-2 mr-3">
                      <i className="fa-solid fa-wallet text-blue-400"></i>
                    </div>
                    <h2 className="text-xl font-bold text-white">用户余额详情</h2>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={onClose}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    <i className="fa-solid fa-times"></i>
                  </motion.button>
                </div>
              </div>

              {/* 搜索和统计 */}
              <div className="px-8 py-4 border-b border-gray-700">
                <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
                  <div className="flex-grow">
                    <label htmlFor="user-search" className="block text-sm font-medium text-gray-300 mb-1">
                      搜索用户
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        id="user-search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full px-4 py-2 pl-10 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="输入用户名或邮箱"
                      />
                      <i className="fa-solid fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"></i>
                    </div>
                  </div>
                  <div className="flex-grow">
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      统计信息
                    </label>
                    <div className="bg-gray-700 rounded-lg p-3">
                      <div className="flex justify-between">
                        <span className="text-gray-400">用户总数</span>
                        <span className="font-medium text-white">{filteredUsers.length}</span>
                      </div>
                      <div className="flex justify-between mt-1">
                        <span className="text-gray-400">总余额</span>
                        <span className="font-medium text-white">¥{calculateTotalBalance()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 用户列表和交易记录 */}
              <div className="flex flex-1 overflow-hidden">
                {/* 左侧用户列表 */}
                <div className="w-full md:w-96 border-r border-gray-700 flex flex-col bg-gray-900/50">
                  <div className="p-3 border-b border-gray-700 bg-gray-800">
                    <h3 className="font-medium">用户列表</h3>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto">
                    {loading ? (
                      <div className="flex items-center justify-center h-40">
                        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      </div>
                    ) : filteredUsers.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-64 text-center px-4">
                        <div className="bg-gray-700 rounded-full p-4 mb-4">
                          <i className="fa-solid fa-users text-2xl text-gray-500"></i>
                        </div>
                        <h4 className="text-lg font-medium text-white mb-1">暂无用户数据</h4>
                        <p className="text-gray-400">没有找到符合条件的用户</p>
                      </div>
                    ) : (
                      filteredUsers.map((user) => (
                        <motion.div
                          key={user.username}
                          whileHover={{ backgroundColor: "rgba(75, 85, 99, 0.3)" }}
                          className={`p-4 border-b border-gray-800 cursor-pointer ${
                            selectedUser?.username === user.username 
                              ? 'bg-blue-900/20' 
                              : 'hover:bg-gray-700/20'
                          }`}
                          onClick={() => setSelectedUser(user)}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="font-medium text-white">{user.username}</h3>
                              <p className="text-sm text-gray-400 mt-1">{user.email}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold text-blue-400">¥{user.balance.toFixed(2)}</p>
                              <p className="text-xs text-gray-500">
                                {user.transactionHistory.length}条记录
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
                </div>

                {/* 右侧交易记录 */}
                {selectedUser ? (
                  <div className="flex-1 flex flex-col bg-gray-800/30">
                    {/* 交易记录头部 */}
                    <div className="py-3 px-4 border-b border-gray-700 flex items-center justify-between bg-gray-900/50">
                      <div>
                        <h3 className="font-medium text-white">{selectedUser.username} 的交易记录</h3>
                        <p className="text-xs text-gray-400">
                          当前余额: ¥{selectedUser.balance.toFixed(2)}
                        </p>
                      </div>
                      <button 
                        onClick={() => setSelectedUser(null)}
                        className="text-gray-400 hover:text-white"
                      >
                        <i className="fa-solid fa-times"></i>
                      </button>
                    </div>

                    {/* 交易记录列表 */}
                    <div className="flex-1 overflow-y-auto p-4" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(59, 130, 246, 0.5) transparent" }}>
                      {selectedUser.transactionHistory.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-center px-4">
                          <div className="bg-gray-700 rounded-full p-4 mb-4">
                            <i className="fa-solid fa-file-invoice-dollar text-2xl text-gray-500"></i>
                          </div>
                          <h4 className="text-lg font-medium text-white mb-1">暂无交易记录</h4>
                          <p className="text-gray-400">该用户还没有任何交易记录</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {selectedUser.transactionHistory.map((transaction) => {
                            const typeInfo = getTransactionTypeInfo(transaction.type);
                            return (
                              <motion.div 
                                key={transaction.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3 }}
                                className="p-3 bg-gray-700/50 rounded-xl"
                              >
                                <div className="flex justify-between items-center mb-2">
                                  <div className="flex items-center">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${typeInfo.className}`}>
                                      {typeInfo.text}
                                    </span>
                                    <span className="text-gray-400 text-sm ml-2">{formatDate(transaction.date)}</span>
                                  </div>
                                  <span className={`font-bold ${
                                    transaction.type === 'recharge' || transaction.type === 'refund' ? 'text-green-400' : 'text-red-400'
                                  }`}>
                                    {transaction.type === 'recharge' || transaction.type === 'refund' ? '+' : '-'}{transaction.amount.toFixed(2)}
                                  </span>
                                </div>
                                <p className="text-white text-sm">{transaction.description}</p>
                              </motion.div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center bg-gray-800/30">
                    <div className="bg-gray-700/50 rounded-full p-6 mb-4">
                      <i className="fa-solid fa-wallet text-4xl text-gray-500"></i>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">选择一个用户</h3>
                    <p className="text-gray-400 text-center max-w-md px-4">
                      从左侧列表中选择一个用户，查看其详细的账户余额和交易记录
                    </p>
                  </div>
                )}
              </div>

              {/* 底部按钮 */}
              <div className="p-4 border-t border-gray-700 flex justify-end">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onClose}
                  className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  关闭
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default UserBalanceDetailModal;