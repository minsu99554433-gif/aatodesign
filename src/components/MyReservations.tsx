import { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, getDocs, doc, updateDoc, deleteDoc, onSnapshot, orderBy } from 'firebase/firestore';
import { Reservation } from '../types';
import { Calendar, Trash2, Edit2, CheckCircle2, RefreshCw, Smartphone, MapPin, Inbox, Loader2, Save, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MyReservationsProps {
  user: any;
  onNavigateToBooking: () => void;
}

export default function MyReservations({ user, onNavigateToBooking }: MyReservationsProps) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Edit State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPhone, setEditPhone] = useState<string>('');
  const [editNotes, setEditNotes] = useState<string>('');
  const [saveLoading, setSaveLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!user) return;

    setLoading(true);
    const q = query(
      collection(db, 'reservations'),
      where('userId', '==', user.uid)
    );

    // Listen in real-time
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs: Reservation[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        docs.push({
          id: doc.id,
          ...data,
          // Handle timestamps safely
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
        } as Reservation);
      });
      
      // Sort client side since index might not be created immediately
      docs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      
      setReservations(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'reservations');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Cancel reservation if pending
  const handleCancel = async (id: string) => {
    if (!window.confirm('정말 이 상담 예약을 취소하시겠습니까? 취소 후 복구는 불가능합니다.')) return;

    try {
      await deleteDoc(doc(db, 'reservations', id));
      alert('상담 예약이 등록 취소되었습니다.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reservations/${id}`);
      alert('취소 실패: ' + (error instanceof Error ? error.message : String(error)));
    }
  };

  // Trigger Save Edited Details
  const startEditing = (res: Reservation) => {
    setEditingId(res.id);
    setEditPhone(res.clientPhone);
    setEditNotes(res.notes || '');
  };

  const cancelEditing = () => {
    setEditingId(null);
  };

  const handleUpdate = async (id: string) => {
    if (!editPhone.trim()) {
      alert('연락처는 비워둘 수 없습니다.');
      return;
    }

    setSaveLoading(true);
    try {
      const docRef = doc(db, 'reservations', id);
      await updateDoc(docRef, {
        clientPhone: editPhone,
        notes: editNotes.trim(),
        updatedAt: new Date()
      });
      setEditingId(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reservations/${id}`);
      alert('업데이트 실패: ' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setSaveLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold py-1 px-2.5 rounded-full">대기 중 (Pending)</span>;
      case 'confirmed':
        return <span className="bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-semibold py-1 px-2.5 rounded-full">상담 확정 (Confirmed)</span>;
      case 'ongoing':
        return <span className="bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-semibold py-1 px-2.5 rounded-full">시공 진행 (Ongoing)</span>;
      case 'completed':
        return <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-semibold py-1 px-2.5 rounded-full">완료 (Completed)</span>;
      default:
        return <span className="bg-stone-50 text-stone-600 text-[10px] font-semibold py-1 px-2.5 rounded-full">{status}</span>;
    }
  };

  return (
    <section className="py-20 bg-stone-55 min-h-[60vh]">
      <div className="max-w-4xl mx-auto px-6">
        
        {/* Header section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-12 border-b border-stone-200 pb-8 gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-sans font-medium text-stone-900 tracking-tight">
              나의 상담 및 실측 예약 내역
            </h2>
            <p className="text-xs text-stone-500 mt-1.5 font-sans">
              고객님이 접수해 주신 고급 인테리어 설계 내역과 진행 현황을 실시간 타임라인으로 조회합니다.
            </p>
          </div>
          <button
            onClick={onNavigateToBooking}
            className="w-fit py-2.5 px-5 bg-stone-900 text-amber-50 hover:bg-stone-800 text-xs font-semibold rounded-xl tracking-wide transition shadow-sm cursor-pointer"
          >
            새로운 실측 견적 신청하기
          </button>
        </div>

        {/* LOADING PROGRESS BAR */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-stone-200">
            <Loader2 className="w-8 h-8 text-amber-800 animate-spin mb-4" />
            <p className="text-xs text-stone-400 font-mono">가상 데이터베이스 동기화하는 중...</p>
          </div>
        ) : reservations.length === 0 ? (
          
          /* EMPTY FALLBACK */
          <div className="bg-white rounded-3xl border border-stone-200 text-center py-16 px-8 max-w-xl mx-auto shadow-sm">
            <div className="w-12 h-12 bg-stone-150 rounded-full flex items-center justify-center text-stone-400 mx-auto mb-4">
              <Inbox size={22} />
            </div>
            <h3 className="text-base font-semibold text-stone-800">접수된 실측 예약 건이 없습니다</h3>
            <p className="text-stone-500 text-xs leading-relaxed max-w-xs mx-auto mt-2 mb-6">
              아토디자인의 하이엔드 공간 컨설팅을 위해 원하는 공간 크기와 일정에 맞춰 첫 견적 상담을 신청해 보세요.
            </p>
            <button
              onClick={onNavigateToBooking}
              className="py-2.5 px-6 bg-amber-900 text-amber-50 hover:bg-amber-850 font-medium text-xs rounded-xl transition"
            >
              간편 실측 신청 가이드 실행
            </button>
          </div>
        ) : (
          
          /* RESERVATIONS CRM GRID LIST */
          <div className="space-y-6">
            {reservations.map((res) => (
              <motion.div
                key={res.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden"
              >
                {/* Header row */}
                <div className="bg-stone-50/70 p-5 border-b border-stone-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-center space-x-3 text-xs font-mono">
                    <span className="text-stone-400 bg-white py-1 px-2.5 rounded border border-stone-200 font-semibold">{res.id}</span>
                    <span className="text-stone-500">신청일: {new Date(res.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div>
                    {getStatusBadge(res.status)}
                  </div>
                </div>

                {/* Content Details */}
                <div className="p-6">
                  
                  {editingId === res.id ? (
                    
                    /* EDIT MODE CONTAINER */
                    <div className="space-y-4">
                      <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-200/50 text-xs text-amber-950 flex items-start gap-1.5 mb-2">
                        <Smartphone size={14} className="mt-0.5" />
                        <p>상담이 수속(확정)되기 전에 한해 휴대전화번호 필드 및 요청 노트를 세부 보정할 수 있습니다.</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-semibold text-stone-500 mb-1">
                            변경할 연락처
                          </label>
                          <input
                            type="text"
                            value={editPhone}
                            onChange={(e) => setEditPhone(e.target.value)}
                            className="w-full py-2 px-3 bg-stone-50 border border-stone-200 text-stone-900 rounded-lg text-xs font-mono focus:border-stone-400 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-stone-500 mb-1">
                            보강할 요청 메모 / 특이사항
                          </label>
                          <input
                            type="text"
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            className="w-full py-2 px-3 bg-stone-50 border border-stone-200 text-stone-900 rounded-lg text-xs focus:border-stone-400 outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
                        <button
                          onClick={cancelEditing}
                          className="py-1.5 px-3.5 border border-stone-200 hover:bg-stone-100 text-xs rounded-lg font-medium transition"
                        >
                          취소
                        </button>
                        <button
                          onClick={() => handleUpdate(res.id)}
                          disabled={saveLoading}
                          className="py-1.5 px-4 bg-stone-900 hover:bg-stone-850 text-amber-50 text-xs font-medium rounded-lg flex items-center gap-1.5 transition disabled:opacity-50"
                        >
                          {saveLoading ? '저장 중...' : <><Save size={12} /> 변경 저장</>}
                        </button>
                      </div>
                    </div>
                  ) : (
                    
                    /* VIEW MODE CONTENT */
                    <div>
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        
                        {/* Main parameters */}
                        <div className="md:col-span-8 space-y-3.5">
                          <div>
                            <span className="text-[10px] text-stone-400 uppercase font-mono block">인테리어 시공 대상지</span>
                            <div className="flex items-center gap-1.5 text-stone-900 font-semibold text-[15px] mt-0.5">
                              <MapPin size={16} className="text-amber-800" />
                              {res.address}
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-2 py-3 bg-stone-50 rounded-xl px-4 text-xs font-mono border border-stone-100">
                            <div>
                              <span className="text-stone-400">전용 면적</span>
                              <p className="text-stone-800 font-semibold mt-0.5">{res.areaSize}평 <span className="text-[10px] text-stone-400 font-normal">({Math.round(res.areaSize * 3.30578)}㎡)</span></p>
                            </div>
                            <div>
                              <span className="text-stone-400">시공 범위</span>
                              <p className="text-stone-800 font-semibold mt-0.5 truncate">{res.scope ? res.scope.join(', ') : '전체 리모델링'}</p>
                            </div>
                            <div>
                              <span className="text-stone-400">구축 예산</span>
                              <p className="text-stone-800 font-semibold mt-0.5 truncate">{res.budget}</p>
                            </div>
                          </div>

                          {res.notes ? (
                            <div className="p-3.5 bg-stone-50 rounded-xl text-xs text-stone-600 font-light border-l-2 border-stone-300">
                              <span className="text-[9px] uppercase font-mono font-bold text-stone-400 block mb-0.5">추가 요청 특이사항</span>
                              {res.notes}
                            </div>
                          ) : (
                            <div className="text-xs text-stone-300 italic font-light">등록된 세부 요청사항이 없습니다.</div>
                          )}
                        </div>

                        {/* Schedule details & actions */}
                        <div className="md:col-span-4 bg-stone-50/40 p-4 rounded-xl border border-stone-200/50 flex flex-col justify-between">
                          <div className="space-y-2.5 text-xs">
                            <div className="flex items-center gap-2">
                              <Calendar size={14} className="text-stone-500" />
                              <div>
                                <span className="text-[9px] text-stone-400 block font-mono">희망 방문일</span>
                                <p className="text-stone-800 font-medium">{res.visitDate}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <RefreshCw size={14} className="text-stone-400" />
                              <div>
                                <span className="text-[9px] text-stone-400 block font-mono">가상 상담 시간대</span>
                                <p className="text-stone-800 font-medium">{res.visitTime}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Smartphone size={14} className="text-stone-400" />
                              <div>
                                <span className="text-[9px] text-stone-400 block font-mono">수신 연락처</span>
                                <p className="text-stone-800 font-mono">{res.clientPhone}</p>
                              </div>
                            </div>
                          </div>

                          {/* Control Buttons */}
                          <div className="flex gap-2.5 pt-4 mt-4 border-t border-stone-100">
                            {res.status === 'pending' ? (
                              <>
                                <button
                                  onClick={() => startEditing(res)}
                                  className="flex-1 py-1.5 px-3 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 transition"
                                >
                                  <Edit2 size={12} /> 세부 수정
                                </button>
                                <button
                                  onClick={() => handleCancel(res.id)}
                                  className="py-1.5 px-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 transition"
                                >
                                  <Trash2 size={12} /> 취소
                                </button>
                              </>
                            ) : (
                              <div className="w-full text-center text-[10px] text-stone-400 font-mono py-1.5 bg-stone-100 rounded-lg flex items-center justify-center gap-1">
                                <CheckCircle2 size={11} className="text-emerald-500 animate-pulse" /> 변경 완료 상태 (수정 불가)
                              </div>
                            )}
                          </div>

                        </div>

                      </div>
                    </div>
                  )}

                </div>
              </motion.div>
            ))}
          </div>
        )}

      </div>
    </section>
  );
}
