import { useState, useMemo } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, Database, Network, ArrowLeft, Search, Save, Plus, X, Sparkles } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import styles from './KnowledgeSettingsPage.module.css'

// Excel表格列配置
const excelColumns = [
  { key: 'name', label: '疾病名称', width: 'col疾病名称', forSimilarity: true },
  { key: 'icd', label: 'ICD编码', width: 'colICD编码', forSimilarity: false },
  { key: 'symptom', label: '症状描述', width: 'col症状描述', forSimilarity: true },
  { key: 'treatment', label: '治疗方案', width: 'col治疗方案', forSimilarity: true },
  { key: 'medicine', label: '推荐用药', width: 'col推荐用药', forSimilarity: false },
  { key: 'department', label: '所属科室', width: 'col所属科室', forSimilarity: false },
]

// 完整的XLSX原始文档数据
const allXlsxData = [
  { id: 1, name: '糖尿病', icd: 'E11', symptom: '多饮、多尿、体重下降', treatment: '饮食控制、运动、药物治疗', medicine: '二甲双胍、胰岛素', department: '内分泌科' },
  { id: 2, name: '高血压', icd: 'I10', symptom: '头痛、头晕、耳鸣', treatment: '低盐饮食、药物治疗', medicine: '硝苯地平、贝那普利', department: '心内科' },
  { id: 3, name: '冠心病', icd: 'I25', symptom: '胸闷、胸痛、气促', treatment: 'PCI手术、药物治疗', medicine: '阿司匹林、硝酸甘油', department: '心内科' },
  { id: 4, name: '肺炎', icd: 'J18', symptom: '咳嗽、发热、胸痛', treatment: '抗感染治疗', medicine: '头孢类抗生素', department: '呼吸内科' },
  { id: 5, name: '胃炎', icd: 'K29', symptom: '上腹痛、恶心、呕吐', treatment: '护胃治疗', medicine: '奥美拉唑、铝镁加', department: '消化内科' },
  { id: 6, name: '肝炎', icd: 'K73', symptom: '乏力、食欲不振、黄疸', treatment: '抗病毒治疗', medicine: '恩替卡韦、甘草酸', department: '感染科' },
  { id: 7, name: '肾结石', icd: 'N20', symptom: '腰痛、血尿', treatment: '体外碎石、手术', medicine: '坦索罗辛', department: '泌尿外科' },
  { id: 8, name: '腰椎间盘突出', icd: 'M51', symptom: '腰痛、下肢放射痛', treatment: '理疗、手术', medicine: '布洛芬、甲钴胺', department: '骨科' },
  { id: 9, name: '颈椎病', icd: 'M47', symptom: '颈肩痛、上肢麻木', treatment: '牵引、理疗', medicine: '颈复康', department: '骨科' },
  { id: 10, name: '白内障', icd: 'H25', symptom: '视力下降、视物模糊', treatment: '手术治疗', medicine: '莎普爱思', department: '眼科' },
  { id: 11, name: '青光眼', icd: 'H40', symptom: '眼压高、头痛、视力下降', treatment: '药物治疗、手术', medicine: '噻吗洛尔', department: '眼科' },
  { id: 12, name: '中耳炎', icd: 'H66', symptom: '耳痛、耳鸣、听力下降', treatment: '药物治疗', medicine: '氧氟沙星滴耳液', department: '耳鼻喉科' },
  { id: 13, name: '过敏性鼻炎', icd: 'J30', symptom: '打喷嚏、鼻痒、流涕', treatment: '抗过敏治疗', medicine: '氯雷他定', department: '耳鼻喉科' },
  { id: 14, name: '哮喘', icd: 'J45', symptom: '咳嗽、气喘、呼吸困难', treatment: '吸入治疗', medicine: '沙丁胺醇、布地奈德', department: '呼吸内科' },
  { id: 15, name: '慢性支气管炎', icd: 'J42', symptom: '咳嗽、咳痰、气促', treatment: '止咳化痰', medicine: '氨溴索', department: '呼吸内科' },
  { id: 16, name: '胃溃疡', icd: 'K25', symptom: '上腹痛、反酸', treatment: '护胃、根除HP', medicine: '奥美拉唑、阿莫西林', department: '消化内科' },
  { id: 17, name: '结肠炎', icd: 'K50', symptom: '腹痛、腹泻、粘液便', treatment: '抗炎治疗', medicine: '美沙拉嗪', department: '消化内科' },
  { id: 18, name: '肝硬化', icd: 'K74', symptom: '腹水、黄疸、肝掌', treatment: '保肝治疗', medicine: '还原型谷胱甘肽', department: '感染科' },
  { id: 19, name: '胰腺炎', icd: 'K85', symptom: '上腹痛、恶心、发热', treatment: '禁食、补液', medicine: '乌司他丁', department: '消化内科' },
  { id: 20, name: '胆囊炎', icd: 'K81', symptom: '右上腹痛、发热、黄疸', treatment: '抗感染、手术', medicine: '头孢曲松', department: '肝胆外科' },
]

