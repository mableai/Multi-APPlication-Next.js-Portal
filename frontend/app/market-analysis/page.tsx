'use client'

import { useState, useEffect, useRef } from 'react'
import html2canvas from 'html2canvas'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell,
  AreaChart, Area, ComposedChart, Scatter
} from 'recharts'

interface MarketStats {
  avgPrice: number
  medianPrice: number
  totalListings: number
  avgDaysOnMarket: number
  avgSquareFootage: number
  avgBedrooms: number
  avgBathrooms: number
}

interface MonthlyTrend {
  month: string
  avgPrice: number
  volume: number
  avgDaysOnMarket: number
}

interface SegmentData {
  name: string
  percentage: number
  count: number
}

interface LocationStats {
  location: string
  avgPrice: number
  listingCount: number
  priceGrowth: number
  avgSchoolRating: number
}

interface DashboardData {
  stats: MarketStats
  segments: SegmentData[]
  trends: MonthlyTrend[]
  locationStats: LocationStats[]
}

interface FilterOptions {
  propertyTypes: string[]
  priceRanges: string[]
  locations: string[]
}

interface SimulationRequest {
  propertyType: string
  location: string
  interestRateChange: number
  demandChange: number
}

interface SimulationResult {
  predictedPrice: number
  priceChangePercent: number
  factorBreakdown: Record<string, number>
}

interface TableRow {
  id: string
  type: string
  location: string
  year: number
  sqft: number
  beds: number
  baths: number
  lotSize: number
  distance: number
  schoolRating: number
  date: string
}

const COLORS = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe', '#11998e', '#38ef7d']

