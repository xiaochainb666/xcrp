import React, { useState, useEffect } from 'react';
import NavMenu from '@/components/NavMenu';
import { motion } from 'framer-motion';

const DeployGuide: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string>('quick-start');
  const [isVisible, setIsVisible] = useState<boolean>(true); // 默认设置为true，确保内容立即可见
  const [activeTab, setActiveTab] = useState<'btpanel' | 'netlify'>('btpanel');

  useEffect(() => {
    // 确保组件在任何情况下都能正确显示
    setIsVisible(true);
  }, []);

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // 复制命令到剪贴板
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      // 添加一个短暂的提示
      const tempElement = document.createElement('div');
      tempElement.textContent = '已复制到剪贴板';
      tempElement.className = 'fixed bottom-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg z-50';
      document.body.appendChild(tempElement);
      setTimeout(() => {
        document.body.removeChild(tempElement);
      }, 2000);
    }).catch(err => {
      console.error('复制失败:', err);
    });
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <NavMenu />
      
      <div className="container mx-auto px-4 py-8 flex-grow">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }} // 强制显示内容，不依赖isVisible状态
          transition={{ duration: 0.5 }}
        >
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">网站部署指南</h1>
            <p className="text-gray-400">本指南将帮助您快速部署FIVEM-RP服务器赞助平台</p>
          </div>

          {/* 部署方式选择选项卡 */}
          <div className="mb-8">
            <div className="flex rounded-lg overflow-hidden border border-gray-700">
              <button
                className={`flex-1 py-3 px-4 text-center font-medium transition-colors ${
                  activeTab === 'btpanel' 
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white' 
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
                onClick={() => setActiveTab('btpanel')}
              >
                宝塔面板部署
              </button>
              <button
                className={`flex-1 py-3 px-4 text-center font-medium transition-colors ${
                  activeTab === 'netlify' 
                    ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white' 
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
                onClick={() => setActiveTab('netlify')}
              >
                Netlify部署
              </button>
            </div>
          </div>

         {/* 侧边导航栏 */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="lg:col-span-1"
            >
              <div className="bg-gray-800 rounded-xl p-5 border border-gray-700 sticky top-24">
                 {/* 快速部署按钮 */}
                 <motion.button
                   whileHover={{ scale: 1.03 }}
                   whileTap={{ scale: 0.97 }}
                   onClick={() => scrollToSection('quick-start')}
                   className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-lg mb-6 flex items-center justify-center"
                 >
                   <i className="fa-solid fa-bolt mr-2"></i>
                   快速开始部署
                 </motion.button>
                <h2 className="text-xl font-bold mb-4">目录</h2>
                <nav className="space-y-1">
                  {activeTab === 'btpanel' ? (
                    <>
                      <div 
                        className={`p-2 rounded-lg cursor-pointer transition-colors ${activeSection === 'preparation' ? 'bg-purple-900/30 text-purple-400' : 'text-gray-300 hover:bg-gray-700'}`}
                        onClick={() => scrollToSection('preparation')}
                      >
                        1. 准备工作
                      </div>
                      <div 
                        className={`p-2 rounded-lg cursor-pointer transition-colors ${activeSection === 'create-site' ? 'bg-purple-900/30 text-purple-400' : 'text-gray-300 hover:bg-gray-700'}`}
                        onClick={() => scrollToSection('create-site')}
                      >
                        2. 创建站点
                      </div>
                      <div 
                        className={`p-2 rounded-lg cursor-pointer transition-colors ${activeSection === 'upload-files' ? 'bg-purple-900/30 text-purple-400' : 'text-gray-300 hover:bg-gray-700'}`}
                        onClick={() => scrollToSection('upload-files')}
                      >
                        3. 上传项目文件
                      </div>
                      <div 
                        className={`p-2 rounded-lg cursor-pointer transition-colors ${activeSection === 'install-node' ? 'bg-purple-900/30 text-purple-400' : 'text-gray-300 hover:bg-gray-700'}`}
                        onClick={() => scrollToSection('install-node')}
                      >
                        4. 安装Node.js环境
                      </div>
                      <div 
                        className={`p-2 rounded-lg cursor-pointer transition-colors ${activeSection === 'install-deps' ? 'bg-purple-900/30 text-purple-400' : 'text-gray-300 hover:bg-gray-700'}`}
                        onClick={() => scrollToSection('install-deps')}
                      >
                        5. 安装依赖并构建项目
                      </div>
                      <div 
                        className={`p-2 rounded-lg cursor-pointer transition-colors ${activeSection === 'configure-nginx' ? 'bg-purple-900/30 text-purple-400' : 'text-gray-300 hover:bg-gray-700'}`}
                        onClick={() => scrollToSection('configure-nginx')}
                      >
                        6. 配置Nginx
                      </div>
                      <div 
                        className={`p-2 rounded-lg cursor-pointer transition-colors ${activeSection === 'setup-database' ? 'bg-purple-900/30 text-purple-400' : 'text-gray-300 hover:bg-gray-700'}`}
                        onClick={() => scrollToSection('setup-database')}
                      >
                        7. 配置数据库（可选）
                      </div>
                      <div 
                        className={`p-2 rounded-lg cursor-pointer transition-colors ${activeSection === 'test-access' ? 'bg-purple-900/30 text-purple-400' : 'text-gray-300 hover:bg-gray-700'}`}
                        onClick={() => scrollToSection('test-access')}
                      >
                        8. 测试访问
                      </div>
                    </>
                  ) : (
                    <>
                    <div 
                        className={`p-2 rounded-lg cursor-pointer transition-colors ${activeSection === 'netlify-preparation' ? 'bg-green-900/30 text-green-400' : 'text-gray-300 hover:bg-gray-700'}`}
                        onClick={() => scrollToSection('netlify-preparation')}
                      >
                        1. 准备工作
                      </div>
                      <div 
                        className={`p-2 rounded-lg cursor-pointer transition-colors ${activeSection === 'github-repo' ? 'bg-green-900/30 text-green-400' : 'text-gray-300 hover:bg-gray-700'}`}
                        onClick={() => scrollToSection('github-repo')}
                      >
                        2. 创建GitHub仓库
                      </div>
                      <div 
                        className={`p-2 rounded-lg cursor-pointer transition-colors ${activeSection === 'netlify-deploy' ? 'bg-green-900/30 text-green-400' : 'text-gray-300 hover:bg-gray-700'}`}
                        onClick={() => scrollToSection('netlify-deploy')}
                      >
                        3. Netlify部署
                      </div>
                      <div 
                        className={`p-2 rounded-lg cursor-pointer transition-colors ${activeSection === 'netlify-database' ? 'bg-green-900/30 text-green-400' : 'text-gray-300 hover:bg-gray-700'}`}
                        onClick={() => scrollToSection('netlify-database')}
                      >
                        4. 数据库配置
                      </div>
                      <div 
                        className={`p-2 rounded-lg cursor-pointer transition-colors ${activeSection === 'netlify-custom-domain' ? 'bg-green-900/30 text-green-400' : 'text-gray-300 hover:bg-gray-700'}`}
                        onClick={() => scrollToSection('netlify-custom-domain')}
                      >
                        5. 自定义域名（可选）
                      </div>
                      <div 
                        className={`p-2 rounded-lg cursor-pointer transition-colors ${activeSection === 'netlify-env' ? 'bg-green-900/30 text-green-400' : 'text-gray-300 hover:bg-gray-700'}`}
                        onClick={() => scrollToSection('netlify-env')}
                      >
                        6. 环境变量配置
                      </div>
                      <div 
                        className={`p-2 rounded-lg cursor-pointer transition-colors ${activeSection === 'netlify-verify' ? 'bg-green-900/30 text-green-400' : 'text-gray-300 hover:bg-gray-700'}`}
                        onClick={() => scrollToSection('netlify-verify')}
                      >
                        7. 验证部署
                      </div>
                      <div 
                        className={`p-2 rounded-lg cursor-pointer transition-colors ${activeSection === 'no-public-ip' ? 'bg-green-900/30 text-green-400' : 'text-gray-300 hover:bg-gray-700'}`}
                        onClick={() => scrollToSection('no-public-ip')}
                      >
                        8. 没有公网IP的解决方案
                      </div>
                    </>
                  )}
                  <div 
                    className={`p-2 rounded-lg cursor-pointer transition-colors ${activeSection === 'faq' ? 'bg-purple-900/30 text-purple-400' : 'text-gray-300 hover:bg-gray-700'}`}
                    onClick={() => scrollToSection('faq')}
                  >
                    常见问题
                  </div>
                </nav>
              </div>
            </motion.div>

            {/* 主要内容区域 */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="lg:col-span-3 space-y-8"
            >
               {/* 快速开始部署 */}
              <div id="quick-start" className="bg-gray-800 rounded-xl p-6 border border-green-900/30 mb-8">
                <div className="flex items-center mb-4">
                  <div className="bg-green-900/50 rounded-full p-3 mr-4">
                    <i className="fa-solid fa-bolt text-xl text-green-400"></i>
                  </div>
                  <h2 className="text-2xl font-bold">快速开始部署</h2>
                </div>
                <div className="space-y-4 text-gray-300">
                  {activeTab === 'btpanel' ? (
                    <>
                      <p className="font-semibold text-green-400">宝塔面板最简部署步骤（5分钟完成）：</p>
                      <ol className="list-decimal pl-6 space-y-3">
                        <li>在宝塔面板中创建一个纯静态站点</li>
                        <li>上传项目文件并解压到站点目录</li>
                        <li>安装Node.js环境（推荐16.x或更高版本）</li>
                        <li>在终端中运行 <code className="bg-gray-700 px-2 py-1 rounded">npm install && npm run build</code></li>
                        <li>修改Nginx配置，将root指向dist目录</li>
                      </ol>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold text-green-400">Netlify最简部署步骤（5分钟完成）：</p>
                      <ol className="list-decimal pl-6 space-y-3">
                        <li>将项目代码上传到GitHub仓库</li>
                        <li>登录Netlify账号，点击"New site from Git"</li>
                        <li>选择您的GitHub仓库</li>
                        <li>设置构建命令为 <code className="bg-gray-700 px-2 py-1 rounded">npm run build</code>，发布目录为 <code className="bg-gray-700 px-2 py-1 rounded">dist</code></li>
                        <li>点击"Deploy site"开始部署</li>
                        <li>配置环境变量连接到数据库</li>
                      </ol>
                    </>
                  )}
                  <p className="text-yellow-400 mt-4"><i className="fa-solid fa-circle-info mr-2"></i> 完成以上步骤后，您的网站应该已经可以正常访问了！</p>
                </div>
              </div>
              
              {activeTab === 'btpanel' ? (
                <>
                  {/* 准备工作 - 宝塔面板 */}
                  <div id="preparation" className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center mb-4">
                      <div className="bg-purple-900/50 rounded-full p-3 mr-4">
                        <i className="fa-solid fa-list-check text-xl text-purple-400"></i>
                      </div>
                      <h2 className="text-2xl font-bold">1. 准备工作</h2>
                    </div>
                    <div className="space-y-4 text-gray-300">
                      <p>在开始部署之前，请确保您已经完成以下准备工作：</p>
                      <ul className="list-disc pl-6 space-y-2">
                        <li>已购买并设置好域名（可选，也可以使用IP地址访问）</li>
                        <li>已在服务器上安装宝塔面板</li>
                        <li>服务器至少有1GB内存和1核CPU</li>
                        <li>服务器已开放80和443端口（如果使用HTTPS）</li>
                      </ul>
                      <p className="text-yellow-400"><i className="fa-solid fa-circle-info mr-2"></i> 如果您还没有安装宝塔面板，可以访问<a href="https://www.bt.cn" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">宝塔官网</a>获取安装脚本。</p>
                    </div>
                  </div>

                  {/* 创建站点 - 宝塔面板 */}
                  <div id="create-site" className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center mb-4">
                      <div className="bg-blue-900/50 rounded-full p-3 mr-4">
                        <i className="fa-solid fa-server text-xl text-blue-400"></i>
                      </div>
                      <h2 className="text-2xl font-bold">2. 创建站点</h2>
                    </div>
                    <div className="space-y-4 text-gray-300">
                      <p>登录宝塔面板后，按照以下步骤创建站点：</p>
                      <ol className="list-decimal pl-6 space-y-3">
                        <li>点击左侧菜单的「网站」</li>
                        <li>点击「添加站点」按钮</li>
                        <li>填写域名（如果有的话），如果没有域名可以使用IP地址</li>
                        <li>设置网站根目录，建议为 <code className="bg-gray-700 px-2 py-1 rounded">/www/wwwroot/fiverp</code></li>
                        <li>选择PHP版本为「纯静态」（因为这是一个前端项目）</li>
                        <li>点击「提交」按钮创建站点</li>
                      </ol>
                      <div className="bg-gray-900/50 rounded-lg p-4 border border-blue-900/30">
                        <h3 className="text-lg font-semibold text-blue-400 mb-2">提示</h3>
                        <p>请记住您设置的网站根目录路径，后续步骤会用到。</p>
                      </div>
                    </div>
                  </div>

                  {/* 上传项目文件 - 宝塔面板 */}
                  <div id="upload-files" className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center mb-4">
                      <div className="bg-green-900/50 rounded-full p-3 mr-4">
                        <i className="fa-solid fa-upload text-xl text-green-400"></i>
                      </div>
                      <h2 className="text-2xl font-bold">3. 上传项目文件</h2>
                    </div>
                    <div className="space-y-4 text-gray-300">
                      <p>有两种方式可以上传项目文件：</p>
                      
                      <h3 className="text-xl font-medium text-white mt-6 mb-3">方法一：通过宝塔面板上传</h3>
                      <ol className="list-decimal pl-6 space-y-3">
                        <li>在本地将项目打包为ZIP文件</li>
                        <li>在宝塔面板中，点击左侧菜单的「文件」</li>
                        <li>导航到您创建的网站根目录</li>
                        <li>点击「上传」按钮，选择您的ZIP文件</li>
                        <li>上传完成后，右键点击ZIP文件，选择「解压」</li>
                      </ol>
                      
                      <h3 className="text-xl font-medium text-white mt-6 mb-3">方法二：通过Git克隆（推荐）</h3>
                      <ol className="list-decimal pl-6 space-y-3">
                        <li>确保您的项目已上传到GitHub、GitLab等代码托管平台</li>
                        <li>在宝塔面板中，点击左侧菜单的「网站」</li>
                        <li>找到您创建的站点，点击「设置」</li>
                        <li>点击「Git」选项卡</li>
                        <li>填写仓库地址，设置分支，点击「克隆」</li>
                      </ol>
                    </div>
                  </div>

                  {/* 安装Node.js环境 - 宝塔面板 */}
                  <div id="install-node" className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center mb-4">
                      <div className="bg-yellow-900/50 rounded-full p-3 mr-4">
                        <i className="fa-brands fa-node-js text-xl text-yellow-400"></i>
                      </div>
                      <h2 className="text-2xl font-bold">4. 安装Node.js环境</h2>
                    </div>
                    <div className="space-y-4 text-gray-300">
                      <p>由于这是一个React+TypeScript项目，需要Node.js环境来构建：</p>
                      <ol className="list-decimal pl-6 space-y-3">
                        <li>在宝塔面板中，点击左侧菜单的「软件商店」</li>
                        <li>搜索「Node.js」</li>
                        <li>选择一个稳定版本（推荐Node.js 16.x或更高版本），点击「安装」</li>
                        <li>安装完成后，可以通过SSH或宝塔的终端验证安装是否成功</li>
                      </ol>
                      <div className="bg-gray-900/50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold text-white mb-2">验证Node.js安装</h3>
                        <div className="flex items-center justify-between bg-gray-700 p-3 rounded-lg">
                          <code>node -v && npm -v</code>
                          <button 
                            onClick={() => copyToClipboard('node -v && npm -v')}
                            className="bg-gray-600 hover:bg-gray-500 px-3 py-1 rounded text-sm"
                          >
                            复制
                          </button>
                        </div>
                        <p className="mt-2 text-sm text-gray-400">在终端中运行上面的命令，如果显示版本号，则表示安装成功。</p>
                      </div>
                    </div>
                  </div>

                  {/* 安装依赖并构建项目 - 宝塔面板 */}
                  <div id="install-deps" className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center mb-4">
                      <div className="bg-red-900/50 rounded-full p-3 mr-4">
                        <i className="fa-solid fa-cogs text-xl text-red-400"></i>
                      </div>
                      <h2 className="text-2xl font-bold">5. 安装依赖并构建项目</h2>
                    </div>
                    <div className="space-y-4 text-gray-300">
                      <p>现在需要安装项目依赖并构建项目：</p>
                      <ol className="list-decimal pl-6 space-y-3">
                        <li>在宝塔面板中，点击左侧菜单的「网站」</li>
                        <li>找到您创建的站点，点击「设置」</li>
                        <li>点击「终端」选项卡</li>
                        <li>在终端中，首先导航到项目根目录：</li>
                      </ol>
                      
                      <div className="bg-gray-900/50 rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between bg-gray-700 p-3 rounded-lg">
                          <code>cd /www/wwwroot/fiverp</code>
                          <button 
                            onClick={() => copyToClipboard('cd /www/wwwroot/fiverp')}
                            className="bg-gray-600 hover:bg-gray-500 px-3 py-1 rounded text-sm"
                          >
                            复制
                          </button>
                        </div>
                        
                        <p className="text-sm text-gray-400">然后安装依赖：</p>
                        
                        <div className="flex items-center justify-between bg-gray-700 p-3 rounded-lg">
                          <code>npm install</code>
                          <button 
                            onClick={() => copyToClipboard('npm install')}
                            className="bg-gray-600 hover:bg-gray-500 px-3 py-1 rounded text-sm"
                          >
                            复制
                          </button>
                        </div>
                        
                        <p className="text-sm text-gray-400">如果npm安装较慢，可以尝试使用pnpm（如果已安装）：</p>
                        
                        <div className="flex items-center justify-between bg-gray-700 p-3 rounded-lg">
                          <code>pnpm install</code>
                          <button 
                            onClick={() => copyToClipboard('pnpm install')}
                            className="bg-gray-600 hover:bg-gray-500 px-3 py-1 rounded text-sm"
                          >
                            复制
                          </button>
                        </div>
                        
                        <p className="text-sm text-gray-400">依赖安装完成后，构建项目：</p>
                        
                        <div className="flex items-center justify-between bg-gray-700 p-3 rounded-lg">
                          <code>npm run build</code>
                          <button 
                            onClick={() => copyToClipboard('npm run build')}
                            className="bg-gray-600 hover:bg-gray-500 px-3 py-1 rounded text-sm"
                          >
                            复制
                          </button>
                        </div>
                      </div>
                      
                      <p className="text-green-400 mt-4">
                        <i className="fa-solid fa-check-circle mr-2"></i> 构建成功后，项目会在根目录生成一个 <code className="bg-gray-700 px-2 py-1 rounded">dist</code> 文件夹，包含所有静态文件。
                      </p>
                    </div>
                  </div>

                  {/* 配置Nginx - 宝塔面板 */}
                  <div id="configure-nginx" className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center mb-4">
                      <div className="bg-indigo-900/50 rounded-full p-3 mr-4">
                        <i className="fa-solid fa-globe text-xl text-indigo-400"></i>
                      </div>
                      <h2 className="text-2xl font-bold">6. 配置Nginx</h2>
                    </div>
                    <div className="space-y-4 text-gray-300">
                      <p>需要配置Nginx，让它指向我们构建好的静态文件：</p>
                      <ol className="list-decimal pl-6 space-y-3">
                        <li>在宝塔面板中，点击左侧菜单的「网站」</li>
                        <li>找到您创建的站点，点击「设置」</li>
                        <li>点击「配置文件」选项卡</li>
                        <li>在配置文件中，找到 <code className="bg-gray-700 px-2 py-1 rounded">root</code> 指令，将其修改为指向构建后的dist目录：</li>
                      </ol>
                      
                      <div className="bg-gray-900/50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold text-white mb-2">Nginx配置示例</h3>
                        <pre className="bg-gray-700 p-4 rounded-lg overflow-x-auto">
                          <code>{`server {
  listen 80;
  server_name yourdomain.com; # 替换为您的域名或IP地址
  
  root /www/wwwroot/fiverp/dist; # 指向构建后的dist目录
  index index.html;
  
  location / {
    try_files $uri $uri/ /index.html; # 支持SPA应用的路由
  }
  
  # 其他配置保持不变
}`}</code>
                        </pre>
                        <button 
                          onClick={() => copyToClipboard(`server {
  listen 80;
  server_name yourdomain.com; # 替换为您的域名或IP地址
  
  root /www/wwwroot/fiverp/dist; # 指向构建后的dist目录
  index index.html;
  
  location / {
    try_files $uri $uri/ /index.html; # 支持SPA应用的路由
  }
  
  # 其他配置保持不变
}`)}
                          className="mt-3 bg-gray-600 hover:bg-gray-500 px-4 py-2 rounded text-sm"
                        >
                          复制配置
                        </button>
                      </div>
                      
                      <p className="text-yellow-400 mt-4">
                        <i className="fa-solid fa-circle-exclamation mr-2"></i> 修改完配置文件后，点击「保存」按钮，然后重启Nginx服务使配置生效。
                      </p>
                    </div>
                  </div>

                  {/* 配置数据库（可选） - 宝塔面板 */}
                  <div id="setup-database" className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center mb-4">
                      <div className="bg-teal-900/50 rounded-full p-3 mr-4">
                        <i className="fa-solid fa-database text-xl text-teal-400"></i>
                      </div>
                      <h2 className="text-2xl font-bold">7. 配置数据库（可选）</h2>
                    </div>
                    <div className="space-y-4 text-gray-300">
                      <p>此项目默认使用localStorage存储数据，如果您想使用MySQL数据库，可以按照以下步骤配置：</p>
                      <ol className="list-decimal pl-6 space-y-3">
                        <li>在宝塔面板中，点击左侧菜单的「数据库」</li>
                        <li>点击「添加数据库」按钮</li>
                        <li>填写数据库名称、用户名和密码，点击「提交」</li>
                        <li>记住您的数据库配置信息</li>
                        <li>登录网站的管理后台（路径为 <code className="bg-gray-700 px-2 py-1 rounded">/admin</code>）</li>
                        <li>点击「数据库设置」</li>
                        <li>填写您的数据库连接信息，点击「连接数据库」</li>
                      </ol>
                      
                      <div className="bg-yellow-900/20 border-l-4 border-yellow-500 p-4 rounded">
                        <p className="text-yellow-400">
                          <i className="fa-solid fa-circle-info mr-2"></i> 默认管理员账号：<code className="bg-gray-700 px-2 py-1 rounded">username: admin, password: xiaochai198788</code>，请在首次登录后修改密码。
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 测试访问 - 宝塔面板 */}
                  <div id="test-access" className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center mb-4">
                      <div className="bg-green-900/50 rounded-full p-3 mr-4">
                        <i className="fa-solid fa-check-circle text-xl text-green-400"></i>
                      </div>
                      <h2 className="text-2xl font-bold">8. 测试访问</h2>
                    </div>
                    <div className="space-y-4 text-gray-300">
                      <p>完成以上步骤后，可以测试网站是否能正常访问：</p>
                      <ol className="list-decimal pl-6 space-y-3">
                        <li>在浏览器中输入您的域名或服务器IP地址</li>
                        <li>如果一切正常，您应该能看到网站首页</li>
                        <li>尝试访问几个页面，确保路由正常工作</li>
                        <li>登录管理后台，检查数据是否能正常显示和管理</li>
                      </ol>
                      
                      <div className="bg-green-900/20 border-l-4 border-green-500 p-4 rounded mt-6">
                        <p className="text-green-400">
                          <i className="fa-solid fa-check-circle mr-2"></i> 恭喜您！网站已经成功部署在宝塔面板上了！
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* 准备工作 - Netlify */}
                  <div id="netlify-preparation" className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center mb-4">
                      <div className="bg-green-900/50 rounded-full p-3 mr-4">
                        <i className="fa-solid fa-list-check text-xl text-green-400"></i>
                      </div>
                      <h2 className="text-2xl font-bold">1. 准备工作</h2>
                    </div>
                       <div className="space-y-4 text-gray-300">
                      <p>在开始部署之前，请确保您已经完成以下准备工作：</p>
                      <ul className="list-disc pl-6 space-y-2">
                        <li>已安装Git和Node.js环境（推荐Node.js 16.x或更高版本）</li>
                        <li>已注册GitHub账号</li>
                        <li>已注册Netlify账号</li>
                        <li>（可选）已购买域名</li>
                        <li>（可选）已准备好数据库服务（如MySQL、MongoDB或其他云数据库服务）</li>
                      </ul>
                      <p className="text-yellow-400"><i className="fa-solid fa-circle-info mr-2"></i> 本项目默认使用localStorage存储数据，您也可以配置连接到外部数据库。</p>
                      <p className="text-green-400"><i className="fa-solid fa-circle-check mr-2"></i> <strong>特别说明：</strong>即使您没有公网IP，也可以使用Netlify部署方法，因为Netlify会为您的网站提供公网可访问的域名，无需您自己拥有公网IP。</p>
                    </div>
                  </div>

                  {/* 创建GitHub仓库 - Netlify */}
                  <div id="github-repo" className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center mb-4">
                      <div className="bg-blue-900/50 rounded-full p-3 mr-4">
                        <i className="fa-brands fa-github text-xl text-blue-400"></i>
                      </div>
                      <h2 className="text-2xl font-bold">2. 创建GitHub仓库</h2>
                    </div>
                    <div className="space-y-4 text-gray-300">
                      <p>首先，需要将项目代码上传到GitHub仓库：</p>
                      
                      <h3 className="text-xl font-medium text-white mt-6 mb-3">步骤1: 初始化Git仓库（如果尚未初始化）</h3>
                      <div className="bg-gray-900/50 rounded-lg p-4">
                        <pre className="bg-gray-700 p-4 rounded-lg overflow-x-auto">
                          <code>{`# 在项目根目录执行以下命令
git init
git add .
git commit -m "Initial commit"`}</code>
                        </pre>
                        <button 
                          onClick={() => copyToClipboard(`# 在项目根目录执行以下命令
git init
git add .
git commit -m "Initial commit"`)}
                          className="mt-3 bg-gray-600 hover:bg-gray-500 px-4 py-2 rounded text-sm"
                        >
                          复制命令
                        </button>
                      </div>

                      <h3 className="text-xl font-medium text-white mt-6 mb-3">步骤2: 在GitHub上创建新仓库</h3>
                      <ol className="list-decimal pl-6 space-y-3">
                        <li>登录GitHub，点击右上角的"+"按钮，选择"New repository"</li>
                        <li>填写仓库名称、描述等信息</li>
                        <li>选择仓库可见性（公开或私有）</li>
                        <li>点击"Create repository"按钮</li>
                      </ol>

                      <h3 className="text-xl font-medium text-white mt-6 mb-3">步骤3: 将本地代码推送到GitHub</h3>
                      <div className="bg-gray-900/50 rounded-lg p-4">
                        <pre className="bg-gray-700 p-4 rounded-lg overflow-x-auto">
                          <code>{`# 替换 YOUR_USERNAME 和 YOUR_REPOSITORY 为您的GitHub用户名和仓库名称
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git branch -M main
git push -u origin main`}</code>
                        </pre>
                        <button 
                          onClick={() => copyToClipboard(`# 替换 YOUR_USERNAME 和 YOUR_REPOSITORY 为您的GitHub用户名和仓库名称
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git branch -M main
git push -u origin main`)}
                          className="mt-3 bg-gray-600 hover:bg-gray-500 px-4 py-2 rounded text-sm"
                        >
                          复制命令
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Netlify部署 - Netlify */}
                  <div id="netlify-deploy" className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center mb-4">
                      <div className="bg-green-900/50 rounded-full p-3 mr-4"><i className="fa-brands fa-netlify text-xl text-green-400"></i>
                      </div>
                      <h2 className="text-2xl font-bold">3. Netlify部署</h2>
                    </div>
                    <div className="space-y-4 text-gray-300">
                      <p>现在，我们将使用Netlify自动部署您的项目：</p>
                      <ol className="list-decimal pl-6 space-y-3">
                        <li>登录Netlify账号</li>
                        <li>点击"New site from Git"按钮</li><li>选择"GitHub"作为Git提供商</li>
                        <li>授权Netlify访问您的GitHub账号</li>
                        <li>在仓库列表中找到并选择您刚刚创建的仓库</li>
                        <li>在构建设置页面，设置以下参数：</li>
                      </ol>
                      
                      <div className="bg-gray-900/50 rounded-lg p-4 border border-green-900/30">
                        <h3 className="text-lg font-semibold text-green-400 mb-2">构建设置</h3>
                        <ul className="list-disc pl-6 space-y-2">
                          <li><strong>Build command:</strong> npm run build</li>
                          <li><strong>Publish directory:</strong> dist</li>
                          <li><strong>Branch to deploy:</strong> main</li>
                        </ul>
                      </div>
                      
                      <ol className="list-decimal pl-6 space-y-3" start={7}>
                        <li>点击"Deploy site"按钮开始部署过程</li>
                        <li>Netlify将自动克隆您的仓库、安装依赖并构建项目</li>
                        <li>构建成功后，Netlify将为您的网站分配一个临时域名</li>
                      </ol>
                    </div>
                  </div>

                  {/* 数据库配置 - Netlify */}
                  <div id="netlify-database" className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center mb-4">
                      <div className="bg-teal-900/50 rounded-full p-3 mr-4">
                        <i className="fa-solid fa-database text-xl text-teal-400"></i>
                      </div>
                      <h2 className="text-2xl font-bold">4. 数据库配置</h2>
                    </div>
                    <div className="space-y-4 text-gray-300">
                      <p>本项目支持连接到外部数据库服务，以下是配置步骤：</p>
                      
                      <h3 className="text-xl font-medium text-white mt-6 mb-3">步骤1: 准备数据库服务</h3>
                      <p>您可以使用以下数据库服务之一：</p>
                      <ul className="list-disc pl-6 space-y-2">
                        <li><a href="https://www.freemysqlhosting.net/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">FreeMySQLHosting.net</a> - 免费MySQL数据库服务</li>
                        <li><a href="https://www.clever-cloud.com/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Clever Cloud</a> - 支持多种数据库的云平台</li>
                        <li><a href="https://supabase.io/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Supabase</a> - 开源Firebase替代方案，提供PostgreSQL数据库</li>
                        <li>自己的服务器上的MySQL/MariaDB数据库</li>
                      </ul>
                      
                      <h3 className="text-xl font-medium text-white mt-6 mb-3">步骤2: 在Netlify中配置数据库环境变量</h3>
                      <ol className="list-decimal pl-6 space-y-3">
                        <li>在Netlify仪表盘，选择您的网站</li>
                        <li>点击"Site settings" &gt; "Build & deploy" &gt; "Environment"</li>
                        <li>点击"Edit variables"按钮</li>
                        <li>添加以下环境变量：</li>
                      </ol>
                      
                      <div className="bg-gray-900/50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold text-white mb-2">必要的数据库环境变量</h3>
                        <table className="w-full text-left">
                          <thead>
                            <tr className="border-b border-gray-700">
                              <th className="px-4 py-2 text-sm font-medium text-gray-300">环境变量名</th>
                              <th className="px-4 py-2 text-sm font-medium text-gray-300">描述</th>
                              <th className="px-4 py-2 text-sm font-medium text-gray-300">示例值</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b border-gray-700">
                              <td className="px-4 py-2 text-sm">DB_HOST</td>
                              <td className="px-4 py-2 text-sm">数据库主机地址</td>
                              <td className="px-4 py-2 text-sm bg-gray-700 px-2 py-1 rounded">mysql.example.com</td>
                            </tr>
                            <tr className="border-b border-gray-700">
                              <td className="px-4 py-2 text-sm">DB_PORT</td>
                              <td className="px-4 py-2 text-sm">数据库端口</td>
                              <td className="px-4 py-2 text-sm bg-gray-700 px-2 py-1 rounded">3306</td>
                            </tr>
                            <tr className="border-b border-gray-700">
                              <td className="px-4 py-2 text-sm">DB_USER</td>
                              <td className="px-4 py-2 text-sm">数据库用户名</td>
                              <td className="px-4 py-2 text-sm bg-gray-700 px-2 py-1 rounded">username</td>
                            </tr>
                            <tr className="border-b border-gray-700">
                              <td className="px-4 py-2 text-sm">DB_PASSWORD</td>
                              <td className="px-4 py-2 text-sm">数据库密码</td>
                              <td className="px-4 py-2 text-sm bg-gray-700 px-2 py-1 rounded">your_password</td>
                            </tr>
                            <tr>
                              <td className="px-4 py-2 text-sm">DB_NAME</td>
                              <td className="px-4 py-2 text-sm">数据库名称</td>
                              <td className="px-4 py-2 text-sm bg-gray-700 px-2 py-1 rounded">fiverp_server</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      
                      <h3 className="text-xl font-medium text-white mt-6 mb-3">步骤3: 配置项目连接数据库</h3>
                      <p>部署完成后，登录您网站的管理后台（路径为 <code className="bg-gray-700 px-2 py-1 rounded">/admin</code>），然后在"数据库设置"中连接到您配置的数据库。</p>
                      
                      <div className="bg-yellow-900/20 border-l-4 border-yellow-500 p-4 rounded">
                        <p className="text-yellow-400">
                          <i className="fa-solid fa-circle-info mr-2"></i> 默认管理员账号：<code className="bg-gray-700 px-2 py-1 rounded">username: admin, password: xiaochai198788</code>，请在首次登录后修改密码。
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 自定义域名（可选） - Netlify */}
                  <div id="netlify-custom-domain" className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center mb-4">
                      <div className="bg-indigo-900/50 rounded-full p-3 mr-4">
                        <i className="fa-solid fa-globe text-xl text-indigo-400"></i>
                      </div>
                      <h2 className="text-2xl font-bold">5. 自定义域名（可选）</h2>
                    </div>
                    <div className="space-y-4 text-gray-300">
                      <p>如果您有自己的域名，可以将其配置到Netlify：</p>
                      <ol className="list-decimal pl-6 space-y-3">
                        <li>在Netlify仪表盘，选择您的网站</li>
                        <li>点击"Site settings" &gt; "Domain management" &gt; "Add custom domain"</li>
                        <li>输入您的域名（例如：example.com），然后点击"Save"</li>
                        <li>按照Netlify提供的DNS配置说明，在您的域名注册商处更新DNS记录</li>
                        <li>等待DNS记录生效（通常需要几分钟到几小时）</li>
                        <li>点击"Verify DNS configuration"按钮验证配置</li>
                        <li>配置SSL证书：Netlify会自动为您的域名生成免费的SSL证书</li>
                      </ol>
                      
                      <div className="bg-gray-900/50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold text-white mb-2">DNS记录配置示例</h3>
                        <p>通常需要添加以下类型的记录：</p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>A记录：将您的域名指向Netlify提供的IP地址</li>
                          <li>CNAME记录：将www子域名指向您的主域名</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* 环境变量配置 - Netlify */}
                  <div id="netlify-env" className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center mb-4">
                      <div className="bg-purple-900/50 rounded-full p-3 mr-4">
                        <i className="fa-solid fa-key text-xl text-purple-400"></i>
                      </div>
                      <h2 className="text-2xl font-bold">6. 环境变量配置</h2>
                    </div>
                    <div className="space-y-4 text-gray-300">
                      <p>除了数据库配置外，您可能还需要配置以下环境变量：</p>
                      
                      <div className="bg-gray-900/50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold text-white mb-2">可选环境变量</h3>
                        <table className="w-full text-left">
                          <thead>
                            <tr className="border-b border-gray-700">
                              <th className="px-4 py-2 text-sm font-medium text-gray-300">环境变量名</th>
                              <th className="px-4 py-2 text-sm font-medium text-gray-300">描述</th>
                              <th className="px-4 py-2 text-sm font-medium text-gray-300">默认值</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b border-gray-700">
                              <td className="px-4 py-2 text-sm">NODE_ENV</td>
                              <td className="px-4 py-2 text-sm">运行环境</td>
                              <td className="px-4 py-2 text-sm bg-gray-700 px-2 py-1 rounded">production</td>
                            </tr>
                            <tr className="border-b border-gray-700">
                              <td className="px-4 py-2 text-sm">REACT_APP_API_URL</td>
                              <td className="px-4 py-2 text-sm">API基础URL</td>
                              <td className="px-4 py-2 text-sm bg-gray-700 px-2 py-1 rounded">当前域名</td>
                            </tr>
                            <tr className="border-b border-gray-700">
                              <td className="px-4 py-2 text-sm">REACT_APP_ADMIN_PASSWORD</td>
                              <td className="px-4 py-2 text-sm">管理员密码</td>
                              <td className="px-4 py-2 text-sm bg-gray-700 px-2 py-1 rounded">xiaochai198788</td>
                            </tr>
                            <tr>
                              <td className="px-4 py-2 text-sm">REACT_APP_SERVER_IP</td>
                              <td className="px-4 py-2 text-sm">游戏服务器IP</td>
                              <td className="px-4 py-2 text-sm bg-gray-700 px-2 py-1 rounded">111.170.174.27</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      
                      <p className="text-yellow-400 mt-4">
                        <i className="fa-solid fa-circle-exclamation mr-2"></i> 修改环境变量后，需要在Netlify中重新部署网站以使更改生效。
                      </p>
                    </div>
                  </div>

                  {/* 验证部署 - Netlify */}
                  <div id="netlify-verify" className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center mb-4">
                      <div className="bg-green-900/50 rounded-full p-3 mr-4">
                        <i className="fa-solid fa-check-circle text-xl text-green-400"></i>
                      </div>
                      <h2 className="text-2xl font-bold">7. 验证部署</h2>
                    </div>
                    <div className="space-y-4 text-gray-300">
                      <p>部署完成后，验证网站是否正常运行：</p>
                      <ol className="list-decimal pl-6 space-y-3">
                        <li>访问Netlify提供的临时域名或您配置的自定义域名</li>
                        <li>确保网站首页能正常显示</li>
                        <li>尝试访问几个页面，确保路由正常工作</li>
                        <li>登录管理后台，检查数据是否能正常显示和管理</li>
                        <li>如果配置了数据库，测试数据读写功能</li>
                      </ol>
                      
                       <div className="bg-green-900/20 border-l-4 border-green-500 p-4 rounded mt-6">
                        <p className="text-green-400">
                          <i className="fa-solid fa-check-circle mr-2"></i> 恭喜您！网站已经成功部署在Netlify上了！
                        </p>
                        <p className="text-green-300 mt-2">
                          <i className="fa-solid fa-info-circle mr-2"></i> 您的网站现在可以通过Netlify提供的域名在公网访问，即使您没有自己的公网IP。
                        </p>
                      </div>
                    </div>
                  </div>
                </>
             )}

             {/* 没有公网IP的解决方案 */}
             <div id="no-public-ip" className="bg-gray-800 rounded-xl p-6 border border-blue-900/30">
               <div className="flex items-center mb-4">
                 <div className="bg-blue-900/50 rounded-full p-3 mr-4">
                   <i className="fa-solid fa-globe text-xl text-blue-400"></i>
                 </div>
                 <h2 className="text-2xl font-bold">没有公网IP的解决方案</h2>
               </div>
               <div className="space-y-4 text-gray-300">
                 <p>如果您没有公网IP，可以使用以下方法部署网站：</p>
                 
                 <div className="bg-gray-700/50 p-4 rounded-lg">
                   <h3 className="text-lg font-semibold text-white mb-2 flex items-center">
                     <i className="fa-brands fa-netlify text-green-400 mr-2"></i>
                     推荐：使用Netlify部署
                   </h3>
                   <p className="mb-2">Netlify部署是没有公网IP时的最佳选择，因为：</p>
                   <ul className="list-disc pl-6 space-y-2">
                     <li>Netlify会为您的网站提供免费的公网域名</li>
                     <li>无需您拥有自己的服务器或公网IP</li>
                     <li>支持自动构建和部署</li>
                     <li>提供HTTPS支持</li>
                     <li>支持自定义域名（如果您有域名）</li>
                   </ul>
                   <p className="mt-3 text-blue-400">详细步骤请参考上方的"Netlify部署"部分。</p>
                 </div>
                 
                 <div className="bg-gray-700/50 p-4 rounded-lg">
                   <h3 className="text-lg font-semibold text-white mb-2 flex items-center">
                     <i className="fa-solid fa-database text-yellow-400 mr-2"></i>
                     数据库解决方案
                   </h3>
                   <p>对于数据库，您可以：</p>
                   <ul className="list-disc pl-6 space-y-2">
                     <li>使用云数据库服务（如Supabase、MongoDB Atlas、AWS RDS等）</li>
                     <li>这些服务提供公网访问地址和连接凭证</li>
                     <li>在Netlify中配置环境变量连接到云数据库</li>
                     <li>或者继续使用localStorage作为轻量级数据存储方案</li>
                   </ul>
                 </div>
               </div>
             </div>

             {/* 常见问题 */}
              <div id="faq" className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                <div className="flex items-center mb-4">
                  <div className="bg-orange-900/50 rounded-full p-3 mr-4">
                    <i className="fa-solid fa-circle-question text-xl text-orange-400"></i>
                  </div>
                  <h2 className="text-2xl font-bold">常见问题</h2>
                </div>
                <div className="space-y-4 text-gray-300">
                  <div className="border-b border-gray-700 pb-4">
                    <h3 className="text-lg font-semibold text-white mb-2">1. 网站访问显示404错误怎么办？</h3>
                    <p>这通常是路由配置问题，请检查：</p>
                    <ul className="list-disc pl-6 mt-2">
                      <li>对于宝塔面板：确保Nginx配置了try_files指令以支持SPA路由</li>
                      <li>对于Netlify：确保在public目录中有_redirects文件，内容为：<code className="bg-gray-700 px-2 py-1 rounded">/* /index.html 200</code></li>
                      <li>检查构建后的文件是否正确生成</li>
                    </ul>
                  </div>
                  
                  <div className="border-b border-gray-700 pb-4">
                    <h3 className="text-lg font-semibold text-white mb-2">2. 安装依赖时出现错误怎么办？</h3>
                    <p>尝试以下解决方案：</p>
                    <ul className="list-disc pl-6 mt-2">
                      <li>确保Node.js版本符合项目要求（推荐16.x或更高版本）</li>
                      <li>清除npm缓存：<code className="bg-gray-700 px-2 py-1 rounded">npm cache clean --force</code></li>
                      <li>使用pnpm替代npm：<code className="bg-gray-700 px-2 py-1 rounded">npm install -g pnpm && pnpm install</code></li>
                    </ul>
                  </div>
                  
                  <div className="border-b border-gray-700 pb-4">
                    <h3 className="text-lg font-semibold text-white mb-2">3. 如何配置HTTPS？</h3>
                    <p>HTTPS配置方法：</p>
                    <ul className="list-disc pl-6 mt-2">
                      <li>对于宝塔面板：使用面板自带的SSL功能，支持Let's Encrypt免费证书</li>
                      <li>对于Netlify：自动为您的域名提供免费SSL证书，无需额外配置</li>
                      <li>确保在管理后台的设置中启用了HTTPS</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">4. 如何更新网站？</h3>
                    <p>更新网站的步骤：</p>
                    <ul className="list-disc pl-6 mt-2">
                      <li>将新代码推送到GitHub仓库</li>
                      <li>对于Netlify：会自动检测代码变更并重新部署</li>
                      <li>对于宝塔面板：手动拉取最新代码，重新安装依赖和构建</li>
                      <li>如果有数据库更改，登录管理后台同步数据</li>
                    </ul>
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
            <p>© 2025 FIVEM-RP服务器. 所有赞助收入将用于服务器维护和更新。</p>
            <p className="mt-2">通过赞助，您可以获得更好的游戏体验，但不会破坏游戏平衡性。</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default DeployGuide;