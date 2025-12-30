export interface ServerInfo {
  name: string;
  onlinePlayers: number;
  maxPlayers: number;
  status: 'online' | 'offline' | 'maintenance';
  ip: string;
  uptime: string;
  lastUpdated: string;
}

export const serverData: ServerInfo = {
  name: "FIVEM-RP 精英服务器",
  onlinePlayers: 142,
  maxPlayers: 200,
  status: 'online',
  ip: "server.fiverp.com",
  uptime: "24天12小时",
  lastUpdated: new Date().toISOString()
};

export const getServerStatus = (): ServerInfo => {
  // 模拟数据更新
  const updatedData = { ...serverData };
  updatedData.lastUpdated = new Date().toISOString();
  // 随机波动在线人数
  const fluctuation = Math.floor(Math.random() * 10) - 5;
  updatedData.onlinePlayers = Math.max(0, Math.min(updatedData.maxPlayers, updatedData.onlinePlayers + fluctuation));
  return updatedData;
};

/**
 * 数据库连接帮助函数
 * 提供与数据库连接相关的辅助功能
 */
export const testDatabaseConnection = async (config: {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}): Promise<{ success: boolean; message: string }> => {
  try {
    // 在实际环境中，这里会使用真实的数据库连接库
    // 但在当前模拟环境中，我们仅返回模拟结果
    // 模拟连接延迟
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // 模拟连接成功
    console.log('测试数据库连接:', config);
    return {
      success: true,
      message: '数据库连接测试成功'
    };
  } catch (error) {
    console.error('数据库连接测试失败:', error);
    return {
      success: false,
      message: '数据库连接测试失败，请检查连接信息'
    };
  }
};