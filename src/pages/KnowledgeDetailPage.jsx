import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Search, Plus, FileText, Download, Trash2, Brain, Heart, Pill, Activity, Building2, Settings, Eye, X } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import SwitchModelModal from '../components/SwitchModelModal'
import SwitchModelLoading from '../components/SwitchModelLoading'
import AddKnowledgeModal from '../components/AddKnowledgeModal'
import RecentQueriesModal from '../components/RecentQueriesModal'
import styles from './KnowledgeDetailPage.module.css'

const documentList = [
  { id: 1, name: '浙江省人民医院互联网医院Q&A(1)(2).pdf', type: 'pdf', status: '导入成功', enabled: true, time: '2025-07-11 13:39:11' },
  { id: 2, name: '省人民医生.xlsx', type: 'xlsx', status: '导入成功', enabled: true, time: '2025-07-11 13:39:11' },
  { id: 3, name: '省人民科室信息知识库.xlsx', type: 'xlsx', status: '导入成功', enabled: true, time: '2025-07-11 13:39:11' },
]

const recentQueries = [
  { id: 1, text: '糖尿病的常见症状有哪些？', time: '342ms', date: '2025-07-11 14:22:03' },
  { id: 2, text: '高血压患者用药方案', time: '518ms', date: '2025-07-11 14:18:47' },
  { id: 3, text: '冠心病与哪些疾病有关联？', time: '276ms', date: '2025-07-11 14:10:22' },
]

// 知识图谱节点数据 - 简洁节点
const kgNodes = [
  { id: 'center', label: '省人民互联网问答', icon: Brain, color: '#4D7CFE', x: 480, y: 300, isCenter: true },
  { id: 'diabetes', label: '糖尿病', icon: Heart, color: '#FF6B6B', x: 220, y: 180 },
  { id: 'hypertension', label: '高血压', icon: Heart, color: '#FF6B6B', x: 220, y: 300 },
  { id: 'chd', label: '冠心病', icon: Heart, color: '#FF6B6B', x: 220, y: 420 },
  { id: 'dizziness', label: '头晕', icon: Activity, color: '#F39C12', x: 380, y: 120 },
  { id: 'chestpain', label: '胸痛', icon: Activity, color: '#F39C12', x: 380, y: 480 },
  { id: 'metformin', label: '二甲双胍', icon: Pill, color: '#2ECC71', x: 720, y: 180 },
  { id: 'insulin', label: '胰岛素', icon: Pill, color: '#2ECC71', x: 720, y: 300 },
  { id: 'nitro', label: '硝酸甘油', icon: Pill, color: '#2ECC71', x: 720, y: 420 },
  { id: 'endo', label: '内分泌科', icon: Building2, color: '#9B59B6', x: 550, y: 120 },
  { id: 'cardio', label: '心内科', icon: Building2, color: '#9B59B6', x: 550, y: 480 },
]

// 简化三元组数据 - 显示关系名称
const triples = [
  { id: 1, head: '省人民互联网问答', rel: '针对', tail: '糖尿病' },
  { id: 2, head: '省人民互联网问答', rel: '针对', tail: '高血压' },
  { id: 3, head: '省人民互联网问答', rel: '针对', tail: '冠心病' },
  { id: 4, head: '糖尿病', rel: '表现为', tail: '头晕' },
  { id: 5, head: '冠心病', rel: '表现为', tail: '胸痛' },
  { id: 6, head: '糖尿病', rel: '可用药', tail: '二甲双胍' },
  { id: 7, head: '糖尿病', rel: '可用药', tail: '胰岛素' },
  { id: 8, head: '冠心病', rel: '可用药', tail: '硝酸甘油' },
  { id: 9, head: '糖尿病', rel: '就诊科室', tail: '内分泌科' },
  { id: 10, head: '冠心病', rel: '就诊科室', tail: '心内科' },
  { id: 11, head: '高血压', rel: '表现为', tail: '头晕' },
]

