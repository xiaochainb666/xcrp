import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

interface CustomerSupportAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  id: string;
  content: string;
  sender: "user" | "admin";
  timestamp: Date;
}

interface Conversation {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  messages: Message[];
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
  isOnline: boolean;
}

interface UserActivity {
  userId: string;
  lastActive: number;
}

const CustomerSupportAdminModal: React.FC<CustomerSupportAdminModalProps> = ({
  isOpen,
  onClose
}) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isAdminOnline, setIsAdminOnline] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 自动滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  };

  // 监听消息变化，自动滚动到底部
  useEffect(() => {
    if (selectedConversation) {
      scrollToBottom();
    }
  }, [selectedConversation, isTyping]);

  // 标记管理员为在线状态
  useEffect(() => {
    if (isOpen) {
      // 获取当前管理员信息
      const adminName = 'admin'; // 可以从localStorage获取实际的管理员信息
      
      // 定期更新在线状态
      const updateInterval = setInterval(() => {
        if (isAdminOnline) {
          // 更新在线管理员列表
          let onlineAdmins = JSON.parse(localStorage.getItem('onlineAdmins') || '[]');
          
          // 检查是否已存在
          const adminIndex = onlineAdmins.findIndex((admin: any) => admin.name === adminName);
          
          if (adminIndex !== -1) {
            // 更新最后活跃时间
            onlineAdmins[adminIndex] = {
              name: adminName,
              lastActive: Date.now()
            };
          } else {
            // 添加新管理员
            onlineAdmins.push({
              name: adminName,
              lastActive: Date.now()
            });
          }
          
          localStorage.setItem('onlineAdmins', JSON.stringify(onlineAdmins));
        } else {
          // 管理员离线时，从在线列表移除
          let onlineAdmins = JSON.parse(localStorage.getItem('onlineAdmins') || '[]');
          const updatedAdmins = onlineAdmins.filter((admin: any) => admin.name !== adminName);
          localStorage.setItem('onlineAdmins', JSON.stringify(updatedAdmins));
        }
      }, 60000); // 每分钟更新一次
      
      // 初始化状态
      if (isAdminOnline) {
        let onlineAdmins = JSON.parse(localStorage.getItem('onlineAdmins') || '[]');
        const adminIndex = onlineAdmins.findIndex((admin: any) => admin.name === adminName);
        
        if (adminIndex !== -1) {
          onlineAdmins[adminIndex].lastActive = Date.now();
        } else {
          onlineAdmins.push({
            name: adminName,
            lastActive: Date.now()
          });
        }
        
        localStorage.setItem('onlineAdmins', JSON.stringify(onlineAdmins));
      } else {
        // 如果初始状态是离线，确保从在线列表中移除
        let onlineAdmins = JSON.parse(localStorage.getItem('onlineAdmins') || '[]');
        const updatedAdmins = onlineAdmins.filter((admin: any) => admin.name !== adminName);
        localStorage.setItem('onlineAdmins', JSON.stringify(updatedAdmins));
      }
      
      return () => {
        // 清除定时器
        clearInterval(updateInterval);
        
        // 管理员关闭模态框时，如果在线则移除
        if (isAdminOnline) {
          let onlineAdmins = JSON.parse(localStorage.getItem('onlineAdmins') || '[]');
          const updatedAdmins = onlineAdmins.filter((admin: any) => admin.name !== adminName);
          localStorage.setItem('onlineAdmins', JSON.stringify(updatedAdmins));
        }
      };
    }
  }, [isOpen, isAdminOnline]);
  
  // 切换管理员在线状态
  const toggleAdminStatus = () => {
    setIsAdminOnline(!isAdminOnline);
  };

  // 加载对话数据并检查用户在线状态
  useEffect(() => {
    if (isOpen) {
      // 定期更新对话数据和用户在线状态
      const loadConversations = () => {
        // 从localStorage获取对话数据
        const storedConversations = localStorage.getItem('customerServiceConversations');
        let loadedConversations: Conversation[] = [];
        
        if (storedConversations) {
          // 获取用户活动记录
          const userActivities = JSON.parse(localStorage.getItem('userActivities') || '[]');
          const now = Date.now();
          
          // 转换为Conversation类型并添加在线状态
          loadedConversations = JSON.parse(storedConversations).map((conv: any) => ({
            ...conv,
            // 如果用户在5分钟内有活动，则标记为在线
            isOnline: userActivities.some((activity: UserActivity) => 
              activity.userId === conv.userId && now - activity.lastActive < 5 * 60 * 1000
            )
          }));
          
          // 按最后消息时间排序，未读消息优先
          loadedConversations.sort((a, b) => {
            if (a.unreadCount > 0 && b.unreadCount === 0) return -1;
            if (a.unreadCount === 0 && b.unreadCount > 0) return 1;
            return new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime();
          });
        }
        
        setConversations(loadedConversations);
      };
      
      // 初始加载
      loadConversations();
      
      // 每5秒更新一次对话列表和用户在线状态
      const updateInterval = setInterval(loadConversations, 5000);
      
      return () => clearInterval(updateInterval);
    }
  }, [isOpen]);

  // 选择对话
  const handleSelectConversation = (conversation: Conversation) => {
    setSelectedConversation(conversation);
    setReplyMessage("");
    
    // 清除未读消息数
    if (conversation.unreadCount > 0) {
      setConversations(prev => 
        prev.map(conv => 
          conv.id === conversation.id 
            ? { ...conv, unreadCount: 0 } 
            : conv
        )
      );
      
      // 更新到localStorage
      const storedConversations = JSON.parse(localStorage.getItem('customerServiceConversations') || '[]');
      const updatedConversations = storedConversations.map((conv: any) => 
        conv.id === conversation.id 
          ? { ...conv, unreadCount: 0 } 
          : conv
      );
      localStorage.setItem('customerServiceConversations', JSON.stringify(updatedConversations));
    }
  };

  // 发送回复
  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();

    if (!replyMessage.trim() || !selectedConversation) return;

    const newAdminMessage: Message = {
      id: `msg-${Date.now()}`,
      content: replyMessage,
      sender: "admin",
      timestamp: new Date()
    };

    // 更新对话
    setConversations(prev => 
      prev.map(conv => 
        conv.id === selectedConversation.id 
          ? { 
              ...conv, 
              messages: [...conv.messages, newAdminMessage],
              lastMessage: replyMessage,
              lastMessageTime: new Date()
            } 
          : conv
      )
    );

    // 更新当前选中的对话
    setSelectedConversation(prev => 
      prev 
        ? { 
            ...prev, 
            messages: [...prev.messages, newAdminMessage],
            lastMessage: replyMessage,
            lastMessageTime: new Date()
          } 
        : null
    );

    // 更新到localStorage
    const storedConversations = JSON.parse(localStorage.getItem('customerServiceConversations') || '[]');
    const updatedConversations = storedConversations.map((conv: any) => 
      conv.id === selectedConversation.id 
        ? { 
            ...conv, 
            messages: [...conv.messages, newAdminMessage],
            lastMessage: replyMessage,
            lastMessageTime: new Date()
          } 
        : conv
    );
    localStorage.setItem('customerServiceConversations', JSON.stringify(updatedConversations));

    setReplyMessage("");
    
    toast.success('回复发送成功');
  };

  // 格式化时间
  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // 格式化日期（用于列表显示）
  const formatDateForList = (date: Date) => {
    const now = new Date();
    const messageDate = new Date(date);
    const diffDays = Math.floor((now.getTime() - messageDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return formatTime(messageDate);
    } else if (diffDays === 1) {
      return '昨天';
    } else if (diffDays < 7) {
      return `${diffDays}天前`;
    } else {
      return messageDate.toLocaleDateString("zh-CN");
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
            style={{ minHeight: "100vh" }}
            onClick={handleOverlayClick}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="bg-gray-800 rounded-2xl border border-purple-900/30 shadow-xl shadow-purple-500/20 w-full max-w-5xl h-[90vh] max-h-[800px] overflow-hidden flex flex-col"
              onClick={e => e.stopPropagation()}
            >
              {/* 模态框头部 */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 opacity-10 rounded-t-2xl"></div>
                <div className="py-4 px-6 relative flex justify-between items-center border-b border-gray-700">
                  <div className="flex items-center">
                    <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-full p-2 mr-3">
                      <i className="fa-solid fa-headset text-white"></i>
                    </div>
                    <h2 className="text-xl font-bold text-white">用户咨询管理</h2>
                  </div>
                  <div className="flex items-center space-x-4">
                    {/* 管理员在线状态开关 */}
                    <label className="flex items-center cursor-pointer">
                      <div className="relative">
                        <input 
                          type="checkbox" 
                          className="sr-only peer" 
                          checked={isAdminOnline}
                          onChange={toggleAdminStatus}
                        />
                        <div className="w-11 h-6 bg-gray-700 rounded-full peer peer-checked:bg-green-600 transition-colors"></div>
                        <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
                      </div>
                      <span className="ml-2 text-sm text-gray-300">
                        {isAdminOnline ? '在线' : '离线'}
                      </span>
                    </label>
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
              </div>

              {/* 主体内容 - 左侧对话列表，右侧消息详情 */}
              <div className="flex flex-1 overflow-hidden">
                {/* 左侧对话列表 */}
                <div className="w-full md:w-80 border-r border-gray-700 flex flex-col bg-gray-900/50">
                  {/* 搜索框 */}
                  <div className="p-3 border-b border-gray-700">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="搜索用户..."
                        className="w-full px-4 py-2 pl-10 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                      <i className="fa-solid fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"></i>
                    </div>
                  </div>

                  {/* 对话列表 */}
                  <div className="flex-1 overflow-y-auto">
                    {conversations.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full p-4 text-center">
                        <div className="bg-gray-700/50 rounded-full p-4 mb-4">
                          <i className="fa-solid fa-comments text-2xl text-gray-500"></i>
                        </div>
                        <p className="text-gray-400">暂无咨询消息</p>
                      </div>
                    ) : (
                      conversations.map(conversation => (
                        <motion.div
                          key={conversation.id}
                          whileHover={{ backgroundColor: "rgba(75, 85, 99, 0.3)" }}
                          className={`p-3 border-b border-gray-800 cursor-pointer ${
                            selectedConversation?.id === conversation.id 
                              ? 'bg-gray-700/30' 
                              : 'hover:bg-gray-700/20'
                          }`}
                          onClick={() => handleSelectConversation(conversation)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-center"><div className="w-10 h-10 rounded-full overflow-hidden mr-3 border-2 border-purple-500 relative">
                                <img
                                  src={conversation.userAvatar}
                                  alt={conversation.username}
                                  className="w-full h-full object-cover"
                                />
                                {/* 在线状态指示器 */}
                                {conversation.isOnline && (
                                  <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-gray-900"></div>
                                )}
                              </div>
                              <div>
                                <div className="flex items-center">
                                  <h3 className="font-medium text-white">{conversation.username}</h3>
                                  {conversation.unreadCount > 0 && (
                                    <span className="ml-2 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                                      {conversation.unreadCount}
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm text-gray-400 truncate max-w-[150px]">
                                  {conversation.lastMessage}
                                </p>
                              </div>
                            </div>
                            <span className="text-xs text-gray-500">
                              {formatDateForList(conversation.lastMessageTime)}
                            </span>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
                </div>

                {/* 右侧消息详情 */}
                {selectedConversation ? (
                  <div className="flex-1 flex flex-col bg-gray-800/30">
                    {/* 对话头部 */}
                    <div className="py-3 px-4 border-b border-gray-700 flex items-center bg-gray-900/50">
                      <div className="w-8 h-8 rounded-full overflow-hidden mr-3 border border-purple-500 relative">
                        <img
                          src={selectedConversation.userAvatar}
                          alt={selectedConversation.username}
                          className="w-full h-full object-cover"
                        />
                        {/* 在线状态指示器 */}
                        {selectedConversation.isOnline && (
                          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border border-gray-900"></div>
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-white">{selectedConversation.username}</h3>
                        <p className="text-xs text-gray-400">
                          {selectedConversation.isOnline ? '在线' : '离线'}
                        </p>
                      </div>
                    </div>

                    {/* 消息列表 */}
                    <div className="flex-1 overflow-y-auto p-4" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(124, 58, 237, 0.5) transparent" }}>
                      <div className="space-y-4">
                        {selectedConversation.messages.map(message => {
                          // 识别自动回复消息
                          const isAutoReply = message.sender === 'system' || 
                                           (message.sender === 'agent' && 
                                            (message.content.includes('客服已经收到了你的咨询，请耐心等待') || 
                                             message.content.includes('客服这会不在线') || 
                                             message.content.includes('客服暂时离开')));
                          
                          return (
                            <React.Fragment key={message.id}>
                               {/* 用户消息和自动回复消息分开处理 */}
                               {message.sender === 'user' && (
                                 <motion.div
                                   initial={{ opacity: 0, y: 10 }}
                                   animate={{ opacity: 1, y: 0 }}
                                   transition={{ duration: 0.3 }}
                                   className="flex justify-start"
                                 >
                                   <div className="w-8 h-8 rounded-full overflow-hidden mr-3 flex-shrink-0 border border-purple-500">
                                     <img
                                       src={selectedConversation.userAvatar}
                                       alt={selectedConversation.username}
                                       className="w-full h-full object-cover"
                                     />
                                   </div>
                                   <div className="max-w-[70%] bg-gray-700 text-white rounded-2xl rounded-tl-none p-3 relative shadow-md">
                                     <p>{message.content}</p>
                                     <span className="absolute bottom-1 right-2 text-xs opacity-70">
                                       {formatTime(message.timestamp)}
                                     </span>
                                   </div>
                                 </motion.div>
                               )}
                               
                               {/* 自动回复消息 */}
                               {isAutoReply && message.sender !== 'user' && (
                                 <motion.div
                                   initial={{ opacity: 0, y: 10 }}
                                   animate={{ opacity: 1, y: 0 }}
                                   transition={{ duration: 0.3 }}
                                   className="flex justify-start ml-11"
                                 >
                                   <div className="max-w-[65%] text-xs text-gray-400 italic bg-gray-800 p-2 rounded-lg border-l-2 border-purple-500">
                                     <i className="fa-solid fa-circle-info mr-1"></i> {message.content}
                                   </div>
                                 </motion.div>
                               )}
                              
                              {/* 管理员手动回复的消息保持原状 */}
                              {message.sender === 'admin' && !isAutoReply && (
                                <motion.div
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.3 }}
                                  className="flex justify-end"
                                >
                                  <div className="max-w-[70%] bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-2xl rounded-tr-none p-3 relative shadow-md">
                                    <p>{message.content}</p>
                                    <span className="absolute bottom-1 right-2 text-xs opacity-70">
                                      {formatTime(message.timestamp)}
                                    </span>
                                  </div>
                                  <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center ml-3 flex-shrink-0 border border-purple-500">
                                    <i className="fa-solid fa-user-tie text-white text-xs"></i>
                                  </div>
                                </motion.div>
                              )}
                            </React.Fragment>
                          );
                        })}

                        {/* 正在输入状态 */}
                        {isTyping && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex justify-start"
                          >
                            <div className="w-8 h-8 rounded-full overflow-hidden mr-3 flex-shrink-0 border border-purple-500">
                              <img
                                src={selectedConversation.userAvatar}
                                alt={selectedConversation.username}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="bg-gray-700 p-3 rounded-2xl rounded-tl-none">
                              <div className="flex space-x-2">
                                <motion.div
                                  animate={{ y: [0, -5, 0] }}
                                  transition={{ repeat: Infinity, duration: 0.8, repeatDelay: 0.2 }}
                                  className="w-2 h-2 rounded-full bg-purple-400"
                                />
                                <motion.div
                                  animate={{ y: [0, -5, 0] }}
                                  transition={{ repeat: Infinity, duration: 0.8, repeatDelay: 0.4 }}
                                  className="w-2 h-2 rounded-full bg-purple-400"
                                />
                                <motion.div
                                  animate={{ y: [0, -5, 0] }}
                                  transition={{ repeat: Infinity, duration: 0.8, repeatDelay: 0.6 }}
                                  className="w-2 h-2 rounded-full bg-purple-400"
                                />
                              </div>
                            </div>
                          </motion.div>
                        )}

                        <div ref={messagesEndRef} />
                      </div>
                    </div>

                    {/* 输入框 */}
                    <div className="p-3 border-t border-gray-700">
                      <form onSubmit={handleSendReply} className="flex space-x-3">
                        <input
                          type="text"
                          value={replyMessage}
                          onChange={e => setReplyMessage(e.target.value)}
                          placeholder="输入回复内容..."
                          className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                          disabled={isTyping}
                        />
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          type="submit"
                          disabled={isTyping || !replyMessage.trim()}
                          className={`p-2 rounded-lg ${
                            isTyping || !replyMessage.trim()
                              ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                              : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:shadow-lg hover:shadow-purple-500/20 transition-all'
                          }`}
                        >
                          <i className="fa-solid fa-paper-plane"></i>
                        </motion.button>
                      </form>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center bg-gray-800/30">
                    <div className="bg-gray-700/50 rounded-full p-6 mb-4">
                      <i className="fa-solid fa-comments text-4xl text-gray-500"></i>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">选择一个对话</h3>
                    <p className="text-gray-400 text-center max-w-md px-4">
                      从左侧列表中选择一个用户对话，开始回复用户的咨询
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CustomerSupportAdminModal;