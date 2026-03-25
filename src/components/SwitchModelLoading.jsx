import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import styles from './SwitchModelLoading.module.css'

function SwitchModelLoading({ isOpen, targetModel, onComplete }) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (isOpen) {
      setProgress(0)
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval)
            setTimeout(() => {
              onComplete()
            }, 500)
            return 100
          }
          return prev + 5
        })
      }, 200)
      return () => clearInterval(interval)
    }
  }, [isOpen, onComplete])

  if (!isOpen) return null

  return (
    <div className={styles.overlay}>
      <div className={styles.loadingToast}>
        <Loader2 size={32} className={styles.spinner} />
        <span className={styles.title}>正在切换模型...</span>
        <span className={styles.desc}>切换至 {targetModel}，预计需要几分钟</span>
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: `${progress}%` }}></div>
        </div>
      </div>
    </div>
  )
}

export default SwitchModelLoading