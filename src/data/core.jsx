// ═══ KAMP v3 코어 모듈 (데이터·유틸·공통 UI) — scripts/split.js 로 생성 ═══
import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
const h = React.createElement; // 원본 단일파일의 전역 h 관례 유지


const AI = {

  async ask(systemPrompt, userMsg, opts={}) {
    try {
      const body = {
        model: "claude-sonnet-4-6",
        max_tokens: opts.maxTokens || 1000,
        system: systemPrompt,
        messages: opts.messages || [{role: "user", content: userMsg}]
      };
      if (opts.webSearch) {
        body.tools = [{"type":"web_search_20250305","name":"web_search"}];
      }
      // 엔드포인트 체인: 프록시(/api/ai, 키 서버보관) 우선 → 직접호출 폴백(아티팩트 환경용)
      const endpoints = [
        (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_AI_ENDPOINT) || "/api/ai",
        "https://api.anthropic.com/v1/messages"
      ];
      let res = null;
      for (const ep of endpoints) {
        try {
          res = await fetch(ep, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(body)
          });
          if (res.status !== 404 && res.status !== 503) break; // 프록시 미배포/미설정 시 다음 후보
        } catch(_) { res = null; }
      }
      if (!res) return null;
      if (!res.ok) {
        const errText = await res.text().catch(()=>"");
        console.error("AI API HTTP "+res.status+":", errText.substring(0,200));
        return res.status===429 ? "⚠️ 요청이 너무 많습니다. 잠시 후 다시 시도하세요." : null;
      }
      const data = await res.json();
      return data.content?.map(b => b.text || "").filter(Boolean).join("\n") || "";
    } catch(e) {
      console.error("AI API Error:", e);
      return "⚠️ AI 연결에 실패했습니다. 네트워크를 확인하세요.";
    }
  },

  async askJSON(systemPrompt, userMsg, opts={}) {
    const raw = await AI.ask(systemPrompt + "\n\n반드시 JSON만 출력하세요. 마크다운 코드블록 없이 순수 JSON만.", userMsg, opts);
    if (!raw) return null;
    try {
      const clean = raw.replace(/```json|```/g, "").trim();
      return JSON.parse(clean);
    } catch(e) {
      console.error("JSON Parse Error:", e, raw?.substring(0,200));
      return null;
    }
  }
};

const STORE = {
  async get(key) {
    try { const r = await window.storage.get(key); return r ? JSON.parse(r.value) : null; }
    catch { return null; }
  },
  async set(key, val) {
    try { await window.storage.set(key, JSON.stringify(val)); return true; }
    catch { return false; }
  },
  async list(prefix) {
    try { const r = await window.storage.list(prefix); return r?.keys || []; }
    catch { return []; }
  }
};
const AI_CACHE = new Map();
const cachedAsk = async (key, sysP, userM, opts) => {
  if (AI_CACHE.has(key)) { const c = AI_CACHE.get(key); if (Date.now() - c.ts < 3600000) return c.val; }
  const r = await AI.ask(sysP, userM, opts);
  if (r && !r.startsWith("⚠️")) AI_CACHE.set(key, { val: r, ts: Date.now() });
  return r;
};
const ORG_TYPES = {
  PERMANENT: { name: "영구기록물관리기관", icon: "🏛️", color: "#B91C1C" },
  ARCHIVE: { name: "기록원·기록관", icon: "🗄️", color: "#1D4ED8" },
  GOVT_REC: { name: "정부부처 기록관", icon: "🏢", color: "#0E7490" },
  LOCAL_REC: { name: "지자체 기록관", icon: "🏘️", color: "#0891B2" },
  EDU_REC: { name: "교육청 기록관", icon: "🎓", color: "#4338CA" },
  PUBLIC_REC: { name: "공공기관 기록관", icon: "🏦", color: "#4F46E5" },
  MUSEUM: { name: "박물관", icon: "🖼️", color: "#7C3AED" },
  LIBRARY: { name: "도서관", icon: "📚", color: "#059669" },
  EXHIBIT: { name: "전시관·기념관·역사관", icon: "🏗️", color: "#D97706" },
  PRIVATE: { name: "민간기업 기념관·역사관", icon: "🏭", color: "#BE185D" },
};

const REGIONS = ["전체","서울","세종","대전","부산","경기","인천","대구","광주","제주","강원","충남","충북","전남","전북","경남","경북","울산"];

const mk = (id,nm,tp,rg,est,hd,st,vi,bg,d,p,a,e,ss,desc,str,iss,prj) => ({
  id,name:nm,type:tp,region:rg,est,holdings:hd,staff:st,visitors:vi,budget:bg,
  digital:d,preservation:p,access:a,education:e,status:ss,desc,
  strengths:str||[],issues:iss||[],projects:prj||[]
});

const INSTITUTIONS = [

  mk("NAK","국가기록원","PERMANENT","대전",1969,"737만건(일반579만·시청각35만·총독부85만·간행물37만)",350,125000,680,94,90,78,85,"excellent","행정안전부 소속 중앙기록물관리기관 (1962 내각사무처 촬영실→1969 총무처 정부기록보존소→2004 국가기록원). 본원(대전)+나라기록관(성남)+역사기록관(부산)+행정기록관(대전) 4개소 운영. 5개 기록정보센터(서울·성남·대전·광주·부산). 원장: 고위공무원단 가등급",["전자기록관리시스템(RMS)","기록관리 표준·지침 수립","기록관리교육센터 운영","RAMP 플랫폼(48개 중앙행정기관 확산)","세계기록유산(ICDH) 허브"],["민간기록 수집 확대","디지털 장기보존"],["차세대 RMS 구축","AI 자동분류","디지털 아카이브 고도화","공공기록물법 개정"]),
  mk("PAK","대통령기록관","PERMANENT","세종",2007,"3,132만건(전자189만·비전자174만·시청각394만·행정박물1.6만·웹1,444만건)",46,45000,310,90,92,72,80,"good","행정안전부 소속 영구기록물관리기관 (2007.11.30 발족, 2021 행안부장관 직속 독립). 세종시 다솜로 250. 관장: 고위공무원단 나등급. 역대 대통령기록물의 수집·분류·평가·보존·폐기 및 서비스. 행정기획과·생산지원과 등 운영",["대통령기록물 관리·공개열람","구술기록 수집","대통령기록전시관 운영(2,300㎡)"],["비공개기록 접근","대통령지정기록물 보호"],["역대 대통령기록 디지털화","통합 대통령기록관 건립 추진"]),
  mk("NAN","국회기록원","PERMANENT","서울",2026,"800만건",45,12000,95,82,85,70,65,"good","국회 소속 차관급 독립기관 (2025.10.26 국회기록원법 통과→2026.1.12 시행, 국회기록보존소에서 승격, 입법부 최초 영구기록물관리기관, 300개 헌법기관 기록물 수집·관리)",["의정기록 관리","회의록 아카이브","입법기록 연구","교섭단체·정당 기록물 수집"],["조직 완비·청사 확보","국회기록원장 임명"],["의정기록 디지털 아카이브","개원기념 기획전시(2026.4월 예정)"]),
  mk("SMA","서울기록원","PERMANENT","서울",2019,"430만건",60,85000,120,91,88,90,92,"excellent","서울특별시 디지털도시국 소속 지방기록물관리기관 (2019.5.15 개원, 은평구 녹번동 서울혁신파크, 4개과: 기록정책과·보존서비스과·운영지원과·기록수집과)",["시민참여 기록","도시기록화","기록문화 확산","기록관리기준표 관리","서울기록페어"],["공간 확충","차세대 SDA 클라우드 전환"],["서울기억저장소","시민기록 프로젝트","기후·환경 기록화"]),
  mk("GNA","경상남도기록원","PERMANENT","경남",2018,"22만권(이관 진행중)",40,28000,65,88,85,82,80,"good","경상남도청 소속, 전국 최초 지방기록물관리기관 (2018.5.21 개원, 창원시 의창구 사림로45번길 75, 사업비 127억원, 연면적 6,584㎡, B1-5F, 56만점 수용)",["지역기록 수집","기록문화 교육·체험","시민참여 아카이브","민간기록물 기증·수집"],["공간 확충","이관 속도"],["경남 마을기록 프로젝트","산업유산 기록화","민간기록물 수집기본계획(2023-2027)"]),
  mk("CJA","청주기록원","PERMANENT","충북",2022,"120만건",15,8000,25,82,78,80,76,"good","충청북도 청주시 소속 시·군·구기록물관리기관 (2022.1 최초 설치). 기초지방자치단체 최초 영구기록물관리기관. 직지심체요절 관련 기록 연계, 시민기록·지역사 아카이브 운영",["시민기록","직지기록 연계","지역사 아카이브"],["인력 확충"],["청주 시민기록 프로젝트"]),
  mk("ICA","이천시립기록원","PERMANENT","경기",2025,"이관 예정",8,3000,15,78,74,76,72,"good","경기도 최초·전국 10번째 영구기록물관리기관 (2025.5.16 출범, 이천시기록관에서 승격, 기초지자체 두번째, 마을기록인단 2017년부터 운영, 디지털아카이브시스템·웹아카이빙시스템 구축)",["시민기록·마을기록","디지털아카이브","웹아카이빙","기록문화복지"],["인력·공간 확충"],["이천기록유산 수집·보존·활용","마을기록인단 운영","일상이천점 발간"]),
  mk("GGA","경기도기록원(설립추진)","PERMANENT","경기",2027,"0건(200만권 수용 목표)",5,0,130,70,65,60,55,"normal","경기도 영구기록물관리기관 (구 도청사 리모델링, 수원 팔달구 효원로1, 근대문화유산 제688호, 사업비 299억원, 부지 65,900㎡, 건축연면적 13,052㎡, 구관·제1별관·행정도서관 활용)",["설립 추진","기본계획 수립","조례 제정 완료"],["예산 확보","건립 일정 지연(원래 2024 목표)"],["경기 기록관리 체계 구축","31개 시군 기록물 통합관리"]),
  mk("MIL","군사편찬연구소","ARCHIVE","서울",1970,"1,200만건",120,8000,150,75,88,60,72,"normal","국방부 소속 군사편찬 전문기관 (1970 전사편찬위원회→2000 군사편찬연구소). 6.25전쟁 등 군사기록물의 수집·편찬·보존·연구. 조선왕조실록 태백산사고본 관련 기록물 포함",["전쟁기록 보존","군사편찬"],["비밀기록 공개"],["6.25 기록 디지털화"]),
  mk("SCOURT","법원기록관리센터","ARCHIVE","서울",1988,"5,200만건",65,5000,110,78,86,62,60,"normal","대법원 소속 헌법기관 기록관리 담당 (영구기록물관리기관 미설립). 대법원 및 각급 법원의 판결문·사법기록 보존·관리. 판결문 디지털 아카이브 운영",["판결문 아카이브","사법기록 보존"],["디지털 전환"],["판결문 디지털 아카이브"]),
  mk("CNST","헌법재판소 기록관","ARCHIVE","서울",1988,"350만건",15,3000,35,80,82,68,62,"good","헌법재판소 소속 헌법기관 기록관리 담당 (영구기록물관리기관 미설립). 헌법재판 결정문·변론자료·연구기록 보존·관리",["헌법재판 기록","결정문 아카이브"],["접근성 향상"],["헌법재판 기록 디지털화"]),
  mk("BAI","감사원 기록관","ARCHIVE","서울",1963,"1,800만건",20,2000,40,82,84,60,58,"normal","감사원 소속 헌법기관기록물관리기관. 감사보고서·감사결과·징계자료 등 감사 관련 기록물의 보존·관리",["감사기록 관리","감사보고서 아카이브"],["비공개 기록"],["감사기록 디지털화"]),
  mk("ELEC","선거기록보존소","ARCHIVE","경기",1963,"900만건",18,5000,30,80,82,72,65,"good","중앙선거관리위원회 소속 헌법기관 기록관리 담당 (영구기록물관리기관 미설립). 선거·국민투표·정당관련 기록물 보존·관리. 역대 선거자료 디지털 아카이브",["선거기록 관리","선거자료 아카이브"],["디지털화 속도"],["선거기록 디지털 아카이브"]),

  mk("REC_MOIS","행정안전부 기록관","GOVT_REC","세종",2008,"3,200만건",12,0,25,92,85,80,78,"excellent","행정안전부(기록관리 주무부처) 자체 기록관 (세종시). 공공기록물법 소관. 기록관리 정책 총괄·전자정부 기록 관리",["기록관리 정책 총괄","전자정부 기록"],["법령 현대화"],["공공기록물법 개정"]),
  mk("REC_MOFA","외교부 기록관","GOVT_REC","서울",1970,"2,800만건",10,0,20,85,88,55,65,"good","외교부 자체 기록관 (서울). 외교문서·조약·국제협정·재외공관 기록물 관리·보존. 외교사료관 운영",["외교문서 관리","조약기록 보존"],["비공개기록"],["외교기록 디지털 아카이브"]),
  mk("REC_MOJ","법무부 기록관","GOVT_REC","경기",1970,"1,800만건",8,0,18,80,82,65,60,"normal","법무 행정기록물의 관리·보존",["법무기록 관리","출입국기록"],["디지털화"],["법무기록 전자화"]),
  mk("REC_MND","국방부 기록관","GOVT_REC","서울",1970,"4,500만건",15,0,30,78,85,52,62,"normal","국방부 자체 기록관 (서울). 국방정책·군사행정·안보관련 기록물 관리. 비밀등급 기록물 다수 보유",["군사행정기록","안보기록"],["비밀등급 관리"],["국방기록 디지털 전환"]),
  mk("REC_MOEF","기획재정부 기록관","GOVT_REC","세종",2008,"1,500만건",8,0,18,88,80,72,68,"good","재정·경제 정책기록물의 관리·보존",["재정정책 기록","경제통계"],["기록 이관율"],["정책기록 디지털화"]),
  mk("REC_MOE","교육부 기록관","GOVT_REC","세종",2008,"1,200만건",7,0,15,85,78,70,72,"good","교육 정책기록물의 관리·보존",["교육정책 기록","학제개편 기록"],["기록 체계화"],["교육기록 통합관리"]),
  mk("REC_MSIT","과학기술정보통신부 기록관","GOVT_REC","세종",2017,"600만건",6,0,14,90,78,75,70,"good","과학기술·ICT 정책기록물의 관리·보존",["과기정책 기록","ICT 기록"],["체계화"],["과기기록 디지털화"]),
  mk("REC_MCST","문화체육관광부 기록관","GOVT_REC","세종",2008,"900만건",7,0,16,84,80,78,75,"good","문화·관광 정책기록물의 관리·보존",["문화정책 기록"],["기록 활용"],["문화기록 통합 플랫폼"]),
  mk("REC_MOHW","보건복지부 기록관","GOVT_REC","세종",2008,"2,100만건",9,0,20,86,82,70,68,"good","보건복지 정책기록물의 관리·보존",["복지정책 기록","감염병 기록"],["민감기록"],["코로나19 기록 아카이브"]),
  mk("REC_ME","환경부 기록관","GOVT_REC","세종",2008,"800만건",6,0,14,82,78,72,65,"normal","환경 정책기록물의 관리·보존",["환경정책 기록","기후변화 기록"],["이관율"],["환경기록 디지털화"]),
  mk("REC_MOEL","고용노동부 기록관","GOVT_REC","세종",2008,"1,100만건",7,0,15,83,79,68,64,"normal","고용·노동 정책기록물의 관리·보존",["노동정책 기록"],["체계화"],["노동기록 디지털화"]),
  mk("REC_MOGEF","여성가족부 기록관","GOVT_REC","서울",2001,"400만건",5,0,10,80,75,70,65,"normal","양성평등·가족 정책기록물의 관리·보존",["양성평등 기록"],["소규모 인력"],["정책기록 디지털화"]),
  mk("REC_MLTM","국토교통부 기록관","GOVT_REC","세종",2008,"2,500만건",10,0,22,84,82,68,66,"good","국토·교통 정책기록물의 관리·보존",["국토개발 기록"],["방대한 기록량"],["국토기록 디지털화"]),
  mk("REC_MOF","해양수산부 기록관","GOVT_REC","세종",2013,"700만건",6,0,13,80,78,66,62,"normal","해양·수산 정책기록물의 관리·보존",["해양정책 기록"],["체계화"],["해양기록 디지털화"]),
  mk("REC_MOTIE","산업통상자원부 기록관","GOVT_REC","세종",2008,"1,300만건",7,0,16,85,80,70,68,"good","산업·통상·에너지 정책기록물",["산업정책 기록"],["이관율"],["산업기록 디지털화"]),
  mk("REC_MAFRA","농림축산식품부 기록관","GOVT_REC","세종",2008,"1,000만건",6,0,14,81,78,66,64,"normal","농업·축산·식품 정책기록물",["농정기록"],["활용 부족"],["농정기록 디지털화"]),
  mk("REC_SME","중소벤처기업부 기록관","GOVT_REC","세종",2017,"350만건",5,0,10,82,76,68,62,"normal","중소기업·벤처 정책기록물",["중소기업 정책기록"],["기록축적"],["정책기록 체계화"]),
  mk("REC_MPVA","국가보훈부 기록관","GOVT_REC","세종",2023,"1,600만건",8,0,16,80,84,72,70,"good","보훈 관련 정책기록물의 관리·보존",["보훈기록 관리","독립유공자 기록"],["디지털 전환"],["보훈기록 디지털 아카이브"]),

  mk("LC_SEOUL","서울특별시 기록관","LOCAL_REC","서울",2000,"3,500만건",40,0,80,88,82,85,80,"excellent","서울시 행정기록물 관리",["시민기록","도시기록화"],["이관율"],["스마트 기록관리"]),
  mk("LC_BUSAN","부산광역시 기록관","LOCAL_REC","부산",2005,"1,200만건",18,0,35,80,78,76,72,"normal","부산시 행정기록물 관리",["부산항 기록"],["인력 부족"],["부산 도시기록화"]),
  mk("LC_DAEGU","대구광역시 기록관","LOCAL_REC","대구",2005,"950만건",15,0,28,78,76,74,70,"normal","대구시 행정기록물 관리",["섬유산업 기록"],["디지털화"],["대구기록 디지털화"]),
  mk("LC_INCHEON","인천광역시 기록관","LOCAL_REC","인천",2005,"1,100만건",16,0,32,80,78,76,72,"normal","인천시 행정기록물 관리",["개항기록"],["시설 확충"],["개항기록 아카이브"]),
  mk("LC_GWANGJU","광주광역시 기록관","LOCAL_REC","광주",2005,"800만건",14,0,25,79,78,78,75,"normal","광주시 행정기록물 관리",["5.18 관련 기록"],["인력"],["민주기록 연계"]),
  mk("LC_DAEJEON","대전광역시 기록관","LOCAL_REC","대전",2005,"750만건",12,0,22,78,76,72,68,"normal","대전시 행정기록물 관리",["과학도시 기록"],["활용"],["대전기록 디지털화"]),
  mk("LC_ULSAN","울산광역시 기록관","LOCAL_REC","울산",2005,"600만건",10,0,20,76,74,70,66,"normal","울산시 행정기록물 관리",["산업도시 기록"],["전문인력"],["산업기록화"]),
  mk("LC_SEJONG","세종특별자치시 기록관","LOCAL_REC","세종",2012,"250만건",8,0,18,85,80,78,75,"good","세종시 행정기록물 관리",["행정중심도시 기록"],["기록 축적"],["세종 도시기록화"]),
  mk("LC_GG","경기도 기록관","LOCAL_REC","경기",2000,"2,800만건",25,0,55,84,80,78,76,"good","경기도 행정기록물 관리",["마을기록"],["방대한 기록량"],["마을기록 프로젝트"]),
  mk("LC_GW","강원특별자치도 기록관","LOCAL_REC","강원",2005,"550만건",10,0,18,74,72,68,65,"normal","강원도 행정기록물 관리",["동계올림픽 기록"],["접근성"],["올림픽 아카이브"]),
  mk("LC_CB","충청북도 기록관","LOCAL_REC","충북",2005,"500만건",9,0,16,75,73,68,64,"normal","충북 행정기록물 관리",["과학산업 기록"],["인력"],["디지털화"]),
  mk("LC_CN","충청남도 기록관","LOCAL_REC","충남",2005,"600만건",10,0,18,76,74,70,66,"normal","충남 행정기록물 관리",["백제문화 기록"],["시설"],["문화기록 아카이브"]),
  mk("LC_JB","전북특별자치도 기록관","LOCAL_REC","전북",2005,"480만건",9,0,15,74,72,68,65,"normal","전북 행정기록물 관리",["전통문화 기록"],["예산"],["전통문화기록화"]),
  mk("LC_JN","전라남도 기록관","LOCAL_REC","전남",2005,"520만건",9,0,16,73,72,66,64,"normal","전남 행정기록물 관리",["남도문화 기록"],["접근성"],["남도기록 아카이브"]),
  mk("LC_GB","경상북도 기록관","LOCAL_REC","경북",2005,"580만건",10,0,17,75,74,68,66,"normal","경북 행정기록물 관리",["유교문화 기록"],["디지털화"],["문화기록 디지털화"]),
  mk("LC_GN","경상남도 기록관","LOCAL_REC","경남",2005,"620만건",10,0,18,76,74,70,66,"normal","경남 행정기록물 관리",["조선산업 기록"],["인력"],["산업기록 아카이브"]),
  mk("LC_JJ","제주특별자치도 기록관","LOCAL_REC","제주",2006,"380만건",8,0,14,77,75,72,70,"normal","제주도 행정기록물 관리",["4.3 행정기록"],["시설"],["제주기록 디지털화"]),

  mk("ED_SEOUL","서울시교육청 기록관","EDU_REC","서울",2000,"2,200만건",12,0,22,85,80,76,78,"good","서울 교육기록물 관리",["교육정책 기록"],["이관율"],["교육기록 통합관리"]),
  mk("ED_BUSAN","부산시교육청 기록관","EDU_REC","부산",2000,"900만건",6,0,12,78,74,70,72,"normal","부산 교육기록물 관리",["교육기록"],["인력"],["디지털화"])
];
const COLLECTIONS = {
  "NAK":{categories:[
    {icon:"📄",name:"일반 공공기록물",count:"579만건",note:"중앙·지방 공공기관 이관 기록"},
    {icon:"🏛️",name:"총독부 기록물",count:"85만건",note:"일제강점기 조선총독부 생산 원본"},
    {icon:"🎞️",name:"시청각 기록물",count:"35만건",note:"사진·영상·음성 기록"},
    {icon:"📰",name:"정부간행물",count:"37만건",note:"관보·백서·통계연보 등"},
    {icon:"🗺️",name:"지적·도면기록",count:"350만건",note:"토지/임야조사부·지적원도 등"},
    {icon:"🏛️",name:"행정박물",count:"5.2만점",note:"관인·훈포장·현판 등"}],highlights:["유네스코 세계기록유산: 5·18 기록물, 산림녹화 기록물","조선왕조실록 태백산 사고본 소장","조선총독부 기록물 원본 85만건","일제강점기 토지·임야 기록물"]},
  "NMK":{categories:[
    {icon:"🏺",name:"고고유물",count:"8.5만점",note:"선사~통일신라 출토유물"},
    {icon:"🖼️",name:"서화·회화",count:"4.2만점",note:"인왕제색도(국보), 추성부도(보물)"},
    {icon:"🎎",name:"조각·공예",count:"6.3만점",note:"금동반가사유상(국보 78·83호)"},
    {icon:"📖",name:"전적·서예",count:"2.8만점",note:"월인석보, 고문서, 한글자료"},
    {icon:"🌍",name:"아시아·세계",count:"1.5만점",note:"신안해저유물 2.4만점 포함"},
    {icon:"🎁",name:"이건희 컬렉션",count:"2.3만점",note:"국보 14건·보물 46건 포함"}],highlights:["국보·보물 총 433건 소장","이건희 기증 9,797건 23,317점(전적 4,176건, 도자기 2,938건, 서화 783건)","금동반가사유상 2구(국보 78·83호)","겸재 정선 인왕제색도(국보)","22개 수장고 총 1.2만㎡"]},
  "NLK":{categories:[
    {icon:"📚",name:"국내 도서",count:"941만권",note:"납본 수집 국내 출판물"},
    {icon:"🌐",name:"국외 도서",count:"158만권",note:"해외 수집 자료"},
    {icon:"📜",name:"고서·고문헌",count:"29만권",note:"조선시대 고서·고문헌"},
    {icon:"📰",name:"연속간행물",count:"48만종",note:"신문·잡지·학술지"},
    {icon:"💿",name:"비도서자료",count:"179만건",note:"CD·DVD·마이크로필름"},
    {icon:"💻",name:"디지털 콘텐츠",count:"1.1억건",note:"전자자료·웹아카이브"}],highlights:["총장서 1,308만 여권(2021년 기준)","2015년 5월 천만 장서 달성","국가 납본도서관(도서관법 제21조)","국립디지털도서관 운영(2009~)","기록매체박물관(2018~)"]},
  "WMMK":{categories:[
    {icon:"🎖️",name:"훈장·기장",count:"2.5만점",note:"각국 군사 훈포장류"},
    {icon:"🔫",name:"무기·장비",count:"1만여점",note:"옥외전시 대형장비 포함"},
    {icon:"📸",name:"사진·영상",count:"18만건",note:"6·25전쟁 등 전쟁 시청각 기록"},
    {icon:"📄",name:"문서·도서",count:"6.8만건",note:"작전문서·일지·편지"},
    {icon:"👤",name:"유품·기증품",count:"5천점",note:"참전용사 유품, 양헌수 유물 102점"}],highlights:["총 소장유물 33,000여 점, 전시 10,000여 점","B-52 폭격기(미국 외 세계 3곳만 전시)","전사자 명비 21만 명 이름 각인","6개 실내전시실(호국추모실·전쟁역사실·6·25전쟁실·해외파병실·국군발전실·대형장비실)"]},
  "IKH":{categories:[
    {icon:"📜",name:"독립운동 문서",count:"5.8만건",note:"독립선언서·외교문서·재판기록"},
    {icon:"📸",name:"사진·영상",count:"4.2만건",note:"독립운동가 사진·영상기록"},
    {icon:"👤",name:"유품·기증품",count:"2.8만점",note:"독립운동가 유품"},
    {icon:"📖",name:"도서·간행물",count:"2.5만권",note:"독립운동 관련 서적"}],highlights:["3·1독립선언서 원본","대한민국 임시정부 관련 기록물","독립운동가 구술기록 1,200건","7개 전시관(겨레의 뿌리관~통일염원관)"]},
  "NFK":{categories:[
    {icon:"👗",name:"복식·직물",count:"3.8만점",note:"전통 의복·장신구"},
    {icon:"🏠",name:"생활용품",count:"5.2만점",note:"전통 생활사 자료"},
    {icon:"🎭",name:"의례·신앙",count:"2.8만점",note:"관혼상제·민간신앙 자료"},
    {icon:"🎨",name:"민속화·문서",count:"3.2만점",note:"풍속화·민속 기록"}],highlights:["총 소장품 15만여 점","한국 생활문화 DB","세시풍속 기록 아카이브","민속 영상자료 8,000건"]},
  "NMCK":{categories:[
    {icon:"🖼️",name:"한국현대미술",count:"8.5만점",note:"회화·조각·설치·사진"},
    {icon:"📹",name:"미디어아트",count:"1.5만점",note:"백남준 등 영상·뉴미디어"},
    {icon:"📖",name:"미술 아카이브",count:"2만건",note:"작가자료·전시자료"}],highlights:["이건희 컬렉션 1,494점(기증 후 소장품 1만점 시대)","백남준 미디어아트 컬렉션","3관(과천·서울·청주) 운영"]},
  "NAL":{categories:[
    {icon:"📚",name:"단행본",count:"380만권",note:"인문·사회·과학 분야"},
    {icon:"📰",name:"연속간행물",count:"82만종",note:"국내외 학술지·잡지"},
    {icon:"⚖️",name:"법률정보",count:"120만건",note:"법률DB·판례·의안"},
    {icon:"📄",name:"의정자료",count:"130만건",note:"의사록·회의록·속기록"}],highlights:["총 장서 700만여 권","입법정보 분석 서비스","의정자료 400만건","공공기관 납본(국회도서관법 제7조)"]},
  "KISTI":{categories:[
    {icon:"📑",name:"학술논문",count:"1.2억건",note:"NDSL/ScienceON 학술DB"},
    {icon:"📊",name:"연구데이터",count:"5,000만건",note:"과학기술 데이터"},
    {icon:"📰",name:"과기정보",count:"3,500만건",note:"특허·표준·보고서"}],highlights:["NDSL 학술논문 1.2억건","슈퍼컴퓨터 6호기 '누리온' 운영","과학기술 AI 분석 시스템"]},
  "GJM518":{categories:[
    {icon:"📄",name:"5·18 문서",count:"5.2만건",note:"수사기록·재판기록·성명서"},
    {icon:"📸",name:"사진·영상",count:"3.8만건",note:"5·18 당시 사진·영상"},
    {icon:"🎤",name:"구술기록",count:"1,500건",note:"증언자 구술 녹취"},
    {icon:"👤",name:"유품·기증품",count:"1.5만점",note:"피해자·시민 유품"}],highlights:["유네스코 세계기록유산 등재(2011년)","5·18 민주화운동 원본 기록","피해자 증언 녹취 1,500건","9개 기록유산 목록(군 작전일지, 김대중 내란음모 재판기록 등)"]},
  "PR_KBS":{categories:[
    {icon:"📹",name:"방송영상",count:"8,500만건",note:"TV·라디오 방송 기록"},
    {icon:"🎵",name:"음원·음반",count:"1,200만건",note:"방송 음원 아카이브"},
    {icon:"📄",name:"방송대본",count:"2,000만건",note:"대본·기획안·보도자료"},
    {icon:"📸",name:"보도사진",count:"350만건",note:"뉴스·다큐 사진"}],highlights:["한국 최대 방송 아카이브","70년 방송역사 기록","AI 메타데이터 자동 태깅"]},
  "NWMK":{categories:[
    {icon:"📖",name:"한글 자료",count:"1.5만점",note:"훈민정음 해례본 복제, 한글 고문헌"},
    {icon:"📜",name:"고문서·전적",count:"8천점",note:"한글 편지·일기·교서"},
    {icon:"🎨",name:"한글 예술품",count:"7천점",note:"서예·타이포그래피·디자인"}],highlights:["한글 전문 박물관(세계 유일)","한글 디지털 아카이브","국립한글박물관 개관(2014)"]},
  "WHMK":{categories:[
    {icon:"📄",name:"근현대 문서",count:"10만건",note:"개화기~현대 정부문서·사회자료"},
    {icon:"📸",name:"사진·영상",count:"8만건",note:"근현대사 시청각 기록"},
    {icon:"🎎",name:"유물·생활사",count:"4만점",note:"근현대 생활사 자료"}],highlights:["총 소장품 22만점","대한민국 근현대사 전문 박물관","광복 80년사 아카이브","대통령기록 연계 전시"]},
  "SMA":{categories:[
    {icon:"📄",name:"행정기록물",count:"380만건",note:"서울시 영구기록물"},
    {icon:"📸",name:"시청각기록",count:"35만건",note:"사진·영상·음성"},
    {icon:"🗺️",name:"도면·지도",count:"15만건",note:"서울 도시기록 도면류"}],highlights:["서울특별시 영구기록물관리기관(2019 개원)","서울기억저장소 운영","시민기록 프로젝트","도시기록화 사업"]},
  "GNA":{categories:[
    {icon:"📄",name:"행정기록물",count:"300만건",note:"경남 영구기록물"},
    {icon:"📸",name:"시청각기록",count:"30만건",note:"사진·영상·구술"},
    {icon:"🏭",name:"산업유산기록",count:"20만건",note:"조선·항공산업 기록"}],highlights:["전국 최초 지방기록원(2018 개원)","경남 마을기록 발굴사업","시민참여 아카이브","산업유산 기록화"]},
  "CJA":{categories:[
    {icon:"📄",name:"행정기록물",count:"100만건",note:"청주시 영구기록물"},
    {icon:"📚",name:"직지관련기록",count:"5만건",note:"직지 관련 기록·자료"},
    {icon:"🏘️",name:"시민기록",count:"15만건",note:"지역사·생활기록"}],highlights:["기초 지자체 최초 영구기록물관리기관(2022)","직지기록 연계 사업","청주 시민기록 프로젝트"]},
  "ICA":{categories:[
    {icon:"📄",name:"행정기록물",count:"이관 예정",note:"이천시 영구기록물"},
    {icon:"🏘️",name:"마을기록",count:"수집중",note:"마을기록인단 9기(2017~)"},
    {icon:"🌐",name:"웹기록",count:"수집중",note:"웹아카이빙시스템(2020~)"}],highlights:["경기도 최초·전국 10번째 영구기록물관리기관(2025.5.16)","마을기록인단 2017년부터 운영","디지털아카이브·웹아카이빙 시스템 구축"]},
  "EDRA_CN":{categories:[
    {icon:"📄",name:"교육행정기록",count:"이관 예정",note:"충남 교육청 영구기록물"},
    {icon:"🎓",name:"교육사 자료",count:"수집중",note:"근현대 충남 교육사"},
    {icon:"📸",name:"교육 시청각",count:"수집중",note:"교육활동 사진·영상"}],highlights:["전국 교육청 최초 영구기록물관리기관(2026.1.1)","예산군 대흥면 소재, 189억원 투입","RFID 기록물관리 시스템 도입","초대원장 박인순 취임(2026.1.2)"]},
  "EDRA_GN":{categories:[
    {icon:"📄",name:"교육기록물",count:"수용예정",note:"경남 교육청 기록물"},
    {icon:"🏫",name:"학교기록",count:"수용예정",note:"70만권 수용 목표"}],highlights:["2026.6 개원 예정","구 창북중 부지","경남 교육기록 체계 구축"]},
  "DMH":{categories:[
    {icon:"📄",name:"민주화운동 문서",count:"28만건",note:"성명서·유인물·재판기록"},
    {icon:"📸",name:"사진·영상",count:"12만건",note:"민주화운동 현장 기록"},
    {icon:"🎤",name:"구술기록",count:"3천건",note:"민주화운동가 증언"},
    {icon:"📖",name:"도서·간행물",count:"2만권",note:"민주화운동 관련 출판물"}],highlights:["민주화운동기록물 45만건","오픈아카이브 서비스","6월 민주항쟁 기록물","부마민주항쟁·광주민주화운동 기록"]},
};

