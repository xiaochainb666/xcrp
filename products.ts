import { dbService } from './dbService';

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
  deliveryMethod: 'auto' | 'manual';
  hasCdk?: boolean; // 是否包含卡密
}

export const products: Product[] = [];

  // 获取所有产品（包括localStorage中的）
  const getAllProducts = async (): Promise<Product[]> => {
    try {
      // 先尝试从数据库拉取最新数据
      await dbService.pullDataFromDatabase();
      
      // 然后从数据库服务获取商品
      const dbProducts = dbService.getProducts();
      if (dbProducts.length > 0) {
        return dbProducts;
      }
      
      // 如果数据库服务中没有，返回初始数据
      return [...products];
    } catch (error) {
      console.error('获取产品数据失败:', error);
      // 出错时从数据库服务获取缓存数据
      try {
        const dbProducts = dbService.getProducts();
        if (dbProducts.length > 0) {
          return dbProducts;
        }
      } catch (innerError) {
        console.error('从本地缓存获取数据也失败:', innerError);
      }
      
      // 最后返回初始数据
      return [...products];
    }
  };
  
  // 同步版本的获取所有产品函数
  const getAllProductsSync = (): Product[] => {
    try {
      // 从数据库服务获取商品
      const dbProducts = dbService.getProducts();
      if (dbProducts.length > 0) {
        return dbProducts;
      }
      
      // 如果数据库服务中没有，返回初始数据
      return [...products];
    } catch (error) {
      console.error('获取产品数据失败:', error);
      // 出错时返回初始数据
      return [...products];
    }
  };

export const getFeaturedProducts = (): Product[] => {
  return getAllProductsSync().filter(product => product.featured).sort((a, b) => b.popularity - a.popularity);
};

export const getProductsByCategory = (category: string): Product[] => {
  const allProducts = getAllProductsSync();
  
  if (category === 'all') {
    return allProducts.sort((a, b) => b.popularity - a.popularity);
  }
  
  return allProducts.filter(product => product.category === category).sort((a, b) => b.popularity - a.popularity);
};

export const getProductById = (id: string): Product | undefined => {
  return getAllProductsSync().find(product => product.id === id);
};