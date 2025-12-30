import React, { useState, useEffect } from 'react';
import NavMenu from '@/components/NavMenu';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

interface UserProfile {
  username: string;
  email: string;
  avatar: string;
  bio: string;
  createdAt: string;
  qq?: string;
}

const Profile: React.FC = () => {
  // 获取当前用户信息
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<UserProfile>({
    username: '',
    email: '',
    avatar: '',
    bio: '',
    createdAt: '',
    qq: ''
  });
  const [loading, setLoading] = useState(true);
  const [avatarPreview, setAvatarPreview] = useState('');
  
  // 修改密码相关状态
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // 初始化时获取用户信息
  useEffect(() => {
    const userData = localStorage.getItem('currentUser');
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (userData && users.length > 0) {
      const parsedUserData = JSON.parse(userData);
      const user = users.find((u: any) => u.username === parsedUserData.username);
      
      if (user) {
        const profileData: UserProfile = {
          username: user.username,
          email: user.email,
          avatar: user.avatar || 'https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=user%20avatar%20placeholder&sign=7190b82f8840cf19dd8427ccfc6e55c9',
          bio: user.bio || '',
          createdAt: user.createdAt || new Date().toISOString(),
          qq: user.qq || ''
        };
        
        setCurrentUser(profileData);
        setEditForm(profileData);
        setAvatarPreview(profileData.avatar);
      }
    }
    
    setLoading(false);
  }, []);
  
  // 更新用户活动状态
  useEffect(() => {
    if (currentUser) {
      // 更新用户活动记录
      const updateUserActivity = () => {
        const userActivities = JSON.parse(localStorage.getItem('userActivities') || '[]');
        const existingActivityIndex = userActivities.findIndex((activity: any) => activity.userId === currentUser.username);
        
        if (existingActivityIndex !== -1) {
          // 更新现有活动记录
          userActivities[existingActivityIndex] = {
            userId: currentUser.username,
            lastActive: Date.now()
          };
        } else {
          // 添加新的活动记录
          userActivities.push({
            userId: currentUser.username,
            lastActive: Date.now()
          });
        }
        
        localStorage.setItem('userActivities', JSON.stringify(userActivities));
      };
      
      // 初始更新
      updateUserActivity();
      
      // 每30秒更新一次用户活动状态
      const interval = setInterval(updateUserActivity, 30000);
      
      // 页面关闭时清理
      return () => clearInterval(interval);
    }
  }, [currentUser]);

  // 处理表单输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
  };

  // 处理头像上传
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // 检查文件类型
      if (!file.type.match('image.*')) {
        toast.error('请上传图片文件');
        return;
      }
      
      // 预览头像
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setAvatarPreview(event.target.result as string);
          setEditForm(prev => ({ ...prev, avatar: event.target.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // 处理表单提交
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 验证表单
    if (!editForm.username.trim()) {
      toast.error('用户名不能为空');
      return;
    }
    
    if (!editForm.email.trim()) {
      toast.error('邮箱不能为空');
      return;
    }
    
    // 更新用户信息
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const updatedUsers = users.map((user: any) => {
      if (user.username === currentUser?.username) {
        return {
           ...user,
          username: editForm.username,
          email: editForm.email,
          avatar: editForm.avatar,
          bio: editForm.bio,
          qq: editForm.qq,
          updatedAt: new Date().toISOString()
        };
      }
      return user;
    });
    
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    
    // 更新当前用户信息
    const updatedCurrentUser = {
      ...currentUser,
      username: editForm.username,
          email: editForm.email,
          avatar: editForm.avatar,
          bio: editForm.bio,
          qq: editForm.qq
        };
    
    setCurrentUser(updatedCurrentUser);
    localStorage.setItem('currentUser', JSON.stringify({
      username: editForm.username,
      email: editForm.email,
      token: 'mock-jwt-token'
    }));
    
    setIsEditing(false);
    toast.success('个人资料更新成功');
  };

  // 处理修改密码
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 验证输入
    if (!currentPassword) {
      toast.error('请输入当前密码');
      return;
    }
    
    if (!newPassword) {
      toast.error('请输入新密码');
      return;
    }
    
    if (newPassword.length < 6) {
      toast.error('新密码长度至少为6位');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      toast.error('两次输入的新密码不一致');
      return;
    }
    
    // 模拟验证当前密码（实际项目中应该有更安全的验证机制）
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    if (user && users.length > 0) {
      const userData = users.find((u: any) => u.username === user.username);
      
      // 检查是否设置了密码
      const hasPassword = userData && userData.password;
      
      // 对于首次设置密码或验证当前密码
      if (!hasPassword || currentPassword === userData.password) {
        // 更新用户密码
        const updatedUsers = users.map((u: any) => {
          if (u.username === user.username) {
            return {
              ...u,
              password: newPassword,
              passwordUpdatedAt: new Date().toISOString()
            };
          }
          return u;
        });
        
        localStorage.setItem('users', JSON.stringify(updatedUsers));
        
        // 重置表单
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setIsPasswordModalOpen(false);
        
        toast.success('密码修改成功');
      } else {
        toast.error('当前密码不正确');
      }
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
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-2xl md:text-3xl font-bold">我的个人资料</h1>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsEditing(!isEditing)}
              className={`px-4 py-2 rounded-lg font-medium ${
                isEditing 
                  ? 'bg-gray-700 text-gray-300' 
                  : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white'
              }`}
            >
              {isEditing ? '取消' : '编辑资料'}
            </motion.button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* 左侧 - 个人信息卡片 */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="lg:col-span-1 bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-purple-900/30 shadow-lg shadow-purple-900/20"
            >
              <div className="flex flex-col items-center">
                {/* 头像区域 */}
                <div className="relative mb-4">
                  <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-purple-500 shadow-lg shadow-purple-500/30">
                    <img 
                      src={avatarPreview} 
                      alt="用户头像" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {isEditing && (
                    <label className="absolute bottom-0 right-0 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full p-2 cursor-pointer shadow-lg">
                      <i className="fa-solid fa-camera text-white"></i>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleAvatarChange} 
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
                
                {/* 用户名 */}
                <h2 className="text-xl font-bold mb-2">{currentUser?.username}</h2>
                
                {/* 用户邮箱 */}
                 <div className="flex items-center text-gray-400 mb-4">
                    <i className="fa-solid fa-envelope mr-2"></i>
                    <span>{currentUser?.email}</span>
                  </div>
                  {currentUser?.qq && (
                    <div className="flex items-center text-gray-400 mb-4">
                      <i className="fa-solid fa-comment mr-2"></i>
                      <span>{currentUser.qq}</span>
                    </div>
                  )}
                
                {/* 用户注册日期 */}
                <div className="flex items-center text-gray-400 mb-4">
                  <i className="fa-solid fa-calendar-plus mr-2"></i>
                  <span>注册于 {new Date(currentUser?.createdAt || '').toLocaleDateString()}</span>
                </div>
                
                {/* 用户简介 */}
                {currentUser?.bio && (
                  <div className="text-center text-gray-300 mt-4">
                    <p>{currentUser.bio}</p>
                  </div>
                )}
              </div>
            </motion.div>
            
            {/* 右侧 - 详细信息编辑 */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="lg:col-span-2 bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-purple-900/30 shadow-lg shadow-purple-900/20"
            >
              {isEditing ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* 用户名 */}
                  <div>
                    <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-1">
                      用户名
                    </label>
                    <input
                      type="text"
                      id="username"
                      name="username"
                      value={editForm.username}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="输入您的用户名"
                    />
                  </div>
                  
                  {/* 邮箱 */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
                      邮箱地址
                    </label>
                     <input
                      type="email"
                      id="email"
                      name="email"
                      value={editForm.email}
                      onChange={handleInputChange}
                      disabled
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-400 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-not-allowed"
                      placeholder="邮箱地址不可更改"
                    />
                  </div>
                  
                   {/* QQ号 */}
                  <div>
                    <label htmlFor="qq" className="block text-sm font-medium text-gray-300 mb-1">
                      QQ号
                    </label>
                    <input
                      type="text"
                      id="qq"
                      name="qq"
                      value={editForm.qq}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="输入您的QQ号"
                    />
                  </div>
                  
                  {/* 个人简介 */}
                  <div>
                    <label htmlFor="bio" className="block text-sm font-medium text-gray-300 mb-1">
                      个人简介
                    </label>
                    <textarea
                      id="bio"
                      name="bio"
                      value={editForm.bio}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="介绍一下自己吧..."
                    />
                  </div>
                  
                  {/* 提交按钮 */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-lg shadow-md shadow-purple-500/20 hover:shadow-purple-500/40 transition-all"
                  >
                    保存更改
                  </motion.button>
                </form>
              ) : (
                <div className="space-y-8">
                  {/* 账号信息 */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      <i className="fa-solid fa-user-circle text-purple-400 mr-2"></i>
                      账号信息
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-gray-700/50 rounded-xl p-4">
                        <p className="text-gray-400 text-sm">用户名</p>
                        <p className="text-white font-medium">{currentUser?.username}</p>
                      </div>
                       <div className="bg-gray-700/50 rounded-xl p-4">
                        <p className="text-gray-400 text-sm">邮箱地址</p>
                        <p className="text-white font-medium">{currentUser?.email}</p>
                      </div>
                      {currentUser?.qq && (
                        <div className="bg-gray-700/50 rounded-xl p-4">
                          <p className="text-gray-400 text-sm">QQ号</p>
                          <p className="text-white font-medium">{currentUser.qq}</p>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* 账号活动 */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      <i className="fa-solid fa-calendar-check text-purple-400 mr-2"></i>
                      账号活动
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-start">
                        <div className="bg-purple-900/50 p-2 rounded-lg mr-3 flex-shrink-0">
                          <i className="fa-solid fa-user-plus text-purple-400"></i>
                        </div>
                        <div>
                          <p className="text-white font-medium">账号创建</p>
                          <p className="text-gray-400">注册于 {new Date(currentUser?.createdAt || '').toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <div className="bg-blue-900/50 p-2 rounded-lg mr-3 flex-shrink-0">
                          <i className="fa-solid fa-right-to-bracket text-blue-400"></i>
                        </div>
                        <div>
                          <p className="text-white font-medium">最近登录</p>
                          <p className="text-gray-400">今天 {new Date().toLocaleTimeString()}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* 安全设置 */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      <i className="fa-solid fa-shield-halved text-purple-400 mr-2"></i>
                      安全设置
                    </h3>
                    <div className="space-y-3">
                      <button 
                        className="w-full flex justify-between items-center bg-gray-700/50 rounded-xl p-4 hover:bg-gray-700 transition-colors"
                        onClick={() => setIsPasswordModalOpen(true)}
                      >
                        <div className="flex items-center">
                          <div className="bg-green-900/50 p-2 rounded-lg mr-3">
                            <i className="fa-solid fa-lock text-green-400"></i>
                          </div>
                          <div>
                            <p className="text-white font-medium">修改密码</p>
                            <p className="text-gray-400">更新您的账号密码</p>
                          </div>
                        </div>
                        <i className="fa-solid fa-chevron-right text-gray-500"></i>
                      </button>
                      <button className="w-full flex justify-between items-center bg-gray-700/50 rounded-xl p-4 hover:bg-gray-700 transition-colors">
                        <div className="flex items-center">
                          <div className="bg-red-900/50 p-2 rounded-lg mr-3">
                            <i className="fa-solid fa-user-slash text-red-400"></i>
                          </div>
                          <div>
                            <p className="text-white font-medium">注销账号</p>
                            <p className="text-gray-400">永久删除您的账号</p>
                          </div>
                        </div>
                        <i className="fa-solid fa-chevron-right text-gray-500"></i>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>
      </div>
      
      {/* 修改密码模态框 */}
      {isPasswordModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        >
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="bg-gray-800 rounded-2xl border border-purple-900/30 shadow-xl w-full max-w-md overflow-hidden"
          >
            <div className="py-6 px-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white">修改密码</h2>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    setIsPasswordModalOpen(false);
                    setCurrentPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                  }}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <i className="fa-solid fa-times"></i>
                </motion.button>
              </div>
              
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label htmlFor="current-password" className="block text-sm font-medium text-gray-300 mb-1">
                    当前密码
                  </label>
                  <input
                    type="password"
                    id="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="请输入当前密码"
                  />
                </div>
                
                <div>
                  <label htmlFor="new-password" className="block text-sm font-medium text-gray-300 mb-1">
                    新密码
                  </label>
                  <input
                    type="password"
                    id="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="请输入新密码（至少6位）"
                  />
                </div>
                
                <div>
                  <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-300 mb-1">
                    确认新密码
                  </label>
                  <input
                    type="password"
                    id="confirm-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="请再次输入新密码"
                  />
                </div>
                
                <div className="pt-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg shadow-md shadow-purple-500/20 hover:shadow-purple-500/40 transition-all"
                  >
                    确认修改
                  </motion.button>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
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
    </div>
  );
};

export default Profile;