import React, { useState } from 'react';
import NavMenu from '@/components/NavMenu';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

// 服务器规则数据
const serverRules = [
  {
    id: '1',
    title: '基本行为准则',
    content: [
      '尊重其他玩家，禁止使用任何形式的歧视性语言。',
      '严禁作弊、外挂或利用游戏漏洞。',
      '禁止恶意破坏服务器环境和其他玩家的游戏体验。',
      '保持角色扮演的真实性，避免使用现代或不符合背景的词汇。'
    ],
    category: 'rules'
  },
  {
    id: '2',
    title: '角色扮演规则',
    content: [
      '所有玩家必须全程进行角色扮演，禁止OOC(Out of Character)行为。',
      '死亡后必须忘记死亡前的记忆，重新开始角色。',
      '禁止随机杀人(RDM)和无理由攻击其他玩家。',
      '角色名字必须符合角色背景，不能使用不适当的名称。'
    ],
    category: 'rules'
  },
  {
    id: '3',
    title: '经济系统规则',
    content: [
      '禁止利用漏洞刷取游戏内货币。',
      '交易必须在符合角色背景的情况下进行。',
      '禁止现实货币交易游戏内物品或货币。',
      '大型经济活动需要提前向管理员报备。'
    ],
    category: 'rules'
  },
  {
    id: '4',
    title: '职业规则',
    content: [
      '每个玩家同一时间只能拥有一个主要职业。',
      '职业行为必须符合职业设定，不能做出明显违反职业准则的行为。',
      '执法人员必须严格遵守执法程序和规则。',
      '特殊职业需要通过相应的考核才能获得。'
    ],
    category: 'rules'
  }
];

// 游玩教程数据
const tutorials = [
  {
    id: '101',
    title: '新手入门指南',
    content: [
      '首次进入服务器后，您需要创建一个角色，包括选择性别、外貌和背景故事。',
      '创建角色后，您会出现在随机位置，系统会给予您初始资金。',
      '按"F1"键可以打开角色菜单，查看您的角色信息和技能。',
      '使用"/"键可以打开聊天框，输入"/help"可以查看所有可用命令。',
      '与NPC互动可以接受任务，完成任务获得经验和奖励。'
    ],
    category: 'tutorials'
  },
  {
    id: '102',
    title: '职业系统详解',
    content: [
      '服务器提供多种职业选择，包括警察、医生、商人、技工、厨师等。',
      '每个职业都有独特的技能树和专属任务。',
      '要切换职业，需要前往职业介绍所并支付一定费用。',
      '某些职业需要特定的资格证书才能就职。',
      '高级职业需要达到一定等级才能解锁。'
    ],
    category: 'tutorials'
  },
  {
    id: '103',
    title: '经济系统使用指南',
    content: [
      '游戏内的货币可以通过完成任务、工作、交易等方式获得。',
      '您可以在银行开设账户，存储和管理您的资金。',
      '投资房地产和股票是积累财富的好方法，但也存在风险。',
      '使用ATM机可以进行转账和存取款操作。',
      '参与合法商业活动可以获得稳定的收入来源。'
    ],
    category: 'tutorials'
  },
  {
    id: '104',
    title: '车辆系统教程',
    content: [
      '您可以在车店购买各种车辆，价格从便宜的二手车到豪华跑车不等。',
      '车辆需要定期维修和加油，否则性能会下降。',
      '获得驾照后，您可以参加各种赛车活动赢取奖金。',
      '改装车辆可以提升性能，但需要专业的技工和相应的零件。',
      '车辆保险可以在车辆丢失或损坏时获得赔偿。'
    ],
    category: 'tutorials'
  }
];

