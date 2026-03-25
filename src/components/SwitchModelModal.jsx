import { useState } from 'react'
import { Check } from 'lucide-react'
import styles from './SwitchModelModal.module.css'

const vectorModels = [
  { id: 1, name: 'bge-base-zh-v1.5', desc: '基础中文向量化模型' },
  { id: 2, name: 'bge-large-zh-v1.5', desc: '大型中文向量化模型' },
  { id: 3, name: 'bge-small-zh-v1.5', desc: '轻量中文向量化模型' },
  { id: 4, name: 'm3e-base', desc: '多语言向量化模型' },
]

function SwitchModelModal({ isOpen, onClose, onConfirm, currentModel }) {
  const [selected, setSelected] = useState(currentModel)

  if (!isOpen) return null

  const handleConfirm = () => {
    const model = vectorModels.find(m => m.name === selected)
    if (model) {
      onConfirm(model)
    }
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.dropdown} onClick={(e) => e.stopPropagation()}>
        {/* Dropdown Header */}
        <div className={styles.dropdownTitle}>
          <span>选择向量模型</span>
        </div>

        {/* Options */}
        {vectorModels.map((model) => (
          <div
            key={model.id}
            className={`${styles.option} ${selected === model.name ? styles.selected : ''}`}
            onClick={() => setSelected(model.name)}
          >
            <div className={styles.radio}>
              {selected === model.name && <Check size={12} />}
            </div>
            <div className={styles.optionContent}>
              <span className={styles.optionName}>{model.name}</span>
              <span className={styles.optionDesc}>{model.desc}</span>
            </div>
          </div>
        ))}

        {/* Dropdown Footer */}
        <div className={styles.dropdownFooter}>
          <button className={styles.cancelBtn} onClick={onClose}>取消</button>
          <button className={styles.confirmBtn} onClick={handleConfirm}>确定</button>
        </div>
      </div>
    </div>
  )
}

export default SwitchModelModal