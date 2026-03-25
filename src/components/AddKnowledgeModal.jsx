import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import styles from './AddKnowledgeModal.module.css'

const vectorModels = [
  { id: 1, name: 'bge-base-zh-v1.5', desc: '基础中文向量化模型' },
  { id: 2, name: 'bge-large-zh-v1.5', desc: '大型中文向量化模型' },
  { id: 3, name: 'bge-small-zh-v1.5', desc: '轻量中文向量化模型' },
  { id: 4, name: 'm3e-base', desc: '多语言向量化模型' },
]

const rerankModels = [
  { id: 1, name: 'bge-reranker-base', desc: '基础重排模型' },
  { id: 2, name: 'bge-reranker-large', desc: '大型重排模型' },
  { id: 3, name: 'bge-reranker-v2-mini-m3', desc: '轻量重排模型' },
]

function AddKnowledgeModal({ isOpen, onClose, onConfirm, editData }) {
  const isEdit = !!editData

  // 表单状态
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    scope: '', // 使用范围：公有、私有
    kbTypes: ['database'], // 知识库类型：database-关系数据库, vector-向量库, kg-知识图谱
    type: '', // 类型：文书、门诊、住院等
    vectorModel: 'bge-base-zh-v1.5',
    rerankModel: 'bge-reranker-base',
    enableVisualModel: false,
    visualModel: '',
  })

  // 记录原始向量模型（用于判断是否修改）
  const [originalVectorModel, setOriginalVectorModel] = useState('')

  // 判断是否同时选择了向量库和知识图谱
  const showRerankModel = formData.kbTypes.includes('vector') && formData.kbTypes.includes('kg')
  // 判断是否选择了向量库或知识图谱（非关系数据库）
  const isVectorOrKg = formData.kbTypes.includes('vector') || formData.kbTypes.includes('kg')

  // 处理知识库类型变化
  const handleKbTypeChange = (type) => {
    setFormData(prev => {
      let newTypes = [...prev.kbTypes]
      if (type === 'database') {
        // 选择关系数据库时，清除其他类型
        newTypes = newTypes.includes('database')
          ? newTypes.filter(t => t === 'database')
          : ['database']
      } else {
        // 选择向量库或知识图谱时，清除关系数据库
        if (newTypes.includes('database')) {
          newTypes = newTypes.filter(t => t !== 'database')
        }
        // 切换当前类型
        if (newTypes.includes(type)) {
          newTypes = newTypes.filter(t => t !== type)
        } else {
          newTypes.push(type)
        }
      }
      // 至少保留一个选项
      if (newTypes.length === 0) {
        newTypes = ['database']
      }
      return { ...prev, kbTypes: newTypes }
    })
  }

  // 切换模型相关状态
  const [showSwitchLoading, setShowSwitchLoading] = useState(false)
  const [showSwitchComplete, setShowSwitchComplete] = useState(false)

  useEffect(() => {
    if (isOpen) {
      if (isEdit && editData) {
        // 编辑模式：填充现有数据
        setFormData({
          name: editData.title || '',
          code: editData.code || '',
          description: editData.description || '',
          scope: editData.scope || '',
          kbTypes: editData.kbTypes || ['database'],
          type: editData.type || '',
          vectorModel: editData.vectorModel || 'bge-base-zh-v1.5',
          rerankModel: editData.rerankModel || 'bge-reranker-base',
          enableVisualModel: editData.enableVisualModel || false,
          visualModel: editData.visualModel || '',
        })
        setOriginalVectorModel(editData.vectorModel || 'bge-base-zh-v1.5')
      } else {
        // 新增模式：重置表单
        setFormData({
          name: '',
          code: '',
          description: '',
          scope: '',
          kbTypes: ['database'],
          type: '',
          vectorModel: 'bge-base-zh-v1.5',
          rerankModel: 'bge-reranker-base',
          enableVisualModel: false,
          visualModel: '',
        })
        setOriginalVectorModel('')
      }
      // 重置提示状态
      setShowSwitchLoading(false)
      setShowSwitchComplete(false)
    }
  }, [isOpen, isEdit, editData])

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleConfirm = () => {
    // 必填验证
    if (!formData.name.trim()) {
      alert('请输入知识库名称')
      return
    }
    if (!formData.code.trim()) {
      alert('请输入知识库编码')
      return
    }
    if (!formData.scope) {
      alert('请选择使用范围')
      return
    }

    // 知识库类型必填
    if (!formData.kbTypes || formData.kbTypes.length === 0) {
      alert('请选择知识库类型')
      return
    }

    // 向量库或知识图谱时，向量模型必填
    if (isVectorOrKg && !formData.vectorModel) {
      alert('请选择向量模型')
      return
    }

    // 同时选择向量库和知识图谱时，重排模型必填
    if (showRerankModel && !formData.rerankModel) {
      alert('请选择重排模型')
      return
    }

    // 判断是否修改了向量模型或重排模型
    const vectorModelChanged = formData.vectorModel !== originalVectorModel
    const rerankModelChanged = formData.rerankModel !== (editData?.rerankModel || 'bge-reranker-base')
    const modelChanged = vectorModelChanged || rerankModelChanged

    if (modelChanged && isEdit) {
      // 如果修改了向量模型或查询方法且是编辑模式，显示切换中提示
      setShowSwitchLoading(true)
      // 模拟切换过程（2秒后完成）
      setTimeout(() => {
        setShowSwitchLoading(false)
        setShowSwitchComplete(true)
        // 1秒后关闭完成提示并关闭弹窗
        setTimeout(() => {
          setShowSwitchComplete(false)
          onConfirm({ ...formData, modelChanged: true })
        }, 1000)
      }, 2000)
    } else {
      // 没修改向量模型或新增模式，直接提示成功
      onConfirm({ ...formData, modelChanged: false })
    }
  }

  if (!isOpen) return null

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
        {/* Dialog Header */}
        <div className={styles.dialogHeader}>
          <h2 className={styles.dialogTitle}>{isEdit ? '编辑知识库' : '新增知识库'}</h2>
          <X size={20} className={styles.closeIcon} onClick={onClose} />
        </div>

        {/* Dialog Body */}
        <div className={styles.dialogBody}>
          {/* 知识库名称 */}
          <div className={styles.formRow}>
            <label className={styles.label}>知识库名称</label>
            <input
              type="text"
              className={styles.input}
              placeholder="请输入知识库名称"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
            />
          </div>

          {/* 知识库编码 */}
          <div className={styles.formRow}>
            <label className={styles.label}>知识库编码</label>
            <input
              type="text"
              className={styles.input}
              placeholder="请输入知识库编码"
              value={formData.code}
              onChange={(e) => handleInputChange('code', e.target.value)}
            />
          </div>

          {/* 描述 */}
          <div className={styles.formRow}>
            <label className={styles.label}>描述</label>
            <textarea
              className={styles.textarea}
              placeholder="请输入描述"
              rows={3}
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
            />
          </div>

          {/* 使用范围 */}
          <div className={styles.formRow}>
            <label className={styles.label}>
              使用范围
              <span className={styles.required}>*</span>
            </label>
            <select
              className={styles.selectInput}
              value={formData.scope}
              onChange={(e) => handleInputChange('scope', e.target.value)}
            >
              <option value="">请选择使用范围</option>
              <option value="公有">公有</option>
              <option value="私有">私有</option>
            </select>
          </div>

          {/* 知识库类型 */}
          <div className={styles.formRow}>
            <label className={styles.label}>
              知识库类型
              <span className={styles.required}>*</span>
            </label>
            <div className={styles.checkboxGroup}>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={formData.kbTypes.includes('database')}
                  onChange={() => !isEdit && handleKbTypeChange('database')}
                  disabled={isEdit}
                />
                <span>关系数据库</span>
              </label>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={formData.kbTypes.includes('vector')}
                  onChange={() => !isEdit && handleKbTypeChange('vector')}
                  disabled={isEdit}
                />
                <span>向量库</span>
              </label>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={formData.kbTypes.includes('kg')}
                  onChange={() => !isEdit && handleKbTypeChange('kg')}
                  disabled={isEdit}
                />
                <span>知识图谱</span>
              </label>
            </div>
          </div>

          {/* 向量模型 - 向量库或知识图谱时显示 */}
          {isVectorOrKg && (
            <div className={styles.formRow}>
              <label className={styles.label}>向量模型</label>
              <select
                className={styles.selectInput}
                value={formData.vectorModel}
                onChange={(e) => handleInputChange('vectorModel', e.target.value)}
              >
                {vectorModels.map((model) => (
                  <option key={model.id} value={model.name}>
                    {model.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* 重排模型 - 同时选择向量库和知识图谱时显示 */}
          {showRerankModel && (
            <div className={styles.formRow}>
              <label className={styles.label}>
                重排模型
                <span className={styles.required}>*</span>
              </label>
              <select
                className={styles.selectInput}
                value={formData.rerankModel}
                onChange={(e) => handleInputChange('rerankModel', e.target.value)}
              >
                {rerankModels.map((model) => (
                  <option key={model.id} value={model.name}>
                    {model.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* 启动视觉模型 - 向量库或知识图谱时显示 */}
          {isVectorOrKg && (
            <div className={styles.formRow}>
              <label className={styles.label}>启动视觉模型</label>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={formData.enableVisualModel}
                  onChange={(e) => handleInputChange('enableVisualModel', e.target.checked)}
                />
                <span>启用</span>
              </label>
            </div>
          )}

          {/* 视觉模型 - 启动时显示 */}
          {formData.enableVisualModel && isVectorOrKg && (
            <div className={styles.formRow}>
              <label className={styles.label}>视觉模型</label>
              <select
                className={styles.selectInput}
                value={formData.visualModel}
                onChange={(e) => handleInputChange('visualModel', e.target.value)}
              >
                <option value="">请选择视觉模型</option>
                <option value="qwen-vl-plus">qwen-vl-plus</option>
                <option value="qwen2-vl-72b">qwen2-vl-72b</option>
                <option value="glm-4v">glm-4v</option>
              </select>
            </div>
          )}

          {/* 分类 */}
          <div className={styles.formRow}>
            <label className={styles.label}>分类</label>
            <select
              className={styles.selectInput}
              value={formData.type}
              onChange={(e) => handleInputChange('type', e.target.value)}
            >
              <option value="">请选择分类</option>
              <option value="文书">文书</option>
              <option value="门诊">门诊</option>
              <option value="住院">住院</option>
            </select>
          </div>
        </div>

        {/* Dialog Footer */}
        <div className={styles.dialogFooter}>
          <button className={styles.cancelBtn} onClick={onClose}>取消</button>
          <button className={styles.confirmBtn} onClick={handleConfirm}>确定</button>
        </div>

        {/* 切换向量模型中提示 */}
        {showSwitchLoading && (
          <div className={styles.loadingOverlay}>
            <div className={styles.loadingBox}>
              <div className={styles.loadingSpinner}></div>
              <span className={styles.loadingText}>正在切换模型...</span>
            </div>
          </div>
        )}

        {/* 切换完成提示 */}
        {showSwitchComplete && (
          <div className={styles.completeOverlay}>
            <div className={styles.completeBox}>
              <span className={styles.completeIcon}>✓</span>
              <span className={styles.completeText}>切换完成</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AddKnowledgeModal