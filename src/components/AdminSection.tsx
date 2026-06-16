import { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, getDocs, doc, updateDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { Reservation } from '../types';
import { Calendar as CalendarIcon, List, Users, Clock, CheckCircle, TrendingUp, ChevronLeft, ChevronRight, MessageSquare, Phone, MapPin, User, Trash, Sparkles, Filter, ShieldAlert, ArrowRight, CornerDownRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdminSectionProps {
  user: any;
}

interface AlimTalkLog {
  id: string;
  time: string;
  clientName: string;
  phone: string;
  message: string;
  type: 'confirm' | 'ongoing' | 'complete';
}

export default function AdminSection({ user }: AdminSectionProps) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'list' | 'calendar'>('list');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchText, setSearchText] = useState<string>('');

  // Calendar State
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 5, 1)); // Bootstrapping into June 2026 (matching mockup time)
  const [selectedRes, setSelectedRes] = useState<Reservation | null>(null);

  // Simulated Kakao AlimTalk Log State
  const [alimLogs, setAlimLogs] = useState<AlimTalkLog[]>([]);
  const [activeAlimNotification, setActiveAlimNotification] = useState<AlimTalkLog | null>(null);

  useEffect(() => {
    setLoading(true);
    const colRef = collection(db, 'reservations');

    const unsubscribe = onSnapshot(colRef, (snapshot) => {
      const docs: Reservation[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        docs.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
        } as Reservation);
      });
      docs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      setReservations(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'reservations');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Total Metric Counters
  const countPending = reservations.filter(r => r.status === 'pending').length;
  const countConfirmed = reservations.filter(r => r.status === 'confirmed').length;
  const countOngoing = reservations.filter(r => r.status === 'ongoing').length;
  const countCompleted = reservations.filter(r => r.status === 'completed').length;

  // Edit status workflow step-by-step
  const handleUpdateStatus = async (id: string, newStatus: 'pending' | 'confirmed' | 'ongoing' | 'completed') => {
    try {
      const docRef = doc(db, 'reservations', id);
      await updateDoc(docRef, {
        status: newStatus,
        updatedAt: new Date()
      });

      // Find reservation details
      const item = reservations.find(r => r.id === id);
      if (!item) return;

      // Trigger Simulated Kakao AlimTalk on status progression
      let msg = '';
      let logType: 'confirm' | 'ongoing' | 'complete' = 'confirm';

      if (newStatus === 'confirmed') {
        logType = 'confirm';
        msg = `[AATO DESIGN] 상담 예약 확정 안내\n\n안녕하세요, ${item.clientName} 고객님!\n\n아토디자인에 보내주신 소중한 공간 실측 및 인테리어 상담 예약이 확정되었습니다.\n\n- 실측 예정지: ${item.address}\n- 희망 방문일시: ${item.visitDate} / ${item.visitTime}\n- 자재 컨설팅: Blum/히든도어 명품 사양 표준 등\n\n약속 일시에 담당 수석 소장과 현장 디자이너가 주소지를 내방하여 3D 시뮬레이션 및 마감 견적 분석을 기획해 드리겠습니다. 현장에 머물며 점검해 드릴 준비를 마치겠습니다. 감사합니다.`;
      } else if (newStatus === 'ongoing') {
        logType = 'ongoing';
        msg = `[AATO DESIGN] 실시간 시공 공정 개시 안내\n\n안녕하세요, ${item.clientName} 고객님!\n\n아토디자인 수석 디자인 팀입니다. 조율된 도면 설계에 의거하여 금일부로 공간 실정 시공(철거 및 인프라 매설 개문)이 정식 추진됩니다.\n\n- 대상 현장: ${item.address}\n- 예상 완공일: 밀착 감리 후 차주 별도 안내\n\n완성 높은 무몰딩 명품 피팅 실현을 위해, 전 공정 소소한 모서리와 틈새까지 정밀 감리가 진행됩니다. 공사 진행 현황은 아토 웹사이트에서도 확인 가능합니다.`;
      } else if (newStatus === 'completed') {
        logType = 'complete';
        msg = `[AATO DESIGN] 완공 및 최종 마감 서명 안내\n\n안녕하세요, ${item.clientName} 고객님!\n\n신청하신 ${item.address} 현장의 프리미엄 리모델링 시공 공정이 정밀 감리 승인 하에 전면 '완료' 완료되었습니다.\n\n- 시공 현장: ${item.address}\n- 마감 스펙: Super E0 스펙 코어 및 무몰딩 도장 벤자민무어 완공\n\n금일 중 완료 서명 수속을 위해 실측 보고서가 발부됩니다. 아토디자인을 신뢰하고 품격 높은 공간을 맡겨주셔서 머리 숙여 감사드립니다.`;
      }

      if (msg) {
        const newLog: AlimTalkLog = {
          id: `log-${Date.now()}`,
          time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          clientName: item.clientName,
          phone: item.clientPhone,
          message: msg,
          type: logType
        };
        setAlimLogs(prev => [newLog, ...prev]);
        setActiveAlimNotification(newLog);

        // Auto collapse popup after 5 seconds
        setTimeout(() => {
          setActiveAlimNotification(prev => (prev?.id === newLog.id ? null : prev));
        }, 6000);
      }

      // Sync Selected Reservation Detail Modal if open
      if (selectedRes && selectedRes.id === id) {
        setSelectedRes(prev => prev ? { ...prev, status: newStatus } : null);
      }

    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reservations/${id}`);
      alert('상태 업데이트 실패: ' + (error instanceof Error ? error.message : String(error)));
    }
  };

  // Delete Reservation (for database cleanup)
  const handleDeleteReservation = async (id: string) => {
    if (!window.confirm('이 예약을 강제로 삭제 처리하겠습니까? 이 동작은 되돌릴 수 없습니다.')) return;
    try {
      await deleteDoc(doc(db, 'reservations', id));
      if (selectedRes?.id === id) setSelectedRes(null);
      alert('예약이 성공적으로 삭제되었습니다.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reservations/${id}`);
      alert('삭제 실패: ' + (error instanceof Error ? error.message : String(error)));
    }
  };

  // Filter Reservation lists
  const filteredReservations = reservations.filter(r => {
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchesSearch = 
      r.clientName.toLowerCase().includes(searchText.toLowerCase()) ||
      r.clientPhone.includes(searchText) ||
      r.address.toLowerCase().includes(searchText.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Calendar Math Helpers
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Get Calendar matrix
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays: (Date | null)[] = [];
  // Pad preceding blank squares
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null);
  }
  // Populate day dates
  for (let d = 1; d <= daysInMonth; d++) {
    calendarDays.push(new Date(year, month, d));
  }

  // Format date key: YYYY-MM-DD
  const formatDateKey = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const getStatusColorClass = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-300';
      case 'confirmed': return 'bg-blue-100 hover:bg-blue-200 text-blue-900 border-blue-300';
      case 'ongoing': return 'bg-indigo-100 hover:bg-indigo-200 text-indigo-900 border-indigo-300';
      case 'completed': return 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border-emerald-300';
      default: return 'bg-stone-100 text-stone-900 border-stone-200';
    }
  };

  return (
    <div id="admin-dashboard" className="bg-stone-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Banner header top */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-stone-200 pb-8 mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-stone-900 text-amber-100 text-[10px] tracking-widest font-mono py-1 px-3 rounded font-bold">ADMIN PANEL</span>
              <span className="text-stone-400 text-xs font-mono">ID: {user.uid}</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-semibold text-stone-950 tracking-tight">
              아토디자인 통합 예약 관리 대시보드
            </h2>
            <p className="text-xs text-stone-500 mt-1.5 font-sans leading-relaxed">
              접수된 프리미엄 공간 견적 상담을 실시간 진척 단계로 승인하고, 고객 매칭 '알림톡' 발송 현황을 원클릭 점검합니다.
            </p>
          </div>

          <div className="flex gap-2.5">
            <button
              onClick={() => setActiveTab('list')}
              className={`py-2 px-5 rounded-xl text-xs font-medium flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'list' ? 'bg-stone-900 text-amber-50 shadow-md' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
              }`}
            >
              <List size={14} /> 목록 대시보드
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`py-2 px-5 rounded-xl text-xs font-medium flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'calendar' ? 'bg-stone-900 text-amber-50 shadow-md' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
              }`}
            >
              <CalendarIcon size={14} /> 공사 캘린더 스케줄러
            </button>
          </div>
        </div>

        {/* METRIC CARD PANELS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-stone-200 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs font-medium text-stone-400 font-mono">대기 상태 (Pending)</span>
              <p className="text-2xl font-bold text-amber-800 mt-1">{countPending}건</p>
            </div>
            <div className="w-10 h-10 bg-amber-50 text-amber-800 rounded-lg flex items-center justify-center font-bold">
              <Clock size={18} />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs font-medium text-stone-400 font-mono">상담 확정 (Confirmed)</span>
              <p className="text-2xl font-bold text-blue-800 mt-1">{countConfirmed}건</p>
            </div>
            <div className="w-10 h-10 bg-blue-50 text-blue-800 rounded-lg flex items-center justify-center">
              <CheckCircle size={18} />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs font-medium text-stone-400 font-mono">시공 진행 (Ongoing)</span>
              <p className="text-2xl font-bold text-indigo-800 mt-1">{countOngoing}건</p>
            </div>
            <div className="w-10 h-10 bg-indigo-50 text-indigo-800 rounded-lg flex items-center justify-center">
              <TrendingUp size={18} />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs font-medium text-stone-400 font-mono">시공 완료 (Completed)</span>
              <p className="text-2xl font-bold text-emerald-800 mt-1">{countCompleted}건</p>
            </div>
            <div className="w-10 h-10 bg-emerald-50 text-emerald-800 rounded-lg flex items-center justify-center">
              <Users size={18} />
            </div>
          </div>
        </div>

        {/* 2-Column Core Layout: Dashboard/Calendar + Simulated AlimTalk Logs outbox sidebar */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          
          {/* LEFT CHUNK: MAIN VIEW Tab contents */}
          <div className="xl:col-span-8 space-y-6">
            
            {activeTab === 'list' ? (
              
              /* TAB 1: LIST DASHBOARD */
              <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden p-6">
                
                {/* Search & filters bar */}
                <div className="flex flex-col md:flex-row gap-4 justify-between items-center pb-6 border-b border-stone-100 mb-6">
                  <div className="flex items-center gap-1.5 w-full md:max-w-xs relative">
                    <input
                      type="text"
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      placeholder="고객명, 연락처, 주소 검색..."
                      className="w-full py-2 pl-9 pr-4 bg-stone-50 border border-stone-200 text-xs text-stone-850 rounded-lg outline-none focus:bg-white focus:border-stone-400"
                    />
                    <Filter size={13} className="absolute left-3 top-3 text-stone-400" />
                  </div>

                  <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
                    <span className="text-xs font-semibold text-stone-400 shrink-0 font-mono">필터:</span>
                    {(['all', 'pending', 'confirmed', 'ongoing', 'completed'] as const).map((st) => (
                      <button
                        key={st}
                        onClick={() => setStatusFilter(st)}
                        className={`py-1.5 px-3 rounded-full text-xs font-medium shrink-0 transition ${
                          statusFilter === st
                            ? 'bg-stone-900 text-amber-50 font-bold'
                            : 'bg-stone-100 text-stone-500 hover:bg-stone-200 hover:text-stone-800'
                        }`}
                      >
                        {st === 'all' && '전체'}
                        {st === 'pending' && '대기중'}
                        {st === 'confirmed' && '확정'}
                        {st === 'ongoing' && '시공중'}
                        {st === 'completed' && '완료'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* RESERVATION LIST GRID */}
                <div className="space-y-4">
                  {filteredReservations.length === 0 ? (
                    <div className="py-12 text-center text-xs text-stone-400 font-light font-mono">
                      검색 및 필터 조건에 합치되는 예역 데이터가 존재하지 않습니다.
                    </div>
                  ) : (
                    filteredReservations.map((item) => (
                      <div
                        key={item.id}
                        className="group p-5 bg-stone-50/50 hover:bg-stone-50 border border-stone-200/80 hover:border-stone-300 rounded-xl transition duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] text-stone-400 font-mono font-bold bg-white px-2 py-0.5 rounded border border-stone-200/50">
                              {item.id}
                            </span>
                            <span className="text-xs text-stone-950 font-medium">
                              {item.clientName} 고객님 ({item.clientPhone})
                            </span>
                            
                            {/* status dot pill */}
                            <span className={`text-[9px] font-semibold py-0.5 px-2 rounded-full border ${
                              item.status === 'pending' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                              item.status === 'confirmed' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                              item.status === 'ongoing' ? 'bg-indigo-50 text-indigo-800 border-indigo-200' :
                              'bg-emerald-50 text-emerald-800 border-emerald-200'
                            }`}>
                              {item.status === 'pending' && '대기 중'}
                              {item.status === 'confirmed' && '상담 확정'}
                              {item.status === 'ongoing' && '시공 진행'}
                              {item.status === 'completed' && '시공 완료'}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center gap-1 text-xs text-stone-850">
                              <MapPin size={12} className="text-stone-400 shrink-0" />
                              <span className="font-medium truncate max-w-[300px] md:max-w-md">{item.address}</span>
                              <span className="text-[10px] text-stone-400 ml-1">({item.areaSize}평 / {Math.round(item.areaSize * 3.30578)}㎡)</span>
                            </div>
                            <div className="flex items-center gap-3.5 text-[10px] text-stone-400 font-mono pl-4">
                              <span>방문 일자: {item.visitDate} {item.visitTime}</span>
                              <span>예산: {item.budget}</span>
                              <span className="text-stone-500 font-semibold text-[9px] uppercase bg-white px-1.5 py-0.5 rounded border border-stone-150">
                                #{item.scope ? item.scope.join(', ') : '기본 리모델링'}
                              </span>
                            </div>
                          </div>
                          {item.notes && (
                            <p className="text-[11px] text-stone-550 border-l border-stone-200 pl-3 italic font-light ml-4">
                              " {item.notes} "
                            </p>
                          )}
                        </div>

                        {/* ACTIONS CONTROLS COMPASS */}
                        <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                          {item.status === 'pending' && (
                            <button
                              onClick={() => handleUpdateStatus(item.id, 'confirmed')}
                              className="py-1.5 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition cursor-pointer flex items-center gap-1"
                            >
                              <CheckCircle size={12} /> 상담 확정 승인 (알림톡)
                            </button>
                          )}
                          {item.status === 'confirmed' && (
                            <button
                              onClick={() => handleUpdateStatus(item.id, 'ongoing')}
                              className="py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition cursor-pointer flex items-center gap-1"
                            >
                              <TrendingUp size={12} /> 시공 개문 (진행됨)
                            </button>
                          )}
                          {item.status === 'ongoing' && (
                            <button
                              onClick={() => handleUpdateStatus(item.id, 'completed')}
                              className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition cursor-pointer flex items-center gap-1"
                            >
                              <Users size={12} /> 최종 인필 완료
                            </button>
                          )}

                          <button
                            onClick={() => setSelectedRes(item)}
                            className="p-1.5 bg-white border border-stone-200 hover:bg-stone-50 text-stone-500 hover:text-stone-800 rounded-lg text-xs"
                            title="상세 모달 열기"
                          >
                            상세
                          </button>
                          
                          <button
                            onClick={() => handleDeleteReservation(item.id)}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs"
                            title="삭제"
                          >
                            <Trash size={12} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

              </div>
            ) : (
              
              /* TAB 2: INTERACTIVE CALENDAR PLANNTER */
              <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6">
                
                {/* Calendar Header controls */}
                <div className="flex items-center justify-between pb-6 mb-4 border-b border-stone-100">
                  <h3 className="text-base font-semibold text-stone-900 flex items-center gap-2">
                    <CalendarIcon size={16} className="text-amber-800" />
                    {year}년 {month + 1}월 현장 방문 실측 일정
                  </h3>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={handlePrevMonth}
                      className="p-1.5 bg-stone-50 border border-stone-200 hover:bg-stone-100 rounded-lg text-stone-600"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <span className="text-xs font-mono font-bold text-stone-700 px-2">
                      {year}. {String(month + 1).padStart(2, '0')}
                    </span>
                    <button
                      onClick={handleNextMonth}
                      className="p-1.5 bg-stone-50 border border-stone-200 hover:bg-stone-100 rounded-lg text-stone-600"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>

                {/* Days of week titles */}
                <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-bold text-stone-400 uppercase font-mono mb-2">
                  <div className="text-rose-500">Sun</div>
                  <div>Mon</div>
                  <div>Tue</div>
                  <div>Wed</div>
                  <div>Thu</div>
                  <div>Fri</div>
                  <div className="text-blue-500">Sat</div>
                </div>

                {/* Calendar Core Grid */}
                <div className="grid grid-cols-7 gap-2">
                  {calendarDays.map((day, idx) => {
                    if (!day) {
                      return <div key={`empty-${idx}`} className="aspect-square bg-stone-50/50 rounded-lg border border-transparent"></div>;
                    }

                    const dateKey = formatDateKey(day);
                    const dayBookings = reservations.filter(r => r.visitDate === dateKey);
                    const isToday = day.toDateString() === new Date().toDateString();

                    return (
                      <div
                        key={dateKey}
                        className={`aspect-square bg-stone-50 hover:bg-stone-100/60 p-1.5 rounded-lg border flex flex-col justify-between overflow-hidden relative ${
                          isToday ? 'border-amber-400 bg-amber-50/20' : 'border-stone-200'
                        }`}
                      >
                        {/* Day Number */}
                        <span className={`text-[10px] font-mono font-medium block text-left ${
                          day.getDay() === 0 ? 'text-rose-450' : day.getDay() === 6 ? 'text-blue-450' : 'text-stone-500'
                        }`}>
                          {day.getDate()}
                        </span>

                        {/* Booking capsules stacked (max 2 visual) */}
                        <div className="space-y-0.5 overflow-hidden flex-1 flex flex-col justify-end mt-1">
                          {dayBookings.slice(0, 2).map(r => (
                            <button
                              key={r.id}
                              onClick={(e) => { e.stopPropagation(); setSelectedRes(r); }}
                              className={`w-full text-center truncate text-[8px] font-medium leading-none py-1 px-1 rounded border overflow-hidden ${getStatusColorClass(r.status)}`}
                              title={`${r.clientName} (${r.status})`}
                            >
                              {r.clientName}
                            </button>
                          ))}
                          {dayBookings.length > 2 && (
                            <span className="text-[7px] text-stone-400 text-center font-mono font-bold leading-none block">
                              +{dayBookings.length - 2}건 더있음
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 flex gap-3 text-[9px] font-mono text-stone-400 flex-wrap pt-4 border-t border-stone-100 justify-end">
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-amber-100 border border-amber-300 rounded-sm inline-block"></span> 대기중</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-blue-100 border border-blue-300 rounded-sm inline-block"></span> 상담확정</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-indigo-100 border border-indigo-300 rounded-sm inline-block"></span> 시공진행</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-100 border border-emerald-300 rounded-sm inline-block"></span> 시공완료</span>
                </div>

              </div>
            )}

          </div>

          {/* RIGHT CHUNK: OUTBOX SIMULATOR SIDEBAR (Simulated Kakao AlimTalk history logs) */}
          <div className="xl:col-span-4 space-y-6">
            
            {/* REAL-TIME NOTIFICATION BOX (POPS UP ON SCREEN TEMPORARILY) */}
            <AnimatePresence>
              {activeAlimNotification && (
                <motion.div
                  initial={{ opacity: 0, x: 50, scale: 0.9 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-amber-400 rounded-2xl shadow-xl overflow-hidden border border-amber-500 p-4 relative"
                >
                  <button
                    onClick={() => setActiveAlimNotification(null)}
                    className="absolute top-2 right-2 text-stone-850 hover:text-stone-950 font-mono text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full bg-amber-350"
                  >
                    ×
                  </button>
                  <div className="flex gap-2 items-center text-[10px] text-stone-900 font-bold mb-1.5">
                    <MessageSquare size={13} className="text-stone-900" />
                    실시간 지동 알림 카카오톡 발송 성공!
                  </div>
                  <h4 className="text-xs font-bold text-stone-950 truncate">
                    수신자: {activeAlimNotification.clientName} 고객님 ({activeAlimNotification.phone})
                  </h4>
                  <p className="text-[10px] text-stone-850 mt-1 line-clamp-2 leading-normal">
                    {activeAlimNotification.message}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Kakao Outbox Historical Records */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
              <h3 className="text-sm font-semibold text-stone-950 flex items-center gap-2 pb-4 border-b border-stone-100 mb-4">
                <MessageSquare size={16} className="text-amber-800" />
                카카오 알림톡 자동 발송 함 (Simulated)
              </h3>

              <p className="text-[11px] text-stone-400 font-sans leading-relaxed mb-6">
                * 관리자가 예약 현황 탭의 상태 승인 스코프를 조율하면, <strong>'카카오 알림톡'</strong> API 가 정식 연동되어 고객의 카카오 패널로 알림 메시지가 실시간 자동 송신됩니다.
              </p>

              <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
                {alimLogs.length === 0 ? (
                  <div className="py-20 text-center text-xs text-stone-300 font-mono italic">
                    상태를 ['상담 확정', '시공 진행', '완료']로 변경하면 여기에 알림 발송 로그가 인레이됩니다.
                  </div>
                ) : (
                  alimLogs.map((log) => (
                    <div key={log.id} className="bg-[#FFEB3B]/10 rounded-xl border border-stone-200/60 shadow-sm p-4 text-xs font-sans relative overflow-hidden">
                      {/* outbox logo accent overlay */}
                      <div className="absolute top-0 right-0 py-0.5 px-2 bg-[#FFEB3B] text-[8px] font-bold text-stone-800 tracking-wider font-mono rounded-bl-lg uppercase shadow-sm">
                        Kakao AlimTalk
                      </div>

                      <div className="flex justify-between items-center text-[9px] text-stone-400 font-mono mb-2">
                        <span>전송 시각: {log.time}</span>
                        <span>{log.phone}</span>
                      </div>

                      <div className="p-3 bg-white border border-stone-150 rounded-lg whitespace-pre-wrap leading-relaxed text-[11px] text-stone-800 font-mono text-left select-text">
                        {log.message}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>

        {/* DETAILED RESERVATION MODAL FROM ADMIN PORTAL */}
        <AnimatePresence>
          {selectedRes && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 backdrop-blur-sm p-4"
            >
              <div className="absolute inset-0" onClick={() => setSelectedRes(null)}></div>
              
              <motion.div
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                className="relative bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden border border-stone-200 p-8 z-10 flex flex-col gap-6"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono text-stone-400 bg-stone-100 rounded py-0.5 px-2">ID: {selectedRes.id}</span>
                    <h3 className="text-xl font-semibold text-stone-950 mt-1.5 flex items-center gap-1.5">
                      <User size={18} className="text-amber-800" />
                      {selectedRes.clientName} 고객 실측 상담서
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedRes(null)}
                    className="text-stone-400 hover:text-stone-700 font-mono text-base bg-stone-50 hover:bg-stone-100 w-8 h-8 rounded-full flex items-center justify-center border border-stone-200"
                  >
                    ×
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="bg-stone-50 p-2.5 rounded border border-stone-100">
                      <span className="text-stone-400 block font-mono">가상 방문 일시</span>
                      <p className="text-stone-800 font-semibold mt-0.5">{selectedRes.visitDate} {selectedRes.visitTime}</p>
                    </div>
                    <div className="bg-stone-50 p-2.5 rounded border border-stone-100">
                      <span className="text-stone-400 block font-mono">수신처 연락처</span>
                      <p className="text-stone-800 font-mono font-semibold mt-0.5 flex items-center gap-1"><Phone size={11} /> {selectedRes.clientPhone}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <span className="text-stone-400 block font-mono">상세 현장 주소</span>
                    <div className="p-3 bg-stone-50 rounded border border-stone-100 text-stone-900 font-medium flex items-center gap-1.5">
                      <MapPin size={14} className="text-stone-500" /> {selectedRes.address}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-xs text-center">
                    <div className="bg-stone-50/50 p-2 rounded">
                      <span className="text-stone-400 block">공간 평형</span>
                      <p className="text-stone-800 font-bold mt-0.5">{selectedRes.areaSize}평</p>
                    </div>
                    <div className="bg-stone-50/50 p-2 rounded">
                      <span className="text-stone-400 block">시공 범위</span>
                      <p className="text-stone-800 font-bold mt-0.5 truncate">{selectedRes.scope ? selectedRes.scope.join(', ') : '전체'}</p>
                    </div>
                    <div className="bg-stone-50/50 p-2 rounded">
                      <span className="text-stone-400 block">예정 예산</span>
                      <p className="text-stone-800 font-bold mt-0.5 truncate">{selectedRes.budget}</p>
                    </div>
                  </div>

                  {selectedRes.notes && (
                    <div className="p-3.5 bg-stone-50 rounded font-light text-stone-600 text-xs border-l-2 border-amber-700">
                      <span className="text-[9px] uppercase font-mono font-bold text-stone-400 block">고객 특이 요강</span>
                      {selectedRes.notes}
                    </div>
                  )}

                  {/* Status Progress Map and controller inside popup details as well */}
                  <div className="pt-4 border-t border-stone-100">
                    <span className="text-xs font-mono font-bold text-stone-600 uppercase tracking-wider block mb-3">상태 워크플로우 진행율 조정:</span>
                    
                    <div className="grid grid-cols-4 gap-2 font-mono">
                      {[
                        { status: 'pending', label: '대기중' },
                        { status: 'confirmed', label: '상담 확정' },
                        { status: 'ongoing', label: '시공진행' },
                        { status: 'completed', label: '완료' }
                      ].map((st) => (
                        <button
                          key={st.status}
                          onClick={() => handleUpdateStatus(selectedRes.id, st.status as any)}
                          className={`py-2 px-1 rounded text-[10px] font-semibold tracking-tight transition cursor-pointer text-center ${
                            selectedRes.status === st.status
                              ? 'bg-stone-900 text-amber-50 rounded shadow-md border border-stone-950'
                              : 'bg-stone-50 text-stone-400 hover:bg-stone-100 hover:text-stone-850 border border-stone-200'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-100 flex justify-end gap-3.5">
                  <button
                    onClick={() => handleDeleteReservation(selectedRes.id)}
                    className="py-2 px-4 border border-rose-200 hover:bg-rose-50 text-rose-700 text-xs font-medium rounded-xl transition"
                  >
                    데이터 강제 삭제
                  </button>
                  <button
                    onClick={() => setSelectedRes(null)}
                    className="py-2 px-6 bg-stone-900 border border-stone-900 hover:bg-stone-850 text-amber-100 text-xs font-semibold rounded-xl transition cursor-pointer"
                  >
                    닫기
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
