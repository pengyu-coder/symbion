import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [language, setLanguage] = useState('zh')
  const [searchTerm, setSearchTerm] = useState('')
  const [species, setSpecies] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedSpecies, setSelectedSpecies] = useState(null)

  const translations = {
    zh: {
      title: 'Symbion',
      subtitle: '探索地球上每一个生命',
      search: '搜索物种名称、学名...',
      kingdom: '界',
      animal: '动物界',
      plant: '植物界',
      fungi: '真菌界',
      details: '物种详情',
      scientificName: '学名',
      commonName: '中文名',
      englishName: '英文名',
      classification: '分类信息',
      description: '描述',
      loading: '加载中...',
      noResults: '未找到相关物种',
    },
    en: {
      title: 'Symbion',
      subtitle: 'Explore Every Life on Earth',
      search: 'Search species name, scientific name...',
      kingdom: 'Kingdom',
      animal: 'Animalia',
      plant: 'Plantae',
      fungi: 'Fungi',
      details: 'Species Details',
      scientificName: 'Scientific Name',
      commonName: 'Common Name',
      englishName: 'English Name',
      classification: 'Classification',
      description: 'Description',
      loading: 'Loading...',
      noResults: 'No species found',
    }
  }

  const t = translations[language]

  const searchSpecies = async (keyword) => {
    setLoading(true)
    try {
      const response = await fetch(`http://localhost:8000/api/species?q=${keyword}&language=${language}`)
      const data = await response.json()
      setSpecies(data.data || [])
    } catch (error) {
      console.error('Search error:', error)
      setSpecies([])
    }
    setLoading(false)
  }

  useEffect(() => {
    searchSpecies('')
  }, [language])

  const handleSearch = (e) => {
    const value = e.target.value
    setSearchTerm(value)
    searchSpecies(value)
  }

  const getFieldValue = (field, fallback = '-') => {
    if (!field) return fallback
    return field
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <span className="logo-icon">🌿</span>
            <h1>{t.title}</h1>
          </div>
          <button 
            className="lang-switch"
            onClick={() => setLanguage(language === 'zh' ? 'en' : 'zh')}
          >
            {language === 'zh' ? 'EN' : '中文'}
          </button>
        </div>
      </header>

      <main className="main">
        <section className="hero-section">
          <h2>{t.subtitle}</h2>
          <div className="search-box">
            <input
              type="text"
              placeholder={t.search}
              value={searchTerm}
              onChange={handleSearch}
              className="search-input"
            />
          </div>
        </section>

        <section className="results-section">
          {loading ? (
            <div className="loading">{t.loading}</div>
          ) : species.length === 0 ? (
            <div className="no-results">{t.noResults}</div>
          ) : (
            <div className="species-grid">
              {species.map((item) => (
                <div 
                  key={item.id} 
                  className="species-card"
                  onClick={() => setSelectedSpecies(item)}
                >
                  <div className="species-header">
                    <span className="kingdom-badge">{item.kingdom}</span>
                  </div>
                  <h3 className="species-name">
                    {language === 'zh' ? getFieldValue(item.common_name) : getFieldValue(item.english_name)}
                  </h3>
                  <p className="species-scientific">{item.scientific_name}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {selectedSpecies && (
          <div className="modal-overlay" onClick={() => setSelectedSpecies(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setSelectedSpecies(null)}>×</button>
              <h2>{t.details}</h2>
              
              <div className="detail-section">
                <div className="detail-row">
                  <span className="label">{t.scientificName}:</span>
                  <span className="value scientific">{selectedSpecies.scientific_name}</span>
                </div>
                <div className="detail-row">
                  <span className="label">{t.commonName}:</span>
                  <span className="value">{selectedSpecies.common_name}</span>
                </div>
                <div className="detail-row">
                  <span className="label">{t.englishName}:</span>
                  <span className="value">{selectedSpecies.english_name}</span>
                </div>
              </div>

              <div className="detail-section">
                <h3>{t.classification}</h3>
                <div className="taxonomy">
                  <div className="taxon"><span className="taxon-label">界:</span> {selectedSpecies.kingdom}</div>
                  <div className="taxon"><span className="taxon-label">门:</span> {selectedSpecies.phylum}</div>
                  <div className="taxon"><span className="taxon-label">纲:</span> {selectedSpecies.class}</div>
                  <div className="taxon"><span className="taxon-label">目:</span> {selectedSpecies.order}</div>
                  <div className="taxon"><span className="taxon-label">科:</span> {selectedSpecies.family}</div>
                  <div className="taxon"><span className="taxon-label">属:</span> {selectedSpecies.genus}</div>
                </div>
              </div>

              <div className="detail-section">
                <h3>{t.description}</h3>
                <p className="description">{selectedSpecies.description}</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default App