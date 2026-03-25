import { BookOpen, Users, Target, Grid3X3, LayoutGrid, Bot, Sparkles, RefreshCcw, BarChart, Settings, Cpu, FileText, Network, Database, Activity } from 'lucide-react'
import styles from './Sidebar.module.css'

const navItems = [
  { icon: Users, label: '成员管理', id: 'members' },
  { icon: Target, label: '职位管理', id: 'positions' },
  { icon: BookOpen, label: '知识库管理', id: 'knowledge', active: true },
  { icon: Grid3X3, label: '提示词模板', id: 'prompts' },
  { icon: LayoutGrid, label: 'MCP广场', id: 'mcp' },
  { icon: Bot, label: '智能体管理', id: 'agents' },
  { icon: Sparkles, label: 'AI服务', id: 'ai-services' },
  { icon: RefreshCcw, label: '工作流', id: 'workflows' },
  { icon: BarChart, label: '统计分析', id: 'analytics' },
  { icon: Settings, label: '模型微调', id: 'finetune' },
  { icon: Cpu, label: '模型管理', id: 'models' },
  { icon: FileText, label: '模型部署中心', id: 'deploy' },
  { icon: Network, label: '网关', id: 'gateway' },
  { icon: Database, label: '资源配置', id: 'resources' },
  { icon: Activity, label: '消息负载监测', id: 'monitor' },
]

function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.logoArea}>
        <div className={styles.logoIcon}>
          <div className={styles.logoGradient}></div>
        </div>
        <div className={styles.logoText}>
          <span>HEREN</span>
          <span>MINDHUB</span>
        </div>
      </div>

      <nav className={styles.navList}>
        {navItems.map((item) => (
          <div
            key={item.id}
            className={`${styles.navItem} ${item.active ? styles.active : ''}`}
          >
            <item.icon
              size={18}
              className={styles.navIcon}
              style={{ color: item.active ? '#4D7CFE' : '#8C8CA1' }}
            />
            <span
              className={styles.navText}
              style={{ color: item.active ? '#4D7CFE' : '#8C8CA1', fontWeight: item.active ? 600 : 400 }}
            >
              {item.label}
            </span>
          </div>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar