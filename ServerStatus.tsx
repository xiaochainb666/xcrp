import React, { useState, useEffect } from 'react';
import { getServerStatus } from '@/mocks/serverData';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface ServerStatusProps {
  className?: string;
}

const ServerStatus: React.FC<ServerStatusProps> = ({ className }) => {
  const [serverInfo, setServerInfo] = useState(getServerStatus());

  // 获取服务器状态的文本描述
  const getStatusText = (status: string) => {
    switch (status) {
      case 'online':
        return '在线';
      case 'offline':
        return '离线';
      case 'maintenance':
        return '维护中';
      default:
        return '未知';
    }
  };

  // 获取服务器状态的颜色类
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-green-500';
      case 'offline':
        return 'bg-red-500';
      case 'maintenance':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const progressPercentage = (serverInfo.onlinePlayers / serverInfo.maxPlayers) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-purple-900/30 shadow-lg shadow-purple-900/20 ${className}`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white flex items-center">
          <i className="fa-solid fa-server mr-2 text-purple-400"></i>
          服务器状态
        </h3>
        <div className="flex items-center">
          <span className={`inline-block w-3 h-3 rounded-full ${getStatusColor(serverInfo.status)} mr-2`}></span>
          <span className="text-sm font-medium text-gray-300">{getStatusText(serverInfo.status)}</span>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-300">服务器名称</span>
            <span className="text-white font-medium">XC Role Play</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-300">当前在线</span>
            <span className="text-white font-medium">{serverInfo.onlinePlayers}/{serverInfo.maxPlayers}</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
            ></motion.div>
          </div>
        </div>

        <div className="flex justify-between text-sm">
          <div>
            <span className="text-gray-300">服务器IP</span>
            <p className="text-white font-mono">111.170.174.27</p>
          </div>
          <div className="text-right">
            <span className="text-gray-300">运行时长</span>
            <p className="text-white">14天16小时</p>
          </div>
        </div>
      </div>

      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.98 }}
        className="w-full mt-6 py-2 px-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all shadow-md hover:shadow-purple-500/20 flex items-center justify-center"
        onClick={() => {
          navigator.clipboard.writeText('connect lk7rej').then(() => {
            toast.success('直连码已复制到你的剪切板了！');
          });
        }}
      >
        <i className="fa-solid fa-play mr-2"></i> 连接服务器
      </motion.button>
    </motion.div>
  );
};

export default ServerStatus;