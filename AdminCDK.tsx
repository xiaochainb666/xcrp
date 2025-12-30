import React, { useState, useEffect } from 'react';
import NavMenu from '@/components/NavMenu';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Product } from '@/mocks/dbService';

interface CDK {
  code: string;
  amount: number;
  status: 'used' | 'unused';
  createdAt: string;
  usedBy?: string;
  usedAt?: string;
  usageLimit: number;
  usageCount: number;
  type: 'balance' | 'product';  // balance: 余额CDK, product: 商品CDK
  productId?: string;  // 商品CDK时存储对应的商品ID
}

const AdminCDK: React.FC = () => {
  const navigate = useNavigate();
  const [cdks, setCdks] = useState<CDK[]>([]);
  const [amount, setAmount] = useState<string>('100');
  const [count, setCount] = useState<string>('1');
  const [usageLimit, setUsageLimit] = useState<string>('1');
  const [filterStatus, setFilterStatus] = useState<'all' | 'used' | 'unused'>('all');
  const [loading, setLoading] = useState(true);
  const [selectedCdkType, setSelectedCdkType] = useState<'balance' | 'product'>('balance');
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [products, setProducts] = useState<Product[]>([]);
  const [isProductSelectModalOpen, setIsProductSelectModalOpen] = useState(false);

  // 检查是否是管理员
  useEffect(() => {
    const adminStatus = localStorage.getItem('isAdmin');
    if (adminStatus !== 'true') {
      navigate('/');
      toast.error('您没有权限访问此页面');
    } else {
      loadCDKs();
      loadProducts();
    }
  }, [navigate]);

  // 加载CDK列表
  const loadCDKs = () => {
    const savedCdks = localStorage.getItem('cdks');
    if (savedCdks) {
      setCdks(JSON.parse(savedCdks));
    } else {
      setCdks([]);
    }
    setLoading(false);
  };

  // 加载商品列表
  const loadProducts = () => {
    const savedProducts = localStorage.getItem('adminProducts');
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
    } else {
      setProducts([]);
    }
  };

  // 保存CDK列表
  const saveCDKs = (updatedCdks: CDK[]) => {
    setCdks(updatedCdks);
    localStorage.setItem('cdks', JSON.stringify(updatedCdks));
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
  const generateCDKs = () => {
    const amountValue = parseFloat(amount);
    const countValue = parseInt(count);
    const usageLimitValue = parseInt(usageLimit);
    
    if (isNaN(amountValue) || amountValue <= 0) {
      toast.error('请输入有效的金额');
      return;
    }
    
    if (isNaN(countValue) || countValue <= 0 || countValue > 100) {
      toast.error('请输入有效的数量（1-100）');
      return;
    }
    
    if (isNaN(usageLimitValue) || usageLimitValue <= 0) {
      toast.error('请输入有效的使用次数');
      return;
    }
    
    // 如果是商品CDK，需要选择商品
    if (selectedCdkType === 'product' && !selectedProductId) {
      toast.error('请选择要绑定的商品');
      return;
    }
    
    const newCdks: CDK[] = [];
    
    for (let i = 0; i < countValue; i++) {
      newCdks.push({
        code: generateRandomCDK(),
        amount: amountValue,
        status: 'unused',
        createdAt: new Date().toISOString(),
        usageLimit: usageLimitValue,
        usageCount: 0,
        type: selectedCdkType,
        productId: selectedCdkType === 'product' ? selectedProductId : undefined
      });
    }
    
    const updatedCdks = [...cdks, ...newCdks];
    saveCDKs(updatedCdks);
    
    toast.success(`成功生成 ${countValue} 个${selectedCdkType === 'balance' ? '余额' : '商品'}CDK`);
  };

  // 删除CDK
  const deleteCDK = (code: string) => {
    if (window.confirm('确定要删除这个CDK吗？')) {
      // 使用数据库服务更新CDK
      try {
        // 这里我们通过过滤的方式来"删除"，因为我们没有直接的删除方法
        const updatedCdks = cdks.filter(cdk => cdk.code !== code);
        localStorage.setItem('cdks', JSON.stringify(updatedCdks));
        setCdks(updatedCdks);
        toast.success('CDK已删除');
      } catch (error) {
        console.error('删除CDK失败:', error);
        toast.error('删除CDK失败，请稍后再试');
      }
    }
  };

  // 过滤CDK列表
  const filteredCdks = filterStatus === 'all' 
    ? cdks 
    : cdks.filter(cdk => cdk.status === filterStatus);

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

  // 复制CDK到剪贴板
  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code).then(() => {
      toast.success('CDK已复制到剪贴板');
    });
  };

  // 进入商品卡密管理页面
  const goToProductCdkManagement = (productId: string) => {
    setIsProductSelectModalOpen(false);
    navigate(`/admin/product-cdks/${productId}`);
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
        <div className="flex justify-between items-center mb-8">
          <motion.h1 
            className="text-2xl md:text-3xl font-bold flex items-center"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <i className="fa-solid fa-ticket text-red-500 mr-3"></i>
            CDK管理
          </motion.h1>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/admin')}
            className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            <i className="fa-solid fa-arrow-left mr-2"></i>
            返回后台
          </motion.button>
        </div>
        
        {/* 生成CDK表单 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 shadow-lg mb-8"
        >
          <h2 className="text-xl font-bold mb-4">生成CDK</h2>
          
          {/* CDK类型选择 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              CDK类型
            </label>
            <div className="flex space-x-4">
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="cdkType"
                  value="balance"
                  checked={selectedCdkType === 'balance'}
                  onChange={(e) => setSelectedCdkType(e.target.value as 'balance' | 'product')}
                  className="h-4 w-4 text-purple-600 bg-gray-700 rounded border-gray-600 focus:ring-purple-500"
                />
                <span className="ml-2 text-sm text-gray-300">
                  <i className="fa-solid fa-wallet text-green-500 mr-1"></i>余额CDK
                </span>
              </label>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsProductSelectModalOpen(true)}
                className={`flex items-center px-4 py-2 rounded-lg transition-all ${
                  selectedCdkType === 'product'
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <i className="fa-solid fa-box text-blue-400 mr-1"></i>商品CDK
              </motion.button>
            </div>
          </div>
          
          {/* 商品选择（仅在选择商品CDK时显示） */}
          {selectedCdkType === 'product' && (
            <div className="mb-6">
              <label htmlFor="product-select" className="block text-sm font-medium text-gray-300 mb-2">
                选择商品
              </label>
              <select
                id="product-select"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="">请选择商品</option>
                {products.map(product => (
                  <option key={product.id} value={product.id}>
                    {product.name} (¥{product.price.toFixed(2)})
                  </option>
                ))}
              </select>
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-gray-300 mb-1">
                金额
              </label>
              <input
                type="number"
                id="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="输入金额"
                min="0.01"
                step="0.01"
              />
            </div>
            <div>
              <label htmlFor="count" className="block text-sm font-medium text-gray-300 mb-1">
                数量
              </label>
              <input
                type="number"
                id="count"
                value={count}
                onChange={(e) => setCount(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="输入数量"
                min="1"
                max="100"
              />
            </div>
            <div>
              <label htmlFor="usageLimit" className="block text-sm font-medium text-gray-300 mb-1">
                使用次数限制
              </label>
              <input
                type="number"
                id="usageLimit"
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="输入使用次数"
                min="1"
              />
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={generateCDKs}
            className="mt-6 px-6 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg shadow-md shadow-purple-500/20 hover:shadow-purple-500/40 transition-all"
          >
            <i className="fa-solid fa-plus-circle mr-2"></i>
            批量生成{selectedCdkType === 'balance' ? '余额' : '商品'}CDK
          </motion.button>
        </motion.div>
        
        {/* CDK列表 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 shadow-lg"
        >
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <h2 className="text-xl font-bold">CDK列表</h2>
            <div className="flex space-x-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setFilterStatus('all')}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  filterStatus === 'all'
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/20'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                全部
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setFilterStatus('unused')}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  filterStatus === 'unused'
                    ? 'bg-green-600 text-white shadow-lg shadow-green-500/20'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                未使用
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setFilterStatus('used')}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  filterStatus === 'used'
                    ? 'bg-red-600 text-white shadow-lg shadow-red-500/20'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                已使用
              </motion.button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="bg-gray-700 rounded-t-lg">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider rounded-tl-lg">CDK代码</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">金额</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">类型</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">状态</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">创建时间</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">使用人</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">使用时间</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">使用次数</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider rounded-tr-lg">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {filteredCdks.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-gray-400">
                      暂无CDK数据
                    </td>
                  </tr>
                ) : (
                  filteredCdks.map((cdk) => (
                    <tr key={cdk.code} className="hover:bg-gray-700/50 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-mono text-sm bg-gray-700 px-2 py-1 rounded">{cdk.code}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-white">¥{cdk.amount.toFixed(2)}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          cdk.type === 'balance' ? 'bg-green-900/50 text-green-400' : 'bg-blue-900/50 text-blue-400'
                        }`}>
                          {cdk.type === 'balance' ? '余额CDK' : '商品CDK'}
                        </span>
                        {cdk.type === 'product' && cdk.productId && (
                          <div className="mt-1 text-xs text-gray-400">
                            商品ID: {cdk.productId}
                          </div>
                        )}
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
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">{cdk.usageCount}/{cdk.usageLimit}</td>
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
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => deleteCDK(cdk.code)}
                            className="text-red-400 hover:text-red-300"
                          >
                            <i className="fa-solid fa-trash"></i>
                          </motion.button>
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
      
      {/* 商品选择模态框 */}
      <AnimatePresence>{isProductSelectModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setIsProductSelectModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className="bg-gray-800 rounded-2xl border border-blue-900/30 shadow-xl w-full max-w-2xl max-h-[80vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-700">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white">选择商品</h2>
                  <button 
                    onClick={() => setIsProductSelectModalOpen(false)}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    <i className="fa-solid fa-times"></i>
                  </button>
                </div>
                <p className="text-gray-400 mt-2">点击商品进入卡密管理页面</p>
              </div>
              
              <div className="p-6 overflow-y-auto max-h-[60vh]">
                {products.length === 0 ? (
                  <div className="text-center py-10 text-gray-400">
                    <i className="fa-solid fa-box-open text-4xl mb-4"></i>
                    <p>暂无商品数据</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {products.map(product => {
                      // 获取该商品的CDK统计信息
                      const productCdks = cdks.filter(cdk => cdk.type === 'product' && cdk.productId === product.id);
                      const totalProductCdks = productCdks.length;
                      const unusedProductCdks = productCdks.filter(cdk => cdk.status === 'unused').length;
                      
                      return (
                        <motion.div
                          key={product.id}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => goToProductCdkManagement(product.id)}
                          className="bg-gray-700/50 rounded-xl p-4 border border-gray-600 hover:border-blue-500 transition-all cursor-pointer"
                        >
                          <div className="flex items-center">
                            <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-600 mr-4 flex-shrink-0">
                              <img 
                                src={product.image || "https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=product%20placeholder%20image&sign=078ae1f7e3b3054ef5c1007cde49cda6"} 
                                alt={product.name} 
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="flex-grow">
                              <h3 className="font-medium text-white">{product.name}</h3>
                              <div className="flex justify-between items-center mt-1">
                                <span className="text-gray-400 text-sm">¥{product.price.toFixed(2)}</span>
                                <span className="text-gray-400 text-sm">{product.category}</span>
                              </div>
                              <div className="mt-2 flex justify-between">
                                <span className="text-xs text-gray-400">总卡密: {totalProductCdks}</span>
                                <span className="text-xs text-green-400">未使用: {unusedProductCdks}</span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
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

export default AdminCDK;