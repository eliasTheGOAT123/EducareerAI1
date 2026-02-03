import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import NewsCard from './components/NewsCard';
import ArticleModal from './components/ArticleModal';
import ChatAssistant from './components/ChatAssistant';
import { fetchNewsArticles, fetchBreakingHeadlines } from './services/geminiService';
import { NewsArticle, Category } from './types';

const App: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<Category>('General');
  const [newsScope, setNewsScope] = useState<'local' | 'global'>('local');
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [headlines, setHeadlines] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  
  // Chat state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatContextArticle, setChatContextArticle] = useState<NewsArticle | null>(null);
  
  // Sidebar mobile toggle
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Initial load & Category/Scope change
  useEffect(() => {
    loadNews(activeCategory, newsScope);
  }, [activeCategory, newsScope]);

  // Load breaking headlines (fast model) on mount
  useEffect(() => {
    fetchBreakingHeadlines().then(setHeadlines);
  }, []);

  const loadNews = async (category: Category, scope: 'local' | 'global') => {
    setLoading(true);
    // Fetch 6 articles initially
    const news = await fetchNewsArticles(category, scope, 6);
    setArticles(news);
    setLoading(false);
  };

  const loadMoreNews = async () => {
    setLoadingMore(true);
    // Fetch 3 more
    const moreNews = await fetchNewsArticles(activeCategory, newsScope, 3);
    setArticles(prev => [...prev, ...moreNews]);
    setLoadingMore(false);
  };

  const handleReadMore = (article: NewsArticle) => {
    setSelectedArticle(article);
  };

  const handleAskAI = (article: NewsArticle) => {
    setSelectedArticle(null); // Close modal
    setChatContextArticle(article); // Set context
    setIsChatOpen(true); // Open chat
  };

  return (
    <div className="flex h-screen bg-gray-50 text-gray-800 font-sans overflow-hidden">
      
      <Sidebar 
        activeCategory={activeCategory} 
        onSelectCategory={setActiveCategory}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white p-4 flex items-center justify-between shadow-sm z-30">
          <button onClick={() => setSidebarOpen(true)} className="text-gray-600">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 className="text-xl font-black text-eldoria-700">Eldoria | إلدوريا</h1>
          <div className="w-8"></div> {/* Spacer */}
        </div>

        {/* Headlines Ticker (Low Latency) */}
        {headlines.length > 0 && (
          <div className="bg-eldoria-900 text-white text-sm py-2 overflow-hidden relative z-20 flex">
            {/* We duplicate the content to ensure seamless scrolling */}
            <div className="animate-marquee whitespace-nowrap flex min-w-full items-center shrink-0">
               <span className="font-bold text-eldoria-200 mx-4">عاجل:</span>
               {headlines.map((h, i) => (
                 <span key={`1-${i}`} className="mx-8 opacity-90">{h} •</span>
               ))}
            </div>
            <div className="animate-marquee whitespace-nowrap flex min-w-full items-center shrink-0">
               <span className="font-bold text-eldoria-200 mx-4">عاجل:</span>
               {headlines.map((h, i) => (
                 <span key={`2-${i}`} className="mx-8 opacity-90">{h} •</span>
               ))}
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8 scroll-smooth" id="scroll-container">
          <div className="max-w-7xl mx-auto">
            
            <header className="mb-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-3xl lg:text-4xl font-black text-gray-900 mb-2">
                    {activeCategory === 'General' ? 'أهم الأخبار' : `أخبار ${categoriesMap[activeCategory]}`}
                  </h2>
                  <p className="text-gray-500">تغطية خاصة للأحداث في {newsScope === 'local' ? 'الجزائر' : 'العالم'}</p>
                </div>
                
                {/* News Scope Toggle */}
                <div className="bg-white p-1 rounded-xl border border-gray-200 shadow-sm inline-flex self-start lg:self-end">
                   <button 
                     onClick={() => setNewsScope('local')}
                     className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                       newsScope === 'local' 
                         ? 'bg-eldoria-50 text-eldoria-700 shadow-sm ring-1 ring-eldoria-200' 
                         : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                     }`}
                   >
                     <span>🇩🇿</span>
                     <span>الجزائر</span>
                   </button>
                   <button 
                     onClick={() => setNewsScope('global')}
                     className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                       newsScope === 'global' 
                         ? 'bg-eldoria-50 text-eldoria-700 shadow-sm ring-1 ring-eldoria-200' 
                         : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                     }`}
                   >
                     <span>🌍</span>
                     <span>العالم</span>
                   </button>
                </div>
              </div>
              
              <div className="hidden sm:block text-left border-t border-gray-100 pt-2">
                <p className="text-sm font-bold text-eldoria-600">{new Date().toLocaleDateString('ar-DZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
            </header>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="bg-white rounded-2xl h-96 animate-pulse">
                    <div className="h-48 bg-gray-200 rounded-t-2xl"></div>
                    <div className="p-6 space-y-3">
                      <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded w-full"></div>
                      <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {articles.map(article => (
                  <NewsCard 
                    key={article.id} 
                    article={article} 
                    onReadMore={handleReadMore}
                  />
                ))}
              </div>
            )}

            {!loading && articles.length > 0 && (
              <div className="mt-12 mb-8 text-center">
                <button
                  onClick={loadMoreNews}
                  disabled={loadingMore}
                  className="bg-white border-2 border-eldoria-100 text-eldoria-700 hover:bg-eldoria-50 hover:border-eldoria-200 px-8 py-4 rounded-full font-bold text-lg transition-all disabled:opacity-50 shadow-sm"
                >
                  {loadingMore ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      جاري البحث عن المزيد...
                    </span>
                  ) : 'عرض المزيد من الأخبار'}
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modals & Overlays */}
      <ArticleModal 
        article={selectedArticle} 
        onClose={() => setSelectedArticle(null)}
        onAskAI={handleAskAI}
      />

      <ChatAssistant 
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        onOpen={() => setIsChatOpen(true)}
        contextArticle={chatContextArticle}
        clearContext={() => setChatContextArticle(null)}
      />
    </div>
  );
};

const categoriesMap: Record<string, string> = {
  'General': 'عامة',
  'Politics': 'السياسة',
  'Economy': 'الاقتصاد',
  'Sports': 'الرياضة',
  'Technology': 'التكنولوجيا',
  'Health': 'الصحة',
  'Culture': 'الثقافة'
};

export default App;