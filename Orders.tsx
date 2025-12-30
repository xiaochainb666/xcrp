import React, { useState, useEffect } from 'react';
import NavMenu from '@/components/NavMenu';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import OrderDetailModal from '@/components/OrderDetailModal';
import { dbService } from '@/mocks/dbService';

// 定义订单项接口
interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  deliveryMethod?: 'auto' | 'manual';
  cdks?: string[]; // 卡密数组字段
}

// 定义订单接口
export interface Order {
  id: string;
  date: string;
  status: 'pending' | 'completed' | 'cancelled' | 'shipped';
  items: OrderItem[];
  total: number;
  paymentMethod: string;
  username?: string;
  refundStatus?: string;
  refundReason?: string;
  refundAmount?: number;
  refundRejectReason?: string;
}

const Orders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStatusFilter, setActiveStatusFilter] = useState<string>('all');
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [refundReason, setRefundReason] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [isRefundReasonModalOpen, setIsRefundReasonModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  

  // 获取订单状态的中文名称
  const getStatusText = (status: string, refundStatus?: string): string => {
    // 如果有退款状态，优先显示退款状态
    if (refundStatus === 'requested') {
      return '售后中';
    } else if (refundStatus === 'approved') {
      return '已成功退款';
    } else if (refundStatus === 'rejected') {
      return '售后被驳回';
    }
    
    switch (status) {
      case 'completed':
        return '已完成';
      case 'shipped':
        return '已发货';
      default:
        return '未知状态';
    }
  };

  // 获取订单状态对应的样式类
  const getStatusClass = (status: string, refundStatus?: string): string => {
    // 如果有退款状态，优先使用退款状态的样式
    if (refundStatus === 'requested') {
      return 'bg-yellow-500/20 text-yellow-400'; // 售后中 - 黄色
    } else if (refundStatus === 'approved') {
      return 'bg-purple-500/20 text-purple-400'; // 已成功退款 - 紫色
    } else if (refundStatus === 'rejected') {
      return 'bg-red-500/20 text-red-400'; // 售后被驳回 - 红色
    }
    
    switch (status) {
      case 'completed':
        return 'bg-green-500/20 text-green-400'; // 已完成 - 绿色
      case 'shipped':
        return 'bg-blue-500/20 text-blue-400'; // 已发货 - 蓝色
      default:
        return 'bg-gray-500/20 text-gray-400'; // 未知状态 - 灰色
    }
  };

  // 初始化时获取订单数据
  useEffect(() => {
     // 模拟API请求延迟
    setTimeout(() => {
      const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
      if (user) {
        // 使用数据库服务获取用户订单
        const userOrders = dbService.getUserOrders(user.username);
        
        // 按日期降序排序（最新的订单在上面）
        const sortedOrders = [...userOrders].sort((a, b) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        
        setOrders(sortedOrders);
      }
  setLoading(false);
    }, 800);
  }, []);

  // 过滤订单列表
  const filteredOrders = activeStatusFilter === 'all' 
    ? orders 
    : activeStatusFilter === 'refunding'
      ? orders.filter(order => order.refundStatus === 'requested')
      : orders.filter(order => order.status === activeStatusFilter);

  // 处理状态筛选
  const handleStatusFilter = (status: string) => {
    setActiveStatusFilter(status);
  };

  // 格式化日期
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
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
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">我的订单</h1>
            <p className="text-gray-400">
              {orders.length > 0 
                ? `共 ${orders.length} 个订单` 
                : '暂无订单记录'}
            </p>
          </div>

           {/* 订单状态筛选器 */}
          {orders.length > 0 && (
            <motion.div 
              className="mb-8 overflow-x-auto pb-2"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex space-x-2 min-w-max">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleStatusFilter('all')}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    activeStatusFilter === 'all'
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/20'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  全部订单
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleStatusFilter('completed')}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    activeStatusFilter === 'completed'
                      ? 'bg-green-500 text-white shadow-lg shadow-green-500/20'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  已完成
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleStatusFilter('refunding')}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    activeStatusFilter === 'refunding'
                      ? 'bg-yellow-500 text-white shadow-lg shadow-yellow-500/20'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  售后中
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* 订单列表 */}
          {filteredOrders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-8 text-center border border-gray-700"
            >
              <div className="bg-gray-700 rounded-full p-6 inline-block mb-4">
                <i className="fa-solid fa-receipt text-4xl text-gray-500"></i>
              </div>
              <h2 className="text-xl font-bold mb-2">暂无订单</h2>
              <p className="text-gray-400 mb-6">
                {activeStatusFilter === 'all' 
                  ? '您还没有任何订单记录' 
                  : `没有${getStatusText(activeStatusFilter)}的订单`}
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.location.href = '/products'}
                className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg"
              >
                浏览商品
              </motion.button>
            </motion.div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-xl overflow-hidden border border-gray-700 hover:border-purple-700/50 transition-all shadow-lg hover:shadow-purple-500/10"
                  >
                    {/* 订单头部 */}
                    <div className="p-4 border-b border-gray-700">
                      <div className="flex justify-between items-center mb-2">
                        <div className="font-mono text-sm bg-gray-700 px-2 py-1 rounded">{order.id}</div>
                         <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusClass(order.status, order.refundStatus)}`}>
                           {getStatusText(order.status, order.refundStatus)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">下单时间: {formatDate(order.date)}</span>
                        <span className="font-bold text-white">¥{order.total.toFixed(2)}</span>
                      </div>
                    </div>
                    
                    {/* 订单商品列表 */}
                    <div className="p-4">
                      <div className="space-y-3">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex items-center">
                            <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-700 mr-3 flex-shrink-0">
                              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-grow">
                              <h4 className="text-white font-medium">{item.name}</h4>
                              <div className="flex justify-between items-center mt-1">
                                <span className="text-gray-400 text-sm">数量: {item.quantity}</span>
                                <span className="text-gray-400 text-sm">{item.deliveryMethod === 'auto' ? '自助发货' : '人工发货'}</span>
                              </div>
                            </div>
                            <div className="font-medium text-white ml-4">¥{item.price.toFixed(2)}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* 订单底部 */}
                    <div className="p-4 bg-gray-900/50 border-t border-gray-700">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">支付方式: {order.paymentMethod}</span>
                         <div className="flex space-x-2">
                           <button 
                             onClick={() => {
                               setDetailOrder(order);
                               setIsDetailModalOpen(true);
                             }}
                             className="px-3 py-1 bg-green-700 text-sm text-white rounded hover:bg-green-600 transition-colors"
                           >
                             <i className="fa-solid fa-eye mr-1"></i> 查看详情
                           </button>
                            {order.status === 'completed' && !order.refundStatus && (
                              <button 
                                className="px-3 py-1 bg-red-700 text-sm text-white rounded hover:bg-red-600 transition-colors"
                                onClick={() => {
                                  setSelectedOrder(order);
                                  setRefundAmount(order.total.toFixed(2));
                                  setIsRefundModalOpen(true);
                                }}
                              >
                                <i className="fa-solid fa-headset mr-1"></i> 申请售后
                              </button>
                            )}
                             {order.refundStatus === 'requested' && (
                               <span className="px-3 py-1 bg-yellow-700 text-sm text-white rounded">
                                 <i className="fa-solid fa-clock mr-1"></i> 待处理
                               </span>
                             )}
                              {order.refundStatus === 'rejected' && (order.refundRejectReason || order.refundReason) && (
                                <motion.button 
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  className="px-3 py-1 bg-yellow-600 text-sm text-white rounded hover:bg-yellow-500 transition-colors"
                                  onClick={() => {
                                    setSelectedOrder(order);
                                    setIsRefundReasonModalOpen(true);
                                  }}
                                >
                                  <i className="fa-solid fa-circle-info mr-1"></i> 查看原因
                                </motion.button>
                              )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
      
      {/* 售后申请模态框 */}
      {isRefundModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            className="bg-gray-800 rounded-2xl border border-red-900/30 shadow-xl w-full max-w-md overflow-hidden"
          >
            <div className="py-6 px-8">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">申请售后</h2>
                <button 
                  onClick={() => setIsRefundModalOpen(false)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <i className="fa-solid fa-times"></i>
                </button>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                if (!selectedOrder) return;
                
                  // 使用数据库服务更新订单
                 if (selectedOrder && !selectedOrder.refundStatus) {
                   const updatedOrder = {
                     ...selectedOrder,
                     refundStatus: 'requested',
                     refundReason,
                     refundAmount: parseFloat(refundAmount)
                   };
                   
                   dbService.updateOrder(updatedOrder);
                   // 重新加载用户订单
                   const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
                   if (user) {
                     const userOrders = dbService.getUserOrders(user.username);
                     setOrders(userOrders);
                   }
                 } else {
                   toast.error('该订单已经申请过售后，无法再次申请');
                   return;
                 }
                
                 window.alert('退款申请已提交，请等待管理员处理');
                setIsRefundModalOpen(false);
              }} className="space-y-4">
                <div>
                  <label htmlFor="refund-reason" className="block text-sm font-medium text-gray-300 mb-1">
                    退款原因
                  </label>
                  <textarea
                    id="refund-reason"
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="请详细说明您申请退款的原因..."
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="contact-info" className="block text-sm font-medium text-gray-300 mb-1">
                    联系方式
                  </label>
                  <input
                    type="text"
                    id="contact-info"
                    placeholder="请输入您的QQ号或其他联系方式"
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="refund-amount" className="block text-sm font-medium text-gray-300 mb-1">
                    退款金额
                  </label>
                  <input
                    type="number"
                    id="refund-amount"
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(e.target.value)}
                    min="0"
                    max={selectedOrder?.total || 0}
                    step="0.01"
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="输入退款金额"
                    required
                  />
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-red-600 to-orange-600 text-white font-medium rounded-lg shadow-md shadow-red-500/20 hover:shadow-red-500/40 transition-all"
                >
                  提交申请
                </motion.button>
              </form>
            </div>
          </motion.div>
        </div>
      )}

       {/* 退款原因查看模态框 */}
       {isRefundReasonModalOpen && selectedOrder && (
         <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
           <motion.div
             initial={{ scale: 0.9, y: 20, opacity: 0 }}
             animate={{ scale: 1, y: 0, opacity: 1 }}
             className="bg-gray-800 rounded-2xl border border-yellow-900/30 shadow-xl w-full max-w-md overflow-hidden"
           >
             <div className="py-6 px-8">
               <div className="flex justify-between items-center mb-4">
                 <h2 className="text-xl font-bold text-white">退款拒绝原因</h2>
                 <button 
                   onClick={() => setIsRefundReasonModalOpen(false)}
                   className="text-gray-400 hover:text-white transition-colors"
                 >
                   <i className="fa-solid fa-times"></i>
                 </button>
               </div>
               
               <div className="mb-6">
                 <div className="bg-gray-700 rounded-lg p-4">
                   <h3 className="text-lg font-medium text-white mb-2">订单信息</h3>
                   <div className="space-y-2 text-sm">
                     <div className="flex justify-between">
                       <span className="text-gray-400">订单编号:</span>
                       <span className="font-mono text-white">{selectedOrder.id}</span>
                     </div>
                     <div className="flex justify-between">
                       <span className="text-gray-400">申请金额:</span>
                       <span className="text-white">¥{selectedOrder.refundAmount?.toFixed(2) || '0.00'}</span>
                     </div>
                     <div className="flex justify-between">
                       <span className="text-gray-400">拒绝时间:</span>
                       <span className="text-white">{new Date().toLocaleString()}</span>
                     </div>
                   </div>
                 </div>
               </div>
               
               <div className="mb-6">
                 <label className="block text-sm font-medium text-gray-300 mb-2">
                    拒绝原因
                 </label>
                 <div className="bg-gray-700 rounded-lg p-4 min-h-[120px] border-l-4 border-yellow-500">
                    <p className="text-white">
                      {selectedOrder && (selectedOrder.refundRejectReason || selectedOrder.refundReason || '暂无拒绝原因')}
                    </p>
                 </div>
               </div>
               
               <motion.button
                 whileHover={{ scale: 1.02 }}
                 whileTap={{ scale: 0.98 }}
                 onClick={() => setIsRefundReasonModalOpen(false)}
                 className="w-full py-2.5 bg-gray-700 text-white font-medium rounded-lg"
               >
                 关闭
               </motion.button>
             </div>
           </motion.div>
         </div>
       )}

        {/* 订单详情模态框 */}
      <OrderDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        order={detailOrder}
      />
      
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

export default Orders;