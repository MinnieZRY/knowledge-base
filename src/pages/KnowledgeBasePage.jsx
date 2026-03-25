import { useState } from 'react'
import { Search, Plus, ChevronDown, File, BookOpen, Grid3X3, LayoutGrid } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import KBCard from '../components/KBCard'
import AddKnowledgeModal from '../components/AddKnowledgeModal'
import styles from './KnowledgeBasePage.module.css'

// 模拟知识库数据
export const knowledgeBases = [
  { id: 1, title: '肿瘤科', description: '', createdAt: '2025-06-10 03:35:28', docCount: 99, vectorModel: 'bge-base-zh-v1.5' },
  { id: 2, title: '全科室临床医学指南', description: '27个科室、上千个pdf文件', createdAt: '2025-06-18 04:20:45', docCount: 1727, vectorModel: 'bge-base-zh-v1.5' },
  { id: 3, title: '多xlsx测试库', description: '测试库', createdAt: '2025-06-19 01:45:02', docCount: 2, vectorModel: 'bge-base-zh-v1.5' },
  { id: 4, title: 'xls测试库', description: '', createdAt: '2025-06-19 01:46:12', docCount: 6, vectorModel: 'bge-base-zh-v1.5' },
  { id: 5, title: 'docx测试库', description: '', createdAt: '2025-06-19 01:51:19', docCount: 0, vectorModel: 'bge-base-zh-v1.5' },
  { id: 6, title: '大文件测试', description: '', createdAt: '2025-06-19 01:52:24', docCount: 3, vectorModel: 'bge-base-zh-v1.5' },
  { id: 7, title: '!@#$%^&()测试', description: '', createdAt: '2025-06-19 02:06:15', docCount: 1, vectorModel: 'bge-base-zh-v1.5' },
  { id: 8, title: '全科室医学指南-视觉模型', description: '', createdAt: '2025-06-20 02:40:19', docCount: 41, vectorModel: 'bge-base-zh-v1.5' },
  { id: 9, title: '测试知识库MAS', description: '测试知识库MAS', createdAt: '2025-07-03 01:14:14', docCount: 0, vectorModel: 'bge-base-zh-v1.5' },
  { id: 10, title: '医生信息知识库', description: '测试用医生信息知识库，内容是编的', createdAt: '2025-07-10 01:14:50', docCount: 1, vectorModel: 'bge-base-zh-v1.5' },
  { id: 11, title: '科室信息知识库', description: '测试用的科室信息知识库，内容是编的', createdAt: '2025-07-10 01:19:53', docCount: 0, vectorModel: 'bge-base-zh-v1.5' },
  { id: 12, title: '测试', description: '测试视觉', createdAt: '2025-07-11 01:42:16', docCount: 2, vectorModel: 'bge-base-zh-v1.5' },
  { id: 13, title: '测试视觉', description: '', createdAt: '2025-07-11 01:45:04', docCount: 2, vectorModel: 'bge-base-zh-v1.5' },
  { id: 14, title: '医学检查信息', description: '', createdAt: '2025-07-21 06:02:46', docCount: 3, vectorModel: 'bge-base-zh-v1.5' },
  { id: 15, title: '通策医疗信息知识库', description: '通策医疗信息知识库', createdAt: '2025-07-30 09:25:28', docCount: 2, vectorModel: 'bge-base-zh-v1.5' },
  { id: 16, title: '测试_1', description: '', createdAt: '2025-07-30 10:13:19', docCount: 2, vectorModel: 'bge-base-zh-v1.5' },
  { id: 17, title: 'test00001', description: '', createdAt: '2025-07-31 06:22:43', docCount: 1, vectorModel: 'bge-base-zh-v1.5' },
  { id: 18, title: 'test0731', description: '', createdAt: '2025-07-31 07:07:03', docCount: 1, vectorModel: 'bge-base-zh-v1.5' },
  { id: 19, title: '疾病百科', description: '', createdAt: '2025-08-01 13:50:36', docCount: 1, vectorModel: 'bge-base-zh-v1.5' },
  { id: 20, title: 'test_080410', description: '', createdAt: '2025-08-04 01:54:12', docCount: 1, vectorModel: 'bge-base-zh-v1.5' },
]

const tabs = [
  { id: 'all', label: '全部', icon: Grid3X3 },
  { id: 'medical', label: '医学指南', icon: BookOpen },
  { id: 'other', label: '其他', icon: LayoutGrid },
  { id: 'document', label: '文书', icon: File },
]

function KnowledgeBasePage({ onNavigate }) {
  const [showAddModal, setShowAddModal] = useState(false)
  const [kbList, setKbList] = useState(knowledgeBases)

  const handleToggle = (id, enabled) => {
    console.log(`知识库 ${id} 切换为 ${enabled}`)
  }

  const handleCardClick = (kb) => {
    if (onNavigate) {
      onNavigate('detail', kb)
    }
  }

  const handleAddConfirm = (data) => {
    setShowAddModal(false)
    // 新增知识库
    const newKb = {
      id: kbList.length + 1,
      title: data.name,
      description: data.description,
      createdAt: new Date().toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\//g, '-'),
      docCount: 0,
      vectorModel: data.vectorModel || 'bge-base-zh-v1.5',
      kbTypes: data.kbTypes || ['database'],
      code: data.code,
      scope: data.scope,
    }
    setKbList([newKb, ...kbList])
    console.log('新增知识库:', newKb)
  }

  return (
    <div className={styles.container}>
      <Sidebar />

      <main className={styles.mainContent}>
        {/* 顶部栏 */}
        <header className={styles.topBar}>
          <h1 className={styles.pageTitle}>知识库管理</h1>
          <div className={styles.topBarRight}>
            <div className={styles.avatarCircle}></div>
            <span className={styles.publicLabel}>公用</span>
            <ChevronDown size={16} className={styles.dropdownIcon} />
          </div>
        </header>

        {/* 搜索和标签栏 */}
        <div className={styles.searchAndTabs}>
          <div className={styles.searchBar}>
            <Search size={16} className={styles.searchIcon} />
            <span className={styles.searchPlaceholder}>输入知识库名称进行搜索</span>
          </div>

          <div className={styles.tabRow}>
            <div className={styles.tabGroup}>
              {tabs.map((tab) => (
                <div
                  key={tab.id}
                  className={`${styles.tab} ${tab.id === 'all' ? styles.activeTab : ''}`}
                >
                  <tab.icon size={16} />
                  <span>{tab.label}</span>
                </div>
              ))}
            </div>

            <button className={styles.addButton} onClick={() => setShowAddModal(true)}>
              <Plus size={16} />
              <span>新增知识库</span>
            </button>
          </div>
        </div>

        {/* 卡片网格 */}
        <div className={styles.cardGrid}>
          {kbList.map((kb) => (
            <div key={kb.id} onClick={() => handleCardClick(kb)}>
              <KBCard
                title={kb.title}
                description={kb.description}
                createdAt={kb.createdAt}
                docCount={kb.docCount}
                enabled={true}
                onToggle={(enabled) => handleToggle(kb.id, enabled)}
              />
            </div>
          ))}
        </div>
      </main>

      {/* 新增知识库弹窗 */}
      <AddKnowledgeModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onConfirm={handleAddConfirm}
      />
    </div>
  )
}

export default KnowledgeBasePage