export default function MarketAnalysisPage() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null)
  const [filters, setFilters] = useState({ propertyType: 'all', priceRange: 'all', location: 'all' })
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'dashboard' | 'simulation' | 'table'>('dashboard')
  const [simulationParams, setSimulationParams] = useState<SimulationRequest>({
    propertyType: 'Single Family',
    location: 'urban',
    interestRateChange: 0,
    demandChange: 0
  })
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null)
  const [tableData, setTableData] = useState<TableRow[]>([])
  const [sortConfig, setSortConfig] = useState<{ key: keyof TableRow; direction: 'asc' | 'desc' }>({ key: 'sqft', direction: 'desc' })
  const [searchTerm, setSearchTerm] = useState('')
  const [exporting, setExporting] = useState(false)
  const dashboardRef = useRef<HTMLDivElement>(null)

  const apiUrl = process.env.NEXT_PUBLIC_JAVA_API_URL || 'http://localhost:8000'

  useEffect(() => {
    fetchDashboardData()
    fetchFilterOptions()
    fetchRecords()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const res = await fetch(`${apiUrl}/api/market/dashboard`)
      if (res.ok) {
        const data = await res.json()
        setDashboardData(data)
      }
    } catch (e) {
      console.error('Failed to fetch dashboard:', e)
    } finally {
      setLoading(false)
    }
  }

  const fetchFilterOptions = async () => {
    try {
      const res = await fetch(`${apiUrl}/api/market/filter-options`)
      if (res.ok) {
        setFilterOptions(await res.json())
      }
    } catch (e) {
      console.error('Failed to fetch filter options:', e)
    }
  }

  const fetchRecords = async () => {
    try {
      const res = await fetch(`${apiUrl}/api/market/records`)
      if (res.ok) {
        const data = await res.json()
        const tableRows: TableRow[] = data.map((record: any) => ({
          id: record.id,
          type: record.propertyType,
          location: record.location,
          year: record.yearBuilt,
          sqft: record.sqft,
          beds: record.bedrooms,
          baths: record.bathrooms,
          lotSize: record.lotSize,
          distance: record.distanceToCityCenter,
          schoolRating: record.schoolRating,
          date: new Date(record.dateListed).toLocaleDateString()
        }))
        setTableData(tableRows)
      }
    } catch (e) {
      console.error('Failed to fetch records:', e)
    }
  }

  const runSimulation = async () => {
    try {
      const res = await fetch(`${apiUrl}/api/market/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(simulationParams)
      })
      if (res.ok) {
        setSimulationResult(await res.json())
      }
    } catch (e) {
      console.error('Simulation failed:', e)
    }
  }

  const exportToCsv = async () => {
    try {
      const params = new URLSearchParams({ ...filters })
      const res = await fetch(`${apiUrl}/api/market/export/csv?${params}`)
      if (res.ok) {
        const csv = await res.text()
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `market-analysis-${new Date().toISOString().split('T')[0]}.csv`
        a.click()
        window.URL.revokeObjectURL(url)
      }
    } catch (e) {
      console.error('Export failed:', e)
    }
  }

  const exportToImage = async () => {
    if (!dashboardRef.current || !dashboardData) return
    
    setExporting(true)
    try {
      const canvas = await html2canvas(dashboardRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false
      })
      
      const link = document.createElement('a')
      link.download = `market-report-${new Date().toISOString().split('T')[0]}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch (e) {
      console.error('Failed to export image:', e)
    } finally {
      setExporting(false)
    }
  }

  const exportToPdf = () => {
    if (!dashboardData) return
    
    const reportContent = `
╔══════════════════════════════════════════════════════════════════════════╗
║                    房产市场分析报告                                       ║
╚══════════════════════════════════════════════════════════════════════════╝

──────────────────────────────────────────────────────────────────────────────
                        报告概览
──────────────────────────────────────────────────────────────────────────────

📅 生成日期: ${new Date().toLocaleString('zh-CN')}

──────────────────────────────────────────────────────────────────────────────
                        市场统计摘要
──────────────────────────────────────────────────────────────────────────────

💰 平均价格:       $${dashboardData.stats.avgPrice.toLocaleString()}
📈 中位数价格:     $${dashboardData.stats.medianPrice.toLocaleString()}
🏠 挂牌总数:       ${dashboardData.stats.totalListings} 套
⏱️ 平均挂牌天数:   ${dashboardData.stats.avgDaysOnMarket} 天
📐 平均面积:       ${dashboardData.stats.avgSquareFootage.toLocaleString()} 平方英尺
🛏️ 平均卧室数:     ${dashboardData.stats.avgBedrooms.toFixed(1)} 间
🚿 平均卫生间数:   ${dashboardData.stats.avgBathrooms.toFixed(1)} 间

──────────────────────────────────────────────────────────────────────────────
                        房产类型分布
──────────────────────────────────────────────────────────────────────────────

${dashboardData.segments.map(s => `${s.name}: ${s.percentage.toFixed(1)}% (${s.count}套)`).join('\n')}

──────────────────────────────────────────────────────────────────────────────
                        区域分析
──────────────────────────────────────────────────────────────────────────────

${dashboardData.locationStats.map(l => 
  `${l.location} | 均价: $${l.avgPrice.toLocaleString()} | 挂牌: ${l.listingCount}套 | 涨幅: ${l.priceGrowth > 0 ? '+' : ''}${l.priceGrowth.toFixed(1)}% | 学校评分: ${l.avgSchoolRating.toFixed(1)}`
).join('\n')}

──────────────────────────────────────────────────────────────────────────────
                        月度趋势概览
──────────────────────────────────────────────────────────────────────────────

${dashboardData.trends.map(t => 
  `${t.month} | 均价: $${t.avgPrice.toLocaleString()} | 销量: ${t.volume}套 | 平均挂牌: ${t.avgDaysOnMarket}天`
).join('\n')}

──────────────────────────────────────────────────────────────────────────────
                        报告结束
──────────────────────────────────────────────────────────────────────────────

📊 数据来源: Property Analytics Portal
⚠️ 本报告仅供参考，不构成投资建议
    `.trim()

    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `market-report-${new Date().toISOString().split('T')[0]}.txt`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const filteredData = tableData.filter(row => {
    const matchesSearch = searchTerm === '' ||
      row.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.location.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filters.propertyType === 'all' || row.type === filters.propertyType
    const matchesLocation = filters.location === 'all' || row.location === filters.location
    return matchesSearch && matchesType && matchesLocation
  })

  const sortedData = [...filteredData].sort((a, b) => {
    const aVal = a[sortConfig.key]
    const bVal = b[sortConfig.key]
    if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1
    if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1
    return 0
  })

  const handleSort = (key: keyof TableRow) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-6 loading-spinner"></div>
          <p className="text-gray-600 text-lg">加载市场数据中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 p-6">
      <div className="glass-card rounded-3xl p-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gradient mb-2">房产市场分析</h1>
            <p className="text-gray-500">实时数据洞察与智能预测</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={exportToCsv}
              className="btn-secondary flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              导出CSV
            </button>
            <button
              onClick={exportToImage}
              disabled={exporting}
              className="btn-secondary flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {exporting ? '生成中...' : '生成图片'}
            </button>
            <button
              onClick={exportToPdf}
              className="btn-primary flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              导出报告
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mb-8">
          {[
            { key: 'dashboard', label: '数据看板', icon: '📊' },
            { key: 'simulation', label: '模拟分析', icon: '🔮' },
            { key: 'table', label: '数据表格', icon: '📋' }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`tab-button ${activeTab === tab.key ? 'tab-button-active' : 'tab-button-inactive'} flex items-center gap-2`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'table' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">房产类型</label>
              <select
                value={filters.propertyType}
                onChange={(e) => setFilters({...filters, propertyType: e.target.value})}
                className="select-field"
              >
                {filterOptions?.propertyTypes.map(opt => (
                  <option key={opt} value={opt}>{opt === 'all' ? '全部类型' : opt}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">价格区间</label>
              <select
                value={filters.priceRange}
                onChange={(e) => setFilters({...filters, priceRange: e.target.value})}
                className="select-field"
              >
                {filterOptions?.priceRanges.map(opt => (
                  <option key={opt} value={opt}>{opt === 'all' ? '全部价格' : opt}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">区域</label>
              <select
                value={filters.location}
                onChange={(e) => setFilters({...filters, location: e.target.value})}
                className="select-field"
              >
                {filterOptions?.locations.map(opt => (
                  <option key={opt} value={opt}>{opt === 'all' ? '全部区域' : opt}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && dashboardData && (
          <div ref={dashboardRef} className="space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {[
                { label: '平均价格', value: `$${dashboardData.stats.avgPrice.toLocaleString()}`, color: 'from-blue-500 to-cyan-400', icon: '💰', trend: '+2.3%' },
                { label: '中位数价格', value: `$${dashboardData.stats.medianPrice.toLocaleString()}`, color: 'from-green-500 to-emerald-400', icon: '📈', trend: '+1.8%' },
                { label: '挂牌总数', value: dashboardData.stats.totalListings.toString(), color: 'from-purple-500 to-pink-400', icon: '🏠', trend: '+12' },
                { label: '平均挂牌天数', value: `${dashboardData.stats.avgDaysOnMarket}天`, color: 'from-orange-500 to-red-400', icon: '⏱️', trend: '-5天' },
                { label: '平均面积', value: `${dashboardData.stats.avgSquareFootage.toLocaleString()}ft²`, color: 'from-indigo-500 to-purple-400', icon: '📐', trend: '+5%' },
                { label: '平均卧室', value: `${dashboardData.stats.avgBedrooms.toFixed(1)}间`, color: 'from-teal-500 to-cyan-400', icon: '🛏️', trend: '稳定' },
              ].map((stat, index) => (
                <div key={index} className="stat-card group">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white text-xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      {stat.icon}
                    </div>
                    <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">{stat.trend}</span>
                  </div>
                  <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="chart-container lg:col-span-2">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white text-sm">📈</span>
                  月度市场趋势分析
                </h3>
                <ResponsiveContainer width="100%" height={350}>
                  <ComposedChart data={dashboardData.trends}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#667eea" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#667eea" stopOpacity={0.1}/>
                      </linearGradient>
                      <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" stroke="#9ca3af" />
                    <YAxis yAxisId="left" stroke="#667eea" />
                    <YAxis yAxisId="right" orientation="right" stroke="#10b981" />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                    <Legend />
                    <Area yAxisId="left" type="monotone" dataKey="avgPrice" stroke="#667eea" fill="url(#colorPrice)" name="平均价格" strokeWidth={3} />
                    <Bar yAxisId="right" dataKey="volume" fill="url(#colorVolume)" name="销量" radius={[4, 4, 0, 0]} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-container">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-400 flex items-center justify-center text-white text-sm">🥧</span>
                  房产类型分布
                </h3>
                <ResponsiveContainer width="100%" height={350}>
                  <PieChart>
                    <Pie
                      data={dashboardData.segments}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent, count }) => `${name}\n${(percent * 100).toFixed(0)}%\n(${count}套)`}
                      outerRadius={100}
                      innerRadius={50}
                      fill="#8884d8"
                      dataKey="percentage"
                    >
                      {dashboardData.segments.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value, name, props) => [`${((value as number) * 100).toFixed(1)}%`, props.payload.name]} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="chart-container">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-400 flex items-center justify-center text-white text-sm">📊</span>
                  区域价格对比
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dashboardData.locationStats} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis type="number" stroke="#9ca3af" />
                    <YAxis dataKey="location" type="category" stroke="#9ca3af" />
                    <Tooltip formatter={(value) => [`$${Number(value).toLocaleString()}`, '平均价格']} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                    <Bar dataKey="avgPrice" fill="#764ba2" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-container">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-400 flex items-center justify-center text-white text-sm">📍</span>
                  区域评分分布
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dashboardData.locationStats} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis type="number" domain={[0, 10]} stroke="#9ca3af" />
                    <YAxis dataKey="location" type="category" stroke="#9ca3af" />
                    <Tooltip formatter={(value) => [`${((value as number)).toFixed(1)}分`, '学校评分']} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                    <Bar dataKey="avgSchoolRating" fill="#f5576c" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="chart-container">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-blue-400 flex items-center justify-center text-white text-sm">📉</span>
                  挂牌天数趋势
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dashboardData.trends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip formatter={(value) => [`${value}天`, '平均挂牌天数']} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                    <Line type="monotone" dataKey="avgDaysOnMarket" stroke="#4facfe" strokeWidth={3} dot={{ strokeWidth: 2 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-container">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-green-400 flex items-center justify-center text-white text-sm">📈</span>
                  价格涨幅排名
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dashboardData.locationStats}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="location" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip formatter={(value) => [`${(value as number) > 0 ? '+' : ''}${((value as number)).toFixed(1)}%`, '价格涨幅']} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                    <Bar dataKey="priceGrowth" fill="#11998e" radius={[8, 8, 0, 0]}>
                      {dashboardData.locationStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.priceGrowth >= 0 ? '#11998e' : '#f5576c'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="gradient-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-400 flex items-center justify-center text-white text-sm">📋</span>
                  区域综合分析报告
                </h3>
                <span className="text-xs text-gray-500">数据更新于 {new Date().toLocaleDateString()}</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="table-header">
                      <th className="px-6 py-4 text-left text-sm rounded-tl-xl">区域</th>
                      <th className="px-6 py-4 text-left text-sm">平均价格</th>
                      <th className="px-6 py-4 text-left text-sm">挂牌数量</th>
                      <th className="px-6 py-4 text-left text-sm">价格涨幅</th>
                      <th className="px-6 py-4 text-left text-sm rounded-tr-xl">学校评分</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {dashboardData.locationStats.map((loc) => (
                      <tr key={loc.location} className="table-row">
                        <td className="px-6 py-4 capitalize font-medium">{loc.location}</td>
                        <td className="px-6 py-4 font-bold text-green-600">${loc.avgPrice.toLocaleString()}</td>
                        <td className="px-6 py-4">{loc.listingCount}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            loc.priceGrowth > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {loc.priceGrowth > 0 ? '+' : ''}{loc.priceGrowth.toFixed(1)}%
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            loc.avgSchoolRating >= 8 ? 'bg-green-100 text-green-700' :
                            loc.avgSchoolRating >= 6 ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {loc.avgSchoolRating.toFixed(1)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'simulation' && (
          <div className="space-y-6">
            <div className="gradient-card rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xl shadow-lg">
                  🔮
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">假设分析工具</h3>
                  <p className="text-gray-500 text-sm">调整参数模拟不同市场条件下的房价表现</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">房产类型</label>
                    <select
                      value={simulationParams.propertyType}
                      onChange={(e) => setSimulationParams({...simulationParams, propertyType: e.target.value})}
                      className="select-field"
                    >
                      <option value="Single Family">独栋别墅</option>
                      <option value="Apartment">公寓</option>
                      <option value="Condo">共管公寓</option>
                      <option value="Townhouse">联排别墅</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">区域</label>
                    <select
                      value={simulationParams.location}
                      onChange={(e) => setSimulationParams({...simulationParams, location: e.target.value})}
                      className="select-field"
                    >
                      <option value="urban">城市</option>
                      <option value="suburban">郊区</option>
                      <option value="rural">农村</option>
                    </select>
                  </div>

                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-gray-700">
                      利率变化: <span className="text-purple-600 font-bold">{simulationParams.interestRateChange > 0 ? '+' : ''}{simulationParams.interestRateChange}%</span>
                    </label>
                    <input
                      type="range"
                      min="-5"
                      max="5"
                      step="0.5"
                      value={simulationParams.interestRateChange}
                      onChange={(e) => setSimulationParams({...simulationParams, interestRateChange: parseFloat(e.target.value)})}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                    />
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>-5%</span>
                      <span>0%</span>
                      <span>+5%</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-gray-700">
                      需求变化: <span className="text-green-600 font-bold">{simulationParams.demandChange > 0 ? '+' : ''}{simulationParams.demandChange}%</span>
                    </label>
                    <input
                      type="range"
                      min="-20"
                      max="20"
                      step="1"
                      value={simulationParams.demandChange}
                      onChange={(e) => setSimulationParams({...simulationParams, demandChange: parseFloat(e.target.value)})}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600"
                    />
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>-20%</span>
                      <span>0%</span>
                      <span>+20%</span>
                    </div>
                  </div>

                  <button
                    onClick={runSimulation}
                    className="btn-primary w-full flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.5v6a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    运行模拟
                  </button>
                </div>

                <div>
                  {simulationResult ? (
                    <div className="glass-card rounded-2xl p-6 space-y-6">
                      <h4 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                        <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-400 flex items-center justify-center text-white text-sm">✨</span>
                        模拟结果
                      </h4>

                      <div className="text-center p-8 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border border-green-100">
                        <p className="text-sm text-green-600 mb-2 font-medium">预测价格</p>
                        <p className="text-5xl font-bold text-green-700 mb-3">
                          ${simulationResult.predictedPrice.toLocaleString()}
                        </p>
                        <p className={`text-lg font-semibold ${simulationResult.priceChangePercent > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {simulationResult.priceChangePercent > 0 ? '↑' : '↓'} {Math.abs(simulationResult.priceChangePercent).toFixed(1)}% vs 基准
                        </p>
                      </div>

                      <div>
                        <h5 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
                          <span>📊</span> 影响因素分解
                        </h5>
                        <div className="space-y-3">
                          {[
                            { label: '基础价格', value: `$${simulationResult.factorBreakdown.basePrice?.toLocaleString()}`, color: 'text-gray-700' },
                            { label: '类型系数', value: `${simulationResult.factorBreakdown.typeMultiplier?.toFixed(2)}x`, color: 'text-blue-600' },
                            { label: '区域系数', value: `${simulationResult.factorBreakdown.locationMultiplier?.toFixed(2)}x`, color: 'text-purple-600' },
                            { label: '利率影响', value: `${(simulationResult.factorBreakdown.rateImpact * 100 - 100).toFixed(1)}%`, color: simulationResult.factorBreakdown.rateImpact > 1 ? 'text-red-600' : 'text-green-600' },
                            { label: '需求影响', value: `${(simulationResult.factorBreakdown.demandImpact * 100 - 100).toFixed(1)}%`, color: simulationResult.factorBreakdown.demandImpact > 1 ? 'text-green-600' : 'text-red-600' },
                          ].map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                              <span className="text-gray-600">{item.label}</span>
                              <span className={`font-bold ${item.color}`}>{item.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-80 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-3xl mb-4">🔮</div>
                      <p className="text-gray-400">点击"运行模拟"查看结果</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'table' && (
          <div className="gradient-card rounded-2xl p-6">
            <div className="mb-6">
              <div className="relative">
                <svg className="w-5 h-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="搜索房产ID、类型或区域..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-12"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl">
              <table className="w-full">
                <thead>
                  <tr className="table-header">
                    {([
                      { key: 'id', label: 'ID' },
                      { key: 'type', label: '类型' },
                      { key: 'location', label: '区域' },
                      { key: 'year', label: '年份' },
                      { key: 'sqft', label: '面积(ft²)' },
                      { key: 'beds', label: '卧室' },
                      { key: 'baths', label: '卫生间' },
                      { key: 'lotSize', label: '地块(ft²)' },
                      { key: 'distance', label: '距市中心' },
                      { key: 'schoolRating', label: '学校评分' }
                    ] as const).map(col => (
                      <th
                        key={col.key}
                        onClick={() => handleSort(col.key)}
                        className="px-6 py-4 text-left text-sm cursor-pointer hover:bg-purple-100 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          {col.label}
                          {sortConfig.key === col.key && (
                            <span className="text-purple-600">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sortedData.map((row) => (
                    <tr key={row.id} className="table-row">
                      <td className="px-6 py-4 text-sm font-mono text-purple-600">{row.id}</td>
                      <td className="px-6 py-4 text-sm font-medium">{row.type}</td>
                      <td className="px-6 py-4 text-sm capitalize">{row.location}</td>
                      <td className="px-6 py-4 text-sm">{row.year}</td>
                      <td className="px-6 py-4 text-sm font-bold text-blue-600">{row.sqft.toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm">{row.beds}</td>
                      <td className="px-6 py-4 text-sm">{row.baths}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{row.lotSize.toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{row.distance.toFixed(1)} mi</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          row.schoolRating >= 8 ? 'bg-green-100 text-green-700' :
                          row.schoolRating >= 6 ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {row.schoolRating.toFixed(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 text-center">
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-purple-50 rounded-full text-sm text-purple-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                显示 {sortedData.length} 条记录
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}