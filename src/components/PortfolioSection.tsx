import { useState } from 'react';
import { PORTFOLIO_ITEMS } from '../data';
import { PortfolioItem } from '../types';
import { X, ZoomIn, Maximize, Ruler, Milestone, Calendar, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PortfolioSection() {
  const [filter, setFilter] = useState<'all' | 'residential' | 'commercial'>('all');
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState<number>(0);

  const filteredItems = PORTFOLIO_ITEMS.filter((item) => {
    if (filter === 'all') return true;
    return item.category === filter;
  });

  const openModal = (item: PortfolioItem) => {
    setSelectedItem(item);
    setActiveImageIdx(0);
  };

  const closeModal = () => {
    setSelectedItem(null);
  };

  return (
    <section id="portfolio" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-mono tracking-widest text-amber-800 bg-amber-50 px-3 py-1.5 rounded-full inline-block mb-3">
            PORTFOLIO
          </span>
          <h2 className="text-3xl md:text-5xl font-sans font-light tracking-tight text-stone-900 leading-tight">
            내일의 일상을 바꾸는<br />
            <span className="font-semibold text-stone-950">AATO 대표 시공 사례</span>
          </h2>
          <p className="text-stone-500 mt-4 text-[15px]">
            정밀한 설계 도면 검토부터 이음새 마감 1mm 단위 시뮬레이션 끝에 탄생한 격조 높은 완공 현장입니다.
          </p>
          <div className="w-12 h-[2px] bg-amber-800 mx-auto mt-6"></div>
        </div>

        {/* Category Filters Switches */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex rounded-full bg-stone-100 p-1 border border-stone-200">
            {(['all', 'residential', 'commercial'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`py-2 px-6 rounded-full text-xs font-medium uppercase tracking-wider transition-all duration-300 ${
                  filter === cat
                    ? 'bg-stone-900 text-amber-50 shadow-md'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                {cat === 'all' && '전체 보기'}
                {cat === 'residential' && 'RESDENTIAL (주거)'}
                {cat === 'commercial' && 'COMMERCIAL (상업)'}
              </button>
            ))}
          </div>
        </div>

        {/* Portfolio Grids */}
        <motion.div 
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4 }}
                key={item.id}
                className="group relative cursor-pointer overflow-hidden rounded-2xl bg-stone-50 border border-stone-200/60 shadow-sm flex flex-col justify-between"
                onClick={() => openModal(item)}
              >
                {/* Visual Image container with overlay on hover */}
                <div className="relative aspect-[3/2] overflow-hidden bg-stone-200">
                  <img
                    src={item.images[0]}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 select-none pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-stone-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <div className="p-3 bg-white/90 backdrop-blur-sm rounded-full text-stone-900 shadow-lg transform translate-y-3 group-hover:translate-y-0 transition-transform duration-300">
                      <Maximize size={18} />
                    </div>
                  </div>
                  <div className="absolute top-4 left-4 bg-stone-900/90 backdrop-blur-sm text-stone-100 text-[10px] uppercase font-semibold tracking-wider py-1 px-2.5 rounded-full">
                    {item.category === 'residential' ? 'Residential' : 'Commercial'}
                  </div>
                </div>

                {/* Information block */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-mono text-stone-400 block mb-1">
                      {item.location.split(' ')[1] || '서울'} | {item.size}평
                    </span>
                    <h3 className="text-lg font-medium text-stone-900 group-hover:text-amber-800 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-stone-500 text-xs mt-2 line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {item.tags.slice(0, 3).map((tag, idx) => (
                      <span
                        key={idx}
                        className="bg-stone-100 text-stone-600 text-[10px] py-0.5 px-2 rounded-md"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Detailed Modal Overlay */}
        <AnimatePresence>
          {selectedItem && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 backdrop-blur-md p-4 md:p-6 sm:p-2 overflow-y-auto"
            >
              {/* Click outside container backdrop closes modal */}
              <div className="absolute inset-0" onClick={closeModal}></div>

              {/* Modal Body */}
              <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 50, scale: 0.95 }}
                transition={{ type: 'spring', damping: 25, stiffness: 180 }}
                className="relative bg-stone-50 rounded-2xl w-full max-w-5xl shadow-2xl overflow-hidden border border-stone-800 flex flex-col lg:flex-row max-h-[90vh] lg:max-h-[85vh] z-10"
              >
                
                {/* Close Button */}
                <button
                  onClick={closeModal}
                  className="absolute top-4 right-4 z-20 p-2 bg-white/80 hover:bg-white backdrop-blur-sm rounded-full text-stone-800 hover:text-stone-950 transition-colors border border-stone-200/50 shadow"
                >
                  <X size={20} />
                </button>

                {/* Left side: Premium Images & Switcher */}
                <div className="lg:w-3/5 bg-stone-900 flex flex-col justify-between overflow-hidden relative">
                  <div className="flex-1 flex items-center justify-center relative min-h-[250px] sm:min-h-[350px] lg:min-h-0 bg-stone-950">
                    <img
                      src={selectedItem.images[activeImageIdx]}
                      alt={selectedItem.title}
                      className="w-full h-full object-cover select-none pointer-events-none"
                    />
                    
                    {/* Floating location and title */}
                    <div className="absolute bottom-4 left-4 bg-stone-950/70 backdrop-blur-sm py-1.5 px-3 rounded-lg text-amber-50 text-[11px] font-mono">
                      현장뷰 {activeImageIdx + 1} / {selectedItem.images.length}
                    </div>
                  </div>

                  {/* Horizontal Image Selector Thumbnails */}
                  <div className="p-4 bg-stone-950/40 backdrop-blur-md scrollbar-none flex space-x-2 border-t border-stone-800 shrink-0">
                    {selectedItem.images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveImageIdx(idx)}
                        className={`w-20 aspect-[3/2] rounded-lg overflow-hidden border-2 transition-all ${
                          activeImageIdx === idx ? 'border-amber-800 scale-95 shadow' : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Right side: Detailed Spec specifications details */}
                <div className="lg:w-2/5 p-8 md:p-10 overflow-y-auto bg-white flex flex-col justify-between max-h-[50vh] lg:max-h-none">
                  <div>
                    {/* category badge */}
                    <span className="text-[10px] font-mono tracking-widest text-amber-800 font-semibold block uppercase mb-2">
                      {selectedItem.category === 'residential' ? 'Residential Project' : 'Commercial Project'}
                    </span>
                    <h3 className="text-2xl font-sans font-medium text-stone-950 tracking-tight leading-snug">
                      {selectedItem.title}
                    </h3>
                    <p className="text-xs text-stone-400 mt-1 font-mono">{selectedItem.location}</p>

                    <div className="w-8 h-[1px] bg-stone-300 my-5"></div>

                    {/* Simple summary cards */}
                    <div className="grid grid-cols-3 gap-3 mb-6 bg-stone-50 p-4 rounded-xl border border-stone-200">
                      <div className="text-center">
                        <div className="text-stone-400 text-[10px] font-medium flex items-center justify-center gap-1">
                          <Ruler size={12} className="text-stone-500" /> 평수
                        </div>
                        <p className="text-sm font-semibold text-stone-800 mt-1">{selectedItem.size}평</p>
                        <span className="text-[10px] text-stone-400 block font-mono">({Math.round(selectedItem.size * 3.30578)}㎡)</span>
                      </div>
                      <div className="text-center border-x border-stone-200">
                        <div className="text-stone-400 text-[10px] font-medium flex items-center justify-center gap-1">
                          <Calendar size={12} className="text-stone-500" /> 공기
                        </div>
                        <p className="text-sm font-semibold text-stone-800 mt-1 leading-normal">{selectedItem.period}</p>
                      </div>
                      <div className="text-center">
                        <div className="text-stone-400 text-[10px] font-medium flex items-center justify-center gap-1">
                          <Milestone size={12} className="text-stone-500" /> 카테고리
                        </div>
                        <p className="text-[11px] font-semibold text-stone-800 mt-1 truncate uppercase">{selectedItem.category}</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h4 className="text-xs font-mono font-bold text-stone-800 flex items-center gap-1 bg-stone-100 py-1 px-2 rounded w-fit mb-1.5 uppercase">
                          Concept
                        </h4>
                        <p className="text-xs text-stone-600 leading-relaxed font-light">
                          {selectedItem.concept}
                        </p>
                      </div>

                      <div>
                        <h4 className="text-xs font-mono font-bold text-stone-800 flex items-center gap-1 bg-stone-100 py-1 px-2 rounded w-fit mb-1.5 uppercase">
                          Project Description
                        </h4>
                        <p className="text-xs text-stone-600 leading-relaxed font-light">
                          {selectedItem.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Hardware & materials specifications */}
                  <div className="mt-8 pt-6 border-t border-stone-100">
                    <h4 className="text-xs font-mono tracking-wider font-semibold text-stone-500 uppercase mb-3 flex items-center gap-1.5">
                      <Cpu size={14} className="text-amber-800" /> 아토 하이엔드 자재 스펙
                    </h4>
                    
                    <div className="grid grid-cols-1 gap-2.5">
                      <div className="bg-stone-50 p-2.5 rounded-lg border border-stone-100 text-[11px]">
                        <span className="text-stone-400 font-medium block">명품 피팅 하드웨어</span>
                        <p className="text-stone-700 font-sans mt-0.5">{selectedItem.details.hardware}</p>
                      </div>
                      <div className="bg-stone-50 p-2.5 rounded-lg border border-stone-100 text-[11px]">
                        <span className="text-stone-400 font-medium block">바닥 마감재</span>
                        <p className="text-stone-700 font-sans mt-0.5">{selectedItem.details.floor}</p>
                      </div>
                      <div className="bg-stone-50 p-2.5 rounded-lg border border-stone-100 text-[11px]">
                        <span className="text-stone-400 font-medium block">벽면 마무리 공법</span>
                        <p className="text-stone-700 font-sans mt-0.5">{selectedItem.details.walls}</p>
                      </div>
                      <div className="bg-stone-50 p-2.5 rounded-lg border border-stone-100 text-[11px]">
                        <span className="text-stone-400 font-medium block">조명 디렉션</span>
                        <p className="text-stone-700 font-sans mt-0.5">{selectedItem.details.lighting}</p>
                      </div>
                    </div>
                  </div>

                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}
