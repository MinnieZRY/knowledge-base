import { File } from 'lucide-react'
import styles from './KBCard.module.css'

/**
 * 知识库卡片组件
 * @param {string} title - 知识库名称
 * @param {string} description - 描述文字
 * @param {string} createdAt - 创建时间
 * @param {number} docCount - 文档数量
 * @param {boolean} enabled - 是否启用
 * @param {function} onToggle - 切换开关回调
 */
function KBCard({
  title = '知识库名称',
  description = '',
  createdAt = '2025-06-10 03:35:28',
  docCount = 0,
  enabled = true,
  onToggle
}) {
  return (
    <div className={styles.card}>
      <div className={styles.cardTop}>
        <h3 className={styles.cardTitle}>{title}</h3>
        <div className={styles.cardCountBadge}>
          <File size={14} className={styles.countIcon} />
          <span className={styles.countText}>{docCount}</span>
        </div>
      </div>

      {description && (
        <p className={styles.cardDesc}>{description}</p>
      )}

      <div className={styles.cardBottom}>
        <span className={styles.cardDate}>创建：{createdAt}</span>
        <div
          className={`${styles.toggleBg} ${enabled ? styles.enabled : ''}`}
          onClick={() => onToggle && onToggle(!enabled)}
        >
          <div className={styles.toggleDot}></div>
        </div>
      </div>
    </div>
  )
}

export default KBCard