import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { dbService } from '@/mocks/dbService';

interface UserEditModalProps {
  editingUser: any;
  formData: any;
  setEditingUser: (user: any) => void;
  setFormData: (data: any) => void;
  handleSaveUser: (user: any) => void;
}

const UserEditModal: React.FC<UserEditModalProps> = React.memo(({ 
  editingUser, 
  formData, 
  setEditingUser, 
  setFormData, 
  handleSaveUser 
}) => {
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showPaymentPassword, setShowPaymentPassword] = useState(false);
  const [showNewLoginPassword, setShowNewLoginPassword] = useState(false);
  const [showNewPaymentPassword, setShowNewPaymentPassword] = useState(false);
  const [newLoginPassword, setNewLoginPassword] = useState('');
  const [newPaymentPassword, setNewPaymentPassword] = useState('');
  const [confirmNewLoginPassword, setConfirmNewLoginPassword] = useState('');
  const [confirmNewPaymentPassword, setConfirmNewPaymentPassword] = useState('');
  const [showPasswordChangeSection, setShowPasswordChangeSection] = useState(false);
  
  // 使用ref缓存支付密码，避免每次渲染都从localStorage读取
  const paymentPasswordRef = useRef<string>('未设置');
  
  // 阻止事件冒泡的函数
  const stopPropagation = React.useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
  }, []);
  
  // 组件挂载时获取一次支付密码，之后不再重复获取
  React.useEffect(() => {
    if (editingUser) {
      paymentPasswordRef.current = localStorage.getItem(`payment_password_${editingUser.username}`) || '未设置';
    }
  }, [editingUser]);

  // 处理表单输入变化
  const handleChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, [setFormData]);

  // 处理表单提交
  const handleSubmit = React.useCallback((e: React.FormEvent) => {
    e.preventDefault();
    handleSaveUser(formData);
  }, [formData, handleSaveUser]);
  
  // 关闭模态框
  const handleClose = React.useCallback(() => {
    setEditingUser(null);
  }, [setEditingUser]);

  // 处理修改登录密码
  const handleChangeLoginPassword = React.useCallback(() => {
    if (!newLoginPassword) {
      toast.error('请输入新的登录密码');
      return;
    }
    
    if (newLoginPassword.length < 6) {
      toast.error('新密码长度至少为6位');
      return;
    }
    
    if (newLoginPassword !== confirmNewLoginPassword) {
      toast.error('两次输入的登录密码不一致');
      return;
    }
    
    // 更新用户登录密码
    const updatedUser = {
      ...formData,
      password: newLoginPassword
    };
    
    handleSaveUser(updatedUser);
    
    // 重置密码字段
    setNewLoginPassword('');
    setConfirmNewLoginPassword('');
    setShowPasswordChangeSection(false);
    
    toast.success('登录密码修改成功');
  }, [newLoginPassword, confirmNewLoginPassword, formData, handleSaveUser]);

  // 处理修改支付密码
  const handleChangePaymentPassword = React.useCallback(() => {
    if (!newPaymentPassword) {
      toast.error('请输入新的支付密码');
      return;
    }
    
    if (newPaymentPassword.length < 6) {
      toast.error('新密码长度至少为6位');
      return;
    }
    
    if (newPaymentPassword !== confirmNewPaymentPassword) {
      toast.error('两次输入的支付密码不一致');
      return;
    }
    
    // 使用dbService设置支付密码
    dbService.setPaymentPassword(editingUser.username, newPaymentPassword);
    
    // 更新支付密码引用
    paymentPasswordRef.current = newPaymentPassword;
    
    // 重置密码字段
    setNewPaymentPassword('');
    setConfirmNewPaymentPassword('');
    setShowPasswordChangeSection(false);
    
    toast.success('支付密码修改成功');
  }, [newPaymentPassword, confirmNewPaymentPassword, editingUser]);

  // 如果没有用户数据，不渲染组件
  if (!editingUser || !formData) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={stopPropagation}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="bg-gray-800 rounded-2xl border border-blue-900/30 shadow-xl w-full max-w-lg overflow-hidden"
        onClick={stopPropagation}
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white">编辑用户</h2>
            <button 
              onClick={handleClose}
              className="text-gray-400 hover:text-white transition-colors"
              onMouseDown={stopPropagation}
              onMouseUp={stopPropagation}
            >
              <i className="fa-solid fa-times"></i>
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-1">用户名</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData?.username}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled
              />
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">邮箱</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData?.email}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            {/* 登录密码显示区域 */}
            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-gray-300 mb-1">登录密码</label>
              <div className="relative">
                <input
                  type={showLoginPassword ? "text" : "password"}
                  id="login-password"
                  value={editingUser.password ? '********' : '未设置'}
                  disabled
                  className="w-full px-4 py-2 pr-10 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                  onMouseDown={stopPropagation}
                  onMouseUp={stopPropagation}
                >
                  {showLoginPassword ? (
                    <i className="fa-solid fa-eye-slash"></i>
                  ) : (
                    <i className="fa-solid fa-eye"></i>
                  )}
                </button>
              </div>
            </div>
            
            {/* 支付密码显示区域 */}
            <div>
              <label htmlFor="payment-password" className="block text-sm font-medium text-gray-300 mb-1">支付密码</label>
              <div className="relative">
                <input
                  type={showPaymentPassword ? "text" : "password"}
                  id="payment-password"
                  value={paymentPasswordRef.current === '未设置' ? '未设置' : '********'}
                  disabled
                  className="w-full px-4 py-2 pr-10 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPaymentPassword(!showPaymentPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                  onMouseDown={stopPropagation}
                  onMouseUp={stopPropagation}
                >
                  {showPaymentPassword ? (
                    <i className="fa-solid fa-eye-slash"></i>
                  ) : (
                    <i className="fa-solid fa-eye"></i>
                  )}
                </button>
              </div>
            </div>
            
            {/* 修改密码区域切换按钮 */}
            <motion.button
              type="button"
              onClick={() => setShowPasswordChangeSection(!showPasswordChangeSection)}
              className="w-full py-2 text-left text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
              whileHover={{ x: 5 }}
              onMouseDown={stopPropagation}
              onMouseUp={stopPropagation}
            >
              <i className={`fa-solid ${showPasswordChangeSection ? 'fa-chevron-up' : 'fa-chevron-down'} mr-2`}></i>
              {showPasswordChangeSection ? '收起密码修改选项' : '修改用户密码'}
            </motion.button>
            
            {/* 密码修改区域 */}
            {showPasswordChangeSection && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-gray-700/50 p-4 rounded-lg"
              >
                {/* 修改登录密码 */}
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-300 mb-2">修改登录密码</h3>
                  <div className="space-y-3">
                    <div className="relative">
                      <input
                        type={showNewLoginPassword ? "text" : "password"}
                        value={newLoginPassword}
                        onChange={(e) => setNewLoginPassword(e.target.value)}
                        className="w-full px-4 py-2 pr-10 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="新的登录密码"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewLoginPassword(!showNewLoginPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                        onMouseDown={stopPropagation}
                        onMouseUp={stopPropagation}
                      >
                        {showNewLoginPassword ? (
                          <i className="fa-solid fa-eye-slash"></i>
                        ) : (
                          <i className="fa-solid fa-eye"></i>
                        )}
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showNewLoginPassword ? "text" : "password"}
                        value={confirmNewLoginPassword}
                        onChange={(e) => setConfirmNewLoginPassword(e.target.value)}
                        className="w-full px-4 py-2 pr-10 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="确认新的登录密码"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleChangeLoginPassword}
                      className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      onMouseDown={stopPropagation}
                      onMouseUp={stopPropagation}
                    >
                      修改登录密码
                    </button>
                  </div>
                </div>
                
                {/* 修改支付密码 */}
                <div>
                  <h3 className="text-sm font-medium text-gray-300 mb-2">修改支付密码</h3>
                  <div className="space-y-3">
                    <div className="relative">
                      <input
                        type={showNewPaymentPassword ? "text" : "password"}
                        value={newPaymentPassword}
                        onChange={(e) => setNewPaymentPassword(e.target.value)}
                        className="w-full px-4 py-2 pr-10 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="新的支付密码"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPaymentPassword(!showNewPaymentPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                        onMouseDown={stopPropagation}
                        onMouseUp={stopPropagation}
                      >
                        {showNewPaymentPassword ? (
                          <i className="fa-solid fa-eye-slash"></i>
                        ) : (
                          <i className="fa-solid fa-eye"></i>
                        )}
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showNewPaymentPassword ? "text" : "password"}
                        value={confirmNewPaymentPassword}
                        onChange={(e) => setConfirmNewPaymentPassword(e.target.value)}
                        className="w-full px-4 py-2 pr-10 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="确认新的支付密码"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleChangePaymentPassword}
                      className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      onMouseDown={stopPropagation}
                      onMouseUp={stopPropagation}
                    >
                      修改支付密码
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
            
            <div>
              <label htmlFor="bio" className="block text-sm font-medium text-gray-300 mb-1">个人简介</label>
              <textarea
                id="bio"
                name="bio"
                value={formData?.bio || ""}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="输入用户简介"
              />
            </div>
            
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                onMouseDown={stopPropagation}
                onMouseUp={stopPropagation}
              >
                取消
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg hover:shadow-blue-500/20 transition-all"
                onMouseDown={stopPropagation}
                onMouseUp={stopPropagation}
              >
                保存修改
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
});

// 优化组件的比较逻辑，只在必要时重新渲染
UserEditModal.displayName = 'UserEditModal';

export default UserEditModal;