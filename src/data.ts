import { PortfolioItem } from './types';

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'res-1',
    title: '한남더힐 테라스 하우스 리모델링',
    category: 'residential',
    location: '서울시 용산구 독서당로 한남더힐',
    size: 78,
    concept: '미니멀 럭셔리 & 바이오필릭 디자인',
    period: '8주 (약 2개월)',
    tags: ['전체 리모델링', '구조 변경', '대형 대리석 마감', '대면형 주방'],
    description: '공간의 레이아웃을 전면 개편하여, 거실과 주방을 하나로 아우르는 웅장한 대면형 구성을 설계해 드렸습니다. 테라스에서 불어오는 자연 채광을 극대화하기 위해 천장을 우물형으로 리파이닝하고 무몰딩 도장 공법을 적용했습니다.',
    images: [
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&q=80&w=1200'
    ],
    details: {
      hardware: 'Blum Legrabox 극초슬림 서랍재, Aventos 구동 힌지 장착 (오스트리아 최고급)',
      floor: '원목 마루 (이탈리아산 프리미엄 광폭 오크)',
      walls: '던에드워드 친환경 프리미엄 친환경 도장 마감 및 천연 라임스톤 플라스터',
      lighting: '조절용 다이얼 및 스마트 홈 루체플란 펜던트 조명 시스템'
    }
  },
  {
    id: 'res-2',
    title: '반포자이 펜트하우스 구조 변경 및 확장',
    category: 'residential',
    location: '서울시 서초구 반포동 반포자이',
    size: 60,
    concept: '웜 미니멀리즘 (Warm Minimalism)',
    period: '6주',
    tags: ['레이아웃 변경', '전체 도장', '히든도어', '무몰딩'],
    description: '복도를 따라 정렬된 벽면 전체를 히든도어로 마감하여 단순 투명한 미감을 연출했습니다. 보이지 않는 배관 배선 라인까지 인필 시공으로 정밀 매립하고, 주방가구는 이중 가스켓 밀폐 구조로 마감하여 냄새와 소음을 혁신적으로 줄였습니다.',
    images: [
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200'
    ],
    details: {
      hardware: 'Hettich Sensys 전도성 유압 댐퍼, 히든 경첩 매립형 시스템',
      floor: '수입 포셀린 타일 (스페인산 1200x600 대형 규격)',
      walls: '벤자민무어 Scuff-X 오염 프리미엄 친환경 수성 도장',
      lighting: 'CREE LED COB 타입 슬림 3인치 매입등 및 간접 라인 디밍 제어'
    }
  },
  {
    id: 'res-3',
    title: '트리마제 라운드 엣지 리모델링',
    category: 'residential',
    location: '서울시 성동구 성수동 트리마제',
    size: 38,
    concept: '소프트 유기적 곡선미와 우드 앤 화이트',
    period: '5주',
    tags: ['부분 리모델링', '욕실/주방 집중', '곡선 곡면 시공', '제작 가구'],
    description: '한강 전망을 조각하는 전면 프레임을 살리면서, 모든 기둥과 수직 모서리를 부드러운 라운드 엣지로 연출하여 시각적 완충 효과를 주었습니다. 거실장과 붙박이장은 천장고와 완벽 밀착 설계된 핸들리스 푸시 아웃 맞춤 가구입니다.',
    images: [
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1616137422495-1e9e46e2aa77?auto=format&fit=crop&q=80&w=1200'
    ],
    details: {
      hardware: 'Salice 비가시 내장형 피팅 시스템 (이탈리아 명품)',
      floor: '동화자연마루 그란데 프리미엄 대리석 마루',
      walls: '친환경 실크 벽지 (무지 패턴, 정밀 초배 후 이중 솔기 숨김 공법)',
      lighting: '간접 등박스 라운드 등바 및 마그네틱 트랙 매립 라이팅'
    }
  },
  {
    id: 'com-1',
    title: '청담 패션 부티크 메종 드 에토',
    category: 'commercial',
    location: '서울시 강남구 청담동 명품거리 호텔 인근',
    size: 45,
    concept: '모던 아키텍처럴 부티크',
    period: '5주',
    tags: ['상업 공간', '프리미엄 쇼룸', '인레이 카운터', '동선 최적화'],
    description: '고혹직인 브론즈 금속 인게이지 모티브와 프리미엄 하이글로시 매트 도장이 조화를 이루는 프리미엄 쇼룸입니다. 방문 고객의 동선을 공학적으로 계산하여 체류 시간과 집중도를 극대화할 수 있도록 공간을 세심하게 구획했습니다.',
    images: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1200'
    ],
    details: {
      hardware: 'Blum Tip-On Push 시스템 완벽 하역 슬라이더 탑재',
      floor: '셀프 레벨링 후 프리미엄 하이브리드 무광 에폭시 마감',
      walls: '마이크로시멘트 텍스처 수제 미장 마감',
      lighting: '실린더 스폿 무선 디밍 레일등 및 매치 오닉스 석재 백라이트'
    }
  },
  {
    id: 'com-2',
    title: '성수 헤리티지 스페셜티 에스프레소 바',
    category: 'commercial',
    location: '서울시 성동구 성수동 붉은벽돌 골목',
    size: 28,
    concept: '러프 인더스트리얼 & 럭셔리 스톤 터치',
    period: '4주',
    tags: ['에스프레소 바', '러프 마감', '대리석 아일랜드', '빈티지 조화'],
    description: '러프한 콘크리트 기둥의 질감을 고스란히 살리고, 중앙 바 카운터는 최상급 이탈리아산 칼라카타 대리석 통석 인필 시공했습니다. 커피 머신의 열기 배출과 잦은 세척 환경을 지지하는 완벽한 하부 구조 배관 시스템을 매설해 위생을 확보했습니다.',
    images: [
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&q=80&w=1200'
    ],
    details: {
      hardware: 'Sugatsune 스텐레스 고강도 방수 헤비 경첩 및 서포트 (일본 최고급 가구피팅)',
      floor: '콘크리트 폴리싱 고광택 표면 강화 강화제 도포',
      walls: '외부 점토벽돌 안착 및 내부 러프 콘크리트 표면 전용 하드웨어 발수 처리',
      lighting: '따뜻한 일출 전 톤 맞춤 2700K 필라멘트 디자이너 전구 조명 및 스카이 등박스'
    }
  }
];