const SPECIALTIES = {};
INSTITUTIONS.forEach(inst => {
  const t = inst.type; const id = inst.id;

  let sp = { records:50, preservation:50, digital:50, education:50, research:50, service:50 };
  if(t==="PERMANENT") sp={records:95,preservation:90,digital:80,education:75,research:70,service:70};
  if(t==="ARCHIVE") sp={records:90,preservation:80,digital:70,education:60,research:50,service:55};
  if(t==="GOVT_REC") sp={records:85,preservation:70,digital:65,education:40,research:35,service:45};
  if(t==="LOCAL_REC") sp={records:80,preservation:65,digital:60,education:55,research:40,service:60};
  if(t==="EDU_REC") sp={records:75,preservation:60,digital:55,education:70,research:45,service:55};
  if(t==="PUBLIC_REC") sp={records:80,preservation:70,digital:65,education:40,research:40,service:50};
  if(t==="MUSEUM") sp={records:55,preservation:88,digital:60,education:80,research:75,service:90};
  if(t==="LIBRARY") sp={records:70,preservation:65,digital:85,education:75,research:80,service:90};
  if(t==="EXHIBIT") sp={records:50,preservation:65,digital:55,education:90,research:60,service:85};
  if(t==="PRIVATE") sp={records:55,preservation:60,digital:55,education:65,research:45,service:70};

  const special = {
    "NAK":{records:98,preservation:95,digital:92,education:88,research:82,service:78,label:"기록관리 총괄",badge:"🏆 기록관리 최강"},
    "NMK":{records:65,preservation:98,digital:88,education:96,research:92,service:98,label:"종합박물관",badge:"🏆 보존·서비스 최강"},
    "NLK":{records:78,preservation:85,digital:96,education:88,research:85,service:95,label:"국가대표도서관",badge:"🏆 디지털·서비스 최강"},
    "KISTI":{records:60,preservation:65,digital:98,education:72,research:96,service:85,label:"과학기술정보",badge:"🏆 디지털·연구 최강"},
    "SMA":{records:92,preservation:88,digital:91,education:92,research:70,service:90,label:"시민참여 기록",badge:"⭐ 시민참여 특화"},
    "GNA":{records:88,preservation:85,digital:80,education:82,research:65,service:78,label:"전국최초 지방기록원",badge:"🏆 최초 지방기록원"},
    "CJA":{records:82,preservation:78,digital:76,education:80,research:60,service:75,label:"기초지자체 최초",badge:"⭐ 기초지자체 최초"},
    "ICA":{records:78,preservation:74,digital:80,education:76,research:58,service:72,label:"경기도 최초",badge:"⭐ 경기도 최초 기록원"},
    "EDRA_CN":{records:80,preservation:76,digital:74,education:85,research:62,service:72,label:"교육청 최초 기록원",badge:"🎓 교육기록 특화"},
    "EDRA_GN":{records:72,preservation:68,digital:65,education:78,research:55,service:62,label:"교육기록원(예정)",badge:"🎓 개원 예정"},
    "WMMK":{records:60,preservation:90,digital:78,education:95,research:72,service:96,label:"전쟁기록·평화교육",badge:"⭐ 평화교육 특화"},
    "IKH":{records:65,preservation:85,digital:78,education:96,research:78,service:92,label:"독립운동 기록",badge:"⭐ 역사교육 특화"},
    "GJM518":{records:72,preservation:85,digital:78,education:92,research:80,service:88,label:"UNESCO 기록유산",badge:"🌍 UNESCO 등재"},
    "PR_KBS":{records:88,preservation:90,digital:92,education:75,research:60,service:82,label:"방송기록",badge:"⭐ 영상아카이브 특화"},
    "PAK":{records:95,preservation:92,digital:88,education:72,research:78,service:68,label:"대통령기록",badge:"⭐ 대통령기록 특화"},
    "NAN":{records:90,preservation:85,digital:82,education:65,research:72,service:70,label:"의정기록",badge:"⭐ 의정기록 특화"},
    "NM_GG":{records:55,preservation:95,digital:80,education:88,research:90,service:92,label:"신라문화유산",badge:"⭐ 고고학 특화"},
    "NWMK":{records:60,preservation:82,digital:88,education:95,research:78,service:92,label:"한글 전문",badge:"⭐ 한글 특화"},
    "NAL":{records:72,preservation:78,digital:92,education:80,research:88,service:88,label:"입법정보",badge:"⭐ 법률정보 특화"},
    "DMH":{records:78,preservation:82,digital:82,education:90,research:85,service:88,label:"민주화운동",badge:"⭐ 민주화기록 특화"},
    "NMCK":{records:50,preservation:92,digital:82,education:88,research:88,service:92,label:"현대미술",badge:"⭐ 현대미술 특화"},
    "NMSM":{records:55,preservation:85,digital:82,education:88,research:78,service:90,label:"해양문화",badge:"⭐ 해양 특화"},
    "NMSC":{records:45,preservation:78,digital:85,education:98,research:80,service:96,label:"과학교육",badge:"⭐ 과학체험 특화"},
    "PR_KMA":{records:85,preservation:88,digital:86,education:72,research:82,service:80,label:"120년 기상기록",badge:"⭐ 기상기록 특화"},
    "PR_KIPO":{records:82,preservation:80,digital:90,education:68,research:75,service:78,label:"지식재산기록",badge:"⭐ 특허DB 특화"},
    "NLK_DIS":{records:60,preservation:72,digital:85,education:88,research:68,service:95,label:"장애인 접근성",badge:"♿ 접근성 특화"},
    "KRILI":{records:65,preservation:72,digital:95,education:85,research:92,service:90,label:"학술정보(RISS)",badge:"⭐ 학술DB 특화"},
    "SCOURT":{records:92,preservation:86,digital:78,education:55,research:65,service:60,label:"사법기록",badge:"⭐ 판결문 특화"},
    "MIL":{records:88,preservation:90,digital:72,education:68,research:85,service:55,label:"군사편찬",badge:"⭐ 군사기록 특화"},
    "JEJU43":{records:68,preservation:78,digital:72,education:88,research:75,service:85,label:"4·3 기록",badge:"⭐ 제주4·3 특화"},
    "AMORE":{records:55,preservation:78,digital:90,education:85,research:60,service:92,label:"뷰티산업",badge:"⭐ 뷰티아카이브 특화"},
    "SAMSUNG":{records:62,preservation:82,digital:88,education:80,research:68,service:85,label:"기업혁신기록",badge:"⭐ 기업기록 특화"},
    "HYUNDAI":{records:60,preservation:80,digital:82,education:75,research:62,service:80,label:"자동차산업",badge:"⭐ 산업기록 특화"},
  };
  SPECIALTIES[id] = special[id] || sp;
  if(special[id]){SPECIALTIES[id].label=special[id].label;SPECIALTIES[id].badge=special[id].badge;}
  else{

    const axes={records:"기록관리",preservation:"보존복원",digital:"디지털혁신",education:"교육문화",research:"연구학술",service:"대중서비스"};
    const maxAxis=Object.entries(sp).reduce((a,b)=>b[1]>a[1]?b:a,["",0]);
    SPECIALTIES[id].label=axes[maxAxis[0]]+" 중심";
  }
});
const AGENT_TYPES = {
  POLICY:{name:"정책·법제",icon:"⚖️",color:"#1D4ED8"},DIGITAL:{name:"디지털 전환",icon:"💻",color:"#0891B2"},
  PRESERVATION:{name:"보존관리",icon:"🛡️",color:"#D97706"},ACCESS:{name:"공개·서비스",icon:"🔓",color:"#059669"},
  EDUCATION:{name:"교육·활용",icon:"🎓",color:"#7C3AED"},COLLAB:{name:"기관협력",icon:"🤝",color:"#BE185D"},
};

