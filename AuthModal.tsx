import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { z } from 'zod';
import { toast } from 'sonner';
import { AuthContext } from '@/contexts/authContext';
import { useContext } from 'react';
import { dbService } from '@/mocks/dbService';

// 定义表单验证模式
const loginSchema = z.object({
  username: z.string().min(3, "用户名至少需要3个字符"),
  password: z.string().min(6, "密码至少需要6个字符")
});

const registerSchema = z.object({
  username: z.string().min(3, "用户名至少需要3个字符"),
  email: z.string().email("请输入有效的邮箱地址"),
  password: z.string().min(6, "密码至少需要6个字符"),
  confirmPassword: z.string().min(6, "确认密码至少需要6个字符")
}).refine(data => data.password === data.confirmPassword, {
  message: "两次输入的密码不一致",
  path: ["confirmPassword"]
});

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const { setIsAuthenticated } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  
  // 登录表单状态
  const [loginForm, setLoginForm] = useState({
    username: '',
    password: ''
  });
  
  // 注册表单状态
  const [registerForm, setRegisterForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  // 表单错误状态
  const [loginErrors, setLoginErrors] = useState<Record<string, string>>({});
  const [registerErrors, setRegisterErrors] = useState<Record<string, string>>({});

  // 处理登录表单变化
  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginForm(prev => ({ ...prev, [name]: value }));
    
    // 清除对应字段的错误
    if (loginErrors[name]) {
      setLoginErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // 处理注册表单变化
  const handleRegisterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setRegisterForm(prev => ({ ...prev, [name]: value }));
    
    // 清除对应字段的错误
    if (registerErrors[name]) {
      setRegisterErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // 处理登录
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 验证表单
    const result = loginSchema.safeParse(loginForm);
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach(issue => {
        errors[issue.path[0]] = issue.message;
      });
      setLoginErrors(errors);
      return;
    }

    setLoading(true);
    
       try {
        // 模拟API请求
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // 使用数据库服务检查用户
        const user = dbService.findUserByUsername(loginForm.username);
        
        if (user && user.password === loginForm.password) {
          // 登录成功
          localStorage.setItem('currentUser', JSON.stringify({
            username: user.username,
            email: user.email,
            token: 'mock-jwt-token'
          }));
          
          // 更新用户活动状态
          const userActivities = JSON.parse(localStorage.getItem('userActivities') || '[]');
          const existingActivityIndex = userActivities.findIndex((activity: any) => activity.userId === user.username);
          
          if (existingActivityIndex !== -1) {
            userActivities[existingActivityIndex] = {
              userId: user.username,
              lastActive: Date.now()
            };
          } else {
            userActivities.push({
              userId: user.username,
              lastActive: Date.now()
            });
          }
          
          localStorage.setItem('userActivities', JSON.stringify(userActivities));
          
          setIsAuthenticated(true);
          toast.success(`欢迎回来，${user.username}!`);
          onClose();
        } else {
          // 登录失败
          toast.error('用户名或密码错误');
        }
    } catch (error) {
      toast.error('登录失败，请稍后再试');
    } finally {
      setLoading(false);
    }
  };

  // 处理注册
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 验证表单
    const result = registerSchema.safeParse(registerForm);
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach(issue => {
        errors[issue.path[0]] = issue.message;
      });
      setRegisterErrors(errors);
      return;
    }

    setLoading(true);
    
       try {
        // 模拟API请求
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // 使用数据库服务检查用户是否已存在
        const existingUser = dbService.findUserByUsername(registerForm.username);
        
        if (existingUser) {
          toast.error('用户名已被注册');
          return;
        }
        
        // 创建新用户
        const newUser = dbService.addUser({
          username: registerForm.username,
          email: registerForm.email,
          password: registerForm.password
        });
        
        // 自动登录新用户
        localStorage.setItem('currentUser', JSON.stringify({
          username: newUser.username,
          email: newUser.email,
          token: 'mock-jwt-token'
        }));
        
        // 初始化用户钱包
        const userWallet = {
          balance: 0,
          hasPaymentPassword: false,
          transactionHistory: []
        };
        localStorage.setItem(`wallet_${newUser.username}`, JSON.stringify(userWallet));
        
        // 记录用户活动
        const userActivities = JSON.parse(localStorage.getItem('userActivities') || '[]');
        userActivities.push({
          userId: newUser.username,
          lastActive: Date.now()
        });
        localStorage.setItem('userActivities', JSON.stringify(userActivities));
        
        setIsAuthenticated(true);
        toast.success(`注册成功，欢迎 ${newUser.username}!`);
        onClose();
    } catch (error) {
      toast.error('注册失败，请稍后再试');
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
            className="bg-gray-800 rounded-2xl border border-purple-900/30 shadow-xl shadow-purple-500/20 w-full max-w-lg overflow-hidden transform-gpu"
            onClick={e => e.stopPropagation()}
            onMouseEnter={(e) => e.stopPropagation()} // 防止鼠标进入模态框触发关闭
            onMouseLeave={(e) => e.stopPropagation()} // 防止鼠标离开模态框触发关闭
          >
              {/* 模态框头部 */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 opacity-10 rounded-t-2xl"></div>
                <div className="py-6 px-8 relative flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white">
                    {activeTab === 'login' ? '登录账号' : '创建账号'}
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

              {/* 标签切换 */}
              <div className="flex border-b border-gray-700 px-8">
                <button
                  onClick={() => setActiveTab('login')}
                  className={`flex-1 py-3 text-center font-medium transition-colors ${
                    activeTab === 'login' 
                      ? 'text-purple-400 border-b-2 border-purple-500' 
                      : 'text-gray-400 hover:text-gray-300'
                  }`}
                >
                  登录
                </button>
                <button
                  onClick={() => setActiveTab('register')}
                  className={`flex-1 py-3 text-center font-medium transition-colors ${
                    activeTab === 'register' 
                      ? 'text-purple-400 border-b-2 border-purple-500' 
                      : 'text-gray-400 hover:text-gray-300'
                  }`}
                >
                  注册
                </button>
              </div>

              {/* 表单内容 */}
              <div className="p-6 sm:p-8">
                {activeTab === 'login' ? (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label htmlFor="login-username" className="block text-sm font-medium text-gray-300 mb-1">
                        用户名
                      </label>
                      <input
                        type="text"
                        id="login-username"
                        name="username"
                        value={loginForm.username}
                        onChange={handleLoginChange}
                        className={`w-full px-4 py-2 bg-gray-700 border ${
                          loginErrors.username 
                            ? 'border-red-500' 
                            : 'border-gray-600'
                        } rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all`}
                        placeholder="输入您的用户名"
                      />
                      {loginErrors.username && (
                        <p className="text-red-500 text-xs mt-1">{loginErrors.username}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="login-password" className="block text-sm font-medium text-gray-300 mb-1">
                        密码
                      </label>
                      <input
                        type="password"
                        id="login-password"
                        name="password"
                        value={loginForm.password}
                        onChange={handleLoginChange}
                        className={`w-full px-4 py-2 bg-gray-700 border ${
                          loginErrors.password 
                            ? 'border-red-500' 
                            : 'border-gray-600'
                        } rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all`}
                        placeholder="输入您的密码"
                      />
                      {loginErrors.password && (
                        <p className="text-red-500 text-xs mt-1">{loginErrors.password}</p>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mt-3">
                      <label className="flex items-center text-sm text-gray-400">
                        <input type="checkbox" className="mr-2 rounded text-purple-500 focus:ring-purple-500 bg-gray-700 border-gray-600" />
                        记住我
                      </label>
                     <button 
                       type="button" 
                       className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
                       onClick={() => toast.info('请联系客服邮箱: 3955944632@qq.com 重置密码')}
                     >
                       忘记密码?
                      </button>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={loading}
                      className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg shadow-md shadow-purple-500/20 hover:shadow-purple-500/40 transition-all flex items-center justify-center"
                    >
                      {loading ? (
                        <>
                          <i className="fa-solid fa-circle-notch fa-spin mr-2"></i>
                          登录中...
                        </>
                      ) : (
                        <>
                          <i className="fa-solid fa-right-to-bracket mr-2"></i>
                          登录
                        </>
                      )}
                    </motion.button>

                    <div className="text-center text-gray-400 text-sm mt-4">
                      还没有账号? 
                      <button 
                        type="button" 
                        onClick={() => setActiveTab('register')}
                        className="ml-1 text-purple-400 hover:text-purple-300 font-medium"
                      >
                        立即注册
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                      <label htmlFor="register-username" className="block text-sm font-medium text-gray-300 mb-1">
                        用户名
                      </label>
                      <input
                        type="text"
                        id="register-username"
                        name="username"
                        value={registerForm.username}
                        onChange={handleRegisterChange}
                        className={`w-full px-4 py-2 bg-gray-700 border ${
                          registerErrors.username 
                            ? 'border-red-500' 
                            : 'border-gray-600'
                        } rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all`}
                        placeholder="设置您的用户名"
                      />
                      {registerErrors.username && (
                        <p className="text-red-500 text-xs mt-1">{registerErrors.username}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="register-email" className="block text-sm font-medium text-gray-300 mb-1">
                        邮箱地址
                      </label>
                      <input
                        type="email"
                        id="register-email"
                        name="email"
                        value={registerForm.email}
                        onChange={handleRegisterChange}
                        className={`w-full px-4 py-2 bg-gray-700 border ${
                          registerErrors.email 
                            ? 'border-red-500' 
                            : 'border-gray-600'
                        } rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all`}
                        placeholder="输入您的邮箱地址"
                      />
                      {registerErrors.email && (
                        <p className="text-red-500 text-xs mt-1">{registerErrors.email}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="register-password" className="block text-sm font-medium text-gray-300 mb-1">
                        密码
                      </label>
                      <input
                        type="password"
                        id="register-password"
                        name="password"
                        value={registerForm.password}
                        onChange={handleRegisterChange}
                        className={`w-full px-4 py-2 bg-gray-700 border ${
                          registerErrors.password 
                            ? 'border-red-500' 
                            : 'border-gray-600'
                        } rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all`}
                        placeholder="设置您的密码（至少6个字符）"
                      />
                      {registerErrors.password && (
                        <p className="text-red-500 text-xs mt-1">{registerErrors.password}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="register-confirm-password" className="block text-sm font-medium text-gray-300 mb-1">
                        确认密码
                      </label>
                      <input
                        type="password"
                        id="register-confirm-password"
                        name="confirmPassword"
                        value={registerForm.confirmPassword}
                        onChange={handleRegisterChange}
                        className={`w-full px-4 py-2 bg-gray-700 border ${
                          registerErrors.confirmPassword 
                            ? 'border-red-500' 
                            : 'border-gray-600'
                        } rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all`}
                        placeholder="再次输入您的密码"
                      />
                      {registerErrors.confirmPassword && (
                        <p className="text-red-500 text-xs mt-1">{registerErrors.confirmPassword}</p>
                      )}
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={loading}
                      className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg shadow-md shadow-purple-500/20 hover:shadow-purple-500/40 transition-all flex items-center justify-center"
                    >
                      {loading ? (
                        <>
                          <i className="fa-solid fa-circle-notch fa-spin mr-2"></i>
                          注册中...
                        </>
                      ) : (
                        <>
                          <i className="fa-solid fa-user-plus mr-2"></i>
                          注册
                        </>
                      )}
                    </motion.button>

                    <div className="text-center text-gray-400 text-sm mt-4">
                      已有账号? 
                      <button 
                        type="button" 
                        onClick={() => setActiveTab('login')}
                        className="ml-1 text-purple-400 hover:text-purple-300 font-medium"
                      >
                        返回登录
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AuthModal;