import { Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Products from "@/pages/Products";
import ProductDetail from "@/pages/ProductDetail";
import Cart from "@/pages/Cart";
import Profile from "@/pages/Profile";
import { useState, useEffect } from "react";
import { AuthContext } from '@/contexts/authContext';
import Orders from "@/pages/Orders";
import Wallet from "@/pages/Wallet";
import AdminCDK from "@/pages/AdminCDK";
import Admin from "@/pages/Admin";
import ServerGuide from "@/pages/ServerGuide";
import RechargePage from "@/pages/RechargePage";
import DatabaseGuide from "@/pages/DatabaseGuide";
import DeployGuide from "@/pages/DeployGuide";
import ProductCDKManagement from "@/pages/ProductCDKManagement";
import { dbService } from '@/mocks/dbService';

export default function App() {
  // 创建一个自定义Hook来管理认证状态，确保与localStorage同步
  const useAuth = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(() => {
      // 初始化时检查本地存储是否有用户信息
      const currentUser = localStorage.getItem('currentUser');
      return !!currentUser;
    });

    // 监听localStorage变化，确保状态同步
    useEffect(() => {
      const handleStorageChange = () => {
        const currentUser = localStorage.getItem('currentUser');
        setIsAuthenticated(!!currentUser);
      };

      // 监听storage事件
      window.addEventListener('storage', handleStorageChange);
      
      // 清理事件监听器
      return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    const logout = () => {
      setIsAuthenticated(false);
      localStorage.removeItem('currentUser');
    };

    return { isAuthenticated, setIsAuthenticated, logout };
  };

  const { isAuthenticated, setIsAuthenticated, logout } = useAuth();

  // 应用启动时从数据库拉取最新数据
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // 初始化时优先从数据库拉取最新数据
        console.log('应用启动，正在从数据库拉取最新数据...');
        await dbService.pullDataFromDatabase();
        
        // 定期同步数据（提高频率到每2秒）
        const syncInterval = setInterval(async () => {
          try {
            await dbService.syncData();
            console.log('定期同步数据完成');} catch (error) {
            console.warn('定期同步数据失败:', error);
          }
        }, 2000);
        
        // 监听自定义数据更新事件，确保多标签页/窗口间数据同步
        const handleDataUpdate = () => {
          try {
            dbService.pullDataFromDatabase().catch(err => {
              console.warn('通过事件更新数据失败:', err);
            });
          } catch (error) {
            console.error('处理数据更新事件失败:', error);
          }
        };
        
        // 监听自定义数据更新事件
        window.addEventListener('fiverpDataUpdate', handleDataUpdate);
        
        // 监听storage事件以捕获其他页面的直接修改
        const handleStorageChange = (e: StorageEvent) => {
          if (e.key === 'adminProducts' || e.key === 'users' || e.key === 'orders' || e.key === 'dataVersion') {
            console.log(`检测到${e.key}数据变化，触发数据刷新`);
            dbService.pullDataFromDatabase().catch(err => {
              console.warn('通过storage事件更新数据失败:', err);
            });
          }
        };
        
        window.addEventListener('storage', handleStorageChange);
        
        // 组件卸载时清理定时器和事件监听
        return () => {
          clearInterval(syncInterval);
          window.removeEventListener('fiverpDataUpdate', handleDataUpdate);
          window.removeEventListener('storage', handleStorageChange);
        };
      } catch (error) {
        console.error('初始化数据失败:', error);
      }
    };
    
    initializeApp();
  }, []);

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, setIsAuthenticated, logout }}
    >
       <Routes>
         <Route path="/" element={<Home />} />
         <Route path="/products" element={<Products />} />
         <Route path="/product/:id" element={<ProductDetail />} />
         <Route path="/cart" element={<Cart />} />
         <Route path="/profile" element={<Profile />} />
         <Route path="/orders" element={<Orders />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/admin/cdk" element={<AdminCDK />} />
          <Route path="/admin/product-cdks/:productId" element={<ProductCDKManagement />} />
         <Route path="/server-guide" element={<ServerGuide />} />
          <Route path="/recharge" element={<RechargePage />} />
          <Route path="/database-guide" element={<DatabaseGuide />} />
          <Route path="/deploy-guide" element={<DeployGuide />} />
          <Route path="*" element={<div className="min-h-screen flex items-center justify-center bg-gray-900 text-white text-xl">页面不存在</div>} />
        </Routes>
    </AuthContext.Provider>
  );
}