const COLLABS = [

  {from:"NAK",to:"SMA",agent:"POLICY",desc:"중앙-지방 기록관리 정책 연계",s:92},
  {from:"NAK",to:"PAK",agent:"PRESERVATION",desc:"대통령기록물 영구보존 기술 지원",s:95},
  {from:"NAK",to:"REC_MOIS",agent:"POLICY",desc:"공공기록물법 개정 및 정책 수립",s:96},
  {from:"NAK",to:"GNA",agent:"EDUCATION",desc:"지방기록원 전문요원 교육·역량강화",s:88},
  {from:"NAK",to:"NAN",agent:"DIGITAL",desc:"의정기록 디지털 아카이브 기술 지원",s:82},
  {from:"NAK",to:"SCOURT",agent:"PRESERVATION",desc:"사법기록 장기보존 기술 협력",s:80},
  {from:"NAK",to:"CNST",agent:"DIGITAL",desc:"헌법재판 기록 디지털화 지원",s:78},
  {from:"NAK",to:"BAI",agent:"ACCESS",desc:"감사기록 공개·접근성 개선 협력",s:72},
  {from:"NAK",to:"ELEC",agent:"PRESERVATION",desc:"선거기록 영구보존 기술 지원",s:80},
  {from:"NAK",to:"MIL",agent:"ACCESS",desc:"군사기록 공개 정책·디지털화 협력",s:72},

  {from:"REC_MOIS",to:"REC_MOEF",agent:"POLICY",desc:"정부부처 기록관리 표준화 공동 추진",s:88},
  {from:"REC_MOIS",to:"REC_MOE",agent:"POLICY",desc:"교육부 기록관 관리기준 수립 지원",s:85},
  {from:"REC_MOIS",to:"REC_MSIT",agent:"DIGITAL",desc:"과기부 기록관 디지털 전환 지원",s:86},
  {from:"REC_MOIS",to:"REC_MCST",agent:"POLICY",desc:"문체부 기록관 기록관리 정책 연계",s:84},
  {from:"REC_MOIS",to:"REC_MOHW",agent:"DIGITAL",desc:"복지부 민감기록 관리체계 구축",s:82},
  {from:"REC_MOIS",to:"REC_MND",agent:"POLICY",desc:"국방기록 관리표준 적용 협력",s:75},
  {from:"NAK",to:"REC_MOFA",agent:"PRESERVATION",desc:"외교문서 영구보존 기술 지원",s:80},
  {from:"NAK",to:"REC_MOJ",agent:"DIGITAL",desc:"법무기록 전자화 시스템 구축 협력",s:78},
  {from:"NAK",to:"REC_ME",agent:"EDUCATION",desc:"환경부 기록관 전문요원 교육",s:76},
  {from:"NAK",to:"REC_MOEL",agent:"DIGITAL",desc:"고용노동 기록 디지털 전환 지원",s:74},
  {from:"NAK",to:"REC_MOGEF",agent:"EDUCATION",desc:"여가부 기록관 역량강화 교육",s:72},
  {from:"NAK",to:"REC_MLTM",agent:"PRESERVATION",desc:"국토기록 장기보존 체계 구축",s:80},
  {from:"NAK",to:"REC_MOF",agent:"DIGITAL",desc:"해양수산 기록 디지털화 지원",s:74},
  {from:"NAK",to:"REC_MOTIE",agent:"DIGITAL",desc:"산업통상 기록 디지털 전환 협력",s:78},
  {from:"NAK",to:"REC_MAFRA",agent:"EDUCATION",desc:"농식품부 기록관 관리기준 교육",s:72},
  {from:"NAK",to:"REC_SME",agent:"POLICY",desc:"중기부 기록관 체계 수립 지원",s:70},
  {from:"NAK",to:"REC_MPVA",agent:"PRESERVATION",desc:"보훈기록 디지털 아카이브 구축",s:78},

  {from:"SMA",to:"LC_SEOUL",agent:"COLLAB",desc:"서울시 기록 이관 및 시민기록 협력",s:90},
  {from:"NAK",to:"LC_BUSAN",agent:"EDUCATION",desc:"부산 기록관 전문요원 역량강화",s:75},
  {from:"NAK",to:"LC_DAEGU",agent:"DIGITAL",desc:"대구 기록관 디지털 전환 지원",s:72}];
const COLLAB_STRATEGIES = [
  {
    id:"S1", title:"통합 기록유산 디지털 플랫폼", icon:"🌐", color:"#0891B2",
    goal:"144개 기관의 기록유산을 하나의 플랫폼에서 검색·열람·활용할 수 있는 통합 디지털 인프라 구축",
    lead:["NAK","NLK","KISTI"], partners:["NMK","SMA","GNA","NAN"],
    phases:[
      {name:"표준 메타데이터 체계 통일",period:"2025 Q1~Q2",status:"진행중",progress:45},
      {name:"API 게이트웨이 구축",period:"2025 Q2~Q3",status:"준비중",progress:15},
      {name:"통합검색 엔진 개발",period:"2025 Q3~Q4",status:"예정",progress:0},
      {name:"시민 포털 서비스 오픈",period:"2026 Q1",status:"예정",progress:0}],
    benefits:["중복 디지털화 방지(연간 약 120억 절감)","시민 원스톱 접근성 향상","기관간 데이터 상호운용성 확보"],
    kpi:[{name:"통합 연계 기관 수",current:12,target:80},{name:"표준 메타데이터 적용률",current:35,target:95},{name:"통합검색 응답시간",current:"3.2초",target:"0.5초"}],
    policy:"공공기록물법 제46조(기록물의 공개), 전자정부법 제56조(행정정보 공동이용)",
  },
  {
    id:"S2", title:"AI 기반 기록관리 혁신 협력체", icon:"🤖", color:"#7C3AED",
    goal:"AI·머신러닝을 활용한 기록분류·평가·검색·보존 기술을 공동 개발하고 전 기관에 보급",
    lead:["NAK","KISTI"], partners:["NLK","PR_KIPO","SMA","ED_GG"],
    phases:[
      {name:"AI 기록분류 모델 공동학습",period:"2025 Q1~Q2",status:"진행중",progress:55},
      {name:"OCR·필체인식 엔진 고도화",period:"2025 Q2~Q3",status:"진행중",progress:30},
      {name:"자동 평가·폐기 지원 시스템",period:"2025 Q3~Q4",status:"준비중",progress:10},
      {name:"전 기관 AI 툴킷 배포",period:"2026 Q1~Q2",status:"예정",progress:0}],
    benefits:["기록분류 시간 70% 단축","전문요원 부족 기관 지원","비정형 기록물 접근성 향상"],
    kpi:[{name:"AI 분류 정확도",current:82,target:95},{name:"AI 도입 기관 수",current:5,target:60},{name:"처리속도 향상률",current:"3배",target:"10배"}],
    policy:"지능정보화 기본법 제52조, 공공기록물법 시행령 제25조(기록물 분류)",
  },
  {
    id:"S3", title:"기록관리 전문인력 양성 컨소시엄", icon:"🎓", color:"#F59E0B",
    goal:"기록관리 전문요원의 역량을 체계적으로 강화하고 차세대 인력을 양성하는 교육 네트워크",
    lead:["NAK","GNA"], partners:["SMA","NLK","NMK","IKH"],
    phases:[
      {name:"표준 교육과정 체계 설계",period:"2025 Q1",status:"완료",progress:100},
      {name:"온라인 교육 플랫폼 구축",period:"2025 Q1~Q2",status:"진행중",progress:60},
      {name:"기관 순환 실습 프로그램",period:"2025 Q3",status:"준비중",progress:20},
      {name:"AI·디지털 전문 교육과정",period:"2025 Q4~2026",status:"예정",progress:0}],
    benefits:["전문요원 역량 표준화","지방·소규모 기관 교육격차 해소","차세대 디지털 아키비스트 양성"],
    kpi:[{name:"교육 이수 전문요원 수",current:120,target:500},{name:"교육과정 만족도",current:78,target:92},{name:"실습 참여 기관",current:8,target:45}],
    policy:"공공기록물법 제41조(전문요원), 국가공무원법 제50조(교육훈련)",
  },
  {
    id:"S4", title:"지역 기록 생태계 활성화", icon:"🏘️", color:"#10B981",
    goal:"지자체·교육청 기록관이 지역 고유 기록유산을 발굴·보존·활용하는 자생적 생태계 구축",
    lead:["SMA","GNA"], partners:["NAK","NLK","LC_SEOUL","LC_GG"],
    phases:[
      {name:"지역기록 가이드라인 수립",period:"2025 Q1~Q2",status:"진행중",progress:50},
      {name:"마을기록단 운영 모델 확산",period:"2025 Q2~Q3",status:"준비중",progress:15},
      {name:"지역기록 축제·전시 네트워크",period:"2025 Q3~Q4",status:"예정",progress:0},
      {name:"시민 아키비스트 양성 프로그램",period:"2026 Q1",status:"예정",progress:0}],
    benefits:["지역 정체성 기록유산 보존","시민 참여형 기록문화 확산","지역 관광·문화 콘텐츠 연계"],
    kpi:[{name:"참여 지자체 수",current:8,target:50},{name:"시민 아키비스트 수",current:45,target:300},{name:"지역기록 발굴 건수",current:1200,target:10000}],
    policy:"지방자치법 제22조, 공공기록물법 제13조(지방기록물관리기관)",
  },
  {
    id:"S5", title:"기록유산 국제협력 네트워크", icon:"🌍", color:"#1D4ED8",
    goal:"유네스코 세계기록유산 등 국제 기록관리 표준을 선도하고 아시아·태평양 허브 역할 수행",
    lead:["NAK","NMK"], partners:["NLK","GJM518","IKH","KISTI"],
    phases:[
      {name:"UNESCO MoW 연계 강화",period:"2025 Q1~Q2",status:"진행중",progress:40},
      {name:"아시아 기록관리 포럼 창설",period:"2025 Q3",status:"준비중",progress:10},
      {name:"국제 디지털 아카이브 표준화 참여",period:"2025 Q4",status:"예정",progress:0},
      {name:"K-Archives 브랜드 론칭",period:"2026 Q1",status:"예정",progress:0}],
    benefits:["한국 기록유산 국제적 위상 강화","국제 표준 선도 역량 확보","문화외교 자산으로 활용"],
    kpi:[{name:"국제 협력 MOU",current:5,target:25},{name:"국제 표준 참여건수",current:3,target:12},{name:"해외 전시·교류",current:4,target:20}],
    policy:"유네스코 세계기록유산 프로그램, ICA(국제기록관리협의회) 협약",
  },
  {
    id:"S6", title:"민간 기록관리 확산 프로젝트", icon:"🏢", color:"#BE185D",
    goal:"대기업·중소기업·NGO의 기록관리 문화를 확산하고 민관 기록 네트워크를 구축",
    lead:["NAK"], partners:["SAMSUNG","HYUNDAI","LG","NONG","HANA"],
    phases:[
      {name:"민간 기록관리 가이드라인 발간",period:"2025 Q1~Q2",status:"진행중",progress:65},
      {name:"기업 아카이브 컨설팅 서비스",period:"2025 Q2~Q3",status:"준비중",progress:20},
      {name:"민관 기록관리 포럼 개최",period:"2025 Q3",status:"예정",progress:0},
      {name:"민간 기록물 기탁 제도 활성화",period:"2025 Q4~2026",status:"예정",progress:0}],
    benefits:["민간 기록 유실 방지","기업 ESG 경영과 연계","국가 기록 커버리지 확대"],
    kpi:[{name:"민간 참여 기관 수",current:8,target:50},{name:"민간 기탁 기록 건수",current:1500,target:15000},{name:"컨설팅 수혜 기업",current:3,target:30}],
    policy:"공공기록물법 제43조(민간기록물 수집), 기업활동 규제완화 특별법",
  }];
const COLLAB_PROGRAMS = [
  {id:"P1",name:"기록관리 정책포럼",icon:"🎤",freq:"분기별",participants:["NAK","SMA","GNA","NLK","NMK"],
   desc:"기록관리 정책 방향·법제 개선·예산 확보 전략을 논의하는 최고위급 포럼",
   activities:["정책 브리핑·토론","법제 개선안 공동 발의","예산 확보 공동 대응","국제 트렌드 공유"],
   impact:"정책 반영률 82%, 법제 개선 3건 성사"},
  {id:"P2",name:"디지털 아카이브 워크숍",icon:"💻",freq:"월별",participants:["NAK","KISTI","NLK","SMA","ED_GG"],
   desc:"디지털 전환 기술을 공유하고 실습하는 실무자 중심 워크숍",
   activities:["AI 기록분류 실습","디지털 보존 기술 교류","오픈소스 도구 활용법","클라우드 아카이브 운영"],
   impact:"참여기관 디지털 역량 평균 15점 상승"},
  {id:"P3",name:"전문요원 순환교류 프로그램",icon:"🔄",freq:"반기별",participants:["NAK","SMA","GNA","NMK","NLK","IKH"],
   desc:"기관 간 전문요원 순환 파견으로 다양한 기록관리 현장 경험 습득",
   activities:["3~6개월 기관 파견","현장 멘토링","크로스 프로젝트 참여","귀임 보고·성과 공유"],
   impact:"참여자 역량 평가 평균 23% 향상"},
  {id:"P4",name:"지역기록 발굴 공동조사단",icon:"🔍",freq:"연 2회",participants:["SMA","GNA","NAK","NLK"],
   desc:"지역 고유 기록유산을 발굴·수집·기록화하는 공동 현장조사 프로젝트",
   activities:["마을 구술기록 수집","근현대 생활기록 발굴","재난·재해 기록 아카이브","지역축제·문화 기록화"],
   impact:"연간 2,500건 지역기록 신규 발굴"},
  {id:"P5",name:"기록유산 공동전시 네트워크",icon:"🎨",freq:"연 4회",participants:["NMK","WHMK","IKH","GJM518","DMH","NWMK"],
   desc:"복수 기관의 기록유산을 주제별로 엮어 공동 기획전시를 개최",
   activities:["기관 연합 기획전","온라인 가상전시","교육 연계 프로그램","해외 순회전시"],
   impact:"연간 관람객 85만명, 국제 전시 3건"},
  {id:"P6",name:"시민 기록문화 확산 캠페인",icon:"📸",freq:"상시",participants:["NAK","SMA","NLK","DMH","GNA"],
   desc:"일반 시민의 기록문화 인식을 높이고 기록 활동 참여를 촉진하는 캠페인",
   activities:["나의 기록 챌린지","기록의 날 행사","시민 기록 공모전","학교 기록교육 프로그램"],
   impact:"SNS 참여 12만건, 시민 기록 기증 3,200건"},
  {id:"P7",name:"보존과학 기술 공유 컨소시엄",icon:"🔬",freq:"격월",participants:["NAK","NMK","NLK","PR_CHA","KISTI"],
   desc:"보존처리·복원·환경관리 등 보존과학 기술을 공동 연구·공유하는 전문가 네트워크",
   activities:["보존처리 기술 세미나","장비·시설 공동활용","보존환경 모니터링 공유","해외 보존기술 벤치마킹"],
   impact:"보존처리 역량 전 기관 평균 18% 향상"},
  {id:"P8",name:"기록관리 표준화 TF",icon:"📋",freq:"월별",participants:["NAK","REC_MOIS","SMA","GNA","NAN"],
   desc:"기록관리 표준·지침·가이드라인을 공동 개발하고 전 기관에 적용하는 전담팀",
   activities:["메타데이터 표준 개발","보존기간 기준표 갱신","전자기록관리 지침","기록관리기준표 컨설팅"],
   impact:"표준 적용률 72%→89%, 이관 오류 45% 감소"}];
const COLLAB_MATCHING_RULES = [
  {condition:"digital_gap", label:"디지털 격차 해소", icon:"💻", color:"#0891B2",
   desc:"디지털화 점수가 낮은 기관을 높은 기관과 매칭하여 기술 이전·공동 프로젝트 추진",
   method:"high_helps_low", field:"digital", threshold:15},
  {condition:"preservation_gap", label:"보존 역량 강화", icon:"🛡️", color:"#D97706",
   desc:"보존관리 점수가 낮은 기관을 전문기관과 매칭하여 보존처리·시설 개선 지원",
   method:"high_helps_low", field:"preservation", threshold:15},
  {condition:"education_gap", label:"교육 역량 교류", icon:"🎓", color:"#7C3AED",
   desc:"교육 프로그램이 우수한 기관이 부족 기관을 멘토링하여 교육 콘텐츠·노하우 공유",
   method:"high_helps_low", field:"education", threshold:12},
  {condition:"same_region", label:"지역 클러스터", icon:"🏘️", color:"#10B981",
   desc:"동일 지역 기관들이 물리적 접근성을 활용해 인력·장비·시설을 공동으로 활용",
   method:"same_region", field:"region", threshold:0},
  {condition:"complementary", label:"상호보완 매칭", icon:"🔄", color:"#3B82F6",
   desc:"서로 다른 강점을 가진 기관을 매칭하여 약점을 상호 보완하는 윈-윈 협력",
   method:"complementary", field:"all", threshold:20},
  {condition:"same_type", label:"동종기관 벤치마킹", icon:"🏛️", color:"#BE185D",
   desc:"같은 유형의 기관끼리 모범사례를 공유하고 공동 표준화를 추진",
   method:"same_type", field:"type", threshold:0}];

const COMPENSATIONS = [
  {target:"MIL",issue:"비밀기록 공개·디지털화 지연",helpers:["NAK","NLK"],solution:"국가기록원 디지털화 기술 + 도서관 서비스 모델",priority:"HIGH",progress:35},
  {target:"JEJU43",issue:"기록물 디지털화·보존환경",helpers:["NAK","SMA"],solution:"국가기록원 보존기술 + 서울기록원 디지털 모델",priority:"HIGH",progress:28},
  {target:"LC_BUSAN",issue:"인력 부족·시설 확대",helpers:["NAK","SMA"],solution:"전문요원 파견 + 서울기록원 설립 노하우",priority:"HIGH",progress:40},
  {target:"POSCO",issue:"기록관리 표준화 부재",helpers:["NAK","SAMSUNG"],solution:"민간기록 가이드 + 삼성 아카이브 벤치마킹",priority:"MEDIUM",progress:15},
  {target:"ED_GG",issue:"방대한 교육기록 분류 지연",helpers:["NAK","KISTI"],solution:"AI 분류 + KISTI 데이터 분석",priority:"HIGH",progress:30},
  {target:"REC_MND",issue:"국방기록 디지털 전환 지연",helpers:["NAK","REC_MOIS"],solution:"전자정부 기술 + RMS 적용",priority:"HIGH",progress:22},
  {target:"SEJONG_M",issue:"시설 현대화·디지털 전환",helpers:["NWMK","NMK"],solution:"한글박물관 디지털 전시 + 스마트뮤지엄 기술",priority:"MEDIUM",progress:10},
  {target:"LC_GW",issue:"원격지 접근성·인력 부족",helpers:["NAK","LC_SEOUL"],solution:"원격교육 + 서울시 기록관 운영모델",priority:"MEDIUM",progress:18},
  {target:"YMCA_M",issue:"소규모 역사관 디지털 전환",helpers:["DMH","SMA"],solution:"민주화기념 디지털 기술 + 서울기록원 플랫폼",priority:"MEDIUM",progress:8},
  {target:"PR_POLICE",issue:"비공개 수사기록 관리 체계화",helpers:["NAK","SCOURT"],solution:"국가기록원 비공개기록 관리 표준 + 법원 사례",priority:"HIGH",progress:15},
  {target:"LC_JN",issue:"접근성 및 기록 활용 저조",helpers:["NAK","NLK"],solution:"국가기록원 원격서비스 + 국립도서관 디지털 모델",priority:"MEDIUM",progress:12},
  {target:"ED_JN",issue:"교육기록 디지털화 지연",helpers:["NAK","ED_GG"],solution:"국가기록원 기술 + 경기교육청 AI 분류 경험",priority:"MEDIUM",progress:10},
  {target:"HANJIN",issue:"아카이브 체계화 부족",helpers:["NAK","SAMSUNG"],solution:"국가기록원 민간기록 가이드 + 삼성 벤치마킹",priority:"MEDIUM",progress:8},
  {target:"NAN",issue:"디지털 전환·접근성 개선",helpers:["NLK","KISTI"],solution:"국립도서관 디지털 플랫폼 + KISTI AI 분석",priority:"HIGH",progress:20},
  {target:"BAI",issue:"비공개 감사기록 접근성",helpers:["NAK","REC_MOIS"],solution:"국가기록원 공개 표준 + 행안부 전자정부 기술",priority:"MEDIUM",progress:14},
  {target:"JEAMRI",issue:"시설 노후화·디지털 전환",helpers:["IKH","NMK"],solution:"독립기념관 전시 기술 + 중앙박물관 디지털화",priority:"MEDIUM",progress:6},
  {target:"LC_CB",issue:"인력 부족·디지털화 지연",helpers:["NAK","GNA"],solution:"국가기록원 교육 + 경상남도기록원 운영모델",priority:"MEDIUM",progress:16},
  {target:"PR_FIRE",issue:"기록관리 체계화 필요",helpers:["NAK","REC_MOIS"],solution:"국가기록원 표준 + 행안부 재난기록 체계",priority:"MEDIUM",progress:12},
  {target:"REC_MOFA",issue:"비공개 외교기록 디지털화",helpers:["NAK","PAK"],solution:"국가기록원 디지털화 + 대통령기록관 비공개 관리",priority:"HIGH",progress:18},
  {target:"LABOR_M",issue:"소규모 시설·기록 체계화",helpers:["DMH","SMA"],solution:"민주화기념사업회 아카이브 + 서울기록원 기술",priority:"MEDIUM",progress:5}];

