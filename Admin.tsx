import React, { useState, useEffect } from "react";
import NavMenu from "@/components/NavMenu";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { dbService, Product, DatabaseConfig, dbInitializer } from "@/mocks/dbService";
import CustomerSupportAdminModal from "@/components/CustomerSupportAdminModal";
import OrderDetailModal from "@/components/OrderDetailModal";
import UserBalanceDetailModal from "@/components/UserBalanceDetailModal";
import UserEditModal from "@/components/UserEditModal";

const Admin: React.FC = () => {
  const [showOperationGuide, setShowOperationGuide] = useState(false);
    const navigate = useNavigate();
    const [isAdmin, setIsAdmin] = useState(false);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [activeTab, setActiveTab] = useState("dashboard");
    const [products, setProducts] = useState<Product[]>([]);

   const [newProduct, setNewProduct] = useState({
         id: "",
         name: "",
         description: "",
         price: 0,
         image: "",
         category: "membership",
         tags: [] as string[],
         featured: false,
         popularity: 0,
         deliveryMethod: "auto"
     });

      const [tagInput, setTagInput] = useState("");
      const [editingProduct, setEditingProduct] = useState<Product | null>(null);
         const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
         const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
         const [orderDetailModalOpen, setOrderDetailModalOpen] = useState(false);
         const [userBalanceModalOpen, setUserBalanceModalOpen] = useState(false);
         const [pendingRecharges, setPendingRecharges] = useState<any[]>([]);
        const [selectedOrder, setSelectedOrder] = useState<any>(null);
        
        // 订单管理相关状态
        const [allOrders, setAllOrders] = useState<any[]>([]);
        const [searchQuery, setSearchQuery] = useState("");
        const [filteredOrders, setFilteredOrders] = useState<any[]>([]);
        const [loading, setLoading] = useState(true);
      
     // 用户管理相关状态
     const [users, setUsers] = useState<any[]>([]);
     const [userSearchQuery, setUserSearchQuery] = useState("");
     const [editingUser, setEditingUser] = useState<any>(null);
     const [formData, setFormData] = useState<any>(null);
     
     // 获取过滤后的用户列表
     const filteredUsers = users.filter(user => {
         return user.username.toLowerCase().includes(userSearchQuery.toLowerCase()) || 
                user.email.toLowerCase().includes(userSearchQuery.toLowerCase());
     });
     
     // 获取总用户数
     const getTotalUsers = () => {
         return users.length;
     };
     
     // 获取今日活跃用户数
     const getTodayActiveUsers = () => {
         const today = new Date().toDateString();
         const userActivities = JSON.parse(localStorage.getItem("userActivities") || "[]");
         const todayActivities = userActivities.filter((activity: any) => {
             return new Date(activity.lastActive).toDateString() === today;
         });
         return todayActivities.length;
     };
     
     // 获取今日新用户数
     const getTodayNewUsers = () => {
         const today = new Date().toDateString();
         return users.filter(user => {
             return user.createdAt && new Date(user.createdAt).toDateString() === today;
         }).length;
     };
     
     // 保存用户编辑
     const handleSaveUser = (updatedUser: any) => {
         const updatedUsers = users.map(user => 
             user.username === updatedUser.username ? updatedUser : user
         );
         setUsers(updatedUsers);
         localStorage.setItem("users", JSON.stringify(updatedUsers));
         toast.success("用户信息更新成功");
         setEditingUser(null);
         setFormData(null);
     };

       useEffect(() => {
           const adminStatus = localStorage.getItem("isAdmin");

           if (adminStatus !== "true") {
               navigate("/");
               toast.error("您没有权限访问此页面");
           } else {
               setIsAdmin(true);
               // 使用数据库服务加载产品
               setProducts(dbService.getProducts());
               
               // 加载用户数据
               loadUsers();
               loadPendingRecharges();
               
                          // 定期同步数据（每1秒）
                          const syncInterval = setInterval(async () => {
                            try {
                              // 先从数据库拉取最新数据
                              await dbService.pullDataFromDatabase();
                              // 同步后刷新数据
                              setProducts(dbService.getProducts());
                              loadUsers();
                              loadPendingRecharges();
                            } catch (error) {
                              console.warn('定期同步数据失败:', error);
                            }
                          }, 1000);
                         
                         return () => clearInterval(syncInterval);
                       }
       }, [navigate]);

   const calculateTotalRevenue = (): string => {
    try {
      // 获取所有订单并计算总收入
      const orders = dbService.getOrders();
      const totalRevenue = orders
        .filter(order => order.status === 'completed')
        .reduce((sum, order) => sum + order.total, 0);
      
      return totalRevenue.toFixed(2);
    } catch (error) {
      console.error('计算总收入失败:', error);
      return "0.00";
    }
  };

     const calculateTotalUserBalance = (): string => {
        const users = dbService.getUsers();
        let totalBalance = 0;

        users.forEach((user) => {
            const wallet = dbService.getUserWallet(user.username);
            totalBalance += wallet.balance || 0;
        });

        return totalBalance.toFixed(2);
    };

     useEffect(() => {
        // 不需要在这里保存，因为增删改操作已经直接保存到dbService
        console.log('产品数据已更新');
    }, [products]);

    const handleLogout = () => {
        localStorage.removeItem("isAdmin");
        navigate("/");
        toast.success("已退出管理员后台");
    };

    const handleAddTag = () => {
        if (tagInput.trim() && !newProduct.tags.includes(tagInput.trim())) {
            setNewProduct({
                ...newProduct,
                tags: [...newProduct.tags, tagInput.trim()]
            });

            setTagInput("");
        }
    };

    const handleRemoveTag = (tagToRemove: string) => {
        setNewProduct({
            ...newProduct,
            tags: newProduct.tags.filter(tag => tag !== tagToRemove)
        });
    };

    const handleAddProduct = (e: React.FormEvent) => {
        e.preventDefault();

        if (!newProduct.name || !newProduct.description || newProduct.price <= 0) {
            toast.error("请填写必要的商品信息");
            return;
        }

        const id = `product-${Date.now()}`;

         // 使用数据库服务添加产品
        const productToAdd: Product = {
            ...newProduct,
            id,
            image: newProduct.image || "https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=product%20placeholder%20image&sign=078ae1f7e3b3054ef5c1007cde49cda6"
        };
        
        // 添加到数据库
        dbService.addProduct(productToAdd);
        // 更新本地状态
        setProducts(dbService.getProducts());
        resetForm();
        toast.success("商品添加成功");
    };

    const handleEditProduct = (product: Product) => {
        setEditingProduct(product);

        setNewProduct({
            ...product,
            deliveryMethod: product.deliveryMethod || "auto"
        });

        setActiveTab("addProduct");
    };

    const handleSaveEdit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!editingProduct)
            return;

        if (!newProduct.name || !newProduct.description || newProduct.price <= 0) {
            toast.error("请填写必要的商品信息");
            return;
        }

         // 使用数据库服务更新产品
        dbService.updateProduct(newProduct);
        // 更新本地状态
        setProducts(dbService.getProducts());
        
        resetForm();
        toast.success("商品更新成功");
    };

    const handleDeleteProduct = (productId: string) => {
        if (window.confirm("确定要删除这个商品吗？")) {
             // 使用数据库服务删除产品
            dbService.deleteProduct(productId);
            // 更新本地状态
            setProducts(dbService.getProducts());
            toast.success("商品已删除");
        }
    };

    const resetForm = () => {
        setNewProduct({
            id: "",
            name: "",
            description: "",
            price: 0,
            image: "",
            category: "membership",
            tags: [],
            featured: false,
            popularity: 0
        });

        setTagInput("");
        setEditingProduct(null);
    };

    useEffect(() => {
        const loadUnreadCount = () => {
            const conversations = JSON.parse(localStorage.getItem("customerServiceConversations") || "[]");
            const totalUnread = conversations.reduce((sum: number, conv: any) => sum + conv.unreadCount, 0);
            setUnreadMessagesCount(totalUnread);
        };

        if (isAdmin) {
            loadUnreadCount();
            const interval = setInterval(loadUnreadCount, 5000);
            return () => clearInterval(interval);
        }
      }, [isAdmin]);
      
        // 加载用户数据
        const loadUsers = () => {
            // 使用数据库服务加载用户
            setUsers(dbService.getUsers());
        };
        
        // 加载待受理充值请求
        const loadPendingRecharges = () => {
            try {
                // 获取所有待处理的充值请求
                const recharges = JSON.parse(localStorage.getItem('pendingRecharges') || '[]');
                setPendingRecharges(recharges);
            } catch (error) {
                console.error('加载待受理充值失败:', error);
                setPendingRecharges([]);
            }
        };
        
        // 获取待受理充值数量
        const getPendingRechargeCount = () => {
            try {
                const recharges = JSON.parse(localStorage.getItem('pendingRecharges') || '[]');
                return recharges.filter((r: any) => r.status === 'pending').length;
            } catch (error) {
                return 0;
            }
        };
      
       // 加载订单数据
      useEffect(() => {
        const loadOrders = () => {
          setLoading(true);
          try {
            // 使用数据库服务获取订单
            const orders = dbService.getOrders();
            setAllOrders(orders);
            setFilteredOrders(orders);
            
            // 如果没有订单数据，创建一些模拟订单
            if (orders.length === 0) {
              const mockOrders = [
                {
                  id: 'ORD-1678901234567',
                  date: new Date(Date.now() - 86400000).toISOString(), // 昨天
                  status: 'completed',
                  items: [
                    {
                      id: 'vip-monthly',
                      name: 'VIP月度会员',
                      price: 30,
                      quantity: 1,
                      image: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=FIVEM%20VIP%20Membership%20Card%2C%20glowing%20gold&sign=cbf39a5e0fd8d3759bb395f47410669b'
                    }
                  ],
                  total: 30,
                  paymentMethod: '余额支付',
                  username: 'testuser1'
                },
                {
                  id: 'ORD-1678814834567',
                  date: new Date(Date.now() - 172800000).toISOString(), // 前天
                  status: 'completed',
                  items: [
                    {
                      id: 'in-game-money-medium',
                      name: '游戏货币中礼包',
                      price: 45,
                      quantity: 1,
                      image: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=FIVEM%20In-game%20money%20pack%2C%20medium%20cash%20bundle&sign=f92c9fd97ff771dc4a96b936a5163237'
                    }
                  ],
                  total: 45,
                  paymentMethod: '余额支付',
                  username: 'testuser2'
                }
              ];
              
              // 保存模拟订单到数据库
              mockOrders.forEach(order => {
                dbService.addOrder(order);
              });
              
              setAllOrders(mockOrders);
              setFilteredOrders(mockOrders);
            }
          } catch (error) {
            console.error('加载订单数据失败:', error);
            toast.error('加载订单数据失败，请稍后再试');
          } finally {
            setLoading(false);
          }
        };
        
         loadOrders();
         loadPendingRecharges();
       }, []);
      
      // 应用搜索筛选
      useEffect(() => {
        if (searchQuery.trim() === '') {
          setFilteredOrders(allOrders);
        } else {
          const query = searchQuery.toLowerCase();
          const filtered = allOrders.filter(order => 
            order.id.toLowerCase().includes(query) || 
            (order.username && order.username.toLowerCase().includes(query))
          );
          setFilteredOrders(filtered);
        }
      }, [searchQuery, allOrders]);

      // 新增用户管理页面渲染函数
  const renderUserManagement = () => {
    return (
      <motion.div
        initial={{
          opacity: 0,
          y: 20
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          duration: 0.5
        }}
        className="space-y-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">用户管理</h2>
        </div>
        {/* 用户统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <motion.div
               className="bg-gray-800 rounded-xl p-6 border border-blue-900/30 shadow-lg"
               whileHover={{
                 scale: 1.02
               }}>
               <div className="flex items-center">
                 <div className="bg-blue-900/50 p-3 rounded-lg mr-4">
                   <i className="fa-solid fa-users text-2xl text-blue-400"></i>
                 </div>
                 <div>
                   <p className="text-gray-400 text-sm">总用户数</p>
                   <p className="text-2xl font-bold text-white">{getTotalUsers()}</p>
                 </div>
               </div>
             </motion.div>
             <motion.div
               className="bg-gray-800 rounded-xl p-6 border border-green-900/30 shadow-lg"
               whileHover={{
                 scale: 1.02
               }}>
               <div className="flex items-center">
                 <div className="bg-green-900/50 p-3 rounded-lg mr-4">
                   <i className="fa-solid fa-user-clock text-2xl text-green-400"></i>
                 </div>
                 <div>
                   <p className="text-gray-400 text-sm">今日活跃用户</p>
                   <p className="text-2xl font-bold text-white">{getTodayActiveUsers()}</p>
                 </div>
               </div>
             </motion.div>
             <motion.div
               className="bg-gray-800 rounded-xl p-6 border border-purple-900/30 shadow-lg"
               whileHover={{
                 scale: 1.02
               }}>
               <div className="flex items-center">
                 <div className="bg-purple-900/50 p-3 rounded-lg mr-4">
                   <i className="fa-solid fa-user-plus text-2xl text-purple-400"></i>
                 </div>
                 <div>
                   <p className="text-gray-400 text-sm">今日新用户</p>
                   <p className="text-2xl font-bold text-white">{getTodayNewUsers()}</p>
                 </div>
               </div>
             </motion.div>
           </div>
           
           {/* 用户搜索和列表 */}
           <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-lg">
             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
               <h3 className="text-lg font-semibold">用户列表</h3>
               <div className="relative w-full sm:w-64">
                 <input
                   type="text"
                   placeholder="搜索用户..."
                   value={userSearchQuery}
                   onChange={(e) => setUserSearchQuery(e.target.value)}
                   className="w-full px-4 py-2 pl-10 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                 />
                 <i className="fa-solid fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"></i>
               </div>
             </div>
             
             <div className="overflow-x-auto">
               <table
                 className="w-full min-w-[800px] bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
                 <thead className="bg-gray-700">
                   <tr>
                     <th
                       className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">用户名</th>
                     <th
                       className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">邮箱</th>
                     <th
                       className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">注册日期</th>
                     <th
                       className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">状态</th>
                     <th
                       className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">操作</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-gray-700">
                   {filteredUsers.length === 0 ? <tr>
                     <td colSpan={5} className="px-4 py-10 text-center text-gray-400">暂无用户数据
                                           </td>
                   </tr> : filteredUsers.map(
                     user => <tr key={user.username} className="hover:bg-gray-700/50 transition-colors">
                       <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-white">{user.username}</td>
                       <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">{user.email}</td>
                       <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">
                         {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '未知'}
                       </td>
                       <td className="px-4 py-3 whitespace-nowrap">
                         <span
                           className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-900/50 text-green-400">
                           正常
                         </span>
                       </td>
                       <td className="px-4 py-3 whitespace-nowrap text-sm">
                         <div className="flex space-x-2">
                           <motion.button
                             whileHover={{
                                 scale: 1.1
                             }}
                             whileTap={{
                                 scale: 0.9
                             }}
                             onClick={() => {
                               setEditingUser(user);
                               setFormData(user);
                             }}
                             className="text-blue-400 hover:text-blue-300">
                             <i className="fa-solid fa-pen-to-square"></i>
                           </motion.button>
                         </div>
                       </td>
                     </tr>
                   )}
                 </tbody>
               </table>
             </div>
           </div>
           
            {/* 用户编辑模态框 */}
            {editingUser && formData && (
              <UserEditModal 
                editingUser={editingUser} 
                formData={formData} 
                setEditingUser={setEditingUser} 
                setFormData={setFormData} 
                handleSaveUser={handleSaveUser} 
              />
            )}
         </motion.div>
       );
     };

         const renderContent = () => {
            switch (activeTab) {
            case "dashboard":
                return renderDashboard();
            case "products":
                return renderProducts();
            case "addProduct":
                return renderAddProduct();
            case "users":
                return renderUserManagement();
            case "orders":
                return renderOrderManagement();
            case "refund":
                return renderRefundManagement();
            case "database":
                return renderDatabaseSettings();
            case "databaseGuide":
                return renderDatabaseGuide();
            case "settings":
                return renderSettings();
            case "payment":
                return renderPaymentSettings();
            case "pendingRecharges":
                return renderPendingRecharges();
            default:
                return renderDashboard();
            }
        };

     const renderDashboard = () => {
         return (
             <motion.div
                 initial={{
                     opacity: 0,
                     y: 20
                 }}
                 animate={{
                     opacity: 1,
                     y: 0
                 }}
                 transition={{
                     duration: 0.5
                 }}
                 className="space-y-8">
                 <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">仪表盘</h2>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <motion.div
                        className="bg-gray-800 rounded-xl p-6 border border-purple-900/30 shadow-lg"
                        whileHover={{
                            scale: 1.02
                        }}>
                        <div className="flex items-center">
                            <div className="bg-purple-900/50 p-3 rounded-lg mr-4">
                                <i className="fa-solid fa-box text-2xl text-purple-400"></i>
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm">商品总数</p>
                                <p className="text-2xl font-bold text-white">{products.length}</p>
                            </div>
                        </div>
                    </motion.div>
                     <motion.div
                        className="bg-gray-800 rounded-xl p-6 border border-green-900/30 shadow-lg cursor-pointer"
                        whileHover={{
                            scale: 1.02,
                            boxShadow: '0 20px 25px -5px rgba(34, 197, 94, 0.1), 0 10px 10px -5px rgba(34, 197, 94, 0.04)'
                        }}
                        whileTap={{
                            scale: 0.98
                        }}
                        onClick={() => setOrderDetailModalOpen(true)}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <div className="bg-green-900/50 p-3 rounded-lg mr-4">
                                    <i className="fa-solid fa-money-bill-wave text-2xl text-green-400"></i>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-sm">付款金额累计</p>
                                    <p className="text-2xl font-bold text-white">¥{calculateTotalRevenue()}
                                    </p>
                                </div>
                            </div>
                            <div className="bg-green-900/20 p-2 rounded-lg">
                                <i className="fa-solid fa-arrow-right text-green-400"></i>
                            </div>
                        </div>
                     </motion.div>
                      <motion.div
                       className="bg-gray-800 rounded-xl p-6 border border-blue-900/30 shadow-lg cursor-pointer"
                       whileHover={{
                           scale: 1.02,
                           boxShadow: '0 20px 25px -5px rgba(59, 130, 246, 0.1), 0 10px 10px -5px rgba(59, 130, 246, 0.04)'
                       }}
                       whileTap={{
                           scale: 0.98
                       }}
                       onClick={() => setUserBalanceModalOpen(true)}
                   >
                       <div className="flex items-center justify-between">
                           <div className="flex items-center">
                               <div className="bg-blue-900/50 p-3 rounded-lg mr-4"><i className="fa-solid fa-wallet text-2xl text-blue-400"></i>
                               </div>
                               <div>
                                   <p className="text-gray-400 text-sm">所有用户剩余金额</p>
                                   <p className="text-2xl font-bold text-white">¥{calculateTotalUserBalance()}
                                   </p>
                               </div>
                           </div>
                           <div className="bg-blue-900/20 p-2 rounded-lg">
                               <i className="fa-solid fa-arrow-right text-blue-400"></i>
                           </div>
                       </div>
                   </motion.div>
                   

                 </div>
                   <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-lg">
                        <h3 className="text-lg font-semibold mb-4">管理快速入口</h3>
                        
                        {/* 部署按钮 */}
                         <div className="mb-6">
                           <motion.button
                             whileHover={{ scale: 1.02 }}
                             whileTap={{ scale: 0.98 }}
                             onClick={() => navigate('/deploy-guide')}
                             className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl shadow-lg shadow-green-500/20 hover:shadow-green-500/40 transition-all flex items-center justify-center"
                           >
                             <i className="fa-solid fa-server mr-2"></i>
                             查看完整部署指南
                           </motion.button>
                         </div>
                        <div
                           className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                           <motion.button
                               whileHover={{ scale: 1.05 }}
                               whileTap={{ scale: 0.95 }}
                               onClick={() => setActiveTab("dashboard")}
                               className="p-4 bg-gray-700 rounded-lg text-center hover:bg-gray-600 transition-colors">
                               <i className="fa-solid fa-gauge text-xl text-purple-400 mb-2 block"></i>
                               <p>仪表盘</p>
                           </motion.button>
                           <motion.button
                               whileHover={{
                                   scale: 1.05
                               }}
                               whileTap={{
                                   scale: 0.95
                               }}
                               onClick={() => setActiveTab("products")}
                               className="p-4 bg-gray-700 rounded-lg text-center hover:bg-gray-600 transition-colors">
                               <i className="fa-solid fa-boxes-stacked text-xl text-purple-400 mb-2 block"></i>
                               <p>商品管理</p>
                           </motion.button>
                           <motion.button
                               whileHover={{
                                   scale: 1.05
                               }}
                               whileTap={{
                                   scale: 0.95
                               }}
                               onClick={() => setActiveTab("orders")}
                               className="p-4 bg-gray-700 rounded-lg text-center hover:bg-gray-600 transition-colors">
                               <i className="fa-solid fa-file-invoice text-xl text-red-400 mb-2 block"></i>
                               <p>订单管理</p>
                           </motion.button>
                           <motion.button
                               whileHover={{
                                   scale: 1.05
                               }}
                               whileTap={{
                                   scale: 0.95
                               }}
                               onClick={() => setActiveTab("users")}
                               className="p-4 bg-gray-700 rounded-lg text-center hover:bg-gray-600 transition-colors">
                               <i className="fa-solid fa-users text-xl text-blue-400 mb-2 block"></i>
                               <p>用户管理</p>
                           </motion.button>
                           <motion.button
                               whileHover={{
                                   scale: 1.05
                               }}
                               whileTap={{
                                   scale: 0.95
                               }}
                               onClick={() => setActiveTab("refund")}
                               className="p-4 bg-gray-700 rounded-lg text-center hover:bg-gray-600 transition-colors">
                               <i className="fa-solid fa-headset text-xl text-yellow-400 mb-2 block"></i>
                               <p>售后管理</p>
                           </motion.button>
                           <motion.button
                               whileHover={{
                                   scale: 1.05
                               }}
                               whileTap={{
                                   scale: 0.95
                               }}
                                onClick={() => navigate("/admin/cdk")}
                               className="p-4 bg-gray-700 rounded-lg text-center hover:bg-gray-600 transition-colors">
                               <i className="fa-solid fa-ticket text-xl text-yellow-400 mb-2 block"></i>
                               <p>CDK管理</p>
                               <p className="text-xs text-gray-400 mt-1">支持余额和商品CDK</p>
                           </motion.button>
                           <motion.button
                               whileHover={{
                                   scale: 1.05
                               }}
                               whileTap={{
                                   scale: 0.95
                               }}
                               onClick={() => setIsSupportModalOpen(true)}
                               className="p-4 bg-gray-700 rounded-lg text-center hover:bg-gray-600 transition-colors relative">
                               <i className="fa-solid fa-headset text-xl text-green-400 mb-2 block"></i>
                               <p>回复咨询</p>
                               {unreadMessagesCount > 0 && <span
                                   className="absolute top-2 right-2 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                                   {unreadMessagesCount}
                               </span>}
                           </motion.button>
                           <motion.button
                               whileHover={{
                                   scale: 1.05
                               }}
                               whileTap={{
                                   scale: 0.95
                               }}
                               onClick={() => setActiveTab("pendingRecharges")}
                               className="p-4 bg-gray-700 rounded-lg text-center hover:bg-gray-600 transition-colors">
                               <i className="fa-solid fa-money-bill-transfer text-xl text-yellow-400 mb-2 block"></i>
                               <p>充值待受理</p>
                               {getPendingRechargeCount() > 0 && <span
                                   className="absolute top-2 right-2 bg-yellow-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                                   {getPendingRechargeCount()}
                               </span>}
                           </motion.button>
                           <motion.button
                               whileHover={{
                                   scale: 1.05
                               }}
                               whileTap={{
                                   scale: 0.95
                               }}
                               onClick={() => setActiveTab("database")}
                               className="p-4 bg-gray-700 rounded-lg text-center hover:bg-gray-600 transition-colors">
                               <i className="fa-solid fa-database text-xl text-cyan-400 mb-2 block"></i>
                               <p>数据库设置</p>
                           </motion.button>
                           <motion.button
                               whileHover={{
                                   scale: 1.05
                               }}
                               whileTap={{
                                   scale: 0.95
                               }}
                               onClick={() => setActiveTab('databaseGuide')}
                               className="p-4 bg-gray-700 rounded-lg text-center hover:bg-gray-600 transition-colors">
                               <i className="fa-solid fa-book text-xl text-blue-400 mb-2 block"></i>
                               <p>数据库指南</p>
                           </motion.button>
                           <motion.button
                               whileHover={{
                                   scale: 1.05
                               }}
                               whileTap={{
                                   scale: 0.95
                               }}
                               onClick={() => setActiveTab('payment')}
                               className="p-4 bg-gray-700 rounded-lg text-center hover:bg-gray-600 transition-colors">
                               <i className="fa-solid fa-credit-card text-xl text-green-400 mb-2 block"></i>
                               <p>支付配置</p>
                           </motion.button>
                           <motion.button
                               whileHover={{
                                   scale: 1.05
                               }}
                               whileTap={{
                                   scale: 0.95
                               }}
                               onClick={() => setActiveTab("settings")}
                               className="p-4 bg-gray-700 rounded-lg text-center hover:bg-gray-600 transition-colors">
                               <i className="fa-solid fa-gear text-xl text-orange-400 mb-2 block"></i>
                               <p>功能设置</p>
                           </motion.button>
                        </div>
                   </div>
                {}
                   <CustomerSupportAdminModal isOpen={isSupportModalOpen} onClose={() => setIsSupportModalOpen(false)} />
                   <OrderDetailModal isOpen={orderDetailModalOpen} onClose={() => setOrderDetailModalOpen(false)} order={selectedOrder} />
                   <UserBalanceDetailModal isOpen={userBalanceModalOpen} onClose={() => setUserBalanceModalOpen(false)} />
             </motion.div>
        );
    };

    const renderProducts = () => {
        return (
            <motion.div
                initial={{
                    opacity: 0,
                    y: 20
                }}
                animate={{
                    opacity: 1,
                    y: 0
                }}
                transition={{
                    duration: 0.5
                }}
                className="space-y-6">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold">商品管理</h2>
                    <motion.button
                        whileHover={{
                            scale: 1.05
                        }}
                        whileTap={{
                            scale: 0.95
                        }}
                        onClick={() => setActiveTab("addProduct")}
                        className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg">
                        <i className="fa-solid fa-plus mr-2"></i>添加商品
                                  </motion.button>
                </div>
                <div className="overflow-x-auto">
                    <table
                        className="w-full min-w-[800px] bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
                        <thead className="bg-gray-700">
                            <tr>
                                <th
                                    className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">ID</th>
                                <th
                                    className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">名称</th>
                                <th
                                    className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">价格</th>
                                <th
                                    className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">分类</th>
                                <th
                                    className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">是否热门</th>
                                <th
                                    className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">发货方式</th>
                                <th
                                    className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">操作</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {products.length === 0 ? <tr>
                                <td colSpan={6} className="px-4 py-10 text-center text-gray-400">暂无商品数据
                                              </td>
                            </tr> : products.map(
                                product => <tr key={product.id} className="hover:bg-gray-700/50 transition-colors">
                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">{product.id}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-white">{product.name}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">¥{product.price}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">{product.category}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <span
                                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${product.featured ? "bg-green-900/50 text-green-400" : "bg-gray-700 text-gray-400"}`}>
                                            {product.featured ? "是" : "否"}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <span
                                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${product.deliveryMethod === "auto" ? "bg-green-900/50 text-green-400" : "bg-yellow-900/50 text-yellow-400"}`}>
                                            {product.deliveryMethod === "auto" ? <>
                                                <i className="fa-solid fa-shipping-fast mr-1"></i>自助发货
                                                                           </> : <>
                                                <i className="fa-solid fa-person-gear mr-1"></i>人工发货
                                                                           </>}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-sm">
                                        <div className="flex space-x-2">
                                            <motion.button
                                                whileHover={{
                                                    scale: 1.1
                                                }}
                                                whileTap={{
                                                    scale: 0.9
                                                }}
                                                onClick={() => handleEditProduct(product)}
                                                className="text-blue-400 hover:text-blue-300">
                                                <i className="fa-solid fa-pen-to-square"></i>
                                            </motion.button>
                                            <motion.button
                                                whileHover={{
                                                    scale: 1.1
                                                }}
                                                whileTap={{
                                                    scale: 0.9
                                                }}
                                                onClick={() => handleDeleteProduct(product.id)}
                                                className="text-red-400 hover:text-red-300">
                                                <i className="fa-solid fa-trash"></i>
                                            </motion.button>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        );
    };

    const renderAddProduct = () => {
        return (
            <motion.div
                initial={{
                    opacity: 0,
                    y: 20
                }}
                animate={{
                    opacity: 1,
                    y: 0
                }}
                transition={{
                    duration: 0.5
                }}
                className="space-y-6">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold">{editingProduct ? "编辑商品" : "添加商品"}</h2>
                    <motion.button
                        whileHover={{
                            scale: 1.05
                        }}
                        whileTap={{
                            scale: 0.95
                        }}
                        onClick={resetForm}
                        className="px-4 py-2 bg-gray-700 text-white rounded-lg">取消
                                  </motion.button>
                </div>
                <form
                    onSubmit={editingProduct ? handleSaveEdit : handleAddProduct}
                    className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label
                                htmlFor="product-name"
                                className="block text-sm font-medium text-gray-300 mb-1">商品名称
                                              </label>
                            <input
                                type="text"
                                id="product-name"
                                value={newProduct.name}
                                onChange={e => setNewProduct({
                                    ...newProduct,
                                    name: e.target.value
                                })}
                                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                placeholder="输入商品名称"
                                required />
                        </div>
                        <div>
                            <label
                                htmlFor="product-price"
                                className="block text-sm font-medium text-gray-300 mb-1">价格
                                              </label>
                            <input
                                type="number"
                                id="product-price"
                                value={newProduct.price}
                                onChange={e => setNewProduct({
                                    ...newProduct,
                                    price: parseFloat(e.target.value) || 0
                                })}
                                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                placeholder="0.00"
                                min="0"
                                step="0.01"
                                required />
                        </div>
                        <div className="md:col-span-2">
                            <label
                                htmlFor="product-description"
                                className="block text-sm font-medium text-gray-300 mb-1">描述
                                              </label>
                            <textarea
                                id="product-description"
                                value={newProduct.description}
                                onChange={e => setNewProduct({
                                    ...newProduct,
                                    description: e.target.value
                                })}
                                rows={4}
                                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                placeholder="输入商品描述"
                                required />
                        </div>
                        <div className="md:col-span-2">
                            <label
                                htmlFor="product-image"
                                className="block text-sm font-medium text-gray-300 mb-1">图片URL
                                              </label>
                            <input
                                type="text"
                                id="product-image"
                                value={newProduct.image}
                                onChange={e => setNewProduct({
                                    ...newProduct,
                                    image: e.target.value
                                })}
                                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                placeholder="输入图片URL地址" />
                        </div>
                        <div>
                            <label
                                htmlFor="product-category"
                                className="block text-sm font-medium text-gray-300 mb-1">分类
                                              </label>
                            <select
                                id="product-category"
                                value={newProduct.category}
                                onChange={e => setNewProduct({
                                    ...newProduct,
                                    category: e.target.value
                                })}
                                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500">
                                <option value="membership">会员套餐</option>
                                <option value="currency">游戏货币</option>
                                <option value="customization">自定义内容</option>
                                <option value="license">许可证</option>
                                <option value="service">服务</option>
                            </select>
                        </div>
                        <div>
                            <label
                                htmlFor="product-popularity"
                                className="block text-sm font-medium text-gray-300 mb-1">人气值
                                              </label>
                            <input
                                type="number"
                                id="product-popularity"
                                value={newProduct.popularity}
                                onChange={e => setNewProduct({
                                    ...newProduct,
                                    popularity: parseInt(e.target.value) || 0
                                })}
                                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                placeholder="0"
                                min="0"
                                max="100" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">标签
                                        </label>
                        <div className="flex space-x-2 mb-2">
                            <input
                                type="text"
                                value={tagInput}
                                onChange={e => setTagInput(e.target.value)}
                                onKeyDown={e => e.key === "Enter" && handleAddTag()}
                                className="flex-grow px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                placeholder="输入标签后按回车添加" />
                            <button
                                type="button"
                                onClick={handleAddTag}
                                className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors">添加
                                              </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {newProduct.tags.map((tag, index) => <span
                                key={index}
                                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-700 text-gray-300">
                                {tag}
                                <button
                                    type="button"
                                    onClick={() => handleRemoveTag(tag)}
                                    className="ml-1.5 text-gray-400 hover:text-white">
                                    <i className="fa-solid fa-times text-xs"></i>
                                </button>
                            </span>)}
                        </div>
                    </div>
                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            id="product-featured"
                            checked={newProduct.featured}
                            onChange={e => setNewProduct({
                                ...newProduct,
                                featured: e.target.checked
                            })}
                            className="h-4 w-4 text-purple-600 bg-gray-700 rounded border-gray-600 focus:ring-purple-500" />
                        <label htmlFor="product-featured" className="ml-2 block text-sm text-gray-300">设为热门商品
                                        </label>
                    </div>
                    {}
                    <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-300 mb-2">发货方式
                                        </label>
                        <div className="flex space-x-4">
                            <label className="flex items-center cursor-pointer">
                                <input
                                    type="radio"
                                    name="deliveryMethod"
                                    value="auto"
                                    checked={newProduct.deliveryMethod === "auto"}
                                    onChange={e => setNewProduct({
                                        ...newProduct,
                                        deliveryMethod: e.target.value as "auto" | "manual"
                                    })}
                                    className="h-4 w-4 text-green-600 bg-gray-700 rounded border-gray-600 focus:ring-green-500" />
                                <span className="ml-2 text-sm text-gray-300">
                                    <i className="fa-solid fa-shipping-fast text-green-500 mr-1"></i>自助发货
                                                    </span>
                            </label>
                            <label className="flex items-center cursor-pointer">
                                <input
                                    type="radio"
                                    name="deliveryMethod"
                                    value="manual"
                                    checked={newProduct.deliveryMethod === "manual"}
                                    onChange={e => setNewProduct({
                                        ...newProduct,
                                        deliveryMethod: e.target.value as "auto" | "manual"
                                    })}
                                    className="h-4 w-4 text-yellow-600 bg-gray-700 rounded border-gray-600 focus:ring-yellow-500" />
                                <span className="ml-2 text-sm text-gray-300">
                                    <i className="fa-solid fa-person-gear text-yellow-500 mr-1"></i>人工发货
                                                    </span>
                            </label>
                        </div>
                    </div>
                    <motion.button
                        whileHover={{
                            scale: 1.02
                        }}
                        whileTap={{
                            scale: 0.98
                        }}
                        type="submit"
                        className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg shadow-md shadow-purple-500/20 hover:shadow-purple-500/40 transition-all">
                        {editingProduct ? "保存修改" : "添加商品"}
                    </motion.button>
                </form>
            </motion.div>
        );
    };

  // 订单管理页面渲染函数
   const renderOrderManagement = () => {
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
  
  // 计算总销售额
  const calculateTotalRevenue = (): string => {
    return filteredOrders
      .reduce((sum, order) => sum + order.total, 0)
      .toFixed(2);
  };
  
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 20
      }}
      animate={{
        opacity: 1,
        y: 0
      }}
      transition={{
        duration: 0.5
      }}
      className="space-y-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">订单管理</h2>
      </div>
      {/* 订单统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            className="bg-gray-800 rounded-xl p-6 border border-red-900/30 shadow-lg"
            whileHover={{
              scale: 1.02
            }}>
            <div className="flex items-center">
              <div className="bg-red-900/50 p-3 rounded-lg mr-4">
                <i className="fa-solid fa-file-invoice text-2xl text-red-400"></i>
              </div>
              <div>
                <p className="text-gray-400 text-sm">订单总数</p>
                <p className="text-2xl font-bold text-white">{filteredOrders.length}</p>
              </div>
            </div>
          </motion.div>
          <motion.div
            className="bg-gray-800 rounded-xl p-6 border border-green-900/30 shadow-lg"
            whileHover={{
              scale: 1.02
            }}>
            <div className="flex items-center">
              <div className="bg-green-900/50 p-3 rounded-lg mr-4">
                <i className="fa-solid fa-check-circle text-2xl text-green-400"></i>
              </div>
              <div>
                <p className="text-gray-400 text-sm">已完成订单</p>
                <p className="text-2xl font-bold text-white">{filteredOrders.filter(order => order.status === 'completed').length}</p>
              </div>
            </div>
          </motion.div>
          <motion.div
            className="bg-gray-800 rounded-xl p-6 border border-purple-900/30 shadow-lg"
            whileHover={{
              scale: 1.02
            }}>
            <div className="flex items-center">
              <div className="bg-purple-900/50 p-3 rounded-lg mr-4">
                <i className="fa-solid fa-money-bill-wave text-2xl text-purple-400"></i>
              </div>
              <div>
                <p className="text-gray-400 text-sm">销售额</p>
                <p className="text-2xl font-bold text-white">¥{calculateTotalRevenue()}</p>
              </div>
            </div>
          </motion.div>
        </div>
        
        {/* 搜索框 */}
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-lg">
          <div className="relative">
            <input
              type="text"
              placeholder="搜索订单号或用户名..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 pl-12 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <i className="fa-solid fa-search absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg"></i>
          </div>
        </div>
        
        {/* 订单列表 */}
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold">订单列表</h3>
            <div className="text-gray-400 text-sm">
              共 {filteredOrders.length} 条记录
            </div>
          </div>
          
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center px-4">
              <div className="bg-gray-700 rounded-full p-4 mb-4">
                <i className="fa-solid fa-file-invoice text-2xl text-gray-500"></i>
              </div>
              <h4 className="text-lg font-medium text-white mb-1">暂无订单数据</h4>
              <p className="text-gray-400">没有找到符合条件的订单</p>
            </div>
          ) : (
             <div className="overflow-x-auto">
               <table className="w-full min-w-[900px]">
                 <thead className="bg-gray-700">
                   <tr>
                     <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider rounded-tl-lg">订单号</th>
                     <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">用户名</th>
                     <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">购买日期</th>
                     <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">状态</th>
                     <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">支付方式</th>
                     <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">金额</th>
                     <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider rounded-tr-lg">操作</th>
                   </tr>
                 </thead>
                <tbody className="divide-y divide-gray-700">
                  {filteredOrders.map((order) => {
                    const statusInfo = getStatusInfo(order.status);
                    return (
                      <motion.tr 
                        key={order.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="hover:bg-gray-700/50 transition-colors"
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-mono text-sm bg-gray-700 px-2 py-1 rounded">{order.id}</div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-white">{order.username || '未知'}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">{formatDate(order.date)}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.className}`}>
                            {statusInfo.text}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">{order.paymentMethod}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-green-400 font-bold">¥{order.total.toFixed(2)}</td>
                         <td className="px-4 py-3 whitespace-nowrap text-sm">
                           <div className="flex space-x-2">
                              <motion.button
                               whileHover={{ scale: 1.05 }}
                               whileTap={{ scale: 0.95 }}
                               className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors flex items-center"
                               onClick={() => {
                                 setSelectedOrder(order);
                                 setOrderDetailModalOpen(true);
                               }}
                             >
                               <i className="fa-solid fa-eye mr-1"></i> 查看详情
                             </motion.button>
                           </div>
                         </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.div>
    );
  };
  
    // 数据库设置页面渲染函数
    // 数据库设置相关状态
   const [dbConfig, setDbConfig] = useState<DatabaseConfig>({
     host: '',
     port: 3306,
     user: '',
     password: '',
     database: 'fiverp_server' // 默认数据库名称
   });
   const [isConnecting, setIsConnecting] = useState(false);
   const [connectionStatus, setConnectionStatus] = useState(dbService.getConnection().getConnectionStatus());
   
   // 初始化时加载已保存的数据库配置
   useEffect(() => {
     const savedConfig = localStorage.getItem('databaseConfig');
     if (savedConfig) {
       try {
         setDbConfig(JSON.parse(savedConfig));
       } catch (error) {
         console.error('加载数据库配置失败:', error);
       }
     }
   }, []);
   
   // 数据库配置变更处理
   const handleConfigChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     const { name, value, type } = e.target;
     setDbConfig(prev => ({
       ...prev,
       [name]: type === 'number' ? parseInt(value) || 3306 : value
     }));
   };
   
    // 连接数据库处理
   const handleConnect = async () => {
     setIsConnecting(true);
     try {
       // 验证必填配置项
       if (!dbConfig.host || !dbConfig.user || !dbConfig.database) {
         toast.error('请填写完整的数据库连接信息');
         setIsConnecting(false);
         return;
       }
       
       // 保存配置
       dbService.getConnection().setConfig(dbConfig);
       
       // 尝试连接
       const success = await dbService.getConnection().connect();
       if (success) {
         toast.success('数据库连接成功');
         
         // 执行数据库架构初始化
         const schemaInitSuccess = await dbInitializer.initializeSchema();
         if (schemaInitSuccess) {
           toast.success('数据库架构初始化成功');
           
           //立即同步数据
           await dbService.syncData();
         } else {
           toast.warning('数据库架构初始化失败，使用已有架构');
         }
       } else {
         toast.error('数据库连接失败，请检查连接信息和服务器状态');
       }
     } catch (error) {
       toast.error('数据库连接出错: ' + (error as Error).message);
       console.error('数据库连接错误:', error);
     } finally {
       setIsConnecting(false);
       setConnectionStatus(dbService.getConnection().getConnectionStatus());
     }
   };
   
   // 断开数据库连接处理
   const handleDisconnect = () => {
     dbService.getConnection().disconnect();
     setConnectionStatus(dbService.getConnection().getConnectionStatus());
     toast.info('数据库连接已断开');
   };
   
  // 立即同步数据处理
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
          toast.info('正在验证数据库连接...');
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          toast.info('正在准备同步数据...');
          const users = dbService.getUsers();
          const products = dbService.getProducts();
          const orders = dbService.getOrders();
          const cdks = dbService.getCDKs();
          
          // 显示要同步的数据量
          toast.info(`将同步 ${users.length} 个用户, ${products.length} 个商品, ${orders.length} 个订单, ${cdks.length} 个CDK数据`);
          
          // 先检查是否有数据要同步
          if (users.length === 0 && products.length === 0 && orders.length === 0 && cdks.length === 0) {
            toast.warning('本地没有数据可同步，请先添加一些数据再同步');
            return;
          }
          
          // 执行完整的数据同步
          const success = await dbService.syncData();
          
          if (success) {
            toast.success('数据同步成功');
            // 刷新数据
            setProducts(dbService.getProducts());
            loadUsers();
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
          console.error('数据同步错误:', error);
          toast.error('数据同步出错: ' + (error as Error).message);
        }
      };
   
    // 功能设置页面渲染函数
    // 修改管理员密码相关状态
    const [currentAdminPassword, setCurrentAdminPassword] = useState('');
    const [newAdminPassword, setNewAdminPassword] = useState('');
    const [confirmAdminPassword, setConfirmAdminPassword] = useState('');
    const [isChangingAdminPassword, setIsChangingAdminPassword] = useState(false);
    
    // 处理修改管理员密码
    const handleChangeAdminPassword = () => {
      const ADMIN_PASSWORD = localStorage.getItem('adminPassword') || 'xiaochai198788';
      
      if (isChangingAdminPassword) {
        // 验证当前密码
        if (currentAdminPassword !== ADMIN_PASSWORD) {
          toast.error('当前密码错误');
          return;
        }
        
        if (!newAdminPassword || newAdminPassword.length < 6) {
          toast.error('新密码长度至少为6位');
          return;
        }
        
        if (newAdminPassword !== confirmAdminPassword) {
          toast.error('两次输入的新密码不一致');
          return;
        }
        
        // 保存新的管理员密码
        localStorage.setItem('adminPassword', newAdminPassword);
        toast.success('管理员密码修改成功');
        setIsChangingAdminPassword(false);
        setCurrentAdminPassword('');
        setNewAdminPassword('');
        setConfirmAdminPassword('');
      } else {
        setIsChangingAdminPassword(true);
      }
    };
    
    // 数据库设置页面渲染函数
    const renderDatabaseSettings = () => {
      
      return (
        <motion.div
          initial={{
            opacity: 0,
            y: 20
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          transition={{
            duration: 0.5
          }}
          className="space-y-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">数据库设置</h2>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border border-blue-900/30 shadow-lg">
           <h3 className="text-xl font-bold mb-6">数据库连接设置</h3>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
             <div className="md:col-span-2">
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
           </div>
           
           <div className="mt-8 flex flex-wrap gap-4">
             {connectionStatus.connected ? (
               <motion.button
                 whileHover={{ scale: 1.02 }}
                 whileTap={{ scale: 0.98 }}
                 onClick={handleDisconnect}
                 className="px-6 py-2 bg-red-600 text-white rounded-lg"
               >
                 断开连接
               </motion.button>
             ) : (
               <motion.button
                 whileHover={{ scale: 1.02 }}
                 whileTap={{ scale: 0.98 }}
                 onClick={handleConnect}
                 disabled={isConnecting || !dbConfig.host || !dbConfig.user || !dbConfig.database}
                 className={`px-6 py-2 rounded-lg ${
                   isConnecting || !dbConfig.host || !dbConfig.user || !dbConfig.database
                     ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                     : 'bg-blue-600 text-white'
                 }`}
               >
                 {isConnecting ? (
                   <>
                     <i className="fa-solid fa-circle-notch fa-spin mr-2"></i>
                     连接中...
                   </>
                 ) : (
                   <>
                     <i className="fa-solid fa-plug mr-2"></i>
                     连接数据库
                   </>
                 )}
               </motion.button>
             )}
             <motion.button
               whileHover={{ scale: 1.02 }}
               whileTap={{ scale: 0.98 }}
               onClick={handleSyncNow}
               disabled={!connectionStatus.connected || isConnecting}
               className={`px-6 py-2 rounded-lg ${
                 !connectionStatus.connected || isConnecting
                   ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                   : 'bg-green-600 text-white'
               }`}
             >
               <i className="fa-solid fa-sync-alt mr-2"></i>
               立即同步数据
             </motion.button>
           </div>
           
           {/* 连接状态信息 */}
           <div className="mt-6 p-4 bg-gray-900 rounded-lg">
             <h4 className="text-sm font-medium text-gray-300 mb-2">连接状态信息</h4>
             <div className="space-y-2 text-sm">
               <div className="flex justify-between">
                 <span className="text-gray-400">连接状态:</span>
                 <span className={connectionStatus.connected ? 'text-green-400' : 'text-red-400'}>
                   {connectionStatus.connected ? '已连接' : '未连接'}
                 </span>
               </div>
               <div className="flex justify-between">
                 <span className="text-gray-400">连接类型:</span>
                 <span className={connectionStatus.isRealConnection ? 'text-blue-400' : 'text-yellow-400'}>
                   {connectionStatus.isRealConnection ? '真实数据库' : '本地存储模式'}
                 </span>
               </div>
               {connectionStatus.config && (
                 <div className="flex justify-between">
                   <span className="text-gray-400">数据库主机:</span>
                   <span className="text-white">{connectionStatus.config.host}:{connectionStatus.config.port}</span>
                 </div>
               )}
               <div className="flex justify-between">
                 <span className="text-gray-400">最后同步时间:</span>
                 <span className="text-white">
                   {localStorage.getItem('lastSyncDate') 
                     ? new Date(localStorage.getItem('lastSyncDate') || '').toLocaleString() 
                     : '从未同步'}
                 </span>
               </div>
             </div>
           </div>
           
           {/* 使用说明 */}
           <div className="mt-6 p-4 bg-gray-900/50 rounded-lg border-l-4 border-yellow-500">
             <h4 className="text-sm font-medium text-yellow-400 mb-2">使用说明</h4>
                <ul className="text-xs text-gray-300 space-y-1 list-disc pl-4">
                 <li>请正确填写MySQL/MariaDB数据库的连接信息</li>
                 <li>此功能用于连接到您通过HeidiSQL管理的数据库</li>
                 <li>连接前请先在HeidiSQL中执行系统生成的SQL架构脚本创建表结构</li>
                 <li><strong className="text-yellow-400">重要：</strong>当前为模拟环境，数据同步功能仅模拟操作流程，不会实际写入大量数据到数据库</li>
                 <li>在模拟环境中，系统会先检查数据库连接，然后象征性地同步少量示例数据</li>
                  <li><strong className="text-yellow-400">重要：</strong>当前为模拟环境，数据同步功能仅模拟操作流程，不会实际写入大量数据到数据库</li>
                  <li>在模拟环境中，系统会先检查数据库连接，然后象征性地同步少量示例数据</li>
                  <li>系统会定期自动同步数据（每1秒一次）</li>
                  <li>在未连接数据库时，系统将使用本地存储（localStorage）</li>
                  <li>请确保数据库服务器已配置正确的远程访问权限和防火墙规则</li>
                  <li>生产环境中建议使用专用数据库账户，避免使用root账户</li>
                 <li>在模拟环境中，系统会先检查数据库连接，然后象征性地同步少量示例数据</li>
                 <li>系统会定期自动同步数据（每1秒一次）</li>
                 <li>在未连接数据库时，系统将使用本地存储（localStorage）</li>
                 <li>请确保数据库服务器已配置正确的远程访问权限和防火墙规则</li>
                 <li>生产环境中建议使用专用数据库账户，避免使用root账户</li>
               </ul>
           </div>
         </div>
       </motion.div>
     );
   };
   
   // 功能设置页面渲染函数
   const renderSettings = () => {
     return (
       <motion.div
         initial={{
           opacity: 0,
           y: 20
         }}
         animate={{
           opacity: 1,
           y: 0
         }}
         transition={{
           duration: 0.5
         }}
         className="space-y-8">
         <div className="flex justify-between items-center mb-4">
           <h2 className="text-xl font-bold">功能设置</h2>
         </div>
         
         {/* 管理员密码设置 */}
         <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.5, delay: 0.2 }}
           className="bg-gray-800 rounded-xl p-6 border border-orange-900/30 shadow-lg">
           <h3 className="text-xl font-bold mb-6 flex items-center">
             <i className="fa-solid fa-key text-orange-400 mr-2"></i>
             管理员密码设置
           </h3>
           
           <div className="space-y-4">
             {isChangingAdminPassword ? (
               <>
                 <div>
                   <label htmlFor="current-admin-password" className="block text-sm font-medium text-gray-300 mb-1">
                     当前密码
                   </label>
                   <input
                     type="password"
                     id="current-admin-password"
                     value={currentAdminPassword}
                     onChange={(e) => setCurrentAdminPassword(e.target.value)}
                     className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
                     placeholder="请输入当前管理员密码"
                   />
                 </div>
                 <div>
                   <label htmlFor="new-admin-password" className="block text-sm font-medium text-gray-300 mb-1">
                     新密码
                   </label>
                   <input
                     type="password"
                     id="new-admin-password"
                     value={newAdminPassword}
                     onChange={(e) => setNewAdminPassword(e.target.value)}
                     className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
                     placeholder="请输入新的管理员密码（至少6位）"
                   />
                 </div>
                 <div>
                   <label htmlFor="confirm-admin-password" className="block text-sm font-medium text-gray-300 mb-1">
                     确认新密码
                   </label>
                   <input
                     type="password"
                     id="confirm-admin-password"
                     value={confirmAdminPassword}
                     onChange={(e) => setConfirmAdminPassword(e.target.value)}
                     className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
                     placeholder="请再次输入新的管理员密码"
                   />
                 </div>
                 <div className="flex space-x-3">
                   <motion.button
                     whileHover={{ scale: 1.02 }}
                     whileTap={{ scale: 0.98 }}
                     onClick={handleChangeAdminPassword}
                     className="flex-1 py-2.5 bg-gradient-to-r from-orange-600 to-red-600 text-white font-medium rounded-lg shadow-md shadow-orange-500/20 hover:shadow-orange-500/40 transition-all"
                   >
                     确认修改
                   </motion.button>
                   <motion.button
                     whileHover={{ scale: 1.02 }}
                     whileTap={{ scale: 0.98 }}
                     onClick={() => {
                       setIsChangingAdminPassword(false);
                       setCurrentAdminPassword('');
                       setNewAdminPassword('');
                       setConfirmAdminPassword('');
                     }}
                     className="flex-1 py-2.5 bg-gray-700 text-white font-medium rounded-lg"
                   >
                     取消
                   </motion.button>
                 </div>
               </>
             ) : (
               <div className="flex justify-between items-center p-4 bg-gray-700/50 rounded-xl">
                 <div>
                   <p className="text-white font-medium">管理员密码</p>
                   <p className="text-gray-400 text-sm mt-1">当前使用的密码：已设置</p>
                 </div>
                 <motion.button
                   whileHover={{ scale: 1.05 }}
                   whileTap={{ scale: 0.95 }}
                   onClick={handleChangeAdminPassword}
                   className="px-6 py-2 bg-gradient-to-r from-orange-600 to-red-600 text-white font-medium rounded-lg shadow-md shadow-orange-500/20 hover:shadow-orange-500/40 transition-all"
                 >
                   修改密码
                 </motion.button>
               </div>
             )}
           </div>
           
           {/* 安全提示 */}
           <div className="mt-6 p-4 bg-gray-900/50 rounded-lg border-l-4 border-yellow-500">
             <h4 className="text-sm font-medium text-yellow-400 mb-2">安全提示</h4>
             <ul className="text-xs text-gray-300 space-y-1 list-disc pl-4">
               <li>请定期更换管理员密码以提高安全性</li>
               <li>密码建议包含字母、数字和特殊字符</li>
               <li>请勿将管理员密码告知他人</li>
               <li>如果忘记密码，需要重置localStorage才能恢复</li>
             </ul>
           </div>
         </motion.div>
         
         {/* 其他功能设置项 */}
         <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.5, delay: 0.3 }}
           className="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-lg">
           <h3 className="text-xl font-bold mb-6 flex items-center">
             <i className="fa-solid fa-shield-alt text-gray-400 mr-2"></i>
             安全设置
           </h3>
           
           <div className="space-y-4">
             <div className="flex justify-between items-center p-4 bg-gray-700/50 rounded-xl">
               <div>
                 <p className="text-white font-medium">双因素认证</p>
                 <p className="text-gray-400 text-sm mt-1">增强账户安全性</p>
               </div>
               <span className="px-3 py-1 bg-gray-700 text-sm text-gray-300 rounded-lg">
                 即将上线
               </span>
             </div>
             
             <div className="flex justify-between items-center p-4 bg-gray-700/50 rounded-xl">
               <div>
                 <p className="text-white font-medium">登录日志</p>
                 <p className="text-gray-400 text-sm mt-1">查看所有登录记录</p>
               </div>
               <span className="px-3 py-1 bg-gray-700 text-sm text-gray-300 rounded-lg">
                 即将上线
               </span>
             </div>
             
             <div className="flex justify-between items-center p-4 bg-gray-700/50 rounded-xl">
               <div>
                 <p className="text-white font-medium">安全问题</p>
                 <p className="text-gray-400 text-sm mt-1">设置密码找回问题</p>
               </div>
               <span className="px-3 py-1 bg-gray-700 text-sm text-gray-300 rounded-lg">
                 即将上线
               </span>
             </div>
           </div>
         </motion.div>
       </motion.div>
     );
   };
  
   // 售后处理页面渲染函数
  // 定义退款管理相关状态
  const [refundRequests, setRefundRequests] = useState<any[]>([]);
  const [refundLoading, setRefundLoading] = useState(true);
  
   // 加载退款申请数据
  useEffect(() => {
    const loadRefundRequests = () => {
      setRefundLoading(true);
      try {
        // 使用数据库服务获取有退款请求的订单
        const requests = dbService.getOrders().filter((order: any) => 
          order.refundStatus && order.refundStatus !== 'none'
        );
        setRefundRequests(requests);
      } catch (error) {
        console.error('加载退款申请失败:', error);
        toast.error('加载退款申请失败，请稍后再试');
      } finally {
        setRefundLoading(false);
      }
    };
    
    // 只有当当前显示的是退款管理页面时才加载数据
    if (activeTab === 'refund') {
      loadRefundRequests();
    }
  }, [activeTab]);
  
  const renderRefundManagement = () => {
     
   // 处理退款请求
    const handleRefundAction = (orderId: string, action: 'approve' | 'reject') => {
      try {
        // 使用数据库服务获取订单
        const order = dbService.getOrders().find((o: any) => o.id === orderId);
        if (order) {
          // 更新订单退款状态
          const newRefundStatus = action === 'approve' ? 'approved' : 'rejected';
          const updatedOrder = {
            ...order,
            refundStatus: newRefundStatus
          };
          
          // 如果批准退款，处理用户余额返还
          if (action === 'approve' && order.refundAmount) {
            const user = order.username;
            if (user) {
              const wallet = dbService.getUserWallet(user);
              const updatedWallet = {
                ...wallet,
                balance: wallet.balance + order.refundAmount,
                transactionHistory: [
                  {
                    id: Date.now().toString(),
                    type: 'refund',
                    amount: order.refundAmount,
                    date: new Date().toISOString(),
                    description: `订单退款: ${order.id}`
                  },
                  ...wallet.transactionHistory
                ]
              };
              dbService.updateUserWallet(user, updatedWallet);
            }
          }
          
          // 更新订单
          dbService.updateOrder(updatedOrder);
          
          // 刷新退款请求列表
          setRefundRequests(dbService.getOrders().filter((o: any) => 
            o.refundStatus && o.refundStatus !== 'none'
          ));
          
          toast.success(action === 'approve' ? '退款已批准' : '退款已拒绝');
        }
      } catch (error) {
        console.error('处理退款请求失败:', error);
        toast.error('处理退款请求失败，请稍后再试');
      }
    };
    
    // 获取退款状态中文名称和样式
    const getRefundStatusInfo = (status: string): { text: string; className: string } => {
      switch (status) {
        case 'requested':
          return { text: '待处理', className: 'bg-yellow-900/50 text-yellow-400' };
        case 'processing':
          return { text: '处理中', className: 'bg-blue-900/50 text-blue-400' };
        case 'approved':
          return { text: '已批准', className: 'bg-green-900/50 text-green-400' };
        case 'rejected':
          return { text: '已拒绝', className: 'bg-red-900/50 text-red-400' };
        default:
          return { text: '无', className: 'bg-gray-700 text-gray-300' };
      }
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
    
    return (
      <motion.div
        initial={{
          opacity: 0,
          y: 20
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          duration: 0.5
        }}
        className="space-y-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">售后管理</h2>
        </div>
        {/* 售后统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            className="bg-gray-800 rounded-xl p-6 border border-red-900/30 shadow-lg"
            whileHover={{
              scale: 1.02
            }}>
            <div className="flex items-center">
              <div className="bg-red-900/50 p-3 rounded-lg mr-4">
                <i className="fa-solid fa-headset text-2xl text-red-400"></i>
              </div>
              <div>
                <p className="text-gray-400 text-sm">退款申请总数</p>
                <p className="text-2xl font-bold text-white">{refundRequests.length}</p>
              </div>
            </div>
          </motion.div>
          <motion.div
            className="bg-gray-800 rounded-xl p-6 border border-yellow-900/30 shadow-lg"
            whileHover={{
              scale: 1.02
            }}>
            <div className="flex items-center">
              <div className="bg-yellow-900/50 p-3 rounded-lg mr-4">
                <i className="fa-solid fa-hourglass-half text-2xl text-yellow-400"></i>
              </div>
              <div>
                <p className="text-gray-400 text-sm">待处理退款</p>
                <p className="text-2xl font-bold text-white">{refundRequests.filter(req => req.refundStatus === 'requested').length}</p>
              </div>
            </div>
          </motion.div>
          <motion.div
            className="bg-gray-800 rounded-xl p-6 border border-green-900/30 shadow-lg"
            whileHover={{
              scale: 1.02
            }}>
            <div className="flex items-center">
              <div className="bg-green-900/50 p-3 rounded-lg mr-4">
                <i className="fa-solid fa-check-circle text-2xl text-green-400"></i>
              </div>
              <div>
                <p className="text-gray-400 text-sm">已完成处理</p>
                <p className="text-2xl font-bold text-white">{refundRequests.filter(req => ['approved', 'rejected'].includes(req.refundStatus)).length}</p>
              </div>
            </div>
          </motion.div>
        </div>
        
        {/* 退款申请列表 */}
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold">退款申请列表</h3>
          </div>
          
           {refundLoading ? (
            <div className="flex items-center justify-center h-40">
              <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : refundRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center px-4">
              <div className="bg-gray-700 rounded-full p-4 mb-4">
                <i className="fa-solid fa-headset text-2xl text-gray-500"></i>
              </div>
              <h4 className="text-lg font-medium text-white mb-1">暂无退款申请</h4>
              <p className="text-gray-400">没有找到待处理的退款申请</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead className="bg-gray-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider rounded-tl-lg">订单号</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">用户名</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">申请时间</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">退款金额</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">退款原因</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">状态</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider rounded-tr-lg">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {refundRequests.map((request) => {
                    const statusInfo = getRefundStatusInfo(request.refundStatus);
                    return (
                      <motion.tr 
                        key={request.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="hover:bg-gray-700/50 transition-colors"
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-mono text-sm bg-gray-700 px-2 py-1 rounded">{request.id}</div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-white">{request.username || '未知'}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">{formatDate(request.date)}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-red-400 font-bold">¥{request.refundAmount?.toFixed(2) || '0.00'}</td>
                        <td className="px-4 py-3 text-sm text-gray-300 max-w-xs">
                          <div className="truncate" title={request.refundReason}>{request.refundReason}</div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.className}`}>
                            {statusInfo.text}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm">
                          <div className="flex space-x-2">
                            {request.refundStatus === 'requested' && (
                              <>
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => handleRefundAction(request.id, 'approve')}
                                  className="text-green-400 hover:text-green-300"
                                >
                                  <i className="fa-solid fa-check"></i> 批准
                                </motion.button>
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                   onClick={() => {
                                     // 弹出拒绝原因输入框
                                     const reason = prompt("请输入拒绝退款的原因：");
                                     if (reason) {
                                       // 添加拒绝原因
                                       const updatedOrder = {...request, refundRejectReason: reason};
                                       dbService.updateOrder(updatedOrder);
                                       // 然后执行拒绝操作
                                       handleRefundAction(request.id, 'reject');
                                     }
                                   }}
                                   className="text-red-400 hover:text-red-300"
                                >
                                  <i className="fa-solid fa-xmark"></i> 拒绝
                                </motion.button>
                              </>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.div>
    );
  };

   if (!isAdmin) {
    return null;
  }
  
   // 数据导入/导出功能
  const handleExportData = () => {
    try {
      // 使用数据库服务导出数据
      const dataStr = dbService.exportData();
      
      // 创建JSON文件并下载
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `server_data_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success('数据导出成功');
    } catch (error) {
      console.error('导出数据失败:', error);
      toast.error('导出数据失败，请稍后再试');
    }
  };
  
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        if (event.target?.result) {
          // 使用数据库服务导入数据
          const success = dbService.importData(event.target.result as string);
          
          if (success) {
            toast.success('数据导入成功');
            // 刷新页面以应用新数据
            window.location.reload();
          } else {
            toast.error('导入数据失败，请检查文件格式');
          }
        }
      } catch (error) {
        console.error('导入数据失败:', error);
        toast.error('导入数据失败，请检查文件格式');
      }
    };
    reader.readAsText(file);
  };

     return (
        <div className="min-h-screen bg-gray-900 text-white flex flex-col">
            {/* 管理操作指导悬浮按钮 */}
            <div className="fixed bottom-6 right-6 z-50">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowOperationGuide(true)}
                className="bg-gradient-to-r from-purple-600 to-blue-600 text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center"
              >
                <i className="fa-solid fa-circle-question text-2xl"></i>
              </motion.button>
            </div>

            {/* 操作指导模态框 */}
            {showOperationGuide && (
              <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <motion.div
                  initial={{ scale: 0.9, y: 20, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  className="bg-gray-800 rounded-2xl border border-purple-900/30 shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden"
                >
                  <div className="sticky top-0 bg-gray-800 p-6 border-b border-gray-700">
                    <div className="flex justify-between items-center">
                      <h2 className="text-xl font-bold text-white">管理后台操作指南</h2>
                      <button 
                        onClick={() => setShowOperationGuide(false)}
                        className="text-gray-400 hover:text-white"
                      >
                        <i className="fa-solid fa-times"></i>
                      </button>
                    </div>
                  </div>
                  
                  <div className="p-6 overflow-y-auto max-h-[calc(90vh-100px)]">
                    <div className="space-y-8">
                      {/* 商品管理操作指南 */}
                      <div>
                        <h3 className="text-lg font-bold text-white mb-3 flex items-center">
                          <i className="fa-solid fa-boxes-stacked text-purple-400 mr-2"></i>
                          商品管理操作指南
                        </h3>
                        <div className="bg-gray-700/30 rounded-lg p-4 space-y-3 text-gray-300">
                          <p><strong className="text-white">1. 添加新商品：</strong>点击"商品管理"标签页，然后点击"添加商品"按钮，填写商品信息后点击"添加商品"提交。</p>
                          <p><strong className="text-white">2. 编辑已有商品：</strong>在商品列表中，点击对应商品的编辑图标（铅笔形状），修改信息后点击"保存修改"。</p>
                          <p><strong className="text-white">3. 删除商品：</strong>在商品列表中，点击对应商品的删除图标（垃圾桶形状），然后确认删除。</p>
                          <p><strong className="text-white">4. 查看商品列表：</strong>点击"商品管理"标签页，即可查看所有商品及其状态。</p>
                        </div>
                      </div>
                      
                      {/* 订单管理操作指南 */}
                      <div>
                        <h3 className="text-lg font-bold text-white mb-3 flex items-center">
                          <i className="fa-solid fa-file-invoice text-red-400 mr-2"></i>
                          订单管理操作指南
                        </h3>
                        <div className="bg-gray-700/30 rounded-lg p-4 space-y-3 text-gray-300">
                          <p><strong className="text-white">1. 查看订单列表：</strong>点击"订单管理"标签页，即可查看所有订单。</p>
                          <p><strong className="text-white">2. 搜索订单：</strong>在搜索框中输入订单号或用户名，可筛选订单。</p>
                          <p><strong className="text-white">3. 查看订单详情：</strong>点击订单行的查看图标（眼睛形状），可查看订单详细信息。</p>
                          <p><strong className="text-white">4. 处理退款申请：</strong>点击"售后管理"标签页，可处理用户的退款请求。</p>
                        </div>
                      </div>
                      
                      {/* 用户管理操作指南 */}
                      <div>
                        <h3 className="text-lg font-bold text-white mb-3 flex items-center">
                          <i className="fa-solid fa-users text-blue-400 mr-2"></i>
                          用户管理操作指南
                        </h3>
                        <div className="bg-gray-700/30 rounded-lg p-4 space-y-3 text-gray-300">
                          <p><strong className="text-white">1. 查看用户列表：</strong>点击"用户管理"标签页，即可查看所有用户。</p>
                          <p><strong className="text-white">2. 搜索用户：</strong>在搜索框中输入用户名或邮箱，可筛选用户。</p>
                          <p><strong className="text-white">3. 编辑用户信息：</strong>点击用户行的编辑图标（铅笔形状），可修改用户信息。</p>
                          <p><strong className="text-white">4. 查看用户统计：</strong>在用户管理页面顶部，可查看总用户数、今日活跃用户和今日新用户统计。</p>
                        </div>
                      </div>
                      
                      {/* 支付配置操作指南 */}
                      <div>
                        <h3 className="text-lg font-bold text-white mb-3 flex items-center">
                          <i className="fa-solid fa-credit-card text-green-400 mr-2"></i>
                          支付配置操作指南
                        </h3>
                        <div className="bg-gray-700/30 rounded-lg p-4 space-y-3 text-gray-300">
                          <p><strong className="text-white">1. 启用支付方式：</strong>点击"支付配置"标签页，找到对应支付方式，打开"启用"开关。</p>
                          <p><strong className="text-white">2. 配置微信支付：</strong>选择支付方式（静态二维码/JSAPI/H5），填写相应配置信息，点击"保存微信支付配置"。</p>
                          <p><strong className="text-white">3. 配置支付宝支付：</strong>选择支付方式（静态二维码/H5），填写相应配置信息，点击"保存支付宝支付配置"。</p>
                          <p><strong className="text-white">4. 配置IIIXU支付：</strong>选择支付方式，填写相应配置信息，点击"保存IIIXU支付配置"。</p>
                          <p className="text-yellow-400"><i className="fa-solid fa-circle-info mr-1"></i> 如果IIIXU支付找不到应用管理板块，可以使用静态二维码支付方式，只需上传收款二维码图片即可。</p>
                        </div>
                      </div>
                      
                      {/* 数据库设置操作指南 */}
                      <div>
                        <h3 className="text-lg font-bold text-white mb-3 flex items-center">
                          <i className="fa-solid fa-database text-cyan-400 mr-2"></i>
                          数据库设置操作指南
                        </h3>
                        <div className="bg-gray-700/30 rounded-lg p-4 space-y-3 text-gray-300">
                          <p><strong className="text-white">1. 连接数据库：</strong>点击"数据库设置"标签页，填写数据库连接信息，点击"连接数据库"按钮。</p>
                          <p><strong className="text-white">2. 同步数据：</strong>连接成功后，点击"立即同步数据"按钮，可将本地数据同步到数据库。</p>
                          <p><strong className="text-white">3. 获取数据库架构：</strong>点击"数据库指南"标签页，可查看并复制数据库架构脚本。</p>
                          <p><strong className="text-white">4. 断开连接：</strong>点击"断开连接"按钮，可断开与数据库的连接。</p>
                        </div>
                      </div>
                      
                      {/* 功能设置操作指南 */}
                      <div>
                        <h3 className="text-lg font-bold text-white mb-3 flex items-center">
                          <i className="fa-solid fa-gear text-orange-400 mr-2"></i>
                          功能设置操作指南
                        </h3>
                        <div className="bg-gray-700/30 rounded-lg p-4 space-y-3 text-gray-300">
                          <p><strong className="text-white">1. 修改管理员密码：</strong>点击"功能设置"标签页，点击"修改密码"按钮，按照提示修改密码。</p>
                          <p><strong className="text-white">2. 数据导入导出：</strong>在数据库设置页面，可以使用数据导入/导出功能进行数据备份和恢复。</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
            <NavMenu />
            <div className="container mx-auto px-4 py-8 flex-grow">
                {/* 数据库连接状态指示器 - 移动到标题上方 */}
                 <motion.div
                     className="mb-4 border-b border-gray-700"
                     initial={{
                         opacity: 0
                     }}
                     animate={{
                         opacity: 1
                     }}
                     transition={{
                         duration: 0.5,
                         delay: 0.2
                     }}>
                     <div className="flex items-center justify-between py-2">
                  <div className="flex items-center">
                     <span className={`inline-block w-3 h-3 rounded-full ${
                         connectionStatus.connected 
                             ? 'bg-green-500' 
                             : 'bg-red-500'
                     } mr-2`}></span>
                     <span className="text-sm text-gray-300">
                         {connectionStatus.connected 
                             ? `数据库连接成功 (${connectionStatus.isRealConnection ? '真实数据库' : '模拟模式'})` 
                             : '数据库未连接（使用本地存储）'}
                     </span>
                   </div>
                        <button 
                            onClick={() => setActiveTab('database')}
                            className="px-3 py-1 text-xs bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
                        >
                            数据库设置
                        </button>
                    </div>
                </motion.div>
                
                <div className="flex justify-between items-center mb-8">
                    <motion.h1
                        className="text-2xl md:text-3xl font-bold flex items-center"
                        initial={{
                            opacity: 0,
                            y: -20
                        }}
                        animate={{
                            opacity: 1,
                            y: 0
                        }}
                        transition={{
                            duration: 0.5
                        }}>
                        <i className="fa-solid fa-user-gear text-red-500 mr-3"></i>管理员后台
                                  </motion.h1>
                    <motion.button
                        whileHover={{
                            scale: 1.05
                        }}
                        whileTap={{
                            scale: 0.95
                        }}
                        onClick={handleLogout}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
                        <i className="fa-solid fa-right-from-bracket mr-2"></i>退出后台
                                  </motion.button>
                </div>
                {}
                {/* 管理菜单导航标签 */}
                <motion.div
                    className="mb-8 overflow-x-auto pb-2"
                    initial={{
                        opacity: 0
                    }}
                    animate={{
                        opacity: 1
                    }}
                    transition={{
                        duration: 0.5,
                        delay: 0.3
                    }}>
                    <div className="flex space-x-2 min-w-max">
                     <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setActiveTab('dashboard')}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                          activeTab === 'dashboard'
                              ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/20'
                              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                  >
                      <i className="fa-solid fa-gauge mr-2"></i>仪表盘
                  </motion.button>
                  <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setActiveTab('products')}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                          activeTab === 'products'
                              ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/20'
                              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                  >
                      <i className="fa-solid fa-boxes-stacked mr-2"></i>商品管理
                  </motion.button>
                  <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setActiveTab('orders')}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                          activeTab === 'orders'
                              ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/20'
                              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                  >
                      <i className="fa-solid fa-file-invoice mr-2"></i>订单管理
                  </motion.button>
                  <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setActiveTab('users')}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                          activeTab === 'users'
                              ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/20'
                              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                  >
                      <i className="fa-solid fa-users mr-2"></i>用户管理
                  </motion.button>
                  <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveTab('refund')}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      activeTab === 'refund'
                          ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/20'
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
              >
                  <i className="fa-solid fa-headset mr-2"></i>售后管理
              </motion.button>
              <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveTab('database')}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      activeTab === 'database'
                          ? 'bg-gradient-to-r from-blue-600 to-green-600 text-white shadow-lg shadow-blue-500/20'
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
              >
                  <i className="fa-solid fa-database mr-2"></i>数据库设置
              </motion.button>
  <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setActiveTab('databaseGuide');
                    // 自动复制架构脚本到剪贴板
                    setTimeout(() => {
                      const script = dbInitializer.exportSchemaScript();
                      navigator.clipboard.writeText(script).then(() => {
                        toast.info('数据库架构脚本已自动复制到剪贴板');
                      });
                    }, 500);
                  }}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      activeTab === 'databaseGuide'
                          ? 'bg-gradient-to-r from-blue-600 to-green-600 text-white shadow-lg shadow-blue-500/20'
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
              >
                  <i className="fa-solid fa-book mr-2"></i>数据库指南
  </motion.button>
  <motion.button
                   whileHover={{ scale: 1.05 }}
                   whileTap={{ scale: 0.95 }}
                   onClick={() => setActiveTab('payment')}
                   className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                       activeTab === 'payment'
                           ? 'bg-gradient-to-r from-green-600 to-blue-600 text-white shadow-lg shadow-green-500/20'
                           : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                   }`}
               >
                   <i className="fa-solid fa-credit-card mr-2"></i>支付配置
  </motion.button>
              <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveTab('settings')}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      activeTab === 'settings'
                          ? 'bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-lg shadow-orange-500/20'
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
              >
                  <i className="fa-solid fa-gear mr-2"></i>功能设置
              </motion.button>
                  </div>
                </motion.div>
                
                {/* 渲染拒绝退款模态框 */}
                {}
                <div
                    className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 shadow-lg">
                    {renderContent()}
                </div>
            </div>
            {}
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
     
     // 数据库指南页面渲染函数
      // 处理充值申请批准
      const handleApproveRecharge = (rechargeId: string) => {
          try {
              const recharges = JSON.parse(localStorage.getItem('pendingRecharges') || '[]');
              const rechargeIndex = recharges.findIndex((r: any) => r.id === rechargeId);
              
              if (rechargeIndex !== -1) {
                  const recharge = recharges[rechargeIndex];
                  
                  // 更新用户余额
                  const user = dbService.findUserByUsername(recharge.username);
                  if (user) {
                      const wallet = dbService.getUserWallet(user.username);
                      const updatedWallet = {
                          ...wallet,
                          balance: wallet.balance + recharge.amount,
                          transactionHistory: [
                              {
                                  id: Date.now().toString(),
                                  type: 'recharge',
                                  amount: recharge.amount,
                                  date: new Date().toISOString(),
                                  description: `管理员审核充值: ${recharge.id}`
                              },
                              ...wallet.transactionHistory
                          ]
                      };
                      dbService.updateUserWallet(user.username, updatedWallet);
                      
                      // 更新充值状态
                      recharges[rechargeIndex] = {
                          ...recharge,
                          status: 'approved',
                          approvedAt: new Date().toISOString(),
                          approvedBy: 'admin'
                      };
                      
                      localStorage.setItem('pendingRecharges', JSON.stringify(recharges));
                      // 更新状态
                      // 直接调用组件级别的loadPendingRecharges函数
                      toast.success(`成功为用户 ${recharge.username} 充值 ¥${recharge.amount.toFixed(2)}`);
                  } else {
                      toast.error('用户不存在');
                  }
              } else {
                  toast.error('充值记录不存在');
              }
          } catch (error) {
              console.error('处理充值申请失败:', error);
              toast.error('处理充值申请失败，请稍后再试');
          }
      };
      
      // 处理充值申请拒绝
      const handleRejectRecharge = (rechargeId: string, reason: string) => {
          try {
              const recharges = JSON.parse(localStorage.getItem('pendingRecharges') || '[]');
              const rechargeIndex = recharges.findIndex((r: any) => r.id === rechargeId);
              
              if (rechargeIndex !== -1) {
                  // 更新充值状态
                  recharges[rechargeIndex] = {
                      ...recharges[rechargeIndex],
                      status: 'rejected',
                      rejectedAt: new Date().toISOString(),
                      rejectedBy: 'admin',
                      rejectReason: reason
                  };
                  
                  localStorage.setItem('pendingRecharges', JSON.stringify(recharges));
                  // 更新状态
                      // 直接调用组件级别的loadPendingRecharges函数
                      toast.success('充值申请已拒绝');
                  } else {
                      toast.error('充值记录不存在');
                  }
          } catch (error) {
              console.error('处理充值申请失败:', error);
              toast.error('处理充值申请失败，请稍后再试');
          }
      };
      
        // 充值待受理页面渲染函数
       const renderPendingRecharges = () => {
            // 格式化日期
            const formatDate = (dateString: string): string => {
                try {
                    const date = new Date(dateString);
                    // 检查日期是否有效
                    if (isNaN(date.getTime())) {
                        return '无效日期';
                    }
                    return new Intl.DateTimeFormat('zh-CN', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit'
                    }).format(date);
                } catch (error) {
                    return '无效日期';
                }
            };
           
           // 获取充值状态信息
           const getStatusInfo = (status: string): { text: string; className: string } => {
               switch (status) {
                   case 'pending':
                       return { text: '待处理', className: 'bg-yellow-900/50 text-yellow-400' };
                   case 'approved':
                       return { text: '已批准', className: 'bg-green-900/50 text-green-400' };
                   case 'rejected':
                       return { text: '已拒绝', className: 'bg-red-900/50 text-red-400' };
                   default:
                       return { text: '未知', className: 'bg-gray-700 text-gray-300' };
               }
           };
           
           // 从localStorage获取数据，避免闭包问题
           const currentPendingRecharges = JSON.parse(localStorage.getItem('pendingRecharges') || '[]');
           
           return (
               <motion.div
                   initial={{
                       opacity: 0,
                       y: 20
                   }}
                   animate={{
                       opacity: 1,
                       y: 0
                   }}
                   transition={{
                       duration: 0.5
                   }}
                   className="space-y-8">
                   <div className="flex justify-between items-center mb-4">
                       <h2 className="text-xl font-bold">充值待受理</h2>
                   </div>
                   
                   {/* 统计卡片 */}
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                       <motion.div
                           className="bg-gray-800 rounded-xl p-6 border border-blue-900/30 shadow-lg"
                           whileHover={{
                               scale: 1.02
                           }}>
                           <div className="flex items-center">
                               <div className="bg-blue-900/50 p-3 rounded-lg mr-4">
                                   <i className="fa-solid fa-money-bill-transfer text-2xl text-blue-400"></i>
                               </div>
                               <div>
                                   <p className="text-gray-400 text-sm">总充值申请</p>
                                   <p className="text-2xl font-bold text-white">{currentPendingRecharges.length}</p>
                               </div>
                           </div>
                       </motion.div>
                       <motion.div
                           className="bg-gray-800 rounded-xl p-6 border border-yellow-900/30 shadow-lg"
                           whileHover={{
                               scale: 1.02
                           }}>
                           <div className="flex items-center">
                               <div className="bg-yellow-900/50 p-3 rounded-lg mr-4">
                                   <i className="fa-solid fa-hourglass-half text-2xl text-yellow-400"></i>
                               </div>
                               <div>
                                   <p className="text-gray-400 text-sm">待处理申请</p>
                                   <p className="text-2xl font-bold text-white">{currentPendingRecharges.filter((r: any) => r.status === 'pending').length}</p>
                               </div>
                           </div>
                       </motion.div>
                       <motion.div
                           className="bg-gray-800 rounded-xl p-6 border border-green-900/30 shadow-lg"
                           whileHover={{
                               scale: 1.02
                           }}>
                           <div className="flex items-center">
                               <div className="bg-green-900/50 p-3 rounded-lg mr-4">
                                   <i className="fa-solid fa-check-circle text-2xl text-green-400"></i>
                               </div>
                               <div>
                                   <p className="text-gray-400 text-sm">已处理申请</p>
                                   <p className="text-2xl font-bold text-white">{currentPendingRecharges.filter((r: any) => r.status !== 'pending').length}</p>
                               </div>
                           </div>
                       </motion.div>
                   </div>
                   
                   {/* 充值申请列表 */}
                   <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-lg">
                       <div className="flex justify-between items-center mb-6">
                           <h3 className="text-lg font-semibold">充值申请列表</h3>
                       </div>
                       
                       {currentPendingRecharges.length === 0 ? (
                           <div className="flex flex-col items-center justify-center h-64 text-center px-4">
                               <div className="bg-gray-700 rounded-full p-4 mb-4">
                                   <i className="fa-solid fa-money-bill-transfer text-2xl text-gray-500"></i>
                               </div>
                               <h4 className="text-lg font-medium text-white mb-1">暂无充值申请</h4>
                               <p className="text-gray-400">没有待处理的充值申请</p>
                           </div>
                       ) : (
                           <div className="overflow-x-auto">
                               <table className="w-full min-w-[900px]">
                                   <thead className="bg-gray-700">
                                       <tr>
                                           <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider rounded-tl-lg">申请ID</th>
                                           <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">用户名</th>
                                           <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">申请时间</th>
                                           <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">充值金额</th>
                                           <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">支付方式</th>
                                           <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">状态</th>
                                           <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider rounded-tr-lg">操作</th>
                                       </tr>
                                   </thead>
                                   <tbody className="divide-y divide-gray-700">
                                       {currentPendingRecharges.map((recharge: any) => {
                                           const statusInfo = getStatusInfo(recharge.status);
                                           return (
                                               <motion.tr
                                                   key={recharge.id}
                                                   initial={{ opacity: 0, y: 10 }}
                                                   animate={{ opacity: 1, y: 0 }}
                                                   transition={{ duration: 0.3 }}
                                                   className="hover:bg-gray-700/50 transition-colors"
                                               >
                                                   <td className="px-4 py-3 whitespace-nowrap">
                                                       <div className="font-mono text-sm bg-gray-700 px-2 py-1 rounded">{recharge.id}</div>
                                                   </td>
                                                   <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-white">{recharge.username || '未知'}</td>
                                                   <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">{formatDate(recharge.createdAt)}</td>
                                                   <td className="px-4 py-3 whitespace-nowrap text-sm text-green-400 font-bold">¥{recharge.amount.toFixed(2)}</td>
                                                   <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">
                                                       {recharge.paymentMethod || '静态二维码支付'}
                                                   </td>
                                                   <td className="px-4 py-3 whitespace-nowrap">
                                                       <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.className}`}>
                                                           {statusInfo.text}
                                                       </span>
                                                   </td>
                                                   <td className="px-4 py-3 whitespace-nowrap text-sm">
                                                       <div className="flex space-x-2">
                                                           {recharge.status === 'pending' && (
                                                               <>
                                                                   <motion.button
                                                                       whileHover={{ scale: 1.1 }}
                                                                       whileTap={{ scale: 0.9 }}
                                                                       onClick={() => handleApproveRecharge(recharge.id)}
                                                                       className="text-green-400 hover:text-green-300"
                                                                   >
                                                                       <i className="fa-solid fa-check"></i> 批准
                                                                   </motion.button>
                                                                   <motion.button
                                                                       whileHover={{ scale: 1.1 }}
                                                                       whileTap={{ scale: 0.9 }}
                                                                       onClick={() => {
                                                                           const reason = prompt("请输入拒绝充值的原因：");
                                                                           if (reason) {
                                                                               handleRejectRecharge(recharge.id, reason);
                                                                           }
                                                                       }}
                                                                       className="text-red-400 hover:text-red-300"
                                                                   >
                                                                       <i className="fa-solid fa-xmark"></i> 拒绝
                                                                   </motion.button>
                                                               </>
                                                           )}
                                                           {recharge.status === 'rejected' && recharge.rejectReason && (
                                                               <span className="text-xs text-gray-400">
                                                                   原因: {recharge.rejectReason}
                                                               </span>
                                                           )}
                                                       </div>
                                                   </td>
                                               </motion.tr>
                                           );
                                       })}
                                   </tbody>
                               </table>
                           </div>
                       )}
                   </div>
               </motion.div>
           );
       };
      
      const renderDatabaseGuide = () => {
       return (
         <motion.div
           initial={{
             opacity: 0,
             y: 20
           }}
           animate={{
             opacity: 1,
             y: 0
           }}
           transition={{
             duration: 0.5
           }}
           className="space-y-8">
           <div className="flex justify-between items-center mb-4">
             <h2 className="text-xl font-bold">数据库对接指南</h2>
             <motion.button
               whileHover={{ scale: 1.05 }}
               whileTap={{ scale: 0.95 }}
               onClick={() => window.open('/database-guide', '_blank')}
               className="px-4 py-2 bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-lg"
             >
               <i className="fa-solid fa-external-link mr-2"></i>查看完整指南
             </motion.button>
           </div>
           
           <div className="bg-gray-800 rounded-xl p-6 border border-blue-900/30 shadow-lg">
             <h3 className="text-xl font-bold mb-4">快速对接步骤</h3>
             
             <div className="space-y-6">
               <div className="flex">
                 <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-900/50 flex items-center justify-center text-blue-400 text-lg font-bold mr-4">1</div>
                 <div>
                   <h4 className="text-lg font-medium text-white mb-2">安装并配置HeidiSQL</h4>
                   <p className="text-gray-300">下载并安装HeidiSQL(x64)版本，然后创建与您MySQL/MariaDB数据库的连接。</p>
                 </div>
               </div>
               
               <div className="flex">
                 <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-900/50 flex items-center justify-center text-blue-400 text-lg font-bold mr-4">2</div>
                 <div>
                   <h4 className="text-lg font-medium text-white mb-2">创建数据库和表结构</h4>
                   <p className="text-gray-300">在HeidiSQL中创建名为"fiverp_server"的数据库，然后执行系统生成的SQL架构脚本。</p>
                 </div>
               </div>
               
               <div className="flex">
                 <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-900/50 flex items-center justify-center text-blue-400 text-lg font-bold mr-4">3</div>
                 <div>
                   <h4 className="text-lg font-medium text-white mb-2">配置系统连接</h4>
                   <p className="text-gray-300">在数据库设置页面填写您的数据库连接信息，然后点击"连接数据库"按钮。</p>
                 </div>
               </div>
               
               <div className="flex">
                 <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-900/50 flex items-center justify-center text-blue-400 text-lg font-bold mr-4">4</div>
                 <div>
                   <h4 className="text-lg font-medium text-white mb-2">同步数据</h4>
                   <p className="text-gray-300">连接成功后，点击"立即同步数据"按钮，系统会自动将本地数据同步到数据库。</p>
                 </div>
               </div>
             </div>
             
             <div className="mt-8 p-4 bg-gray-900/50 rounded-lg border-l-4 border-yellow-500">
               <h4 className="text-sm font-medium text-yellow-400 mb-2">重要提示</h4>
               <ul className="text-xs text-gray-300 space-y-1 list-disc pl-4">
                 <li>默认管理员账号：username: admin, password: xiaochai198788</li>
                 <li>请确保数据库服务器已配置正确的权限和防火墙规则</li>
                 <li>系统会定期自动同步数据（每30秒一次）</li>
                 <li>在生产环境中，建议使用非root账户并设置强密码</li>
               </ul>
             </div>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="bg-gray-800 rounded-xl p-6 border border-blue-900/30 shadow-lg">
               <h3 className="text-xl font-bold mb-4">架构脚本获取</h3>
               <p className="text-gray-300 mb-4">系统已自动生成完整的数据库架构脚本，您可以在完整指南页面中复制或下载该脚本。</p>
               <motion.button
                 whileHover={{ scale: 1.02 }}
                 whileTap={{ scale: 0.98 }}
                 onClick={() => window.open('/database-guide', '_blank')}
                 className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-lg"
               >
                 <i className="fa-solid fa-code mr-2"></i>获取SQL架构脚本
               </motion.button>
             </div>
             
             <div className="bg-gray-800 rounded-xl p-6 border border-blue-900/30 shadow-lg">
               <h3 className="text-xl font-bold mb-4">配置帮助</h3>
               <p className="text-gray-300 mb-4">如果您在连接过程中遇到问题，可以查看完整的数据库对接指南获取详细帮助。</p>
               <motion.button
                 whileHover={{ scale: 1.02 }}
                 whileTap={{ scale: 0.98 }}
                 onClick={() => window.open('/database-guide', '_blank')}
                 className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-green-600 text-white font-medium rounded-lg"
               >
                 <i className="fa-solid fa-book mr-2"></i>查看详细配置指南
               </motion.button>
             </div>
           </div>
         </motion.div>
       );
     };

         // 支付配置页面渲染函数 - 包含微信支付和支付宝支付
         const renderPaymentSettings = () => {
           // 从localStorage加载配置，包含微信和支付宝
           // 获取微信支付配置
           const savedWechatConfig = localStorage.getItem('wechatPayConfig');
           const wechatPayConfig = savedWechatConfig ? JSON.parse(savedWechatConfig) : {
             mchId: '',
             apiKey: '',
             appId: '',
             certificatePath: '',
             paymentMethod: 'qrcode', // qrcode, native, h5
             enableWechatPay: false,
             qrCodeUrl: '',
             notifyUrl: '',
             description: 'FIVEM-RP服务器充值'
           };
           
           // 获取支付宝支付配置
           const savedAlipayConfig = localStorage.getItem('alipayConfig');
           const alipayConfig = savedAlipayConfig ? JSON.parse(savedAlipayConfig) : {
             appId: '',
             merchantPrivateKey: '',
             alipayPublicKey: '',
             gatewayUrl: 'https://openapi.alipaydev.com/gateway.do', // 沙箱环境
             paymentMethod: 'qrcode', // qrcode, h5
             enableAlipay: false,
             qrCodeUrl: '',
             notifyUrl: '',
             returnUrl: '',
             description: 'FIVEM-RP服务器充值'
           };


          
           // 保存微信配置
           const saveWechatConfig = () => {
             localStorage.setItem('wechatPayConfig', JSON.stringify(wechatPayConfig));
             toast.success('微信支付配置已保存');
           };
           
           // 保存支付宝配置
           const saveAlipayConfig = () => {
             localStorage.setItem('alipayConfig', JSON.stringify(alipayConfig));
             toast.success('支付宝支付配置已保存');
           };

            // 处理微信配置变更
            const handleWechatConfigChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
              const { name, value, type, checked } = e.target;
              const updatedConfig = {
                ...wechatPayConfig,
                [name]: type === 'checkbox' ? checked : value
              };
              // 直接保存到localStorage
              localStorage.setItem('wechatPayConfig', JSON.stringify(updatedConfig));
              // 不刷新页面，而是重新加载配置
              loadPaymentConfigs();
            };
           
            // 处理支付宝配置变更
            const handleAlipayConfigChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
              const { name, value, type, checked } = e.target;
              const updatedConfig = {
                ...alipayConfig,
                [name]: type === 'checkbox' ? checked : value
              };
              // 直接保存到localStorage
              localStorage.setItem('alipayConfig', JSON.stringify(updatedConfig));
              // 不刷新页面，而是重新加载配置
              loadPaymentConfigs();
            };
            
            // 加载支付配置的辅助函数
            const loadPaymentConfigs = () => {
              // 重新加载微信支付配置
              const savedWechatConfig = localStorage.getItem('wechatPayConfig');
              if (savedWechatConfig) {
                try {
                  // 这里不需要重新设置状态，因为我们会在保存配置后调用专门的保存函数
                  console.log('配置已更新，等待保存确认');
                } catch (error) {
                  console.error('加载微信支付配置失败:', error);
                }
              }
            };
          
          return (
             <motion.div
                initial={{
                  opacity: 0,
                  y: 20
                }}
                animate={{
                  opacity: 1,
                  y: 0
                }}
                transition={{
                  duration: 0.5
                }}
                className="space-y-8">
               <div className="flex justify-between items-center mb-4">
                 <h2 className="text-xl font-bold">支付配置</h2>
               </div>
               
                {/* 微信支付配置 */}
                <div className="bg-gray-800 rounded-xl p-6 border border-green-900/30 shadow-lg relative overflow-hidden">
                  {/* 新功能标记 */}
                  <div className="absolute -right-6 -top-6 bg-gradient-to-br from-green-500 to-emerald-600 text-white text-xs font-bold px-8 py-2 transform rotate-45">
                    新增功能
                  </div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold flex items-center">
                      <i className="fa-brands fa-weixin text-green-400 mr-2"></i>
                      微信支付配置
                    </h3>
                    <label className="flex items-center cursor-pointer">
                      <div className="relative">
                        <input 
                          type="checkbox" 
                          className="sr-only peer" 
                          checked={wechatPayConfig.enableWechatPay}
                          onChange={handleWechatConfigChange}
                          name="enableWechatPay"
                        />
                        <div className="w-11 h-6 bg-gray-700 rounded-full peer peer-checked:bg-green-600 transition-colors"></div>
                        <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
                      </div>
                      <span className="ml-2 text-sm text-gray-300">
                        启用微信支付
                      </span>
                    </label>
                  </div>
                 
                  <div className="space-y-6">
                    {/* 自动检测到账功能开关 */}
                    <div className="bg-gray-700/50 p-4 rounded-xl">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-white font-medium flex items-center">
                            <i className="fa-solid fa-bolt text-yellow-400 mr-2"></i>
                            自动检测到账与发货
                          </h4>
                          <p className="text-sm text-gray-300 mt-1">启用后系统将定期检查您的收款账户并自动为用户发货</p>
                        </div>
                        <label className="flex items-center cursor-pointer">
                          <div className="relative">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              checked={wechatPayConfig.autoDetectPayment || false}
                              onChange={(e) => {
                                const updatedConfig = {...wechatPayConfig, autoDetectPayment: e.target.checked};
                                localStorage.setItem('wechatPayConfig', JSON.stringify(updatedConfig));
                                window.location.reload();
                              }}
                              disabled={wechatPayConfig.paymentMethod !== 'qrcode'}
                            />
                            <div className="w-11 h-6 bg-gray-700 rounded-full peer peer-checked:bg-green-600 transition-colors"></div>
                            <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
                          </div>
                          <span className="ml-2 text-sm text-gray-300">
                            {wechatPayConfig.paymentMethod !== 'qrcode' && "仅静态二维码可用"}
                          </span>
                        </label>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="wechat-payment-method" className="block text-sm font-medium text-gray-300 mb-1">
                          支付方式
                        </label>
                        <select
                          id="wechat-payment-method"
                          name="paymentMethod"
                          value={wechatPayConfig.paymentMethod}
                          onChange={handleWechatConfigChange}
                          disabled={!wechatPayConfig.enableWechatPay}
                          className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                        >
                          <option value="qrcode">静态二维码支付</option>
                          <option value="native">JSAPI支付</option>
                          <option value="h5">H5支付</option>
                        </select>
                      </div>
                      
                      <div>
                        <label htmlFor="wechat-description" className="block text-sm font-medium text-gray-300 mb-1">
                          商品描述
                        </label>
                        <input
                          type="text"
                          id="wechat-description"
                          name="description"
                          value={wechatPayConfig.description}
                          onChange={handleWechatConfigChange}
                          disabled={!wechatPayConfig.enableWechatPay}
                          className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                          placeholder="支付时显示的商品描述"
                        />
                      </div>
                    </div>
                   
                    {/* 静态二维码配置 */}
                    {wechatPayConfig.paymentMethod === 'qrcode' && (
                      <div className="p-4 bg-gray-900/50 rounded-lg border border-gray-700">
                        {wechatPayConfig.autoDetectPayment && (
                          <div className="mb-6">
                            <h4 className="text-lg font-medium text-white mb-4 flex items-center">
                              <i className="fa-solid fa-cog text-blue-400 mr-2"></i>
                              自动检测配置
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label htmlFor="wechat-detect-interval" className="block text-sm font-medium text-gray-300 mb-1">
                                  检测间隔 (分钟)
                                </label>
                                <input
                                  type="number"
                                  id="wechat-detect-interval"
                                  defaultValue={wechatPayConfig.detectInterval || 5}
                                  min="1"
                                  max="60"
                                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                                  placeholder="5"
                                  onChange={(e) => {
                                    const updatedConfig = {...wechatPayConfig, detectInterval: parseInt(e.target.value) || 5};
                                    localStorage.setItem('wechatPayConfig', JSON.stringify(updatedConfig));
                                  }}
                                />
                              </div>
                              <div>
                                <label htmlFor="wechat-merchant-id" className="block text-sm font-medium text-gray-300 mb-1">
                                  微信商户ID (选填)
                                </label>
                                <input
                                  type="text"
                                  id="wechat-merchant-id"
                                  defaultValue={wechatPayConfig.merchantId || ''}
                                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                                  placeholder="微信支付商户ID"
                                  onChange={(e) => {
                                    const updatedConfig = {...wechatPayConfig, merchantId: e.target.value};
                                    localStorage.setItem('wechatPayConfig', JSON.stringify(updatedConfig));
                                  }}
                                />
                              </div>
                              <div className="md:col-span-2">
                                <label htmlFor="wechat-api-key" className="block text-sm font-medium text-gray-300 mb-1">
                                  支付查询API密钥 (选填)
                                </label>
                                <input
                                  type="text"
                                  id="wechat-api-key"
                                  defaultValue={wechatPayConfig.queryApiKey || ''}
                                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                                  placeholder="用于查询支付状态的API密钥"
                                  onChange={(e) => {
                                    const updatedConfig = {...wechatPayConfig, queryApiKey: e.target.value};
                                    localStorage.setItem('wechatPayConfig', JSON.stringify(updatedConfig));
                                  }}
                                />
                              </div>
                              <div className="md:col-span-2">
                                <label htmlFor="wechat-notify-url" className="block text-sm font-medium text-gray-300 mb-1">
                                  支付结果通知URL
                                </label>
                                <input
                                  type="text"
                                  id="wechat-notify-url"
                                  defaultValue={wechatPayConfig.notifyUrl || `${window.location.origin}/api/pay/wechat-notify`}
                                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                                  placeholder="支付结果回调地址"
                                  onChange={(e) => {
                                    const updatedConfig = {...wechatPayConfig, notifyUrl: e.target.value};
                                    localStorage.setItem('wechatPayConfig', JSON.stringify(updatedConfig));
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        )}
                        <h4 className="text-lg font-medium text-white mb-4 flex items-center">
                          <i className="fa-qrcode text-green-400 mr-2"></i>
                          静态二维码设置
                        </h4>
                        <div className="space-y-4">
                          <div>
                            <label htmlFor="wechat-qr-code-url" className="block text-sm font-medium text-gray-300 mb-1">
                              二维码图片URL
                            </label>
                            <input
                              type="text"
                              id="wechat-qr-code-url"
                              name="qrCodeUrl"
                              value={wechatPayConfig.qrCodeUrl}
                              onChange={handleWechatConfigChange}
                              disabled={!wechatPayConfig.enableWechatPay}
                              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                              placeholder="输入静态二维码图片的URL地址"
                            />
                          </div>
                         
                           {wechatPayConfig.qrCodeUrl && (
                            <div className="flex justify-center">
                              <div className="bg-white p-4 rounded-lg shadow-lg inline-block">
                                <img 
                                  src={wechatPayConfig.qrCodeUrl} 
                                  alt="微信支付二维码" 
                                  className="w-40 h-40 object-contain"
                                />
                              </div>
                            </div>
                          )}
                          
                          {/* 自动检测状态显示 */}
                          {wechatPayConfig.autoDetectPayment && (
                            <div className="mt-4 p-3 bg-green-900/20 border border-green-800/50 rounded-lg">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                  <span className="inline-block w-3 h-3 rounded-full bg-green-500 mr-2 animate-pulse"></span>
                                  <span className="text-green-400 text-sm">自动检测服务运行中</span>
                                </div>
                                <span className="text-xs text-gray-400">
                                  每 {wechatPayConfig.detectInterval || 5} 分钟检查一次
                                </span>
                              </div>
                              <div className="mt-2 text-xs text-gray-400 flex justify-between">
                                <span>上次检查: {localStorage.getItem('wechatLastCheckTime') || '从未检查'}</span>
                                <span>待处理订单: {dbService.getOrders().filter(order => order.status === 'pending' && order.paymentMethod === '微信支付').length}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {/* 微信支付API配置 */}
                    {(wechatPayConfig.paymentMethod === 'native' || wechatPayConfig.paymentMethod === 'h5') && (
                      <div className="p-4 bg-gray-900/50 rounded-lg border border-gray-700">
                        <h4 className="text-lg font-medium text-white mb-4 flex items-center">
                          <i className="fa-solid fa-key text-green-400 mr-2"></i>
                          API配置
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label htmlFor="wechat-mch-id" className="block text-sm font-medium text-gray-300 mb-1">
                              商户号 (mchId)
                            </label>
                            <input
                              type="text"
                              id="wechat-mch-id"
                              name="mchId"
                              value={wechatPayConfig.mchId}
                              onChange={handleWechatConfigChange}
                              disabled={!wechatPayConfig.enableWechatPay}
                              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                              placeholder="微信支付商户号"
                            />
                          </div>
                          
                          <div>
                            <label htmlFor="wechat-app-id" className="block text-sm font-medium text-gray-300 mb-1">
                              应用ID (appId)
                            </label>
                            <input
                              type="text"
                              id="wechat-app-id"
                              name="appId"
                              value={wechatPayConfig.appId}
                              onChange={handleWechatConfigChange}
                              disabled={!wechatPayConfig.enableWechatPay}
                              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                              placeholder="微信公众号或小程序ID"
                            />
                          </div>
                         
                           <div className="md:col-span-2">
                            <label htmlFor="wechat-api-key" className="block text-sm font-medium text-gray-300 mb-1">
                              API密钥
                            </label>
                            <input
                              type="text"
                              id="wechat-api-key"
                              name="apiKey"
                              value={wechatPayConfig.apiKey}
                              onChange={handleWechatConfigChange}
                              disabled={!wechatPayConfig.enableWechatPay}
                              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                              placeholder="微信支付API密钥"
                            />
                          </div>
                          
                          <div className="md:col-span-2">
                            <label htmlFor="wechat-notify-url" className="block text-sm font-medium text-gray-300 mb-1">
                              支付通知URL
                            </label>
                            <input
                              type="text"
                              id="wechat-notify-url"
                              name="notifyUrl"
                              value={wechatPayConfig.notifyUrl}
                              onChange={handleWechatConfigChange}
                              disabled={!wechatPayConfig.enableWechatPay}
                              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                              placeholder="支付成功后的回调通知地址"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* 保存按钮 */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={saveWechatConfig}
                      disabled={!wechatPayConfig.enableWechatPay}
                      className={`w-full py-2.5 ${
                        !wechatPayConfig.enableWechatPay
                          ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                          : 'bg-gradient-to-r from-green-600 to-emerald-600 text-white'
                      } font-medium rounded-lg shadow-md shadow-green-500/20 hover:shadow-green-500/40 transition-all`}
                    >
                      <i className="fa-solid fa-save mr-2"></i>
                      保存配置
                    </motion.button>
                  </div>
                </div>
                
                {/* 支付宝支付配置 */}
                <div className="bg-gray-800 rounded-xl p-6 border border-blue-900/30 shadow-lg">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold flex items-center">
                      <i className="fa-brands fa-alipay text-blue-400 mr-2"></i>
                      支付宝支付配置
                    </h3>
                    <label className="flex items-center cursor-pointer">
                      <div className="relative">
                        <input 
                          type="checkbox" 
                          className="sr-only peer" 
                          checked={alipayConfig.enableAlipay}
                          onChange={handleAlipayConfigChange}
                          name="enableAlipay"
                        />
                        <div className="w-11 h-6 bg-gray-700 rounded-full peer peer-checked:bg-blue-600 transition-colors"></div>
                        <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
                      </div>
                      <span className="ml-2 text-sm text-gray-300">
                        启用支付宝支付
                      </span>
                    </label>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="alipay-payment-method" className="block text-sm font-medium text-gray-300 mb-1">
                          支付方式
                        </label>
                        <select
                          id="alipay-payment-method"
                          name="paymentMethod"
                          value={alipayConfig.paymentMethod}
                          onChange={handleAlipayConfigChange}
                          disabled={!alipayConfig.enableAlipay}
                          className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="qrcode">静态二维码支付</option>
                          <option value="h5">H5支付</option>
                        </select>
                      </div>
                      
                      <div>
                        <label htmlFor="alipay-description" className="block text-sm font-medium text-gray-300 mb-1">
                          商品描述
                        </label>
                        <input
                          type="text"
                          id="alipay-description"
                          name="description"
                          value={alipayConfig.description}
                          onChange={handleAlipayConfigChange}
                          disabled={!alipayConfig.enableAlipay}
                          className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="支付时显示的商品描述"
                        />
                      </div>
                    </div>
                    
                    {/* 静态二维码配置 */}
                    {alipayConfig.paymentMethod === 'qrcode' && (
                      <div className="p-4 bg-gray-900/50 rounded-lg border border-gray-700">
                        <h4 className="text-lg font-medium text-white mb-4 flex items-center">
                          <i className="fa-qrcode text-blue-400 mr-2"></i>
                          静态二维码设置
                        </h4>
                        <div className="space-y-4">
                          <div>
                            <label htmlFor="alipay-qr-code-url" className="block text-sm font-medium text-gray-300 mb-1">
                              二维码图片URL
                            </label>
                            <input
                              type="text"
                              id="alipay-qr-code-url"
                              name="qrCodeUrl"
                              value={alipayConfig.qrCodeUrl}
                              onChange={handleAlipayConfigChange}
                              disabled={!alipayConfig.enableAlipay}
                              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="输入静态二维码图片的URL地址"
                            />
                          </div>
                          
                          {alipayConfig.qrCodeUrl && (
                            <div className="flex justify-center">
                              <div className="bg-white p-4 rounded-lg shadow-lg inline-block">
                                <img 
                                  src={alipayConfig.qrCodeUrl} 
                                  alt="支付宝支付二维码" 
                                  className="w-40 h-40 object-contain"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {/* 支付宝支付API配置 */}
                    {alipayConfig.paymentMethod === 'h5' && (
                      <div className="p-4 bg-gray-900/50 rounded-lg border border-gray-700">
                        <h4 className="text-lg font-medium text-white mb-4 flex items-center">
                          <i className="fa-solid fa-key text-blue-400 mr-2"></i>
                          API配置
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label htmlFor="alipay-app-id" className="block text-sm font-medium text-gray-300 mb-1">
                              应用ID (appId)
                            </label>
                            <input
                              type="text"
                              id="alipay-app-id"
                              name="appId"
                              value={alipayConfig.appId}
                              onChange={handleAlipayConfigChange}
                              disabled={!alipayConfig.enableAlipay}
                              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="支付宝应用ID"
                            />
                          </div>
                          
                          <div>
                            <label htmlFor="alipay-gateway-url" className="block text-sm font-medium text-gray-300 mb-1">
                              网关URL
                            </label>
                            <input
                              type="text"
                              id="alipay-gateway-url"
                              name="gatewayUrl"
                              value={alipayConfig.gatewayUrl}
                              onChange={handleAlipayConfigChange}
                              disabled={!alipayConfig.enableAlipay}
                              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="支付宝网关地址"
                            />
                          </div>
                          
                          <div className="md:col-span-2">
                            <label htmlFor="alipay-merchant-private-key" className="block text-sm font-medium text-gray-300 mb-1">
                              商户私钥
                            </label>
                            <textarea
                              id="alipay-merchant-private-key"
                              name="merchantPrivateKey"
                              value={alipayConfig.merchantPrivateKey}
                              onChange={handleAlipayConfigChange}
                              disabled={!alipayConfig.enableAlipay}
                              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 h-32"
                              placeholder="支付宝商户私钥"
                            />
                          </div>
                          
                          <div className="md:col-span-2">
                            <label htmlFor="alipay-alipay-public-key" className="block text-sm font-medium text-gray-300 mb-1">
                              支付宝公钥
                            </label>
                            <textarea
                              id="alipay-alipay-public-key"
                              name="alipayPublicKey"
                              value={alipayConfig.alipayPublicKey}
                              onChange={handleAlipayConfigChange}
                              disabled={!alipayConfig.enableAlipay}
                              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 h-32"
                              placeholder="支付宝公钥"
                            />
                          </div>
                          
                          <div>
                            <label htmlFor="alipay-notify-url" className="block text-sm font-medium text-gray-300 mb-1">
                              异步通知URL
                            </label>
                            <input
                              type="text"
                              id="alipay-notify-url"
                              name="notifyUrl"
                              value={alipayConfig.notifyUrl}
                              onChange={handleAlipayConfigChange}
                              disabled={!alipayConfig.enableAlipay}
                              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="支付成功后的异步通知地址"
                            />
                          </div>
                          
                          <div>
                            <label htmlFor="alipay-return-url" className="block text-sm font-medium text-gray-300 mb-1">
                              同步返回URL
                            </label>
                            <input
                              type="text"
                              id="alipay-return-url"
                              name="returnUrl"
                              value={alipayConfig.returnUrl}
                              onChange={handleAlipayConfigChange}
                              disabled={!alipayConfig.enableAlipay}
                              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="支付成功后的同步返回地址"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* 保存按钮 */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={saveAlipayConfig}
                      disabled={!alipayConfig.enableAlipay}
                      className={`w-full py-2.5 ${
                        !alipayConfig.enableAlipay
                          ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                          : 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white'
                      } font-medium rounded-lg shadow-md shadow-blue-500/20 hover:shadow-blue-500/40 transition-all`}
                    >
                      <i className="fa-solid fa-save mr-2"></i>
                      保存支付宝支付配置
                    </motion.button>
                  </div>
                </div>


                
                {/* 使用说明 */}
                <div className="bg-gray-800 rounded-xl p-6 border border-blue-900/30 shadow-lg">
                  <h3 className="text-xl font-bold mb-4 flex items-center">
                    <i className="fa-solid fa-circle-info text-blue-400 mr-2"></i>
                    支付方式说明
                  </h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-gray-900/50 rounded-lg border-l-4 border-yellow-500">
                      <h4 className="text-lg font-medium text-yellow-400 mb-2">配置说明</h4>
                      <ul className="text-sm text-gray-300 space-y-2 list-disc pl-4">
                        <li><strong>微信静态二维码支付</strong>：适用于个人或小商户，用户扫描固定二维码支付，开启自动检测功能后可自动确认收款和发货</li>
                        <li><strong>微信JSAPI支付</strong>：需要微信公众号或小程序，用户在微信内完成支付，自动通知</li>
                        <li><strong>微信H5支付</strong>：适用于移动端网页，用户通过浏览器唤起微信支付</li>
                        <li><strong>支付宝静态二维码支付</strong>：适用于个人或小商户，用户扫描固定二维码支付，需要手动确认收款</li>
                        <li><strong>支付宝H5支付</strong>：适用于移动端网页，用户通过浏览器唤起支付宝支付</li>
                        <li><strong>IIIXU静态二维码支付</strong>：使用IIIXU支付平台的静态二维码，用户扫描支付</li>
                        <li><strong>IIIXU H5支付</strong>：适用于移动端网页，通过IIIXU支付平台完成支付</li>
                        <li><strong>IIIXU跳转支付</strong>：跳转到IIIXU支付平台完成支付，然后返回</li>
                      </ul>
                    </div>
                    
                    <div className="p-4 bg-gray-900/50 rounded-lg">
                      <h4 className="text-lg font-medium text-white mb-2">配置步骤</h4>
                      <ol className="text-sm text-gray-300 space-y-2 list-decimal pl-4">
                        <li>勾选对应支付方式的"启用"选项</li>
                        <li>选择适合您的支付子方式</li>
                        <li>根据选择的支付方式填写相应的配置信息</li>
                        <li>点击"保存配置"按钮保存设置</li>
                        <li>用户在充值页面选择对应支付方式即可使用</li>
                      </ol>
                    </div>
                    
                    <div className="p-4 bg-gray-900/50 rounded-lg border-l-4 border-red-500">
                      <h4 className="text-lg font-medium text-red-400 mb-2">注意事项</h4>
                       <ul className="text-sm text-gray-300 space-y-2 list-disc pl-4">
                        <li>请妥善保管您的商户号、API密钥等敏感信息</li>
                        <li>静态二维码支付方式需要手动确认收款并更新用户余额</li>
                        <li>使用JSAPI或H5支付方式需要配置正确的回调通知地址</li>
                        <li>在生产环境中，请确保配置HTTPS协议的回调地址</li>
                        <li>对于无法完成微信认证的用户，可以使用支付宝支付作为替代方案</li>
                        <li>支付宝个人收款码可以通过支付宝APP直接生成，无需复杂的企业认证</li>
                        <li>IIIXU支付需要在官方网站注册账号并获取API密钥</li>
                        <li>IIIXU支付的配置信息请从https://pay.iiixu.com/平台获取</li>
                         <li><strong className="text-yellow-400">获取IIIXU支付配置信息步骤：</strong></li>
                         <li className="pl-6">- 访问官方网站 https://pay.iiixu.com/</li>
                         <li className="pl-6">- 注册并登录账号</li>
                         <li className="pl-6">- 查看账户设置或支付设置相关页面</li>
                         <li className="pl-6">- 如果网站没有应用管理板块，请查找"API设置"、"支付配置"或类似选项</li>
                         <li className="pl-6">- 如有疑问，请联系IIIXU支付平台的客服支持获取配置帮助</li>
                         <li className="pl-6"><strong className="text-yellow-400">替代方案：</strong>如果无法找到相关配置，可以使用平台提供的静态二维码支付方式，只需上传收款二维码图片即可</li>
                      </ul>
                    </div>
                  </div>
                </div>
             </motion.div>
           );
         }
    
    export default Admin;