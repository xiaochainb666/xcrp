import React, { useState, useEffect } from 'react';
import NavMenu from '@/components/NavMenu';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { dbService } from '@/mocks/dbService';
import { Product } from '@/mocks/products';

interface CDK {
  code: string;
  amount: number;
  status: 'used' | 'unused';
  createdAt: string;
  usedBy?: string;
  usedAt?: string;
  usageLimit: number;
  usageCount: number;
  type: 'balance' | 'product';
  productId?: string;
}

const ProductCDKManagement: React.FC = () => {
  const navigate = useNavigate();
  const { productId } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [cdks, setCdks] = useState<CDK[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [usedCount, setUsedCount] = useState(0);
  const [unusedCount, setUnusedCount] = useState(0);
  const [isAddCdkModalOpen, setIsAddCdkModalOpen] = useState(false);
  const [cdkCount, setCdkCount] = useState('10');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // 检查是否是管理员
  useEffect(() => {
    const adminStatus = localStorage.getItem('isAdmin');
    if (adminStatus !== 'true') {
      navigate('/');
      toast.error('您没有权限访问此页面');
    }
  }, [navigate]);

  // 加载商品和CDK数据
  useEffect(() => {
    if (productId) {
      loadProductAndCdks();
    }
  }, [productId]);

  const loadProductAndCdks = async () => {
    setLoading(true);
    try {
      // 加载商品信息
      const products = dbService.getProducts();
      const targetProduct = products.find(p => p.id === productId);
      if (targetProduct) {
        setProduct(targetProduct);
      } else {
        toast.error('未找到该商品');
        navigate('/admin/cdk');
      }

      // 加载该商品的CDK
      const allCdks = dbService.getCDKs();
      const productCdks = allCdks.filter(cdk => cdk.type === 'product' && cdk.productId === productId);
      setCdks(productCdks);
      
      // 计算统计信息
      setTotalCount(productCdks.length);
      setUsedCount(productCdks.filter(cdk => cdk.status === 'used').length);
      setUnusedCount(productCdks.filter(cdk => cdk.status === 'unused').length);
    } catch (error) {
      console.error('加载数据失败:', error);
      toast.error('加载数据失败，请稍后再试');
    } finally {
      setLoading(false);
    }
  };

  // 生成随机CDK
  const generateRandomCDK = (): string => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 4; i++) {
      let segment = '';
      for (let j = 0; j < 4; j++) {
        segment += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      result += segment;
      if (i < 3) result += '-';
    }
    return result;
  };

  // 批量生成CDK
  const generateCdks = () => {
    if (!product) return;
    
    const count = parseInt(cdkCount);
    if (isNaN(count) || count <= 0 || count > 100) {
      toast.error('请输入有效的数量（1-100）');
      return;
    }

    // 生成新的CDK
    const newCdks: CDK[] = [];
    for (let i = 0; i < count; i++) {
      newCdks.push({
        code: generateRandomCDK(),
        amount: product.price,
        status: 'unused',
        createdAt: new Date().toISOString(),
        usageLimit: 1,
        usageCount: 0,
        type: 'product',
        productId: product.id
      });
    }

    // 保存到数据库
    const allCdks = dbService.getCDKs();
    const updatedCdks = [...allCdks, ...newCdks];
    localStorage.setItem('cdks', JSON.stringify(updatedCdks));
    
    // 更新本地状态
    setCdks([...cdks, ...newCdks]);
    setTotalCount(totalCount + count);
    setUnusedCount(unusedCount + count);
    
    // 关闭模态框
    setIsAddCdkModalOpen(false);
    setCdkCount('10');
    
    toast.success(`成功生成 ${count} 个CDK`);
  };

  // 作废CDK
  const invalidateCdk = (code: string) => {
    if (window.confirm('确定要作废这个CDK吗？')) {
      const allCdks = dbService.getCDKs();
      const updatedCdks = allCdks.map(cdk => 
        cdk.code === code ? { ...cdk, status: 'used' as const } : cdk
      );
      
      localStorage.setItem('cdks', JSON.stringify(updatedCdks));
      
      // 更新本地状态
      setCdks(updatedCdks.filter(cdk => cdk.type === 'product' && cdk.productId === productId));
      setUsedCount(prev => prev + 1);
      setUnusedCount(prev => prev - 1);
      
      toast.success('CDK已作废');
    }
  };

  // 批量作废CDK
  const batchInvalidateCdks = () => {
    if (window.confirm('确定要作废所有未使用的CDK吗？')) {
      const allCdks = dbService.getCDKs();
      const updatedCdks = allCdks.map(cdk => 
        cdk.type === 'product' && cdk.productId === productId && cdk.status === 'unused'
          ? { ...cdk, status: 'used' as const }
          : cdk
      );
      
      localStorage.setItem('cdks', JSON.stringify(updatedCdks));
      
      // 更新本地状态
      setCdks(updatedCdks.filter(cdk => cdk.type === 'product' && cdk.productId === productId));
      setUsedCount(totalCount);
      setUnusedCount(0);
      
      toast.success(`已成功作废 ${unusedCount} 个CDK`);
    }
  };

  // 复制CDK到剪贴板
  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code).then(() => {
      toast.success('CDK已复制到剪贴板');
    });
  };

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

  // 过滤CDK列表
  const filteredCdks = searchTerm 
    ? cdks.filter(cdk => cdk.code.toLowerCase().includes(searchTerm.toLowerCase()))
    : cdks;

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

  if (!product) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <NavMenu />
      
      <div className="container mx-auto px-4 py-8 flex-grow">
        <div className="flex justify-between items-center mb-8">
          <motion.h1 
            className="text-2xl md:text-3xl font-bold flex items-center"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <i className="fa-solid fa-box-open text-blue-500 mr-3"></i>
            商品卡密管理: {product.name}
          </motion.h1>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/admin/cdk')}
            className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            <i className="fa-solid fa-arrow-left mr-2"></i>
            返回CDK管理
          </motion.button>
        </div>
        
        {/* 统计卡片 */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="bg-gradient-to-br from-blue-900/40 to-blue-700/20 rounded-xl p-6 border border-blue-800/50 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">总卡密数</p>
                <h3 className="text-3xl font-bold mt-1">{totalCount}</h3>
              </div>
              <div className="bg-blue-500/20 rounded-full p-3">
                <i className="fa-solid fa-ticket text-blue-400 text-xl"></i>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-green-900/40 to-green-700/20 rounded-xl p-6 border border-green-800/50 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">未使用</p>
                <h3 className="text-3xl font-bold mt-1">{unusedCount}</h3>
              </div>
              <div className="bg-green-500/20 rounded-full p-3">
                <i className="fa-solid fa-check-circle text-green-400 text-xl"></i>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-red-900/40 to-red-700/20 rounded-xl p-6 border border-red-800/50 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">已使用/作废</p>
                <h3 className="text-3xl font-bold mt-1">{usedCount}</h3>
              </div>
              <div className="bg-red-500/20 rounded-full p-3">
                <i className="fa-solid fa-times-circle text-red-400 text-xl"></i>
              </div>
            </div>
          </div>
        </motion.div>
        
        {/* 操作按钮和搜索 */}
        <motion.div 
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="flex space-x-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsAddCdkModalOpen(true)}
              className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg shadow-md shadow-green-500/20 hover:shadow-green-500/40 transition-all flex items-center"
            >
              <i className="fa-solid fa-plus-circle mr-2"></i>
              批量添加CDK
            </motion.button>
            
            {unusedCount > 0 && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={batchInvalidateCdks}
                className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-lg shadow-md shadow-red-500/20 hover:shadow-red-500/40 transition-all flex items-center"
              >
                <i className="fa-solid fa-ban mr-2"></i>
                批量作废CDK
              </motion.button>
            )}
          </div>
          
          <div className="w-full sm:w-auto relative">
            <input
              type="text"
              placeholder="搜索CDK代码..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
            />
            <i className="fa-solid fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
          </div>
        </motion.div>
        
        {/* CDK列表 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 shadow-lg"
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="bg-gray-700 rounded-t-lg">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider rounded-tl-lg">CDK代码</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">状态</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">创建时间</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">使用人</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">使用时间</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider rounded-tr-lg">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {filteredCdks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-gray-400">
                      暂无CDK数据
                    </td>
                  </tr>
                ) : (
                  filteredCdks.map((cdk) => (
                    <tr key={cdk.code} className="hover:bg-gray-700/50 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-mono text-sm bg-gray-700 px-2 py-1 rounded">{cdk.code}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          cdk.status === 'unused' ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'
                        }`}>
                          {cdk.status === 'unused' ? '未使用' : '已使用'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">{formatDate(cdk.createdAt)}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">{cdk.usedBy || '-'}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">{cdk.usedAt ? formatDate(cdk.usedAt) : '-'}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm">
                        <div className="flex space-x-2">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => copyToClipboard(cdk.code)}
                            className="text-blue-400 hover:text-blue-300"
                          >
                            <i className="fa-solid fa-copy"></i>
                          </motion.button>
                          {cdk.status === 'unused' && (
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => invalidateCdk(cdk.code)}
                              className="text-red-400 hover:text-red-300"
                            >
                              <i className="fa-solid fa-ban"></i>
                            </motion.button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
      
      {/* 添加CDK模态框 */}
      <AnimatePresence>
        {isAddCdkModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className="bg-gray-800 rounded-2xl border border-blue-900/30 shadow-xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-white">批量添加CDK</h2>
                  <button 
                    onClick={() => setIsAddCdkModalOpen(false)}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    <i className="fa-solid fa-times"></i>
                  </button>
                </div>
                
                <div className="mb-6">
                  <label htmlFor="cdk-count" className="block text-sm font-medium text-gray-300 mb-2">
                    生成数量
                  </label>
                  <input
                    type="number"
                    id="cdk-count"
                    value={cdkCount}
                    onChange={(e) => setCdkCount(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                    max="100"
                    placeholder="输入要生成的CDK数量"
                  />
                  <p className="text-xs text-gray-500 mt-1">单次最多生成100个CDK</p>
                </div>
                
                <div className="flex space-x-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setIsAddCdkModalOpen(false)}
                    className="flex-1 py-2.5 bg-gray-700 text-white font-medium rounded-lg"
                  >
                    取消
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={generateCdks}
                    className="flex-1 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-medium rounded-lg shadow-md shadow-green-500/20 hover:shadow-green-500/40 transition-all"
                  >
                    生成CDK
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* 页脚 */}
      <footer className="bg-gray-900 border-t border-gray-800 mt-12">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-gray-500 text-sm">
            <p>© 2025 FIVEM-RP服务器 管理员后台</p>
            <p className="mt-2">此页面仅限管理员访问</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ProductCDKManagement;