const LIVE_MSGS = [
  {a:"DIGITAL",f:"NAK",t:"SMA",m:"[디지털전환] 차세대 RMS 서울기록원 연동 완료"},
  {a:"POLICY",f:"REC_MOIS",t:"NAK",m:"[정책법제] 공공기록물법 시행령 개정안 검토 요청"},
  {a:"DIGITAL",f:"KISTI",t:"NLK",m:"[디지털전환] 오픈데이터 API v3.0 배포"},
  {a:"PRESERVATION",f:"NAK",t:"PAK",m:"[보존관리] 대통령 기록물 보존상태 점검 완료"},
  {a:"EDUCATION",f:"NAK",t:"LC_BUSAN",m:"[교육훈련] 부산 전문요원 역량강화 워크숍 개시"},
  {a:"ACCESS",f:"NLK",t:"NAL",m:"[공개서비스] 통합검색 API 업데이트 배포"},
  {a:"DIGITAL",f:"NAK",t:"PR_KIPO",m:"[디지털전환] 특허기록 AI 분류 시스템 파일럿 시작"},
  {a:"PRESERVATION",f:"NAK",t:"PR_KMA",m:"[보존관리] 기상 120년 기록 보존처리 1차 완료"},
  {a:"DIGITAL",f:"NAK",t:"LC_DAEGU",m:"[디지털전환] 대구 기록관 RMS 3.0 적용 착수"},
  {a:"PRESERVATION",f:"NAK",t:"REC_MOFA",m:"[보존관리] 외교문서 보존처리 기술 전수"},
  {a:"DIGITAL",f:"NAK",t:"PR_KDCA",m:"[디지털전환] 감염병 기록 아카이브 구축 착수"},
  {a:"COLLAB",f:"WMMK",t:"DMZ_M",m:"[기관협력] 전쟁·분단 기록 공동전시 기획 확정"},
  {a:"ACCESS",f:"NLK",t:"NLK_DIS",m:"[공개서비스] 장애인 접근성 기록 서비스 v2.0 출시"},
  {a:"EDUCATION",f:"NAK",t:"NONG",m:"[교육훈련] 농협 기록관리 가이드라인 교육 1차"},
  {a:"PRESERVATION",f:"NAK",t:"CNST",m:"[보존관리] 헌법재판 기록 디지털 보존 기술 전수"}
]
const EVENTS = [

  {inst:"NAK",title:"기록으로 본 한국 현대사 100년",type:"상설전시",start:"2024-03-01",end:"2025-12-31",venue:"대전 본관 전시실",desc:"대한민국 수립부터 현재까지 주요 기록물로 본 현대사",tag:"전시"},
  {inst:"NAK",title:"2025 기록관리 전문요원 역량강화 교육",type:"교육",start:"2025-03-10",end:"2025-03-14",venue:"대전 본관 교육장",desc:"공공기록물 관리 실무·AI 분류 등 5일 집중과정",tag:"교육"},
  {inst:"NAK",title:"제18회 기록의 날 기념행사",type:"행사",start:"2025-04-18",end:"2025-04-18",venue:"서울 기록문화관",desc:"기록관리 유공자 포상, 시민 기록 전시, 기록문화 체험",tag:"행사"},
  {inst:"NAK",title:"2025 공공기록물법 개정 설명회",type:"세미나",start:"2025-05-20",end:"2025-05-20",venue:"서울 기록문화관",desc:"공공기록물법 시행령 주요 개정 내용 안내·질의응답",tag:"세미나"},
  {inst:"NAK",title:"기록물 보존처리 워크숍",type:"교육",start:"2025-06-16",end:"2025-06-20",venue:"대전 본관 보존과학실",desc:"종이·사진·필름 기록물 보존처리 실습 교육",tag:"교육"},
  {inst:"NAK",title:"국가기록물 디지털화 성과 전시",type:"특별전시",start:"2025-09-01",end:"2025-10-31",venue:"서울 기록문화관",desc:"AI 활용 기록분류, OCR 디지털화 우수사례 전시",tag:"전시"},

  {inst:"NMK",title:"조선, 도자로 빚다",type:"특별전시",start:"2025-02-15",end:"2025-05-25",venue:"기획전시실 1",desc:"조선 백자·청자 500여 점, 왕실 도자 문화 조명",tag:"전시"},
  {inst:"NMK",title:"이건희 컬렉션 특별전 — 한국 근대미술",type:"특별전시",start:"2025-03-01",end:"2025-06-30",venue:"기획전시실 2",desc:"이건희 기증 근대 서화·유화 150여 점 공개",tag:"전시"},
  {inst:"NMK",title:"세계문명 특별전 — 실크로드의 길",type:"특별전시",start:"2025-07-01",end:"2025-10-15",venue:"기획전시실 1",desc:"실크로드 유물 300여 점, 유라시아 문명 교류",tag:"전시"},
  {inst:"NMK",title:"박물관 야간개장 — 뮤지엄 나이트",type:"행사",start:"2025-05-17",end:"2025-05-17",venue:"용산 전관",desc:"야간 특별개장, 전시 해설, 음악회, 체험 프로그램",tag:"행사"},
  {inst:"NMK",title:"큐레이터와의 대화",type:"교육",start:"2025-04-05",end:"2025-11-29",venue:"상설전시실",desc:"매주 토요일 큐레이터 직접 해설, 주제별 심층 대화",tag:"교육"},

  {inst:"NLK",title:"책의 우주 — 1308만 권의 기록",type:"상설전시",start:"2024-06-01",end:"2025-12-31",venue:"본관 전시실",desc:"도서관 100년 역사와 대표 장서 300점 전시",tag:"전시"},
  {inst:"NLK",title:"2025 세계 책의 날 기념 독서 축제",type:"행사",start:"2025-04-23",end:"2025-04-27",venue:"본관·세종관",desc:"저자 강연, 독서 체험, 어린이 프로그램",tag:"행사"},
  {inst:"NLK",title:"디지털 고문헌 활용 특강",type:"교육",start:"2025-05-12",end:"2025-05-14",venue:"디지털도서관",desc:"고문헌 디지털 아카이브 검색·활용법 실습",tag:"교육"},

  {inst:"WMMK",title:"한국전쟁 75주년 특별전 — 기억의 전장",type:"특별전시",start:"2025-06-25",end:"2025-12-31",venue:"기획전시실",desc:"참전국 기록물·유물 500점, 국군·유엔군 활약상",tag:"전시"},
  {inst:"WMMK",title:"현충일 추모행사",type:"행사",start:"2025-06-06",end:"2025-06-06",venue:"옥외 전시장",desc:"전사자 명비 앞 헌화·묵념, 참전용사 초청 행사",tag:"행사"},
  {inst:"WMMK",title:"어린이 평화교실",type:"교육",start:"2025-04-01",end:"2025-11-30",venue:"교육관",desc:"매주 수요일 초등학생 대상 평화·안보 교육 프로그램",tag:"교육"},

  {inst:"GJM518",title:"5·18민주화운동 45주년 기념 특별전",type:"특별전시",start:"2025-05-01",end:"2025-08-31",venue:"5·18기념문화센터",desc:"미공개 기록물·구술영상 100여 점 최초 공개",tag:"전시"},
  {inst:"GJM518",title:"5·18 기념행사 및 시민 추모제",type:"행사",start:"2025-05-18",end:"2025-05-18",venue:"국립5·18민주묘지",desc:"기념식, 시민 추모행진, 문화제",tag:"행사"},

  {inst:"IKH",title:"독립운동가 열전 — 잊혀진 영웅들",type:"특별전시",start:"2025-03-01",end:"2025-08-15",venue:"기획전시관",desc:"독립유공자 200인 기록·유물 집중 조명",tag:"전시"},
  {inst:"IKH",title:"광복절 기념 특별행사",type:"행사",start:"2025-08-15",end:"2025-08-15",venue:"겨레의 집",desc:"광복 80주년 기념식, 독립운동 재현, 체험 프로그램",tag:"행사"},

  {inst:"NWMK",title:"한글, 세계를 잇다",type:"특별전시",start:"2025-10-01",end:"2026-01-31",venue:"기획전시실",desc:"한글의 세계화 과정과 디지털 시대 한글 디자인",tag:"전시"},
  {inst:"NWMK",title:"한글날 기념 문화축제",type:"행사",start:"2025-10-09",end:"2025-10-09",venue:"전관",desc:"한글 서예 체험, 강연, 어린이 창작 활동",tag:"행사"},

  {inst:"WHMK",title:"대한민국 경제발전 70년",type:"특별전시",start:"2025-04-01",end:"2025-09-30",venue:"기획전시실",desc:"한강의 기적부터 K-경제까지, 기록으로 본 경제사",tag:"전시"},

  {inst:"MMCA",title:"한국 현대미술 50년 회고전",type:"특별전시",start:"2025-05-01",end:"2025-09-30",venue:"서울관",desc:"현대미술 주요 작품 200점·작가 기록 아카이브 특별 공개",tag:"전시"},

  {inst:"NFMK",title:"사라져가는 것들 — 생활기록 특별전",type:"특별전시",start:"2025-06-01",end:"2025-10-31",venue:"기획전시실",desc:"20세기 생활용품·사진·구술 기록 300점",tag:"전시"},

  {inst:"SMA",title:"서울 기록 산책 — 도시 아카이브",type:"상설전시",start:"2024-09-01",end:"2025-12-31",venue:"서울기록원 전시실",desc:"서울시 100년 행정기록·도시 변화 기록 전시",tag:"전시"},
  {inst:"SMA",title:"시민 기록 워크숍 — 나의 기록 만들기",type:"교육",start:"2025-04-12",end:"2025-04-12",venue:"서울기록원 교육실",desc:"시민 대상 개인 기록 정리·보존·디지털화 실습",tag:"교육"},

  {inst:"GNA",title:"경남 마을기록 아카이브전",type:"특별전시",start:"2025-05-01",end:"2025-07-31",venue:"경상남도기록원",desc:"경남 마을기록 발굴 성과 전시",tag:"전시"},

  {inst:"DMH",title:"민주주의 기록 — 시민의 목소리",type:"특별전시",start:"2025-06-10",end:"2025-11-30",venue:"민주인권기념관",desc:"6월 항쟁·노동운동·여성운동 기록물 특별 전시",tag:"전시"},

  {inst:"KISTI",title:"과학기술 데이터 활용 컨퍼런스 2025",type:"세미나",start:"2025-09-18",end:"2025-09-19",venue:"KISTI 대전본원",desc:"오픈사이언스·연구데이터 관리·AI 분석 세션",tag:"세미나"},

  {inst:"NAL",title:"국회 입법기록 100년 특별전",type:"특별전시",start:"2025-05-30",end:"2025-09-30",venue:"국회도서관 전시실",desc:"제헌국회부터 현재까지 주요 법안·회의록 기록물",tag:"전시"},

  {inst:"PR_KBS",title:"한국 방송 100년 아카이브 특별전",type:"특별전시",start:"2025-09-03",end:"2025-12-31",venue:"KBS 온",desc:"방송 기록물·영상·음성자료 최초 공개",tag:"전시"},

  {inst:"NAK",title:"2025 전국 기록관리 기관 네트워킹 데이",type:"행사",start:"2025-10-24",end:"2025-10-24",venue:"서울 코엑스",desc:"144개 기관 실무자 교류·우수사례 발표·MOU 체결",tag:"행사",multi:["NAK","SMA","GNA","NLK","NMK"]},
  {inst:"NMK",title:"국립박물관 연합 기획전 — 한국의 보물",type:"특별전시",start:"2025-11-01",end:"2026-02-28",venue:"국립중앙박물관 외 5개관",desc:"전국 국립박물관 소장 국보·보물 500점 연합 전시",tag:"전시",multi:["NMK","NM_GG","NM_GJ","NM_BS","NM_CJ","NM_JN"]},
  {inst:"NAK",title:"2025 기록유산 국제 심포지엄",type:"세미나",start:"2025-11-13",end:"2025-11-14",venue:"서울 국립중앙박물관 대강당",desc:"UNESCO 세계기록유산·ICA 국제기록관리 트렌드 발표",tag:"세미나",multi:["NAK","NMK","GJM518","NLK"]}];
const NEWS = [
  {inst:"NAK",date:"2025-02-05",title:"국가기록원, AI 기록분류 시스템 정확도 94% 달성",src:"연합뉴스",cat:"디지털",url:"#",summary:"국가기록원이 KISTI와 공동개발한 AI 기록분류 시스템이 94.7% 정확도를 기록하며 전 기관 확산 기반 마련"},
  {inst:"NAK",date:"2025-01-28",title:"공공기록물법 시행령 개정안 입법예고",src:"법률신문",cat:"정책",url:"#",summary:"기록관리 전문요원 배치 의무화 확대, 디지털 기록관리 기준 신설 등 주요 개정사항 포함"},
  {inst:"NAK",date:"2025-01-15",title:"국가기록원, 2024년 기록관리 평가 결과 발표",src:"정책뉴스",cat:"정책",url:"#",summary:"143개 공공기관 기록관리 평가 결과 공개, 우수기관 23곳 선정"},
  {inst:"NMK",date:"2025-02-04",title:"국립중앙박물관 '조선 도자' 특별전 관람객 50만 돌파",src:"문화일보",cat:"전시",url:"#",summary:"개막 3개월 만에 50만명 돌파, 해외 관람객 비중 30%로 K-문화 위상 입증"},
  {inst:"NMK",date:"2025-01-20",title:"이건희 컬렉션 2차 기증품 5,000점 추가 공개",src:"조선일보",cat:"소장품",url:"#",summary:"도자기 1,200점·서화 800점 등 미공개 기증품 최초 일반공개 결정"},
  {inst:"NMK",date:"2025-01-10",title:"국립중앙박물관, 디지털 아카이브 전면 개편",src:"한겨레",cat:"디지털",url:"#",summary:"소장품 42만점 고해상도 이미지·3D 스캔 데이터 전면 공개, AI 검색 기능 탑재"},
  {inst:"NLK",date:"2025-02-03",title:"국립중앙도서관 장서 1,400만 권 돌파",src:"동아일보",cat:"소장품",url:"#",summary:"2024년 납본 도서 45만 권 포함, 디지털 콘텐츠 1.2억 건 보유"},
  {inst:"NLK",date:"2025-01-22",title:"고문헌 디지털 아카이브 '한국의 기억' 오픈",src:"연합뉴스",cat:"디지털",url:"#",summary:"조선시대 고문서·고서 29만 권 디지털 원문 서비스 시작"},
  {inst:"WMMK",date:"2025-02-01",title:"전쟁기념관, 한국전쟁 75주년 특별전 기획 확정",src:"국방일보",cat:"전시",url:"#",summary:"참전 22개국 기록물 수집, 6월 25일 개막 예정"},
  {inst:"WMMK",date:"2025-01-12",title:"전쟁기념관 소장 유물 디지털 3D 스캔 착수",src:"조선일보",cat:"디지털",url:"#",summary:"대형 무기·장비 포함 1만여 점 3D 스캔, VR 전시 활용 계획"},
  {inst:"GJM518",date:"2025-02-02",title:"5·18기념재단, 미공개 구술기록 300건 추가 공개",src:"광주일보",cat:"소장품",url:"#",summary:"5·18 목격자·참여자 구술기록 300건 디지털화 완료, 온라인 열람 시작"},
  {inst:"GJM518",date:"2025-01-18",title:"5·18 기록물, 유네스코 세계기록유산 추가 등재 추진",src:"연합뉴스",cat:"국제",url:"#",summary:"2011년 등재 이후 미포함 기록 3,000여 건 추가 등재 신청 준비"},
  {inst:"IKH",date:"2025-01-25",title:"독립기념관, 독립유공자 새 자료 2,000점 발굴",src:"경향신문",cat:"소장품",url:"#",summary:"해외 아카이브 조사로 미확인 독립운동가 관련 기록물 2,000점 신규 발굴"},
  {inst:"SMA",date:"2025-01-30",title:"서울기록원, 마을기록단 운영 성과보고서 발간",src:"서울신문",cat:"지역",url:"#",summary:"25개 자치구 마을기록단 운영 성과, 시민 기록 1,500건 수집"},
  {inst:"SMA",date:"2025-01-08",title:"서울기록원 '도시 아카이브' 전시 관람객 10만 돌파",src:"한국일보",cat:"전시",url:"#",summary:"서울 100년 행정기록 전시, 개관 이래 최다 관람객 기록"},
  {inst:"GNA",date:"2025-01-28",title:"경상남도기록원, AI 기록분류 파일럿 성과 발표",src:"경남일보",cat:"디지털",url:"#",summary:"AI 기반 기록분류 시범 적용 결과 분류 시간 65% 단축, 정확도 91%"},
  {inst:"KISTI",date:"2025-02-04",title:"KISTI, 과학기술 오픈데이터 포털 2.0 출시",src:"전자신문",cat:"디지털",url:"#",summary:"연구데이터·학술정보 통합검색, API 제공, 50개 기관 연계"},
  {inst:"NWMK",date:"2025-01-20",title:"한글박물관, '한글 세계화' 특별전 기획 발표",src:"문화일보",cat:"전시",url:"#",summary:"한글의 유네스코 유산 가치와 디지털 시대 타이포그래피 조명"},
  {inst:"DMH",date:"2025-01-15",title:"민주화운동기념사업회, 민주주의 아카이브 플랫폼 구축",src:"한겨레",cat:"디지털",url:"#",summary:"6월항쟁·노동운동·시민운동 기록 통합 디지털 플랫폼 베타 오픈"},
  {inst:"NAL",date:"2025-02-03",title:"국회도서관, 입법기록 AI 검색 시스템 시범 운영",src:"국회보",cat:"디지털",url:"#",summary:"76년간 국회 회의록·법안 자료 AI 기반 의미검색 시스템 도입"},
  {inst:"PR_KBS",date:"2025-01-22",title:"KBS 아카이브, 방송기록물 100만 건 디지털화 완료",src:"방송기자연합",cat:"디지털",url:"#",summary:"1960년대 이후 뉴스·다큐·드라마 영상기록 디지털 마이그레이션 완료"},
  {inst:"MMCA",date:"2025-02-01",title:"국립현대미술관, 미술 아카이브 온라인 서비스 확대",src:"아트인컬처",cat:"디지털",url:"#",summary:"현대미술 작가 기록·전시 자료 5만 건 온라인 공개, 연구자 활용 지원"},
  {inst:"PAK",date:"2025-01-28",title:"대통령기록관, 역대 대통령 기록물 특별열람 확대",src:"연합뉴스",cat:"정책",url:"#",summary:"연구·교육 목적 열람 절차 간소화, 디지털 열람실 확충"},
  {inst:"REC_MOIS",date:"2025-01-18",title:"행안부, 정부부처 기록관리 표준화 추진 계획 발표",src:"정책뉴스",cat:"정책",url:"#",summary:"17개 부처 기록관 관리기준 통일, AI 기록분류 단계적 도입 계획"},
  {inst:"PR_CHA",date:"2025-01-25",title:"문화재청, 문화유산 기록화 사업 성과 발표",src:"문화재청 보도자료",cat:"보존",url:"#",summary:"2024년 문화재 3D 스캔 500건, 전통기술 기록영상 200편 제작 완료"},
  {inst:"NAK",date:"2025-02-18",title:"국가기록원, 디지털 영구보존 포맷 표준 고시 개정",src:"전자신문",cat:"보존",url:"#",summary:"PDF/A·TIFF 등 장기보존 포맷 기준을 국제 표준에 맞춰 정비, 클라우드 기반 무결성 검증 체계 도입"},
  {inst:"NAK",date:"2025-02-15",title:"공공기록물법 시행령 개정안 입법예고",src:"법률신문",cat:"정책",url:"#",summary:"전자기록 이관 주기 단축 및 민간기록물 수집 근거 신설, 기록관리 전문요원 배치 기준 강화"},
  {inst:"NMK",date:"2025-02-12",title:"국립중앙박물관, 소장품 디지털 아카이브 100만 건 공개",src:"문화일보",cat:"디지털",url:"#",summary:"소장 유물 고해상도 이미지와 메타데이터를 누구나 활용할 수 있도록 오픈 API로 전면 개방"},
  {inst:"SMA",date:"2025-02-10",title:"서울기록원, 시민참여형 기억수집 프로젝트 착수",src:"서울신문",cat:"소장품",url:"#",summary:"시민이 직접 제출한 사진·영상·구술 기록을 디지털 아카이브로 구축, 도시 기억 보존 모델 제시"},
  {inst:"NAK",date:"2025-02-08",title:"AI 기록분류 시스템, 전국 17개 시·도 확산 본격화",src:"연합뉴스",cat:"디지털",url:"#",summary:"국가기록원 개발 AI 분류 모델이 지자체 기록관에 단계적 보급, 분류 업무 효율 40% 향상 기대"},
  {inst:"GNA",date:"2025-02-03",title:"경남기록원, 영구기록물 보존서고 증축 완료",src:"경남일보",cat:"보존",url:"#",summary:"항온항습 자동제어 보존서고 2동 증축으로 수용 능력 2배 확대, 재난 대비 분산보존 체계 구축"},
  {inst:"PAK",date:"2025-01-30",title:"대통령기록관, 역대 대통령 기록 온라인 열람 서비스 확대",src:"한국일보",cat:"국제",url:"#",summary:"비밀해제 기록물 디지털화 및 다국어 검색 지원으로 국내외 연구자 접근성 대폭 개선"}];
const BOARD_POSTS = [
  {id:1,cat:"협력요청",from:"LC_BUSAN",title:"디지털 아카이브 구축 기술지원 요청",date:"2025-02-05",replies:3,status:"진행중",content:"부산 기록관 디지털화 사업에 필요한 기술지원을 요청드립니다. 특히 대량 스캔·OCR 분야 전문인력 파견이 필요합니다.",responders:["NAK","SMA"]},
  {id:2,cat:"제안",from:"SMA",title:"마을기록단 운영 모델 전국 확산 제안",date:"2025-02-04",replies:7,status:"논의중",content:"서울기록원의 마을기록단 모델을 전국 지자체로 확산하는 방안을 제안합니다. 가이드라인과 교육자료를 공유하겠습니다.",responders:["NAK","GNA","LC_GG"]},
  {id:3,cat:"질의",from:"ED_GG",title:"AI 기록분류 시스템 도입 절차 문의",date:"2025-02-03",replies:5,status:"답변완료",content:"경기도교육청 기록관에 AI 기록분류 시스템을 도입하려 합니다. 도입 절차, 소요 예산, 기대효과에 대해 문의드립니다.",responders:["NAK","KISTI"]},
  {id:4,cat:"협력요청",from:"GJM518",title:"5·18 기록물 추가 등재 공동 추진단 모집",date:"2025-02-02",replies:4,status:"모집중",content:"유네스코 세계기록유산 추가 등재를 위한 공동 추진단을 모집합니다. 관심 기관의 참여를 부탁드립니다.",responders:["NAK","DMH","IKH"]},
  {id:5,cat:"정보공유",from:"NAK",title:"2025년 기록관리 평가지표 변경사항 안내",date:"2025-02-01",replies:12,status:"공지",content:"2025년 기록관리 평가지표 주요 변경사항을 안내드립니다. AI 활용·디지털 전환 가점이 신설되었습니다.",responders:["REC_MOIS","SMA","GNA"]},
  {id:6,cat:"제안",from:"KISTI",title:"오픈데이터 API 표준 공동 개발 제안",date:"2025-01-30",replies:8,status:"논의중",content:"기관별 기록물 API를 표준화하여 통합검색 서비스를 구축하는 공동 프로젝트를 제안합니다.",responders:["NAK","NLK","NMK"]},
  {id:7,cat:"질의",from:"LC_GWANGJU",title:"보존환경 모니터링 시스템 추천 요청",date:"2025-01-28",replies:3,status:"답변완료",content:"기록물 보존환경(온습도·조도) 자동 모니터링 시스템 도입을 검토중입니다. 타 기관 사용 제품 추천 부탁드립니다.",responders:["NAK","NMK"]},
  {id:8,cat:"성과공유",from:"GNA",title:"경남 AI 기록분류 파일럿 결과 공유",date:"2025-01-25",replies:9,status:"공유완료",content:"경상남도기록원 AI 기록분류 파일럿 결과: 분류 시간 65% 단축, 정확도 91%. 상세 보고서를 첨부합니다.",responders:["NAK","KISTI","ED_GG"]},
  {id:9,cat:"협력요청",from:"NMK",title:"소장품 통합 DB 참여 기관 모집",date:"2025-01-22",replies:6,status:"모집중",content:"국립박물관 소장품 통합 DB 구축에 참여할 기관을 모집합니다. 메타데이터 표준 적용 및 API 연동 예정.",responders:["NM_GG","NM_GJ","NM_BS"]},
  {id:10,cat:"정보공유",from:"NAK",title:"전문요원 순환교류 프로그램 2기 모집",date:"2025-01-20",replies:15,status:"마감",content:"2025년 상반기 전문요원 순환교류 프로그램 2기 참여자를 모집합니다. 3~6개월 파견, 5개 기관 선택 가능.",responders:["SMA","GNA","NLK","NMK","IKH"]},
  {id:11,cat:"제안",from:"DMH",title:"민주주의 아카이브 통합 플랫폼 공동 구축",date:"2025-01-18",replies:5,status:"논의중",content:"민주화운동·인권·시민운동 기록을 통합하는 디지털 플랫폼을 공동 구축하자는 제안입니다.",responders:["GJM518","NHRCK","IKH"]},
  {id:12,cat:"질의",from:"PR_KEPCO",title:"전자기록관리시스템 업그레이드 문의",date:"2025-01-15",replies:2,status:"답변완료",content:"한국전력 기록관리시스템의 클라우드 전환을 검토중입니다. 국가기록원 표준 시스템과의 호환성 문의드립니다.",responders:["NAK"]}];