function KnowledgeDetailPage({ knowledgeBase, onNavigate }) {
  const [activeTab, setActiveTab] = useState('documents')
  const [showSwitchModel, setShowSwitchModel] = useState(false)
  const [showSwitchLoading, setShowSwitchLoading] = useState(false)
  const [selectedModel, setSelectedModel] = useState(null)
  const [showEditModal, setShowEditModal] = useState(false)

  // 判断是否是关系数据库类型
  const isDatabase = knowledgeBase?.kbTypes?.includes('database') && !knowledgeBase?.kbTypes?.includes('vector') && !knowledgeBase?.kbTypes?.includes('kg')

  // 判断知识库类型
  const kbTypes = knowledgeBase?.kbTypes || []
  const hasVector = kbTypes.includes('vector')
  const hasKg = kbTypes.includes('kg')
  const isOnlyKg = hasKg && !hasVector && !kbTypes.includes('database')
  const isOnlyVector = hasVector && !hasKg && !kbTypes.includes('database')
  const isVectorAndKg = hasVector && hasKg

  // 导入关系表弹窗状态
  const [showImportTable, setShowImportTable] = useState(false)
  const [importForm, setImportForm] = useState({ database: '', table: '' })

  // 关系表数据
  const [tableListData, setTableListData] = useState([])

  // 已连接的数据库列表（模拟数据）
  const databaseList = [
    { id: 1, name: 'hospital_db', desc: '医院业务数据库' },
    { id: 2, name: 'emr_db', desc: '电子病历数据库' },
    { id: 3, name: 'lis_db', desc: '检验信息系统数据库' },
  ]

  // 数据库对应的表（模拟数据）
  const tableList = {
    'hospital_db': [
      { id: 1, name: 'patients', desc: '患者信息表' },
      { id: 2, name: 'doctors', desc: '医生信息表' },
      { id: 3, name: 'departments', desc: '科室信息表' },
    ],
    'emr_db': [
      { id: 1, name: 'medical_records', desc: '病历记录表' },
      { id: 2, name: 'diagnoses', desc: '诊断信息表' },
      { id: 3, name: 'prescriptions', desc: '处方信息表' },
    ],
    'lis_db': [
      { id: 1, name: 'test_orders', desc: '检验订单表' },
      { id: 2, name: 'test_results', desc: '检验结果表' },
    ],
  }

  // 处理导入关系表
  const handleImportTable = () => {
    if (!importForm.database) {
      alert('请选择数据库')
      return
    }
    if (!importForm.table) {
      alert('请选择关系表')
      return
    }
    // 获取表的中文描述
    const selectedTable = tableList[importForm.database]?.find(t => t.name === importForm.table)
    const newTable = {
      id: tableListData.length + 1,
      tableName: importForm.table,
      tableDesc: selectedTable?.desc || '',
      uploadTime: new Date().toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\//g, '-'),
    }
    setTableListData([...tableListData, newTable])
    console.log('导入关系表:', newTable)
    setShowImportTable(false)
    setImportForm({ database: '', table: '' })
  }
  const [toastMessage, setToastMessage] = useState('')
  const [showToast, setShowToast] = useState(false)

  // 知识图谱节点位置状态
  const [nodes, setNodes] = useState(kgNodes.map(n => ({ ...n })))
  const [draggingNode, setDraggingNode] = useState(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

  // 命中测试相关状态
  const [showRecentQueriesModal, setShowRecentQueriesModal] = useState(false)
  const [queryMethod, setQueryMethod] = useState(() => {
    // 根据知识库类型设置默认查询方法
    const kbTypes = knowledgeBase?.kbTypes || []
    if (kbTypes.includes('database') && !kbTypes.includes('vector') && !kbTypes.includes('kg')) {
      return 'keyword'
    }
    if (kbTypes.includes('kg') && !kbTypes.includes('vector') && !kbTypes.includes('database')) {
      return 'kg'
    }
    return 'semantic'
  }) // semantic | keyword | kg | hybrid

  // 根据知识库类型获取可用的查询方法
  const getAvailableQueryMethods = () => {
    const kbTypes = knowledgeBase?.kbTypes || []
    const hasDatabase = kbTypes.includes('database')
    const hasVector = kbTypes.includes('vector')
    const hasKg = kbTypes.includes('kg')

    // 关系数据库：只支持关键词查询
    if (hasDatabase && !hasVector && !hasKg) {
      return [{ value: 'keyword', label: '关键词查询' }]
    }
    // 知识图谱：只支持知识图谱查询
    if (hasKg && !hasVector && !hasDatabase) {
      return [{ value: 'kg', label: '知识图谱查询' }]
    }
    // 向量库：只支持语义查询
    if (hasVector && !hasKg && !hasDatabase) {
      return [{ value: 'semantic', label: '语义查询' }]
    }
    // 知识图谱+向量库：支持语义查询、知识图谱查询、混合查询
    if (hasKg && hasVector) {
      return [
        { value: 'semantic', label: '语义查询' },
        { value: 'kg', label: '知识图谱查询' },
        { value: 'hybrid', label: '混合查询' }
      ]
    }
    // 默认支持所有
    return [
      { value: 'semantic', label: '语义查询' },
      { value: 'keyword', label: '关键词查询' },
      { value: 'kg', label: '知识图谱查询' },
      { value: 'hybrid', label: '混合查询' }
    ]
  }

  const availableQueryMethods = getAvailableQueryMethods()

  // 监听知识库类型变化，重置查询方法
  useEffect(() => {
    const currentMethods = getAvailableQueryMethods()
    const isCurrentMethodValid = currentMethods.some(m => m.value === queryMethod)
    if (!isCurrentMethodValid && currentMethods.length > 0) {
      setQueryMethod(currentMethods[0].value)
      setHasSearched(false)
      setSearchResults([])
      setKgResults([])
      setSemanticResults([])
      setMergedResults([])
    }
  }, [knowledgeBase?.id, knowledgeBase?.kbTypes])

  const [resultCount, setResultCount] = useState(10)
  const [testText, setTestText] = useState('糖尿病的常见症状有哪些？需要做什么检查？')
  const [searchResults, setSearchResults] = useState([])
  const [mergedResults, setMergedResults] = useState([])
  const [kgResults, setKgResults] = useState([])
  const [semanticResults, setSemanticResults] = useState([])
  const [hasSearched, setHasSearched] = useState(false)
  const [resultPage, setResultPage] = useState(1)
  const [mergePage, setMergePage] = useState(1)
  const [kgPage, setKgPage] = useState(1)
  const [semanticPage, setSemanticPage] = useState(1)
  const resultsPerPage = 5

  // 折叠状态
  const [kgCollapsed, setKgCollapsed] = useState(false)
  const [semanticCollapsed, setSemanticCollapsed] = useState(false)

  // 模拟查询结果数据
  const mockSearchResults = [
    { id: 1, title: '糖尿病诊疗指南', content: '糖尿病是一组以慢性血葡萄糖水平增高为特征的代谢性疾病...', score: 0.95, source: 'PDF', docName: '糖尿病诊疗指南.pdf' },
    { id: 2, title: '糖尿病临床表现', content: '典型症状为多饮、多尿、多食和体重下降，即"三多一少"...', score: 0.88, source: 'PDF', docName: '糖尿病临床表现.docx' },
    { id: 3, title: '糖尿病检查项目', content: '糖尿病的检查项目包括：血糖测定、糖化血红蛋白、尿糖...', score: 0.82, source: 'PDF', docName: '糖尿病检查项目.xlsx' },
    { id: 4, title: '糖尿病治疗方案', content: '糖尿病治疗包括饮食控制、运动疗法、药物治疗和血糖监测...', score: 0.78, source: 'PDF', docName: '糖尿病治疗方案.pdf' },
    { id: 5, title: '糖尿病并发症', content: '糖尿病慢性并发症包括视网膜病变、肾病、神经病变...', score: 0.75, source: 'PDF', docName: '糖尿病并发症指南.docx' },
    { id: 6, title: '糖尿病用药指南', content: '常用降糖药物包括口服降糖药和胰岛素两大类...', score: 0.72, source: 'PDF', docName: '糖尿病用药手册.pdf' },
    { id: 7, title: '糖尿病饮食建议', content: '糖尿病患者应控制总热量摄入，合理分配碳水化合物...', score: 0.68, source: 'PDF', docName: '糖尿病饮食指导.docx' },
    { id: 8, title: '糖尿病运动处方', content: '规律运动有助于改善胰岛素敏感性，控制血糖...', score: 0.65, source: 'PDF', docName: '糖尿病运动处方.pdf' },
    { id: 9, title: '糖尿病预防措施', content: '糖尿病预防包括健康生活方式、定期体检、高危人群筛查...', score: 0.62, source: 'PDF', docName: '糖尿病预防手册.docx' },
    { id: 10, title: '糖尿病分级诊疗', content: '糖尿病实行分级诊疗，基层医疗机构负责健康管理...', score: 0.58, source: 'PDF', docName: '分级诊疗制度.pdf' },
  ]

  // 生成模拟的重排序结果（知识图谱增强查询用）
  const generateMergedResults = (count) => {
    const results = []
    for (let i = 0; i < count; i++) {
      const kgScore = Math.round((95 - i * 3) * 0.9)
      const semanticScore = Math.round((92 - i * 4) * 0.85)
      results.push({
        id: i + 1,
        content: mockSearchResults[i % 10].content,
        kgScore,
        semanticScore,
        totalScore: kgScore + semanticScore
      })
    }
    return results.sort((a, b) => b.totalScore - a.totalScore)
  }

  const handleTestSearch = () => {
    if (queryMethod === 'hybrid') {
      // 混合查询：分别生成语义查询和图谱查询结果
      const semantic = mockSearchResults.slice(0, resultCount).map((r, i) => ({
        ...r,
        semanticScore: Math.round((95 - i * 3) * 0.85)
      }))
      const kg = mockSearchResults.slice(0, resultCount).map((r, i) => ({
        ...r,
        kgScore: Math.round((90 - i * 4) * 0.9)
      }))
      setSemanticResults(semantic)
      setKgResults(kg)
      setSearchResults([])
      // 生成重排序结果
      setMergedResults(generateMergedResults(resultCount))
    } else if (queryMethod === 'kg') {
      // 知识图谱查询：只生成图谱查询结果
      const kg = mockSearchResults.slice(0, resultCount).map((r, i) => ({
        ...r,
        kgScore: Math.round((95 - i * 3) * 0.9)
      }))
      setKgResults(kg)
      setSearchResults([])
      setSemanticResults([])
      setMergedResults([])
    } else {
      // 语义查询或关键词查询
      setSearchResults(mockSearchResults.slice(0, resultCount))
      setSemanticResults([])
      setKgResults([])
      setMergedResults([])
    }
    setHasSearched(true)
    setResultPage(1)
    setMergePage(1)
    setKgPage(1)
    setSemanticPage(1)
  }

  // 语义查询/关键词查询的分页结果（每5条分页）
  const paginatedResults = searchResults.slice((resultPage - 1) * resultsPerPage, resultPage * resultsPerPage)
  const totalResultPages = Math.ceil(searchResults.length / resultsPerPage)

  // 知识图谱查询的分页结果（每5条分页）
  const paginatedKgResults = kgResults.slice((resultPage - 1) * resultsPerPage, resultPage * resultsPerPage)
  const totalKgPages = Math.ceil(kgResults.length / resultsPerPage)

  // 混合查询 - 图谱查询结果分页
  const paginatedKgHybrid = kgResults.slice((kgPage - 1) * resultsPerPage, kgPage * resultsPerPage)
  const totalKgHybridPages = Math.ceil(kgResults.length / resultsPerPage)

  // 混合查询 - 语义查询结果分页
  const paginatedSemanticHybrid = semanticResults.slice((semanticPage - 1) * resultsPerPage, semanticPage * resultsPerPage)
  const totalSemanticHybridPages = Math.ceil(semanticResults.length / resultsPerPage)

  const handleMethodChange = (method) => {
    setQueryMethod(method)
    setResultPage(1)
    setMergePage(1)
    setKgPage(1)
    setSemanticPage(1)
  }

  // 节点拖动处理
  const handleMouseDown = (e, nodeId) => {
    const node = nodes.find(n => n.id === nodeId)
    if (node) {
      setDraggingNode(nodeId)
      setDragOffset({
        x: e.clientX - node.x,
        y: e.clientY - node.y
      })
    }
  }

  const handleMouseMove = (e) => {
    if (draggingNode) {
      setNodes(prev => prev.map(node => {
        if (node.id === draggingNode) {
          return {
            ...node,
            x: e.clientX - dragOffset.x,
            y: e.clientY - dragOffset.y
          }
        }
        return node
      }))
    }
  }

  const handleMouseUp = () => {
    setDraggingNode(null)
  }

  // 查找节点坐标
  const getNodePos = (label) => {
    const node = nodes.find(n => n.label === label)
    return node ? { x: node.x, y: node.y } : null
  }

  // 节点类型颜色映射
  const nodeTypeColors = {
    '#4D7CFE': '应用',
    '#FF6B6B': '疾病',
    '#F39C12': '症状',
    '#2ECC71': '药物',
    '#9B59B6': '科室',
  }

  const handleBack = () => {
    if (onNavigate) {
      onNavigate('list')
    }
  }

  const handleSettings = (doc) => {
    if (onNavigate) {
      // 传递知识库信息和文件信息
      onNavigate('settings', { ...knowledgeBase, currentDoc: doc })
    }
  }

  const handleConfirmSwitch = (model) => {
    setSelectedModel(model)
    setShowSwitchModel(false)
    setShowSwitchLoading(true)
  }

  const handleSwitchComplete = () => {
    setShowSwitchLoading(false)
  }

  const handleEdit = () => {
    setShowEditModal(true)
  }

  const handleEditConfirm = (data) => {
    if (data.modelChanged) {
      // 向量模型已改变，弹窗内已显示切换中/切换完成
      // 更新知识库的向量模型
      if (knowledgeBase) {
        knowledgeBase.vectorModel = data.vectorModel
      }
    } else {
      // 没有修改向量模型，提示修改成功
      setToastMessage('修改成功')
      setShowToast(true)
      setTimeout(() => setShowToast(false), 2000)
    }
    setShowEditModal(false)
    console.log('编辑知识库:', data)
  }

  return (
    <div className={styles.container}>
      <Sidebar />

      <main className={styles.mainContent}>
        {/* 顶部栏 */}
        <header className={styles.topBar}>
          <div className={styles.topBarLeft}>
            <div className={styles.breadcrumb}>
              <ChevronLeft size={16} className={styles.backIcon} onClick={handleBack} />
              <span>知识库管理</span>
              <ChevronDown size={14} className={styles.breadcrumbSeparator} />
              <span className={styles.currentPage}>{knowledgeBase?.title || '知识库详情'}</span>
            </div>
          </div>
          <div className={styles.topBarRight}>
            <div className={styles.avatarCircle}></div>
            <span className={styles.publicLabel}>公用</span>
            <ChevronDown size={16} className={styles.dropdownIcon} />
          </div>
        </header>

        {/* 内容区域 */}
        <div className={styles.contentArea}>
          {/* 操作栏 */}
          <div className={styles.actionBar}>
            <div></div>
            <div className={styles.rightBtns}>
              <button className={styles.exportBtn}>
                <Download size={14} />
                <span>导出</span>
              </button>
              <button className={styles.editBtn} onClick={handleEdit}>
                <span>编辑</span>
              </button>
              <button className={styles.deleteBtn}>
                <Trash2 size={14} />
                <span>删除</span>
              </button>
            </div>
          </div>

          {/* 基本信息区块 */}
          <div className={styles.basicInfo}>
            <div className={styles.infoHeader}>基本信息</div>
            <div className={styles.infoTable}>
              <div className={styles.infoRow}>
                <div className={styles.labelCell}>知识库名称</div>
                <div className={styles.valueCell}>{knowledgeBase?.title || '肿瘤科'}</div>
                <div className={styles.labelCell}>应用租户</div>
                <div className={styles.valueCell}>demo</div>
                <div className={styles.labelCell}>创建时间</div>
                <div className={styles.valueCell}>2025-07-11 13:39:11</div>
              </div>
              <div className={styles.infoRow}>
                <div className={styles.labelCell}>知识库描述</div>
                <div className={styles.valueCellSingle}>-</div>
              </div>
            </div>
          </div>

          {/* Tab区域 */}
          <div className={styles.tabSection}>
            {/* Tab Bar */}
            <div className={styles.tabBar}>
              <div className={styles.tabGroup}>
                {/* 关系表/文档Tab - 关系数据库显示关系表，其他显示文档 */}
                <div
                  className={`${styles.tab} ${activeTab === 'documents' ? styles.activeTab : ''}`}
                  onClick={() => setActiveTab('documents')}
                >
                  <span>{isDatabase ? '关系表' : '文档'}</span>
                  {activeTab === 'documents' && <div className={styles.tabLine}></div>}
                </div>
                {/* 命中测试Tab - 知识图谱单独类型不显示，其他都显示 */}
                {!isOnlyKg && (
                  <div
                    className={`${styles.tab} ${activeTab === 'hittest' ? styles.activeTab : ''}`}
                    onClick={() => setActiveTab('hittest')}
                  >
                    <span>命中测试</span>
                    {activeTab === 'hittest' && <div className={styles.tabLine}></div>}
                  </div>
                )}
                {/* 知识图谱Tab - 向量库单独类型不显示，其他都显示 */}
                {hasKg && !isOnlyVector && (
                  <div
                    className={`${styles.tab} ${activeTab === 'knowledge' ? styles.activeTab : ''}`}
                    onClick={() => setActiveTab('knowledge')}
                  >
                    <span>知识图谱</span>
                    {activeTab === 'knowledge' && <div className={styles.tabLine}></div>}
                  </div>
                )}
              </div>
              {/* 文档Tab的工具栏 */}
              {activeTab === 'documents' && (
                <div className={styles.tabActions}>
                  <div className={styles.statusFilter}>
                    <span>请选择文件状态</span>
                    <ChevronDown size={14} />
                  </div>
                  <div className={styles.searchBar}>
                    <input type="text" placeholder="输入文档名称搜索" />
                    <Search size={14} />
                  </div>
                  <button className={styles.importBtn} onClick={() => isDatabase ? setShowImportTable(true) : null}>
                    <Plus size={16} />
                    <span>{isDatabase ? '导入关系表' : '导入文件'}</span>
                  </button>
                </div>
              )}
              {/* 命中测试/知识图谱Tab的测试按钮 - 在Tab行最右边 */}
              {(activeTab === 'hittest' && !isOnlyKg) || (activeTab === 'knowledge' && hasKg && !isOnlyVector) ? (
                <button className={styles.testButton} onClick={handleTestSearch}>
                  测试
                </button>
              ) : null}
            </div>

            <div className={styles.tabSeparator}></div>

            {/* Tab Content */}
            <div className={styles.tabContent}>
              {/* 文档Tab / 关系表Tab */}
              {activeTab === 'documents' && (
                isDatabase ? (
                  // 关系表表格
                  <div className={styles.docTable}>
                    <div className={styles.tableHeader}>
                      <div className={styles.th1}>表名称</div>
                      <div className={styles.th2}>上传时间</div>
                      <div className={styles.th3}>操作</div>
                    </div>
                    {tableListData.map((table) => (
                      <div key={table.id} className={styles.tableRow}>
                        <div className={styles.td1}>
                          <FileText size={16} className={styles.docIcon} />
                          <span>{table.tableName}</span>
                          {table.tableDesc && <span className={styles.tableDesc}> - {table.tableDesc}</span>}
                        </div>
                        <div className={styles.td2}>{table.uploadTime}</div>
                        <div className={styles.td3}>
                          <span className={styles.actionLink} onClick={() => handleSettings(table)}>
                            <Settings size={14} />设置
                          </span>
                          <span className={styles.actionLinkDanger}>删除</span>
                        </div>
                      </div>
                    ))}
                    {tableListData.length === 0 && (
                      <div className={styles.emptyResult}>
                        <FileText size={48} className={styles.emptyIcon} />
                        <p>暂无导入的关系表</p>
                      </div>
                    )}
                    {tableListData.length > 0 && (
                      <div className={styles.pagination}>
                        <div className={styles.pageInfo}>共 {tableListData.length} 条</div>
                      </div>
                    )}
                  </div>
                ) : (
                  // 文档表格
                  <div className={styles.docTable}>
                    <div className={styles.tableHeader}>
                      <div className={styles.th1}>文件名称</div>
                      <div className={styles.th2}>文件状态</div>
                      <div className={styles.th3}>启用状态</div>
                      <div className={styles.th4}>上传时间</div>
                      <div className={styles.th5}>操作</div>
                    </div>
                    {documentList.map((doc) => (
                      <div key={doc.id} className={styles.tableRow}>
                        <div className={styles.td1}>
                          <FileText size={16} className={styles.docIcon} />
                          <span>{doc.name}</span>
                        </div>
                        <div className={styles.td2}>
                          <span className={styles.statusDot}></span>
                          <span>{doc.status}</span>
                        </div>
                        <div className={styles.td3}>
                          <span className={styles.enabledTag}>已启用</span>
                        </div>
                        <div className={styles.td4}>{doc.time}</div>
                        <div className={styles.td5}>
                          <span className={styles.actionLink} onClick={() => handleSettings(doc)}>
                            <Settings size={14} />设置
                          </span>
                          <span className={styles.actionLink}>下载</span>
                          <span className={styles.actionLinkDanger}>删除</span>
                        </div>
                      </div>
                    ))}
                    <div className={styles.pagination}>
                      <div className={styles.pageInfo}>共 3 条</div>
                      <div className={styles.pageBtns}>
                        <button className={styles.pageBtn} disabled>
                          <ChevronLeft size={14} />
                        </button>
                        <button className={`${styles.pageBtn} ${styles.activePage}`}>1</button>
                        <button className={styles.pageBtn} disabled>
                          <ChevronRight size={14} />
                        </button>
                        <div className={styles.pageSizer}>
                          <span>10 条/页</span>
                          <ChevronDown size={12} />
                        </div>
                      </div>
                    </div>
                  </div>
                )
              )}

              {/* 命中测试Tab */}
              {activeTab === 'hittest' && !isOnlyKg && (
                <div className={styles.hitTestContent}>
                  {/* 左侧：测试文本 + 最近查询按钮 */}
                  <div className={styles.leftColumn}>
                    <div className={styles.testSection}>
                      <div className={styles.testSectionHeader}>
                        <h4 className={styles.sectionTitle}>测试文本</h4>
                        <button
                          className={styles.recentToggleBtn}
                          onClick={() => setShowRecentQueriesModal(true)}
                        >
                          最近查询
                        </button>
                      </div>
                      <textarea
                        className={styles.testTextArea}
                        value={testText}
                        onChange={(e) => setTestText(e.target.value)}
                        placeholder="请输入测试文本"
                      />
                      {/* 结果合并 - 仅知识图谱增强查询时显示，且非空 */}
                      {queryMethod === 'hybrid' && hasSearched && (
                        <div className={styles.mergeSection}>
                          <div className={styles.mergeHeader}>
                            <h5 className={styles.mergeTitle}>结果合并</h5>
                            <span className={styles.mergePageInfo}>共 {mergedResults.length} 条</span>
                          </div>
                          <div className={styles.mergeResults}>
                            {mergedResults.slice((mergePage - 1) * resultsPerPage, mergePage * resultsPerPage).map((result, idx) => (
                              <div key={`${result.id}-${idx}`} className={styles.mergeCard}>
                                <div className={styles.mergeContent}>
                                  <span className={styles.contentText}>{result.content}</span>
                                </div>
                                <div className={styles.mergeActions}>
                                  <span className={styles.viewOriginal}>
                                    <Eye size={12} /> 查看原文
                                  </span>
                                  <span className={styles.resultSource}>来源: 糖尿病诊疗指南.pdf</span>
                                </div>
                                <div className={styles.mergeScores}>
                                  <span className={styles.kgScore}>紧密度：{(result.kgScore / 100).toFixed(1)}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className={styles.mergePagination}>
                            <button
                              className={styles.pageBtn}
                              disabled={mergePage === 1}
                              onClick={() => setMergePage(p => p - 1)}
                            >
                              <ChevronLeft size={14} />
                            </button>
                            <span className={styles.pageNumber}>{mergePage}</span>
                            <button
                              className={styles.pageBtn}
                              disabled={mergePage * resultsPerPage >= mergedResults.length}
                              onClick={() => setMergePage(p => p + 1)}
                            >
                              <ChevronRight size={14} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 右侧：命中结果 */}
                  <div className={styles.rightColumn}>
                    <div className={styles.resultHeader}>
                      <h4>命中结果</h4>
                      <div className={styles.resultControls}>
                        <span>查询方法</span>
                        <select
                          className={styles.methodSelect}
                          value={queryMethod}
                          onChange={(e) => handleMethodChange(e.target.value)}
                        >
                          {availableQueryMethods.map(method => (
                            <option key={method.value} value={method.value}>{method.label}</option>
                          ))}
                        </select>
                        <span className={styles.resultCountLabel}>结果数</span>
                        <input
                          type="number"
                          className={styles.resultCountInput}
                          value={resultCount}
                          onChange={(e) => setResultCount(parseInt(e.target.value) || 10)}
                          min={1}
                          max={50}
                        />
                      </div>
                    </div>
                    <div className={styles.resultArea}>
                      {hasSearched ? (
                        <>
                          {queryMethod === 'hybrid' ? (
                            // 混合查询：分块显示
                            <div className={styles.kgResultContainer}>
                              {/* 图谱查询结果 */}
                              <div className={styles.resultBlock}>
                                <div className={styles.resultBlockHeader} onClick={() => setKgCollapsed(!kgCollapsed)} style={{ cursor: 'pointer' }}>
                                  <span className={styles.resultBlockTitle}>图谱查询结果</span>
                                  <div className={styles.resultBlockRight}>
                                    <span className={styles.resultBlockCount}>{kgResults.length}条</span>
                                    {kgCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                                  </div>
                                </div>
                                {!kgCollapsed && (
                                  <>
                                    <div className={styles.resultList}>
                                      {paginatedKgHybrid.map((result) => (
                                        <div key={`kg-${result.id}`} className={styles.resultCard}>
                                          <div className={styles.resultContent}>
                                            <span className={styles.contentText}>{result.content}</span>
                                          </div>
                                          <div className={styles.resultActions}>
                                            <span className={styles.viewOriginal}>
                                              <Eye size={12} /> 查看原文
                                            </span>
                                            <span className={styles.resultSource}>来源: {result.docName}</span>
                                          </div>
                                          <div className={styles.resultScore}>紧密度：{(result.kgScore / 100).toFixed(1)}</div>
                                        </div>
                                      ))}
                                    </div>
                                    {totalKgHybridPages > 1 && (
                                      <div className={styles.resultPagination}>
                                        <button className={styles.pageBtn} disabled={kgPage === 1} onClick={() => setKgPage(p => p - 1)}>
                                          <ChevronLeft size={14} />
                                        </button>
                                        <span className={styles.pageNumber}>{kgPage} / {totalKgHybridPages}</span>
                                        <button className={styles.pageBtn} disabled={kgPage >= totalKgHybridPages} onClick={() => setKgPage(p => p + 1)}>
                                          <ChevronRight size={14} />
                                        </button>
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>
                              {/* 语义查询结果 */}
                              <div className={styles.resultBlock}>
                                <div className={styles.resultBlockHeader} onClick={() => setSemanticCollapsed(!semanticCollapsed)} style={{ cursor: 'pointer' }}>
                                  <span className={styles.resultBlockTitle}>语义查询结果</span>
                                  <div className={styles.resultBlockRight}>
                                    <span className={styles.resultBlockCount}>{semanticResults.length}条</span>
                                    {semanticCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                                  </div>
                                </div>
                                {!semanticCollapsed && (
                                  <>
                                    <div className={styles.resultList}>
                                      {paginatedSemanticHybrid.map((result) => (
                                        <div key={`sem-${result.id}`} className={styles.resultCard}>
                                          <div className={styles.resultContent}>
                                            <span className={styles.contentText}>{result.content}</span>
                                          </div>
                                          <div className={styles.resultActions}>
                                            <span className={styles.viewOriginal}>
                                              <Eye size={12} /> 查看原文
                                            </span>
                                            <span className={styles.resultSource}>来源: {result.docName}</span>
                                          </div>
                                          <div className={styles.resultScore}>语义：{(result.semanticScore / 100).toFixed(1)}分</div>
                                        </div>
                                      ))}
                                    </div>
                                    {totalSemanticHybridPages > 1 && (
                                      <div className={styles.resultPagination}>
                                        <button className={styles.pageBtn} disabled={semanticPage === 1} onClick={() => setSemanticPage(p => p - 1)}>
                                          <ChevronLeft size={14} />
                                        </button>
                                        <span className={styles.pageNumber}>{semanticPage} / {totalSemanticHybridPages}</span>
                                        <button className={styles.pageBtn} disabled={semanticPage >= totalSemanticHybridPages} onClick={() => setSemanticPage(p => p + 1)}>
                                          <ChevronRight size={14} />
                                        </button>
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          ) : queryMethod === 'kg' ? (
                            // 知识图谱查询
                            <>
                              <div className={styles.resultList}>
                                {paginatedKgResults.map((result) => (
                                  <div key={`kg-${result.id}`} className={styles.resultCard}>
                                    <div className={styles.resultContent}>
                                      <span className={styles.contentText}>{result.content}</span>
                                    </div>
                                    <div className={styles.resultActions}>
                                      <span className={styles.viewOriginal}>
                                        <Eye size={12} /> 查看原文
                                      </span>
                                      <span className={styles.resultSource}>来源: {result.docName}</span>
                                    </div>
                                    <div className={styles.resultScore}>紧密度：{(result.kgScore / 100).toFixed(1)}</div>
                                  </div>
                                ))}
                              </div>
                              {totalKgPages > 1 && (
                                <div className={styles.resultPagination}>
                                  <button className={styles.pageBtn} disabled={resultPage === 1} onClick={() => setResultPage(p => p - 1)}>
                                    <ChevronLeft size={14} />
                                  </button>
                                  <span className={styles.pageNumber}>{resultPage} / {totalKgPages}</span>
                                  <button className={styles.pageBtn} disabled={resultPage >= totalKgPages} onClick={() => setResultPage(p => p + 1)}>
                                    <ChevronRight size={14} />
                                  </button>
                                </div>
                              )}
                            </>
                          ) : (
                            // 语义查询或关键词查询
                            <>
                              <div className={styles.resultList}>
                                {paginatedResults.map((result) => (
                                  <div key={result.id} className={styles.resultCard}>
                                    <div className={styles.resultCardHeader}>
                                      <span className={styles.resultTitle}>{result.title}</span>
                                      <span className={styles.resultScore}>语义：{result.score.toFixed(1)}分</span>
                                    </div>
                                    <div className={styles.resultContent}>{result.content}</div>
                                    <div className={styles.resultMeta}>
                                      <span className={styles.resultSource}>来源: {result.source}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                              {totalResultPages > 1 && (
                                <div className={styles.resultPagination}>
                                  <button className={styles.pageBtn} disabled={resultPage === 1} onClick={() => setResultPage(p => p - 1)}>
                                    <ChevronLeft size={14} />
                                  </button>
                                  <span className={styles.pageNumber}>{resultPage} / {totalResultPages}</span>
                                  <button className={styles.pageBtn} disabled={resultPage >= totalResultPages} onClick={() => setResultPage(p => p + 1)}>
                                    <ChevronRight size={14} />
                                  </button>
                                </div>
                              )}
                            </>
                          )}
                          <div className={styles.resultPagination}>
                            <div className={styles.pageInfo}>
                              {queryMethod === 'hybrid'
                                ? `图谱查询: ${kgResults.length}条 | 语义查询: ${semanticResults.length}条`
                                : queryMethod === 'kg'
                                ? `知识图谱查询: ${kgResults.length}条`
                                : `共 ${searchResults.length} 条`}
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className={styles.emptyResult}>
                          <Search size={48} className={styles.emptyIcon} />
                          <p>点击"测试"按钮开始查询</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 知识图谱Tab - 只在有知识图谱且不是向量库单独类型显示 */}
              {activeTab === 'knowledge' && hasKg && !isOnlyVector && (
                <div className={styles.kgContent} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
                  <div className={styles.kgHeader}>
                    <h3>知识图谱</h3>
                    <button className={styles.testButton} onClick={handleTestSearch}>
                      测试
                    </button>
                  </div>
                  <div className={styles.kgGraph}>
                    {/* 知识图谱可视化 */}
                    <div className={styles.kgGraphArea}>
                      {/* SVG连线层 */}
                      <svg className={styles.kgEdges}>
                        <defs>
                          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                            <polygon points="0 0, 10 3.5, 0 7" fill="#8C8CA1" />
                          </marker>
                        </defs>
                        {triples.map((triple) => {
                          const from = getNodePos(triple.head)
                          const to = getNodePos(triple.tail)
                          if (!from || !to) return null
                          // 中心点坐标
                          const fromX = from.x + 30
                          const fromY = from.y + 12
                          const toX = to.x + 30
                          const toY = to.y + 12
                          // 贝塞尔曲线
                          const midX = (fromX + toX) / 2
                          const path = `M ${fromX} ${fromY} Q ${midX} ${fromY} ${midX} ${(fromY + toY) / 2} Q ${midX} ${toY} ${toX} ${toY}`
                          return (
                            <g key={triple.id}>
                              <path d={path} stroke="#8C8CA1" strokeWidth="1.5" fill="none" markerEnd="url(#arrowhead)" />
                              <rect x={midX - 30} y={(fromY + toY) / 2 - 8} width={60} height={16} fill="#FFFFFF" rx={3} />
                              <text x={midX} y={(fromY + toY) / 2 + 4} textAnchor="middle" fontSize={10} fill="#666680">{triple.rel}</text>
                            </g>
                          )
                        })}
                      </svg>

                      {/* 节点层 */}
                      {nodes.map((node) => (
                        <div
                          key={node.id}
                          className={`${styles.kgNode} ${node.isCenter ? styles.centerNode : ''} ${draggingNode === node.id ? styles.dragging : ''}`}
                          style={{
                            left: node.x,
                            top: node.y,
                            backgroundColor: node.isCenter ? undefined : node.color,
                            background: node.isCenter ? 'linear-gradient(180deg, #4D7CFE 0%, #6C5CE7 100%)' : node.color,
                          }}
                          onMouseDown={(e) => handleMouseDown(e, node.id)}
                        >
                          <node.icon size={node.isCenter ? 18 : 14} />
                          <span>{node.label}</span>
                        </div>
                      ))}

                      {/* 节点类型图例 - 左下角 */}
                      <div className={styles.nodeLegend}>
                        <div className={styles.nodeLegendTitle}>节点类型</div>
                        {Object.entries(nodeTypeColors).map(([color, type]) => (
                          <div key={color} className={styles.nodeLegendRow}>
                            <span className={styles.nodeLegendDot} style={{ backgroundColor: color }}></span>
                            <span>{type}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* 切换向量模型弹窗 */}
      <SwitchModelModal
        isOpen={showSwitchModel}
        onClose={() => setShowSwitchModel(false)}
        onConfirm={handleConfirmSwitch}
        currentModel={knowledgeBase?.vectorModel || 'bge-base-zh-v1.5'}
      />

      {/* 切换中Loading */}
      <SwitchModelLoading
        isOpen={showSwitchLoading}
        targetModel={selectedModel?.name || 'bge-large-zh-v1.5'}
        onComplete={handleSwitchComplete}
      />

      {/* 编辑知识库弹窗 */}
      <AddKnowledgeModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onConfirm={handleEditConfirm}
        editData={knowledgeBase}
      />

      {/* 提示信息 */}
      {showToast && (
        <div className={styles.toast}>
          <span className={styles.toastIcon}>✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 最近查询弹窗 */}
      <RecentQueriesModal
        isOpen={showRecentQueriesModal}
        onClose={() => setShowRecentQueriesModal(false)}
        recentQueries={recentQueries}
      />

      {/* 导入关系表弹窗 */}
      {showImportTable && (
        <div className={styles.centerModalOverlay} onClick={() => setShowImportTable(false)}>
          <div className={styles.centerModalDialog} onClick={(e) => e.stopPropagation()}>
            <div className={styles.centerModalHeader}>
              <h3>导入关系表</h3>
              <X size={18} className={styles.modalClose} onClick={() => setShowImportTable(false)} />
            </div>
            <div className={styles.centerModalBody}>
              <div className={styles.formRow}>
                <label className={styles.label}>
                  数据库<span className={styles.required}>*</span>
                </label>
                <select
                  className={styles.selectInput}
                  value={importForm.database}
                  onChange={(e) => setImportForm({ database: e.target.value, table: '' })}
                >
                  <option value="">请选择数据库</option>
                  {databaseList.map((db) => (
                    <option key={db.id} value={db.name}>{db.name} - {db.desc}</option>
                  ))}
                </select>
              </div>
              <div className={styles.formRow}>
                <label className={styles.label}>
                  关系表<span className={styles.required}>*</span>
                </label>
                <select
                  className={styles.selectInput}
                  value={importForm.table}
                  onChange={(e) => setImportForm({ ...importForm, table: e.target.value })}
                  disabled={!importForm.database}
                >
                  <option value="">请选择关系表</option>
                  {importForm.database && tableList[importForm.database]?.map((table) => (
                    <option key={table.id} value={table.name}>{table.name} - {table.desc}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className={styles.centerModalFooter}>
              <button className={styles.cancelBtn} onClick={() => setShowImportTable(false)}>取消</button>
              <button className={styles.confirmBtn} onClick={handleImportTable}>确认</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default KnowledgeDetailPage