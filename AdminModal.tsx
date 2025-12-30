import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { z } from 'zod';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

// 定义表单验证模式
const adminSchema = z.object({
  password: z.string().min(6, "密码至少需要6个字符")
});

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ADMIN_PASSWORD = "xiaochai198788";

const AdminModal: React.FC<AdminModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 处理密码变化
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    setError('');
  };

  // 处理提交
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 验证表单
    const result = adminSchema.safeParse({ password });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    setLoading(true);
    
    try {
      // 模拟API请求
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // 验证密码
      if (password === ADMIN_PASSWORD) {
        // 保存管理员状态到本地存储
        localStorage.setItem('isAdmin', 'true');
        toast.success('验证成功，正在进入管理员后台...');
        onClose();
        
        // 延迟跳转到管理员页面
        setTimeout(() => {
          navigate('/admin');
        }, 1000);
      } else {
        // 密码错误
        setError('管理员密码错误');
        toast.error('管理员密码错误');
      }
    } catch (error) {
      toast.error('验证失败，请稍后再试');
    } finally {
      setLoading(false);
    }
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
        >
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            style={{ minHeight: '100vh' }}
            onClick={handleOverlayClick}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="bg-gray-800 rounded-2xl border border-red-900/30 shadow-xl shadow-red-500/20 w-full max-w-md overflow-hidden transform-gpu"
              onClick={e => e.stopPropagation()}
            >
              {/* 模态框头部 */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-orange-600 opacity-10 rounded-t-2xl"></div>
                <div className="py-6 px-8 relative flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white">
                    管理员验证
                  </h2>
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

              {/* 表单内容 */}
              <div className="p-6 sm:p-8">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="mb-6">
                    <p className="text-gray-400 mb-4">请输入管理员密码以进入后台管理系统</p>
                    
                    <div>
                      <label htmlFor="admin-password" className="block text-sm font-medium text-gray-300 mb-1">
                        管理员密码
                      </label>
                      <input
                        type="password"
                        id="admin-password"
                        name="password"
                        value={password}
                        onChange={handlePasswordChange}
                        className={`w-full px-4 py-2 bg-gray-700 border ${
                          error 
                            ? 'border-red-500' 
                            : 'border-gray-600'
                        } rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 transition-all`}
                        placeholder="输入管理员密码"
                        autoFocus
                      />
                      {error && (
                        <p className="text-red-500 text-xs mt-1">{error}</p>
                      )}
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-gradient-to-r from-red-600 to-orange-600 text-white font-medium rounded-lg shadow-md shadow-red-500/20 hover:shadow-red-500/40 transition-all flex items-center justify-center"
                  >
                    {loading ? (
                      <>
                        <i className="fa-solid fa-circle-notch fa-spin mr-2"></i>
                        验证中...
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-lock mr-2"></i>
                        验证身份
                      </>
                    )}
                  </motion.button>
                </form>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AdminModal;