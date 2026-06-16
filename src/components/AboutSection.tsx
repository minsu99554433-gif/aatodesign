import { useState } from 'react';
import { ShieldCheck, Award, HeartHandshake, Box, Layers, Settings, Eye } from 'lucide-react';
import { motion } from 'motion/react';

export default function AboutSection() {
  const [activeTab, setActiveTab] = useState<'philosophy' | 'details' | 'materials'>('philosophy');

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
  };

  return (
    <section id="about" className="py-24 bg-stone-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-mono tracking-widest text-amber-800 bg-amber-50 px-3 py-1.5 rounded-full inline-block mb-3">
            ABOUT AATO DESIGN
          </span>
          <h2 className="text-3xl md:text-4xl font-sans font-medium tracking-tight text-stone-900">
            공간의 본질과 마감의 깊이에 집중하는<br />
            아토디자인의 세련됨
          </h2>
          <div className="w-12 h-[2px] bg-amber-800 mx-auto mt-6"></div>
        </div>

        {/* Dynamic Nav Tabs */}
        <div className="flex justify-center mb-12">
          <div className="bg-stone-200/60 p-1 rounded-xl flex space-x-1 max-w-lg w-full">
            <button
              onClick={() => setActiveTab('philosophy')}
              className={`flex-1 py-3 text-sm font-medium rounded-lg transition-all ${
                activeTab === 'philosophy'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              디자인 철학
            </button>
            <button
              onClick={() => setActiveTab('details')}
              className={`flex-1 py-3 text-sm font-medium rounded-lg transition-all ${
                activeTab === 'details'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              보이지 않는 디테일
            </button>
            <button
              onClick={() => setActiveTab('materials')}
              className={`flex-1 py-3 text-sm font-medium rounded-lg transition-all ${
                activeTab === 'materials'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              하이엔드 가공
            </button>
          </div>
        </div>

        {/* Tab contents */}
        {activeTab === 'philosophy' && (
          <motion.div
            key="philosophy"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"
          >
            <div className="lg:col-span-5 space-y-6">
              <h3 className="text-2xl md:text-3xl font-sans font-light tracking-tight text-stone-900 leading-tight">
                "유행을 좇는 인테리어가 아닌, <br />
                <span className="font-semibold text-amber-900">당신의 라이프스타일</span>을 조형합니다."
              </h3>
              <p className="text-stone-600 leading-relaxed text-[15px]">
                단순히 멋진 가구를 배치하고 예쁜 벽지를 고르는 것을 넘어, 아토디자인은 사용자 한 분 한 분이 머무는 공간에서의 공기, 소음 차페, 동선의 안전감, 손닿는 가구 패널의 부드러움과 같은 공간의 '본질'을 깊이 연구합니다.
              </p>
              <p className="text-stone-600 leading-relaxed text-[15px]">
                지나가는 유행에 흔들리지 않는 클래식하고 단단한 정밀 가공만을 약속드려, 5년, 10년이 흘러도 정제되고 변치 않는 아늑한 보금자리를 약속드립니다.
              </p>
              
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="p-4 bg-white rounded-xl border border-stone-200/50">
                  <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center text-amber-800 mb-2">
                    <ShieldCheck size={20} />
                  </div>
                  <h4 className="font-medium text-stone-900 text-sm">하자 제로 원칙</h4>
                  <p className="text-xs text-stone-500 mt-1">철밀한 기저 공사와 3D 사전 실측</p>
                </div>
                <div className="p-4 bg-white rounded-xl border border-stone-200/50">
                  <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center text-amber-800 mb-2">
                    <HeartHandshake size={20} />
                  </div>
                  <h4 className="font-medium text-stone-900 text-sm">평생 고객 소통</h4>
                  <p className="text-xs text-stone-500 mt-1">주치의 같은 디렉팅 피드백 관리</p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-7 relative">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl shadow-xl border border-stone-200">
                <img
                  src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=1200"
                  alt="AATO DESIGN philosophy"
                  className="w-full h-full object-cover select-none pointer-events-none"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-amber-900 text-amber-50 p-6 rounded-2xl shadow-lg hidden md:block max-w-xs">
                <p className="text-xs font-mono tracking-widest text-amber-300 uppercase mb-2">Philosophy</p>
                <p className="font-light text-sm leading-relaxed">
                  "보이지 않는 정교함을 쌓을 때 비로소 드러나는 공간의 품격이 있습니다."
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'details' && (
          <motion.div
            key="details"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            <motion.div variants={itemVariants} className="bg-white p-8 rounded-2xl border border-stone-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-amber-50 text-amber-900 rounded-xl flex items-center justify-center mb-6">
                <Settings size={24} />
              </div>
              <h3 className="text-lg font-medium text-stone-900 mb-3">
                명품 유럽 하드웨어 기본 적용
              </h3>
              <p className="text-stone-600 text-sm leading-relaxed mb-4">
                서랍을 밀 때의 부드러움, 문을 여닫을 때의 소음 제어를 위해 오스트리아 최고급 <strong>Blum(블룸)</strong> 레그라박스 및 가스켓 댐퍼 수입 힌지를 전가구에 표준 탑재합니다.
              </p>
              <p className="text-stone-500 text-xs">
                * 문이 처지거나 이음새가 벌어지는 현상을 완전히 방지합니다.
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="bg-white p-8 rounded-2xl border border-stone-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-amber-50 text-amber-900 rounded-xl flex items-center justify-center mb-6">
                <Layers size={24} />
              </div>
              <h3 className="text-lg font-medium text-stone-900 mb-3">
                수입 프리미엄 목질 자재 (Super E0)
              </h3>
              <p className="text-stone-600 text-sm leading-relaxed mb-4">
                가구용 코어보드 전체에 포름알데히드 방출량이 가장 우수한 최고 등급 <strong>Super E0 원목 보재</strong>와 친환경 수성 천연 본드를 고집하여, 가구를 들인 첫날에도 냄새가 전혀 나지 않습니다.
              </p>
              <p className="text-stone-500 text-xs">
                * 아동 및 피부 알레르기 환자가 있는 가정에 완벽히 안전합니다.
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="bg-white p-8 rounded-2xl border border-stone-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-amber-50 text-amber-900 rounded-xl flex items-center justify-center mb-6">
                <Eye size={24} />
              </div>
              <h3 className="text-lg font-medium text-stone-900 mb-3">
                무몰딩 1mm 초정밀 도장 마감
              </h3>
              <p className="text-stone-600 text-sm leading-relaxed mb-4">
                이음새와 걸레받이가 천장에 매립되어 시야가 막히지 않는 무몰딩 공법을 실현합니다. 수차례의 샌딩과 친환경 <strong>벤자민무어 Scuff-X 도장</strong>을 통해 내구성과 세련된 광택감을 확보합니다.
              </p>
              <p className="text-stone-500 text-xs">
                * 먼지가 타지 않는 특수 내오염 분사 가공을 기법에 얹힙니다.
              </p>
            </motion.div>
          </motion.div>
        )}

        {activeTab === 'materials' && (
          <motion.div
            key="materials"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"
          >
            <div className="lg:col-span-6 relative">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl shadow-xl border border-stone-200">
                <img
                  src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=1200"
                  alt="Premium hardware detail"
                  className="w-full h-full object-cover select-none pointer-events-none"
                />
              </div>
            </div>
            
            <div className="lg:col-span-6 space-y-6">
              <span className="text-xs font-mono text-amber-800 font-semibold tracking-wider block">PREMIUM MATERIALS EXPERT</span>
              <h3 className="text-2xl font-sans font-medium text-stone-900 tracking-tight">
                완벽한 마감 품질을 향한 타협 없는 추구
              </h3>
              
              <div className="space-y-4">
                <div className="flex space-x-4 items-start">
                  <div className="mt-1 w-6 h-6 rounded-full bg-amber-50 flex items-center justify-center text-amber-900 text-xs font-bold shrink-0">1</div>
                  <div>
                    <h4 className="text-sm font-semibold text-stone-900">레이저 수평 조율 및 정밀 수직 실측</h4>
                    <p className="text-xs text-stone-500 mt-1">콘크리트 뼈대의 미세한 비틀림을 1mm 크기 단위 정밀 수평 자로 측정하여 오차 없는 가구 핏을 제작합니다.</p>
                  </div>
                </div>

                <div className="flex space-x-4 items-start">
                  <div className="mt-1 w-6 h-6 rounded-full bg-amber-50 flex items-center justify-center text-amber-900 text-xs font-bold shrink-0">2</div>
                  <div>
                    <h4 className="text-sm font-semibold text-stone-900">이중 벽체 보강 시스템</h4>
                    <p className="text-xs text-stone-500 mt-1">대형 TV 매립이나 무지주 선반, 중량 욕실 대리석 마운트 시 한결같이 든든한 아연 도금 강판 보강 인프라를 매립합니다.</p>
                  </div>
                </div>

                <div className="flex space-x-4 items-start">
                  <div className="mt-1 w-6 h-6 rounded-full bg-amber-50 flex items-center justify-center text-amber-900 text-xs font-bold shrink-0">3</div>
                  <div>
                    <h4 className="text-sm font-semibold text-stone-900">이탈리아 최고급 광폭 오크 원목 바닥재</h4>
                    <p className="text-xs text-stone-500 mt-1">고온 다습한 한국식 고유의 온돌 난방 환경에 최적화하여 팽창이나 들뜸 변형이 없는 프리미엄 목질마루를 표준 채택합니다.</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

      </div>
    </section>
  );
}
