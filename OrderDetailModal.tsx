import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

interface Transaction {
  id: string;
  username: string;
  email: string;
  amount: number;
  date: string;
  description: string;
  orderId?: string;
}

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  deliveryMethod?: 'auto' | 'manual';
  cdks?: string[]; // 添加卡密数组字段
}

interface OrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
}

const OrderDetailModal: React.FC<OrderDetailModalProps> = ({ isOpen, onClose, order }) => {
  // 格式化日期
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  };

  // 获取订单状态中文名称和样式
  const getStatusInfo = (status: string): { text: string; className: string } => {
    switch (status) {
      case 'pending':
        return { text: '待支付', className: 'bg-yellow-900/50 text-yellow-400' };
      case 'completed':
        return { text: '已完成', className: 'bg-green-900/50 text-green-400' };
      case 'cancelled':
        return { text: '已取消', className: 'bg-red-900/50 text-red-400' };
      case 'shipped':
        return { text: '已发货', className: 'bg-blue-900/50 text-blue-400' };
      default:
        return { text: '未知', className: 'bg-gray-700 text-gray-300' };
    }
  };

  // 处理外部点击关闭
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!order) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-auto"
            style={{ minHeight: '100vh' }}
            onClick={handleOverlayClick}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="bg-gray-800 rounded-2xl border border-blue-900/30 shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col"
              onClick={e => e.stopPropagation()}
              onMouseEnter={(e) => e.stopPropagation()} // 防止鼠标进入模态框触发关闭
              onMouseLeave={(e) => e.stopPropagation()} // 防止鼠标离开模态框触发关闭
            >
              {/* 模态框头部 */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 opacity-10 rounded-t-2xl"></div>
                <div className="py-6 px-8 relative flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="bg-blue-900/50 rounded-full p-2 mr-3">
                      <i className="fa-solid fa-file-invoice text-blue-400"></i>
                    </div>
                    <h2 className="text-xl font-bold text-white">订单详情</h2>
                  </div>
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

              {/* 订单信息概览 */}
              <div className="px-8 py-6 border-b border-gray-700">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <div className="mb-4">
                      <div className="text-sm text-gray-400 mb-1">订单号</div>
                      <div className="font-mono text-white bg-gray-700 px-3 py-1.5 rounded-lg inline-block">
                        {order.id}
                      </div>
                    </div>
                    <div className="mb-4">
                      <div className="text-sm text-gray-400 mb-1">购买日期</div>
                      <div className="text-white">{formatDate(order.date)}</div>
                    </div>
                    <div className="mb-4">
                      <div className="text-sm text-gray-400 mb-1">购买用户</div>
                      <div className="text-white">{order.username || '未知用户'}</div>
                    </div>
                  </div>
                  <div>
                    <div className="mb-4">
                      <div className="text-sm text-gray-400 mb-1">金额</div>
                      <div className="text-xl font-bold text-white">¥{order.total.toFixed(2)}</div>
                    </div>
                    <div className="mb-4">
                      <div className="text-sm text-gray-400 mb-1">支付方式</div>
                      <div className="text-white">{order.paymentMethod}</div>
                    </div>
                    <div className="mb-4">
                      <div className="text-sm text-gray-400 mb-1">状态</div>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusInfo(order.status).className}`}>
                        {getStatusInfo(order.status).text}
                      </span>
                    </div>
                    {order.refundStatus && (
                      <div className="mb-4">
                        <div className="text-sm text-gray-400 mb-1">退款状态</div>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          order.refundStatus === 'requested' ? 'bg-yellow-900/50 text-yellow-400' : 
                          order.refundStatus === 'approved' ? 'bg-green-900/50 text-green-400' : 
                          order.refundStatus === 'rejected' ? 'bg-red-900/50 text-red-400' : 
                          'bg-gray-700 text-gray-300'
                        }`}>
                          {order.refundStatus === 'requested' ? '退款申请中' : 
                           order.refundStatus === 'approved' ? '退款已批准' : 
                           order.refundStatus === 'rejected' ? '退款已拒绝' : 
                           order.refundStatus}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

               {/* 订单商品列表 */}
              <div className="flex-grow overflow-y-auto p-6">
                <h3 className="text-lg font-semibold text-white mb-4">购买的商品</h3>
                <div className="space-y-6">
                  {order.items && order.items.map((item: OrderItem, index: number) => (
                    <motion.div
                      key={item.id || index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className="bg-gray-700/50 rounded-lg overflow-hidden"
                    >
                      {/* 商品基本信息 */}
                      <div className="flex items-center p-4">
                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-600 mr-4 flex-shrink-0">
                          <img 
                            src={item.image || "https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=product%20placeholder%20image&sign=078ae1f7e3b3054ef5c1007cde49cda6"} 
                            alt={item.name} 
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-grow">
                          <h4 className="font-medium text-white">{item.name}</h4>
                          <div className="flex justify-between items-center mt-1">
                            <span className="text-gray-400 text-sm">数量: {item.quantity}</span>
                            <span className="text-sm text-gray-400">单价: ¥{item.price.toFixed(2)}</span>
                          </div>
                        </div>
                        <div className="font-medium text-white ml-4">
                          ¥{(item.price * item.quantity).toFixed(2)}
                        </div>
                      </div>
                      
                      {/* 卡密信息 */}
                      {item.cdks && item.cdks.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          transition={{ duration: 0.3, delay: 0.2 }}
                          className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 p-4 border-t border-purple-500/30"
                        >
                          <h5 className="text-sm font-medium text-purple-400 mb-3 flex items-center">
                            <i className="fa-solid fa-key mr-2"></i>
                            卡密信息
                          </h5>
                          <div className="space-y-3">
                            {item.cdks.map((cdk: string, cdkIndex: number) => (
                              <div 
                                key={cdkIndex} 
                                className="flex items-center justify-between bg-black/20 rounded-lg p-3 border border-purple-500/20"
                              >
                                <div className="font-mono text-sm text-green-400 break-all max-w-[60%]">
                                  {cdk}
                                </div>
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => {
                                    navigator.clipboard.writeText(cdk)
                                      .then(() => toast.success('卡密已复制到剪贴板'))
                                      .catch(() => toast.error('复制失败，请手动复制'));
                                  }}
                                  className="px-3 py-1 bg-green-700 text-xs text-white rounded hover:bg-green-600 transition-colors flex items-center"
                                >
                                  <i className="fa-solid fa-copy mr-1"></i> 复制
                                </motion.button>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </div>
                
                {/* 卡密使用说明 */}
                {order.items && order.items.some((item: OrderItem) => item.cdks && item.cdks.length > 0) && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3, delay: 0.4 }}
                    className="mt-6 p-4 bg-blue-900/20 rounded-lg border border-blue-500/30"
                  >
                    <h5 className="text-sm font-medium text-blue-400 mb-2 flex items-center">
                      <i className="fa-solid fa-circle-info mr-2"></i>
                      使用说明
                    </h5>
                    <ul className="text-xs text-gray-300 space-y-1 list-disc list-inside">
                      <li>点击"复制"按钮可复制卡密到剪贴板</li>
                      <li>请妥善保管您的卡密，一旦泄露将无法找回</li>
                      <li>如有使用问题，请联系客服处理</li>
                    </ul>
                  </motion.div>
                )}
              </div>

              {/* 底部按钮 */}
              <div className="p-4 border-t border-gray-700 flex justify-end">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onClose}
                  className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  关闭
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default OrderDetailModal;