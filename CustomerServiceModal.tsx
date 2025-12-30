import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

interface CustomerServiceModalProps {
    isOpen: boolean;
    onClose: () => void;
}

interface Message {
    id: string;
    content: string;
    sender: "user" | "system" | "agent";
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
}

const CustomerServiceModal: React.FC<CustomerServiceModalProps> = (
    {
        isOpen,
        onClose
    }
) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputMessage, setInputMessage] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [onlineAdmins, setOnlineAdmins] = useState(0);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const currentUser = useRef(() => {
        const user = localStorage.getItem("currentUser");
        return user ? JSON.parse(user) : null;
    });

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    };

    // 初始化聊天记录
    useEffect(() => {
        if (isOpen && currentUser.current()) {
            const user = currentUser.current();
            const conversations = JSON.parse(localStorage.getItem('customerServiceConversations') || '[]');
            const userConversation = conversations.find((conv: Conversation) => conv.userId === user.username);
            
            if (userConversation) {
                setMessages(userConversation.messages);
            } else {
                // 创建新的对话
                const welcomeMessages: Message[] = [
                    {
                        id: "1",
                        content: "欢迎来到FIVEM-RP服务器客服中心！请问有什么可以帮助您的吗？",
                        sender: "system",
                        timestamp: new Date()
                    },
                    {
                        id: "2",
                        content: "我们的工作时间是每天09:00-22:00，其余时间您可以留言，我们会尽快回复。",
                        sender: "system",
                        timestamp: new Date()
                    }
                ];
                
                setMessages(welcomeMessages);
                
                // 保存到本地存储
                const newConversation: Conversation = {
                    id: `conv-${Date.now()}`,
                    userId: user.username,
                    username: user.username,
                    userAvatar: user.avatar || 'https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=user%20avatar%20placeholder&sign=7190b82f8840cf19dd8427ccfc6e55c9',
                    messages: welcomeMessages,
                    lastMessage: welcomeMessages[welcomeMessages.length - 1].content,
                    lastMessageTime: welcomeMessages[welcomeMessages.length - 1].timestamp,
                    unreadCount: 0
                };
                
                conversations.push(newConversation);
                localStorage.setItem('customerServiceConversations', JSON.stringify(conversations));
            }
            scrollToBottom();
        }
    }, [isOpen]);

    // 检查管理员在线状态
    useEffect(() => {
        const checkAdminStatus = () => {
            const onlineAdminsData = localStorage.getItem('onlineAdmins');
            if (onlineAdminsData) {
                const admins = JSON.parse(onlineAdminsData);
                const now = Date.now();
                // 过滤出5分钟内有活跃的管理员
                const activeAdmins = admins.filter((admin: any) => now - admin.lastActive < 5 * 60 * 1000);
                setOnlineAdmins(activeAdmins.length);
            }
        };
        
        if (isOpen) {
            checkAdminStatus();
            // 每分钟检查一次管理员在线状态
            const interval = setInterval(checkAdminStatus, 60000);
            return () => clearInterval(interval);
        }
    }, [isOpen]);

    // 监听消息变化，自动滚动到底部
    useEffect(() => {
        scrollToBottom();
    }, [messages]);

   // 发送消息
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();

    if (!inputMessage.trim() || !currentUser.current())
      return;

    const user = currentUser.current();
    const newUserMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage,
      sender: "user",
      timestamp: new Date()
    };

    // 更新本地消息列表
    setMessages([...messages, newUserMessage]);
    
    // 保存到localStorage
    const conversations = JSON.parse(localStorage.getItem('customerServiceConversations') || '[]');
    const userConversationIndex = conversations.findIndex((conv: Conversation) => conv.userId === user.username);
    
    if (userConversationIndex !== -1) {
      conversations[userConversationIndex].messages = [...messages, newUserMessage];
      conversations[userConversationIndex].lastMessage = newUserMessage.content;
      conversations[userConversationIndex].lastMessageTime = newUserMessage.timestamp;
      conversations[userConversationIndex].unreadCount = conversations[userConversationIndex].unreadCount + 1;
    } else {
      // 如果找不到对话，创建新的
      const newConversation: Conversation = {
        id: `conv-${Date.now()}`,
        userId: user.username,
        username: user.username,
        userAvatar: user.avatar || 'https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=user%20avatar%20placeholder&sign=7190b82f8840cf19dd8427ccfc6e55c9',
        messages: [...messages, newUserMessage],
        lastMessage: newUserMessage.content,
        lastMessageTime: newUserMessage.timestamp,
        unreadCount: 1
      };
      conversations.push(newConversation);
    }
    
    localStorage.setItem('customerServiceConversations', JSON.stringify(conversations));
    setInputMessage("");

    // 检查对话中的用户消息数量
    const userMessagesCount = [...messages, newUserMessage].filter(msg => msg.sender === "user").length;
    
    // 如果这是用户的第一条消息，检查管理员是否在线
    if (userMessagesCount === 1) {
      // 模拟客服回复 - 检查管理员是否在线
      setTimeout(() => {
        setIsTyping(true);

        setTimeout(() => {
          // 检查管理员是否在线
          const adminIsOnline = onlineAdmins > 0;
          
          let responseContent = "";
          if (adminIsOnline) {
            // 管理员在线，发送绿色消息
            responseContent = "客服已经收到了你的咨询，请耐心等待";
          } else {
            // 管理员不在线，发送红色消息
            const offlineResponses = [
              "客服这会不在线，请您留言，我们会尽快回复",
              "客服暂时离开，请您留下您的问题，我们看到后会第一时间回复",
              "当前客服不在线，请您将问题发送至邮箱3955944632@qq.com，我们会尽快处理"
            ];
            responseContent = offlineResponses[Math.floor(Math.random() * offlineResponses.length)];
          }

          const newSystemMessage: Message = {
            id: Date.now().toString(),
            content: responseContent,
            sender: "agent",
            timestamp: new Date()
          };

          // 更新本地消息列表
          setMessages(prev => [...prev, newSystemMessage]);
          
          // 更新localStorage
          if (userConversationIndex !== -1) {
            conversations[userConversationIndex].messages.push(newSystemMessage);
            conversations[userConversationIndex].lastMessage = newSystemMessage.content;
            conversations[userConversationIndex].lastMessageTime = newSystemMessage.timestamp;
          }
          
          localStorage.setItem('customerServiceConversations', JSON.stringify(conversations));
          setIsTyping(false);
        }, 1500);
      }, 500);
    } else if (userMessagesCount > 1 && userMessagesCount % (Math.floor(Math.random() * 3) + 3) === 0) {
      // 用户发送3-5条消息后，随机发送一条离线消息
         setTimeout(() => {
          setIsTyping(true);

          setTimeout(() => {
            // 再次检查管理员是否在线，避免状态过时
            const onlineAdminsData = localStorage.getItem('onlineAdmins');
            let adminIsOnline = false;
            
            if (onlineAdminsData) {
              const admins = JSON.parse(onlineAdminsData);
              const now = Date.now();
              // 过滤出5分钟内有活跃的管理员
              const activeAdmins = admins.filter((admin: any) => now - admin.lastActive < 5 * 60 * 1000);
              adminIsOnline = activeAdmins.length > 0;
            }
            
            let responseContent = "";
            
            if (adminIsOnline) {
              // 如果管理员在线，发送绿色消息
              responseContent = "客服已经收到了你的咨询，请耐心等待";
            } else {
              // 管理员不在线，发送红色消息
              const offlineResponses = [
                "客服这会不在线，请您留言，我们会尽快回复",
                "客服暂时离开，请您留下您的问题，我们看到后会第一时间回复",
                "当前客服不在线，请您将问题发送至邮箱3955944632@qq.com，我们会尽快处理"
              ];
              responseContent = offlineResponses[Math.floor(Math.random() * offlineResponses.length)];
            }

          const newSystemMessage: Message = {
            id: Date.now().toString(),
            content: responseContent,
            sender: "agent",
            timestamp: new Date()
          };

          // 更新本地消息列表
          setMessages(prev => [...prev, newSystemMessage]);
          
          // 更新localStorage
          if (userConversationIndex !== -1) {
            conversations[userConversationIndex].messages.push(newSystemMessage);
            conversations[userConversationIndex].lastMessage = newSystemMessage.content;
            conversations[userConversationIndex].lastMessageTime = newSystemMessage.timestamp;
          }
          
          localStorage.setItem('customerServiceConversations', JSON.stringify(conversations));
          setIsTyping(false);
        }, 1500);
      }, 500);
    }
  };

    const handleOverlayClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

  const formatTime = (date: Date | string) => {
    // 确保 date 是一个 Date 对象
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

    // 监听其他标签页的localStorage变化
    useEffect(() => {
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'customerServiceConversations' && currentUser.current()) {
                const user = currentUser.current();
                const conversations = JSON.parse(localStorage.getItem('customerServiceConversations') || '[]');
                const userConversation = conversations.find((conv: Conversation) => conv.userId === user.username);
                
                if (userConversation) {
                    setMessages(userConversation.messages);
                }
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    return (
        <AnimatePresence>
            {isOpen && <motion.div
                initial={{
                    opacity: 0
                }}
                animate={{
                    opacity: 1
                }}>
                <motion.div
                    className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                    style={{
                        minHeight: "100vh"
                    }}
                    onClick={handleOverlayClick}>
                    <motion.div
                        initial={{
                            scale: 0.9,
                            y: 20,
                            opacity: 0
                        }}
                        animate={{
                            scale: 1,
                            y: 0,
                            opacity: 1
                        }}
                        exit={{
                            scale: 0.9,
                            y: 20,
                            opacity: 0
                        }}
                        transition={{
                            type: "spring",
                            stiffness: 300,
                            damping: 30
                        }}
                        className="bg-gray-800 rounded-2xl border border-purple-900/30 shadow-xl shadow-purple-500/20 w-full max-w-2xl h-[80vh] max-h-[600px] overflow-hidden flex flex-col"
                        onClick={e => e.stopPropagation()}>
                        <div className="relative">
                            <div
                                className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 opacity-10 rounded-t-2xl"></div>
                            <div className="py-6 px-8 relative flex justify-between items-center">
                                <div className="flex items-center">
                                    <div
                                        className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-full p-2 mr-3">
                                        <i className="fa-solid fa-headset text-white"></i>
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-white">客服中心</h2>
                                        {onlineAdmins > 0 && (
                                            <div className="flex items-center text-xs text-green-500 mt-1">
                                                <span className="inline-block w-2 h-2 rounded-full bg-green-500 mr-1"></span>
                                                当前 {onlineAdmins} 名管理员在线
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <motion.button
                                    whileHover={{
                                        scale: 1.1,
                                        rotate: 90
                                    }}
                                    whileTap={{
                                        scale: 0.9
                                    }}
                                    onClick={onClose}
                                    className="text-gray-400 hover:text-white transition-colors">
                                    <i className="fa-solid fa-times"></i>
                                </motion.button>
                            </div>
                        </div>
                        
                        <div
                            className="flex-grow overflow-y-auto p-6 bg-gray-900/50"
                            style={{
                                scrollbarWidth: "thin",
                                scrollbarColor: "rgba(124, 58, 237, 0.5) transparent"
                            }}>
                            <div className="space-y-4">
                                {messages.map(message => <motion.div
                                    key={message.id}
                                    initial={{
                                        opacity: 0,
                                        y: 10
                                    }}
                                    animate={{
                                        opacity: 1,
                                        y: 0
                                    }}
                                    transition={{
                                        duration: 0.3
                                    }}
                                    className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
                                    {message.sender !== "user" && <div
                                        className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${message.sender === "system" ? "bg-blue-900/50" : "bg-purple-900/50"}`}>
                                        <i
                                            className={`fa-solid ${message.sender === "system" ? "fa-robot" : "fa-user-tie"} text-white`}></i>
                                    </div>}
                                    <div
                                        className={`max-w-[70%] ${message.sender === "user" || message.sender === "agent" ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white" : message.content.includes("客服已经收到了你的咨询，请耐心等待") ? "bg-green-700 text-white" : "bg-red-600 text-white"} p-4 rounded-2xl rounded-t-${message.sender === "user" ? "tr-none" : "tl-none"} relative`}>
                                        <p>{message.content}</p>
                                        <span className="absolute bottom-2 right-3 text-xs opacity-70">
                                            {formatTime(message.timestamp)}
                                        </span>
                                    </div>
                                    {message.sender === "user" && <div
                                        className="w-10 h-10 rounded-full overflow-hidden ml-3 border-2 border-purple-500">
                                        {currentUser.current()?.avatar ? <img
                                            src={currentUser.current().avatar}
                                            alt="Your avatar"
                                            className="w-full h-full object-cover" /> : <div className="w-full h-full bg-gray-600 flex items-center justify-center">
                                            <i className="fa-solid fa-user text-white"></i>
                                        </div>}
                                    </div>}
                                </motion.div>)}
                                
                                {isTyping && <motion.div
                                    initial={{
                                        opacity: 0
                                    }}
                                    animate={{
                                        opacity: 1
                                    }}
                                    className="flex justify-start">
                                    <div
                                        className="w-10 h-10 rounded-full bg-purple-900/50 flex items-center justify-center mr-3">
                                        <i className="fa-solid fa-user-tie text-white"></i>
                                    </div>
                                    <div className="bg-gray-700 p-4 rounded-2xl rounded-tl-none">
                                        <div className="flex space-x-2">
                                            <motion.div
                                                animate={{
                                                    y: [0, -5, 0]
                                                }}
                                                transition={{
                                                    repeat: Infinity,
                                                    duration: 0.8,
                                                    repeatDelay: 0.2
                                                }}
                                                className="w-2 h-2 rounded-full bg-purple-400" />
                                            <motion.div
                                                animate={{
                                                    y: [0, -5, 0]
                                                }}
                                                transition={{
                                                    repeat: Infinity,
                                                    duration: 0.8,
                                                    repeatDelay: 0.4
                                                }}
                                                className="w-2 h-2 rounded-full bg-purple-400" />
                                            <motion.div
                                                animate={{
                                                    y: [0, -5, 0]
                                                }}
                                                transition={{
                                                    repeat: Infinity,
                                                    duration: 0.8,
                                                    repeatDelay: 0.6
                                                }}
                                                className="w-2 h-2 rounded-full bg-purple-400" />
                                        </div>
                                    </div>
                                </motion.div>}
                                
                                <div ref={messagesEndRef} />
                            </div>
                        </div>
                        
                        <div className="p-4 border-t border-gray-700">
                            <form onSubmit={handleSendMessage} className="flex space-x-3">
                                <input
                                    type="text"
                                    value={inputMessage}
                                    onChange={e => setInputMessage(e.target.value)}
                                    placeholder="输入您的问题..."
                                    className="flex-grow px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    disabled={isTyping} />
                                <motion.button
                                    whileHover={{
                                        scale: 1.05
                                    }}
                                    whileTap={{
                                        scale: 0.95
                                    }}
                                    type="submit"
                                    disabled={isTyping || !inputMessage.trim()}
                                    className={`p-3 rounded-full ${isTyping || !inputMessage.trim() ? "bg-gray-700 text-gray-500 cursor-not-allowed" : "bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:shadow-lg hover:shadow-purple-500/20 transition-all"}`}>
                                    <i className="fa-solid fa-paper-plane"></i>
                                </motion.button>
                            </form>
                             <p
                                className="text-xs text-green-500 mt-2 text-center"
             style={{
                                    fontWeight: "normal",
                                    fontFamily: "\"Noto Sans SC\", sans-serif",
                                    fontStyle: "italic",
                                    fontSynthesisStyle: "auto"
                                }}>
                                如果长时间得不到回复，你也可以通过邮箱来留言您的问题我们回尽快处理！
                                <span 
                                    className="text-red-500 underline cursor-pointer"
                                    onClick={() => {
                                        navigator.clipboard.writeText('3955944632@qq.com').then(() => {
                                            toast.success('邮箱地址已复制到剪贴板');
                                        });
                                    }}
                                >
                                    3955944632@qq.com
                                </span>
                            </p>
                        </div>
                    </motion.div>
                </motion.div>
            </motion.div>}
        </AnimatePresence>
    );
};

export default CustomerServiceModal;