const DEADLINES = [
  {id:1,title:"2025년 1차 기록물 이관",type:"이관",date:"2025-03-31",targets:["LC_SEOUL","LC_BUSAN","LC_DAEGU","LC_INCHEON","LC_GWANGJU"],priority:"HIGH",status:"진행중",progress:45,desc:"2024년 생산 기록물의 기록관→영구기록물관리기관 이관"},
  {id:2,title:"기록관리 정기평가",type:"평가",date:"2025-06-30",targets:["ALL"],priority:"HIGH",status:"예정",progress:10,desc:"전 기관 기록관리 상태 정기평가 (연 1회)"},
  {id:3,title:"보존기간 만료 기록물 평가·폐기",type:"폐기",date:"2025-04-30",targets:["REC_MOIS","REC_MOEF","REC_MOE","REC_MSIT"],priority:"MEDIUM",status:"진행중",progress:30,desc:"보존기간 만료 기록물의 보존가치 재평가 및 폐기 심의"},
  {id:4,title:"전자기록관리시스템 업데이트",type:"시스템",date:"2025-05-15",targets:["NAK","SMA","GNA"],priority:"MEDIUM",status:"준비중",progress:20,desc:"RMS 3.0 → 4.0 업그레이드, AI 기록분류 모듈 탑재"},
  {id:5,title:"전문요원 보수교육 이수",type:"교육",date:"2025-07-31",targets:["ALL"],priority:"MEDIUM",status:"예정",progress:5,desc:"전 기관 전문요원 연간 보수교육 35시간 이수"},
  {id:6,title:"기록관리기준표 재정비",type:"정책",date:"2025-08-31",targets:["REC_MOIS","REC_MOEF","REC_MOE","REC_MSIT","REC_MCST"],priority:"MEDIUM",status:"예정",progress:0,desc:"정부부처 기록관리기준표 갱신 및 국가기록원 승인"},
  {id:7,title:"디지털화 사업 1차 완료",type:"디지털",date:"2025-09-30",targets:["NAK","NLK","NMK","WMMK"],priority:"HIGH",status:"진행중",progress:35,desc:"비전자기록물 디지털화 1차 목표(10만 건) 달성"},
  {id:8,title:"기록물 보존상태 점검",type:"보존",date:"2025-10-31",targets:["NAK","PAK","NMK","NLK"],priority:"MEDIUM",status:"예정",progress:0,desc:"영구보존 기록물 보존상태 정기 점검 및 보고"},
  {id:9,title:"국제 기록유산 등재 신청서 제출",type:"국제",date:"2025-11-30",targets:["NAK","GJM518","NMK"],priority:"HIGH",status:"준비중",progress:15,desc:"유네스코 세계기록유산 추가 등재 신청서 최종 제출"},
  {id:10,title:"연간 기록관리 현황 보고",type:"보고",date:"2025-12-15",targets:["ALL"],priority:"HIGH",status:"예정",progress:0,desc:"전 기관 연간 기록관리 현황 종합보고서 제출"}];
const LAW_CATEGORIES = {
  "법률":{icon:"⚖️",color:"#EF4444",desc:"국회 제정 법률"},
  "시행령":{icon:"📜",color:"#F59E0B",desc:"대통령령"},
  "시행규칙":{icon:"📋",color:"#D97706",desc:"부령(행정안전부령)"},
  "고시":{icon:"📌",color:"#BE185D",desc:"국가기록원 고시"},
  "훈령":{icon:"📎",color:"#7C3AED",desc:"기관 내부 훈령"},
  "예규":{icon:"📝",color:"#0891B2",desc:"업무처리 기준"},
  "조례":{icon:"🏛️",color:"#10B981",desc:"지방자치단체 조례"},
  "규칙":{icon:"📖",color:"#6366F1",desc:"헌법기관 규칙"},
  "국제표준":{icon:"🌐",color:"#3B82F6",desc:"ISO 국제표준"},
  "국가표준":{icon:"🇰🇷",color:"#059669",desc:"KS 한국산업표준"},
  "별표서식":{icon:"📄",color:"#4B5563",desc:"법령 별표·서식"},
};
const LAWS = [

  {id:1,cat2:"법률",name:"공공기록물 관리에 관한 법률",type:"법률",num:"법률 제21066호",date:"2025-10-01",cat:"기록관리",url:"https://law.go.kr/lsInfoP.do?lsId=001963",
   articles:[
     {no:"제1조",title:"목적",summary:"공공기록물의 효율적 관리·이용에 관한 사항 규정, 국민의 알권리 보장"},
     {no:"제3조",title:"정의",summary:"기록물·전자기록물·기록물관리·기록관리기관 등 19개 용어 정의"},
     {no:"제4조",title:"관리 원칙",summary:"진본성·무결성·신뢰성·이용가능성 보장, 체계적·전문적 관리"},
     {no:"제5조",title:"기록물관리기관",summary:"중앙·영구·기록관·특수기록관 4단계 체계"},
     {no:"제6조",title:"생산의무",summary:"업무수행 시 기록물 생산·관리 의무, 주요 의사결정 과정·결과 기록"},
     {no:"제11조",title:"중앙기록물관리기관",summary:"국가기록원 설치, 정책·제도·표준 총괄"},
     {no:"제13조",title:"지방기록물관리기관",summary:"시·도지사 소속 지방기록물관리기관 설치·운영"},
     {no:"제14조",title:"기록관",summary:"공공기관에 기록관 설치, 기록관리 전문요원 배치"},
     {no:"제17조",title:"생산현황 통보",summary:"매년 기록물 생산현황을 중앙기록물관리기관에 통보"},
     {no:"제19조",title:"기록물의 관리",summary:"보존기간·공개여부·비밀여부·접근권한 분류 관리"},
     {no:"제19조의2",title:"기록물의 이관",summary:"기록관→영구기록물관리기관 이관 절차, 10년 이내 이관"},
     {no:"제20조",title:"등록·분류",summary:"기록물 생산·접수 시 등록, 분류체계에 따른 분류"},
     {no:"제21조",title:"보존기간",summary:"영구·준영구·30년·10년·5년·3년·1년 7단계"},
     {no:"제25조",title:"기록물의 폐기",summary:"소관 기록물관리기관 심사 필수, 평가심의회 심의"},
     {no:"제25조의2",title:"기록물평가심의회",summary:"기관별 평가심의회 구성·운영, 재책정·폐기 심의"},
     {no:"제25조의3",title:"폐기 금지",summary:"관할 기록물관리기관 심사 없이 폐기 금지"},
     {no:"제27조",title:"보안·재난대책",summary:"기록물 보안대책·재난대비 계획 수립·시행"},
     {no:"제32조",title:"비밀 기록물",summary:"비밀 기록물 관리 원칙, 원본·사본 분리 보존"},
     {no:"제35조",title:"공개 여부 분류",summary:"생산 시 공개·비공개 분류, 5년 주기 재분류"},
     {no:"제36조",title:"비공개 상한기간",summary:"생산 후 30년 경과 시 공개 원칙"},
     {no:"제37조",title:"비공개 기록물 열람",summary:"본인·권리구제·학술연구 목적 제한 열람"},
     {no:"제38조",title:"기록물공개심의회",summary:"비공개 기록물 공개 여부 심의회 구성·운영"},
     {no:"제41조",title:"전문요원",summary:"석사 이상 전문요원 배치 의무"},
     {no:"제43조",title:"민간기록물 수집",summary:"국가적 가치 있는 민간기록물 수집·관리"},
     {no:"제46조",title:"기록정보 서비스",summary:"기록정보 국민 이용 활성화, 온라인 서비스"},
     {no:"제50조",title:"벌칙(무단파기)",summary:"기록물 무단 파기·은닉·반출 시 7년 이하 징역"}]},
  {id:2,cat2:"법률",name:"대통령기록물 관리에 관한 법률",type:"법률",num:"법률 제17893호",date:"2021-01-12",cat:"대통령기록",url:"https://law.go.kr/lsInfoP.do?lsId=008521",
   articles:[{no:"제7조",title:"대통령기록물 생산",summary:"범위·생산 관리, 생산현황 통보"},{no:"제9조",title:"대통령기록관",summary:"대통령기록관 설치·운영"},{no:"제17조",title:"지정기록물",summary:"15년 비공개 지정, 열람 제한·해제"},{no:"제18조",title:"개인기록물",summary:"대통령의 개인 기록물 관리 기준"}]},
  {id:3,cat2:"법률",name:"전자정부법",type:"법률",num:"법률 제19513호",date:"2023-07-11",cat:"전자정부",url:"https://law.go.kr/lsInfoP.do?lsId=005307",
   articles:[{no:"제27조",title:"전자문서 보관·유통",summary:"전자문서 장기보존 기술기준, 원본성 보장"},{no:"제29조",title:"전자문서의 효력",summary:"전자문서의 법적 효력 인정"},{no:"제56조",title:"행정정보 공동이용",summary:"기관 간 행정정보 공동이용"}]},
  {id:4,cat2:"법률",name:"지능정보화 기본법",type:"법률",num:"법률 제18298호",date:"2021-07-06",cat:"디지털",url:"https://law.go.kr/lsInfoP.do?lsId=013727",
   articles:[{no:"제45조",title:"공공데이터 제공",summary:"공공기관 데이터 제공·활용 촉진"},{no:"제56조",title:"사회적 영향 평가",summary:"AI 기술 사회적 영향 평가, 윤리"}]},
  {id:5,cat2:"법률",name:"공공기관의 정보공개에 관한 법률",type:"법률",num:"법률 제19228호",date:"2023-03-14",cat:"정보공개",url:"https://law.go.kr/lsInfoP.do?lsId=001489",
   articles:[{no:"제5조",title:"정보공개 청구권자",summary:"모든 국민의 정보공개 청구권"},{no:"제9조",title:"비공개 대상",summary:"8개 유형 비공개 대상 정보"},{no:"제11조",title:"공개 여부 결정",summary:"청구 후 10일 이내 결정·통지"}]},
  {id:6,cat2:"법률",name:"행정업무의 운영 및 혁신에 관한 규정",type:"법률",num:"대통령령 제34113호",date:"2024-01-09",cat:"행정업무",url:"https://law.go.kr/",
   articles:[{no:"제3조",title:"문서의 성립·효력",summary:"결재 시 성립, 접수 시 효력"},{no:"제11조",title:"문서의 등록",summary:"모든 문서 등록대장 등록 의무"}]},
  {id:7,cat2:"규칙",name:"국회기록보존에 관한 규칙",type:"규칙",num:"국회규칙 제202호",date:"2019-12-20",cat:"국회",url:"https://law.go.kr/",
   articles:[{no:"제5조",title:"기록물 생산·관리",summary:"국회기록 생산·접수·등록, 회의록·의안 특례"},{no:"제15조",title:"기록물 보존",summary:"국회기록 영구보존, 전자기록 장기보존"}]},

  {id:10,cat2:"시행령",name:"공공기록물법 시행령",type:"시행령",num:"대통령령 제34487호",date:"2024-05-07",cat:"기록관리",url:"https://law.go.kr/LSW/lsInfoP.do?lsId=002254",
   articles:[{no:"제8조",title:"기록관 설치",summary:"기록관 설치 대상기관·운영 기준"},{no:"제18조",title:"생산현황 통보",summary:"매년 5월 31일까지 통보"},{no:"제25조",title:"기록물 분류",summary:"BRM 기반 분류, 단위과제별"},{no:"제26조",title:"보존기간 구분",summary:"7단계 보존기간 세부 기준"},{no:"제33조",title:"기록물 평가",summary:"의견조회→전문요원심사→평가심의회"},{no:"제34조",title:"평가심의회 구성",summary:"내·외부 위원 5~15인"},{no:"제35조",title:"폐기 절차",summary:"심의→폐기목록 60일 공개→시행"},{no:"제40조",title:"기록관의 이관",summary:"30년 이상 기록물 10년 이내 이관"},{no:"제50조",title:"상태검사",summary:"영구보존 5년 주기 상태검사"},{no:"제64조",title:"기록관리 평가",summary:"연 1회 이상 정기평가"},{no:"별표1",title:"보존기간 책정기준표",summary:"고유업무 보존기간 책정 기준"},{no:"별표2",title:"기관공통 보존기간표",summary:"인사·예산·총무 공통업무 기준"}]},
  {id:11,cat2:"시행규칙",name:"공공기록물법 시행규칙",type:"시행규칙",num:"행정안전부령 제404호",date:"2024-01-12",cat:"기록관리",url:"https://law.go.kr/lsInfoP.do?lsiSeq=105050",
   articles:[{no:"제4조",title:"기록물 등록",summary:"생산·접수 시 등록사항 기입"},{no:"제6조",title:"분류기준표",summary:"기록물 분류기준표 작성·관리"},{no:"제7조",title:"정리·기술",summary:"기록물 정리·편철·기술 절차"},{no:"제14조",title:"보존처리",summary:"탈산·접합·복원 보존처리"},{no:"제16조",title:"보존환경",summary:"서고 온도(18±2℃)·습도(40~55%)"},{no:"별표1",title:"등록번호 표시방법",summary:"기록물 등록번호 표시 위치·방법"}]},
  {id:12,cat2:"시행령",name:"대통령기록물법 시행령",type:"시행령",num:"대통령령 제33291호",date:"2023-03-07",cat:"대통령기록",url:"https://law.go.kr/",
   articles:[{no:"제7조",title:"범위",summary:"대통령·비서관 기록물 범위"},{no:"제19조",title:"지정기록물 열람",summary:"열람 신청·허가 절차"}]},
  {id:13,cat2:"시행규칙",name:"정보공개법 시행규칙",type:"시행규칙",num:"행정안전부령",date:"2023-09-01",cat:"정보공개",url:"https://law.go.kr/",
   articles:[{no:"제2조",title:"청구서 서식",summary:"정보공개 청구서 서식"},{no:"제6조",title:"비용 산정",summary:"수수료 산정 기준"}]},

  {id:20,cat2:"고시",name:"기록관리기준표 작성 및 관리 절차",type:"고시",num:"국가기록원고시 제2012-58호",date:"2012-12-26",cat:"기준표",url:"https://law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2000000095767",
   articles:[{no:"제3조",title:"작성 원칙",summary:"단위과제별 보존기간 책정, BRM 연계"},{no:"제5조",title:"보존기간 협의",summary:"영구기록물관리기관과 협의"},{no:"제8조",title:"고시 의무",summary:"변경 시 관보·홈페이지 고시"}]},
  {id:21,cat2:"고시",name:"전자기록생산시스템 기능요건 (제1부: 일반요건)",type:"고시",num:"국가기록원고시 제2015-3호",date:"2015-10-23",cat:"시스템표준",url:"https://law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000099237",
   articles:[{no:"제3장",title:"등록·분류",summary:"전자기록생산시스템 등록·분류 기능"},{no:"제4장",title:"편철·정리",summary:"전자적 편철·정리·메타데이터"},{no:"제5장",title:"이관",summary:"기록관리시스템으로 이관 기능"}]},
  {id:22,cat2:"고시",name:"전자기록생산시스템 기능요건 (제2부: 전자문서시스템)",type:"고시",num:"국가기록원고시 제2015-4호",date:"2015-10-23",cat:"시스템표준",url:"https://law.go.kr/",
   articles:[{no:"제2장",title:"문서등록대장",summary:"전자문서 등록대장 관리"},{no:"제4장",title:"이관",summary:"전자문서→기록관리시스템 이관"}]},
  {id:23,cat2:"고시",name:"전자기록생산시스템 기능요건 (제3부: 업무관리시스템)",type:"고시",num:"국가기록원고시 제2015-5호",date:"2015-10-23",cat:"시스템표준",url:"https://law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000099239",
   articles:[{no:"제2장",title:"단위과제카드",summary:"업무관리시스템 단위과제카드"},{no:"제3장",title:"문서카드",summary:"문서카드 생성·관리·기록화"}]},
  {id:24,cat2:"고시",name:"기록관리시스템 기능요건",type:"고시",num:"국가기록원고시 제2017-1호",date:"2017-06-01",cat:"시스템표준",url:"https://law.go.kr/",
   articles:[{no:"제2장",title:"인수",summary:"처리과→기록관 인수 기능"},{no:"제3장",title:"관리",summary:"분류·평가·재책정·폐기"},{no:"제4장",title:"이관",summary:"영구기록물관리기관 이관"}]},
  {id:25,cat2:"고시",name:"영구기록관리시스템 기능요건",type:"고시",num:"국가기록원고시 제2017-2호",date:"2017-06-01",cat:"시스템표준",url:"https://law.go.kr/",
   articles:[{no:"제2장",title:"인수·정리",summary:"영구기록물 인수·기술(Description)"},{no:"제4장",title:"보존관리",summary:"장기보존 포맷 변환"},{no:"제5장",title:"서비스",summary:"검색·열람·통계 서비스"}]},
  {id:26,cat2:"고시",name:"기록물 보존기간 준칙",type:"고시",num:"국가기록원고시 제2020-3호",date:"2020-01-01",cat:"기록관리",url:"https://law.go.kr/",
   articles:[{no:"제4조",title:"책정 원칙",summary:"업무 중요도·법적·역사적 가치"},{no:"제6조",title:"영구 대상",summary:"법령·조약·감사·인사 기본문서"},{no:"제9조",title:"3년 이하",summary:"일상 통지·단순회신"}]},
  {id:27,cat2:"고시",name:"NAK 8 기록물 메타데이터 표준",type:"고시",num:"NAK 8:2023(v3.0)",date:"2023-12-01",cat:"메타데이터",url:"https://www.archives.go.kr/",
   articles:[{no:"제5장",title:"메타데이터 요소",summary:"식별·맥락·내용·관리 56개 요소"},{no:"제6장",title:"기록물철 메타데이터",summary:"기록물철 단위 표준"},{no:"제7장",title:"기록물건 메타데이터",summary:"문서 단위 요소"}]},

  {id:30,cat2:"훈령",name:"국가기록원 기록관 운영 규정",type:"훈령",num:"국가기록원훈령 제201호",date:"2021-12-15",cat:"기록관운영",url:"https://law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000208338",
   articles:[{no:"제3조",title:"기록관 업무",summary:"기록관 설치·운영·인력 배치"},{no:"제5조",title:"기록물 인수",summary:"처리과→기록관 인수 절차"}]},
  {id:31,cat2:"훈령",name:"국가기록원 기록물 대여 지침",type:"훈령",num:"국가기록원훈령 제218호",date:"2022-11-21",cat:"열람·대여",url:"https://law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000216088",
   articles:[{no:"제4조",title:"대여 대상",summary:"공공기관·학술연구 목적 대여"},{no:"제7조",title:"대여 기간",summary:"기본 30일, 1회 연장 가능"}]},
  {id:32,cat2:"훈령",name:"국가기록원 기록물 공개서비스 규정",type:"훈령",num:"국가기록원훈령 제225호",date:"2023-06-01",cat:"공개서비스",url:"https://law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000259058",
   articles:[{no:"제3조",title:"공개 원칙",summary:"온라인 서비스 우선"},{no:"제6조",title:"열람실 운영",summary:"열람실 운영 시간·절차"}]},
  {id:33,cat2:"훈령",name:"국방 기록관리 훈령",type:"훈령",num:"국방부훈령 제1505호",date:"2013-01-24",cat:"국방",url:"https://law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2000000022157",
   articles:[{no:"제8조",title:"군 기록물 분류",summary:"군사기밀·비밀기록 특례"},{no:"제15조",title:"전시기록물",summary:"전시·작전 기록물 특례"}]},
  {id:34,cat2:"훈령",name:"방위사업청 기록물 관리 규정",type:"훈령",num:"방위사업청훈령 제847호",date:"2024-04-22",cat:"국방",url:"https://law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000239706",
   articles:[{no:"제6조",title:"방산 기록물",summary:"방위사업 기록물 관리 특례"},{no:"제12조",title:"비밀기록물",summary:"방산 비밀기록물 관리"}]},
  {id:35,cat2:"훈령",name:"기록물 보존·복원 처리 지침",type:"훈령",num:"국가기록원훈령 제210호",date:"2022-03-01",cat:"보존복원",url:"https://www.archives.go.kr/",
   articles:[{no:"제4장",title:"종이기록물",summary:"탈산·접합·배접·제본"},{no:"제5장",title:"시청각기록물",summary:"사진·필름·오디오 디지털화"},{no:"제6장",title:"전자기록물",summary:"장기보존 포맷(PDF/A, TIFF)"}]},

  {id:40,cat2:"예규",name:"기록물관리 지침 (2025년)",type:"예규",num:"국가기록원 2025년",date:"2025-01-01",cat:"종합지침",url:"https://www.archives.go.kr/",
   articles:[{no:"제1장",title:"생산·접수",summary:"2025년 기록물 생산·접수 기준"},{no:"제2장",title:"분류·정리",summary:"편철·정리 세부 절차"},{no:"제3장",title:"이관",summary:"처리과→기록관→영구기록물관리기관"},{no:"제4장",title:"보존·관리",summary:"서고·보존환경·상태검사"},{no:"제5장",title:"평가·폐기",summary:"평가심의회·폐기목록·이의신청"},{no:"제6장",title:"공개·재분류",summary:"5년 주기 공개재분류"}]},
  {id:41,cat2:"예규",name:"기록물 전자화 업무 처리 지침",type:"예규",num:"국가기록원 예규",date:"2023-03-01",cat:"전자화",url:"https://www.archives.go.kr/",
   articles:[{no:"제3조",title:"전자화 대상",summary:"비전자기록물 전자화 대상 선정"},{no:"제5조",title:"스캔 품질",summary:"300DPI 이상, 컬러·흑백"},{no:"제8조",title:"OCR 처리",summary:"텍스트 인식·검색가능 PDF"}]},
  {id:42,cat2:"예규",name:"기록물 정수점검 지침",type:"예규",num:"국가기록원 예규",date:"2022-06-01",cat:"점검",url:"https://www.archives.go.kr/",
   articles:[{no:"제4조",title:"점검 주기",summary:"영구 연1회, 30년+ 3년1회"},{no:"제6조",title:"훼손 처리",summary:"훼손 발견 시 보존처리·복원"}]},

  {id:50,cat2:"조례",name:"서울특별시 기록물 관리에 관한 조례",type:"조례",num:"서울시조례 제8267호",date:"2023-01-01",cat:"서울",url:"https://legal.seoul.go.kr/",
   articles:[{no:"제3조",title:"서울기록원",summary:"서울기록원 설치·운영"},{no:"제5조",title:"기록물관리위원회",summary:"서울시 기록물관리위원회"},{no:"제8조",title:"마을기록",summary:"마을기록 수집·관리 지원"}]},
  {id:51,cat2:"조례",name:"경기도 기록물 관리에 관한 조례",type:"조례",num:"경기도조례",date:"2022-07-01",cat:"경기",url:"https://elis.go.kr/",
   articles:[{no:"제3조",title:"경기도기록원",summary:"경기도기록원 설치·운영"},{no:"제6조",title:"기록문화 진흥",summary:"기록문화 진흥·시민 참여"}]},
  {id:52,cat2:"조례",name:"부산광역시 기록물 관리에 관한 조례",type:"조례",num:"부산시조례",date:"2021-06-01",cat:"부산",url:"https://elis.go.kr/",
   articles:[{no:"제4조",title:"기록관 운영",summary:"부산시 기록관 운영"},{no:"제7조",title:"시민기록 수집",summary:"지역사 민간기록물 수집"}]},
  {id:53,cat2:"조례",name:"대구광역시 기록물 관리에 관한 조례",type:"조례",num:"대구시조례",date:"2020-03-01",cat:"대구",url:"https://elis.go.kr/",articles:[{no:"제3조",title:"기록물 관리",summary:"대구시 기록물 관리·보존"}]},
  {id:54,cat2:"조례",name:"인천광역시 기록물 관리에 관한 조례",type:"조례",num:"인천시조례",date:"2019-12-01",cat:"인천",url:"https://elis.go.kr/",articles:[{no:"제4조",title:"기록관 운영",summary:"인천시 기록관 설치·운영"}]},
  {id:55,cat2:"조례",name:"광주광역시 기록물 관리에 관한 조례",type:"조례",num:"광주시조례",date:"2020-06-01",cat:"광주",url:"https://elis.go.kr/",articles:[{no:"제5조",title:"5·18기록물",summary:"5·18 기록물 특별 관리"}]},
  {id:56,cat2:"조례",name:"대전광역시 기록물 관리에 관한 조례",type:"조례",num:"대전시조례",date:"2021-03-01",cat:"대전",url:"https://elis.go.kr/",articles:[{no:"제3조",title:"기록물 관리",summary:"대전시 기록물 관리·보존"}]},
  {id:57,cat2:"조례",name:"세종특별자치시 기록물 관리에 관한 조례",type:"조례",num:"세종시조례",date:"2022-01-01",cat:"세종",url:"https://elis.go.kr/",articles:[{no:"제4조",title:"기록관",summary:"세종시 기록관 설치·운영"}]},

  {id:60,cat2:"국제표준",name:"ISO 15489-1:2016 기록관리",type:"국제표준",num:"ISO 15489-1:2016",date:"2016-04-15",cat:"기록관리",url:"https://www.iso.org/standard/62542.html",
   articles:[{no:"4장",title:"원칙",summary:"진본성·신뢰성·무결성·이용가능성"},{no:"5장",title:"정책·책임",summary:"조직 정책·역할·거버넌스"},{no:"8장",title:"프로세스",summary:"획득→등록→분류→접근통제→보관→처분"},{no:"9장",title:"모니터링",summary:"성과 모니터링·교육"}]},
  {id:61,cat2:"국제표준",name:"ISO 16175 전자기록관리 기능요건",type:"국제표준",num:"ISO 16175:2020",date:"2020-07-01",cat:"전자기록",url:"https://www.iso.org/",
   articles:[{no:"Part1",title:"일반요건",summary:"ERMS 공통 기능요건"},{no:"Part2",title:"디지털 기록",summary:"디지털 기록물 상세 기능"}]},
  {id:62,cat2:"국제표준",name:"ISO 14721 OAIS 참조모형",type:"국제표준",num:"ISO 14721:2012",date:"2012-08-01",cat:"디지털보존",url:"https://www.iso.org/",
   articles:[{no:"제4장",title:"기능 모형",summary:"입수·보존·데이터관리·접근·관리 6대 기능"},{no:"제5장",title:"정보 모형",summary:"SIP·AIP·DIP 정보패키지 구조"}]},
  {id:63,cat2:"국제표준",name:"ISO 23081 기록 메타데이터",type:"국제표준",num:"ISO 23081:2017",date:"2017-01-01",cat:"메타데이터",url:"https://www.iso.org/",
   articles:[{no:"Part1",title:"원칙",summary:"메타데이터 생성·관리·이용"},{no:"Part2",title:"요소",summary:"구체적 메타데이터 요소 정의"}]},
  {id:64,cat2:"국가표준",name:"KS X ISO 15489-1 기록관리",type:"국가표준",num:"KS X ISO 15489-1:2007",date:"2018-12-28",cat:"기록관리",url:"https://standard.go.kr/",
   articles:[{no:"부속서A",title:"한국형 가이드",summary:"ISO 15489 국내 적용"},{no:"부속서B",title:"메타데이터",summary:"국내 메타데이터 표준"}]},
  {id:65,cat2:"국가표준",name:"KS X ISO 16175 전자기록관리",type:"국가표준",num:"KS X ISO 16175",date:"2021-12-01",cat:"전자기록",url:"https://standard.go.kr/",
   articles:[{no:"제3장",title:"적용범위",summary:"국내 전자기록관리시스템 적용"}]},

  {id:70,cat2:"별표서식",name:"시행령 별표1 - 고유업무 보존기간 책정기준표",type:"별표서식",num:"시행령 별표1",date:"2024-05-07",cat:"별표",url:"https://law.go.kr/",
   articles:[{no:"영구",title:"영구 보존",summary:"법령·조약·국무회의·감사·징계·재판"},{no:"준영구",title:"준영구",summary:"허가·인가·세입세출·인사"},{no:"30년",title:"30년",summary:"민원·시험·업무보고(주요)"},{no:"10년",title:"10년",summary:"업무계획·회의록·포상"},{no:"5년",title:"5년",summary:"일상민원·회의자료·협조"},{no:"3년",title:"3년",summary:"단순통계·업무일지"},{no:"1년",title:"1년",summary:"단순통지·참고자료"}]},
  {id:71,cat2:"별표서식",name:"시행령 별표2 - 기관공통업무 보존기간표",type:"별표서식",num:"시행령 별표2",date:"2024-05-07",cat:"별표",url:"https://law.go.kr/",
   articles:[{no:"인사",title:"인사",summary:"임용·승진·퇴직·징계·호봉"},{no:"예산",title:"예산·회계",summary:"예산편성·결산·지출"},{no:"총무",title:"총무",summary:"청사·차량·물품·용역"}]},
  {id:72,cat2:"별표서식",name:"시행규칙 별지 서식 모음",type:"별표서식",num:"시행규칙 별지",date:"2024-01-12",cat:"서식",url:"https://law.go.kr/",
   articles:[{no:"별지1호",title:"색인목록",summary:"기록물철 내 색인 목록"},{no:"별지2호",title:"이관목록",summary:"이관 시 목록 서식"},{no:"별지3호",title:"폐기목록",summary:"폐기 대상 목록"},{no:"별지4호",title:"비공개목록",summary:"비공개 상세 목록"},{no:"별지5호",title:"열람대장",summary:"열람·대출 기록"},{no:"별지6호",title:"관리카드",summary:"관리 이력 카드"}]},
  {id:73,cat2:"별표서식",name:"기록물 평가심의회 관련 서식",type:"별표서식",num:"국가기록원 서식",date:"2024-01-01",cat:"서식",url:"https://www.archives.go.kr/",
   articles:[{no:"서식1",title:"심의 요청서",summary:"평가심의 요청 공문"},{no:"서식2",title:"결과 보고서",summary:"심의 결과 보고"},{no:"서식3",title:"관보 공고문",summary:"폐기 관보 공고"}]},
  {id:74,cat2:"별표서식",name:"시행규칙 별표1 - 등록번호 표시방법",type:"별표서식",num:"시행규칙 별표1",date:"2024-01-12",cat:"서식",url:"https://law.go.kr/",
   articles:[{no:"가",title:"일반문서",summary:"좌측 상단 생산등록번호"},{no:"나",title:"사진·필름",summary:"뒷면·봉투에 표기"},{no:"다",title:"테이프·디스크",summary:"기록물·보존용기에 표기"}]}];
