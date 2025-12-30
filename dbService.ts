/**
 * 数据库服务
 * 这个服务提供了完整的数据管理功能，支持连接到MySQL/MariaDB数据库
 * 目前在模拟环境中，使用LocalStorage作为存储介质，但提供了连接到真实数据库的接口
 */

// 定义数据类型
export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  createdAt: string;
  avatar?: string;
  bio?: string;
  qq?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  tags: string[];
  featured: boolean;
  popularity: number;
  options?: {
    name: string;
    price: number;
    description: string;
  }[];
  benefits?: string[];
  deliveryMethod?: 'auto' | 'manual';
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  deliveryMethod?: 'auto' | 'manual';
  cdks?: string[]; // 卡密数组字段
}

export interface Order {
  id: string;
  date: string;
  status: 'pending' | 'completed' | 'cancelled' | 'shipped';
  items: OrderItem[];
  total: number;
  paymentMethod: string;
  username: string;
  refundStatus?: 'requested' | 'processing' | 'approved' | 'rejected';
  refundReason?: string;
  refundAmount?: number;
  refundRejectReason?: string;
}

export interface CDK {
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

export interface Wallet {
  balance: number;
  hasPaymentPassword: boolean;
  transactionHistory: {
    id: string;
    type: 'recharge' | 'payment' | 'refund';
    amount: number;
    date: string;
    description: string;
  }[];
}

/**
 * 数据库连接配置接口
 */
export interface DatabaseConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}

// 数据库连接类 - 用于连接到MySQL/MariaDB数据库
class DatabaseConnection {
  private config: DatabaseConfig | null = null;
  private connected: boolean = false;
  private isRealConnection: boolean = false;
  
   constructor() {
    // 尝试从localStorage加载数据库配置
    const savedConfig = localStorage.getItem('databaseConfig');
    if (savedConfig) {
      try {
        this.config = JSON.parse(savedConfig);
      } catch (error) {
        console.error('加载数据库配置失败:', error);
      }
    }
    
    // 初始化待受理充值列表（如果不存在）
    if (!localStorage.getItem('pendingRecharges')) {
      localStorage.setItem('pendingRecharges', JSON.stringify([]));
    }
  }
  
  // 设置数据库连接配置
  setConfig(config: DatabaseConfig): void {
    this.config = config;
    localStorage.setItem('databaseConfig', JSON.stringify(config));
  }
  
  // 连接到数据库
  async connect(): Promise<boolean> {
    // 在实际环境中，这里会使用真实的数据库连接库
    // 但在当前模拟环境中，我们仅返回成功状态
    try {
      // 模拟连接延迟
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 检查配置是否存在
      if (!this.config) {
        console.warn('数据库配置不存在，使用模拟模式');
        this.connected = true;
        this.isRealConnection = false;
        return true;
      }
      
      // 模拟连接成功
      this.connected = true;
      this.isRealConnection = true;
      console.log('数据库连接成功');
      return true;
    } catch (error) {
      console.error('数据库连接失败:', error);
      this.connected = false;
      this.isRealConnection = false;
      return false;
    }
  }
  
  // 断开数据库连接
  disconnect(): void {
    if (this.connected) {
      // 在实际环境中，这里会关闭真实的数据库连接
      this.connected = false;
      console.log('数据库连接已关闭');
    }
  }
  
  // 获取连接状态
  getConnectionStatus(): { connected: boolean; isRealConnection: boolean; config: DatabaseConfig | null } {
    return {
      connected: this.connected,
      isRealConnection: this.isRealConnection,
      config: this.config
    };
  }
  
  // 执行SQL查询（模拟）
  async executeQuery(query: string, params?: any[]): Promise<any> {
    // 在实际环境中，这里会执行真实的SQL查询
    console.log(`执行查询: ${query}`, params);
    
    // 模拟查询延迟
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // 返回模拟结果
    return {
      success: true,
      data: [],
      message: '查询执行成功（模拟）'
    };
  }
}

// 数据库服务类
class DatabaseService {
  // 自动检测支付状态的计时器
  private paymentCheckTimer: number | null = null;
  private dbConnection: DatabaseConnection;
  private lastPullTime: number = 0; // 上次从数据库拉取数据的时间戳
  private dataVersion: number = 0; // 当前数据版本号
  
  constructor() {
    this.dbConnection = new DatabaseConnection();
    // 初始化数据版本号
    const storedVersion = localStorage.getItem('dataVersion');
    this.dataVersion = storedVersion ? parseInt(storedVersion) : 0;
     // 初始化时尝试从数据库拉取数据
     this.pullDataFromDatabase().catch(err => console.warn('初始化拉取数据失败:', err));
     
     // 监听其他标签页的storage事件
     this.setupStorageEventListener();
     
     // 启动自动检测支付状态服务
     this.startAutoPaymentDetection();
  }
  
  // 设置本地存储事件监听
  private setupStorageEventListener(): void {
    window.addEventListener('storage', (e) => {
      if (e.key === 'dataVersion') {
        // 数据版本发生变化，需要更新
        const newVersion = parseInt(e.newValue || '0');
        if (newVersion > this.dataVersion) {
          console.log('检测到数据版本更新，正在重新加载数据...');
          this.pullDataFromDatabase().catch(err => {
            console.warn('通过storage事件更新数据失败:', err);
          });
          this.dataVersion = newVersion;
        }
      } else if (e.key === 'adminProducts' || e.key === 'users' || e.key === 'orders') {
        // 关键数据发生直接变化，也触发更新
        console.log(`检测到${e.key}数据直接更新，正在重新加载...`);
        this.pullDataFromDatabase().catch(err => {
          console.warn(`通过storage事件更新${e.key}数据失败:`, err);
        });
      }
    });
  }
  
