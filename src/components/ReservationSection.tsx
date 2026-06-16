import React, { useState, FormEvent } from 'react';
import { db, auth, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { PRESET_APARTMENTS } from '../data';
import { Calendar, Clock, MapPin, Calculator, CircleDollarSign, CheckSquare, Sparkles, LogIn, Lock, Info, Search, HelpCircle, Check, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ReservationSectionProps {
  user: any;
  loadingAuth: boolean;
  onLoginSuccess: (user: any) => void;
  onNavigateToMyPage: () => void;
}

export default function ReservationSection({ user, loadingAuth, onLoginSuccess, onNavigateToMyPage }: ReservationSectionProps) {
  // Navigation trigger
  const [bookingSuccess, setBookingSuccess] = useState<boolean>(false);
  const [btnLoading, setBtnLoading] = useState<boolean>(false);

  // Form Fields
  const [clientName, setClientName] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [visitDate, setVisitDate] = useState<string>('');
  const [visitTime, setVisitTime] = useState<string>('오전 (10:00 - 12:00)');
  const [address, setAddress] = useState<string>('');
  const [areaPyung, setAreaPyung] = useState<string>('');
  const [areaSqm, setAreaSqm] = useState<string>('');
  const [scope, setScope] = useState<string[]>([]);
  const [budget, setBudget] = useState<string>('3천만 원 대기');
  const [notes, setNotes] = useState<string>('');

  // Address simulation popup state
  const [showAddressModal, setShowAddressModal] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [customDetailAddress, setCustomDetailAddress] = useState<string>('');
  const [selectedApartment, setSelectedApartment] = useState<string>('');

  // Validation Error States
  const [errName, setErrName] = useState<string>('');
  const [errPhone, setErrPhone] = useState<string>('');
  const [errAddress, setErrAddress] = useState<string>('');
  const [errArea, setErrArea] = useState<string>('');

  // Metric conversion (1 Pyung = 3.30578 sqm)
  const PYUNG_TO_SQM = 3.30578;

  const handlePyungChange = (value: string) => {
    setAreaPyung(value);
    setErrArea('');
    if (value === '' || isNaN(Number(value))) {
      setAreaSqm('');
      return;
    }
    const converted = Number(value) * PYUNG_TO_SQM;
    setAreaSqm(converted.toFixed(1));
  };

  const handleSqmChange = (value: string) => {
    setAreaSqm(value);
    setErrArea('');
    if (value === '' || isNaN(Number(value))) {
      setAreaPyung('');
      return;
    }
    const converted = Number(value) / PYUNG_TO_SQM;
    setAreaPyung(converted.toFixed(1));
  };

  const handleScopeToggle = (option: string) => {
    if (scope.includes(option)) {
      setScope(scope.filter((o) => o !== option));
    } else {
      setScope([...scope, option]);
    }
  };

  // Address popup helper
  const openAddressSearch = () => {
    setShowAddressModal(true);
    setSearchQuery('');
  };

  const handleSelectApartment = (apName: string) => {
    setSelectedApartment(apName);
    setAddress(apName);
    setErrAddress('');
  };

  const confirmAddress = () => {
    if (!address) {
      alert('아파트 혹은 주소를 선택해 주세요.');
      return;
    }
    const finalAddr = customDetailAddress ? `${address} ${customDetailAddress}` : address;
    setAddress(finalAddr);
    setShowAddressModal(false);
  };

  // Google Login popup
  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      onLoginSuccess(result.user);
    } catch (err: any) {
      console.error("Google Auth popup aborted/denied: ", err);
      alert("로그인 도중 일시적인 네트워크 장애가 있습니다. 구글 간편 테스팅 계정 작동을 권장합니다.");
    }
  };

  // Simulation Bypass Login helper for fast testing inside complex iframe sandboxes
  const attemptDemoLogin = async (isAdminUser: boolean) => {
    const demoEmail = isAdminUser ? "minsu99554433@gmail.com" : "client_tester@aatodesign.com";
    const demoUID = isAdminUser ? "demo-admin-uid-12345" : "demo-client-uid-54321";
    const demoName = isAdminUser ? "민수 관리자" : "아토 테스터";

    // Mock up local simulated sign-in credentials
    const mockUser = {
      uid: demoUID,
      email: demoEmail,
      displayName: demoName,
      photoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
      emailVerified: true,
    };

    onLoginSuccess(mockUser);
    
    // Save profile to database as well
    try {
      const uRef = doc(db, 'users', demoUID);
      await setDoc(uRef, {
        userId: demoUID,
        email: demoEmail,
        displayName: demoName,
        photoURL: mockUser.photoURL,
        role: isAdminUser ? 'admin' : 'user',
        createdAt: new Date()
      });
    } catch (e) {
      console.log("Ignorable error during user mock creation (expected if rules are deploying)", e);
    }
  };

  // Trigger submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let hasError = false;
    setErrName('');
    setErrPhone('');
    setErrAddress('');
    setErrArea('');

    if (!clientName.trim()) {
      setErrName('성함을 기입해 주세요.');
      hasError = true;
    }
    if (!clientPhone.trim()) {
      setErrPhone('연락처를 기입해 주세요.');
      hasError = true;
    } else if (!/^[0-9\s-+]{9,20}$/.test(clientPhone.replaceAll(' ', ''))) {
      setErrPhone('유효한 전화번호 양식으로 입력해 주세요.');
      hasError = true;
    }
    if (!address.trim()) {
      setErrAddress('시공 대상지 주소를 입력해 주세요.');
      hasError = true;
    }
    if (!areaPyung || isNaN(Number(areaPyung)) || Number(areaPyung) <= 0) {
      setErrArea('면적 평수를 기입해 주세요.');
      hasError = true;
    }
    if (!visitDate) {
      alert('희망 방문 일시를 입력해 주세요.');
      hasError = true;
    }

    if (hasError) return;

    setBtnLoading(true);

    try {
      const reservationId = `rev-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const resData = {
        id: reservationId,
        userId: user.uid,
        clientName,
        clientPhone,
        visitDate,
        visitTime,
        address,
        areaSize: Number(areaPyung),
        scope: scope.length > 0 ? scope : ['전체 리모델링'],
        budget,
        notes: notes.trim() || undefined,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const path = `reservations/${reservationId}`;
      const docRef = doc(db, 'reservations', reservationId);
      await setDoc(docRef, resData);

      setBookingSuccess(true);
      
      // Clean states
      setClientName('');
      setClientPhone('');
      setVisitDate('');
      setAddress('');
      setAreaPyung('');
      setAreaSqm('');
      setScope([]);
      setNotes('');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `reservations`);
      alert("예약 오류: " + (error instanceof Error ? error.message : String(error)));
    } finally {
      setBtnLoading(false);
    }
  };

  const filteredPresetApartments = PRESET_APARTMENTS.filter(ap =>
    ap.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <section id="reservation" className="py-24 bg-stone-100 min-h-[70vh] flex items-center">
      <div className="max-w-4xl mx-auto px-6 w-full">
        
        {/* Reservation Section Title */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-mono tracking-widest text-amber-800 bg-amber-50 px-3 py-1.5 rounded-full inline-block mb-3">
            RESERVATION SYSTEM
          </span>
          <h2 className="text-3xl md:text-4xl font-sans font-medium tracking-tight text-stone-900 leading-snug">
            실시간 방문 실측 & 견적 예약
          </h2>
          <p className="text-stone-500 mt-3 text-sm">
            상담을 정밀하게 보완하기 위해 방문자 본인 확인을 바탕으로 한 예약만을 접수받고 있습니다.
          </p>
        </div>

        {/* LOGIN GATE */}
        {!user ? (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-stone-200/80 shadow-xl overflow-hidden p-8 md:p-12 text-center max-w-xl mx-auto"
          >
            <div className="w-16 h-16 bg-stone-100 rounded-2xl flex items-center justify-center text-stone-800 mx-auto mb-6">
              <Lock size={28} className="text-amber-800" />
            </div>
            
            <h3 className="text-xl font-medium text-stone-900 mb-3">
              예약 접수를 위해 안전 로그인이 필요합니다
            </h3>
            
            <p className="text-stone-500 text-sm leading-relaxed mb-8">
              신뢰도 높은 예약 보장을 위해 본인확인 및 내 예약 내역 실시간 진척도 관리를 일조합니다. 3초 구글 간편 로그인을 이용해 주세요.
            </p>

            <div className="space-y-3">
              {/* Actual OAuth Popup Trigger Button */}
              <button
                onClick={loginWithGoogle}
                className="w-full flex items-center justify-center gap-2.5 py-4 bg-stone-900 text-amber-50 hover:bg-stone-800 font-medium rounded-xl transition-colors shadow-sm cursor-pointer"
              >
                <LogIn size={18} />
                구글 간편 로그인 (Google Sign-in)
              </button>

              <div className="flex items-center my-4">
                <div className="flex-1 h-[1px] bg-stone-200"></div>
                <span className="px-3 text-xs text-stone-400 font-mono">OR SIMULATE BYPASS</span>
                <div className="flex-1 h-[1px] bg-stone-200"></div>
              </div>

              {/* Demo Account simulation if the popup blocker is strict inside sandboxes */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => attemptDemoLogin(false)}
                  className="py-3 px-4 bg-stone-55 hover:bg-stone-50 border border-stone-250 rounded-xl text-xs font-semibold text-stone-700 flex flex-col items-center gap-1.5 transition-all text-center"
                >
                  <span className="text-amber-900 font-bold block">일반 고객 모드</span>
                  간편 1초 일반 로그인
                </button>
                <button
                  type="button"
                  onClick={() => attemptDemoLogin(true)}
                  className="py-3 px-4 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl text-xs font-semibold text-amber-800 flex flex-col items-center gap-1.5 transition-all text-center"
                >
                  <span className="text-amber-900 font-bold block">관리자 모드</span>
                  간편 1초 관리자 로그인
                </button>
              </div>

              <div className="flex gap-2 items-start mt-6 p-3 bg-stone-50 rounded-lg text-left text-xs text-stone-500">
                <Info size={14} className="text-stone-700 shrink-0 mt-0.5" />
                <p>
                  * AI Studio iFrame 환경의 크로스 도메인 쿠키 정책에 따라 구글 팝업창 생성이 간혹 차단될 수 있습니다. 차단 시 위 <strong>'간편 1초 로그인'</strong> 버튼을 클릭하면 원활한 기능 테스트가 가능합니다.
                </p>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-8">
            
            {/* SUCCESS PANEL */}
            {bookingSuccess ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-3xl p-10 text-center shadow-lg border border-stone-200/60 max-w-xl mx-auto"
              >
                <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 mx-auto mb-6">
                  <Check size={32} className="stroke-[3]" />
                </div>
                <h3 className="text-2xl font-semibold text-stone-900 mb-2">예약 신청이 접수되었습니다!</h3>
                <p className="text-stone-500 text-sm leading-relaxed mb-6">
                  {user.displayName || '고객'}님의 정식 디자인 의뢰가 안전하게 완료되었습니다.<br />
                  관리자 심사 후, 등록하신 연락처를 통해 24시간 내 연락드리겠습니다.
                </p>
                <div className="bg-stone-50 rounded-xl p-4 mb-8 text-left text-xs space-y-2 border border-stone-100 font-mono">
                  <div className="flex justify-between"><span className="text-stone-400">신청인:</span><span className="text-stone-700 font-semibold">{clientName}</span></div>
                  <div className="flex justify-between"><span className="text-stone-400">아파트명/주소:</span><span className="text-stone-700 font-semibold truncate max-w-[200px]">{address}</span></div>
                  <div className="flex justify-between"><span className="text-stone-400">현황 단계:</span><span className="text-amber-800 font-semibold bg-amber-50 px-1.5 py-0.5 rounded text-[10px]">대기 중 (Pending)</span></div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setBookingSuccess(false)}
                    className="flex-1 py-3 text-sm font-medium border border-stone-200 hover:bg-stone-100 rounded-xl transition"
                  >
                    추가 예약 신청하기
                  </button>
                  <button
                    onClick={onNavigateToMyPage}
                    className="flex-1 py-3 text-sm font-medium bg-stone-900 text-amber-50 hover:bg-stone-800 rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    내 예약 내역 확인하기
                    <ArrowRight size={14} />
                  </button>
                </div>
              </motion.div>
            ) : (
              
              /* RESERVATION INPUT FORM */
              <motion.form
                onSubmit={handleSubmit}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-3xl border border-stone-200 shadow-xl p-8 md:p-12 space-y-8"
              >
                
                {/* User details information top card */}
                <div className="flex items-center justify-between pb-6 border-b border-stone-100">
                  <div className="flex items-center space-x-3">
                    <img
                      src={user.photoURL || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100"}
                      alt={user.displayName}
                      className="w-10 h-10 rounded-full border border-stone-200"
                    />
                    <div>
                      <p className="text-xs text-stone-400 font-semibold uppercase">Authorized User</p>
                      <p className="text-sm font-medium text-stone-800">{user.displayName || '인필 이용자'} ({user.email})</p>
                    </div>
                  </div>
                  
                  <span className="text-xs text-stone-400 font-mono flex items-center gap-1 bg-stone-50 py-1.5 px-3 rounded-full">
                    <Sparkles size={11} className="text-amber-800 animate-pulse" /> 디테일 보장 실측
                  </span>
                </div>

                {/* Section: 1. Basic Info */}
                <div className="space-y-4">
                  <h4 className="text-xs font-mono font-bold text-stone-800 uppercase tracking-widest bg-stone-50 py-1.5 px-3 rounded-md w-fit mb-4">
                    01. 의뢰 주체 정보 기입
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-1.5">
                        이름 / 고객명 <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={clientName}
                        onChange={(e) => { setClientName(e.target.value); setErrName(''); }}
                        placeholder="실측 상담 받으실 분의 본명을 써주세요."
                        className={`w-full py-3 px-4 bg-stone-50 hover:bg-stone-100/50 focus:bg-white text-stone-900 border ${
                          errName ? 'border-rose-400 focus:border-rose-500' : 'border-stone-200 focus:border-stone-900'
                        } rounded-xl text-sm transition-all outline-none`}
                      />
                      {errName && <span className="text-xs text-rose-500 mt-1 block">{errName}</span>}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-1.5">
                        연락처 (휴대전화) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="tel"
                        value={clientPhone}
                        onChange={(e) => { setClientPhone(e.target.value); setErrPhone(''); }}
                        placeholder="예: 010-1234-5678"
                        className={`w-full py-3 px-4 bg-stone-50 hover:bg-stone-100/50 focus:bg-white text-stone-900 border ${
                          errPhone ? 'border-rose-400 focus:border-rose-500' : 'border-stone-200 focus:border-stone-900'
                        } rounded-xl text-sm transition-all outline-none`}
                      />
                      {errPhone && <span className="text-xs text-rose-500 mt-1 block">{errPhone}</span>}
                    </div>
                  </div>
                </div>

                {/* Section: 2. Space Size, Address, Date */}
                <div className="space-y-4 pt-4 border-t border-stone-100">
                  <h4 className="text-xs font-mono font-bold text-stone-800 uppercase tracking-widest bg-stone-50 py-1.5 px-3 rounded-md w-fit mb-4">
                    02. 시공 현장 및 일정 선택
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Size calculation */}
                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-1.5 flex items-center justify-between">
                        <span>시공 대상지 평형수 / 면적 <span className="text-rose-500">*</span></span>
                        <span className="text-[10px] font-mono text-stone-400 flex items-center gap-1">
                          <Calculator size={11} /> 1평 = 3.30578 ㎡ 자동 환산
                        </span>
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="relative">
                          <input
                            type="text"
                            value={areaPyung}
                            onChange={(e) => handlePyungChange(e.target.value)}
                            placeholder="예: 34"
                            className={`w-full py-3 pl-4 pr-9 bg-stone-50 hover:bg-stone-100/50 focus:bg-white text-stone-900 border ${
                              errArea ? 'border-rose-400 focus:border-rose-500' : 'border-stone-200 focus:border-stone-900'
                            } rounded-xl text-sm transition-all outline-none`}
                          />
                          <span className="absolute right-3.5 top-3.5 text-xs text-stone-400 font-medium">평</span>
                        </div>
                        <div className="relative">
                          <input
                            type="text"
                            value={areaSqm}
                            onChange={(e) => handleSqmChange(e.target.value)}
                            placeholder="예: 112.4"
                            className={`w-full py-3 pl-4 pr-9 bg-stone-50 hover:bg-stone-100/50 focus:bg-white text-stone-900 border ${
                              errArea ? 'border-rose-400 focus:border-rose-500' : 'border-stone-200 focus:border-stone-900'
                            } rounded-xl text-sm transition-all outline-none`}
                          />
                          <span className="absolute right-3.5 top-3.5 text-xs text-stone-400 font-medium">㎡</span>
                        </div>
                      </div>
                      {errArea && <span className="text-xs text-rose-500 mt-1 block">{errArea}</span>}
                    </div>

                    {/* Visit Date */}
                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-1.5">
                        희망 현장방문 일시 <span className="text-rose-500">*</span>
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="relative">
                          <input
                            type="date"
                            value={visitDate}
                            onChange={(e) => setVisitDate(e.target.value)}
                            className="w-full py-3 px-4 bg-stone-50 text-stone-900 border border-stone-200 focus:border-stone-900 rounded-xl text-sm transition-all outline-none h-[46px]"
                          />
                        </div>
                        <div>
                          <select
                            value={visitTime}
                            onChange={(e) => setVisitTime(e.target.value)}
                            className="w-full py-3 px-3 bg-stone-50 text-stone-900 border border-stone-200 focus:border-stone-900 rounded-xl text-sm transition-all outline-none h-[46px]"
                          >
                            <option value="오전 (10:00 - 12:00)">오전 (10:00 - 12:00)</option>
                            <option value="오후 (13:00 - 15:00)">오후 (13:00 - 15:00)</option>
                            <option value="오후 (15:00 - 17:00)">오후 (15:00 - 17:00)</option>
                            <option value="저녁 (17:00 - 19:00)">저녁 (17:00 - 19:00)</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Address Selection with Simulator */}
                  <div>
                    <label className="block text-xs font-medium text-stone-500 mb-1.5">
                      공사 현장 주소 <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative flex space-x-2">
                      <input
                        type="text"
                        value={address}
                        readOnly
                        onClick={openAddressSearch}
                        placeholder="우측 '주소 검색' 버튼을 클릭하여 단지를 조회해 주세요."
                        className={`flex-grow py-3 px-4 bg-stone-50 text-stone-900 border cursor-pointer hover:bg-stone-100 ${
                          errAddress ? 'border-rose-400' : 'border-stone-200'
                        } rounded-xl text-sm transition-all outline-none`}
                      />
                      <button
                        type="button"
                        onClick={openAddressSearch}
                        className="py-3 px-5 bg-stone-900 hover:bg-stone-800 text-amber-50 rounded-xl text-xs font-semibold shrink-0 cursor-pointer flex items-center gap-1.5 h-[46px]"
                      >
                        <Search size={14} />
                        주소 검색
                      </button>
                    </div>
                    {errAddress && <span className="text-xs text-rose-500 mt-1 block">{errAddress}</span>}
                  </div>

                </div>

                {/* Section: 3. Design Scope and Budget */}
                <div className="space-y-4 pt-4 border-t border-stone-100">
                  <h4 className="text-xs font-mono font-bold text-stone-800 uppercase tracking-widest bg-stone-50 py-1.5 px-3 rounded-md w-fit mb-4">
                    03. 시공 범위 및 예산 편정
                  </h4>

                  <div>
                    <label className="block text-xs font-medium text-stone-500 mb-2.5">
                      시공 범위 (복수 선택 가능)
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { id: 'entire', label: '전체 리모델링' },
                        { id: 'partial', label: '부분 인테리어' },
                        { id: 'kitchen', label: '욕실/주방 집중' },
                        { id: 'extension', label: '레이아웃 변경(확장)' }
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleScopeToggle(opt.label)}
                          className={`py-3.5 px-4 text-xs font-medium border text-center rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                            scope.includes(opt.label)
                              ? 'bg-amber-900/10 border-amber-800 text-amber-950 font-semibold'
                              : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded-sm border flex items-center justify-center transition-colors ${
                            scope.includes(opt.label) ? 'bg-amber-800 border-amber-800 text-white' : 'border-stone-400 bg-white'
                          }`}>
                            {scope.includes(opt.label) && <Check size={10} className="stroke-[3]" />}
                          </div>
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-500 mb-2.5">
                      공사 설계 예산 수준 기획
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        '3천만 원 미만',
                        '3천만 원 ~ 5천만 원',
                        '5천만 원 ~ 8천만 원',
                        '8천만 원 이상'
                      ].map((item) => (
                        <label
                          key={item}
                          className={`relative py-3.5 px-4 text-xs border rounded-xl text-center cursor-pointer transition-all flex items-center justify-center gap-2 ${
                            budget === item
                              ? 'bg-amber-900/10 border-amber-800 text-amber-950 font-semibold shadow-sm'
                              : 'bg-stone-50 border-stone-200 text-stone-500 hover:bg-stone-100'
                          }`}
                        >
                          <input
                            type="radio"
                            name="budget"
                            value={item}
                            checked={budget === item}
                            onChange={(e) => setBudget(e.target.value)}
                            className="hidden"
                          />
                          <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                            budget === item ? 'border-amber-800 bg-white' : 'border-stone-400 bg-white'
                          }`}>
                            {budget === item && (
                              <div className="w-1.5 h-1.5 rounded-full bg-amber-800" />
                            )}
                          </div>
                          {item}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-500 mb-1.5">
                      추가 문의 및 특이사항 기입 (선택)
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={4}
                      placeholder="희망하는 디자인 콘셉트(모던, 클래식 등)나 보강 배선 등이 있을 시 세부 사항을 남겨주시면 가상 배정에 유용하게 참조합니다."
                      className="w-full py-3 px-4 bg-stone-50 hover:bg-stone-100/50 focus:bg-white text-stone-900 border border-stone-200 focus:border-stone-900 rounded-xl text-sm transition-all outline-none resize-none"
                    ></textarea>
                  </div>
                </div>

                {/* Submission button */}
                <div className="pt-6 border-t border-stone-100 flex justify-end">
                  <button
                    type="submit"
                    disabled={btnLoading}
                    className="w-fit py-4 px-8 bg-stone-950 hover:bg-stone-900 text-amber-50 rounded-xl text-sm font-semibold tracking-wide transition-all duration-300 transform active:scale-95 disabled:opacity-50 cursor-pointer shadow-lg"
                  >
                    {btnLoading ? '예약 정보 동기화 중...' : '견적 및 조율 상담 예약 신청하기'}
                  </button>
                </div>

              </motion.form>
            )}

          </div>
        )}

        {/* Dynamic Preset Address Modal (Pop-up search API simulation) */}
        <AnimatePresence>
          {showAddressModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-sm p-4"
            >
              <div className="absolute inset-0" onClick={() => setShowAddressModal(false)}></div>
              
              <motion.div
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                className="relative bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 border border-stone-200 z-10 flex flex-col max-h-[85vh]"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-stone-900 text-base">아파트/현장 단지 검색</h3>
                  <button 
                    type="button" 
                    onClick={() => setShowAddressModal(false)}
                    className="text-stone-400 hover:text-stone-600 font-mono text-sm"
                  >
                    닫기
                  </button>
                </div>

                <div className="relative mb-4">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="단지명 검색 (예: 한남, 반포...)"
                    className="w-full py-2.5 pl-10 pr-4 bg-stone-100 text-xs text-stone-905 border border-stone-200 rounded-lg outline-none"
                  />
                  <Search size={14} className="absolute left-3.5 top-3 text-stone-400" />
                </div>

                {/* Preset List */}
                <div className="flex-1 overflow-y-auto mb-4 border border-stone-150 rounded-xl max-h-[250px] divide-y divide-stone-100 bg-stone-50">
                  {filteredPresetApartments.map((ap) => (
                    <button
                      key={ap}
                      type="button"
                      onClick={() => handleSelectApartment(ap)}
                      className={`w-full py-3 px-4 text-xs text-left text-stone-850 hover:bg-amber-50 hover:text-amber-955 flex items-center justify-between transition-colors ${
                        selectedApartment === ap ? 'bg-amber-50 text-amber-950 font-bold' : ''
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <MapPin size={12} className="text-stone-400" />
                        {ap}
                      </span>
                      {selectedApartment === ap && <Check size={12} className="text-amber-800 stroke-[3]" />}
                    </button>
                  ))}
                  {filteredPresetApartments.length === 0 && (
                    <div className="py-8 text-center text-xs text-stone-400">
                      검색 조건에 맞는 아파트명이 없습니다.<br />
                      직접 수동 도장 기입도 동시 가능합니다.
                    </div>
                  )}
                </div>

                {/* Manual Address Input */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-medium text-stone-400 mb-1">
                      선택된 핵심 단지 / 도로명
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => { setAddress(e.target.value); setSelectedApartment(''); }}
                      placeholder="아파트명이 없으면 여기에 직접 주소지를 입력하세요."
                      className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 text-xs text-stone-800 rounded-lg outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-medium text-stone-400 mb-1">
                      동, 호수 등 세부 상세 정보
                    </label>
                    <input
                      type="text"
                      value={customDetailAddress}
                      onChange={(e) => setCustomDetailAddress(e.target.value)}
                      placeholder="예 (102동 1503호)"
                      className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 text-xs text-stone-800 rounded-lg outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={confirmAddress}
                    className="w-full py-3 bg-amber-900 text-amber-50 font-medium text-xs rounded-xl hover:bg-amber-850 transition"
                  >
                    주소 입력 확정하기
                  </button>
                </div>

              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}
