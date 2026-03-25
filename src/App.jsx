import { useState } from 'react'
import KnowledgeBasePage from './pages/KnowledgeBasePage'
import KnowledgeDetailPage from './pages/KnowledgeDetailPage'
import KnowledgeSettingsPage from './pages/KnowledgeSettingsPage'
import './App.css'

function App() {
  const [currentPage, setCurrentPage] = useState('list')
  const [currentKnowledgeBase, setCurrentKnowledgeBase] = useState(null)

  const handleNavigate = (page, knowledgeBase) => {
    setCurrentPage(page)
    setCurrentKnowledgeBase(knowledgeBase)
  }

  switch (currentPage) {
    case 'detail':
      return (
        <KnowledgeDetailPage
          knowledgeBase={currentKnowledgeBase}
          onNavigate={handleNavigate}
        />
      )
    case 'settings':
      return (
        <KnowledgeSettingsPage
          knowledgeBase={currentKnowledgeBase}
          onNavigate={handleNavigate}
        />
      )
    case 'list':
    default:
      return (
        <KnowledgeBasePage
          onNavigate={handleNavigate}
        />
      )
  }
}

export default App