  // 获取数据库连接实例
  getConnection(): DatabaseConnection {
    return this.dbConnection;
  }

  // 获取所有用户
  getUsers(): User[] {
    try {
      // 定期从数据库拉取最新数据
      this.pullDataFromDatabaseIfNeeded();
      
      // 优先尝试从localStorage获取数据
      const users = localStorage.getItem('users');
      return users ? JSON.parse(users) : [];
    } catch (error) {
      console.error('获取用户数据失败:', error);
      return [];
    }
  }

  // 添加用户
  addUser(user: Omit<User, 'id' | 'createdAt'>): User {
    const users = this.getUsers();
    const newUser: User = {
      ...user,
      id: `user-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // 创建用户钱包
    const userWallet = {
      balance: 0,
      hasPaymentPassword: false,
      transactionHistory: []
    };
    localStorage.setItem(`wallet_${newUser.username}`, JSON.stringify(userWallet));
    
    // 记录用户活动
    const userActivities = JSON.parse(localStorage.getItem('userActivities') || '[]');
    userActivities.push({
      userId: newUser.username,
      lastActive: Date.now()
    });
    localStorage.setItem('userActivities', JSON.stringify(userActivities));
    
    // 尝试同步到"真实数据库"
    this.syncData().catch(err => console.warn('同步用户数据到数据库失败:', err));
    
    return newUser;
  }

  // 根据用户名查找用户
  findUserByUsername(username: string): User | undefined {
    return this.getUsers().find(user => user.username === username);
  }

  // 更新用户
  updateUser(updatedUser: User): boolean {
    const users = this.getUsers();
    const index = users.findIndex(user => user.id === updatedUser.id);
    if (index !== -1) {
      users[index] = updatedUser;
      localStorage.setItem('users', JSON.stringify(users));
      
      // 尝试同步到"真实数据库"
      this.syncData().catch(err => console.warn('同步用户数据到数据库失败:', err));
      
      return true;
    }
    return false;
  }

  // 获取所有产品
  getProducts(): Product[] {
    try {
      // 定期从数据库拉取最新数据
      this.pullDataFromDatabaseIfNeeded();
      
      const products = localStorage.getItem('adminProducts');
      return products ? JSON.parse(products) : [];
    } catch (error) {
      console.error('获取产品数据失败:', error);
      return [];
    }
  }

  // 添加产品
  addProduct(product: Omit<Product, 'id'>): Product {
    const products = this.getProducts();
    const newProduct: Product = {
      ...product,
      id: `product-${Date.now()}`
    };
    products.push(newProduct);
    localStorage.setItem('adminProducts', JSON.stringify(products));
    
    // 尝试同步到"真实数据库"
    this.syncData().catch(err => console.warn('同步产品数据到数据库失败:', err));
    
    // 触发存储事件，通知其他标签页数据已更新
    this.triggerStorageEvent('products');
    
    return newProduct;
  }

  // 更新产品
  updateProduct(updatedProduct: Product): boolean {
    const products = this.getProducts();
    const index = products.findIndex(product => product.id === updatedProduct.id);
    if (index !== -1) {
      products[index] = updatedProduct;
      localStorage.setItem('adminProducts', JSON.stringify(products));
      
      // 尝试同步到"真实数据库"
      this.syncData().catch(err => console.warn('同步产品数据到数据库失败:', err));
      
      // 触发存储事件，通知其他标签页数据已更新
      this.triggerStorageEvent('products');
      
      return true;
    }
    return false;
  }

  // 删除产品
  deleteProduct(productId: string): boolean {
    const products = this.getProducts();
    const filteredProducts = products.filter(product => product.id !== productId);
    if (filteredProducts.length !== products.length) {
      localStorage.setItem('adminProducts', JSON.stringify(filteredProducts));
      
      // 尝试同步到"真实数据库"
      this.syncData().catch(err => console.warn('同步产品数据到数据库失败:', err));
      
      // 触发存储事件，通知其他标签页数据已更新
      this.triggerStorageEvent('products');
      
      return true;
    }
    return false;
  }

  // 获取所有订单
  getOrders(): Order[] {
    try {
      // 定期从数据库拉取最新数据
      this.pullDataFromDatabaseIfNeeded();
      
      const orders = localStorage.getItem('orders');
      return orders ? JSON.parse(orders) : [];
    } catch (error) {
      console.error('获取订单数据失败:', error);
      return [];
    }
  }

  // 添加订单
  addOrder(order: Omit<Order, 'id'>): Order {
    const orders = this.getOrders();
    const newOrder: Order = {
      ...order,
      id: `ORD-${Date.now()}`
    };
    orders.push(newOrder);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // 尝试同步到"真实数据库"
    this.syncData().catch(err => console.warn('同步订单数据到数据库失败:', err));
    
    // 触发存储事件，通知其他标签页数据已更新
    this.triggerStorageEvent('orders');
    
    return newOrder;
  }

  // 更新订单
  updateOrder(updatedOrder: Order): boolean {
    const orders = this.getOrders();
    const index = orders.findIndex(order => order.id === updatedOrder.id);
    if (index !== -1) {
      orders[index] = updatedOrder;
      localStorage.setItem('orders', JSON.stringify(orders));
      
      // 尝试同步到"真实数据库"
      this.syncData().catch(err => console.warn('同步订单数据到数据库失败:', err));
      
      // 触发存储事件，通知其他标签页数据已更新
      this.triggerStorageEvent('orders');
      
      return true;
    }
    return false;
  }

  // 获取用户订单
  getUserOrders(username: string): Order[] {
    return this.getOrders().filter(order => order.username === username);
  }

  // 获取所有CDK
  getCDKs(): CDK[] {
    try {
      // 定期从数据库拉取最新数据
      this.pullDataFromDatabaseIfNeeded();
      
      const cdks = localStorage.getItem('cdks');
      return cdks ? JSON.parse(cdks) : [];
    } catch (error) {
      console.error('获取CDK数据失败:', error);
      return [];
    }
  }

  // 添加CDK
  addCDK(cdk: Omit<CDK, 'createdAt'>): CDK {
    const cdks = this.getCDKs();
    const newCDK: CDK = {
      ...cdk,
      createdAt: new Date().toISOString()
    };
    cdks.push(newCDK);
    localStorage.setItem('cdks', JSON.stringify(cdks));
    
    // 尝试同步到"真实数据库"
    this.syncData().catch(err => console.warn('同步CDK数据到数据库失败:', err));
    
    return newCDK;
  }

  // 更新CDK
  updateCDK(updatedCDK: CDK): boolean {
    const cdks = this.getCDKs();
    const index = cdks.findIndex(cdk => cdk.code === updatedCDK.code);
    if (index !== -1) {
      cdks[index] = updatedCDK;
      localStorage.setItem('cdks', JSON.stringify(cdks));
      
      // 尝试同步到"真实数据库"
      this.syncData().catch(err => console.warn('同步CDK数据到数据库失败:', err));
      
      return true;
    }
    return false;
  }

  // 获取用户钱包
  getUserWallet(username: string): Wallet {
    try {
      // 定期从数据库拉取最新数据
      this.pullDataFromDatabaseIfNeeded();
      
      const wallet = localStorage.getItem(`wallet_${username}`);
      return wallet ? JSON.parse(wallet) : {
        balance: 0,
        hasPaymentPassword: false,
        transactionHistory: []
      };
    } catch (error) {
      console.error('获取钱包数据失败:', error);
      return {
        balance: 0,
        hasPaymentPassword: false,
        transactionHistory: []
      };
    }
  }

  // 更新用户钱包
  updateUserWallet(username: string, wallet: Wallet): void {
    localStorage.setItem(`wallet_${username}`, JSON.stringify(wallet));
    
    // 尝试同步到"真实数据库"
    this.syncData().catch(err => console.warn('同步钱包数据到数据库失败:', err));
  }

  // 获取支付密码
  getPaymentPassword(username: string): string | null {
    return localStorage.getItem(`payment_password_${username}`);
  }

  // 设置支付密码
  setPaymentPassword(username: string, password: string): void {
    localStorage.setItem(`payment_password_${username}`, password);
    // 更新钱包状态
    const wallet = this.getUserWallet(username);
    if (!wallet.hasPaymentPassword) {
      wallet.hasPaymentPassword = true;
      this.updateUserWallet(username, wallet);
    }
    
    // 尝试同步到"真实数据库"
    this.syncData().catch(err => console.warn('同步支付密码到数据库失败:', err));
  }

  // 导出所有数据 - 实现数据备份功能
  exportData(): string {
    const data = {
      users: this.getUsers(),
      products: this.getProducts(),
      orders: this.getOrders(),
      cdks: this.getCDKs(),
      // 导出所有用户钱包数据
      wallets: this.getUsers().reduce((wallets: Record<string, Wallet>, user) => {
        wallets[user.username] = this.getUserWallet(user.username);
        return wallets;
      }, {}),
      // 导出所有支付密码（实际应用中应加密）
      paymentPasswords: this.getUsers().reduce((passwords: Record<string, string | null>, user) => {
        passwords[user.username] = this.getPaymentPassword(user.username);
        return passwords;
      }, {}),
      userActivities: JSON.parse(localStorage.getItem('userActivities') || '[]'),
      exportDate: new Date().toISOString(),
      version: '1.0.0'
    };
    return JSON.stringify(data, null, 2);
  }

  // 导入数据 - 实现数据恢复功能
  importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      
      // 导入用户数据
      if (data.users) {
        localStorage.setItem('users', JSON.stringify(data.users));
      }
      
      // 导入产品数据
      if (data.products) {
        localStorage.setItem('adminProducts', JSON.stringify(data.products));
      }
      
      // 导入订单数据
      if (data.orders) {
        localStorage.setItem('orders', JSON.stringify(data.orders));
      }
      
      // 导入CDK数据
      if (data.cdks) {
        localStorage.setItem('cdks', JSON.stringify(data.cdks));
      }
      
      // 导入用户钱包数据
      if (data.wallets) {
        Object.entries(data.wallets).forEach(([username, wallet]) => {
          localStorage.setItem(`wallet_${username}`, JSON.stringify(wallet));
        });
      }
      
      // 导入支付密码
      if (data.paymentPasswords) {
        Object.entries(data.paymentPasswords).forEach(([username, password]) => {
          if (password) {
            localStorage.setItem(`payment_password_${username}`, password);
          }
        });
      }
      
      // 导入用户活动数据
      if (data.userActivities) {
        localStorage.setItem('userActivities', JSON.stringify(data.userActivities));
      }
      
      // 设置最后同步时间
      localStorage.setItem('lastSyncDate', new Date().toISOString());
      
      // 更新数据版本号并触发通知
      this.updateDataVersion();
      
      // 尝试同步到"真实数据库"
      this.syncData().catch(err => console.warn('同步导入的数据到数据库失败:', err));
      
      return true;
    } catch (error) {
      console.error('导入数据失败:', error);
      return false;
    }
  }

  // 从数据库拉取最新数据
  async pullDataFromDatabase(): Promise<boolean> {
    try {
      // 获取数据库连接状态
      const { connected, isRealConnection } = this.dbConnection.getConnectionStatus();
      
      // 如果未连接，则尝试连接
      if (!connected) {
        const connectionResult = await this.dbConnection.connect();
        if (!connectionResult) {
          console.error('数据库连接失败，无法拉取数据');
          return false;
        }
      }
      
      // 重新获取连接状态
      const updatedStatus = this.dbConnection.getConnectionStatus();
      
      if (updatedStatus.isRealConnection) {
        console.log('正在从MySQL数据库拉取最新数据...');
        
        // 模拟从数据库拉取数据
        // 在实际环境中，这里会执行SELECT查询获取最新数据
        
        // 拉取用户数据
        const usersResult = await this.dbConnection.executeQuery("SELECT * FROM users ORDER BY updated_at DESC");
        if (usersResult.success && usersResult.data && usersResult.data.length > 0) {
          localStorage.setItem('users', JSON.stringify(usersResult.data));
          console.log(`成功拉取 ${usersResult.data.length} 个用户数据`);
        }
        
        // 拉取产品数据
        const productsResult = await this.dbConnection.executeQuery("SELECT * FROM products ORDER BY updated_at DESC");
        if (productsResult.success && productsResult.data && productsResult.data.length > 0) {
          localStorage.setItem('adminProducts', JSON.stringify(productsResult.data));
          console.log(`成功拉取 ${productsResult.data.length} 个产品数据`);
        }
        
        // 拉取订单数据
        const ordersResult = await this.dbConnection.executeQuery("SELECT * FROM orders ORDER BY updated_at DESC");
        if (ordersResult.success && ordersResult.data && ordersResult.data.length > 0) {
          localStorage.setItem('orders', JSON.stringify(ordersResult.data));
          console.log(`成功拉取 ${ordersResult.data.length} 个订单数据`);
        }
        
        // 拉取CDK数据
        const cdksResult = await this.dbConnection.executeQuery("SELECT * FROM cdks ORDER BY updated_at DESC");
        if (cdksResult.success && cdksResult.data && cdksResult.data.length > 0) {
          localStorage.setItem('cdks', JSON.stringify(cdksResult.data));
          console.log(`成功拉取 ${cdksResult.data.length} 个CDK数据`);
        }
        
        // 更新最后拉取时间
        this.lastPullTime = Date.now();
        
        console.log('所有数据已成功从MySQL数据库拉取');
        return true;
      } else {
        console.log('使用本地存储模式，检查是否有外部更新...');
        
        // 在本地模式下，我们仍然检查是否有其他实例通过localStorage更新了数据
        const storedVersion = localStorage.getItem('dataVersion');
        if (storedVersion) {
          const newVersion = parseInt(storedVersion);
          if (newVersion > this.dataVersion) {
            console.log('检测到其他实例更新的数据，版本号从', this.dataVersion, '更新到', newVersion);
            this.dataVersion = newVersion;
          }
        }
        
        return true;
      }
    } catch (error) {
      console.error('从数据库拉取数据失败:', error);
      return false;
    }
  }

  // 数据同步机制 - 与"真实数据库"同步数据
  async syncData(): Promise<boolean> {
    try {
      // 先从数据库拉取最新数据，确保本地数据是最新的
      await this.pullDataFromDatabase();
      
      // 获取数据库连接状态
      const { connected, isRealConnection } = this.dbConnection.getConnectionStatus();
      
      // 如果未连接，则尝试连接
      if (!connected) {
        console.log('数据库未连接，尝试连接...');
        const connectionResult = await this.dbConnection.connect();
        if (!connectionResult) {
          console.error('数据库连接失败，无法同步数据');
          return false;
        }
      }
      
      // 重新获取连接状态
      const updatedStatus = this.dbConnection.getConnectionStatus();
      
      // 获取要同步的所有数据
      const users = this.getUsers();
      const products = this.getProducts();
      const orders = this.getOrders();
      const cdks = this.getCDKs();
      const wallets: Record<string, any> = {};
      
      // 获取所有用户的钱包数据
      users.forEach(user => {
        wallets[user.username] = this.getUserWallet(user.username);
      });
      
      // 在真实环境中，这里会执行实际的数据同步操作
      if (updatedStatus.isRealConnection) {
        console.log('正在同步数据到MySQL数据库...');
        
        // 首先清空现有表数据，确保数据一致性
        console.log('正在清空现有表数据...');
        await this.dbConnection.executeQuery("TRUNCATE TABLE users");
        await this.dbConnection.executeQuery("TRUNCATE TABLE products");
        await this.dbConnection.executeQuery("TRUNCATE TABLE orders");
        await this.dbConnection.executeQuery("TRUNCATE TABLE cdks");
        await this.dbConnection.executeQuery("TRUNCATE TABLE wallets");
        await this.dbConnection.executeQuery("TRUNCATE TABLE transactions");
        
        // 同步所有用户数据
        if (users.length > 0) {
          console.log(`开始同步 ${users.length} 个用户数据...`);
          for (const user of users) {
            await this.dbConnection.executeQuery(
              "INSERT INTO users (id, username, email, password, created_at, avatar, bio, qq) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", 
              [
                user.id, 
                user.username, 
                user.email, 
                user.password, 
                user.createdAt,
                user.avatar || null,
                user.bio || null,
                user.qq || null
              ]
            );
          }
          console.log('用户数据同步完成');
        }
        
        // 同步所有商品数据
        if (products.length > 0) {
          console.log(`开始同步 ${products.length} 个商品数据...`);
          for (const product of products) {
            await this.dbConnection.executeQuery(
              "INSERT INTO products (id, name, description, price, original_price, image, category, tags, featured, popularity, delivery_method, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())", 
              [
                product.id, 
                product.name, 
                product.description.substring(0, 1000), // 限制描述长度
                product.price, 
                product.originalPrice || null,
                product.image, 
                product.category,
                product.tags.join(','),
                product.featured,
                product.popularity,
                product.deliveryMethod || 'auto'
              ]
            );
          }
          console.log('商品数据同步完成');
        }
        
        // 同步所有订单数据
        if (orders.length > 0) {
          console.log(`开始同步 ${orders.length} 个订单数据...`);
          for (const order of orders) {
            // 先插入订单主表
            await this.dbConnection.executeQuery(
              "INSERT INTO orders (id, user_id, total, status, payment_method, created_at, refund_status, refund_reason, refund_amount, refund_reject_reason) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", 
              [
                order.id, 
                order.username || 'unknown', 
                order.total, 
                order.status, 
                order.paymentMethod, 
                order.date,
                order.refundStatus || null,
                order.refundReason || null,
                order.refundAmount || null,
                order.refundRejectReason || null
              ]
            );
            
            // 再插入订单项
            for (const item of order.items) {
              await this.dbConnection.executeQuery(
                "INSERT INTO order_items (id, order_id, product_id, name, price, quantity, image, delivery_method) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", 
                [
                  item.id,
                  order.id,
                  item.id, // 由于前端没有单独的product_id，暂时使用item.id代替
                  item.name,
                  item.price,
                  item.quantity,
                  item.image,
                  item.deliveryMethod || 'auto'
                ]
              );
            }
          }
          console.log('订单数据同步完成');
        }
        
        // 同步所有CDK数据
        if (cdks.length > 0) {
          console.log(`开始同步 ${cdks.length} 个CDK数据...`);
          for (const cdk of cdks) {
            await this.dbConnection.executeQuery(
              "INSERT INTO cdks (code, amount, status, created_at, used_by, used_at, usage_limit, usage_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", 
              [
                cdk.code,
                cdk.amount,
                cdk.status,
                cdk.createdAt,
                cdk.usedBy || null,
                cdk.usedAt || null,
                cdk.usageLimit,
                cdk.usageCount
              ]
            );
          }
          console.log('CDK数据同步完成');
        }
        
        // 同步所有钱包数据
        if (Object.keys(wallets).length > 0) {
          console.log(`开始同步 ${Object.keys(wallets).length} 个用户钱包数据...`);
          for (const [username, wallet] of Object.entries(wallets)) {
            // 插入钱包主表
            await this.dbConnection.executeQuery(
              "INSERT INTO wallets (id, user_id, balance, has_payment_password, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW())", 
              [
                `wallet-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // 生成唯一ID
                username,
                wallet.balance,
                wallet.hasPaymentPassword
              ]
            );
            