const ServerGuide: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Array<typeof serverRules[0] | typeof tutorials[0]>>([]);
  const [showResults, setShowResults] = useState(false);

  // 搜索功能
  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setShowResults(false);
      return;
    }

    try {
      const query = searchQuery.toLowerCase();
      
      // 搜索规则和教程
      const results = [
        ...serverRules.filter(rule => 
          rule.title.toLowerCase().includes(query) || 
          rule.content.some(item => item.toLowerCase().includes(query))
        ),
        ...tutorials.filter(tutorial => 
          tutorial.title.toLowerCase().includes(query) || 
          tutorial.content.some(item => item.toLowerCase().includes(query))
        )
      ];
      
      setSearchResults(results);
      setShowResults(true);
    } catch (error) {
      console.error('搜索失败:', error);
      toast.error('搜索过程中发生错误，请稍后再试');
    }
  };

  // 处理搜索框按键事件
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // 获取类别中文名称
  const getCategoryName = (category: string): string => {
    return category === 'rules' ? '服务器规则' : '游玩教程';
  };

  // 获取类别对应图标
  const getCategoryIcon = (category: string): string => {
    return category === 'rules' ? 'fa-book' : 'fa-graduation-cap';
  };

  // 获取类别对应颜色
  const getCategoryColor = (category: string): string => {
    return category === 'rules' ? 'text-purple-400' : 'text-blue-400';
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <NavMenu />
      
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold mb-2">服务器指南</h1>
          <p className="text-gray-400">欢迎查阅XC Role Play服务器的规则和教程，祝您游戏愉快！</p>
        </motion.div>

        {/* 搜索框 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-8"
        >
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="搜索服务器规则或教程..."
              className="w-full px-6 py-4 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 text-lg"
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSearch}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-lg hover:shadow-lg hover:shadow-purple-500/20 transition-all"
            >
              <i className="fa-solid fa-search mr-2"></i>
              搜索
            </motion.button>
          </div>
        </motion.div>

        {/* 搜索结果 */}
        {showResults && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold mb-6">
              搜索结果 {searchResults.length > 0 ? `(${searchResults.length})` : ' - 未找到相关内容'}
            </h2>
            
            {searchResults.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {searchResults.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 hover:border-purple-700/50 transition-all"
                  >
                    <div className="flex items-center mb-4">
                      <div className={`bg-gray-700 p-2 rounded-lg mr-3`}>
                        <i className={`fa-solid ${getCategoryIcon(item.category)} ${getCategoryColor(item.category)}`}></i>
                      </div>
                      <h3 className="text-xl font-bold">{item.title}</h3>
                    </div>
                    <div className="mb-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        item.category === 'rules' ? 'bg-purple-900/50 text-purple-400' : 'bg-blue-900/50 text-blue-400'
                      }`}>
                        {getCategoryName(item.category)}
                      </span>
                    </div>
                    <ul className="space-y-2 mb-4">
                      {item.content.map((line, index) => (
                        <li key={index} className="flex items-start">
                          <i className={`fa-solid fa-circle-check mt-1 mr-2 text-green-500`}></i>
                          <span className="text-gray-300">{line}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-8 text-center border border-gray-700">
                <div className="bg-gray-700 rounded-full p-6 inline-block mb-4">
                  <i className="fa-solid fa-magnifying-glass text-4xl text-gray-500"></i>
                </div>
                <h2 className="text-xl font-bold mb-2">未找到相关内容</h2>
                <p className="text-gray-400 mb-6">尝试使用其他关键词进行搜索</p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setSearchQuery('');
                    setShowResults(false);
                  }}
                  className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg"
                >
                  查看所有内容
                </motion.button>
              </div>
            )}
          </motion.div>
        )}

        {/* 所有内容 - 仅在未搜索时显示 */}
        {!showResults && (
          <>
            {/* 服务器规则 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mb-12"
            >
              <h2 className="text-2xl font-bold mb-6 flex items-center">
                <i className="fa-solid fa-book text-purple-400 mr-3"></i>
                服务器规则
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {serverRules.map((rule) => (
                  <motion.div
                    key={rule.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 hover:border-purple-700/50 transition-all"
                  >
                    <h3 className="text-xl font-bold mb-4">{rule.title}</h3>
                    <ul className="space-y-2">
                      {rule.content.map((item, index) => (
                        <li key={index} className="flex items-start">
                          <i className="fa-solid fa-circle-check mt-1 mr-2 text-green-500"></i>
                          <span className="text-gray-300">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* 游玩教程 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <h2 className="text-2xl font-bold mb-6 flex items-center">
                <i className="fa-solid fa-graduation-cap text-blue-400 mr-3"></i>
                游玩教程
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {tutorials.map((tutorial) => (
                  <motion.div
                    key={tutorial.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 hover:border-blue-700/50 transition-all"
                  >
                    <h3 className="text-xl font-bold mb-4">{tutorial.title}</h3>
                    <ul className="space-y-2">
                      {tutorial.content.map((item, index) => (
                        <li key={index} className="flex items-start">
                          <i className="fa-solid fa-circle-check mt-1 mr-2 text-green-500"></i>
                          <span className="text-gray-300">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </div>

      {/* 页脚 */}
      <footer className="bg-gray-900 border-t border-gray-800 mt-12">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-gray-500 text-sm">
            <p>© 2025 FIVEM-XC Role Play服务器. 所有赞助收入将用于服务器维护和更新。</p>
            <p className="mt-2">通过赞助，您可以获得更好的游戏体验，但不会破坏游戏平衡性。</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ServerGuide;