const chunkList = [
  { id: 1, name: '肿瘤科诊疗指南', content: '肿瘤科诊疗指南内容摘要...', size: '2.4MB' },
  { id: 2, name: '肿瘤科规章制度', content: '肿瘤科规章制度内容摘要...', size: '156KB' },
  { id: 3, name: '肿瘤科常用药物', content: '肿瘤科常用药物内容摘要...', size: '89KB' },
]

const PAGE_SIZE = 10

function KnowledgeSettingsPage({ knowledgeBase, onNavigate }) {
  const [activeTab, setActiveTab] = useState('chunks')
  const [searchText, setSearchText] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({})
  const [currentPage, setCurrentPage] = useState(1)
  const [showToast, setShowToast] = useState(false)

  // 判断是否是关系数据库类型
  const isDatabase = knowledgeBase?.kbTypes?.includes('database') && !knowledgeBase?.kbTypes?.includes('vector') && !knowledgeBase?.kbTypes?.includes('kg')

  // 判断知识库类型
  const kbTypes = knowledgeBase?.kbTypes || []
  const hasVector = kbTypes.includes('vector')
  const hasKg = kbTypes.includes('kg')
  const isOnlyKg = hasKg && !hasVector && !kbTypes.includes('database')
  const isOnlyVector = hasVector && !hasKg && !kbTypes.includes('database')

  // 模拟关系表字段数据
  const tableFields = {
    'patients': [
      { key: 'patient_id', label: '患者ID', type: 'varchar' },
      { key: 'name', label: '姓名', type: 'varchar' },
      { key: 'age', label: '年龄', type: 'int' },
      { key: 'gender', label: '性别', type: 'varchar' },
      { key: 'phone', label: '电话', type: 'varchar' },
      { key: 'id_card', label: '身份证号', type: 'varchar' },
    ],
    'doctors': [
      { key: 'doctor_id', label: '医生ID', type: 'varchar' },
      { key: 'name', label: '姓名', type: 'varchar' },
      { key: 'department', label: '科室', type: 'varchar' },
      { key: 'title', label: '职称', type: 'varchar' },
      { key: 'phone', label: '电话', type: 'varchar' },
    ],
    'departments': [
      { key: 'dept_id', label: '科室ID', type: 'varchar' },
      { key: 'name', label: '科室名称', type: 'varchar' },
      { key: 'location', label: '位置', type: 'varchar' },
      { key: 'phone', label: '电话', type: 'varchar' },
    ],
    'medical_records': [
      { key: 'record_id', label: '病历ID', type: 'varchar' },
      { key: 'patient_id', label: '患者ID', type: 'varchar' },
      { key: 'doctor_id', label: '医生ID', type: 'varchar' },
      { key: 'diagnosis', label: '诊断', type: 'text' },
      { key: 'create_time', label: '创建时间', type: 'datetime' },
    ],
    'diagnoses': [
      { key: 'diagnosis_id', label: '诊断ID', type: 'varchar' },
      { key: 'record_id', label: '病历ID', type: 'varchar' },
      { key: 'disease_name', label: '疾病名称', type: 'varchar' },
      { key: 'diagnosis_date', label: '诊断日期', type: 'date' },
    ],
    'prescriptions': [
      { key: 'prescription_id', label: '处方ID', type: 'varchar' },
      { key: 'record_id', label: '病历ID', type: 'varchar' },
      { key: 'medicine_name', label: '药品名称', type: 'varchar' },
      { key: 'dosage', label: '剂量', type: 'varchar' },
      { key: 'frequency', label: '频率', type: 'varchar' },
    ],
    'test_orders': [
      { key: 'order_id', label: '检验单ID', type: 'varchar' },
      { key: 'patient_id', label: '患者ID', type: 'varchar' },
      { key: 'test_type', label: '检验类型', type: 'varchar' },
      { key: 'order_date', label: '下单日期', type: 'datetime' },
    ],
    'test_results': [
      { key: 'result_id', label: '结果ID', type: 'varchar' },
      { key: 'order_id', label: '检验单ID', type: 'varchar' },
      { key: 'item_name', label: '项目名称', type: 'varchar' },
      { key: 'result_value', label: '结果值', type: 'varchar' },
      { key: 'reference_range', label: '参考范围', type: 'varchar' },
    ],
  }

  // 获取当前表的所有字段
  const currentTableFields = knowledgeBase?.currentDoc?.tableName
    ? tableFields[knowledgeBase.currentDoc.tableName] || []
    : []

  // 过滤后的字段数据
  const filteredTableFields = useMemo(() => {
    if (!searchText) return currentTableFields
    const lower = searchText.toLowerCase()
    return currentTableFields.filter(field =>
      field.label.toLowerCase().includes(lower) ||
      field.key.toLowerCase().includes(lower) ||
      field.type.toLowerCase().includes(lower)
    )
  }, [searchText, currentTableFields])

  // 弹窗相关状态
  const [showModal, setShowModal] = useState(false)
  const [modalMode, setModalMode] = useState('add') // add | edit | detail
  const [modalData, setModalData] = useState({
    name: '',
    icd: '',
    symptom: '',
    treatment: '',
    medicine: '',
    department: ''
  })

  // 判断当前文件类型
  const isXlsx = knowledgeBase?.currentDoc?.type === 'xlsx'

  // 过滤后的数据
  const filteredData = useMemo(() => {
    if (!searchText) return allXlsxData
    const lower = searchText.toLowerCase()
    return allXlsxData.filter(item =>
      item.name.toLowerCase().includes(lower) ||
      item.icd.toLowerCase().includes(lower) ||
      item.symptom.toLowerCase().includes(lower) ||
      item.treatment.toLowerCase().includes(lower) ||
      item.medicine.toLowerCase().includes(lower) ||
      item.department.toLowerCase().includes(lower)
    )
  }, [searchText])

  // 分页数据
  const totalPages = Math.ceil(filteredData.length / PAGE_SIZE)
  const paginatedData = filteredData.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const handleBack = () => {
    if (onNavigate) {
      const { currentDoc, ...kbWithoutDoc } = knowledgeBase || {}
      onNavigate('detail', kbWithoutDoc)
    }
  }

  const handleEdit = () => {
    setIsEditing(true)
    // 复制当前数据到编辑状态
    setEditData({})
  }

  const handleSave = () => {
    setIsEditing(false)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 2000)
    console.log('保存的数据:', editData)
  }

  const handleCellChange = (id, field, value) => {
    setEditData(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value
      }
    }))
  }

  // 新增记录 - 打开弹窗
  const handleAdd = () => {
    setModalMode('add')
    setModalData({
      name: '',
      icd: '',
      symptom: '',
      treatment: '',
      medicine: '',
      department: ''
    })
    setShowModal(true)
  }

  // 删除记录
  const handleDelete = (id, name) => {
    if (window.confirm(`确定要删除 "${name}" 吗？`)) {
      console.log('删除记录ID:', id)
      // 实际项目中在这里调用删除API
    }
  }

  // 详情 - 打开弹窗
  const handleDetail = (row) => {
    setModalMode('detail')
    setModalData({ ...row })
    setShowModal(true)
  }

  // 修改 - 打开弹窗
  const handleRowEdit = (row) => {
    setModalMode('edit')
    setModalData({ ...row })
    setShowModal(true)
  }

  // 弹窗保存
  const handleModalSave = () => {
    // 必填验证
    if (!modalData.name.trim()) {
      alert('请输入疾病名称')
      return
    }
    if (!modalData.icd.trim()) {
      alert('请输入ICD编码')
      return
    }
    if (!modalData.symptom.trim()) {
      alert('请输入症状描述')
      return
    }
    if (!modalData.treatment.trim()) {
      alert('请输入治疗方案')
      return
    }
    if (!modalData.medicine.trim()) {
      alert('请输入推荐用药')
      return
    }
    if (!modalData.department.trim()) {
      alert('请输入所属科室')
      return
    }

    if (modalMode === 'add') {
      console.log('新增记录:', modalData)
    } else if (modalMode === 'edit') {
      console.log('修改记录:', modalData)
    }
    setShowModal(false)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 2000)
  }

  // 弹窗输入变化
  const handleModalChange = (field, value) => {
    setModalData(prev => ({ ...prev, [field]: value }))
  }

  // 获取单元格值（编辑状态优先）
  const getCellValue = (row, field) => {
    if (isEditing && editData[row.id]?.[field] !== undefined) {
      return editData[row.id][field]
    }
    return row[field]
  }

  return (
    <div className={styles.container}>
      <Sidebar />

      <main className={styles.mainContent}>
        {/* 顶部栏 */}
        <header className={styles.topBar}>
          <div className={styles.topBarLeft}>
            <div className={styles.breadcrumb}>
              <ArrowLeft size={16} className={styles.backIcon} onClick={handleBack} />
              <span>知识库管理</span>
              <ChevronDown size={14} className={styles.breadcrumbSeparator} />
              <span>{knowledgeBase?.title || '知识库详情'}</span>
              <ChevronDown size={14} className={styles.breadcrumbSeparator} />
              <span className={styles.currentPage}>设置</span>
            </div>
          </div>
          <div className={styles.topBarRight}>
            <div className={styles.avatarCircle}></div>
            <span className={styles.publicLabel}>公用</span>
            <ChevronDown size={16} className={styles.dropdownIcon} />
          </div>
        </header>

        {/* 设置Tab */}
        <div className={styles.settingsTabs}>
          {/* 关系表Tab - 只在关系数据库类型显示 */}
          {isDatabase && (
            <div
              className={`${styles.tab} ${activeTab === 'chunks' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('chunks')}
            >
              <Database size={16} />
              <span>关系表</span>
            </div>
          )}
          {/* 向量切片Tab - 只在包含向量库且不是知识图谱单独类型显示 */}
          {hasVector && !isOnlyKg && (
            <div
              className={`${styles.tab} ${activeTab === 'chunks' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('chunks')}
            >
              <Database size={16} />
              <span>向量切片</span>
            </div>
          )}
          {/* 知识图谱Tab - 只在包含知识图谱且不是向量库单独类型显示 */}
          {hasKg && !isOnlyVector && (
            <div
              className={`${styles.tab} ${activeTab === 'knowledge' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('knowledge')}
            >
              <Network size={16} />
              <span>知识图谱</span>
            </div>
          )}
        </div>

        {/* 内容区域 */}
        <div className={styles.contentArea}>
          {/* 向量切片 */}
          {activeTab === 'chunks' && (
            <div className={styles.section}>
              {/* XLSX文件的工具栏 */}
              {isXlsx && (
                <div className={styles.toolbar}>
                  <div className={styles.searchBox}>
                    <Search size={14} className={styles.searchIcon} />
                    <input
                      type="text"
                      placeholder="搜索..."
                      value={searchText}
                      onChange={(e) => {
                        setSearchText(e.target.value)
                        setCurrentPage(1)
                      }}
                    />
                  </div>
                  <div className={styles.toolbarRight}>
                    <button className={styles.addBtn} onClick={handleAdd}>
                      <Plus size={14} />
                      <span>新增</span>
                    </button>
                  </div>
                </div>
              )}

              {/* 向量切片标题 - 只在有向量库时显示 */}
              {hasVector && !isOnlyKg && !isXlsx && (
                <div className={styles.sectionHeader}>
                  <h3>向量切片</h3>
                </div>
              )}

              {/* 关系表字段显示 - 关系数据库类型 */}
              {isDatabase && knowledgeBase?.currentDoc ? (
                // 关系表字段显示（无新增、修改、删除，无标识图标）
                <div className={styles.tableContainer}>
                  {/* 搜索栏 */}
                  <div className={styles.toolbar}>
                    <div className={styles.searchBox}>
                      <Search size={14} className={styles.searchIcon} />
                      <input
                        type="text"
                        placeholder="搜索字段..."
                        value={searchText}
                        onChange={(e) => {
                          setSearchText(e.target.value)
                          setCurrentPage(1)
                        }}
                      />
                    </div>
                  </div>
                  <div className={styles.sectionHeader}>
                    <h3>{knowledgeBase.currentDoc.tableName}</h3>
                  </div>
                  <div className={styles.excelTable}>
                    <div className={styles.tableHeader}>
                      <div className={styles.col序号}>序号</div>
                      <div className={styles.col疾病名称}>字段名称</div>
                      <div className={styles.colICD编码}>字段键名</div>
                      <div className={styles.col症状描述}>数据类型</div>
                    </div>
                    {filteredTableFields.map((field, index) => (
                      <div key={field.key} className={`${styles.tableRow} ${index % 2 === 1 ? styles.rowAlt : ''}`}>
                        <div className={styles.col序号}>{index + 1}</div>
                        <div className={styles.col疾病名称}>{field.label}</div>
                        <div className={styles.colICD编码}>{field.key}</div>
                        <div className={styles.col症状描述}>{field.type}</div>
                      </div>
                    ))}
                  </div>
                  <div className={styles.pagination}>
                    <div className={styles.pageInfo}>共 {filteredTableFields.length} 个字段</div>
                  </div>
                </div>
              ) : isXlsx ? (
                // XLSX文件显示表格
                <div className={styles.tableContainer}>
                  <div className={styles.excelTable}>
                    <div className={styles.tableHeader}>
                      <div className={styles.col序号}>序号</div>
                      {excelColumns.map(col => (
                        <div key={col.key} className={styles[col.width]}>
                          <span>{col.label}</span>
                          {col.forSimilarity && (
                            <span className={styles.similarityTag} title="用于相似度匹配">
                              <Sparkles size={10} />
                            </span>
                          )}
                        </div>
                      ))}
                      <div className={styles.col操作}>操作</div>
                    </div>
                    {paginatedData.map((row, index) => (
                      <div key={row.id} className={`${styles.tableRow} ${index % 2 === 1 ? styles.rowAlt : ''}`}>
                        <div className={styles.col序号}>{(currentPage - 1) * PAGE_SIZE + index + 1}</div>
                        <div className={styles.col疾病名称}>
                          {isEditing ? (
                            <input
                              type="text"
                              value={getCellValue(row, 'name')}
                              onChange={(e) => handleCellChange(row.id, 'name', e.target.value)}
                              className={styles.editInput}
                            />
                          ) : getCellValue(row, 'name')}
                        </div>
                        <div className={styles.colICD编码}>
                          {isEditing ? (
                            <input
                              type="text"
                              value={getCellValue(row, 'icd')}
                              onChange={(e) => handleCellChange(row.id, 'icd', e.target.value)}
                              className={styles.editInput}
                            />
                          ) : getCellValue(row, 'icd')}
                        </div>
                        <div className={styles.col症状描述}>
                          {isEditing ? (
                            <input
                              type="text"
                              value={getCellValue(row, 'symptom')}
                              onChange={(e) => handleCellChange(row.id, 'symptom', e.target.value)}
                              className={styles.editInput}
                            />
                          ) : getCellValue(row, 'symptom')}
                        </div>
                        <div className={styles.col治疗方案}>
                          {isEditing ? (
                            <input
                              type="text"
                              value={getCellValue(row, 'treatment')}
                              onChange={(e) => handleCellChange(row.id, 'treatment', e.target.value)}
                              className={styles.editInput}
                            />
                          ) : getCellValue(row, 'treatment')}
                        </div>
                        <div className={styles.col推荐用药}>
                          {isEditing ? (
                            <input
                              type="text"
                              value={getCellValue(row, 'medicine')}
                              onChange={(e) => handleCellChange(row.id, 'medicine', e.target.value)}
                              className={styles.editInput}
                            />
                          ) : getCellValue(row, 'medicine')}
                        </div>
                        <div className={styles.col所属科室}>
                          {isEditing ? (
                            <input
                              type="text"
                              value={getCellValue(row, 'department')}
                              onChange={(e) => handleCellChange(row.id, 'department', e.target.value)}
                              className={styles.editInput}
                            />
                          ) : getCellValue(row, 'department')}
                        </div>
                        <div className={styles.col操作}>
                          <span className={styles.actionText} onClick={() => handleDetail(row)}>详情</span>
                          <span className={styles.actionText} onClick={() => handleRowEdit(row)}>修改</span>
                          <span className={styles.actionTextDanger} onClick={() => handleDelete(row.id, row.name)}>删除</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className={styles.pagination}>
                    <div className={styles.pageInfo}>共 {filteredData.length} 条记录</div>
                    <div className={styles.pageBtns}>
                      <button
                        className={styles.pageBtn}
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(p => p - 1)}
                      >
                        <ChevronLeft size={14} />
                      </button>
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum
                        if (totalPages <= 5) {
                          pageNum = i + 1
                        } else if (currentPage <= 3) {
                          pageNum = i + 1
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i
                        } else {
                          pageNum = currentPage - 2 + i
                        }
                        return (
                          <button
                            key={pageNum}
                            className={`${styles.pageBtn} ${currentPage === pageNum ? styles.activePage : ''}`}
                            onClick={() => setCurrentPage(pageNum)}
                          >
                            {pageNum}
                          </button>
                        )
                      })}
                      <button
                        className={styles.pageBtn}
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(p => p + 1)}
                      >
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                // PDF文件显示切片卡片
                <div className={styles.chunkGrid}>
                  {chunkList.map((chunk) => (
                    <div key={chunk.id} className={styles.chunkCard}>
                      <div className={styles.chunkHeader}>
                        <h4>{chunk.name}</h4>
                        <span className={styles.chunkSize}>{chunk.size}</span>
                      </div>
                      <p className={styles.chunkContent}>{chunk.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 知识图谱 */}
          {activeTab === 'knowledge' && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h3>知识图谱设置</h3>
              </div>
              <div className={styles.kgPlaceholder}>
                <Network size={48} className={styles.kgIcon} />
                <p>知识图谱功能开发中...</p>
              </div>
            </div>
          )}
        </div>

        {/* 保存成功提示 */}
        {showToast && (
          <div className={styles.toast}>
            <span className={styles.toastIcon}>✓</span>
            <span>保存成功</span>
          </div>
        )}

        {/* 新增/修改/详情弹窗 */}
        {showModal && (
          <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
            <div className={styles.modalDialog} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h3>
                  {modalMode === 'add' && '新增记录'}
                  {modalMode === 'edit' && '修改记录'}
                  {modalMode === 'detail' && '详情'}
                </h3>
                <X size={18} className={styles.modalClose} onClick={() => setShowModal(false)} />
              </div>
              <div className={styles.modalBody}>
                <div className={styles.formRow}>
                  <label className={styles.label}>
                    疾病名称<span className={styles.required}>*</span>
                  </label>
                  {modalMode === 'detail' ? (
                    <div className={styles.valueText}>{modalData.name}</div>
                  ) : (
                    <input
                      type="text"
                      className={styles.input}
                      value={modalData.name}
                      onChange={(e) => handleModalChange('name', e.target.value)}
                      placeholder="请输入疾病名称"
                    />
                  )}
                </div>
                <div className={styles.formRow}>
                  <label className={styles.label}>
                    ICD编码<span className={styles.required}>*</span>
                  </label>
                  {modalMode === 'detail' ? (
                    <div className={styles.valueText}>{modalData.icd}</div>
                  ) : (
                    <input
                      type="text"
                      className={styles.input}
                      value={modalData.icd}
                      onChange={(e) => handleModalChange('icd', e.target.value)}
                      placeholder="请输入ICD编码"
                    />
                  )}
                </div>
                <div className={styles.formRow}>
                  <label className={styles.label}>
                    症状描述<span className={styles.required}>*</span>
                  </label>
                  {modalMode === 'detail' ? (
                    <div className={styles.valueText}>{modalData.symptom}</div>
                  ) : (
                    <input
                      type="text"
                      className={styles.input}
                      value={modalData.symptom}
                      onChange={(e) => handleModalChange('symptom', e.target.value)}
                      placeholder="请输入症状描述"
                    />
                  )}
                </div>
                <div className={styles.formRow}>
                  <label className={styles.label}>
                    治疗方案<span className={styles.required}>*</span>
                  </label>
                  {modalMode === 'detail' ? (
                    <div className={styles.valueText}>{modalData.treatment}</div>
                  ) : (
                    <input
                      type="text"
                      className={styles.input}
                      value={modalData.treatment}
                      onChange={(e) => handleModalChange('treatment', e.target.value)}
                      placeholder="请输入治疗方案"
                    />
                  )}
                </div>
                <div className={styles.formRow}>
                  <label className={styles.label}>
                    推荐用药<span className={styles.required}>*</span>
                  </label>
                  {modalMode === 'detail' ? (
                    <div className={styles.valueText}>{modalData.medicine}</div>
                  ) : (
                    <input
                      type="text"
                      className={styles.input}
                      value={modalData.medicine}
                      onChange={(e) => handleModalChange('medicine', e.target.value)}
                      placeholder="请输入推荐用药"
                    />
                  )}
                </div>
                <div className={styles.formRow}>
                  <label className={styles.label}>
                    所属科室<span className={styles.required}>*</span>
                  </label>
                  {modalMode === 'detail' ? (
                    <div className={styles.valueText}>{modalData.department}</div>
                  ) : (
                    <input
                      type="text"
                      className={styles.input}
                      value={modalData.department}
                      onChange={(e) => handleModalChange('department', e.target.value)}
                      placeholder="请输入所属科室"
                    />
                  )}
                </div>
              </div>
              <div className={styles.modalFooter}>
                <button className={styles.cancelBtn} onClick={() => setShowModal(false)}>取消</button>
                {modalMode !== 'detail' && (
                  <button className={styles.confirmBtn} onClick={handleModalSave}>确定</button>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default KnowledgeSettingsPage