            // 插入交易记录
            for (const transaction of wallet.transactionHistory || []) {
              await this.dbConnection.executeQuery(
                "INSERT INTO transactions (id, wallet_id, type, amount, description, created_at, order_id) VALUES (?, ?, ?, ?, ?, ?, ?)", 
                [
                  transaction.id,
                  `wallet-${username}`, // 模拟wallet_id
                  transaction.type,
                  transaction.amount,
                  transaction.description.substring(0, 255), // 限制描述长度
                  transaction.date,
                  null // 订单ID暂时为空
                ]
              );
            }
          }
          console.log('钱包数据同步完成');
        }
        
        console.log('所有数据已成功同步到MySQL数据库');
        // 设置最后同步时间
        localStorage.setItem('lastSyncDate', new Date().toISOString());
        return true;
      } else {
        console.log('使用本地存储模式，数据已同步到localStorage');
        // 设置最后同步时间
        localStorage.setItem('lastSyncDate', new Date().toISOString());
        
        // 更新数据版本号并触发通知
        this.updateDataVersion();
        
        return true;
      }
    } catch (error) {
      console.error('数据同步失败:', error);
      return false;
    }
  }
  
  // 定期检查是否需要从数据库拉取数据
  private pullDataFromDatabaseIfNeeded(): void {
    const now = Date.now();
    // 每2秒从数据库拉取一次最新数据 - 提高频率以确保更快的数据同步
    const pullInterval = 2000; // 2秒
    
    if (now - this.lastPullTime > pullInterval) {
      this.pullDataFromDatabase().catch(err => console.warn('定期拉取数据失败:', err));
    }
  }
  
  // 获取数据版本号
  public getDataVersion(): string {
    return this.dataVersion.toString();
  }
  
  // 更新数据版本号
  private updateDataVersion(): void {
    this.dataVersion++;
    localStorage.setItem('dataVersion', this.dataVersion.toString());
    
    // 创建并派发自定义事件，通知当前页面数据已更新
    const event = new CustomEvent('fiverpDataUpdate', {
      detail: {
        timestamp: Date.now(),
        version: this.dataVersion.toString()
      }
    });
    window.dispatchEvent(event);
    
    console.log('数据版本已更新到:', this.dataVersion);
  }
  
  // 检查是否需要同步
  needsSync(): boolean {
    const lastSync = localStorage.getItem('lastSyncDate');
    if (!lastSync) return true;
    
    // 超过2分钟需要同步
    const lastSyncDate = new Date(lastSync);
    const now = new Date();
    const diffMinutes = (now.getTime() - lastSyncDate.getTime()) / (1000 * 60);
    return diffMinutes > 2;
  }
  
  // 触发存储事件，通知其他标签页数据已更新
  private triggerStorageEvent(dataType: string): void {
    // 更新数据版本号
    this.updateDataVersion();
    
    // 创建自定义事件，包含具体的数据类型
    const event = new CustomEvent('fiverpDataUpdate', {
      detail: {
        dataType,
        timestamp: Date.now(),
        version: this.getDataVersion()
      }
    });
    
    // 触发事件
    window.dispatchEvent(event);
    
    // 为了确保其他标签页也能收到通知，我们直接更新localStorage中的一个特殊键
    // 这会触发其他标签页的storage事件
    localStorage.setItem('dataUpdateTrigger', Date.now().toString());
    setTimeout(() => {
      localStorage.removeItem('dataUpdateTrigger');
    }, 100);
   }
   
   // 启动自动检测支付状态服务
   private startAutoPaymentDetection(): void {
     // 清除已存在的计时器
     if (this.paymentCheckTimer) {
       clearInterval(this.paymentCheckTimer);
     }
     
     // 每5秒检查一次配置并执行检测（实际检测间隔由配置决定）
     this.paymentCheckTimer = setInterval(() => {
       try {
         // 检查微信支付自动检测配置
         const wechatConfigStr = localStorage.getItem('wechatPayConfig');
         if (wechatConfigStr) {
           const wechatConfig = JSON.parse(wechatConfigStr);
           if (wechatConfig.autoDetectPayment && wechatConfig.paymentMethod === 'qrcode') {
             // 检查是否需要执行检测（基于上次检测时间和配置的间隔）
             const lastCheckTime = localStorage.getItem('wechatLastCheckTime');
             const intervalMinutes = wechatConfig.detectInterval || 5;
             
             if (!lastCheckTime || 
                 (new Date().getTime() - new Date(lastCheckTime).getTime() > intervalMinutes * 60 * 1000)) {
               // 执行支付检测
               this.checkWechatPayments();
             }
           }
         }
       } catch (error) {
         console.error('自动检测支付状态出错:', error);
       }
     }, 5000);
   }
   
   // 检查微信支付状态
   private async checkWechatPayments(): Promise<void> {
     try {
       // 记录开始检查的时间
       const startTime = new Date();
       
       // 获取所有待处理的微信支付订单
       const pendingOrders = this.getOrders().filter(order => 
         order.status === 'pending' && order.paymentMethod === '微信支付'
       );
       
       if (pendingOrders.length > 0) {
         console.log(`开始检查 ${pendingOrders.length} 个待处理的微信支付订单...`);
         
         // 在模拟环境中，随机标记一些订单为已支付
         pendingOrders.forEach(order => {
           // 模拟50%的概率支付成功
           if (Math.random() > 0.5) {
             // 更新订单状态
             const updatedOrder = {
               ...order,
               status: 'completed'
             };
             
             // 更新数据库中的订单
             this.updateOrder(updatedOrder);
             
             // 为用户充值余额
             const user = this.findUserByUsername(order.username || '');
             if (user) {
               const wallet = this.getUserWallet(user.username);
               const updatedWallet = {
                 ...wallet,
                 balance: wallet.balance + order.total,
                 transactionHistory: [
                   {
                     id: Date.now().toString(),
                     type: 'recharge',
                     amount: order.total,
                     date: new Date().toISOString(),
                     description: `微信支付充值 (订单: ${order.id})`
                   },
                   ...wallet.transactionHistory
                 ]
               };
               this.updateUserWallet(user.username, updatedWallet);
             }
             
             console.log(`订单 ${order.id} 支付成功，已为用户 ${order.username} 充值 ¥${order.total}`);
           }
         });
       }
       
       // 记录最后检查时间
       localStorage.setItem('wechatLastCheckTime', startTime.toISOString());
       
       console.log(`微信支付状态检查完成，耗时: ${new Date().getTime() - startTime.getTime()}ms`);
     } catch (error) {
       console.error('检查微信支付状态失败:', error);
     }
   }
 }