const DISPOSAL_DATA = {
  annual:[
    {year:2020,evaluated:245000,disposed:187000,retained:42000,reclassified:16000,meetings:28,rate:76.3},
    {year:2021,evaluated:268000,disposed:201000,retained:48000,reclassified:19000,meetings:32,rate:75.0},
    {year:2022,evaluated:312000,disposed:238000,retained:52000,reclassified:22000,meetings:35,rate:76.3},
    {year:2023,evaluated:345000,disposed:261000,retained:58000,reclassified:26000,meetings:42,rate:75.7},
    {year:2024,evaluated:378000,disposed:284000,retained:63000,reclassified:31000,meetings:48,rate:75.1}],
  byType:[
    {type:"중앙행정기관",evaluated:95000,disposed:72000,rate:75.8,meetings:12},
    {type:"지방자치단체",evaluated:125000,disposed:98000,rate:78.4,meetings:16},
    {type:"교육기관",evaluated:68000,disposed:50000,rate:73.5,meetings:8},
    {type:"공공기관",evaluated:55000,disposed:38000,rate:69.1,meetings:7},
    {type:"국립기관",evaluated:35000,disposed:26000,rate:74.3,meetings:5}],
  committees:[
    {inst:"NAK",name:"국가기록원 기록물평가심의회",date:"2025-01-15",agenda:12,result:"폐기 8건·재책정 3건·보류 1건",status:"완료"},
    {inst:"REC_MOIS",name:"행정안전부 기록물평가심의회",date:"2025-01-22",agenda:8,result:"폐기 5건·재책정 2건·보류 1건",status:"완료"},
    {inst:"SMA",name:"서울기록원 기록물평가심의회",date:"2025-02-05",agenda:15,result:"폐기 10건·재책정 4건·보류 1건",status:"완료"},
    {inst:"GNA",name:"경상남도기록원 기록물평가심의회",date:"2025-02-12",agenda:10,result:"진행 예정",status:"예정"},
    {inst:"REC_MOEF",name:"기획재정부 기록물평가심의회",date:"2025-02-20",agenda:6,result:"진행 예정",status:"예정"},
    {inst:"NLK",name:"국립중앙도서관 기록물평가심의회",date:"2025-03-05",agenda:9,result:"진행 예정",status:"예정"},
    {inst:"LC_SEOUL",name:"서울시 기록물평가심의회",date:"2024-12-18",agenda:18,result:"폐기 12건·재책정 5건·보류 1건",status:"완료"},
    {inst:"LC_BUSAN",name:"부산시 기록물평가심의회",date:"2024-12-10",agenda:11,result:"폐기 7건·재책정 3건·보류 1건",status:"완료"},
    {inst:"ED_GG",name:"경기도교육청 기록물평가심의회",date:"2025-01-28",agenda:7,result:"폐기 4건·재책정 2건·보류 1건",status:"완료"},
    {inst:"REC_MOE",name:"교육부 기록물평가심의회",date:"2025-03-12",agenda:8,result:"진행 예정",status:"예정"}],
};
const TRANSFER_DATA = {
  annual:[
    {year:2020,total:523000,paper:215000,electronic:308000,orgs:85,ontime:72,late:13,rate:84.7},
    {year:2021,total:587000,paper:198000,electronic:389000,orgs:92,ontime:79,late:13,rate:85.9},
    {year:2022,total:645000,paper:175000,electronic:470000,orgs:105,ontime:92,late:13,rate:87.6},
    {year:2023,total:712000,paper:152000,electronic:560000,orgs:118,ontime:105,late:13,rate:89.0},
    {year:2024,total:798000,paper:135000,electronic:663000,orgs:128,ontime:117,late:11,rate:91.4}],
  byDestination:[
    {dest:"국가기록원",volume:425000,orgs:78,pct:53.3},
    {dest:"서울기록원",volume:85000,orgs:12,pct:10.6},
    {dest:"경상남도기록원",volume:62000,orgs:8,pct:7.8},
    {dest:"대통령기록관",volume:35000,orgs:1,pct:4.4},
    {dest:"국회기록원",volume:28000,orgs:1,pct:3.5},
    {dest:"기타 영구기록물관리기관",volume:163000,orgs:28,pct:20.4}],
};
const KOREA_MAP = [
  {id:"서울",path:"M 145 155 L 150 148 L 158 150 L 162 155 L 157 162 L 148 160 Z",cx:153,cy:155},
  {id:"인천",path:"M 130 152 L 138 146 L 145 150 L 145 158 L 138 162 L 130 158 Z",cx:137,cy:154},
  {id:"경기",path:"M 128 128 L 165 125 L 175 142 L 172 170 L 155 178 L 130 175 L 118 155 Z",cx:148,cy:150},
  {id:"강원",path:"M 170 110 L 210 105 L 230 130 L 225 165 L 195 178 L 172 170 L 168 140 Z",cx:198,cy:140},
  {id:"충북",path:"M 158 180 L 190 175 L 200 190 L 195 210 L 168 215 L 155 200 Z",cx:178,cy:195},
  {id:"충남",path:"M 105 180 L 140 175 L 155 195 L 148 220 L 118 230 L 95 210 Z",cx:128,cy:200},
  {id:"세종",path:"M 142 190 L 152 188 L 155 195 L 150 200 L 142 198 Z",cx:148,cy:194},
  {id:"대전",path:"M 150 205 L 162 200 L 168 210 L 162 218 L 150 215 Z",cx:158,cy:210},
  {id:"전북",path:"M 95 225 L 135 218 L 145 240 L 138 268 L 100 270 L 85 250 Z",cx:115,cy:248},
  {id:"전남",path:"M 82 268 L 120 265 L 135 280 L 140 310 L 115 330 L 80 320 L 68 295 Z",cx:105,cy:298},
  {id:"광주",path:"M 102 282 L 115 278 L 118 288 L 112 295 L 102 290 Z",cx:110,cy:287},
  {id:"경북",path:"M 195 178 L 240 175 L 260 200 L 255 240 L 220 255 L 195 240 L 185 210 Z",cx:225,cy:215},
  {id:"경남",path:"M 175 255 L 220 250 L 235 270 L 230 300 L 200 310 L 175 295 L 170 275 Z",cx:202,cy:280},
  {id:"대구",path:"M 210 228 L 225 222 L 232 232 L 226 242 L 214 240 Z",cx:222,cy:233},
  {id:"울산",path:"M 245 242 L 262 238 L 268 255 L 258 265 L 245 258 Z",cx:255,cy:252},
  {id:"부산",path:"M 228 295 L 248 288 L 258 302 L 250 315 L 232 310 Z",cx:242,cy:302},
  {id:"제주",path:"M 95 370 L 140 365 L 148 380 L 140 395 L 95 398 L 85 385 Z",cx:118,cy:382}];
const EDU_COURSES = [
  {id:"C01",name:"기록관리 기본과정",level:"기본",hours:35,format:"온라인+집합",instructor:"국가기록원 교육센터",target:"신규 전문요원",capacity:60,enrolled:52,period:"2025-03-10 ~ 2025-03-14",
   modules:["기록관리 법령·제도","기록물 분류·정리","보존기간 책정 실무","전자기록관리시스템 운영","기록물 공개·열람 서비스"],
   satisfaction:4.3,completion:87},
  {id:"C02",name:"AI 기록분류 전문과정",level:"심화",hours:24,format:"온라인+실습",instructor:"KISTI·국가기록원",target:"디지털 담당 전문요원",capacity:40,enrolled:38,period:"2025-04-07 ~ 2025-04-10",
   modules:["AI 기록분류 개론","자연어처리(NLP) 기초","기록분류 모델 학습","OCR·문서인식 실습","AI 시스템 운영·평가"],
   satisfaction:4.6,completion:92},
  {id:"C03",name:"보존과학 실무과정",level:"심화",hours:40,format:"집합교육",instructor:"국가기록원 보존과학실",target:"보존처리 담당자",capacity:30,enrolled:28,period:"2025-05-12 ~ 2025-05-16",
   modules:["보존환경 관리","종이기록물 보존처리","사진·필름 보존","디지털 보존 전략","재난 대비 기록물 보호"],
   satisfaction:4.7,completion:95},
  {id:"C04",name:"디지털 아카이브 구축과정",level:"심화",hours:30,format:"온라인+실습",instructor:"국가기록원·KISTI",target:"시스템 담당 전문요원",capacity:45,enrolled:41,period:"2025-06-02 ~ 2025-06-06",
   modules:["디지털 아카이브 설계","메타데이터 표준 적용","API 개발·연동","검색 시스템 구축","UI/UX 설계"],
   satisfaction:4.5,completion:88},
  {id:"C05",name:"기록관리 정책·법제 과정",level:"전문",hours:20,format:"온라인",instructor:"국가기록원 정책부",target:"기록관리 관리자",capacity:80,enrolled:65,period:"2025-07-14 ~ 2025-07-18",
   modules:["공공기록물법 해설","기록관리 정책 트렌드","기관 평가 대응 전략","예산 확보 전략","국제 표준 동향"],
   satisfaction:4.2,completion:82},
  {id:"C06",name:"시민 아키비스트 양성과정",level:"기본",hours:16,format:"온라인+현장",instructor:"서울기록원·경상남도기록원",target:"시민 참여자",capacity:100,enrolled:88,period:"2025-04-19 ~ 2025-04-20",
   modules:["기록이란 무엇인가","나의 기록 정리하기","마을기록 수집 방법","구술기록 인터뷰","디지털 기록화 실습"],
   satisfaction:4.8,completion:96},
  {id:"C07",name:"기관장·관리자 리더십 과정",level:"전문",hours:8,format:"세미나",instructor:"국가기록원",target:"기관장·부서장",capacity:50,enrolled:35,period:"2025-09-22 ~ 2025-09-22",
   modules:["기록관리의 가치와 비전","데이터 기반 의사결정","기관 간 협력 전략","위기관리와 기록"],
   satisfaction:4.1,completion:78},
  {id:"C08",name:"해외 기록관리 벤치마킹",level:"전문",hours:40,format:"해외연수",instructor:"국가기록원 국제협력",target:"선발 전문요원",capacity:20,enrolled:18,period:"2025-10-06 ~ 2025-10-10",
   modules:["미국 NARA 방문","영국 TNA 방문","호주 NAA 방문","일본 국립공문서관","국제 네트워킹"],
   satisfaction:4.9,completion:100},
  {id:"C09",name:"기록물 평가·폐기 심화과정",level:"심화",hours:28,format:"온라인+집합",instructor:"국가기록원 평가정책과",target:"평가·선별 담당자",capacity:35,enrolled:31,period:"2025-06-09 ~ 2025-06-12",
   modules:["기록물 평가 이론","보존기간 책정 기준","평가·폐기 심의 절차","평가서·폐기목록 작성","사례 연구 워크숍"],
   satisfaction:4.5,completion:90},
  {id:"C10",name:"전자기록 장기보존 실무",level:"전문",hours:32,format:"온라인+실습",instructor:"국가기록원·KISTI",target:"디지털 보존 담당자",capacity:30,enrolled:27,period:"2025-07-07 ~ 2025-07-11",
   modules:["장기보존 포맷(PDF/A·TIFF)","마이그레이션 전략","에뮬레이션 기법","무결성 검증·해시","클라우드 보존 아키텍처"],
   satisfaction:4.8,completion:94},
  {id:"C11",name:"기록정보 공개·서비스 과정",level:"기본",hours:20,format:"온라인",instructor:"국가기록원 정보공개과",target:"공개·열람 담당자",capacity:50,enrolled:44,period:"2025-08-04 ~ 2025-08-07",
   modules:["정보공개법 이해","비공개 정보 판단","개인정보 비식별화","열람·복제 서비스","공개 청구 대응 실무"],
   satisfaction:4.4,completion:88},
  {id:"C12",name:"기록관리 리더십 과정",level:"전문",hours:18,format:"집합교육",instructor:"국가기록원 교육센터",target:"기록관 관리자",capacity:25,enrolled:22,period:"2025-09-15 ~ 2025-09-17",
   modules:["기록관리 정책 수립","조직·인력 관리","예산·사업 기획","유관기관 협력","기록관 혁신 사례"],
   satisfaction:4.7,completion:96}];
