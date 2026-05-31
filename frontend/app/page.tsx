import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="text-center mb-16 animate-float">
        <div className="inline-block mb-6">
          <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center shadow-2xl">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
        </div>
        <h1 className="hero-title mb-4">房产分析门户</h1>
        <p className="hero-subtitle max-w-2xl mx-auto">
          智能房产估值与市场分析平台，为您提供专业的房产投资决策支持
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl w-full mb-16">
        <Link href="/property-estimator" className="group">
          <div className="glass-card rounded-3xl p-8 h-full transition-all duration-500 transform hover:scale-105 hover:shadow-2xl cursor-pointer">
            <div className="flex items-start mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-300">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M9 11h.01M12 11h.01M12 8h.01M15 8h.01M9 8h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="ml-4 flex-1">
                <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-purple-600 transition-colors">房产估值</h3>
                <p className="text-gray-500 text-sm">AI智能估价系统</p>
              </div>
            </div>
            <p className="text-gray-600 mb-6 leading-relaxed">
              基于机器学习算法，综合考虑位置、面积、房龄等多维因素，为您提供精准的房产估值服务
            </p>
            <div className="flex items-center text-purple-600 font-semibold">
              <span>立即体验</span>
              <svg className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </div>
          </div>
        </Link>

        <Link href="/market-analysis" className="group">
          <div className="glass-card rounded-3xl p-8 h-full transition-all duration-500 transform hover:scale-105 hover:shadow-2xl cursor-pointer">
            <div className="flex items-start mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-400 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-300">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div className="ml-4 flex-1">
                <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-green-600 transition-colors">市场分析</h3>
                <p className="text-gray-500 text-sm">数据驱动决策</p>
              </div>
            </div>
            <p className="text-gray-600 mb-6 leading-relaxed">
              实时市场数据可视化，趋势分析与预测模拟，助您把握最佳投资时机
            </p>
            <div className="flex items-center text-green-600 font-semibold">
              <span>查看分析</span>
              <svg className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </div>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl w-full">
        {[
          { icon: '🎯', label: '精准估值', value: '95%', color: 'from-purple-500 to-pink-500' },
          { icon: '📊', label: '数据分析', value: '10+', color: 'from-blue-500 to-cyan-500' },
          { icon: '⚡', label: '实时更新', value: '24/7', color: 'from-green-500 to-emerald-500' },
          { icon: '🔒', label: '数据安全', value: '100%', color: 'from-orange-500 to-red-500' },
        ].map((stat, index) => (
          <div key={index} className="glass-card rounded-2xl p-4 text-center">
            <div className={`w-10 h-10 mx-auto rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white text-lg mb-3 shadow-md`}>
              {stat.icon}
            </div>
            <div className="text-2xl font-bold text-gray-800 mb-1">{stat.value}</div>
            <div className="text-sm text-gray-500">{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