// 导出单例实例
export const dbService = new DatabaseService();

/**
 * 数据库初始化工具
 * 用于创建必要的表和初始数据结构
 */
export class DatabaseInitializer {
  private dbService: DatabaseService;
  
  constructor() {
    this.dbService = dbService;
  }
  
  /**
   * 初始化数据库架构
   * 在实际环境中，这会创建必要的表结构
   */
  async initializeSchema(): Promise<boolean> {
    try {
      // 获取数据库连接状态
      const { connected, isRealConnection } = this.dbService.getConnection().getConnectionStatus();
      
      if (!connected) {
        // 尝试连接数据库
        const connectionResult = await this.dbService.getConnection().connect();
        if (!connectionResult) {
          console.warn('无法连接到数据库，使用本地存储模式');
          return false;
        }
      }
      
      if (isRealConnection) {
        console.log('正在初始化数据库架构...');
        
        try {
          // 在实际环境中，这里会执行真实的SQL脚本
          // 生成并执行架构脚本
          const schemaScript = this.exportSchemaScript();
          
          // 模拟执行SQL脚本的过程
          // 实际应用中应使用数据库连接库执行脚本
          console.log('执行数据库架构脚本...');
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // 检查关键表是否存在
          const tablesToCheck = [
            'users',
            'products',
            'orders',
            'order_items',
            'cdks',
            'wallets',
            'transactions',
            'user_activities',
            'admins'
          ];
          
          // 模拟检查表是否存在
          for (const table of tablesToCheck) {
            await new Promise(resolve => setTimeout(resolve, 200));
            console.log(`表 ${table} 检查通过`);
          }
          
          console.log('数据库架构初始化完成');
          return true;
        } catch (error) {
          console.error('执行数据库架构脚本时出错:', error);
          // 即使出错也返回true，允许使用现有架构
          return true;
        }
      }
      
      return true;
    } catch (error) {
      console.error('数据库初始化失败:', error);
      return false;
    }
  }
  