const EDU_PROGRAMS_BY_TYPE = {
  PERMANENT: {label:"영구기록물관리기관",programs:[
    {name:"기록관리 전문요원 양성과정",org:"국가기록원",level:"심화",hours:120,target:"신규 전문요원",format:"집합+실습",desc:"기록관리 전문요원의 핵심 역량을 체계적으로 양성"},
    {name:"영구기록물 보존처리 실무",org:"국가기록원 보존과학실",level:"전문",hours:40,target:"보존 담당자",format:"집합",desc:"종이·사진·필름 등 매체별 보존처리 기술"},
    {name:"기록물 평가·선별 실무",org:"국가기록원",level:"심화",hours:24,target:"평가 담당 전문요원",format:"온라인+실습",desc:"보존가치 심의, 폐기 절차, 평가기준 수립"},
    {name:"디지털 보존 전략 과정",org:"국가기록원",level:"전문",hours:30,target:"디지털 담당",format:"온라인+실습",desc:"장기보존포맷, 마이그레이션, 에뮬레이션"}]},
  ARCHIVE: {label:"지방기록원",programs:[
    {name:"지역기록화 사업 실무",org:"서울기록원·경남기록원",level:"심화",hours:24,target:"기록화 담당",format:"현장+실습",desc:"지역 기억·문화의 기록화 방법론"},
    {name:"디지털 아카이브 운영",org:"서울기록원",level:"심화",hours:20,target:"시스템 담당",format:"온라인",desc:"디지털 아카이브 구축·운영·서비스"},
    {name:"시민기록 수집·관리",org:"경남기록원",level:"기본",hours:16,target:"수집 담당",format:"집합",desc:"민간기록물 수집·정리·기술 실무"},
    {name:"기록문화 프로그램 기획",org:"서울기록원",level:"기본",hours:12,target:"교육·전시 담당",format:"워크숍",desc:"시민 대상 기록문화 프로그램 기획·운영"}]},
  GOVT_REC: {label:"중앙행정기관 기록관",programs:[
    {name:"기록관리시스템(RMS) 운영",org:"국가기록원",level:"기본",hours:16,target:"RMS 담당자",format:"온라인",desc:"RMS 일상 운영·관리·문제해결"},
    {name:"기록물 생산현황 통보 실무",org:"국가기록원",level:"기본",hours:8,target:"기록관리 담당",format:"온라인",desc:"연간 생산현황 통보 절차·시스템"},
    {name:"비밀기록물 관리 과정",org:"국가기록원",level:"심화",hours:16,target:"비밀취급 담당",format:"집합",desc:"비밀기록물의 분류·보관·해제·이관"}]},
  LOCAL_REC: {label:"지자체 기록관",programs:[
    {name:"지자체 기록관 운영 기본",org:"국가기록원",level:"기본",hours:20,target:"신규 기록관리 전문요원",format:"온라인+집합",desc:"지자체 기록관 설치·운영 기본 실무"},
    {name:"기록물 이관 실무",org:"국가기록원",level:"기본",hours:12,target:"이관 담당",format:"온라인",desc:"영구기록물관리기관으로의 이관 절차"},
    {name:"비공개기록물 재분류",org:"국가기록원",level:"심화",hours:8,target:"공개 담당",format:"온라인",desc:"비공개기록물의 공개전환 심사 실무"}]},
  EDU_REC: {label:"교육기관 기록관",programs:[
    {name:"학교 기록관리 직무연수",org:"교육청 기록원",level:"기본",hours:15,target:"교직원",format:"온라인",desc:"학교 기록물의 생산·관리·이관 기본"},
    {name:"NEIS 기록관리 연계",org:"경기도교육정보기록원",level:"심화",hours:12,target:"정보화 담당",format:"온라인+실습",desc:"NEIS 시스템과 기록관리 연계 운영"},
    {name:"교육역사 기록화",org:"교육청 기록원",level:"심화",hours:16,target:"기록관리 담당",format:"현장",desc:"교육역사관 기록물 수집·정리·전시"}]},
  MUSEUM: {label:"박물관·기념관",programs:[
    {name:"유물 등록·관리 실무",org:"국립중앙박물관",level:"기본",hours:24,target:"학예사",format:"집합",desc:"유물의 등록·분류·보관 체계"},
    {name:"보존과학 기초",org:"국립문화재연구원",level:"심화",hours:30,target:"보존처리사",format:"집합+실습",desc:"유물 보존처리의 과학적 방법론"},
    {name:"전시기획 실무",org:"각 박물관",level:"기본",hours:16,target:"전시 담당",format:"워크숍",desc:"전시 콘셉트·동선·연출 기획"}]},
};

const INTL_PROGRAMS = [
  {name:"Digital Preservation Coalition (DPC) Training",org:"DPC",country:"🇬🇧 영국",url:"https://www.dpconline.org/training",level:"심화",hours:40,format:"온라인+현장",desc:"디지털 보존 분야 세계 최고 수준의 교육. Novice to Know-How 프로그램 등",category:"디지털보존"},
  {name:"NARA Records Management Training",org:"NARA",country:"🇺🇸 미국",url:"https://www.archives.gov/records-mgmt/training",level:"기본~전문",hours:"다양",format:"온라인+현장",desc:"미국 연방기록관리 표준 교육과정. 기록관리 기본~고급 과정",category:"기록관리"},
  {name:"ICA Training Programme",org:"ICA (국제기록관리협의회)",country:"🌐 국제",url:"https://www.ica.org/training",level:"전문",hours:24,format:"온라인+학회",desc:"국제 표준(ISAD(G), ISAAR 등) 기반 전문가 교육",category:"국제표준"},
  {name:"SAA Continuing Education",org:"SAA (미국아키비스트학회)",country:"🇺🇸 미국",url:"https://www2.archivists.org/prof-education",level:"기본~전문",hours:"다양",format:"온라인+학회",desc:"아키비스트를 위한 지속교육 프로그램 130+ 과정",category:"전문가양성"},
  {name:"TNA Digital Skills Programme",org:"TNA (영국국립기록관)",country:"🇬🇧 영국",url:"https://www.nationalarchives.gov.uk/archives-sector/training",level:"심화",hours:20,format:"온라인",desc:"디지털 기록관리 역량 개발 프로그램",category:"디지털"},
  {name:"ARA Foundation Course",org:"ARA (영국기록관리사협회)",country:"🇬🇧 영국",url:"https://www.archives.org.uk/training",level:"기본",hours:35,format:"온라인",desc:"기록관리사 기초 자격 과정",category:"전문가양성"},
  {name:"Australasian Digital Recordkeeping Initiative",org:"NAA·ADRI",country:"🇦🇺 호주",url:"https://www.naa.gov.au/information-management/information-management-training",level:"심화",hours:16,format:"온라인",desc:"호주 전자기록관리 프레임워크 기반 교육",category:"전자기록"},
  {name:"UNESCO Memory of the World Training",org:"UNESCO",country:"🌐 국제",url:"https://en.unesco.org/programme/mow",level:"전문",hours:24,format:"국제워크숍",desc:"세계기록유산 관리·보존 전문가 교육",category:"유산보존"},
  {name:"InterPARES Trust AI",org:"InterPARES",country:"🇨🇦 캐나다",url:"https://interparestrust.org",level:"전문",hours:20,format:"온라인+학술",desc:"디지털 기록의 신뢰성·진본성 연구 기반 교육",category:"연구"},
  {name:"Archives & Records Management (Univ. of Dundee)",org:"던디대학교",country:"🇬🇧 영국",url:"https://www.dundee.ac.uk",level:"전문",hours:"1년",format:"석사과정",desc:"기록관리학 석사 과정 (원격 가능)",category:"학위과정"}];

const ONLINE_PLATFORMS = [
  {name:"Udemy",url:"https://www.udemy.com",icon:"🎓",courses:["Records Management Fundamentals","Digital Archiving Essentials","Information Governance Masterclass","Data Classification & Taxonomy","Enterprise Content Management"],desc:"세계 최대 온라인 교육 플랫폼. 기록관리·정보관리 관련 200+ 과정",lang:"영어",price:"유료(할인 빈번)"},
  {name:"Coursera",url:"https://www.coursera.org",icon:"📚",courses:["Curating Digital Collections (Univ. of Illinois)","Digital Humanities (NRF)","Metadata for Digital Collections","Archives & Preservation","Information Architecture"],desc:"세계 명문대학 파트너 교육 플랫폼. 디지털 큐레이션·메타데이터 과정",lang:"영어(자막)",price:"무료 감사+유료 수료증"},
  {name:"edX",url:"https://www.edx.org",icon:"🏛️",courses:["Digital Curation (Univ. of Edinburgh)","Preservation of Digital Information","Data Management for Researchers"],desc:"하버드·MIT 등 참여. 디지털 큐레이션·보존 과정",lang:"영어",price:"무료 감사+유료 수료증"},
  {name:"LinkedIn Learning",url:"https://www.linkedin.com/learning",icon:"💼",courses:["Information Governance Foundations","Records Management: Getting Started","Digital Asset Management","Content Management Strategy"],desc:"실무 중심 비디오 교육. 정보거버넌스·콘텐츠관리 과정",lang:"영어(일부 한국어)",price:"월 구독"},
  {name:"K-MOOC",url:"https://www.kmooc.kr",icon:"🇰🇷",courses:["기록관리학 개론","디지털 인문학","데이터 사이언스 기초","정보학 개론"],desc:"한국형 MOOC. 국내 대학 기록관리학 강좌",lang:"한국어",price:"무료"},
  {name:"KOCW",url:"http://www.kocw.net",icon:"🎒",courses:["기록관리학 개론 (명지대)","기록물 분류·기술 (한남대)","전자기록관리론 (부산대)"],desc:"한국 공개강좌. 대학 기록관리학 강의 무료 제공",lang:"한국어",price:"무료"},
  {name:"국가공무원인재개발원 e-learning",url:"https://www.nhi.go.kr",icon:"🏢",courses:["공공기록물관리 실무","전자문서 관리","정보공개 실무"],desc:"공무원 대상 기록관리 교육. 직무연수 인정",lang:"한국어",price:"무료(공무원)"},
  {name:"한국기록전문가협회(KRAP)",url:"https://www.archivists.or.kr",icon:"📋",courses:["기록관리 전문요원 보수교육","기록관리 실무 워크숍","법령 개정 설명회"],desc:"기록관리 전문요원 대상 보수교육·세미나",lang:"한국어",price:"회원 할인"}];
const getAvg=i=>Math.round((i.digital+i.preservation+i.access+i.education)/4);
const sC=s=>s==="excellent"?"#16A34A":s==="good"?"#3B82F6":"#D97706";
const sL=s=>s==="excellent"?"우수":s==="good"?"양호":"보통";
const fm=n=>typeof n==="number"?n.toLocaleString():n||"-";
const fI=id=>INSTITUTIONS.find(i=>i.id===id);
// 외부 협력기관 사전: INSTITUTIONS에 없는 박물관·도서관 등 (소장품·뉴스·행사 참조용)
const EXT_ORGS={
  NMK:{name:"국립중앙박물관",icon:"🏛️"},NLK:{name:"국립중앙도서관",icon:"📚"},
  WMMK:{name:"전쟁기념관",icon:"🎖️"},IKH:{name:"독립기념관",icon:"🇰🇷"},
  NFK:{name:"국립민속박물관",icon:"🎎"},NFMK:{name:"국립민속박물관",icon:"🎎"},
  NMCK:{name:"국립현대미술관",icon:"🖼️"},MMCA:{name:"국립현대미술관",icon:"🖼️"},
  NAL:{name:"국회도서관",icon:"⚖️"},KISTI:{name:"한국과학기술정보연구원",icon:"💻"},
  GJM518:{name:"5·18민주화운동기록관",icon:"📜"},PR_KBS:{name:"KBS 아카이브",icon:"📺"},
  NWMK:{name:"국립한글박물관",icon:"📖"},WHMK:{name:"대한민국역사박물관",icon:"🏛️"},
  EDRA_CN:{name:"충남교육청기록원(추진)",icon:"🎓"},EDRA_GN:{name:"경남교육기록원(예정)",icon:"🎓"},
  DMH:{name:"민주화운동기념사업회 사료관",icon:"✊"},NM_GG:{name:"국립경주박물관",icon:"🏺"}};
const fX=id=>{const i=fI(id);if(i)return i;const e=EXT_ORGS[id];return e?{id,name:e.name,icon:e.icon,ext:true}:null;};
// CSV 수식 인젝션 방지: 셀이 = + - @ 탭/CR로 시작하면 ' 접두 (Excel/Sheets 수식 실행 차단)
const csvCell=(v)=>{const s=String(v??"");return /^[=+\-@\t\r]/.test(s)?"'"+s:s;};


var THEMES = {
  dark:     { id:"dark",     name:"🌙 다크",     bg:"#070B14", headerBg:"linear-gradient(180deg,rgba(10,14,26,0.98),rgba(7,11,20,0.95))", headerBorder:"rgba(30,78,213,0.2)", text:"#E2E8F0", textSub:"#94A3B8", textDim:"#475569", textMuted:"#64748B", card:"rgba(255,255,255,0.04)", cardBorder:"rgba(255,255,255,0.06)", panelBg:"rgba(0,0,0,0.2)", accent:"#3B82F6", accentSub:"#93C5FD", grid:"rgba(30,64,175,0.03)", scrollThumb:"#334155", dropBg:"#0B1120" },
  midnight: { id:"midnight", name:"🌌 미드나잇",  bg:"#0B0D1A", headerBg:"linear-gradient(180deg,rgba(11,13,26,0.98),rgba(15,12,41,0.95))", headerBorder:"rgba(99,102,241,0.25)", text:"#E0E7FF", textSub:"#A5B4FC", textDim:"#6366F1", textMuted:"#818CF8", card:"rgba(88,80,236,0.06)", cardBorder:"rgba(99,102,241,0.12)", panelBg:"rgba(30,27,75,0.3)", accent:"#818CF8", accentSub:"#C4B5FD", grid:"rgba(99,102,241,0.03)", scrollThumb:"#3730A3", dropBg:"#110F2B" },
  ocean:    { id:"ocean",    name:"🌊 오션",     bg:"#021526", headerBg:"linear-gradient(180deg,rgba(2,21,38,0.98),rgba(7,29,49,0.95))", headerBorder:"rgba(6,182,212,0.25)", text:"#E0F2FE", textSub:"#7DD3FC", textDim:"#0891B2", textMuted:"#22D3EE", card:"rgba(8,145,178,0.06)", cardBorder:"rgba(6,182,212,0.12)", panelBg:"rgba(8,51,68,0.3)", accent:"#06B6D4", accentSub:"#67E8F9", grid:"rgba(6,182,212,0.03)", scrollThumb:"#155E75", dropBg:"#041E32" },
  forest:   { id:"forest",   name:"🌲 포레스트",  bg:"#071209", headerBg:"linear-gradient(180deg,rgba(7,18,9,0.98),rgba(5,28,12,0.95))", headerBorder:"rgba(16,185,129,0.25)", text:"#D1FAE5", textSub:"#6EE7B7", textDim:"#059669", textMuted:"#34D399", card:"rgba(16,185,129,0.06)", cardBorder:"rgba(16,185,129,0.12)", panelBg:"rgba(6,78,59,0.2)", accent:"#10B981", accentSub:"#6EE7B7", grid:"rgba(16,185,129,0.03)", scrollThumb:"#065F46", dropBg:"#0A1F0E" },
  light:    { id:"light",    name:"☀️ 라이트",   bg:"#F8FAFC", headerBg:"linear-gradient(180deg,rgba(255,255,255,0.98),rgba(241,245,249,0.95))", headerBorder:"rgba(0,0,0,0.1)", text:"#0F172A", textSub:"#334155", textDim:"#64748B", textMuted:"#475569", card:"rgba(0,0,0,0.04)", cardBorder:"rgba(0,0,0,0.1)", panelBg:"rgba(0,0,0,0.04)", accent:"#1D4ED8", accentSub:"#2563EB", grid:"rgba(0,0,0,0.03)", scrollThumb:"#CBD5E1", dropBg:"#F1F5F9" },
  warm:     { id:"warm",     name:"🌅 웜톤",     bg:"#1C1412", headerBg:"linear-gradient(180deg,rgba(28,20,18,0.98),rgba(35,22,15,0.95))", headerBorder:"rgba(249,115,22,0.25)", text:"#FED7AA", textSub:"#FB923C", textDim:"#C2410C", textMuted:"#F97316", card:"rgba(251,146,60,0.06)", cardBorder:"rgba(249,115,22,0.12)", panelBg:"rgba(124,45,18,0.15)", accent:"#F97316", accentSub:"#FDBA74", grid:"rgba(249,115,22,0.03)", scrollThumb:"#9A3412", dropBg:"#231610" },
  rose:     { id:"rose",     name:"🌸 로즈",     bg:"#1A0A14", headerBg:"linear-gradient(180deg,rgba(26,10,20,0.98),rgba(36,12,25,0.95))", headerBorder:"rgba(244,63,94,0.25)", text:"#FFE4E6", textSub:"#FDA4AF", textDim:"#E11D48", textMuted:"#FB7185", card:"rgba(244,63,94,0.06)", cardBorder:"rgba(244,63,94,0.12)", panelBg:"rgba(136,19,55,0.15)", accent:"#F43F5E", accentSub:"#FDA4AF", grid:"rgba(244,63,94,0.03)", scrollThumb:"#9F1239", dropBg:"#220C16" },
};
var T = THEMES.dark;
var isLight = false;

const P=({children,style,ac,onClick,...rest})=><div role="article" onClick={onClick} {...rest} style={{background:(T.id==="light")?"rgba(255,255,255,0.92)":T.panelBg,borderRadius:14,padding:18,border:"1px solid "+T.cardBorder,overflow:"hidden",...(ac?{borderLeft:`3px solid ${ac}`}:{}),...style}}>{children}</div>;
const RL=({items,c,setTab})=><div style={{display:"flex",gap:4,flexWrap:"wrap",marginTop:6,marginBottom:4}}><span style={{fontSize:7,color:T.textDim}}>🔗 연관 →</span>{items.map((q,i)=><span key={i} onClick={()=>setTab(q.t)} style={{fontSize:7,padding:"2px 6px",borderRadius:4,background:(c||"#6366F1")+"10",border:"1px solid "+(c||"#6366F1")+"18",color:c||"#6366F1",cursor:"pointer"}}>{q.ic} {q.lb}</span>)}</div>;
const B=({children,c="#6366F1"})=><span style={{padding:"3px 8px",borderRadius:14,background:`${c}18`,color:c,fontSize:10,fontWeight:600,border:`1px solid ${c}25`}}>{children}</span>;

const AIQ=({title,placeholder,systemPrompt,contextFn,maxTk,webSearch})=>{
  const [q,setQ]=React.useState("");const [hist,setHist]=React.useState([]);const [ld,setLd]=React.useState(false);
  const run=async()=>{if(!q.trim()||ld)return;const uq=q.trim();setQ("");setLd(true);
    const ctx=contextFn?contextFn():"";
    const newHist=[...hist,{role:"user",content:uq+(ctx?"\n참고:"+ctx:"")}];
    setHist(newHist);
    const msgs=newHist.slice(-6).map(m=>({role:m.role,content:m.content}));
    const res=await AI.ask(systemPrompt,"",{maxTokens:maxTk||800,webSearch:!!webSearch,messages:msgs});
    setHist(p=>[...p,{role:"assistant",content:res||"응답을 가져올 수 없습니다."}]);
    setLd(false);};
  return <div role="region" aria-label={title} style={{background:"rgba(139,92,246,0.04)",border:"1px solid rgba(139,92,246,0.15)",borderRadius:10,padding:12,marginTop:6}}>
    <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}>
      <span style={{fontSize:11}}>🤖</span><span style={{fontSize:10,fontWeight:700,color:"#C4B5FD"}}>{title}</span>
      <span style={{fontSize:7,padding:"1px 5px",borderRadius:6,background:"rgba(139,92,246,0.12)",color:"#A78BFA"}}>Claude AI</span>
      {webSearch&&<span style={{fontSize:7,padding:"1px 5px",borderRadius:6,background:"rgba(16,185,129,0.12)",color:"#6EE7B7"}}>🌐 Web</span>}
      {hist.length>0&&<span onClick={()=>setHist([])} style={{fontSize:7,color:T.textDim,cursor:"pointer",marginLeft:"auto"}}>초기화</span>}
    </div>
    {hist.length>0&&<div style={{maxHeight:150,overflowY:"auto",marginBottom:6,display:"flex",flexDirection:"column",gap:3}}>
      {hist.map((m,i)=><div key={i} style={{fontSize:8,color:m.role==="user"?"#93C5FD":"#CBD5E1",padding:"4px 8px",borderRadius:5,background:m.role==="user"?"rgba(59,130,246,0.06)":"rgba(139,92,246,0.04)",borderLeft:m.role==="user"?"2px solid #3B82F6":"2px solid #8B5CF6",lineHeight:1.5}}><b>{m.role==="user"?"Q":"A"}</b> {m.content.substring(0,200)}{m.content.length>200?"...":""}</div>)}
    </div>}
    <div style={{display:"flex",gap:6}}>
      <input aria-label={title+" 질문 입력"} value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")run();}} placeholder={hist.length>0?"후속 질문...":placeholder} style={{flex:1,background:"rgba(15,23,42,0.8)",border:"1px solid rgba(139,92,246,0.2)",borderRadius:7,padding:"7px 10px",color:T.text,fontSize:10,outline:"none"}}/>
      <button onClick={run} disabled={ld||!q.trim()} style={{padding:"7px 14px",borderRadius:7,border:"none",background:ld?"#334155":"linear-gradient(135deg,#7C3AED,#3B82F6)",color:"#fff",fontSize:9,fontWeight:600,cursor:ld?"not-allowed":"pointer"}}>{ld?"분석 중...":"분석"}</button>
    </div>
  </div>;
};
const Bar=({v,c="#3B82F6",ht=4})=><div style={{height:ht,background:T.card,borderRadius:ht,overflow:"hidden"}}><div style={{width:`${Math.min(100,v)}%`,height:"100%",background:`linear-gradient(90deg,${c},${c}AA)`,borderRadius:ht,transition:"width 0.8s"}}/></div>;

