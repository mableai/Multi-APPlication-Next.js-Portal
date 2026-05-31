'use client'

import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts'

interface PropertyData {
  bedrooms: number
  bathrooms: number
  sqft: number
  location: string
  yearBuilt: number
  condition: string
}

interface EstimateResponse {
  estimatedValue: number
  confidence: number
  timestamp: string
  location_multiplier: number
  condition_multiplier: number
  feature_breakdown: {
    base_price: number
    bedrooms_contribution: number
    bathrooms_contribution: number
    sqft_contribution: number
    year_built_contribution: number
    location_multiplier: number
    condition_multiplier: number
    adjustments: {
      location: string
      condition: string
    }
  }
}

interface HistoryItem extends PropertyData {
  id: string
  result: EstimateResponse
  timestamp: Date
}

const LOCATION_OPTIONS = [
  { value: 'urban', label: '城市 (urban)', multiplier: 1.3 },
  { value: 'suburban', label: '郊区 (suburban)', multiplier: 1.1 },
  { value: 'rural', label: '农村 (rural)', multiplier: 0.8 }
]

const CONDITION_OPTIONS = [
  { value: 'poor', label: '较差 (poor)', multiplier: 0.7 },
  { value: 'fair', label: '一般 (fair)', multiplier: 0.85 },
  { value: 'good', label: '良好 (good)', multiplier: 1.0 },
  { value: 'excellent', label: '优秀 (excellent)', multiplier: 1.2 }
]

const DEFAULT_PROPERTY: PropertyData = {
  bedrooms: 3,
  bathrooms: 2,
  sqft: 1500,
  location: 'suburban',
  yearBuilt: 2010,
  condition: 'good'
}