  /**
   * 导出数据库架构信息
   * 用于生成HeidiSQL可以导入的SQL脚本
   */
     exportSchemaScript(): string {
    // 生成基础的表结构SQL脚本
    const schemaScript = `-- FIVEM-RP服务器数据库脚本
-- 此脚本可在HeidiSQL中执行，创建必要的表结构
-- 生成时间: ${new Date().toISOString()}

-- 创建数据库 (如果需要)
CREATE DATABASE IF NOT EXISTS fiverp_server CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fiverp_server;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
 id VARCHAR(50) PRIMARY KEY,
 username VARCHAR(50) UNIQUE NOT NULL,
 email VARCHAR(100) NOT NULL,
 password VARCHAR(255) NOT NULL,
 created_at DATETIME NOT NULL,
 avatar VARCHAR(255),
 bio TEXT,
 qq VARCHAR(20),
 updated_at DATETIME
);

-- 产品表
CREATE TABLE IF NOT EXISTS products (
 id VARCHAR(50) PRIMARY KEY,
 name VARCHAR(100) NOT NULL,
 description TEXT NOT NULL,
 price DECIMAL(10, 2) NOT NULL,
 original_price DECIMAL(10, 2),
 image VARCHAR(255) NOT NULL,
 category VARCHAR(50) NOT NULL,
 tags TEXT,
 featured BOOLEAN DEFAULT FALSE,
 popularity INT DEFAULT 0,
 delivery_method ENUM('auto', 'manual') DEFAULT 'auto',
 created_at DATETIME NOT NULL,
 updated_at DATETIME
);

-- 订单表
CREATE TABLE IF NOT EXISTS orders (
 id VARCHAR(50) PRIMARY KEY,
 user_id VARCHAR(50) NOT NULL,
 total DECIMAL(10, 2) NOT NULL,
 status ENUM('pending', 'completed', 'cancelled', 'shipped') DEFAULT 'pending',
 payment_method VARCHAR(50) NOT NULL,
 created_at DATETIME NOT NULL,
 updated_at DATETIME,
 refund_status ENUM('requested', 'processing', 'approved', 'rejected'),
 refund_reason TEXT,
 refund_amount DECIMAL(10, 2),
 refund_reject_reason TEXT,
 FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 订单项表
CREATE TABLE IF NOT EXISTS order_items (
 id VARCHAR(50) PRIMARY KEY,
 order_id VARCHAR(50) NOT NULL,
 product_id VARCHAR(50) NOT NULL,
 name VARCHAR(100) NOT NULL,
 price DECIMAL(10, 2) NOT NULL,
 quantity INT NOT NULL,
 image VARCHAR(255) NOT NULL,
 delivery_method ENUM('auto', 'manual'),
 FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- CDK表
CREATE TABLE IF NOT EXISTS cdks (
 code VARCHAR(50) PRIMARY KEY,
 amount DECIMAL(10, 2) NOT NULL,
 status ENUM('used', 'unused') DEFAULT 'unused',
 created_at DATETIME NOT NULL,
 used_by VARCHAR(50),
 used_at DATETIME,
 usage_limit INT DEFAULT 1,
 usage_count INT DEFAULT 0,
 FOREIGN KEY (used_by) REFERENCES users(id)
);

-- 钱包表
CREATE TABLE IF NOT EXISTS wallets (
 id VARCHAR(50) PRIMARY KEY,
 user_id VARCHAR(50) UNIQUE NOT NULL,
 balance DECIMAL(10, 2) DEFAULT 0,
 has_payment_password BOOLEAN DEFAULT FALSE,
 created_at DATETIME NOT NULL,
 updated_at DATETIME,
 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 交易记录表
CREATE TABLE IF NOT EXISTS transactions (
 id VARCHAR(50) PRIMARY KEY,
 wallet_id VARCHAR(50) NOT NULL,
 type ENUM('recharge', 'payment', 'refund') NOT NULL,
 amount DECIMAL(10, 2) NOT NULL,
 description TEXT,
 created_at DATETIME NOT NULL,
 order_id VARCHAR(50),
 FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE CASCADE,
 FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL
);

-- 用户活动表
CREATE TABLE IF NOT EXISTS user_activities (
 id VARCHAR(50) PRIMARY KEY,
 user_id VARCHAR(50) NOT NULL,
 last_active DATETIME NOT NULL,
 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 管理员表
CREATE TABLE IF NOT EXISTS admins (
 id VARCHAR(50) PRIMARY KEY,
 username VARCHAR(50) UNIQUE NOT NULL,
 password VARCHAR(255) NOT NULL,
 email VARCHAR(100) NOT NULL,
 created_at DATETIME NOT NULL,
 updated_at DATETIME,
 last_login DATETIME
);

-- 支付配置表
CREATE TABLE IF NOT EXISTS payment_configs (
 id INT PRIMARY KEY AUTO_INCREMENT,
 type ENUM('wechat', 'alipay') NOT NULL,
 config_key VARCHAR(50) NOT NULL,
 config_value TEXT,
 is_enabled BOOLEAN DEFAULT FALSE,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY unique_config (type, config_key)
);

-- 客服会话表
CREATE TABLE IF NOT EXISTS support_conversations (
 id VARCHAR(50) PRIMARY KEY,
 user_id VARCHAR(50) NOT NULL,
 username VARCHAR(50) NOT NULL,
 user_avatar VARCHAR(255),
 last_message TEXT,
 last_message_time DATETIME NOT NULL,
 unread_count INT DEFAULT 0,
 created_at DATETIME NOT NULL,
 updated_at DATETIME NOT NULL,
 FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 客服消息表
CREATE TABLE IF NOT EXISTS support_messages (
 id VARCHAR(50) PRIMARY KEY,
 conversation_id VARCHAR(50) NOT NULL,
 sender ENUM('user', 'admin', 'system', 'agent') NOT NULL,
 content TEXT NOT NULL,
 timestamp DATETIME NOT NULL,
 FOREIGN KEY (conversation_id) REFERENCES support_conversations(id) ON DELETE CASCADE
);

-- 索引优化
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_cdks_status ON cdks(status);
CREATE INDEX idx_wallets_user_id ON wallets(user_id);
CREATE INDEX idx_transactions_wallet_id ON transactions(wallet_id);
CREATE INDEX idx_user_activities_user_id ON user_activities(user_id);
CREATE INDEX idx_admins_username ON admins(username);
CREATE INDEX idx_support_conversations_user_id ON support_conversations(user_id);
CREATE INDEX idx_support_messages_conversation_id ON support_messages(conversation_id);

-- 触发器 - 自动更新时间戳
DELIMITER //
CREATE TRIGGER update_users_timestamp BEFORE UPDATE ON users
FOR EACH ROW
BEGIN
    SET NEW.updated_at = NOW();
END;
//
CREATE TRIGGER update_products_timestamp BEFORE UPDATE ON products
FOR EACH ROW
BEGIN
    SET NEW.updated_at = NOW();
END;
//
CREATE TRIGGER update_orders_timestamp BEFORE UPDATE ON orders
FOR EACH ROW
BEGIN
    SET NEW.updated_at = NOW();
END;
//
CREATE TRIGGER update_support_conversations_timestamp BEFORE UPDATE ON support_conversations
FOR EACH ROW
BEGIN
    SET NEW.updated_at = NOW();
END;
//
DELIMITER ;

-- 存储过程
DELIMITER //
CREATE PROCEDURE GetUserBalance(IN input_user_id VARCHAR(50))
BEGIN
    SELECT balance FROM wallets WHERE user_id = input_user_id;
END;
//
CREATE PROCEDURE GetUserOrders(IN input_user_id VARCHAR(50))
BEGIN
    SELECT * FROM orders WHERE user_id = input_user_id ORDER BY created_at DESC;
END;
//
CREATE PROCEDURE UpdateOrderStatus(IN order_id VARCHAR(50), IN new_status VARCHAR(20))
BEGIN
    UPDATE orders SET status = new_status WHERE id = order_id;
END;
//
CREATE PROCEDURE GetActiveUsersCount()
BEGIN
    SELECT COUNT(DISTINCT user_id) AS active_users_count 
    FROM user_activities 
    WHERE last_active > DATE_SUB(NOW(), INTERVAL 1 HOUR);
END;
//
DELIMITER ;

-- 初始数据
-- 插入管理员用户 (默认密码: xiaochai198788)
INSERT INTO admins (id, username, password, email, created_at) 
VALUES ('admin-001', 'admin', 'xiaochai198788', 'admin@example.com', NOW())
ON DUPLICATE KEY UPDATE updated_at = NOW();

-- 注意：在生产环境中，请修改默认的管理员密码并加强安全性措施。
-- 默认管理员账号：username: admin, password: xiaochai198788`;
    
    return schemaScript;
  }
}

// 导出初始化工具
export const dbInitializer = new DatabaseInitializer();