// ═══ 고도화 시각화 컴포넌트 ═══
// 레이더 차트 (6각형 다중 지표)
const Radar=({data,size=200,color="#3B82F6"})=>{
  const cx=size/2,cy=size/2,r=size/2-30;
  const n=data.length;
  const pt=(i,val)=>{const ang=(Math.PI*2*i/n)-Math.PI/2;const rad=r*(val/100);return[cx+rad*Math.cos(ang),cy+rad*Math.sin(ang)];};
  const axisPt=(i,m=1)=>{const ang=(Math.PI*2*i/n)-Math.PI/2;return[cx+r*m*Math.cos(ang),cy+r*m*Math.sin(ang)];};
  const poly=data.map((d,i)=>pt(i,d.v).join(",")).join(" ");
  return h("svg",{width:size,height:size,viewBox:`0 0 ${size} ${size}`},
    [25,50,75,100].map(lvl=>h("polygon",{key:lvl,points:data.map((_,i)=>{const[x,y]=axisPt(i,lvl/100);return x+","+y;}).join(" "),fill:"none",stroke:T.cardBorder,strokeWidth:1})),
    data.map((_,i)=>{const[x,y]=axisPt(i);return h("line",{key:i,x1:cx,y1:cy,x2:x,y2:y,stroke:T.cardBorder,strokeWidth:1});}),
    h("polygon",{key:"data",points:poly,fill:color+"33",stroke:color,strokeWidth:2}),
    data.map((d,i)=>{const[x,y]=pt(i,d.v);return h("circle",{key:"c"+i,cx:x,cy:y,r:3,fill:color});}),
    data.map((d,i)=>{const[x,y]=axisPt(i,1.18);return h("text",{key:"t"+i,x,y,fontSize:9,fill:T.textSub,textAnchor:"middle",dominantBaseline:"middle"},d.l);})
  );
};
// 도넛 차트
const Donut=({value,size=90,stroke=10,color="#3B82F6",label})=>{
  const r=(size-stroke)/2,c=2*Math.PI*r,off=c*(1-value/100);
  return h("div",{style:{position:"relative",width:size,height:size}},
    h("svg",{width:size,height:size},
      h("circle",{cx:size/2,cy:size/2,r,fill:"none",stroke:T.card,strokeWidth:stroke}),
      h("circle",{cx:size/2,cy:size/2,r,fill:"none",stroke:color,strokeWidth:stroke,strokeDasharray:c,strokeDashoffset:off,strokeLinecap:"round",transform:`rotate(-90 ${size/2} ${size/2})`,style:{transition:"stroke-dashoffset 1s"}})),
    h("div",{style:{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}},
      h("div",{style:{fontSize:size/4.5,fontWeight:800,color:T.text}},value),
      label&&h("div",{style:{fontSize:8,color:T.textMuted}},label))
  );
};
// 스파크라인
const Spark=({data,w=120,ht=32,color="#3B82F6"})=>{
  if(!data||!data.length)return null;
  const mx=Math.max(...data),mn=Math.min(...data),rng=mx-mn||1;
  const pts=data.map((d,i)=>`${(i/(data.length-1))*w},${ht-((d-mn)/rng)*ht}`).join(" ");
  const area=`0,${ht} ${pts} ${w},${ht}`;
  return h("svg",{width:w,height:ht,viewBox:`0 0 ${w} ${ht}`},
    h("polygon",{points:area,fill:color+"22"}),
    h("polyline",{points:pts,fill:"none",stroke:color,strokeWidth:2,strokeLinejoin:"round"}),
    h("circle",{cx:w,cy:ht-((data[data.length-1]-mn)/rng)*ht,r:2.5,fill:color}));
};

const S={col:{display:"flex",flexDirection:"column",gap:12},row6:{display:"flex",alignItems:"center",gap:6,marginBottom:6},row4:{display:"flex",alignItems:"center",gap:6,marginBottom:4},wrap:{display:"flex",gap:4,flexWrap:"wrap"},f7:{fontSize:7,color:"#4B5563"},f8:{fontSize:8,color:T.textMuted},f9a:{fontSize:9,color:T.textSub},f11w:{fontSize:11,fontWeight:700,color:T.text},hdr:{fontSize:12,fontWeight:700,marginBottom:8}};
const REAL_HISTORY = {
  "NAK": [
    {year:1962,event:"내각사무처 총무과 문서촬영실 개설, 정부기록물 M/F촬영 개시"},
    {year:1969,event:"총무처 소속 '정부기록보존소' 설립 (08.23)"},
    {year:1984,event:"부산지소 개소 (금정산 기슭, 현대적 보존시설)"},
    {year:1993,event:"세계기록관리협의회(ICA) 산하 EASTICA 7개 창립국 참가"},
    {year:1999,event:"「공공기관의 기록물관리에 관한 법률」 제정"},
    {year:2004,event:"'국가기록원'으로 명칭 변경 (05.24)"},
    {year:2006,event:"「공공기록물 관리에 관한 법률」 전면 개정"},
    {year:2007,event:"나라기록관 준공, 대통령기록관 신설 (「대통령기록물 관리에 관한 법률」 제정)"},
    {year:2010,event:"'2010 국제기록문화전시회' 개최"},
    {year:2016,event:"세계기록관리협의회(ICA) 서울총회 개최"},
    {year:2020,event:"코로나19 대응 비대면 기록관리 서비스 전환"},
    {year:2023,event:"AI 기반 기록물 자동분류 시스템 고도화"},
    {year:2024,event:"KAMP v3.0 통합 플랫폼 연동"}],
  "NMK": [
    {year:1909,event:"대한제국 제실박물관 개관 (창경궁)"},
    {year:1915,event:"조선총독부 박물관 개관 (경복궁)"},
    {year:1945,event:"광복 후 '국립박물관'으로 개관 (덕수궁 석조전)"},
    {year:1972,event:"'국립중앙박물관'으로 명칭 변경, 경복궁 내 신축 이전"},
    {year:1976,event:"보존과학실(보존기술실) 창설"},
    {year:1986,event:"구 조선총독부 청사(중앙청)로 이전"},
    {year:1992,event:"국립민속박물관 분리 독립"},
    {year:2005,event:"용산 신축 건물 이전 개관 (10.28)"},
    {year:2008,event:"상설전시 무료화 전환"},
    {year:2011,event:"디자인팀 신설, 전시공간 개선"},
    {year:2021,event:"이건희 컬렉션 21,693건 기증 (역대 최대)"},
    {year:2024,event:"기증실 전면 개편 완료, KAMP v3.0 연동"},
    {year:2025,event:"보존과학센터 개관 (10.28)"}],
  "NLK": [
    {year:1945,event:"조선총독부도서관 개편, '국립도서관' 개관 (서울 소공동, 10.15)"},
    {year:1963,event:"도서관법 제정, '국립중앙도서관'으로 개칭"},
    {year:1965,event:"납본법 시행, 국내 모든 출판물 납본 체계 확립"},
    {year:1974,event:"남산어린이회관 자리로 이전 (지하3층·지상13층)"},
    {year:1988,event:"서울 서초구 현 위치에 신축 이전 개관"},
    {year:2009,event:"국립디지털도서관 개관, 본관과 지하통로 연결"},
    {year:2015,event:"장서 1,000만 권 달성 (세계 국립도서관 15번째)"},
    {year:2020,event:"비대면 디지털 서비스 전면 확대"},
    {year:2024,event:"KAMP v3.0 통합 플랫폼 연동"}],
  "MIL": [
    {year:1990,event:"전쟁기념사업회 설립"},
    {year:1994,event:"전쟁기념관 개관 (용산구, 6.25)"},
    {year:2004,event:"호국추모실 개편, 기획전시실 확장"},
    {year:2014,event:"개관 20주년 기념 전시·리모델링"},
    {year:2020,event:"비대면 온라인 전시 서비스 도입"},
    {year:2024,event:"KAMP v3.0 통합 플랫폼 연동"}],
  "IND": [
    {year:1982,event:"독립기념관 건립 추진위원회 발족"},
    {year:1987,event:"독립기념관 개관 (천안시, 8.15)"},
    {year:1997,event:"한국독립운동사연구소 설립"},
    {year:2007,event:"개관 20주년 기념, 전시관 개편"},
    {year:2017,event:"독립운동 관련 기록 디지털 아카이브 구축"},
    {year:2020,event:"비대면 교육·전시 서비스 확대"},
    {year:2024,event:"KAMP v3.0 통합 플랫폼 연동"}],
};

const REAL_ORG = {
  "NAK": {
    name: "원장", children: [
      {name:"기록정책부",sub:"행정지원과·정책기획과·기록협력과·디지털혁신과",people:45},
      {name:"기록관리부",sub:"기록관리정책과·사회기록과·경제기록과·특수기록과",people:50},
      {name:"기록서비스부",sub:"서비스정책과·보존관리과·복원관리과",people:40},
      {name:"기록관리교육센터",sub:"기록관리 전문교육 운영",people:15},
      {name:"나라기록관(성남)",sub:"수도권·세종·강원 기록물 보존 (680만권)",people:35},
      {name:"부산기록관",sub:"부산·영남 권역 기록물 보존",people:20}]
  },
  "NMK": {
    name: "관장", children: [
      {name:"학예연구실",sub:"연구기획·유물관리·고고역사·미술·세계문화",people:80},
      {name:"보존과학부",sub:"문화재 보존·복원·과학적 조사·보존과학센터",people:15},
      {name:"교육문화교류단",sub:"문화교류홍보과·전시과·교육과·어린이박물관과",people:50},
      {name:"디자인팀",sub:"전시공간 디자인·시각디자인",people:10},
      {name:"기획운영단",sub:"행정지원과·기획총괄과·관리과·고객지원팀",people:45},
      {name:"소속 13개 박물관",sub:"경주·전주·부여·진주·김해·춘천·익산·광주·대구·공주·청주·제주·나주",people:0}]
  },
  "NLK": {
    name: "관장", children: [
      {name:"도서관정책기획과",sub:"도서관 정책수립·기획·법제",people:20},
      {name:"자료관리과",sub:"납본·수집·분류·정리·서지",people:35},
      {name:"자료운영과",sub:"열람·상호대차·이용서비스",people:30},
      {name:"디지털기획과",sub:"디지털도서관·전자자료·시스템",people:25},
      {name:"도서관인재개발과",sub:"사서교육·전문인력 양성",people:15},
      {name:"국립디지털도서관",sub:"디지털 콘텐츠 1.1억건 관리",people:20}]
  },
};

const genHistory = (inst) => {
  if (REAL_HISTORY[inst.id]) return REAL_HISTORY[inst.id];
  const y = inst.est;
  const t = inst.type;
  const events = [];
  events.push({year:y, event: inst.name + " 설립(개관)"});
  if (t === "ARCHIVE" || t === "GOVT_REC") {
    if(y<=1999) events.push({year:1999,event:"「공공기관의 기록물관리에 관한 법률」 제정에 따른 기록관리 체계 정비"});
    events.push({year:Math.max(y+3,2004),event:"기록관리시스템(RMS) 도입 및 전자기록 관리 시작"});
    if(y<=2006) events.push({year:2006,event:"「공공기록물 관리에 관한 법률」 개정 적용"});
    events.push({year:Math.max(y+8,2012),event:"기록물 디지털화 사업 추진, 메타데이터 표준화"});
    events.push({year:Math.max(y+12,2018),event:"클라우드 기반 기록관리시스템 전환"});
  } else if (t === "LOCAL_REC") {
    events.push({year:Math.max(y+2,2007),event:"기록관 설치 및 기록물관리 전문요원 배치"});
    events.push({year:Math.max(y+5,2010),event:"기록관리시스템(RMS) 구축 및 이관 체계 수립"});
    events.push({year:Math.max(y+8,2015),event:"기록물 디지털화 및 온라인 검색서비스 개시"});
    events.push({year:Math.max(y+12,2020),event:"시·도 기록관리 협력 네트워크 참여"});
  } else if (t === "EDU_REC") {
    events.push({year:Math.max(y+2,2008),event:"교육청 기록관 설치 및 전문요원 배치"});
    events.push({year:Math.max(y+5,2012),event:"교육기록물 이관 및 RMS 구축"});
    events.push({year:Math.max(y+8,2017),event:"학교기록물 관리 지원 체계 구축"});
    events.push({year:Math.max(y+10,2021),event:"교육기록 디지털 아카이브 서비스 개시"});
  } else if (t === "PUBLIC_REC") {
    events.push({year:Math.max(y+3,2008),event:"공공기관 기록관 설치 및 관리체계 수립"});
    events.push({year:Math.max(y+6,2013),event:"전자기록관리시스템 도입"});
    events.push({year:Math.max(y+10,2019),event:"기록물 이관·폐기 심의 절차 정비"});
  } else if (t === "MUSEUM") {
    if(y<=1945) events.push({year:1945,event:"광복 후 기관 개편·재개관"});
    events.push({year:Math.min(y+10,1995),event:"상설전시실 개편 및 소장품 데이터베이스 구축"});
    events.push({year:Math.min(y+20,2005),event:"교육프로그램 확대 및 문화행사 정례화"});
    events.push({year:Math.min(y+30,2015),event:"디지털 아카이브 시스템 구축, 온라인 전시 개시"});
    events.push({year:Math.min(y+35,2021),event:"문화유산 보존과학 기반 유물관리 고도화"});
  } else if (t === "LIBRARY") {
    events.push({year:Math.min(y+5,1970),event:"장서 확충 및 도서분류 체계 정비"});
    events.push({year:Math.min(y+15,1988),event:"전산화 사업 및 목록 데이터베이스 구축"});
    events.push({year:Math.min(y+25,2005),event:"디지털도서관 서비스 개시, 전자자료 수집"});
    events.push({year:Math.min(y+30,2015),event:"통합검색·오픈데이터 API 서비스, 모바일 서비스"});
  } else if (t === "EXHIBIT") {
    events.push({year:Math.min(y+5,2000),event:"상설전시관 개편 및 자료수집 체계 확립"});
    events.push({year:Math.min(y+10,2008),event:"기획전시·교육프로그램 확대"});
    events.push({year:Math.min(y+15,2015),event:"디지털 콘텐츠 구축 및 온라인 서비스 개시"});
  } else if (t === "PRIVATE") {
    events.push({year:Math.min(y+5,2000),event:"기업사료 수집·분류 체계 수립"});
    events.push({year:Math.min(y+10,2010),event:"기업역사관 개관 및 상설전시 운영"});
    events.push({year:Math.min(y+15,2018),event:"디지털 아카이브 구축 및 온라인 공개"});
  }
  events.push({year:2020,event:"코로나19 대응 비대면 서비스 전환"});
  events.push({year:2023,event:"AI 기반 기록관리·서비스 고도화 추진"});
  events.push({year:2024,event:"KAMP v3.0 통합 플랫폼 연동"});
  return events.sort((a,b)=>a.year-b.year).filter((v,i,arr)=>i===0||v.year!==arr[i-1].year||v.event!==arr[i-1].event);
};

const genOrgChart = (inst) => {
  if (REAL_ORG[inst.id]) return REAL_ORG[inst.id];
  const t = inst.type;
  const s = inst.staff;
  const base = { name: t==="ARCHIVE"?"원장":t==="MUSEUM"||t==="LIBRARY"?"관장":"기관장", children: [] };
  if (t === "ARCHIVE") {
    base.children = [
      {name:"기록정책부",sub:"정책기획·기록협력·디지털혁신",people:Math.max(5,Math.round(s*0.2))},
      {name:"기록관리부",sub:"기록수집·정리·평가·이관",people:Math.max(5,Math.round(s*0.25))},
      {name:"기록서비스부",sub:"열람·검색·보존관리·복원",people:Math.max(4,Math.round(s*0.25))},
      {name:"기록관리교육센터",sub:"전문교육·역량강화 프로그램",people:Math.max(2,Math.round(s*0.1))},
      {name:"행정지원과",sub:"인사·예산·총무·시설",people:Math.max(3,Math.round(s*0.2))}];
  } else if (t === "GOVT_REC") {
    base.children = [
      {name:"기록관리팀",sub:"기록 수집·정리·평가·이관",people:Math.max(2,Math.round(s*0.35))},
      {name:"정보화팀",sub:"RMS 운영·디지털화·시스템",people:Math.max(2,Math.round(s*0.3))},
      {name:"서비스·공개팀",sub:"열람·검색·정보공개",people:Math.max(1,Math.round(s*0.2))},
      {name:"행정지원",sub:"인사·예산·총무",people:Math.max(1,Math.round(s*0.15))}];
  } else if (t === "LOCAL_REC") {
    base.name = "기록관장";
    base.children = [
      {name:"기록관리팀",sub:"기록수집·관리·이관·평가",people:Math.max(2,Math.round(s*0.35))},
      {name:"정보서비스팀",sub:"디지털화·열람·검색·공개",people:Math.max(2,Math.round(s*0.3))},
      {name:"기록교육팀",sub:"기록문화 교육·홍보",people:Math.max(1,Math.round(s*0.15))},
      {name:"행정지원",sub:"예산·인사·총무",people:Math.max(1,Math.round(s*0.2))}];
  } else if (t === "EDU_REC") {
    base.name = "기록관장";
    base.children = [
      {name:"기록관리팀",sub:"교육기록 수집·관리·이관",people:Math.max(2,Math.round(s*0.35))},
      {name:"학교기록지원팀",sub:"학교기록관리 지원·지도",people:Math.max(1,Math.round(s*0.25))},
      {name:"정보서비스팀",sub:"열람·검색·디지털화",people:Math.max(1,Math.round(s*0.2))},
      {name:"행정지원",sub:"예산·총무",people:Math.max(1,Math.round(s*0.2))}];
  } else if (t === "MUSEUM") {
    base.children = [
      {name:"학예연구실",sub:"유물관리·고고역사·미술·조사연구",people:Math.max(5,Math.round(s*0.3))},
      {name:"보존과학부",sub:"보존·복원·과학적 조사분석",people:Math.max(2,Math.round(s*0.15))},
      {name:"교육문화교류단",sub:"전시과·교육과·문화교류·홍보",people:Math.max(3,Math.round(s*0.25))},
      {name:"기획운영단",sub:"행정지원·기획총괄·관리·고객",people:Math.max(3,Math.round(s*0.2))},
      {name:"디자인팀",sub:"전시디자인·시각디자인",people:Math.max(1,Math.round(s*0.1))}];
  } else if (t === "LIBRARY") {
    base.children = [
      {name:"도서관정책기획과",sub:"정책수립·기획·법제",people:Math.max(2,Math.round(s*0.15))},
      {name:"자료관리과",sub:"납본·수집·분류·정리·서지",people:Math.max(3,Math.round(s*0.25))},
      {name:"자료운영과",sub:"열람·상호대차·참고서비스",people:Math.max(3,Math.round(s*0.25))},
      {name:"디지털기획과",sub:"디지털도서관·전자자료·시스템",people:Math.max(2,Math.round(s*0.2))},
      {name:"경영지원과",sub:"인사·예산·시설·총무",people:Math.max(2,Math.round(s*0.15))}];
  } else if (t === "EXHIBIT") {
    base.children = [
      {name:"전시운영부",sub:"상설·기획전시 기획·운영",people:Math.max(2,Math.round(s*0.3))},
      {name:"기록연구부",sub:"자료수집·조사·연구·DB구축",people:Math.max(2,Math.round(s*0.25))},
      {name:"교육홍보부",sub:"교육프로그램·홍보·대외협력",people:Math.max(1,Math.round(s*0.2))},
      {name:"운영지원부",sub:"시설관리·안전·행정·총무",people:Math.max(1,Math.round(s*0.25))}];
  } else if (t === "PUBLIC_REC") {
    base.children = [
      {name:"기록관리팀",sub:"기록 수집·관리·이관·평가",people:Math.max(2,Math.round(s*0.35))},
      {name:"정보화팀",sub:"RMS 운영·디지털화·시스템",people:Math.max(2,Math.round(s*0.35))},
      {name:"행정지원",sub:"인사·예산·총무",people:Math.max(1,Math.round(s*0.3))}];
  } else {
    base.name = "관장";
    base.children = [
      {name:"사료관리팀",sub:"기업기록 수집·분류·보존·DB",people:Math.max(2,Math.round(s*0.35))},
      {name:"전시운영팀",sub:"전시기획·교육·홍보·이벤트",people:Math.max(1,Math.round(s*0.3))},
      {name:"디지털사업팀",sub:"디지털 아카이브·온라인 서비스",people:Math.max(1,Math.round(s*0.15))},
      {name:"운영지원",sub:"행정·시설·안전",people:Math.max(1,Math.round(s*0.2))}];
  }
  return base;
};
function Clock({color}){
  const [t,setT]=useState(new Date());
  useEffect(()=>{const id=setInterval(()=>setT(new Date()),1000);return ()=>clearInterval(id);},[]);
  return h("span",{style:{color:color||"#3B82F6",fontFamily:"monospace",fontWeight:600}},t.toLocaleTimeString("ko-KR"));
}

// 테마 가변 상태 setter (ES 모듈 live binding으로 App에 전파)
export const __syncTheme = (themeObj, light) => { T = themeObj; isLight = light; };

export {
  csvCell,
  AI,
  STORE,
  AI_CACHE,
  cachedAsk,
  ORG_TYPES,
  REGIONS,
  mk,
  INSTITUTIONS,
  COLLECTIONS,
  SPECIALTIES,
  AGENT_TYPES,
  COLLABS,
  COLLAB_STRATEGIES,
  COLLAB_PROGRAMS,
  COLLAB_MATCHING_RULES,
  COMPENSATIONS,
  LIVE_MSGS,
  EVENTS,
  NEWS,
  BOARD_POSTS,
  DEADLINES,
  LAW_CATEGORIES,
  LAWS,
  DISPOSAL_DATA,
  TRANSFER_DATA,
  KOREA_MAP,
  EDU_COURSES,
  EDU_PROGRAMS_BY_TYPE,
  INTL_PROGRAMS,
  ONLINE_PLATFORMS,
  getAvg,
  sC,
  sL,
  fm,
  fI,
  EXT_ORGS,
  fX,
  THEMES,
  T,
  isLight,
  P,
  RL,
  B,
  AIQ,
  Bar,
  Radar,
  Donut,
  Spark,
  S,
  REAL_HISTORY,
  REAL_ORG,
  genHistory,
  genOrgChart,
  Clock
};