export default function PropertyEstimatorPage() {
  const [formData, setFormData] = useState<PropertyData>(DEFAULT_PROPERTY)
  const [result, setResult] = useState<EstimateResponse | null>(null)
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [compareList, setCompareList] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState<'form' | 'history' | 'compare'>('form')
  const [validationErrors, setValidationErrors] = useState<Partial<Record<keyof PropertyData, string>>>({})

  const apiUrl = process.env.NEXT_PUBLIC_PY_API_URL || 'http://localhost:8080'

  useEffect(() => {
    const savedHistory = localStorage.getItem('propertyEstimateHistory')
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory)
        setHistory(parsed.map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp)
        })))
      } catch (e) {
        console.error('Failed to parse history:', e)
      }
    }
  }, [])

  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof PropertyData, string>> = {}

    if (formData.bedrooms < 1 || formData.bedrooms > 20) {
      errors.bedrooms = '卧室数量必须在 1-20 之间'
    }

    if (formData.bathrooms < 1 || formData.bathrooms > 10) {
      errors.bathrooms = '卫生间数量必须在 1-10 之间'
    }

    if (formData.sqft < 100 || formData.sqft > 10000) {
      errors.sqft = '面积必须在 100-10000 平方英尺之间'
    }

    if (formData.yearBuilt < 1800 || formData.yearBuilt > 2026) {
      errors.yearBuilt = '建造年份必须在 1800-2026 年之间'
    }

    if (!LOCATION_OPTIONS.find(l => l.value === formData.location)) {
      errors.location = '请选择有效的位置'
    }

    if (!CONDITION_OPTIONS.find(c => c.value === formData.condition)) {
      errors.condition = '请选择有效的房屋状况'
    }

    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!validateForm()) {
      setError('请修正表单中的错误')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${apiUrl}/api/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || '预测请求失败')
      }

      const data = await response.json()
      setResult(data)

      const historyItem: HistoryItem = {
        id: Date.now().toString(),
        ...formData,
        result: data,
        timestamp: new Date()
      }

      const newHistory = [historyItem, ...history].slice(0, 50)
      setHistory(newHistory)
      localStorage.setItem('propertyEstimateHistory', JSON.stringify(newHistory))

      setActiveTab('form')
    } catch (err) {
      setError(err instanceof Error ? err.message : '请求错误')
    } finally {
      setLoading(false)
    }
  }

  const addToCompare = (item: HistoryItem) => {
    if (compareList.length >= 4) {
      alert('最多只能对比4个房产')
      return
    }
    if (compareList.find(i => i.id === item.id)) {
      alert('该房产已在对比列表中')
      return
    }
    setCompareList([...compareList, item])
  }

  const removeFromCompare = (id: string) => {
    setCompareList(compareList.filter(i => i.id !== id))
  }

  const deleteHistoryItem = (id: string) => {
    const newHistory = history.filter(i => i.id !== id)
    setHistory(newHistory)
    localStorage.setItem('propertyEstimateHistory', JSON.stringify(newHistory))
    setCompareList(compareList.filter(i => i.id !== id))
  }

  const clearHistory = () => {
    if (confirm('确定要清空所有历史记录吗？')) {
      setHistory([])
      setCompareList([])
      localStorage.removeItem('propertyEstimateHistory')
    }
  }

  const getChartData = () => {
    if (!result) return []
    return [
      { name: '卧室', value: result.feature_breakdown.bedrooms_contribution, color: '#667eea' },
      { name: '卫生间', value: result.feature_breakdown.bathrooms_contribution, color: '#10b981' },
      { name: '面积', value: result.feature_breakdown.sqft_contribution, color: '#f59e0b' },
      { name: '年份', value: result.feature_breakdown.year_built_contribution, color: '#764ba2' }
    ]
  }

  const getCompareChartData = () => {
    return compareList.map(item => ({
      name: `${item.bedrooms}卧/${item.location}`,
      价格: item.result.estimatedValue,
      置信度: item.result.confidence * 100
    }))
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="glass-card rounded-3xl p-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white text-xl shadow-lg">
            🏠
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gradient">房产估值工具</h1>
            <p className="text-gray-500 text-sm">AI智能估价，精准可靠</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mb-8">
          {[
            { key: 'form', label: '估值表单', icon: '📝' },
            { key: 'history', label: `历史记录 (${history.length})`, icon: '📋' },
            { key: 'compare', label: `对比分析 (${compareList.length})`, icon: '📊' }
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

        {activeTab === 'form' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="gradient-card rounded-2xl p-6 space-y-6">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-400 flex items-center justify-center text-white text-sm">📍</span>
                  基本信息
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      卧室数量 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={formData.bedrooms}
                      onChange={(e) => setFormData({...formData, bedrooms: parseInt(e.target.value) || 0})}
                      min="1"
                      max="20"
                      className={`input-field ${validationErrors.bedrooms ? 'border-red-400 focus:border-red-400' : ''}`}
                    />
                    {validationErrors.bedrooms && (
                      <p className="text-xs text-red-500">{validationErrors.bedrooms}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      卫生间数量 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={formData.bathrooms}
                      onChange={(e) => setFormData({...formData, bathrooms: parseFloat(e.target.value) || 0})}
                      min="1"
                      max="10"
                      className={`input-field ${validationErrors.bathrooms ? 'border-red-400 focus:border-red-400' : ''}`}
                    />
                    {validationErrors.bathrooms && (
                      <p className="text-xs text-red-500">{validationErrors.bathrooms}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    面积 (平方英尺) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.sqft}
                    onChange={(e) => setFormData({...formData, sqft: parseInt(e.target.value) || 0})}
                    min="100"
                    max="10000"
                    className={`input-field ${validationErrors.sqft ? 'border-red-400 focus:border-red-400' : ''}`}
                  />
                  {validationErrors.sqft && (
                    <p className="text-xs text-red-500">{validationErrors.sqft}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    建造年份 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.yearBuilt}
                    onChange={(e) => setFormData({...formData, yearBuilt: parseInt(e.target.value) || 0})}
                    min="1800"
                    max="2026"
                    className={`input-field ${validationErrors.yearBuilt ? 'border-red-400 focus:border-red-400' : ''}`}
                  />
                  {validationErrors.yearBuilt && (
                    <p className="text-xs text-red-500">{validationErrors.yearBuilt}</p>
                  )}
                </div>
              </div>

              <div className="gradient-card rounded-2xl p-6 space-y-6">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-400 flex items-center justify-center text-white text-sm">🎯</span>
                  位置与状况
                </h3>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    位置 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    className={`select-field ${validationErrors.location ? 'border-red-400 focus:border-red-400' : ''}`}
                  >
                    {LOCATION_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  {validationErrors.location && (
                    <p className="text-xs text-red-500">{validationErrors.location}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    房屋状况 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.condition}
                    onChange={(e) => setFormData({...formData, condition: e.target.value})}
                    className={`select-field ${validationErrors.condition ? 'border-red-400 focus:border-red-400' : ''}`}
                  >
                    {CONDITION_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  {validationErrors.condition && (
                    <p className="text-xs text-red-500">{validationErrors.condition}</p>
                  )}
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 flex items-center gap-3">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`btn-primary w-full flex items-center justify-center gap-2 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 loading-spinner"></div>
                    评估中...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M9 11h.01M12 11h.01M12 8h.01M15 8h.01M9 8h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    获取估值
                  </>
                )}
              </button>
            </form>

            <div>
              {loading && (
                <div className="flex flex-col items-center justify-center h-96">
                  <div className="w-20 h-20 loading-spinner mb-6"></div>
                  <p className="text-gray-500 text-lg">正在评估房产价值...</p>
                </div>
              )}

              {result && !loading && (
                <div className="space-y-6">
                  <div className="text-center p-8 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border border-green-100 shadow-glow-success">
                    <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-green-500 to-emerald-400 flex items-center justify-center text-white text-2xl mb-4 shadow-lg">
                      💰
                    </div>
                    <h2 className="text-lg font-medium text-green-600 mb-3">估值结果</h2>
                    <div className="text-5xl font-bold text-green-700 mb-4">
                      ${result.estimatedValue.toLocaleString()}
                    </div>
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm">
                      <span className="text-sm text-gray-600">置信度</span>
                      <span className="text-lg font-bold text-green-600">{(result.confidence * 100).toFixed(1)}%</span>
                    </div>
                    <p className="text-sm text-green-500 mt-4">
                      评估时间: {new Date(result.timestamp).toLocaleString('zh-CN')}
                    </p>
                  </div>

                  <div className="chart-container">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white text-sm">📊</span>
                      价格因素分析
                    </h3>
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={getChartData()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="name" stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip formatter={(value) => [`$${Number(value).toLocaleString()}`, '贡献值']} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                        <Bar dataKey="value" fill="url(#colorValue)" radius={[8, 8, 0, 0]}>
                          <defs>
                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#667eea" stopOpacity={0.8}/>
                              <stop offset="95%" stopColor="#667eea" stopOpacity={0.3}/>
                            </linearGradient>
                          </defs>
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="gradient-card rounded-2xl p-6">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-400 flex items-center justify-center text-white text-sm">📋</span>
                      详细参数
                    </h3>
                    <div className="space-y-3">
                      {[
                        { label: '基础价格', value: `$${result.feature_breakdown.base_price.toLocaleString()}`, color: 'text-gray-700' },
                        { label: '位置调整', value: result.feature_breakdown.adjustments.location, color: 'text-blue-600' },
                        { label: '状况调整', value: result.feature_breakdown.adjustments.condition, color: 'text-green-600' },
                      ].map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                          <span className="text-gray-600">{item.label}</span>
                          <span className={`font-bold ${item.color}`}>{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {!result && !loading && (
                <div className="flex flex-col items-center justify-center h-96 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                  <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center text-4xl mb-4">🏠</div>
                  <p className="text-gray-400 text-lg">填写表单并提交以获取估值</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white text-sm">📋</span>
                历史记录
              </h2>
              {history.length > 0 && (
                <button
                  onClick={clearHistory}
                  className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.846L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  清空历史
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="text-center py-16 bg-gray-50 rounded-2xl">
                <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center text-3xl mb-4">📭</div>
                <p className="text-gray-500">暂无历史记录</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl">
                <table className="w-full">
                  <thead>
                    <tr className="table-header">
                      <th className="px-6 py-4 text-left text-sm rounded-tl-xl">时间</th>
                      <th className="px-6 py-4 text-left text-sm">卧室</th>
                      <th className="px-6 py-4 text-left text-sm">卫生间</th>
                      <th className="px-6 py-4 text-left text-sm">面积</th>
                      <th className="px-6 py-4 text-left text-sm">位置</th>
                      <th className="px-6 py-4 text-left text-sm">状况</th>
                      <th className="px-6 py-4 text-left text-sm">估值</th>
                      <th className="px-6 py-4 text-left text-sm rounded-tr-xl">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {history.map((item) => (
                      <tr key={item.id} className="table-row">
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {item.timestamp.toLocaleString('zh-CN')}
                        </td>
                        <td className="px-6 py-4 text-sm">{item.bedrooms}</td>
                        <td className="px-6 py-4 text-sm">{item.bathrooms}</td>
                        <td className="px-6 py-4 text-sm">{item.sqft} ft²</td>
                        <td className="px-6 py-4 text-sm capitalize">{item.location}</td>
                        <td className="px-6 py-4 text-sm">{item.condition}</td>
                        <td className="px-6 py-4 text-sm font-bold text-green-600">
                          ${item.result.estimatedValue.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <button
                            onClick={() => addToCompare(item)}
                            className="text-blue-600 hover:text-blue-800 mr-3 font-medium"
                          >
                            对比
                          </button>
                          <button
                            onClick={() => deleteHistoryItem(item.id)}
                            className="text-red-600 hover:text-red-800 font-medium"
                          >
                            删除
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'compare' && (
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-400 flex items-center justify-center text-white text-sm">📊</span>
              房产对比分析
            </h2>

            {compareList.length === 0 ? (
              <div className="text-center py-16 bg-gray-50 rounded-2xl">
                <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center text-3xl mb-4">📊</div>
                <p className="text-gray-500 mb-4">请从历史记录中添加房产进行对比</p>
                <button
                  onClick={() => setActiveTab('history')}
                  className="btn-primary"
                >
                  查看历史记录
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {compareList.map((item) => (
                    <div key={item.id} className="stat-card relative">
                      <button
                        onClick={() => removeFromCompare(item.id)}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-gray-100 hover:bg-red-100 text-gray-400 hover:text-red-600 flex items-center justify-center transition-colors"
                      >
                        ✕
                      </button>
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white text-lg mb-3 shadow-md">
                        🏠
                      </div>
                      <h3 className="font-semibold text-gray-800 mb-2 capitalize">{item.location}</h3>
                      <p className="text-2xl font-bold text-green-600">
                        ${item.result.estimatedValue.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-500 mt-2">
                        {item.bedrooms}卧 · {item.bathrooms}卫 · {item.sqft}ft²
                      </p>
                    </div>
                  ))}
                </div>

                <div className="chart-container">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-400 flex items-center justify-center text-white text-sm">📈</span>
                    价格对比图
                  </h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={getCompareChartData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip formatter={(value, name) => [
                        name === '价格' ? `$${Number(value).toLocaleString()}` : `${Number(value).toFixed(1)}%`,
                        name
                      ]} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                      <Legend />
                      <Bar dataKey="价格" fill="#10b981" name="价格 ($)" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="chart-container">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-400 flex items-center justify-center text-white text-sm">📊</span>
                    置信度对比
                  </h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={getCompareChartData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" stroke="#9ca3af" />
                      <YAxis domain={[0, 100]} stroke="#9ca3af" />
                      <Tooltip formatter={(value) => `${Number(value).toFixed(1)}%`} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                      <Legend />
                      <Line type="monotone" dataKey="置信度" stroke="#667eea" strokeWidth={3} name="置信度 (%)" dot={{ fill: '#667eea', strokeWidth: 2, r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="gradient-card rounded-2xl p-6 overflow-x-auto">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-400 flex items-center justify-center text-white text-sm">📋</span>
                    详细对比表
                  </h3>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="table-header">
                        <th className="px-4 py-3 text-left rounded-tl-xl">属性</th>
                        {compareList.map((item) => (
                          <th key={item.id} className="px-4 py-3 text-left capitalize">
                            {item.location} - {item.bedrooms}卧
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {[
                        { label: '估值', key: 'estimatedValue', format: (v: number) => `$${v.toLocaleString()}`, color: 'text-green-600' },
                        { label: '置信度', key: 'confidence', format: (v: number) => `${(v * 100).toFixed(1)}%`, color: 'text-blue-600' },
                      ].map((row) => (
                        <tr key={row.key} className="table-row">
                          <td className="px-4 py-3 font-medium">{row.label}</td>
                          {compareList.map((item) => (
                            <td key={item.id} className={`px-4 py-3 font-bold ${row.color}`}>
                              {row.key === 'estimatedValue' ? row.format(item.result.estimatedValue) : row.format(item.result.confidence)}
                            </td>
                          ))}
                        </tr>
                      ))}
                      <tr className="table-row">
                        <td className="px-4 py-3 font-medium">面积</td>
                        {compareList.map((item) => (
                          <td key={item.id} className="px-4 py-3">{item.sqft} ft²</td>
                        ))}
                      </tr>
                      <tr className="table-row">
                        <td className="px-4 py-3 font-medium">卧室</td>
                        {compareList.map((item) => (
                          <td key={item.id} className="px-4 py-3">{item.bedrooms}</td>
                        ))}
                      </tr>
                      <tr className="table-row">
                        <td className="px-4 py-3 font-medium">卫生间</td>
                        {compareList.map((item) => (
                          <td key={item.id} className="px-4 py-3">{item.bathrooms}</td>
                        ))}
                      </tr>
                      <tr className="table-row">
                        <td className="px-4 py-3 font-medium">建造年份</td>
                        {compareList.map((item) => (
                          <td key={item.id} className="px-4 py-3">{item.yearBuilt}</td>
                        ))}
                      </tr>
                      <tr className="table-row">
                        <td className="px-4 py-3 font-medium">状况</td>
                        {compareList.map((item) => (
                          <td key={item.id} className="px-4 py-3">{item.condition}</td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
