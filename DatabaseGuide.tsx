import React, { useState, useEffect } from 'react';
import NavMenu from '@/components/NavMenu';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { dbService, dbInitializer } from '@/mocks/dbService';

const DatabaseGuide: React.FC = () => {
  const [dbConfig, setDbConfig] = useState({
    host: '',
    port: 3306,
    user: '',
    password: '',
    database: 'fiverp_server'
  });
  const [connectionStatus, setConnectionStatus] = useState(dbService.getConnection().getConnectionStatus());
  const [showConnectionSteps, setShowConnectionSteps] = useState(false);
  const [showSchemaSteps, setShowSchemaSteps] = useState(false);
  const [showSyncSteps, setShowSyncSteps] = useState(false);
  const [schemaScript, setSchemaScript] = useState('');

  // 初始化时加载已保存的数据库配置和生成架构脚本
  useEffect(() => {
    const savedConfig = localStorage.getItem('databaseConfig');
    if (savedConfig) {
      try {
        setDbConfig(JSON.parse(savedConfig));
      } catch (error) {
        console.error('加载数据库配置失败:', error);
      }
    }

    // 生成数据库架构脚本
    const script = dbInitializer.exportSchemaScript();
    setSchemaScript(script);
  }, []);

  // 当配置更改时保存到localStorage
  useEffect(() => {
    localStorage.setItem('databaseConfig', JSON.stringify(dbConfig));
  }, [dbConfig]);

  // 处理配置变更
  const handleConfigChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setDbConfig(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) || 3306 : value
    }));
  };

  // 连接数据库
  const handleConnect = async () => {
    try {
      // 验证必填配置项
      if (!dbConfig.host || !dbConfig.user || !dbConfig.database) {
        toast.error('请填写完整的数据库连接信息');
        return;
      }
      
      // 保存配置
      dbService.getConnection().setConfig(dbConfig);
      
      // 尝试连接
      const success = await dbService.getConnection().connect();
      if (success) {
        toast.success('数据库连接成功');
        
        // 更新连接状态
        setConnectionStatus(dbService.getConnection().getConnectionStatus());
      } else {
        toast.error('数据库连接失败，请检查连接信息和服务器状态');
      }
    } catch (error) {
      toast.error('数据库连接出错: ' + (error as Error).message);
    }
  };

  // 断开数据库连接
  const handleDisconnect = () => {
    dbService.getConnection().disconnect();
    setConnectionStatus(dbService.getConnection().getConnectionStatus());
    toast.info('数据库连接已断开');
  };

  // 立即同步数据
  const handleSyncNow = async () => {
    try {
      // 检查是否连接到数据库
      const connectionStatus = dbService.getConnection().getConnectionStatus();
      if (!connectionStatus.connected) {
        toast.warning('请先连接数据库再进行同步');
        return;
      }
      
      toast.info('正在同步数据，请稍候...');
      
      // 显示更详细的同步过程
      toast.info('正在准备同步数据...');
      const users = dbService.getUsers();
      const products = dbService.getProducts();
      const orders = dbService.getOrders();
      const cdks = dbService.getCDKs();
      
      // 显示要同步的数据量
      toast.info(`将同步 ${users.length} 个用户, ${products.length} 个商品, ${orders.length} 个订单, ${cdks.length} 个CDK数据`);
      
      // 执行完整的数据同步
      const success = await dbService.syncData();
      
      if (success) {
        toast.success('数据同步成功');
        // 更新页面上的最后同步时间
        setConnectionStatus(dbService.getConnection().getConnectionStatus());
        
        // 提示用户查看数据
        if (connectionStatus.isRealConnection) {
          toast.info('系统已成功将所有数据同步到数据库，请在HeidiSQL中查看验证');
        } else {
          toast.info('系统已成功将数据同步到本地存储');
        }
      } else {
        toast.error('数据同步失败，请检查连接状态');
      }
    } catch (error) {
      console.error('数据同步出错:', error);
      toast.error('数据同步出错: ' + (error as Error).message);
    }
  };

  // 复制架构脚本到剪贴板
  const copySchemaScript = () => {
    navigator.clipboard.writeText(schemaScript).then(() => {
      toast.success('数据库架构脚本已复制到剪贴板');
    });
  };

    // 下载架构脚本文件
   const downloadSchemaScript = () => {
     try {
       const blob = new Blob([schemaScript], { type: 'text/sql' });
       const url = URL.createObjectURL(blob);
       const link = document.createElement('a');
       link.href = url;
       link.download = 'fiverp_server.sql';
       document.body.appendChild(link);
       
       // 模拟点击下载
       const event = new MouseEvent('click');
       link.dispatchEvent(event);
       
       // 延迟移除链接以确保下载完成
       setTimeout(() => {
         document.body.removeChild(link);
         URL.revokeObjectURL(url);
       }, 100);
       
       toast.success('数据库架构脚本已下载到您的设备下载文件夹中');
     } catch (error) {
       console.error('下载脚本失败:', error);
       toast.error('下载脚本失败，请稍后重试');
     }
   };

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
            <h1 className="text-3xl font-bold mb-2">HeidiSQL数据库对接指南</h1>
            <p className="text-gray-400">本指南将帮助您配置和连接到HeidiSQL管理的MySQL/MariaDB数据库</p>
          </div>

          {/* 数据库连接状态指示器 */}
          <motion.div
            className="mb-8 p-4 bg-gray-800 rounded-xl border border-gray-700"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <span className={`inline-block w-3 h-3 rounded-full ${
                  connectionStatus.connected 
                    ? 'bg-green-500' 
                    : 'bg-red-500'
                } mr-2`}></span>
                <span className="text-white">
                  {connectionStatus.connected 
                    ? `数据库已连接 (${connectionStatus.isRealConnection ? '真实数据库' : '模拟模式'})` 
                    : '数据库未连接'}
                </span>
              </div>
              {connectionStatus.connected && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSyncNow}
                  className="px-4 py-1 bg-green-700 text-white text-sm rounded-full"
                >
                  <i className="fa-solid fa-sync-alt mr-1"></i> 立即同步数据
                </motion.button>
              )}
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* 左侧：配置指南 */}
            <motion.div
              className="lg:col-span-1 space-y-6"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              {/* 数据库连接配置 */}
              <div className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-blue-900/30 shadow-lg">
                <h2 className="text-xl font-bold mb-4 flex items-center">
                  <i className="fa-solid fa-database text-blue-400 mr-2"></i>
                  数据库连接配置
                </h2>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="db-host" className="block text-sm font-medium text-gray-300 mb-1">
                      主机地址
                    </label>
                    <input
                      type="text"
                      id="db-host"
                      name="host"
                      value={dbConfig.host}
                      onChange={handleConfigChange}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="localhost 或 IP地址"
                    />
                  </div>
                  <div>
                    <label htmlFor="db-port" className="block text-sm font-medium text-gray-300 mb-1">
                      端口
                    </label>
                    <input
                      type="number"
                      id="db-port"
                      name="port"
                      value={dbConfig.port}
                      onChange={handleConfigChange}
                      min="1"
                      max="65535"
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="3306"
                    />
                  </div>
                  <div>
                    <label htmlFor="db-user" className="block text-sm font-medium text-gray-300 mb-1">
                      用户名
                    </label>
                    <input
                      type="text"
                      id="db-user"
                      name="user"
                      value={dbConfig.user}
                      onChange={handleConfigChange}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="root"
                    />
                  </div>
                  <div>
                    <label htmlFor="db-password" className="block text-sm font-medium text-gray-300 mb-1">
                      密码
                    </label>
                    <input
                      type="password"
                      id="db-password"
                      name="password"
                      value={dbConfig.password}
                      onChange={handleConfigChange}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="数据库密码"
                    />
                  </div>
                  <div>
                    <label htmlFor="db-database" className="block text-sm font-medium text-gray-300 mb-1">
                      数据库名称
                    </label>
                    <input
                      type="text"
                      id="db-database"
                      name="database"
                      value={dbConfig.database}
                      onChange={handleConfigChange}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="fiverp_server"
                    />
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleConnect}
                    disabled={!dbConfig.host || !dbConfig.user || !dbConfig.database}
                    className={`w-full py-2.5 ${
                      !dbConfig.host || !dbConfig.user || !dbConfig.database
                        ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                    } font-medium rounded-lg`}
                  >
                    {connectionStatus.connected ? '重新连接' : '连接数据库'}
                  </motion.button>
                  {connectionStatus.connected && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleDisconnect}
                      className="w-full py-2.5 bg-red-600 text-white font-medium rounded-lg mt-2"
                    >
                      断开连接
                    </motion.button>
                  )}
                </div>
              </div>

              {/* 步骤指南 */}
              <div className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-blue-900/30 shadow-lg">
                <h2 className="text-xl font-bold mb-4 flex items-center">
                  <i className="fa-solid fa-list-check text-blue-400 mr-2"></i>
                  对接步骤指南
                </h2>
                <div className="space-y-4">
                  <div>
                    <button
                      onClick={() => setShowConnectionSteps(!showConnectionSteps)}
                      className="w-full flex items-center justify-between text-left p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      <span className="font-medium">步骤 1: 配置HeidiSQL连接</span>
                      <i className={`fa-solid ${showConnectionSteps ? 'fa-chevron-down' : 'fa-chevron-right'}`}></i>
                    </button>
                    {showConnectionSteps && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-2 pl-4 border-l-2 border-blue-500 space-y-2 text-sm text-gray-300"
                      >
                        <p>1. 打开HeidiSQL软件</p>
                        <p>2. 点击"新建"按钮创建新连接</p>
                        <p>3. 输入连接名称（如：FIVEM-RP）</p>
                        <p>4. 输入主机地址、用户名、密码和端口</p>
                        <p>5. 点击"打开"按钮连接到数据库服务器</p>
                      </motion.div>
                    )}
                  </div>
                  
                  <div>
                    <button
                      onClick={() => setShowSchemaSteps(!showSchemaSteps)}
                      className="w-full flex items-center justify-between text-left p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      <span className="font-medium">步骤 2: 创建数据库架构</span>
                      <i className={`fa-solid ${showSchemaSteps ? 'fa-chevron-down' : 'fa-chevron-right'}`}></i>
                    </button>
                    {showSchemaSteps && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-2 pl-4 border-l-2 border-blue-500 space-y-2 text-sm text-gray-300"
                      >
                        <p>1. 在HeidiSQL中连接到数据库服务器</p>
                        <p>2. 右键点击左侧面板中的数据库服务器，选择"创建新数据库"</p>
                        <p>3. 输入数据库名称：fiverp_server</p>
                        <p>4. 选择合适的字符集和排序规则（建议：utf8mb4和utf8mb4_unicode_ci）</p>
                        <p>5. 点击"确定"创建数据库</p>
                        <p>6. 选择刚创建的数据库，然后点击"查询"选项卡</p>
                        <p>7. 复制右侧生成的SQL架构脚本并粘贴到查询编辑器</p>
                        <p>8. 点击"运行"按钮执行脚本，创建所有必要的表结构</p>
                      </motion.div>
                    )}
                  </div>
                  
                  <div>
                    <button
                      onClick={() => setShowSyncSteps(!showSyncSteps)}
                      className="w-full flex items-center justify-between text-left p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      <span className="font-medium">步骤 3: 连接并同步数据</span>
                      <i className={`fa-solid ${showSyncSteps ? 'fa-chevron-down' : 'fa-chevron-right'}`}></i>
                    </button>
                    {showSyncSteps && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-2 pl-4 border-l-2 border-blue-500 space-y-2 text-sm text-gray-300"
                      >
                        <p>1. 在本页面填写数据库连接信息</p>
                        <p>2. 点击"连接数据库"按钮</p>
                        <p>3. 连接成功后，系统会自动初始化数据库架构</p>
                        <p>4. 点击"立即同步数据"按钮开始同步本地数据到数据库</p>
                        <p>5. 系统会定期自动同步数据（每30秒一次）</p>
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* 右侧：架构脚本和注意事项 */}
            <motion.div
              className="lg:col-span-2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              {/* 数据库架构脚本 */}
              <div className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-blue-900/30 shadow-lg mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold flex items-center">
                    <i className="fa-solid fa-code text-blue-400 mr-2"></i>
                    数据库架构脚本
                  </h2>
                  <div className="flex space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={copySchemaScript}
                      className="px-3 py-1 bg-gray-700 text-white text-sm rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      <i className="fa-solid fa-copy mr-1"></i> 复制
                    </motion.button>
                     <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={downloadSchemaScript}
                        className="px-3 py-1 bg-blue-700 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors flex items-center"
                      >
                        <i className="fa-solid fa-download mr-1"></i> 
                        下载 fiverp_server.sql
                      </motion.button>
                  </div>
                </div>
                <div className="relative">
                  <pre className="bg-gray-900 p-4 rounded-lg overflow-x-auto text-xs md:text-sm text-gray-300 max-h-[400px]">
                    <code>{schemaScript}</code>
                  </pre>
                  <div className="absolute top-2 right-2">
                    <span className="bg-gray-700 text-xs text-gray-300 px-2 py-1 rounded">SQL</span>
                  </div>
                </div>
              </div>

              {/* 注意事项 */}
              <div className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-blue-900/30 shadow-lg">
                <h2 className="text-xl font-bold mb-4 flex items-center">
                  <i className="fa-solid fa-circle-exclamation text-yellow-400 mr-2"></i>
                  注意事项
                </h2>
                <div className="space-y-4">
                  <div className="flex">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-yellow-900/50 flex items-center justify-center text-yellow-400 mr-3 mt-0.5">
                      <i className="fa-solid fa-circle-exclamation text-sm"></i>
                    </div>
                    <p className="text-gray-300">
                      请确保您的MySQL/MariaDB服务器允许远程连接，并已配置正确的防火墙规则。
                    </p>
                  </div>
                  
                  <div className="flex">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-yellow-900/50 flex items-center justify-center text-yellow-400 mr-3 mt-0.5">
                      <i className="fa-solid fa-circle-exclamation text-sm"></i>
                    </div>
                    <p className="text-gray-300">
                      在生产环境中，建议使用专用的数据库账户，避免使用root账户，并为账户设置强密码。
                    </p>
                  </div>
                  
                  <div className="flex">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-yellow-900/50 flex items-center justify-center text-yellow-400 mr-3 mt-0.5">
                      <i className="fa-solid fa-circle-exclamation text-sm"></i>
                    </div>
                    <p className="text-gray-300">
                      首次连接时，系统会自动执行架构脚本创建必要的表结构，请确保您有足够的权限。
                    </p>
                  </div>
                  
                  <div className="flex">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-yellow-900/50 flex items-center justify-center text-yellow-400 mr-3 mt-0.5">
                      <i className="fa-solid fa-circle-exclamation text-sm"></i>
                    </div>
                       <p className="text-gray-300">
                         系统会定期自动同步数据，但您也可以手动点击"立即同步数据"按钮进行同步。
                         <br/><strong className="text-yellow-400">注意：</strong>在模拟环境中，数据同步功能仅模拟操作流程，不会实际写入大量数据到数据库。
                         <br/><strong className="text-blue-400">SQL文件下载：</strong>点击右侧"下载 fiverp_server.sql"按钮，文件将自动保存到您的设备下载文件夹中。
                       </p>
                  </div>
                  
                  <div className="flex">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-yellow-900/50 flex items-center justify-center text-yellow-400 mr-3 mt-0.5">
                      <i className="fa-solid fa-circle-exclamation text-sm"></i>
                    </div>
                    <p className="text-gray-300">
                      默认管理员账号：<strong>username: admin, password: xiaochai198788</strong>，请在首次登录后修改密码。
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* 页脚 */}
      <footer className="bg-gray-900 border-t border-gray-800 mt-12">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-gray-500 text-sm">
            <p>© 2025 FIVEM-XC Role Play服务器. 所有赞助收入将用于服务器维护和更新。</p>
            <p className="mt-2">通过赞助，您可以获得更好的游戏体验，但不会破坏游戏平衡性。</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default DatabaseGuide;