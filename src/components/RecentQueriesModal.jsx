import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import styles from './RecentQueriesModal.module.css'

function RecentQueriesModal({ isOpen, onClose, recentQueries }) {
  if (!isOpen) return null

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
        <div className={styles.dialogHeader}>
          <h3 className={styles.dialogTitle}>最近查询</h3>
          <X size={20} className={styles.closeIcon} onClick={onClose} />
        </div>
        <div className={styles.dialogBody}>
          <div className={styles.tableContainer}>
            <div className={styles.tableHeader}>
              <span>测试文本</span>
              <span className={styles.timeCol}>耗时(ms)</span>
              <span className={styles.dateCol}>时间</span>
            </div>
            {recentQueries.map((query) => (
              <div key={query.id} className={styles.tableRow}>
                <span className={styles.textCell}>{query.text}</span>
                <span className={styles.timeCol}>{query.time}</span>
                <span className={styles.dateCol}>{query.date}</span>
              </div>
            ))}
          </div>
          <div className={styles.pagination}>
            <button disabled><ChevronLeft size={14} /></button>
            <span className={styles.activePage}>1</span>
            <button disabled><ChevronRight size={14} /></button>
            <span className={styles.pageSizerText}>10 条/页</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RecentQueriesModal