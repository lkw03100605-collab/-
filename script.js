// 1. 데이터셋 정의 (기본 데이터 + 지역별 예외 규칙)
const dataset = {
    items: [
        { id: "item_01", name: "투명 페트병", default_category: "플라스틱", default_guide: "내용물을 깨끗이 비우고 라벨을 완전히 제거한 뒤, 압착해서 페트병 전용 수거함에 배출하세요." },
        { id: "item_02", name: "음식물 묻은 배달용기", default_category: "플라스틱", default_guide: "물로 깨끗이 씻어서 배출하세요. 빨간 국물 자국이 지워지지 않는다면 재활용이 불가능하므로 일반쓰레기(종량제 봉투)로 버려야 합니다." },
        { id: "item_03", name: "컵라면 뚜껑 / 과자 봉지", default_category: "비닐", default_guide: "이물질을 씻어내고 투명 비닐봉지에 모아서 배출하세요. 딱지 모양으로 접어 버리면 선별장 기계가 인식하지 못하므로 펼쳐서 버려야 합니다." },
        { id: "item_04", name: "뽁뽁이 (에어캡) / 택배 비닐", default_category: "비닐", default_guide: "테이프나 송장 스티커를 가위로 완전히 오려낸 뒤 비닐류로 분리배출 하세요." },
        { id: "item_05", name: "우유팩 / 두유팩", default_category: "종이 / 팩", default_guide: "물로 헹군 후 가위로 잘라 펼쳐서 말린 뒤, 일반 종이류와 섞이지 않게 '종이팩 전용 수거함'에 따로 배출하세요." },
        { id: "item_06", name: "영수증 / 전단지", default_category: "일반쓰레기", default_guide: "혼합 재질(감열지)이거나 코팅이 되어 있어 종이로 재활용할 수 없습니다. 종량제 봉투에 버려주세요." },
        { id: "item_07", name: "맥주병 / 소주병", default_category: "유리", default_guide: "안의 이물질을 비우고 유리로 배출하세요. 병뚜껑은 캔류로 따로 분리합니다. 빈용기보증금 마크가 있다면 마트에서 환급받을 수 있습니다." },
        { id: "item_08", name: "거울 / 도자기 / 깨진 유리", default_category: "일반쓰레기", default_guide: "재활용이 불가능한 특수 폐기물입니다. 수거 기사님이 다치지 않게 신문지에 싸서 '불연성 쓰레기 봉투(마대자루)'에 넣어 배출하세요." },
        { id: "item_09", name: "달걀껍질 / 조개껍데기", default_category: "일반쓰레기", default_guide: "가축의 사료로 재활용할 수 없을 정도로 딱딱한 껍질은 음식물 쓰레기가 아닌 일반 쓰레기(종량제 봉투)입니다." },
        { id: "item_10", name: "닭뼈 / 족발뼈 / 과일 씨앗", default_category: "일반쓰레기", default_guide: "동물의 뼈나 복숭아, 감 등 딱딱한 과일의 씨앗은 분쇄가 불가능하므로 일반 쓰레기로 분류됩니다." }
    ],
    regional_rules: {
        seoul_gangnam: {
            region_name: "서울특별시 강남구",
            item_overrides: {
                "item_03": { category: "비닐 (요일제 배출)", special_guide: "⚠️ 강남구 안내: 비닐류와 투명 페트병은 지정된 요일(목요일) 야간에만 배출할 수 있는 '품목별 요일제'를 시행 중입니다." },
                "item_01": { category: "플라스틱 (요일제 배출)", special_guide: "⚠️ 강남구 안내: 투명 페트병은 목요일 야간에 전용 수거함이나 투명 봉투에 담아 따로 배출해야 합니다." }
            }
        },
        busan_haeundae: {
            region_name: "부산광역시 해운대구",
            item_overrides: {
                "item_02": { special_guide: "⚠️ 해운대구 안내: 단독주택지역은 배달용기 등 재활용품을 화/목/일요일 밤에만 집 앞에 배출해야 합니다." },
                "item_05": { special_guide: "⚠️ 해운대구 안내: 동 행정복지센터로 우유팩을 모아가면 종량제 봉투나 화장지로 교환해주는 사업을 진행 중입니다." }
            }
        }
    }
};

// 2. DOM 요소 가져오기
const regionSelect = document.getElementById('region-select');
const searchInput = document.getElementById('search-input');
const tabButtons = document.querySelectorAll('.tab-btn');
const guideList = document.getElementById('guide-list');

// 현재 상태 값 저장
let currentRegion = 'default';
let currentCategory = 'all';
let searchQuery = '';

// 3. 핵심 비즈니스 로직: 품목 데이터 가공 함수 (지역 규칙 연동)
function getProcessedItems() {
    return dataset.items.map(item => {
        const regionRule = dataset.regional_rules[currentRegion];
        
        // 해당 지역에 이 아이템에 대한 예외 규칙이 존재하는지 확인
        if (regionRule && regionRule.item_overrides && regionRule.item_overrides[item.id]) {
            const override = regionRule.item_overrides[item.id];
            return {
                ...item,
                category: override.category || item.default_category, // 카테고리 덮어쓰기 가능
                special_guide: override.special_guide || null
            };
        }
        
        // 예외가 없다면 기본 데이터 그대로 사용
        return {
            ...item,
            category: item.default_category,
            special_guide: null
        };
    });
}

// 4. 화면 렌더링 함수
function render() {
    guideList.innerHTML = ''; // 기존 리스트 초기화
    const processedItems = getProcessedItems();

    // 필터링 규칙 (검색어 조건 && 카테고리 조건)
    const filteredItems = processedItems.filter(item => {
        const matchesSearch = item.name.includes(searchQuery);
        const matchesCategory = (currentCategory === 'all' || item.category.includes(currentCategory));
        return matchesSearch && matchesCategory;
    });

    if (filteredItems.length === 0) {
        guideList.innerHTML = `<p style="text-align:center; color:#999; padding:20px;">검색 결과가 없습니다. 😭</p>`;
        return;
    }

    // 필터링된 데이터를 바탕으로 HTML 카드 생성
    filteredItems.forEach(item => {
        const card = document.createElement('div');
        card.className = 'guide-card';

        // 대분류에 맞는 배지 클래스 매칭
        let badgeClass = 'normal';
        if(item.category.includes('플라스틱')) badgeClass = 'plastic';
        else if(item.category.includes('비닐')) badgeClass = 'viny';
        else if(item.category.includes('종이')) badgeClass = 'paper';
        else if(item.category.includes('유리')) badgeClass = 'glass';

        // 카드 내부 구조 짜기
        card.innerHTML = `
            <div class="card-header">
                <span class="card-title">${item.name}</span>
                <span class="badge ${badgeClass}">${item.category}</span>
            </div>
            ${item.special_guide ? `<div class="special-banner">${item.special_guide}</div>` : ''}
            <div class="default-guide">${item.default_guide}</div>
        `;
        guideList.appendChild(card);
    });
}

// 5. 이벤트 리스너 등록

// 지역 변경 시
regionSelect.addEventListener('change', (e) => {
    currentRegion = e.target.value;
    render();
});

// 검색어 입력 시
searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim();
    render();
});

// 카테고리 탭 클릭 시
tabButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        // 기존 활성화 탭 해제 및 새 탭 활성화
        tabButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');

        currentCategory = e.target.getAttribute('data-category');
        render();
    });
});

// 앱 최초 실행 시 초기 화면 렌더링
render();