export const TESTIMONIALS = [
  {
    name: '김지현 고객님 (한남더힐 78평형 입주자)',
    rating: 5,
    text: '인테리어를 하면서 스트레스 안 받긴 이번이 최초였어요. 안 보이는 싱크대 경첩 하나까지 최고급 Blum 브랜드를 꼼꼼히 체크해 주시며, 디테일한 수치 조율까지 디지털로 먼저 보여주어 믿음이 갔습니다. 완공된 마감 면을 보고 호텔급 완성도에 감탄했습니다.',
    tag: 'Residential 단지 리모델링'
  },
  {
    name: '박승우 대표님 (마이헤리티지 청담 쇼룸 대표)',
    rating: 5,
    text: '동선을 아름답게 설계해 주신 덕분에 방문하시는 고객들마다 내부 레이아웃이 특별하다고 극찬하세요. 디자인뿐 아니라 물건 수납을 위한 가구 하드웨어 구동 성능까지 압도적입니다. 아토디자인을 신뢰하길 정말 잘했다고 생각합니다.',
    tag: 'Commercial 스토어 인프라'
  },
  {
    name: '최윤정 고객님 (반포자이 60평형 입주자)',
    rating: 5,
    text: '여러 군데 견적을 상담받아 봤지만 아토디자인만큼 자재 하나하나의 디테일과 한 치의 비뚤어짐 없는 벽면 도장을 열성적으로 설명해 주시는 데는 없었어요. 예약 폼을 작성하고 소통을 시작했는데 대기 중인 주소에 직접 방문해 꼼꼼히 사전 실측해 주신 성의에 반했습니다.',
    tag: 'Residential 부분&전체 변경'
  }
];
export const PRESET_APARTMENTS = [
  '한남 더힐',
  '반포 자이',
  '압구정 현대아파트',
  '성수 트리마제',
  '나인원 한남',
  '개포 래미안 포레스트',
  '도곡 타워팰리스',
  '여의도 한양아파트',
  '대치 은마아파트',
  '상가/상업지구 타 구역 (직접 기입)'
];
