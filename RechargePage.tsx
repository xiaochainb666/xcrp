import React, { useState, useEffect } from 'react';
import NavMenu from '@/components/NavMenu';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { dbService } from '@/mocks/dbService';

const RechargePage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isWechatPayModalOpen, setIsWechatPayModalOpen] = useState(false);
  const [isAlipayPayModalOpen, setIsAlipayPayModalOpen] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [rechargeSuccess, setRechargeSuccess] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'wechat' | 'alipay'>('wechat'); // 默认微信支付
  const [wechatPayConfig, setWechatPayConfig] = useState<any>(null);
  const [alipayConfig, setAlipayConfig] = useState<any>(null);
  
  // 检查是否有可用的支付方式
  useEffect(() => {
    // 默认启用一个支付方式，确保用户能够正常充值
    if (!wechatPayConfig?.enableWechatPay && !alipayConfig?.enableAlipay) {
      // 模拟默认启用微信支付配置
      const mockWechatConfig = {
        enableWechatPay: true,
        paymentMethod: 'qrcode',
        qrCodeUrl: 'https://r2.fivemanage.com/4ErSpucp9EEvXXeQitbIC/ca06b2fa-7b07-41d3-ad2e-fa14bc15e77e.png',
        description: 'FIVEM-RP服务器充值',
        autoDetectPayment: false,
        detectInterval: 5
      };
      localStorage.setItem('wechatPayConfig', JSON.stringify(mockWechatConfig));
      setWechatPayConfig(mockWechatConfig);
      
      // 同时设置支付宝默认配置，使用用户提供的新二维码
      const mockAlipayConfig = {
        enableAlipay: true,
        paymentMethod: 'qrcode',
        qrCodeUrl: 'https://r2.fivemanage.com/4ErSpucp9EEvXXeQitbIC/df4083e0-2996-4650-b789-0eb63c6ac7cd.png',
        description: 'FIVEM-RP服务器充值'
      };
      localStorage.setItem('alipayConfig', JSON.stringify(mockAlipayConfig));
      setAlipayConfig(mockAlipayConfig);
    }
  }, [wechatPayConfig, alipayConfig]);
  
  // 从localStorage加载支付配置
  useEffect(() => {
    const loadPaymentConfigs = () => {
      // 加载微信支付配置
      const savedWechatConfig = localStorage.getItem('wechatPayConfig');
      if (savedWechatConfig) {
        try {
          setWechatPayConfig(JSON.parse(savedWechatConfig));
        } catch (error) {
          console.error('加载微信支付配置失败:', error);
        }
      }
      
      // 加载支付宝支付配置
      const savedAlipayConfig = localStorage.getItem('alipayConfig');
      if (savedAlipayConfig) {
        try {
          setAlipayConfig(JSON.parse(savedAlipayConfig));
        } catch (error) {
          console.error('加载支付宝支付配置失败:', error);
        }
      } else {
        // 如果没有保存的配置，使用默认配置（包含用户提供的新二维码）
        const defaultAlipayConfig = {
          enableAlipay: true,
          paymentMethod: 'qrcode',
          qrCodeUrl: 'https://r2.fivemanage.com/4ErSpucp9EEvXXeQitbIC/df4083e0-2996-4650-b789-0eb63c6ac7cd.png',
          description: 'FIVEM-RP服务器充值'
        };
        setAlipayConfig(defaultAlipayConfig);
      }
    };
    
    // 初始加载
    loadPaymentConfigs();
    
    // 添加localStorage变化监听，以便实时更新支付配置
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'wechatPayConfig' || e.key === 'alipayConfig') {
        loadPaymentConfigs();
      }
    };
    
    // 监听自定义数据更新事件，确保与管理后台的数据同步
    const handleDataUpdate = () => {
      loadPaymentConfigs();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('fiverpDataUpdate', handleDataUpdate);
    
    // 组件卸载时清理事件监听
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('fiverpDataUpdate', handleDataUpdate);
    };
  }, []);
 
  // 预设的充值金额选项
  const presetAmounts = [50, 100, 200, 500, 1000];
  
  // 获取用户信息
  const getUser = () => {
    return JSON.parse(localStorage.getItem('currentUser') || 'null');
  };
  
  // 处理选择金额
  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount('');
  };
  
  // 处理自定义金额变化
  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // 只允许输入数字和小数点
    if (/^\d*\.?\d*$/.test(value)) {
      setCustomAmount(value);
      setSelectedAmount(null);
    }
  };
  
  // 获取最终确认的充值金额
  const getFinalAmount = (): number => {
    if (selectedAmount) {
      return selectedAmount;
    }
    const custom = parseFloat(customAmount);
    return isNaN(custom) ? 0 : Math.max(0, custom);
  };
  
   // 处理点击充值按钮
  const handleRechargeClick = () => {
    const amount = getFinalAmount();
    
    if (amount <= 0) {
      toast.error('请选择或输入有效的充值金额');
      return;
    }
    
     // 根据选择的支付方式进行不同处理
     if (selectedPaymentMethod === 'wechat') {
      // 打开微信支付模态框
      if (wechatPayConfig?.enableWechatPay) {
        setIsWechatPayModalOpen(true);
      } else {
        toast.error('微信支付暂未启用，请使用其他支付方式');
      }
    } else if (selectedPaymentMethod === 'alipay') {
      // 打开支付宝支付模态框
      if (alipayConfig?.enableAlipay) {
        setIsAlipayPayModalOpen(true);
      } else {
        toast.error('支付宝支付暂未启用，请使用其他支付方式');
      }
    }
  };
  
  // 微信支付确认流程
  const handleWechatPayConfirm = async () => {
    const amount = getFinalAmount();
    
    // 检查微信支付是否启用
    if (!wechatPayConfig?.enableWechatPay) {
      toast.error('微信支付暂未启用，请使用其他支付方式');
      return;
    }
    
    // 关闭微信支付模态框
    setIsWechatPayModalOpen(false);
    
    // 对于JSAPI或H5支付方式，调用实际的支付API
    if (wechatPayConfig.paymentMethod === 'native' || wechatPayConfig.paymentMethod === 'h5') {
      const paySuccess = await handleRealWechatPay(amount);
      if (paySuccess) {
        // 支付成功后执行充值
        processRecharge(amount, 'wechat');
      }
    } else {
      // 对于静态二维码支付，直接执行充值（实际环境中应该等待支付通知）
      processRecharge(amount, 'wechat');
    }
  };
  
   // 处理实际的微信支付请求（在真实环境中）
   const handleRealWechatPay = async (amount: number) => {
    try {
      // 检查微信支付是否启用
      if (!wechatPayConfig?.enableWechatPay) {
        toast.error('微信支付暂未启用，请使用其他支付方式');
        return false;
      }
      
      // 这里应该调用微信支付API
      // 为了演示，我们直接返回成功
      console.log('发起微信支付请求:', {
        amount,
        method: wechatPayConfig.paymentMethod,
        description: wechatPayConfig.description
      });
      
      return true;
    } catch (error) {
      console.error('微信支付请求失败:', error);
      toast.error('支付请求失败，请稍后再试');
      return false;
    }
  };
  
  // 处理实际的支付宝支付请求（在真实环境中）
  const handleRealAlipayPay = async (amount: number) => {
    try {
      // 检查支付宝支付是否启用
      if (!alipayConfig?.enableAlipay) {
        toast.error('支付宝支付暂未启用，请使用其他支付方式');
        return false;
      }
      
      // 这里应该调用支付宝支付API
      // 为了演示，我们直接返回成功
      console.log('发起支付宝支付请求:', {
        amount,
        method: alipayConfig.paymentMethod,
        description: alipayConfig.description
      });
      
      return true;
    } catch (error) {
      console.error('支付宝支付请求失败:', error);
      toast.error('支付请求失败，请稍后再试');
      return false;
    }
  };
  
  // 支付宝支付确认流程
  const handleAlipayPayConfirm = async () => {
    const amount = getFinalAmount();
    
    // 检查支付宝支付是否启用
    if (!alipayConfig?.enableAlipay) {
      toast.error('支付宝支付暂未启用，请使用其他支付方式');
      return;
    }
    
    // 关闭支付宝支付模态框
    setIsAlipayPayModalOpen(false);
    
    // 对于H5支付方式，调用实际的支付API
    if (alipayConfig.paymentMethod === 'h5') {
      const paySuccess = await handleRealAlipayPay(amount);
      if (paySuccess) {
        // 支付成功后执行充值
        processRecharge(amount, 'alipay');
      }
    } else {
      // 对于静态二维码支付，直接执行充值（实际环境中应该等待支付通知）
      processRecharge(amount, 'alipay');
    }
  };
 
   // 执行充值流程 - 修改为创建待受理的充值请求
   const processRecharge = (amount: number, paymentMethod: 'wechat' | 'alipay') => {
     setPaymentLoading(true);
     
     // 模拟支付延迟
     setTimeout(() => {
       try {
         const user = getUser();
         if (user) {
           // 创建待受理的充值请求
           const rechargeRequest = {
             id: `RECHARGE-${Date.now()}`,
             username: user.username,
             amount: amount,
             paymentMethod: paymentMethod === 'wechat' ? '微信支付' : '支付宝支付',
             status: 'pending', // 待处理状态
             createdAt: new Date().toISOString(),
             proofImage: null, // 支付凭证图片，实际应用中可以让用户上传
             description: '用户扫码支付后等待管理员审核'
           };
           
           // 保存到待受理列表
           const pendingRecharges = JSON.parse(localStorage.getItem('pendingRecharges') || '[]');
           pendingRecharges.push(rechargeRequest);
           localStorage.setItem('pendingRecharges', JSON.stringify(pendingRecharges));
           
           // 显示充值待审核
           setRechargeSuccess(true);
           
           // 3秒后跳转回钱包页面
           setTimeout(() => {
             navigate('/wallet');
           }, 3000);
         }
       } catch (error) {
         console.error('创建充值请求失败:', error);
         toast.error('充值请求创建失败，请稍后再试');
       } finally {
         setPaymentLoading(false);
       }
     }, 1500);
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
          <div className="mb-8 flex items-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/wallet')}
              className="mr-4 bg-gray-800 p-2 rounded-full"
            >
              <i className="fa-solid fa-arrow-left"></i>
            </motion.button>
            <h1 className="text-2xl md:text-3xl font-bold">余额充值</h1>
          </div>
          
          {/* 充值成功提示 */}
          {rechargeSuccess ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="bg-green-900/30 border border-green-500/30 rounded-2xl p-8 text-center"
            >
              <div className="bg-green-900/50 rounded-full p-4 inline-block mb-4">
                <i className="fa-solid fa-check-circle text-4xl text-green-400"></i>
              </div>
               <h2 className="text-2xl font-bold mb-2">充值请求已提交</h2>
               <p className="text-gray-300 mb-6">您的充值请求已提交，请等待管理员审核</p>
               <p className="text-gray-400">审核通过后，{getFinalAmount().toFixed(2)} 元将自动存入您的账户</p>
               <p className="text-gray-400 mt-2">3秒后将自动返回钱包页面</p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* 左侧 - 充值金额选择 */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="lg:col-span-2 space-y-6"
              >
                <div className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-purple-900/30 shadow-lg">
                  <h3 className="text-xl font-bold mb-6 flex items-center">
                    <i className="fa-solid fa-wallet text-purple-400 mr-2"></i>
                    选择充值金额
                  </h3>
                  
                  {/* 预设金额选项 */}
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
                    {presetAmounts.map((amount) => (
                      <motion.button
                        key={amount}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleAmountSelect(amount)}
                        className={`py-4 rounded-xl text-center transition-all ${
                          selectedAmount === amount 
                            ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/20 border border-purple-500/50' 
                            : 'bg-gray-700 text-white hover:bg-gray-600 border border-gray-600'
                        }`}
                      >
                        <span className="text-lg font-bold">¥{amount}</span>
                      </motion.button>
                    ))}
                  </div>
                  
                  {/* 自定义金额输入 */}
                  <div className="mt-8">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      自定义金额
                    </label>
                    <div className="flex items-center">
                      <span className="inline-flex items-center justify-center w-12 h-12 bg-gray-700 border border-gray-600 rounded-l-lg text-lg font-medium">
                        ¥
                      </span>
                      <input
                        type="text"
                        value={customAmount}
                        onChange={handleCustomAmountChange}
                        placeholder="输入充值金额"
                        className="flex-grow h-12 px-4 bg-gray-700 border-y border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 text-lg"
                      />
                      <span className="inline-flex items-center justify-center w-32 h-12 bg-gray-700 border border-gray-600 rounded-r-lg text-sm text-gray-400">
                        元
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      最低充值金额为 10 元，最高充值金额为 5000 元
                    </p>
                  </div>
                </div>
                
                {/* 充值说明 */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-blue-900/30 shadow-lg"
                >
                  <h3 className="text-xl font-bold mb-4 flex items-center">
                    <i className="fa-solid fa-circle-info text-blue-400 mr-2"></i>
                    充值说明
                  </h3>
                  <ul className="space-y-2 text-gray-300">
                    <li className="flex items-start">
                      <i className="fa-solid fa-circle-check mt-1 mr-2 text-green-500"></i>
                      <span>充值成功后，余额将立即到账</span>
                    </li>
                    <li className="flex items-start">
                      <i className="fa-solid fa-circle-check mt-1 mr-2 text-green-500"></i>
                      <span>充值金额可用于购买游戏内的商品和服务</span>
                    </li>
                    <li className="flex items-start">
                      <i className="fa-solid fa-circle-check mt-1 mr-2 text-green-500"></i>
                      <span>如有充值问题，请联系客服处理</span>
                    </li>
                  </ul>
                </motion.div>
              </motion.div>
              
                 {/* 右侧 - 订单摘要和充值按钮 */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className="lg:col-span-1 space-y-6"
                >
                  {/* 订单摘要 */}
                  <div className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-purple-900/30 shadow-lg sticky top-24">
                    <h3 className="text-xl font-bold mb-4">充值信息</h3>
                    
                    <div className="space-y-4 mb-6">
                      <div className="flex justify-between py-3 border-b border-gray-700">
                        <span className="text-gray-400">充值金额</span>
                        <span className="text-2xl font-bold text-white">
                          ¥{getFinalAmount().toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between py-3 border-b border-gray-700">
                        <span className="text-gray-400">当前余额</span>
                        <span className="text-white">
                          ¥{dbService.getUserWallet(getUser()?.username || '').balance.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between py-3 border-b border-gray-700">
                        <span className="text-gray-400">充值后余额</span>
                        <span className="text-lg font-medium text-green-400">
                          ¥{(dbService.getUserWallet(getUser()?.username || '').balance + getFinalAmount()).toFixed(2)}
                        </span>
                      </div>
                      
                      {/* 支付方式选择 */}
                      <div className="pt-2">
                        <div className="text-gray-400 mb-2">支付方式</div><div className="grid grid-cols-2 gap-3">
                           <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setSelectedPaymentMethod('wechat')}
                            className={`py-2 px-3 rounded-lg border flex items-center justify-center transition-all ${
                              selectedPaymentMethod === 'wechat' 
                                ? 'border-green-500 bg-green-900/20 text-green-400' 
                                : 'border-gray-600 bg-gray-700/50 text-gray-300'
                            }`}
                          >
                            <i className="fa-brands fa-weixin text-xl mr-2"></i>
                            <span>微信支付{!wechatPayConfig?.enableWechatPay && ' (未启用)'}</span>
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setSelectedPaymentMethod('alipay')}
                            className={`py-2 px-3 rounded-lg border flex items-center justify-center transition-all ${
                              selectedPaymentMethod === 'alipay' 
                                ? 'border-blue-500 bg-blue-900/20 text-blue-400' 
                                : 'border-gray-600 bg-gray-700/50 text-gray-300'
                            }`}
                          >
                            <i className="fa-brands fa-alipay text-xl mr-2"></i>
                            <span>支付宝支付{!alipayConfig?.enableAlipay && ' (未启用)'}</span>
                          </motion.button>
                        </div>
                      </div>
                    </div>
                    
                      {/* 充值按钮 */}
                     <motion.button
                       whileHover={getFinalAmount() > 0 ? { scale: 1.03 } : {}}
                       whileTap={getFinalAmount() > 0 ? { scale: 0.97 } : {}}
                       onClick={handleRechargeClick}
                       disabled={
                         getFinalAmount() <= 0 || 
                         (selectedPaymentMethod === 'wechat' && !wechatPayConfig?.enableWechatPay) ||
                         (selectedPaymentMethod === 'alipay' && !alipayConfig?.enableAlipay)
                       }
                       className={`w-full py-3 text-white font-semibold rounded-xl shadow-lg transition-all relative overflow-hidden ${
                         getFinalAmount() > 0 
                           ? selectedPaymentMethod === 'wechat' 
                             ? wechatPayConfig?.enableWechatPay
                               ? 'bg-gradient-to-r from-green-600 to-emerald-600 shadow-green-500/20 hover:shadow-green-500/40 cursor-pointer' 
                               : 'bg-gradient-to-r from-gray-600 to-gray-700 text-gray-400 cursor-not-allowed'
                             : selectedPaymentMethod === 'alipay'
                               ? alipayConfig?.enableAlipay
                                 ? 'bg-gradient-to-r from-blue-600 to-cyan-600 shadow-blue-500/20 hover:shadow-blue-500/40 cursor-pointer'
                                 : 'bg-gradient-to-r from-gray-600 to-gray-700 text-gray-400 cursor-not-allowed'
                               : 'bg-gradient-to-r from-purple-600 to-blue-600 shadow-purple-500/20 hover:shadow-purple-500/40 cursor-pointer' 
                           : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                       }`}
                     >
                       {/* 添加禁用提示 */}
                       {(getFinalAmount() <= 0) && (
                         <div className="absolute inset-0 flex items-center justify-center">
                           <span className="text-white text-sm px-3 py-1 bg-red-500/80 rounded-full backdrop-blur-sm">
                             请先选择充值金额
                           </span>
                         </div>
                       )}
                       {(selectedPaymentMethod === 'wechat' && !wechatPayConfig?.enableWechatPay) && !getFinalAmount() <= 0 && (
                         <div className="absolute inset-0 flex items-center justify-center">
                           <span className="text-white text-sm px-3 py-1 bg-red-500/80 rounded-full backdrop-blur-sm">
                             微信支付未启用
                           </span>
                         </div>
                       )}
                       {(selectedPaymentMethod === 'alipay' && !alipayConfig?.enableAlipay) && !getFinalAmount() <= 0 && (
                         <div className="absolute inset-0 flex items-center justify-center">
                           <span className="text-white text-sm px-3 py-1 bg-red-500/80 rounded-full backdrop-blur-sm">
                             支付宝支付未启用
                           </span>
                         </div>
                       )}
                       
                       {/* 正常按钮内容 */}
                       <div className="relative z-10 flex items-center justify-center">
                         {selectedPaymentMethod === 'wechat' && (
                           <>
                             <i className="fa-brands fa-weixin mr-2"></i>
                             {wechatPayConfig?.enableWechatPay ? "确认微信支付" : "微信支付未启用"}
                           </>
                         )}
                         {selectedPaymentMethod === 'alipay' && (
                           <>
                             <i className="fa-brands fa-alipay mr-2"></i>
                             {alipayConfig?.enableAlipay ? "确认支付宝支付" : "支付宝支付未启用"}
                           </>
                         )}
                       </div>
                     </motion.button>
                    
                    {/* 支付方式说明 */}
                    <div className="mt-4 text-center text-xs text-gray-500">
                      <p>{selectedPaymentMethod === 'wechat' ? '微信支付，安全便捷' : 
                         selectedPaymentMethod === 'alipay' ? '支付宝支付，安全快捷' : '其他支付方式'}</p>
                    </div>
                  </div>
                </motion.div>
            </div>
          )}
        </motion.div>
      </div>
      
       {/* 微信支付模态框 */}
      {isWechatPayModalOpen && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            className="bg-gray-800 rounded-2xl border border-green-900/30 shadow-xl shadow-green-500/20 w-full max-w-md overflow-hidden"
            onMouseEnter={(e) => e.stopPropagation()} // 防止鼠标进入模态框触发关闭
            onMouseLeave={(e) => e.stopPropagation()} // 防止鼠标离开模态框触发关闭
          >
            <div className="py-6 px-8">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">微信支付</h2>
                <button 
                  onClick={() => setIsWechatPayModalOpen(false)}
                  className="text-gray-400 hover:text-white"
                  disabled={paymentLoading}
                >
                  <i className="fa-solid fa-times"></i>
                </button>
              </div>
              
                  <div className="text-center mb-6">
                    <p className="text-gray-400 mb-4">请扫描下方二维码完成支付</p>
                    <div className="bg-white p-4 rounded-xl inline-block mb-4">
                      {/* 使用配置的微信支付二维码 */}
                      <div className="w-48 h-48 flex items-center justify-center">
                        {wechatPayConfig?.qrCodeUrl ? (
                          <img 
                            src={wechatPayConfig.qrCodeUrl} 
                            alt="微信支付二维码" 
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                            <i className="fa-brands fa-weixin text-6xl text-green-500"></i>
                          </div>
                        )}
                        <div className="absolute text-xs bg-black bg-opacity-50 text-white px-2 py-1 rounded">
                      请扫码支付 ¥{getFinalAmount().toFixed(2)} （不能多付也不能少付）
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-300">
                      金额：¥{getFinalAmount().toFixed(2)}
                    </p>
                    
                    {/* 支付说明 */}
                    {wechatPayConfig?.paymentMethod === 'qrcode' && (
                      <p className="text-xs text-yellow-400 mt-2">
                        <i className="fa-solid fa-circle-info mr-1"></i> 请在支付成功后点击"我已完成支付"按钮
                      </p>
                    )}
                  </div>
              
              <div className="space-y-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleWechatPayConfirm}
                  disabled={paymentLoading}
                  className="w-full py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-medium rounded-lg shadow-md shadow-green-500/20 hover:shadow-green-500/40 transition-all"
                >
                  {paymentLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      处理中...
                    </div>
                  ) : (
                    '我已完成支付'
                  )}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsWechatPayModalOpen(false)}
                  disabled={paymentLoading}
                  className="w-full py-2.5 bg-gray-700 text-white font-medium rounded-lg"
                >
                  取消
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
      
      {/* 支付宝支付模态框 */}
      {isAlipayPayModalOpen && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            className="bg-gray-800 rounded-2xl border border-blue-900/30 shadow-xl shadow-blue-500/20 w-full max-w-md overflow-hidden"
            onMouseEnter={(e) => e.stopPropagation()} // 防止鼠标进入模态框触发关闭
            onMouseLeave={(e) => e.stopPropagation()} // 防止鼠标离开模态框触发关闭
          >
            <div className="py-6 px-8">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">支付宝支付</h2>
                <button 
                  onClick={() => setIsAlipayPayModalOpen(false)}
                  className="text-gray-400 hover:text-white"
                  disabled={paymentLoading}
                >
                  <i className="fa-solid fa-times"></i>
                </button>
              </div>
              
              <div className="text-center mb-6">
                <p className="text-gray-400 mb-4">请扫描下方二维码完成支付</p>
                <div className="bg-white p-4 rounded-xl inline-block mb-4">
                  {/* 使用配置的支付宝支付二维码 */}
                  <div className="w-48 h-48 flex items-center justify-center">
                    {alipayConfig?.qrCodeUrl ? (
                      <img 
                        src={alipayConfig.qrCodeUrl || 'https://r2.fivemanage.com/4ErSpucp9EEvXXeQitbIC/df4083e0-2996-4650-b789-0eb63c6ac7cd.png'} 
                        alt="支付宝支付二维码" 
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                        <i className="fa-brands fa-alipay text-6xl text-blue-500"></i>
                      </div>
                    )}
                    <div className="absolute text-xs bg-black bg-opacity-50 text-white px-2 py-1 rounded">
                      请扫码支付 ¥{getFinalAmount().toFixed(2)} （不能多付也不能少付）
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-300">
                  金额：¥{getFinalAmount().toFixed(2)}
                </p>
                
                {/* 支付说明 */}
                {alipayConfig?.paymentMethod === 'qrcode' && (
                  <p className="text-xs text-yellow-400 mt-2">
                    <i className="fa-solid fa-circle-info mr-1"></i> 请在支付成功后点击"我已完成支付"按钮
                  </p>
                )}
              </div>
              
              <div className="space-y-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleAlipayPayConfirm()}
                  disabled={paymentLoading}
                  className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-medium rounded-lg shadow-md shadow-blue-500/20 hover:shadow-blue-500/40 transition-all"
                >
                  {paymentLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      处理中...
                    </div>
                  ) : (
                    '我已完成支付'
                  )}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsAlipayPayModalOpen(false)}
                  disabled={paymentLoading}
                  className="w-full py-2.5 bg-gray-700 text-white font-medium rounded-lg"
                >
                  取消
                </motion.button>
              </div>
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

export default RechargePage;