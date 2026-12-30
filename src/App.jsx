import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  __syncTheme,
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
} from "./data/core.jsx";

export default function KAMP3(){
  const [themeId,setThemeId]=useState(()=>{try{return localStorage.getItem("kamp3:pref:theme")||"dark"}catch(e){return"dark"}});
  __syncTheme(THEMES[themeId]||THEMES.dark, themeId==="light");
  const switchTheme=(id)=>{setThemeId(id);try{localStorage.setItem("kamp3:pref:theme",id)}catch(e){}};  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — localStorage 저장 실패(프라이빗·용량)만 무시 — 테마 상태는 이미 적용됨
  const [showGrid,setShowGrid]=useState(()=>{try{return localStorage.getItem("kamp3:pref:grid")!=="off"}catch(e){return true}});
  const [menuStyle,setMenuStyle]=useState(()=>{try{return localStorage.getItem("kamp3:pref:menu")||"pills"}catch(e){return"pills"}});
  const [showSettings,setShowSettings]=useState(false);
  const [fontScale,setFontScale]=useState(()=>{try{const v=parseFloat(localStorage.getItem("kamp3:pref:fs"));if(!v||v>5)return 1.0;return v}catch(e){return 1.0}});
  const [headerCompact,setHeaderCompact]=useState(()=>{try{return localStorage.getItem("kamp3:pref:compact")==="on"}catch(e){return false}});
  const [animEnabled,setAnimEnabled]=useState(()=>{try{return localStorage.getItem("kamp3:pref:anim")!=="off"}catch(e){return true}});
  const toggleGrid=()=>{const v=!showGrid;setShowGrid(v);try{localStorage.setItem("kamp3:pref:grid",v?"on":"off")}catch(e){}};  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — localStorage 저장 실패만 무시 — 그리드 상태는 이미 적용됨
  const changeMenu=(s)=>{setMenuStyle(s);try{localStorage.setItem("kamp3:pref:menu",s)}catch(e){}};  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 로컬 설정 저장 실패만 무시 — 메뉴 상태는 이미 적용됨
  const changeFontSize=(s)=>{setFontScale(s);try{localStorage.setItem("kamp3:pref:fs",String(s))}catch(e){}};  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 로컬 설정 저장 실패만 무시 — 글자 크기는 이미 적용됨
  const toggleCompact=()=>{const v=!headerCompact;setHeaderCompact(v);try{localStorage.setItem("kamp3:pref:compact",v?"on":"off")}catch(e){}};  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 로컬 설정 저장 실패만 무시 — 헤더 상태는 이미 적용됨
  const toggleAnim=()=>{const v=!animEnabled;setAnimEnabled(v);try{localStorage.setItem("kamp3:pref:anim",v?"on":"off")}catch(e){}};  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 로컬 설정 저장 실패만 무시 — 애니메이션 상태는 이미 적용됨
  const resetSettings=()=>{switchTheme("dark");setShowGrid(true);setMenuStyle("pills");setFontScale(1.0);setHeaderCompact(false);setAnimEnabled(true);};
  // ═══ 토스트 알림 ═══
  const [toasts,setToasts]=useState([]);
  const toast=(msg,type="info")=>{const id=Date.now()+Math.random();setToasts(t=>[...t,{id,msg,type}]);setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),3200);};  // nextsast:ignore KR-GOV-KISA-2-09-RAND-001, ULTRA-CRYPTO-006 — 토스트 목록의 로컬 id(겹침 방지용) — 보안 토큰 아님
  // ═══ 데이터 내보내기 ═══
  const exportData=(fmt)=>{
    try{
      const rows=INSTITUTIONS.map(i=>({기관명:i.name,유형:ORG_TYPES[i.type]?.name||i.type,지역:i.region||"",디지털화:i.digital,보존:i.preservation,접근:i.access,교육:i.education,종합:getAvg(i),인력:i.staff,예산억:i.budget}));
      let blob,fn;
      if(fmt==="json"){
        blob=new Blob([JSON.stringify(rows,null,2)],{type:"application/json"});fn="KAMP_기관데이터.json";
      }else{
        const head=Object.keys(rows[0]).join(",");
        const body=rows.map(r=>Object.values(r).map(v=>{const c=csvCell(v);return typeof c==="string"&&c.includes(",")?'"'+c+'"':c;}).join(",")).join("\n");
        blob=new Blob(["\uFEFF"+head+"\n"+body],{type:"text/csv;charset=utf-8"});fn="KAMP_기관데이터.csv";
      }
      const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=fn;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      toast(`${fmt.toUpperCase()} 파일을 내보냈습니다`,"success");
    }catch(e){toast("내보내기에 실패했습니다","error");}
  };
  const [tab,setTab]=useState(()=>{try{const last=localStorage.getItem("kamp3:pref:lasttab");const unsafe=["detail","history","orgchart","collection"];return last&&!unsafe.includes(last)?last:"dashboard";}catch(e){return"dashboard";}});
  // ═══ 고도화: 즐겨찾기·최근방문·커맨드팔레트·인사이트 ═══
  const [favTabs,setFavTabs]=useState(()=>{try{return JSON.parse(localStorage.getItem("kamp3:pref:favs")||"[]")}catch(e){return[]}});
  const [recentTabs,setRecentTabs]=useState(()=>{try{return JSON.parse(localStorage.getItem("kamp3:pref:recent")||"[]")}catch(e){return[]}});
  const [cmdOpen,setCmdOpen]=useState(false);
  const [cmdQuery,setCmdQuery]=useState("");
  const [cmdIdx,setCmdIdx]=useState(0);
  const [helpOpen,setHelpOpen]=useState(false);
  const [tourStep,setTourStep]=useState(()=>{try{return localStorage.getItem("kamp3:pref:onboarded")==="1"?-1:0}catch(e){return -1}});
  const [fabOpen,setFabOpen]=useState(false);
  // ═══ 기관 비교함 ═══
  const [compareCart,setCompareCart]=useState(()=>{try{return JSON.parse(localStorage.getItem("kamp3:pref:compare")||"[]")}catch(e){return[]}});
  const [compareOpen,setCompareOpen]=useState(false);
  const toggleCompare=(id,name)=>{setCompareCart(p=>{const has=p.includes(id);if(!has&&p.length>=4){toast("최대 4개까지 비교할 수 있습니다","warn");return p;}const n=has?p.filter(x=>x!==id):[...p,id];try{localStorage.setItem("kamp3:pref:compare",JSON.stringify(n))}catch(e){}toast(has?`${name||"기관"} 비교 제외`:`${name||"기관"} 비교 추가`,has?"info":"success");return n;});};  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 비교함 저장 실패만 무시 — 토스트 안내로 대체
  // ═══ 알림 센터 ═══
  const [notifOpen,setNotifOpen]=useState(false);
  // ═══ 스크롤 진행률 & 맨위로 ═══
  const [scrollPct,setScrollPct]=useState(0);
  const [isMobile,setIsMobile]=useState(()=>{try{return window.innerWidth<768}catch(e){return false}});
  // ═══ 그리드 모바일 적응 헬퍼 ═══
  const gc=(cols)=>{
    if(!isMobile)return cols;
    if(/repeat\(([4-9]|1[0-9]),/.test(cols))return"repeat(2,1fr)";
    if(/repeat\(3,/.test(cols))return"repeat(2,1fr)";
    if(/\d+px\s+1fr/.test(cols))return"1fr";
    if((cols.match(/1fr/g)||[]).length>=3)return"1fr";
    if((cols.match(/fr/g)||[]).length>=2)return"1fr";
    return cols;
  };
  // ═══ 키보드 접근성 헬퍼: onClick 핸들러를 키보드로도 활성화 ═══
  const kb=(onClick,label)=>({role:"button",tabIndex:0,"aria-label":label,onClick,onKeyDown:(e)=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onClick(e);}}});
  const [showTop,setShowTop]=useState(false);
  const [fabQ,setFabQ]=useState("");
  const [fabMsgs,setFabMsgs]=useState([]);
  const [fabLoading,setFabLoading]=useState(false);
  const endTour=()=>{setTourStep(-1);try{localStorage.setItem("kamp3:pref:onboarded","1")}catch(e){}};  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 온보딩 완료 표시 저장 실패만 무시 — 둘러보기는 이미 닫힘
  const toggleFav=(id)=>{setFavTabs(p=>{const has=p.includes(id);const n=has?p.filter(x=>x!==id):[...p,id];try{localStorage.setItem("kamp3:pref:favs",JSON.stringify(n))}catch(e){}const lb=tabs.find(t=>t.id===id)?.lb||"탭";toast(has?`${lb} 즐겨찾기 해제`:`${lb} 즐겨찾기 추가`,has?"info":"success");return n;});};  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 즐겨찾기 저장 실패만 무시 — 상태는 메모리에서 유지
  const pushRecent=(id)=>{if(["detail"].includes(id))return;try{localStorage.setItem("kamp3:pref:lasttab",id)}catch(e){}setRecentTabs(p=>{const n=[id,...p.filter(x=>x!==id)].slice(0,8);try{localStorage.setItem("kamp3:pref:recent",JSON.stringify(n))}catch(e){}return n;});};  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 최근 탭 저장 실패만 무시 — 화면 이동은 계속

  const prevTabRef = useRef(tab);
  const containerRef = useRef(null);
  useEffect(() => {
    if (prevTabRef.current !== tab) {
      const keepSearch = ["history","orgchart","collection"];
      if (!keepSearch.includes(tab)) setSearch("");
      prevTabRef.current = tab;
      if(containerRef.current) containerRef.current.scrollTop = 0;
      pushRecent(tab);
    }
  }, [tab]);
  // ═══ 키보드 단축키 ═══
  useEffect(()=>{
    const onKey=(e)=>{
      const tag=(e.target.tagName||"").toLowerCase();
      const typing=tag==="input"||tag==="textarea"||e.target.isContentEditable;
      if((e.metaKey||e.ctrlKey)&&(e.key==="k"||e.key==="K")){e.preventDefault();setCmdOpen(o=>!o);setCmdQuery("");setCmdIdx(0);return;}
      if(e.key==="Escape"){setCmdOpen(false);setHelpOpen(false);setFabOpen(false);setDrawerOpen(false);setNotifOpen(false);setCompareOpen(false);setShowSettings(false);return;}
      if(typing)return;
      if(e.key==="?"||(e.shiftKey&&e.key==="/")){e.preventDefault();setHelpOpen(o=>!o);}
      if(e.key==="/"){e.preventDefault();setCmdOpen(true);setCmdQuery("");setCmdIdx(0);}
      // 숫자 1~6: 탭 그룹 첫 탭으로 이동
      if(/^[1-6]$/.test(e.key)){const g=TAB_GROUPS[parseInt(e.key)-1];if(g&&g.tabs[0])setTab(g.tabs[0].id);}
    };
    window.addEventListener("keydown",onKey);
    return ()=>window.removeEventListener("keydown",onKey);
  },[]);
  // ═══ 스크롤 진행률 추적 ═══
  useEffect(()=>{
    const el=containerRef.current;if(!el)return;
    let ticking=false;
    const onScroll=()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{const max=el.scrollHeight-el.clientHeight;const pct=max>0?(el.scrollTop/max)*100:0;setScrollPct(pct);setShowTop(el.scrollTop>400);ticking=false;});};
    el.addEventListener("scroll",onScroll);onScroll();
    return ()=>el.removeEventListener("scroll",onScroll);
  },[tab]);
  // ═══ 모바일 감지 ═══
  useEffect(()=>{
    const onResize=()=>{try{setIsMobile(window.innerWidth<768)}catch(e){}};  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — window.innerWidth 판정 실패만 무시 — 기본값 유지
    window.addEventListener("resize",onResize);
    return ()=>window.removeEventListener("resize",onResize);
  },[]);
  const [sel,setSel]=useState(null);
  const [detailId,setDetailId]=useState(null);
  const [tF, setTF] = useState("전체");
  const [sortBy, setSortBy] = useState("score");
  const [rF, setRF] = useState("전체");
  const [search, setSearch] = useState("");
  const [nCat, setNCat] = useState("");
  const [nSearch, setNSearch] = useState("");
  const [eCat, setECat] = useState("");
  const [aF, setAF] = useState("ALL");
  const [collabView, setCollabView] = useState("strategy");
  const [msgs, setMsgs] = useState([]);
  const [cmd, setCmd] = useState("");
  const [cmdH, setCmdH] = useState([]);
  const [dT, setDT] = useState("MIL");
  const [dR, setDR] = useState(null);
  const [dRun, setDRun] = useState(false);

  const [cmpA, setCmpA] = useState("NAK");
  const [cmpB, setCmpB] = useState("NMK");
  const [mapRegion, setMapRegion] = useState(null);
  const [boardCat, setBoardCat] = useState("전체");
  // ═══ 게시판 실작동: 내 글 작성·삭제 (localStorage 영속) ═══
  const [myPosts,setMyPosts]=useState(()=>{try{return JSON.parse(localStorage.getItem("kamp3:pref:posts")||"[]")}catch(e){return[]}});
  const [writeOpen,setWriteOpen]=useState(false);
  const [wTitle,setWTitle]=useState("");const [wCat,setWCat]=useState("정보공유");const [wContent,setWContent]=useState("");
  const savePosts=(arr)=>{setMyPosts(arr);try{localStorage.setItem("kamp3:pref:posts",JSON.stringify(arr))}catch(e){}};  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 내 글 저장 실패만 무시 — 메모리 상태로 계속 동작
  const submitPost=()=>{
    if(!wTitle.trim()||!wContent.trim()){toast("제목과 내용을 입력해주세요","warning");return;}
    const p={id:"my_"+Date.now(),cat:wCat,from:"MY",mine:true,title:wTitle.trim(),date:new Date().toISOString().slice(0,10),replies:0,status:"게시됨",content:wContent.trim(),responders:[]};
    savePosts([p,...myPosts]);setWTitle("");setWContent("");setWriteOpen(false);toast("글이 게시되었습니다","success");
  };
  const deletePost=(id)=>{savePosts(myPosts.filter(p=>p.id!==id));toast("글을 삭제했습니다","info");};
  const ALL_POSTS=[...myPosts,...BOARD_POSTS];
  // ═══ 행사 실작동: 참가신청 (localStorage 영속) ═══
  const [myEvents,setMyEvents]=useState(()=>{try{return JSON.parse(localStorage.getItem("kamp3:pref:myevents")||"[]")}catch(e){return[]}});
  const toggleEvent=(key,title)=>{
    const has=myEvents.includes(key);
    const next=has?myEvents.filter(k=>k!==key):[...myEvents,key];
    setMyEvents(next);try{localStorage.setItem("kamp3:pref:myevents",JSON.stringify(next))}catch(e){}  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 내 일정 저장 실패만 무시 — 상태는 메모리에서 유지
    toast(has?"참가 신청을 취소했습니다":"「"+title.substring(0,14)+"…」 참가 신청 완료!",has?"info":"success");
  };
  // ═══ 마감관리 실작동: 완료 체크 (localStorage 영속) ═══
  const [doneDL,setDoneDL]=useState(()=>{try{return JSON.parse(localStorage.getItem("kamp3:pref:donedl")||"[]")}catch(e){return[]}});
  const toggleDone=(id)=>{
    const has=doneDL.includes(id);
    const next=has?doneDL.filter(x=>x!==id):[...doneDL,id];
    setDoneDL(next);try{localStorage.setItem("kamp3:pref:donedl",JSON.stringify(next))}catch(e){}  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 다운로드 체크 저장 실패만 무시 — 상태는 메모리에서 유지
    toast(has?"완료를 해제했습니다":"✓ 완료 처리했습니다","success");
  };
  // ═══ 채용 실작동: 관심 공고 스크랩 (스냅샷 저장, localStorage 영속) ═══
  const [savedJobs,setSavedJobs]=useState(()=>{try{return JSON.parse(localStorage.getItem("kamp3:pref:savedjobs")||"[]")}catch(e){return[]}});
  const toggleJob=(job)=>{
    const has=savedJobs.some(s=>s.id===job.id);
    const next=has?savedJobs.filter(s=>s.id!==job.id):[...savedJobs,{id:job.id,title:job.title,org:job.org,deadline:job.deadline,status:job.status}];
    setSavedJobs(next);try{localStorage.setItem("kamp3:pref:savedjobs",JSON.stringify(next))}catch(e){}  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 저장한 공고 저장 실패만 무시 — 상태는 메모리에서 유지
    toast(has?"스크랩을 해제했습니다":"⭐ 「"+job.title.substring(0,14)+"…」 스크랩!",has?"info":"success");
  };
  const isJobSaved=(id)=>savedJobs.some(s=>s.id===id);
  const [reportTarget, setReportTarget] = useState("NAK");
  const [aiReport, setAiReport] = useState(null);
  const [aiReportLoading, setAiReportLoading] = useState(false);
  const [aiChat, setAiChat] = useState([]);
  const [aiChatInput, setAiChatInput] = useState("");
  const [aiChatLoading, setAiChatLoading] = useState(false);
  const [aiChatWeb, setAiChatWeb] = useState(false);
  const [aiLogItems, setAiLogItems] = useState([]);
  const [modal, setModal] = useState(null);
  const [deadlineFilter, setDeadlineFilter] = useState("전체");
  const [dlExp, setDlExp] = useState(null);
  const [rankField, setRankField] = useState("avg");
  const [lawSearch, setLawSearch] = useState("");
  const [eduView, setEduView] = useState("overview");
  const [ftView, setFtView] = useState("hotplace");
  const [rsView, setRsView] = useState("papers");
  const [rsCat, setRsCat] = useState("ALL");
  const [rsScope, setRsScope] = useState("all");
  const [acView, setAcView] = useState("schools");
  const [pField, setPField] = useState("ALL");
  const [pScope, setPScope] = useState("all");
  const [acScope, setAcScope] = useState("all");
  const [gView, setGView] = useState("overview");
  const [gCat, setGCat] = useState("ALL");
  const [introView, setIntroView] = useState("what");
  const [brView, setBrView] = useState("overview");
  const [rmhView, setRmhView] = useState("timeline");
  const [jobView, setJobView] = useState("domestic");
  const [studioView, setStudioView] = useState("dashboard");
  // ═══ 스튜디오 실작동: AI 콘텐츠 생성기 ═══
  const [genType,setGenType]=useState("shorts");
  const [genTopic,setGenTopic]=useState("");
  const [genResult,setGenResult]=useState(null);
  const [genLoading,setGenLoading]=useState(false);
  const runGenerate=async()=>{
    if(!genTopic.trim()){toast("주제를 입력해주세요","warning");return;}
    if(genLoading)return;
    setGenLoading(true);setGenResult(null);
    const typeMap={shorts:"60초 쇼츠/릴스 영상 대본 (장면별 자막·내레이션·화면구성 포함)",card:"인스타그램 카드뉴스 8장 구성안 (장별 헤드카피·본문·비주얼 제안)",edu:"교육용 콘텐츠 개요 (학습목표·차시별 내용·활동 포함)",podcast:"팟캐스트 에피소드 대본 (오프닝·본론 3꼭지·클로징)",exhibition:"온라인 전시 기획안 (전시 개요·섹션 구성·대표 전시물 해설)",web:"웹 콘텐츠 기획안 (페이지 구조·핵심 카피·인터랙션 아이디어)"};
    const r=await AI.ask("당신은 한국 공공기록관리 기관의 콘텐츠 제작 전문가입니다. 요청된 형식에 맞춰 실무에 바로 쓸 수 있는 구체적인 결과물을 한국어로 작성하세요. 마크다운 헤딩과 목록을 활용해 구조화하세요.","주제: "+genTopic.trim()+"\n형식: "+typeMap[genType],{maxTokens:1000});
    setGenResult(r||"⚠️ 생성에 실패했습니다. 잠시 후 다시 시도해주세요.");
    setGenLoading(false);
    if(r)toast("콘텐츠 초안이 생성되었습니다","success");
  };
  const [pFilter, setPFilter] = useState("all");
  const [pPage, setPPage] = useState(0);
  const [tCat, setTCat] = useState("all");
  const [agentView, setAgentView] = useState("collab");
  const mRef = useRef(null);

  useEffect(() => {
    let count = 0;
    const t = setInterval(async () => {
      count++;
      if (count % 6 === 0) {

        const randInst = INSTITUTIONS[Math.floor(Math.random() * INSTITUTIONS.length)];  // nextsast:ignore KR-GOV-KISA-2-09-RAND-001, ULTRA-CRYPTO-006 — 실시간 알림 시뮬레이션용 무작위 기관 선택 — 보안 용도 아님
        const aiMsg = await AI.ask(
          "KAMP 에이전트 시스템의 실시간 알림 메시지를 1개 생성하세요.\n형식: [카테고리] 구체적 내용 (30자 이내)\n카테고리: 디지털전환/보존관리/정책법제/교육훈련/기관협력/공개서비스 중 택1",
          `기관: ${randInst.name}, 역량: 디지털${randInst.digital} 보존${randInst.preservation}`,
          {maxTokens: 100}
        );
        if (aiMsg) {
          const types = ["DIGITAL","PRESERVATION","POLICY","EDUCATION","COLLAB","ACCESS"];
          setMsgs(p => [...p.slice(-40), {
            a: types[Math.floor(Math.random()*types.length)],  // nextsast:ignore KR-GOV-KISA-2-09-RAND-001, ULTRA-CRYPTO-006 — 실시간 알림 시뮬레이션의 카테고리 선택 — 보안 용도 아님
            f: randInst.id, t: "NAK",
            m: "🤖 " + aiMsg.trim().substring(0, 80),
            id: Date.now(), ts: new Date().toLocaleTimeString("ko-KR")
          }]);
          return;
        }
      }

      const m = LIVE_MSGS[Math.floor(Math.random() * LIVE_MSGS.length)];  // nextsast:ignore KR-GOV-KISA-2-09-RAND-001, ULTRA-CRYPTO-006 — 데모용 모의 메시지 선택 — 보안 용도 아님
      setMsgs(p => [...p.slice(-40), { ...m, id: Date.now(), ts: new Date().toLocaleTimeString("ko-KR") }]);
    }, 3500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => { mRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const filtered = useMemo(() => {
    return INSTITUTIONS.filter(i =>
      (tF === "전체" || i.type === tF) &&
      (rF === "전체" || i.region === rF) &&
      (search === "" || i.name.includes(search) || i.id.toLowerCase().includes(search.toLowerCase()))
    );
  }, [tF, rF, search]);

  const globalStats = useMemo(() => {
    const n=INSTITUTIONS.length;
    const avgD=Math.round(INSTITUTIONS.reduce((s,i)=>s+i.digital,0)/n);
    const avgP=Math.round(INSTITUTIONS.reduce((s,i)=>s+i.preservation,0)/n);
    const avgA=Math.round(INSTITUTIONS.reduce((s,i)=>s+i.access,0)/n);
    const avgE=Math.round(INSTITUTIONS.reduce((s,i)=>s+i.education,0)/n);
    const avgAll=Math.round((avgD+avgP+avgA+avgE)/4);
    const totalStaff=INSTITUTIONS.reduce((s,i)=>s+i.staff,0);
    const totalBudget=INSTITUTIONS.reduce((s,i)=>s+i.budget,0);
    const top85=INSTITUTIONS.filter(i=>getAvg(i)>=85).length;
    const weak70=INSTITUTIONS.filter(i=>getAvg(i)<70).length;
    const sorted=[...INSTITUTIONS].sort((a,b)=>getAvg(b)-getAvg(a));
    return {n,avgD,avgP,avgA,avgE,avgAll,totalStaff,totalBudget,top85,weak70,sorted};
  }, []);

  const goInst = (inst) => { if(inst) { setDetailId(inst.id); setTab("detail"); setAiChat([]); STORE.get("chat:"+inst.id).then(_r=>{if(_r&&Array.isArray(_r))setAiChat(_r);}); } };
  // ═══ 플로팅 AI 질의 ═══
  const askFab=async()=>{
    const q=fabQ.trim();if(!q)return;
    const newMsgs=[...fabMsgs,{role:"user",content:q}];
    setFabMsgs(newMsgs);setFabQ("");setFabLoading(true);
    try{
      const sys="당신은 KAMP(한국 기록관리 AI 플랫폼)의 전문 어시스턴트입니다. 공공기록물 관리에 관한 법률, ISAD(G), ISO 15489, 국가기록원 표준, 기록물 평가·폐기·이관 절차에 정통합니다. 한국어로 간결하고 정확하게, 3~5문장으로 답변하세요.";
      const ans=await AI.ask(sys,q,{messages:newMsgs.slice(-6),maxTokens:600});
      setFabMsgs(m=>[...m,{role:"assistant",content:ans||"⚠️ 응답을 받지 못했습니다."}]);
    }catch(e){setFabMsgs(m=>[...m,{role:"assistant",content:"⚠️ AI 연결에 실패했습니다."}]);}
    setFabLoading(false);
  };
  const goHistory = (inst) => { setSearch(inst ? inst.name : ""); setTab("history"); };
  const goOrg = (inst) => { setSearch(inst ? inst.name : ""); setTab("orgchart"); };
  const goDiag = (inst) => { if(inst) setDT(inst.id); setTab("diagnosis"); };
  const goCollab = (inst) => { setTab("collab"); };
  const goComp = () => { setTab("compensation"); };
  const goStats = () => { setTab("stats"); };
  const goColl = (inst) => { setSearch(inst ? inst.name : ""); setTab("collection"); };
  const goType = (typeKey, targetTab) => { setTF(typeKey); setTab(targetTab || "institutions"); };
  const detailInst = detailId ? fI(detailId) : null;

  const NavLinks = ({current, inst}) => {
    const links = [
      {id:"dashboard",ic:"📊",lb:"총괄현황",fn:()=>setTab("dashboard")},
      {id:"institutions",ic:"🏛️",lb:"기관관리",fn:()=>{setTab("institutions");}},
      {id:"detail",ic:"🔍",lb:"기관상세",fn:()=>detailInst?goInst(detailInst):inst?goInst(inst):setTab("detail"),hide:!detailInst&&!inst},
      {id:"history",ic:"📜",lb:"연혁",fn:()=>goHistory(inst||detailInst)},
      {id:"orgchart",ic:"🏢",lb:"조직도",fn:()=>goOrg(inst||detailInst)},
      {id:"collection",ic:"📦",lb:"소장품",fn:()=>goColl(inst||detailInst)},
      {id:"events",ic:"🎪",lb:"전시·행사",fn:()=>setTab("events")},
      {id:"fieldtrip",ic:"🧭",lb:"견학",fn:()=>setTab("fieldtrip")},
      {id:"research",ic:"📝",lb:"학술",fn:()=>setTab("research")},
      {id:"academy",ic:"🎒",lb:"진학가이드",fn:()=>setTab("academy")},
      {id:"news",ic:"📰",lb:"뉴스",fn:()=>setTab("news")},
      {id:"agents",ic:"🤖",lb:"에이전트",fn:()=>setTab("agents")},
      {id:"collab",ic:"🔗",lb:"협력",fn:()=>goCollab(inst||detailInst)},
      {id:"studio",ic:"🎬",lb:"콘텐츠 스튜디오",fn:()=>setTab("studio")},
      {id:"compensation",ic:"🔄",lb:"보완",fn:()=>goComp()},
      {id:"deadline",ic:"⏰",lb:"마감관리",fn:()=>setTab("deadline")},
      {id:"disposal",ic:"🗑️",lb:"평가폐기",fn:()=>setTab("disposal")},
      {id:"report",ic:"📑",lb:"보고서",fn:()=>setTab("report")},
      {id:"diagnosis",ic:"🧠",lb:"AI진단",fn:()=>goDiag(inst||detailInst)},
      {id:"stats",ic:"📈",lb:"통계",fn:()=>goStats()},
      {id:"command",ic:"🎛️",lb:"통합관제",fn:()=>setTab("command")},
      {id:"compare",ic:"📊",lb:"기관비교",fn:()=>setTab("compare")},
      {id:"map",ic:"🗺️",lb:"전국지도",fn:()=>setTab("map")},
      {id:"board",ic:"💬",lb:"소통",fn:()=>setTab("board")},
      {id:"ranking",ic:"🏅",lb:"랭킹",fn:()=>setTab("ranking")},
      {id:"laws",ic:"📚",lb:"법령",fn:()=>setTab("laws")},
      {id:"eduMgmt",ic:"🎓",lb:"교육",fn:()=>setTab("eduMgmt")},
      {id:"rmHistory",ic:"📜",lb:"발전사",fn:()=>setTab("rmHistory")},
      {id:"jobs",ic:"💼",lb:"채용·입시",fn:()=>setTab("jobs")},
      {id:"guide",ic:"📖",lb:"가이드",fn:()=>setTab("guide")},
      {id:"intro",ic:"🌏",lb:"기록관리란",fn:()=>setTab("intro")},
      {id:"briefing",ic:"🇰🇷",lb:"글로벌 쇼케이스",fn:()=>setTab("briefing")}].filter(l=>l.id!==current && !l.hide);
    return (
      <nav role="navigation" aria-label="탭 바로가기" style={{display:"flex",gap:4,flexWrap:"wrap",marginTop:8}}>
        <span style={{fontSize:8,color:T.textDim,marginRight:2}}>바로가기 →</span>
        {links.map(l=>(
          <span key={l.id} onClick={l.fn} style={{fontSize:8,padding:"2px 7px",borderRadius:10,background:"rgba(59,130,246,0.06)",color:T.accentSub,cursor:"pointer",border:"1px solid rgba(59,130,246,0.12)"}}>
            {l.ic} {l.lb}
          </span>
        ))}
      </nav>
    );
  };

  const runDiag = useCallback(async () => {
    setDRun(true); setDR(null);
    const t = fI(dT);
    if (!t) { setDRun(false); return; }
    const sc = { digital: t.digital, preservation: t.preservation, access: t.access, education: t.education };
    const avg = getAvg(t);
    const sorted = Object.entries(sc).sort((a, b) => a[1] - b[1]);
    const rx = sorted.slice(0, 2).map(([area, score]) => ({
      area, score,
      helpers: INSTITUTIONS.filter(i => i.id !== dT).sort((a, b) => b[area] - a[area]).slice(0, 3).map(b => ({
        id: b.id, name: b.name, score: b[area], type: b.type
      }))
    }));
    const sysP = "당신은 한국 공공기록관리 전문 컨설턴트입니다. 기관 데이터를 분석하여 진단 결과를 제공합니다.\n반드시 아래 JSON 형식만 출력하세요:\n{\"summary\":\"2~3문장 종합 진단\",\"strengths\":[\"강점1\",\"강점2\",\"강점3\"],\"weaknesses\":[\"약점1\",\"약점2\"],\"prescriptions\":[\"처방1\",\"처방2\",\"처방3\"],\"riskLevel\":\"LOW|MEDIUM|HIGH\",\"priority\":\"즉시개선 필요 분야명\"}";
    const userM = `기관: ${t.name} (${ORG_TYPES[t.type]?.name}, ${t.region}, ${t.est}년)\n직원 ${t.staff}명, 예산 ${t.budget}억, 소장 ${t.holdings}\n역량: 디지털 ${t.digital}, 보존 ${t.preservation}, 접근 ${t.access}, 교육 ${t.education} (평균 ${avg}점, ${globalStats.sorted.findIndex(i=>i.id===t.id)+1}/${INSTITUTIONS.length}위)\n전체평균: D${globalStats.avgD} P${globalStats.avgP} A${globalStats.avgA} E${globalStats.avgE}\n강점: ${t.strengths.join(", ")}\n과제: ${t.issues.join(", ")}\n사업: ${t.projects.join(", ")}`;
    const aiResult = await AI.askJSON(sysP, userM, {webSearch:true});
    const result = { target: t, avg, rx, ts: new Date().toLocaleString("ko-KR") };
    if (aiResult) result.ai = aiResult;
    setDR(result);
    setDRun(false);
    STORE.set("diag:" + t.id + ":" + Date.now(), { id: t.id, name: t.name, avg, ts: result.ts, ai: aiResult?.summary || "" });
  }, [dT]);

  const handleCmd = useCallback(async () => {
    if (!cmd.trim()) return;
    const c = cmd.trim().toLowerCase();
    let r = "";
    const total = INSTITUTIONS.length;
    if (c.startsWith("status")) {
      r = "🟢 정상 | " + total + "개 기관 | " + (total * 6) + " 에이전트 | 협력 " + COLLABS.length + "건";
    } else if (c.startsWith("count")) {
      const parts = Object.entries(ORG_TYPES).map(([k, v]) => v.icon + v.name + ":" + INSTITUTIONS.filter(i => i.type === k).length);
      r = "📋 " + parts.join(" | ") + " | 총 " + total + "개";
    } else if (c.startsWith("analyze")) {
      const avgFn = k => Math.round(INSTITUTIONS.reduce((s, i) => s + i[k], 0) / total);
      r = "📊 평균: 디지털 " + avgFn("digital") + " | 보존 " + avgFn("preservation") + " | 접근 " + avgFn("access") + " | 교육 " + avgFn("education");
    } else if (c.startsWith("top")) {
      const top5 = [...INSTITUTIONS].sort((a, b) => getAvg(b) - getAvg(a)).slice(0, 5).map(i => i.name + "(" + getAvg(i) + ")").join(", ");
      r = "🏆 TOP5: " + top5;
    } else if (c.startsWith("help")) {
      r = "📋 명령어: status | count | analyze | avg | top | weak | find [이름] | goto [탭] | type [유형] | deadline | collab | clear\n💡 위 명령어 외 자연어 질문도 가능합니다 (AI가 답변)";
    } else if (c.startsWith("region")) {
      const rr = c.replace("region", "").trim();
      const orgs = INSTITUTIONS.filter(i => i.region.includes(rr));
      r = orgs.length ? "📍 " + rr + ": " + orgs.map(i => i.name).slice(0, 10).join(", ") + (orgs.length > 10 ? " 외 " + (orgs.length - 10) + "개" : "") : "❌ 지역 없음";
    } else if (c.startsWith("compensate")) {
      r = "🔄 보완 " + COMPENSATIONS.length + "건 | HIGH " + COMPENSATIONS.filter(x => x.priority === "HIGH").length + " | MEDIUM " + COMPENSATIONS.filter(x => x.priority === "MEDIUM").length;
    } else if (c.startsWith("sync")) {
      r = "🔄 동기화... " + (total * 6) + "개 에이전트";
    } else if (c.startsWith("deploy")) {
      r = "🚀 배포 완료. " + total + "개 기관";
    } else if (c.startsWith("report")) {
      r = "📄 기관 " + total + " | 협력 " + COLLABS.length + " | 보완 " + COMPENSATIONS.length;
    } else if (c.startsWith("find")) {
      const q = c.replace("find","").trim();
      const found = INSTITUTIONS.filter(i=>i.name.includes(q)||i.id.toLowerCase().includes(q));
      r = found.length ? "🔍 " + found.map(i=>i.name+"("+getAvg(i)+")").slice(0,8).join(", ") : "❌ '"+q+"' 없음";
      if(found.length===1) { setDetailId(found[0].id); setTab("detail"); }
    } else if (c.startsWith("goto")) {
      const t = c.replace("goto","").trim();
      const match = TAB_GROUPS.flatMap(g=>g.tabs).find(tb=>tb.id===t||tb.lb.includes(t));
      if(match) { setTab(match.id); r = "📍 → " + match.ic + " " + match.lb; } else r = "❌ '"+t+"' 탭 없음. help goto 입력";
    } else if (c.startsWith("weak")) {
      const weak5 = [...INSTITUTIONS].sort((a,b)=>getAvg(a)-getAvg(b)).slice(0,5).map(i=>i.name+"("+getAvg(i)+")").join(", ");
      r = "⚠️ 하위5: " + weak5;
    } else if (c.startsWith("deadline")) {
      const urgent = DEADLINES.filter(d=>{const dd=new Date(d.date);return (dd-new Date())/(1000*60*60*24)<=30&&dd>=new Date();});
      r = "⏰ 30일내 마감: " + urgent.length + "건" + (urgent.length?(" — "+urgent.slice(0,3).map(d=>d.title).join(", ")):"");
    } else if (c.startsWith("collab")) {
      const topC = [...new Set(COLLABS.flatMap(c=>[c.from,c.to]))].map(id=>({id,cnt:COLLABS.filter(c=>c.from===id||c.to===id).length})).sort((a,b)=>b.cnt-a.cnt).slice(0,5);
      r = "🔗 협력 TOP5: " + topC.map(c=>(fI(c.id)?.name||c.id)+"("+c.cnt+"건)").join(", ");
    } else if (c==="clear") {
      setCmdH([]); setCmd(""); return;
    } else if (c.startsWith("avg")) {
      r = "📊 전체 평균: 디지털 "+globalStats.avgD+" | 보존 "+globalStats.avgP+" | 접근 "+globalStats.avgA+" | 교육 "+globalStats.avgE+" | 종합 "+globalStats.avgAll;
    } else if (c.startsWith("type")) {
      const tk=c.replace("type","").trim();
      const tp=Object.entries(ORG_TYPES).find(([k,v])=>k===tk||v.name.includes(tk));
      if(tp) { const f=INSTITUTIONS.filter(i=>i.type===tp[0]); const a=Math.round(f.reduce((s,i)=>s+getAvg(i),0)/f.length); r=tp[1].icon+" "+tp[1].name+": "+f.length+"개 기관, 평균 "+a+"점"; }
      else r="❓ 유형 없음. 사용법: type 중앙";
    } else {

      setCmdH(p => [...p.slice(-20), { cmd, r: "🤖 AI 분석 중...", t: new Date().toLocaleTimeString("ko-KR") }]);
      setCmd("");
      const top10 = globalStats.sorted.slice(0,10).map(i=>i.name+"("+getAvg(i)+")").join(", ");
      const aiR = await AI.ask(
        "당신은 KAMP(기록관리 플랫폼) 통합관제 AI 어시스턴트입니다. 144개 기관을 관리합니다.\n1~2문장으로 간결하게 한국어로 답하세요. 이모지 1개 포함.",
        `질문: ${cmd}\n참고 데이터: 총 ${INSTITUTIONS.length}개 기관, 전체평균 ${globalStats.avgAll}점, TOP10: ${top10}`,
        {webSearch:true}
      );
      setCmdH(p => {
        const updated = [...p];
        if(updated.length>0) updated[updated.length-1].r = aiR || "❓ AI 응답 실패 — help 입력";
        return updated;
      });
      return;
    }
    setCmdH(p => [...p.slice(-20), { cmd, r, t: new Date().toLocaleTimeString("ko-KR") }]);
    setCmd("");
  }, [cmd]);

  const TAB_GROUPS = [
    {id:"home",label:"홈",icon:"🏠",tabs:[
      {id:"dashboard",ic:"📊",lb:"총괄현황"},
      {id:"workspace",ic:"🗂️",lb:"내 워크스페이스"},
      {id:"briefing",ic:"🇰🇷",lb:"글로벌 쇼케이스"},
      {id:"rmHistory",ic:"📜",lb:"발전사"},
      {id:"guide",ic:"📖",lb:"플랫폼 가이드"},
      {id:"intro",ic:"🌏",lb:"기록관리란"}]},
    {id:"org",label:"기관",icon:"🏛️",tabs:[
      {id:"institutions",ic:"🏛️",lb:"기관관리"},
      ...(detailInst?[{id:"detail",ic:"🔍",lb:detailInst.name}]:[]),
      {id:"history",ic:"📜",lb:"기관연혁"},
      {id:"orgchart",ic:"🏢",lb:"조직도"},
      {id:"collection",ic:"📦",lb:"소장품·특화"}]},
    {id:"analysis",label:"분석·진단",icon:"🧠",tabs:[
      {id:"diagnosis",ic:"🧠",lb:"AI진단"},
      {id:"stats",ic:"📈",lb:"통계분석"},
      {id:"compare",ic:"📊",lb:"기관비교"},
      {id:"ranking",ic:"🏅",lb:"랭킹"},
      {id:"command",ic:"⌨️",lb:"통합관제"}]},
    {id:"manage",label:"운영·관리",icon:"⚙️",tabs:[
      {id:"studio",ic:"🎬",lb:"콘텐츠 스튜디오"},
      {id:"compensation",ic:"🔄",lb:"보완계획"},
      {id:"deadline",ic:"⏰",lb:"마감관리"},
      {id:"disposal",ic:"🗑️",lb:"평가폐기·이관"},
      {id:"report",ic:"📑",lb:"보고서"},
      {id:"collab",ic:"🔗",lb:"기관협력"}]},
    {id:"comm",label:"소통·정보",icon:"💬",tabs:[
      {id:"events",ic:"🎪",lb:"전시·행사"},
      {id:"news",ic:"📰",lb:"기관뉴스"},
      {id:"jobs",ic:"💼",lb:"채용·입시"},
      {id:"board",ic:"💬",lb:"소통게시판"},
      {id:"map",ic:"🗺️",lb:"전국지도"},
      {id:"agents",ic:"🤖",lb:"에이전트"}]},
    {id:"edu",label:"교육·학술",icon:"🎓",tabs:[
      {id:"laws",ic:"📚",lb:"법령DB"},
      {id:"eduMgmt",ic:"🎓",lb:"교육관리"},
      {id:"fieldtrip",ic:"🧭",lb:"견학가이드"},
      {id:"research",ic:"📝",lb:"학술연구"},
      {id:"academy",ic:"🎒",lb:"진학가이드"}]}];
  const [openGroup, setOpenGroup] = useState(null);
  const [drawerOpen,setDrawerOpen]=useState(false);
  // ═══ 기관 메모 & 북마크 ═══
  const [instNotes,setInstNotes]=useState(()=>{try{return JSON.parse(localStorage.getItem("kamp3:pref:notes")||"{}")}catch(e){return{}}});
  const [bookmarks,setBookmarks]=useState(()=>{try{return JSON.parse(localStorage.getItem("kamp3:pref:bookmarks")||"[]")}catch(e){return[]}});
  const saveNote=(id,text)=>{setInstNotes(p=>{const n={...p};if(text.trim())n[id]=text;else delete n[id];try{localStorage.setItem("kamp3:pref:notes",JSON.stringify(n))}catch(e){}return n;});};  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 메모 저장 실패만 무시 — 메모는 메모리 상태로 유지
  const toggleBookmark=(id,name)=>{setBookmarks(p=>{const has=p.includes(id);const n=has?p.filter(x=>x!==id):[...p,id];try{localStorage.setItem("kamp3:pref:bookmarks",JSON.stringify(n))}catch(e){}toast(has?`${name||"기관"} 북마크 해제`:`${name||"기관"} 북마크 추가`,has?"info":"success");return n;});};  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 북마크 저장 실패만 무시 — 상태는 메모리에서 유지
  // ═══ 워크스페이스 백업/복원 ═══
  const exportWorkspace=()=>{
    try{
      const data={_type:"KAMP3_WORKSPACE",_version:"3.1",_exported:new Date().toISOString(),bookmarks,notes:instNotes,favs:favTabs,compare:compareCart,posts:myPosts,myevents:myEvents,donedl:doneDL,savedjobs:savedJobs,settings:{theme:themeId,grid:showGrid,menu:menuStyle,fs:fontScale,compact:headerCompact,anim:animEnabled}};
      const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
      const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`KAMP_워크스페이스_${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      toast("워크스페이스를 백업했습니다","success");
    }catch(e){toast("백업에 실패했습니다","error");}
  };
  const importWorkspace=(file)=>{
    if(file&&file.size>512*1024){toast("백업 파일이 너무 큽니다 (최대 512KB)","error");return;}
    // ── 복원 sanitizer: 문자열 상한·필드 화이트리스트·개수 상한 ──
    const _s=(v,max)=>typeof v==="string"?v.slice(0,max):"";
    const _sArr=(a,n,max)=>Array.isArray(a)?a.filter(x=>typeof x==="string").slice(0,n).map(x=>x.slice(0,max)):null;
    const _idArr=(a,n)=>Array.isArray(a)?a.filter(x=>typeof x==="string"||typeof x==="number").slice(0,n):null;
    const _post=(p)=>p&&typeof p==="object"?{id:_s(String(p.id),40),cat:_s(p.cat,20),from:"MY",mine:true,title:_s(p.title,120),date:_s(p.date,10),replies:0,status:_s(p.status,20)||"게시됨",content:_s(p.content,2000),responders:[]}:null;
    const _job=(j)=>j&&typeof j==="object"?{id:_s(String(j.id),40),title:_s(j.title,120),org:_s(j.org,60),deadline:_s(j.deadline,10),status:_s(j.status,20)}:null;
    const reader=new FileReader();
    reader.onload=(e)=>{
      try{
        const data=JSON.parse(e.target.result);
        if(data._type!=="KAMP3_WORKSPACE"){toast("올바른 KAMP 백업 파일이 아닙니다","error");return;}
        const bookmarks2=_idArr(data.bookmarks,100);
        if(bookmarks2){setBookmarks(bookmarks2);localStorage.setItem("kamp3:pref:bookmarks",JSON.stringify(bookmarks2));}
        if(data.notes&&typeof data.notes==="object"&&!Array.isArray(data.notes)){
          const notes2={};Object.keys(data.notes).slice(0,100).forEach(k=>{notes2[_s(k,40)]=_s(data.notes[k],1000);});
          setInstNotes(notes2);localStorage.setItem("kamp3:pref:notes",JSON.stringify(notes2));
        }
        const favs2=_sArr(data.favs,30,40);
        if(favs2){setFavTabs(favs2);localStorage.setItem("kamp3:pref:favs",JSON.stringify(favs2));}
        const compare2=_idArr(data.compare,8);
        if(compare2){setCompareCart(compare2);localStorage.setItem("kamp3:pref:compare",JSON.stringify(compare2));}
        if(Array.isArray(data.posts)){
          const posts2=data.posts.slice(0,200).map(_post).filter(Boolean);
          setMyPosts(posts2);localStorage.setItem("kamp3:pref:posts",JSON.stringify(posts2));
        }
        const myevents2=_sArr(data.myevents,100,200);
        if(myevents2){setMyEvents(myevents2);localStorage.setItem("kamp3:pref:myevents",JSON.stringify(myevents2));}
        const donedl2=_idArr(data.donedl,500);
        if(donedl2){setDoneDL(donedl2);localStorage.setItem("kamp3:pref:donedl",JSON.stringify(donedl2));}
        if(Array.isArray(data.savedjobs)){
          const jobs2=data.savedjobs.slice(0,200).map(_job).filter(Boolean);
          setSavedJobs(jobs2);localStorage.setItem("kamp3:pref:savedjobs",JSON.stringify(jobs2));
        }
        if(data.settings&&typeof data.settings==="object"){
          const s=data.settings;
          if(typeof s.theme==="string"&&Object.prototype.hasOwnProperty.call(THEMES,s.theme)){setThemeId(s.theme);localStorage.setItem("kamp3:pref:theme",s.theme);}
          if(typeof s.grid==="boolean"){setShowGrid(s.grid);localStorage.setItem("kamp3:pref:grid",s.grid?"on":"off");}
          if(typeof s.menu==="string"&&["pills","underline","flat","round","minimal"].includes(s.menu)){setMenuStyle(s.menu);localStorage.setItem("kamp3:pref:menu",s.menu);}
          if(typeof s.fs==="number"&&s.fs>0&&s.fs<=5){setFontScale(s.fs);localStorage.setItem("kamp3:pref:fs",String(s.fs));}
          if(typeof s.compact==="boolean"){setHeaderCompact(s.compact);localStorage.setItem("kamp3:pref:compact",s.compact?"on":"off");}
          if(typeof s.anim==="boolean"){setAnimEnabled(s.anim);localStorage.setItem("kamp3:pref:anim",s.anim?"on":"off");}
        }
        toast("워크스페이스를 복원했습니다","success");
      }catch(err){toast("파일을 읽을 수 없습니다","error");}
    };
    reader.readAsText(file);
  };

  const tabs = TAB_GROUPS.flatMap(g => g.tabs);
  const renderOrgCard = (inst) => {
    const avg = getAvg(inst);
    const tp = ORG_TYPES[inst.type];
    const sp = SPECIALTIES[inst.id];
    const hasColl = !!COLLECTIONS[inst.id];
    return (
      <P key={inst.id} ac={tp?.color} data-card="1" style={{cursor:"pointer",padding:14,transition:"transform 0.15s,box-shadow 0.15s"}} onClick={() => goInst(inst)}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
          <div style={{width:30,height:30,borderRadius:8,background:(tp?.color || "#333") + "12",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}>{tp?.icon}</div>
          <div style={{flex:1}}>
            <div style={S.f11w}>{inst.name}</div>
            <div style={{fontSize:8,color:T.textDim}}>{inst.region} · {inst.est}년</div>
          </div>
          <B c={sC(inst.status)}>{sL(inst.status)}</B>
        </div>
        {sp?.badge && <div style={{marginBottom:5}}><B c="#F59E0B">{sp.badge}</B>{hasColl && <B c="#0891B2">📦</B>}</div>}
        <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:4,marginBottom:6}}>
          {[{ l: "디지털", v: inst.digital }, { l: "보존", v: inst.preservation }, { l: "접근", v: inst.access }, { l: "교육", v: inst.education }].map(s => (
            <div key={s.l}>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:8,color:T.textDim,marginBottom:1}}><span>{s.l}</span><span>{s.v}</span></div>
              <Bar v={s.v} c={tp?.color} ht={3} />
            </div>
          ))}
        </div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{fontSize:17,fontWeight:800,color:avg >= 90 ? "#10B981" :avg >= 80 ? "#3B82F6" :avg >= 70 ? "#F59E0B" :"#EF4444"}}>{avg}</span>
          <span style={{fontSize:8,color:"#1E293B"}}>소장: {inst.holdings}</span>
        </div>
        <div style={{display:"flex",gap:3,marginTop:6,borderTop:"1px solid "+T.cardBorder,paddingTop:6}}>
          {[
            {ic:"📜",lb:"연혁",fn:e=>{e.stopPropagation();goHistory(inst);}},
            {ic:"🏢",lb:"조직",fn:e=>{e.stopPropagation();goOrg(inst);}},
            {ic:"📦",lb:"소장품",fn:e=>{e.stopPropagation();goColl(inst);}},
            {ic:"🧠",lb:"진단",fn:e=>{e.stopPropagation();goDiag(inst);}},
            {ic:"🔗",lb:"협력",fn:e=>{e.stopPropagation();goCollab(inst);}}].map(l=>(
            <span key={l.lb} onClick={l.fn} style={{fontSize:7,padding:"2px 5px",borderRadius:4,background:T.card,color:"#4B5563",cursor:"pointer",border:"1px solid "+T.cardBorder}}>{l.ic} {l.lb}</span>
          ))}
        </div>
      </P>
    );
  };

  const renderTopItem = (inst, i) => {
    const avg = getAvg(inst);
    const tp = ORG_TYPES[inst.type];
    return (
      <div key={inst.id} data-click="1" onClick={() => { goInst(inst); }}
        style={{display:"flex",alignItems:"center",gap:6,padding:"4px 6px",borderRadius:5,cursor:"pointer",marginBottom:2,background:i < 3 ? "rgba(59,130,246,0.05)" :"transparent"}}>
        <span style={{width:18,fontSize:9,fontWeight:700,color:i < 3 ? "#F59E0B" :"#334155",textAlign:"center"}}>{i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</span>
        <span style={{fontSize:10}}>{tp?.icon}</span>
        <span style={{flex:1,fontSize:10,color:(T.id==="light")?"#475569":T.text}}>{inst.name}</span>
        <div style={{width:70}}><Bar v={avg} c={tp?.color} ht={3} /></div>
        <span style={{fontSize:10,fontWeight:700,color:avg >= 90 ? "#10B981" :avg >= 80 ? "#3B82F6" :"#F59E0B",width:22,textAlign:"right"}}>{avg}</span>
        <span onClick={(e)=>{e.stopPropagation();toggleCompare(inst.id,inst.name);}} title="비교함에 추가" style={{cursor:"pointer",fontSize:11,color:compareCart.includes(inst.id)?"#F59E0B":T.textDim,userSelect:"none",width:16,textAlign:"center"}}>{compareCart.includes(inst.id)?"⚖️":"+"}</span>
      </div>
    );
  };

  const renderMsg = (m) => {
    const fi = fI(m.f);
    const ti = fI(m.t);
    const ag = AGENT_TYPES[m.a];
    return (
      <div key={m.id} style={{padding:"5px 7px",marginBottom:3,borderRadius:5,background:(ag?.color || "#333") + "08",borderLeft:"2px solid " + (ag?.color || "#333"),fontSize:9}}>
        <div style={{display:"flex",gap:4,alignItems:"center",marginBottom:1}}>
          <span>{ag?.icon}</span>
          <span style={{color:ag?.color,fontWeight:600}}>{fi && <span onClick={()=>goInst(fi)} style={{cursor:"pointer"}}>{fi.name}</span>}→{ti && <span onClick={()=>goInst(ti)} style={{cursor:"pointer"}}>{ti.name}</span>}</span>
          <span style={{color:"#1E293B",marginLeft:"auto"}}>{m.ts}</span>
        </div>
        <div style={{color:T.textMuted,paddingLeft:16}}>{m.m}</div>
      </div>
    );
  };

  const renderCollabItem = (c, i) => {
    const ag = AGENT_TYPES[c.agent];
    const fi = fI(c.from);
    const ti = fI(c.to);
    return (
      <P key={i} ac={ag?.color}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <span style={{fontSize:14}}>{ag?.icon}</span>
          <div style={{display:"flex",alignItems:"center",gap:6,flex:1}}>
            <span style={{fontSize:11,fontWeight:600,color:(T.id==="light")?"#475569":T.text}}>{ORG_TYPES[fi?.type]?.icon} {fi?.name}</span>
            <span style={{color:ag?.color}}>⟹</span>
            <span style={{fontSize:11,fontWeight:600,color:(T.id==="light")?"#475569":T.text}}>{ORG_TYPES[ti?.type]?.icon} {ti?.name}</span>
          </div>
          <B c={c.s >= 90 ? "#10B981" : c.s >= 80 ? "#3B82F6" : "#F59E0B"}>{c.s}%</B>
        </div>
        <div style={{fontSize:10,color:T.textMuted,marginTop:6,paddingLeft:22}}>{c.desc}</div>
      </P>
    );
  };

  const renderCompItem = (p, i) => {
    const t = fI(p.target);
    const tp = ORG_TYPES[t?.type];
    return (
      <P key={i} ac={p.priority === "HIGH" ? "#F59E0B" : "#6366F1"}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:10}}>
          <span style={{fontSize:20}}>{tp?.icon}</span>
          <div style={{flex:1}}>
            <div style={{fontSize:13,fontWeight:700}}>{t?.name} <B c={p.priority === "HIGH" ? "#F59E0B" : "#6366F1"}>{p.priority}</B></div>
            <div style={{fontSize:10,color:"#EF4444"}}>{p.issue}</div>
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8,padding:8,background:T.panelBg,borderRadius:6,marginBottom:8,fontSize:10}}>
          {p.helpers.map(hp => {
            const hi = fI(hp);
            return (
              <span key={hp} style={{color:(T.id==="light")?"#475569":T.text}}>{ORG_TYPES[hi?.type]?.icon} {hi?.name}</span>
            );
          })}
          <span style={{color:"#10B981"}}>⟹</span>
          <span style={{color:(T.id==="light")?"#475569":T.text}}>{t?.name}</span>
        </div>
        <div style={{fontSize:10,color:T.textSub,marginBottom:8}}>{p.solution}</div>
        <div style={{display:"flex",alignItems:"center",gap:6}}>
          <div style={{flex:1}}><Bar v={p.progress} c="#3B82F6" h={5} /></div>
          <span style={{fontSize:10,fontWeight:700,color:T.accentSub}}>{p.progress}%</span>
        </div>
      </P>
    );
  };
  return (
    <div ref={containerRef} role="main" aria-label="KAMP v3 한국 기록관리 AI 플랫폼" style={{minHeight:"100vh",maxHeight:"100vh",overflowY:"auto",background:T.bg,color:T.text,fontFamily:"'Noto Sans KR',sans-serif",transition:animEnabled?"background 0.4s,color 0.3s":"none",zoom:fontScale!==1?fontScale:undefined}}>
      {showGrid&&<div style={{position:"fixed",inset:0,zIndex:0,backgroundImage:`linear-gradient(${T.grid} 1px,transparent 1px),linear-gradient(90deg,${T.grid} 1px,transparent 1px)`,backgroundSize:"48px 48px"}} />}

      {/* ═══ 커맨드 팔레트 (Cmd+K) ═══ */}
      {cmdOpen&&(()=>{
        const allItems=[
          ...tabs.map(t=>({type:"tab",id:t.id,ic:t.ic,label:t.lb,group:TAB_GROUPS.find(g=>g.tabs.some(x=>x.id===t.id))?.label||""})),
          ...INSTITUTIONS.slice(0,40).map(i=>({type:"inst",id:i.id,ic:ORG_TYPES[i.type]?.icon||"🏛️",label:i.name,group:"기관"}))
        ];
        const q=cmdQuery.trim().toLowerCase();
        const go=(it)=>{if(it.type==="tab"){setTab(it.id);}else{const inst=INSTITUTIONS.find(x=>x.id===it.id);if(inst){goInst(inst);}}setCmdOpen(false);setCmdQuery("");};
        // 빈 검색: 최근방문 + 즐겨찾기 섹션, 검색 시: 필터링
        let sections;
        if(q){
          const filtered=allItems.filter(it=>it.label.toLowerCase().includes(q)||it.group.toLowerCase().includes(q)).slice(0,12);
          sections=[{title:null,items:filtered}];
        }else{
          const recents=recentTabs.map(id=>allItems.find(it=>it.type==="tab"&&it.id===id)).filter(Boolean).slice(0,5);
          const favs=favTabs.map(id=>allItems.find(it=>it.type==="tab"&&it.id===id)).filter(Boolean);
          sections=[];
          if(favs.length)sections.push({title:"⭐ 즐겨찾기",items:favs});
          if(recents.length)sections.push({title:"🕐 최근 방문",items:recents});
          if(!sections.length)sections.push({title:"💡 추천",items:allItems.filter(it=>it.type==="tab").slice(0,6)});
        }
        const flat=sections.flatMap(s=>s.items);
        return <div onClick={()=>setCmdOpen(false)} role="dialog" aria-label="빠른 검색" style={{position:"fixed",inset:0,zIndex:9999,background:"rgba(0,0,0,0.5)",backdropFilter:"blur(4px)",display:"flex",alignItems:"flex-start",justifyContent:"center",paddingTop:"12vh"}}>
          <div onClick={e=>e.stopPropagation()} style={{width:"90%",maxWidth:560,background:T.dropBg,borderRadius:16,border:"1px solid "+T.cardBorder,boxShadow:"0 24px 80px rgba(0,0,0,0.5)",overflow:"hidden"}}>
            <div style={{display:"flex",alignItems:"center",gap:10,padding:"16px 18px",borderBottom:"1px solid "+T.cardBorder}}>
              <span style={{fontSize:18}}>🔍</span>
              <input autoFocus aria-label="검색어 입력" value={cmdQuery} onChange={e=>{setCmdQuery(e.target.value);setCmdIdx(0);}} onKeyDown={e=>{
                if(e.key==="ArrowDown"){e.preventDefault();setCmdIdx(i=>Math.min(flat.length-1,i+1));}
                if(e.key==="ArrowUp"){e.preventDefault();setCmdIdx(i=>Math.max(0,i-1));}
                if(e.key==="Enter"&&flat[cmdIdx]){go(flat[cmdIdx]);}
              }} placeholder="탭·기관 검색... (예: 진단, 국가기록원)" style={{flex:1,background:"transparent",border:"none",outline:"none",fontSize:16,color:T.text,fontFamily:"inherit"}}/>
              <span style={{fontSize:10,color:T.textMuted,padding:"3px 7px",borderRadius:5,background:T.card,border:"1px solid "+T.cardBorder}}>ESC</span>
            </div>
            <div style={{maxHeight:380,overflowY:"auto",padding:8}}>
              {flat.length===0?<div style={{padding:24,textAlign:"center",fontSize:13,color:T.textMuted}}>검색 결과가 없습니다</div>:
                (()=>{let idx=-1;return sections.map((sec,si)=><div key={si}>
                  {sec.title&&<div style={{fontSize:9,fontWeight:700,color:T.textMuted,padding:"8px 12px 4px",letterSpacing:0.5}}>{sec.title}</div>}
                  {sec.items.map(it=>{idx++;const myIdx=idx;return <div key={it.type+it.id} onClick={()=>go(it)} onMouseEnter={()=>setCmdIdx(myIdx)} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 14px",borderRadius:9,cursor:"pointer",background:myIdx===cmdIdx?T.accent+"22":"transparent",transition:"background 0.1s"}}>
                    <span style={{fontSize:18}}>{it.ic}</span>
                    <span style={{flex:1,fontSize:14,fontWeight:500,color:T.text}}>{it.label}</span>
                    <span style={{fontSize:10,color:T.textMuted,padding:"2px 8px",borderRadius:10,background:T.card}}>{it.group}</span>
                  </div>;})}
                </div>);})()}
            </div>
            <div style={{padding:"10px 18px",borderTop:"1px solid "+T.cardBorder,display:"flex",gap:14,fontSize:10,color:T.textMuted}}>
              <span>↑↓ 이동</span><span>↵ 선택</span><span>⌘K 토글</span>
            </div>
          </div>
        </div>;
      })()}

      {/* ═══ 키보드 단축키 도움말 (?) ═══ */}
      {helpOpen&&<div onClick={()=>setHelpOpen(false)} style={{position:"fixed",inset:0,zIndex:9998,background:"rgba(0,0,0,0.5)",backdropFilter:"blur(4px)",display:"flex",alignItems:"center",justifyContent:"center"}}>
        <div onClick={e=>e.stopPropagation()} style={{width:"90%",maxWidth:480,background:T.dropBg,borderRadius:16,border:"1px solid "+T.cardBorder,boxShadow:"0 24px 80px rgba(0,0,0,0.5)",padding:24}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
            <div style={{fontSize:16,fontWeight:800,color:T.text}}>⌨️ 키보드 단축키</div>
            <span onClick={()=>setHelpOpen(false)} style={{cursor:"pointer",fontSize:18,color:T.textMuted}}>✕</span>
          </div>
          {[
            {k:["⌘","K"],d:"빠른 검색 (커맨드 팔레트)"},
            {k:["/"],d:"빠른 검색 열기"},
            {k:["?"],d:"이 도움말 열기/닫기"},
            {k:["1"],d:"홈 그룹으로 이동"},
            {k:["2"],d:"기관 그룹으로 이동"},
            {k:["3"],d:"분석·진단 그룹으로 이동"},
            {k:["4"],d:"운영·관리 그룹으로 이동"},
            {k:["5"],d:"소통·정보 그룹으로 이동"},
            {k:["6"],d:"교육·학술 그룹으로 이동"},
            {k:["Esc"],d:"열린 창 닫기"}
          ].map((s,i)=><div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"9px 0",borderBottom:i<10?"1px solid "+T.cardBorder:"none"}}>
            <span style={{fontSize:13,color:T.textSub}}>{s.d}</span>
            <span style={{display:"flex",gap:4}}>{s.k.map((key,j)=><kbd key={j} style={{fontSize:11,fontWeight:700,padding:"3px 9px",borderRadius:6,background:T.card,border:"1px solid "+T.cardBorder,color:T.accent,fontFamily:"monospace"}}>{key}</kbd>)}</span>
          </div>)}
          <div style={{marginTop:16,padding:"10px 14px",borderRadius:9,background:T.accent+"12",fontSize:11,color:T.textSub,lineHeight:1.6}}>💡 우측 하단 <b style={{color:T.accent}}>🤖 AI 버튼</b>으로 어디서든 기록관리 질문을 할 수 있습니다.</div>
        </div>
      </div>}

      {/* ═══ 온보딩 투어 ═══ */}
      {tourStep>=0&&(()=>{
        const steps=[
          {ic:"🏛️",t:"KAMP v3에 오신 것을 환영합니다",d:"한국 기록관리 AI 통합 플랫폼입니다. 50개 공공기관의 기록관리 현황을 실시간으로 분석합니다."},
          {ic:"🔍",t:"빠른 검색 (⌘K)",d:"키보드 ⌘K 또는 / 를 누르면 36개 탭과 모든 기관을 즉시 검색·이동할 수 있습니다."},
          {ic:"⚙️",t:"나만의 스타일",d:"우측 상단 설정에서 7가지 테마, 메뉴 스타일, 글꼴 크기를 자유롭게 바꿀 수 있습니다."},
          {ic:"🤖",t:"AI 어시스턴트",d:"우측 하단 AI 버튼으로 기록관리법, 기관 정보 등 무엇이든 물어보세요. 시작해볼까요?"}
        ];
        const s=steps[tourStep];
        return <div style={{position:"fixed",inset:0,zIndex:10000,background:"rgba(0,0,0,0.6)",backdropFilter:"blur(6px)",display:"flex",alignItems:"center",justifyContent:"center"}}>
          <div style={{width:"90%",maxWidth:440,background:T.dropBg,borderRadius:20,border:"1px solid "+T.cardBorder,boxShadow:"0 30px 90px rgba(0,0,0,0.6)",padding:32,textAlign:"center"}}>
            <div style={{fontSize:56,marginBottom:16}}>{s.ic}</div>
            <div style={{fontSize:22,fontWeight:900,color:T.text,marginBottom:12}}>{s.t}</div>
            <div style={{fontSize:14,color:T.textSub,lineHeight:1.7,marginBottom:24}}>{s.d}</div>
            <div style={{display:"flex",gap:6,justifyContent:"center",marginBottom:20}}>
              {steps.map((_,i)=><div key={i} style={{width:i===tourStep?20:7,height:7,borderRadius:4,background:i===tourStep?T.accent:T.cardBorder,transition:"all 0.3s"}}/>)}
            </div>
            <div style={{display:"flex",gap:10,justifyContent:"center"}}>
              <span onClick={endTour} style={{cursor:"pointer",fontSize:13,padding:"10px 20px",borderRadius:10,background:T.card,border:"1px solid "+T.cardBorder,color:T.textSub,fontWeight:600}}>건너뛰기</span>
              <span onClick={()=>{if(tourStep>=steps.length-1)endTour();else setTourStep(tourStep+1);}} style={{cursor:"pointer",fontSize:13,padding:"10px 24px",borderRadius:10,background:T.accent,color:"#fff",fontWeight:700}}>{tourStep>=steps.length-1?"시작하기 🚀":"다음 →"}</span>
            </div>
          </div>
        </div>;
      })()}

      {/* ═══ 플로팅 AI 어시스턴트 ═══ */}
      <div style={{position:"fixed",bottom:24,right:24,zIndex:9990}}>
        {fabOpen&&<div style={{position:"absolute",bottom:64,right:0,width:360,maxHeight:480,background:T.dropBg,borderRadius:16,border:"1px solid "+T.cardBorder,boxShadow:"0 20px 60px rgba(0,0,0,0.5)",display:"flex",flexDirection:"column",overflow:"hidden"}}>
          <div style={{padding:"14px 16px",borderBottom:"1px solid "+T.cardBorder,display:"flex",alignItems:"center",justifyContent:"space-between",background:"linear-gradient(135deg,"+T.accent+"22,transparent)"}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}><span style={{fontSize:18}}>🤖</span><span style={{fontSize:13,fontWeight:700,color:T.text}}>KAMP AI 어시스턴트</span></div>
            <span onClick={()=>setFabOpen(false)} style={{cursor:"pointer",fontSize:16,color:T.textMuted}}>✕</span>
          </div>
          <div style={{flex:1,overflowY:"auto",padding:14,minHeight:200,maxHeight:320}}>
            {fabMsgs.length===0?<div style={{textAlign:"center",padding:"20px 12px"}}>
              <div style={{fontSize:32,marginBottom:10}}>💬</div>
              <div style={{fontSize:12,color:T.textSub,lineHeight:1.6,marginBottom:14}}>기록관리에 대해 무엇이든 물어보세요</div>
              <div style={{display:"flex",flexDirection:"column",gap:6}}>
                {["공공기록물법의 핵심 원칙은?","기록물 평가·폐기 절차를 알려줘","ISAD(G)가 무엇인가요?"].map((ex,i)=><span key={i} onClick={()=>setFabQ(ex)} style={{cursor:"pointer",fontSize:11,padding:"8px 12px",borderRadius:8,background:T.card,border:"1px solid "+T.cardBorder,color:T.textSub,textAlign:"left"}}>{ex}</span>)}
              </div>
            </div>:fabMsgs.map((m,i)=><div key={i} style={{marginBottom:10,display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start"}}>
              <div style={{maxWidth:"85%",padding:"9px 13px",borderRadius:12,fontSize:12,lineHeight:1.6,background:m.role==="user"?T.accent:T.card,color:m.role==="user"?"#fff":T.text,whiteSpace:"pre-wrap"}}>{m.content}</div>
            </div>)}
            {fabLoading&&<div style={{display:"flex",gap:4,padding:"9px 13px"}}>{[0,1,2].map(i=><div key={i} style={{width:7,height:7,borderRadius:"50%",background:T.accent,animation:`fabpulse 1.2s ${i*0.2}s infinite`}}/>)}</div>}
          </div>
          <div style={{padding:12,borderTop:"1px solid "+T.cardBorder,display:"flex",gap:8}}>
            <input value={fabQ} onChange={e=>setFabQ(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&fabQ.trim()&&!fabLoading)askFab();}} placeholder="질문을 입력하세요..." style={{flex:1,background:T.card,border:"1px solid "+T.cardBorder,borderRadius:9,padding:"9px 12px",fontSize:12,color:T.text,outline:"none",fontFamily:"inherit"}}/>
            <span onClick={()=>{if(fabQ.trim()&&!fabLoading)askFab();}} style={{cursor:"pointer",padding:"9px 14px",borderRadius:9,background:T.accent,color:"#fff",fontSize:12,fontWeight:700,display:"flex",alignItems:"center"}}>↑</span>
          </div>
        </div>}
        {showTop&&!fabOpen&&<div {...kb(()=>{if(containerRef.current)containerRef.current.scrollTo({top:0,behavior:"smooth"});},"맨 위로 이동")} title="맨 위로" style={{position:"absolute",bottom:64,right:6,width:44,height:44,borderRadius:"50%",background:T.dropBg,border:"1px solid "+T.cardBorder,boxShadow:"0 6px 18px rgba(0,0,0,0.3)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",fontSize:18,color:T.accent,animation:"slideUp 0.25s ease"}}>↑</div>}
        <div {...kb(()=>setFabOpen(o=>!o),"AI 어시스턴트 열기")} title="AI 어시스턴트" style={{width:56,height:56,borderRadius:"50%",background:"linear-gradient(135deg,"+T.accent+",#7C3AED)",boxShadow:"0 8px 24px "+T.accent+"66",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",fontSize:26,transition:"transform 0.2s",transform:fabOpen?"scale(0.92)":"scale(1)"}}>{fabOpen?"✕":"🤖"}</div>
      </div>
      <style>{`@keyframes fabpulse{0%,100%{opacity:0.3;transform:scale(0.8)}50%{opacity:1;transform:scale(1.1)}}@keyframes toastIn{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:translateX(0)}}@keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}@keyframes drawerIn{from{transform:translateX(-100%)}to{transform:translateX(0)}}
*:focus-visible{outline:2px solid ${T.accent}!important;outline-offset:2px!important;border-radius:4px}
[role="button"]:focus-visible,span[onclick]:focus-visible,div[tabindex]:focus-visible{outline:2px solid ${T.accent}!important;outline-offset:2px!important}
@media (prefers-reduced-motion: reduce){*{animation-duration:0.01ms!important;transition-duration:0.01ms!important}}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}`}</style>

      {/* ═══ 토스트 알림 ═══ */}
      <div style={{position:"fixed",top:70,right:20,zIndex:10001,display:"flex",flexDirection:"column",gap:8,pointerEvents:"none"}}>
        {toasts.map(t=>{const cfg={success:{ic:"✅",c:"#10B981"},warn:{ic:"⚠️",c:"#F59E0B"},error:{ic:"❌",c:"#EF4444"},info:{ic:"ℹ️",c:T.accent}}[t.type]||{ic:"ℹ️",c:T.accent};
          return <div key={t.id} style={{display:"flex",alignItems:"center",gap:10,padding:"11px 16px",borderRadius:11,background:T.dropBg,border:"1px solid "+T.cardBorder,borderLeft:"3px solid "+cfg.c,boxShadow:"0 8px 28px rgba(0,0,0,0.4)",fontSize:12,color:T.text,fontWeight:500,minWidth:200,animation:"toastIn 0.25s ease",pointerEvents:"auto"}}>
            <span style={{fontSize:15}}>{cfg.ic}</span><span>{t.msg}</span>
          </div>;})}
      </div>

      {/* ═══ 비교함 플로팅 버튼 ═══ */}
      {compareCart.length>0&&<div onClick={()=>setCompareOpen(true)} style={{position:"fixed",bottom:24,left:24,zIndex:9990,display:"flex",alignItems:"center",gap:8,padding:"11px 18px",borderRadius:30,background:"linear-gradient(135deg,#F59E0B,#EF4444)",boxShadow:"0 8px 24px rgba(245,158,11,0.5)",cursor:"pointer",color:"#fff",fontWeight:700,fontSize:13}}>
        ⚖️ 비교함 <span style={{background:"rgba(255,255,255,0.3)",borderRadius:10,padding:"1px 8px",fontSize:12}}>{compareCart.length}</span>
      </div>}

      {/* ═══ 비교 패널 ═══ */}
      {compareOpen&&(()=>{
        const items=compareCart.map(id=>INSTITUTIONS.find(i=>i.id===id)).filter(Boolean);
        const dims=[{l:"디지털화",k:"digital"},{l:"보존",k:"preservation"},{l:"접근",k:"access"},{l:"교육",k:"education"}];
        return <div onClick={()=>setCompareOpen(false)} style={{position:"fixed",inset:0,zIndex:9995,background:"rgba(0,0,0,0.55)",backdropFilter:"blur(5px)",display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
          <div onClick={e=>e.stopPropagation()} style={{width:"95%",maxWidth:860,maxHeight:"85vh",overflowY:"auto",background:T.dropBg,borderRadius:18,border:"1px solid "+T.cardBorder,boxShadow:"0 30px 90px rgba(0,0,0,0.6)",padding:24,animation:"slideUp 0.3s ease"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
              <div style={{fontSize:17,fontWeight:800,color:T.text}}>⚖️ 기관 비교 <span style={{fontSize:12,color:T.textMuted,fontWeight:400}}>({items.length}개 기관)</span></div>
              <div style={{display:"flex",gap:8}}>
                <span onClick={()=>{setCompareCart([]);try{localStorage.setItem("kamp3:pref:compare","[]")}catch(e){/* nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 비교함 비우기 저장 실패만 무시 — 비우기는 그대로 진행 */}setCompareOpen(false);toast("비교함을 비웠습니다");}} style={{cursor:"pointer",fontSize:11,padding:"5px 12px",borderRadius:7,background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.2)",color:"#EF4444",fontWeight:600}}>전체 비우기</span>
                <span onClick={()=>setCompareOpen(false)} style={{cursor:"pointer",fontSize:18,color:T.textMuted}}>✕</span>
              </div>
            </div>
            {items.length===0?<div style={{padding:40,textAlign:"center",color:T.textMuted}}>비교할 기관이 없습니다</div>:
            <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
                <thead><tr>
                  <th style={{textAlign:"left",padding:"8px 10px",color:T.textSub,fontSize:10,fontWeight:600,borderBottom:"1px solid "+T.cardBorder}}>지표</th>
                  {items.map(it=><th key={it.id} style={{padding:"8px 10px",borderBottom:"1px solid "+T.cardBorder,minWidth:130}}>
                    <div style={{fontSize:22,marginBottom:2}}>{ORG_TYPES[it.type]?.icon||"🏛️"}</div>
                    <div style={{fontSize:11,fontWeight:700,color:T.text}}>{it.name}</div>
                    <span onClick={()=>toggleCompare(it.id,it.name)} style={{cursor:"pointer",fontSize:8,color:"#EF4444"}}>✕ 제외</span>
                  </th>)}
                </tr></thead>
                <tbody>
                  <tr><td style={{padding:"9px 10px",color:T.textSub,fontWeight:600}}>종합점수</td>{items.map(it=>{const v=getAvg(it);return <td key={it.id} style={{textAlign:"center",padding:"9px 10px"}}><span style={{fontSize:18,fontWeight:900,color:v>=85?"#10B981":v>=70?"#F59E0B":"#EF4444"}}>{v}</span></td>;})}</tr>
                  {dims.map(d=><tr key={d.k} style={{borderTop:"1px solid "+T.cardBorder}}>
                    <td style={{padding:"9px 10px",color:T.textSub}}>{d.l}</td>
                    {items.map(it=>{const v=it[d.k];const mx=Math.max(...items.map(x=>x[d.k]));return <td key={it.id} style={{padding:"9px 10px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <div style={{flex:1}}><Bar v={v} c={v===mx?"#10B981":T.accent} ht={5}/></div>
                        <span style={{fontSize:11,fontWeight:700,color:v===mx?"#10B981":T.text,minWidth:22}}>{v}</span>
                      </div>
                    </td>;})}
                  </tr>)}
                  <tr style={{borderTop:"1px solid "+T.cardBorder}}><td style={{padding:"9px 10px",color:T.textSub}}>인력</td>{items.map(it=><td key={it.id} style={{textAlign:"center",padding:"9px 10px",color:T.text,fontWeight:600}}>{fm(it.staff)}명</td>)}</tr>
                  <tr style={{borderTop:"1px solid "+T.cardBorder}}><td style={{padding:"9px 10px",color:T.textSub}}>예산</td>{items.map(it=><td key={it.id} style={{textAlign:"center",padding:"9px 10px",color:T.text,fontWeight:600}}>{fm(it.budget)}억</td>)}</tr>
                  <tr style={{borderTop:"1px solid "+T.cardBorder}}><td style={{padding:"9px 10px",color:T.textSub}}>지역</td>{items.map(it=><td key={it.id} style={{textAlign:"center",padding:"9px 10px",color:T.textSub}}>{it.region||"-"}</td>)}</tr>
                  <tr style={{borderTop:"1px solid "+T.cardBorder}}><td style={{padding:"9px 10px",color:T.textSub}}>바로가기</td>{items.map(it=><td key={it.id} style={{textAlign:"center",padding:"9px 10px"}}><span onClick={()=>{goInst(it);setCompareOpen(false);}} style={{cursor:"pointer",fontSize:10,padding:"4px 10px",borderRadius:6,background:T.accent+"22",color:T.accent,fontWeight:600}}>상세 →</span></td>)}</tr>
                </tbody>
              </table>
            </div>}
          </div>
        </div>;
      })()}

      <header style={{position:"sticky",top:0,zIndex:10,background:T.headerBg,borderBottom:"1px solid "+T.headerBorder,padding:"0 20px"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",height:headerCompact?42:56,maxWidth:1500,margin:"0 auto"}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{width:headerCompact?28:36,height:headerCompact?28:36,borderRadius:headerCompact?6:9,background:"linear-gradient(135deg,#1D4ED8,"+T.accent+")",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,color:"#fff",fontWeight:800,boxShadow:"0 0 16px rgba(29,78,216,0.4)"}}>🇰🇷</div>
            <div>
              <div style={{fontSize:headerCompact?12:14,fontWeight:800,color:T.text}}>KAMP <span style={{color:"#3B82F6",fontSize:10}}>v3.0</span></div>
              <div style={{fontSize:8,color:T.textDim,letterSpacing:1.5}}>KOREA ARCHIVES MANAGEMENT PLATFORM — {INSTITUTIONS.length}개 기관</div>
            </div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:16,fontSize:10}}>
            <div style={{display:"flex",alignItems:"center",gap:4}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:"#10B981",boxShadow:"0 0 6px #10B981"}} />
              <span style={{color:T.textSub}}>ONLINE</span>
            </div>
            {!headerCompact&&!isMobile&&<span title="데이터 기준일" style={{color:T.textDim,fontSize:9,display:"flex",alignItems:"center",gap:3}}>📅 2025.02 기준</span>}
            {!isMobile&&<Clock color="#3B82F6"/>}
            <span {...kb(()=>{setCmdOpen(true);setCmdQuery("");setCmdIdx(0);},"빠른 검색 열기")} title="빠른 검색 (Cmd+K)" style={{cursor:"pointer",display:"flex",alignItems:"center",gap:5,fontSize:11,padding:"3px 9px",borderRadius:6,background:T.card,border:"1px solid "+T.cardBorder,color:T.textSub,fontWeight:500,userSelect:"none"}}>🔍 <span style={{fontSize:10,opacity:0.7}}>⌘K</span></span>
            <span {...kb(()=>setHelpOpen(true),"키보드 단축키 도움말")} title="키보드 단축키 (?)" style={{cursor:"pointer",fontSize:13,padding:"3px 8px",borderRadius:6,background:T.card,border:"1px solid "+T.cardBorder,color:T.textSub,userSelect:"none"}}>⌨️</span>
            <div style={{position:"relative"}}>
              {(()=>{
                const calcDday=(dt)=>{try{const diff=Math.ceil((new Date(dt)-new Date("2025-02-08"))/86400000);return diff;}catch(e){return 999;}};
                const dls=(DEADLINES||[]).map(d=>({...d,dday:calcDday(d.date)})).filter(d=>d.dday>=-3&&d.dday<=60).sort((a,b)=>a.dday-b.dday);
                const urgent=dls.filter(d=>d.dday<=14).length;
                return <>
                <span {...kb(()=>setNotifOpen(o=>!o),"알림 센터 열기")} title="알림" style={{cursor:"pointer",fontSize:13,padding:"3px 8px",borderRadius:6,background:notifOpen?T.accent+"22":T.card,border:"1px solid "+(notifOpen?T.accent:T.cardBorder),color:T.textSub,userSelect:"none",position:"relative"}}>🔔
                  {urgent>0&&<span style={{position:"absolute",top:-2,right:-2,minWidth:14,height:14,borderRadius:7,background:"#EF4444",color:"#fff",fontSize:8,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",padding:"0 3px"}}>{urgent}</span>}
                </span>
                {notifOpen&&<>
                  <div onClick={()=>setNotifOpen(false)} style={{position:"fixed",inset:0,zIndex:998}}/>
                  <div style={{position:"absolute",top:"calc(100% + 8px)",right:0,zIndex:999,width:320,maxHeight:420,overflowY:"auto",background:T.dropBg,border:"1px solid "+T.cardBorder,borderRadius:12,boxShadow:"0 16px 50px rgba(0,0,0,0.5)"}}>
                    <div style={{padding:"12px 16px",borderBottom:"1px solid "+T.cardBorder,display:"flex",justifyContent:"space-between",alignItems:"center",position:"sticky",top:0,background:T.dropBg}}>
                      <span style={{fontSize:13,fontWeight:700,color:T.text}}>🔔 알림 센터</span>
                      <span style={{fontSize:9,color:T.textMuted}}>마감 {urgent}건 임박</span>
                    </div>
                    <div style={{padding:8}}>
                      {dls.slice(0,5).map((d,i)=><div key={"dl"+i} onClick={()=>{setTab("deadline");setNotifOpen(false);}} style={{display:"flex",gap:10,padding:"9px 11px",borderRadius:8,cursor:"pointer",marginBottom:4,background:d.dday<=7?"rgba(239,68,68,0.06)":"transparent"}}>
                        <span style={{fontSize:16}}>{d.dday<=7?"🔴":d.dday<=14?"🟠":"🟡"}</span>
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{fontSize:11,fontWeight:600,color:T.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{d.title}</div>
                          <div style={{fontSize:9,color:d.dday<=7?"#EF4444":T.textMuted}}>{d.dday<0?`${-d.dday}일 경과`:d.dday===0?"오늘 마감":`D-${d.dday}`} · {d.type}</div>
                        </div>
                      </div>)}
                      {(NEWS||[]).slice(0,3).map((n,i)=><div key={"nw"+i} onClick={()=>{setTab("news");setNotifOpen(false);}} style={{display:"flex",gap:10,padding:"9px 11px",borderRadius:8,cursor:"pointer",marginBottom:4}}>
                        <span style={{fontSize:16}}>📰</span>
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{fontSize:11,fontWeight:600,color:T.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{n.title}</div>
                          <div style={{fontSize:9,color:T.textMuted}}>{n.date} · {n.src}</div>
                        </div>
                      </div>)}
                      {bookmarks.length>0&&<>
                        <div style={{fontSize:9,fontWeight:700,color:T.textMuted,padding:"8px 11px 4px",letterSpacing:0.5}}>🔖 북마크한 기관</div>
                        {bookmarks.map(bid=>{const bi=INSTITUTIONS.find(x=>x.id===bid);if(!bi)return null;return <div key={"bm"+bid} onClick={()=>{goInst(bi);setNotifOpen(false);}} style={{display:"flex",gap:10,padding:"9px 11px",borderRadius:8,cursor:"pointer",marginBottom:4}}>
                          <span style={{fontSize:16}}>{ORG_TYPES[bi.type]?.icon||"🏛️"}</span>
                          <div style={{flex:1,minWidth:0}}>
                            <div style={{fontSize:11,fontWeight:600,color:T.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{bi.name}</div>
                            <div style={{fontSize:9,color:T.textMuted}}>종합 {getAvg(bi)}점{instNotes[bid]?" · 📝 메모 있음":""}</div>
                          </div>
                        </div>;})}
                      </>}
                    </div>
                    <div onClick={()=>{setTab("deadline");setNotifOpen(false);}} style={{padding:"10px",textAlign:"center",fontSize:11,color:T.accent,fontWeight:600,cursor:"pointer",borderTop:"1px solid "+T.cardBorder,position:"sticky",bottom:0,background:T.dropBg}}>전체 마감 일정 보기 →</div>
                  </div>
                </>}
                </>;
              })()}
            </div>
            <div style={{position:"relative"}}>
              <span onClick={()=>setShowSettings(!showSettings)} style={{cursor:"pointer",fontSize:11,padding:"3px 8px",borderRadius:6,background:showSettings?T.accent+"30":T.card,border:"1px solid "+(showSettings?T.accent:T.cardBorder),color:T.accent,fontWeight:600,transition:"all 0.3s",userSelect:"none"}} title="스타일 설정">⚙️ {T.name}</span>
              {showSettings&&<>
                <div onClick={()=>setShowSettings(false)} style={{position:"fixed",inset:0,zIndex:998}} />
                <div style={{position:"absolute",top:"calc(100% + 6px)",right:0,zIndex:999,background:T.dropBg,border:"1px solid "+T.cardBorder,borderRadius:12,padding:16,minWidth:280,boxShadow:"0 12px 40px rgba(0,0,0,0.5)"}}>
                  <div style={{fontSize:12,fontWeight:700,color:T.text,marginBottom:12,display:"flex",alignItems:"center",gap:6}}>⚙️ 스타일 설정 <span style={{fontSize:8,color:T.textDim,marginLeft:"auto"}}>v3.0</span></div>
                  
                  <div style={{fontSize:9,fontWeight:600,color:T.textSub,marginBottom:6}}>🎨 테마</div>
                  <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:4,marginBottom:14}}>
                    {Object.values(THEMES).map(tm=>(
                      <span key={tm.id} role="button" tabIndex={0} aria-label={"테마: "+tm.name} aria-pressed={themeId===tm.id} onClick={()=>switchTheme(tm.id)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();switchTheme(tm.id);}}} style={{cursor:"pointer",fontSize:8,padding:"5px 4px",borderRadius:6,background:themeId===tm.id?T.accent+"30":T.card,border:themeId===tm.id?"1.5px solid "+T.accent:"1px solid "+T.cardBorder,color:themeId===tm.id?T.accent:T.textSub,fontWeight:themeId===tm.id?700:400,textAlign:"center",transition:"all 0.2s"}}>{tm.name}</span>
                    ))}
                  </div>

                  <div style={{fontSize:9,fontWeight:600,color:T.textSub,marginBottom:6}}>📐 배경 그리드</div>
                  <div style={{display:"flex",gap:6,marginBottom:14}}>
                    {[{v:true,lb:"✅ 표시"},{v:false,lb:"❌ 숨김"}].map(o=>(
                      <span key={String(o.v)} onClick={toggleGrid} style={{cursor:"pointer",fontSize:9,padding:"4px 10px",borderRadius:6,background:showGrid===o.v?T.accent+"30":T.card,border:showGrid===o.v?"1px solid "+T.accent:"1px solid "+T.cardBorder,color:showGrid===o.v?T.accent:T.textSub,fontWeight:showGrid===o.v?700:400}}>{o.lb}</span>
                    ))}
                  </div>

                  <div style={{fontSize:9,fontWeight:600,color:T.textSub,marginBottom:6}}>📑 메뉴 스타일</div>
                  <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:14}}>
                    {[{id:"pills",lb:"💊 필스"},{id:"underline",lb:"━ 언더라인"},{id:"flat",lb:"▭ 플랫"},{id:"rounded",lb:"◉ 라운드"},{id:"minimal",lb:"· 미니멀"}].map(o=>(
                      <span key={o.id} onClick={()=>changeMenu(o.id)} style={{cursor:"pointer",fontSize:8,padding:"4px 8px",borderRadius:6,background:menuStyle===o.id?T.accent+"30":T.card,border:menuStyle===o.id?"1px solid "+T.accent:"1px solid "+T.cardBorder,color:menuStyle===o.id?T.accent:T.textSub,fontWeight:menuStyle===o.id?700:400}}>{o.lb}</span>
                    ))}
                  </div>

                  <div style={{borderTop:"1px solid "+T.cardBorder,paddingTop:12}}>
                  <div style={{fontSize:9,fontWeight:600,color:T.textSub,marginBottom:6}}>🔤 글꼴 크기</div>
                  <div style={{display:"flex",gap:4,marginBottom:14}}>
                    {[{v:0.85,lb:"소"},{v:1.0,lb:"중(기본)"},{v:1.15,lb:"대"},{v:1.3,lb:"특대"}].map(o=>(
                      <span key={o.v} onClick={()=>changeFontSize(o.v)} style={{cursor:"pointer",fontSize:9,padding:"4px 10px",borderRadius:6,background:fontScale===o.v?T.accent+"30":T.card,border:fontScale===o.v?"1px solid "+T.accent:"1px solid "+T.cardBorder,color:fontScale===o.v?T.accent:T.textSub,fontWeight:fontScale===o.v?700:400}}>{o.lb}</span>
                    ))}
                  </div>

                  <div style={{fontSize:9,fontWeight:600,color:T.textSub,marginBottom:6}}>📏 헤더 높이</div>
                  <div style={{display:"flex",gap:6,marginBottom:14}}>
                    {[{v:false,lb:"기본"},{v:true,lb:"컴팩트"}].map(o=>(
                      <span key={String(o.v)} onClick={toggleCompact} style={{cursor:"pointer",fontSize:9,padding:"4px 10px",borderRadius:6,background:headerCompact===o.v?T.accent+"30":T.card,border:headerCompact===o.v?"1px solid "+T.accent:"1px solid "+T.cardBorder,color:headerCompact===o.v?T.accent:T.textSub,fontWeight:headerCompact===o.v?700:400}}>{o.lb}</span>
                    ))}
                  </div>

                  <div style={{fontSize:9,fontWeight:600,color:T.textSub,marginBottom:6}}>✨ 애니메이션</div>
                  <div style={{display:"flex",gap:6,marginBottom:10}}>
                    {[{v:true,lb:"켜기"},{v:false,lb:"끄기"}].map(o=>(
                      <span key={String(o.v)} onClick={toggleAnim} style={{cursor:"pointer",fontSize:9,padding:"4px 10px",borderRadius:6,background:animEnabled===o.v?T.accent+"30":T.card,border:animEnabled===o.v?"1px solid "+T.accent:"1px solid "+T.cardBorder,color:animEnabled===o.v?T.accent:T.textSub,fontWeight:animEnabled===o.v?700:400}}>{o.lb}</span>
                    ))}
                  </div>
                  </div>

                  <div style={{borderTop:"1px solid "+T.cardBorder,marginTop:6,paddingTop:10}}>
                    <div style={{fontSize:9,fontWeight:600,color:T.textSub,marginBottom:6}}>📥 데이터 내보내기</div>
                    <div style={{display:"flex",gap:6}}>
                      <span onClick={()=>exportData("csv")} style={{cursor:"pointer",flex:1,textAlign:"center",fontSize:9,padding:"5px 8px",borderRadius:6,background:T.card,border:"1px solid "+T.cardBorder,color:T.text,fontWeight:600}}>📄 CSV</span>
                      <span onClick={()=>exportData("json")} style={{cursor:"pointer",flex:1,textAlign:"center",fontSize:9,padding:"5px 8px",borderRadius:6,background:T.card,border:"1px solid "+T.cardBorder,color:T.text,fontWeight:600}}>{"{ }"} JSON</span>
                      <span onClick={()=>{try{window.print()}catch(e){/* nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — window.print() 실패(팝업 차단 등)만 무시 — 인쇄 버튼 */}}} style={{cursor:"pointer",flex:1,textAlign:"center",fontSize:9,padding:"5px 8px",borderRadius:6,background:T.card,border:"1px solid "+T.cardBorder,color:T.text,fontWeight:600}}>🖨️ 인쇄</span>
                    </div>
                  </div>

                  <div style={{borderTop:"1px solid "+T.cardBorder,marginTop:6,paddingTop:8,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <span onClick={exportWorkspace} style={{cursor:"pointer",fontSize:8,padding:"3px 8px",borderRadius:4,background:T.accent+"15",border:"1px solid "+T.accent+"33",color:T.accent,fontWeight:600}}>⬇️ 전체 백업</span>
                    <span onClick={resetSettings} style={{cursor:"pointer",fontSize:8,padding:"3px 8px",borderRadius:4,background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.2)",color:"#EF4444"}}>↺ 초기화</span>
                  </div>
                </div>
              </>}
            </div>
            <span style={{color:T.textDim}}>{INSTITUTIONS.length}기관 · {INSTITUTIONS.length * 6}에이전트</span>
            <span style={{fontSize:8,color:"#1E293B",marginLeft:8}} title="키보드 단축키: 1~6 탭이동, / 관제, Esc 메뉴닫기">⌨️</span>
          </div>
        </div>
        <div style={{display:isMobile?"none":"flex",gap:2,maxWidth:1500,margin:"0 auto",alignItems:"center",padding:"4px 0"}}>
          {TAB_GROUPS.map(g => {
            const isActive = g.tabs.some(t => t.id === tab);
            const isOpen = openGroup === g.id;
            return (
              <div key={g.id} style={{position:"relative"}}>
                <button
                  onClick={() => setOpenGroup(isOpen ? null : g.id)}
                  style={{
                    padding:menuStyle==="minimal"?"5px 8px":"7px 14px",
                    background:menuStyle==="pills"?(isActive?T.accent+"25":isOpen?T.accent+"12":"transparent"):menuStyle==="rounded"?(isActive?T.accent+"20":"transparent"):menuStyle==="flat"?(isActive?T.accent+"18":isOpen?T.accent+"0a":"transparent"):"transparent",
                    border:menuStyle==="rounded"?(isActive?"1px solid "+T.accent:"1px solid transparent"):"none",
                    borderBottom:(menuStyle==="underline"||menuStyle==="pills")?(isActive?"2px solid "+T.accent:"2px solid transparent"):"none",
                    borderRadius:menuStyle==="rounded"?20:menuStyle==="flat"?4:menuStyle==="pills"?"6px 6px 0 0":4,
                    color:isActive?T.accentSub:isOpen?T.text:T.textMuted,
                    cursor:"pointer",fontSize:menuStyle==="minimal"?10:11,fontWeight:isActive?700:500,whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:4,transition:animEnabled?"all 0.2s":"none"
                  }}>
                  <span>{g.icon}</span> {g.label}
                  <span style={{fontSize:7,marginLeft:2,color:T.textDim}}>{isOpen ? "▲" : "▼"}</span>
                </button>
                {isOpen && <>
                  <div onClick={() => setOpenGroup(null)} style={{position:"fixed",inset:0,zIndex:999}} />
                  <div style={{position:"absolute",top:"calc(100% + 2px)",left:0,background:T.dropBg,border:"1px solid rgba(59,130,246,0.25)",borderRadius:10,padding:6,zIndex:1000,minWidth:190,boxShadow:"0 8px 32px rgba(0,0,0,0.6)"}}>
                    {g.tabs.map(t => (
                      <div key={t.id} style={{display:"flex",alignItems:"center",gap:2}}>
                      <button onClick={() => { setTab(t.id); setOpenGroup(null); }}
                        style={{display:"flex",alignItems:"center",gap:8,flex:1,padding:"8px 10px",background:tab === t.id ? "rgba(59,130,246,0.18)" :"transparent",border:"none",borderRadius:6,color:tab === t.id ? T.accentSub :T.text,cursor:"pointer",fontSize:11,fontWeight:tab === t.id ? 700 :400,textAlign:"left",transition:"background 0.15s"}}
                        onMouseEnter={e => { if (tab !== t.id) e.currentTarget.style.background = "rgba(59,130,246,0.08)"; }}
                        onMouseLeave={e => { if (tab !== t.id) e.currentTarget.style.background = "transparent"; }}>
                        <span style={{fontSize:13,width:20,textAlign:"center"}}>{t.ic}</span>
                        <span>{t.lb}</span>
                        {tab === t.id && <span style={{marginLeft:"auto",width:6,height:6,borderRadius:"50%",background:"#3B82F6",boxShadow:"0 0 6px #3B82F6"}} />}
                      </button>
                      <span onClick={(e)=>{e.stopPropagation();toggleFav(t.id);}} title="즐겨찾기" style={{cursor:"pointer",fontSize:12,padding:"0 6px",color:favTabs.includes(t.id)?"#F59E0B":T.textDim,userSelect:"none"}}>{favTabs.includes(t.id)?"★":"☆"}</span>
                      </div>
                    ))}
                  </div>
                </>}
              </div>
            );
          })}
          <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:6,padding:"0 8px",fontSize:10}}>
            {favTabs.length>0&&<>
              <span style={{color:"#F59E0B",fontSize:10}}>★</span>
              {favTabs.slice(0,5).map(fid=>{const ft=tabs.find(t=>t.id===fid);if(!ft)return null;return <span key={fid} onClick={()=>setTab(fid)} title={ft.lb} style={{cursor:"pointer",fontSize:13,padding:"2px 4px",borderRadius:5,background:tab===fid?T.accent+"22":"transparent",transition:"background 0.15s"}}>{ft.ic}</span>;})}
              <span style={{color:T.textDim}}>|</span>
            </>}
            <span style={{color:T.textMuted}}>{tabs.find(t => t.id === tab)?.ic}</span>
            <span style={{color:T.accentSub,fontWeight:600}}>{tabs.find(t => t.id === tab)?.lb}</span>
          </div>
        </div>
        {/* ═══ 모바일 햄버거 바 ═══ */}
        {isMobile&&<div style={{display:"flex",alignItems:"center",gap:8,padding:"6px 0",borderTop:"1px solid "+T.cardBorder}}>
          <span {...kb(()=>setDrawerOpen(true),"메뉴 열기")} style={{cursor:"pointer",fontSize:18,padding:"4px 8px",borderRadius:6,background:T.card,border:"1px solid "+T.cardBorder,color:T.text}}>☰</span>
          <span style={{flex:1,display:"flex",alignItems:"center",gap:6,fontSize:13,fontWeight:700,color:T.accentSub}}>{tabs.find(t=>t.id===tab)?.ic} {tabs.find(t=>t.id===tab)?.lb}</span>
          <span onClick={()=>{setCmdOpen(true);setCmdQuery("");setCmdIdx(0);}} style={{cursor:"pointer",fontSize:15,padding:"4px 8px",borderRadius:6,background:T.card,border:"1px solid "+T.cardBorder,color:T.textSub}}>🔍</span>
        </div>}
      </header>
      {/* ═══ 모바일 드로어 메뉴 ═══ */}
      {drawerOpen&&<div onClick={()=>setDrawerOpen(false)} style={{position:"fixed",inset:0,zIndex:9996,background:"rgba(0,0,0,0.5)",backdropFilter:"blur(3px)",display:"flex"}}>
        <div onClick={e=>e.stopPropagation()} style={{width:"82%",maxWidth:320,height:"100%",background:T.dropBg,borderRight:"1px solid "+T.cardBorder,overflowY:"auto",animation:"drawerIn 0.25s ease",boxShadow:"4px 0 30px rgba(0,0,0,0.5)"}}>
          <div style={{padding:"16px 18px",borderBottom:"1px solid "+T.cardBorder,display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,background:T.dropBg,zIndex:2}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}><span style={{fontSize:18}}>🏛️</span><span style={{fontSize:15,fontWeight:800,color:T.text}}>KAMP <span style={{color:T.accent,fontSize:11}}>v3.0</span></span></div>
            <span onClick={()=>setDrawerOpen(false)} style={{cursor:"pointer",fontSize:20,color:T.textMuted}}>✕</span>
          </div>
          {favTabs.length>0&&<div style={{padding:"10px 14px",borderBottom:"1px solid "+T.cardBorder}}>
            <div style={{fontSize:9,fontWeight:700,color:T.textMuted,marginBottom:6,letterSpacing:0.5}}>⭐ 즐겨찾기</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
              {favTabs.map(fid=>{const ft=tabs.find(t=>t.id===fid);if(!ft)return null;return <span key={fid} onClick={()=>{setTab(fid);setDrawerOpen(false);}} style={{cursor:"pointer",fontSize:11,padding:"5px 10px",borderRadius:7,background:tab===fid?T.accent+"22":T.card,border:"1px solid "+(tab===fid?T.accent:T.cardBorder),color:tab===fid?T.accent:T.textSub,fontWeight:600}}>{ft.ic} {ft.lb}</span>;})}
            </div>
          </div>}
          <div style={{padding:"8px 0"}}>
            {TAB_GROUPS.map(g=>{
              const groupActive=g.tabs.some(t=>t.id===tab);
              return <div key={g.id} style={{marginBottom:4}}>
                <div style={{padding:"8px 18px",fontSize:11,fontWeight:700,color:groupActive?T.accent:T.textSub,display:"flex",alignItems:"center",gap:8}}>{g.icon} {g.label}</div>
                {g.tabs.map(t=><div key={t.id} onClick={()=>{setTab(t.id);setDrawerOpen(false);}} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 18px 9px 32px",cursor:"pointer",background:tab===t.id?T.accent+"18":"transparent",borderLeft:tab===t.id?"3px solid "+T.accent:"3px solid transparent"}}>
                  <span style={{fontSize:14}}>{t.ic}</span>
                  <span style={{flex:1,fontSize:13,fontWeight:tab===t.id?700:400,color:tab===t.id?T.accentSub:T.text}}>{t.lb}</span>
                  <span onClick={(e)=>{e.stopPropagation();toggleFav(t.id);}} style={{fontSize:13,color:favTabs.includes(t.id)?"#F59E0B":T.textDim,padding:"0 4px"}}>{favTabs.includes(t.id)?"★":"☆"}</span>
                </div>)}
              </div>;
            })}
          </div>
        </div>
      </div>}
      {/* ═══ 스크롤 진행률 바 ═══ */}
      <div style={{position:"sticky",top:headerCompact?42:56,zIndex:9,height:2,background:"transparent"}}>
        <div style={{height:"100%",width:scrollPct+"%",background:`linear-gradient(90deg,${T.accent},#7C3AED)`,transition:"width 0.1s",boxShadow:"0 0 8px "+T.accent}}/>
      </div>

      <main style={{position:"relative",zIndex:5,padding:isMobile?10:18,maxWidth:1500,margin:"0 auto"}}>
        {(()=>{
          const g = TAB_GROUPS.find(g=>g.tabs.some(t=>t.id===tab));
          const t = g?.tabs.find(t=>t.id===tab);
          if(!g||!t) return null;
          return <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:10,fontSize:9,color:T.textDim}}>
            <span onClick={()=>setTab("dashboard")} style={{cursor:"pointer",color:T.textMuted}}>🏠 홈</span>
            <span>›</span>
            <span style={{color:g.color||"#64748B"}}>{g.icon} {g.label}</span>
            <span>›</span>
            <span style={{color:T.accentSub,fontWeight:600}}>{t.ic} {t.lb}</span>
            {tab==="detail"&&detailInst&&<><span>›</span><span style={{color:T.text,fontWeight:700}}>{detailInst.name}</span></>}
          </div>;
        })()}

        {tab === "workspace" && (() => {
          const bmInsts=bookmarks.map(id=>INSTITUTIONS.find(i=>i.id===id)).filter(Boolean);
          const noteIds=Object.keys(instNotes).filter(id=>instNotes[id]&&instNotes[id].trim());
          const noteInsts=noteIds.map(id=>INSTITUTIONS.find(i=>i.id===id)).filter(Boolean);
          const favTabObjs=favTabs.map(id=>tabs.find(t=>t.id===id)).filter(Boolean);
          const cmpInsts=compareCart.map(id=>INSTITUTIONS.find(i=>i.id===id)).filter(Boolean);
          const empty=bmInsts.length===0&&noteInsts.length===0&&favTabObjs.length===0&&cmpInsts.length===0&&myEvents.length===0&&savedJobs.length===0&&myPosts.length===0;
          return <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:10}}>
              <div>
                <div style={{fontSize:18,fontWeight:800,color:T.text,marginBottom:4}}>🗂️ 내 워크스페이스</div>
                <div style={{fontSize:11,color:T.textMuted}}>북마크·메모·즐겨찾기·비교함·환경설정을 한곳에서 관리합니다 · 백업 시 모든 설정이 포함됩니다</div>
              </div>
              <div style={{display:"flex",gap:8}}>
                <span onClick={exportWorkspace} style={{cursor:"pointer",fontSize:11,padding:"8px 14px",borderRadius:8,background:T.accent+"15",border:"1px solid "+T.accent+"33",color:T.accent,fontWeight:600,display:"flex",alignItems:"center",gap:5}}>⬇️ 백업</span>
                <label style={{cursor:"pointer",fontSize:11,padding:"8px 14px",borderRadius:8,background:T.card,border:"1px solid "+T.cardBorder,color:T.textSub,fontWeight:600,display:"flex",alignItems:"center",gap:5}}>⬆️ 복원
                  <input type="file" accept=".json,application/json" onChange={e=>{const f=e.target.files&&e.target.files[0];if(f)importWorkspace(f);e.target.value="";}} style={{display:"none"}}/>
                </label>
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:10}}>
              {[{l:"북마크 기관",v:bmInsts.length,ic:"🔖",c:"#EC4899"},{l:"메모",v:noteInsts.length,ic:"📝",c:"#7C3AED"},{l:"즐겨찾기 탭",v:favTabObjs.length,ic:"⭐",c:"#F59E0B"},{l:"비교함",v:cmpInsts.length,ic:"⚖️",c:"#3B82F6"}].map((s,i)=>(
                <P key={i} style={{textAlign:"center",padding:14}}>
                  <div style={{fontSize:22,marginBottom:4}}>{s.ic}</div>
                  <div style={{fontSize:24,fontWeight:900,color:s.c}}>{s.v}</div>
                  <div style={{fontSize:9,color:T.textMuted}}>{s.l}</div>
                </P>
              ))}
            </div>
            {empty&&<P style={{textAlign:"center",padding:"48px 24px"}}>
              <div style={{fontSize:48,marginBottom:16,opacity:0.5}}>🗂️</div>
              <div style={{fontSize:15,fontWeight:700,color:T.text,marginBottom:8}}>워크스페이스가 비어있습니다</div>
              <div style={{fontSize:12,color:T.textMuted,marginBottom:20,lineHeight:1.7}}>기관 상세 페이지에서 🔖 북마크와 📝 메모를 추가하거나,<br/>탭 메뉴에서 ☆ 즐겨찾기를 지정해보세요</div>
              <span onClick={()=>setTab("institutions")} style={{cursor:"pointer",fontSize:12,padding:"9px 20px",borderRadius:9,background:T.accent,color:"#fff",fontWeight:700}}>🏛️ 기관 둘러보기</span>
            </P>}
            {bmInsts.length>0&&<P ac="#EC4899">
              <div style={{fontSize:13,fontWeight:700,color:"#F9A8D4",marginBottom:10}}>🔖 북마크한 기관 ({bmInsts.length})</div>
              <div style={{display:"grid",gridTemplateColumns:gc("repeat(2,1fr)"),gap:8}}>
                {bmInsts.map(bi=>{const av=getAvg(bi);return <div key={bi.id} onClick={()=>goInst(bi)} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",borderRadius:9,background:T.panelBg,cursor:"pointer",border:"1px solid "+T.cardBorder}}>
                  <span style={{fontSize:20}}>{ORG_TYPES[bi.type]?.icon||"🏛️"}</span>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:12,fontWeight:600,color:T.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{bi.name}</div>
                    <div style={{fontSize:9,color:T.textMuted}}>{ORG_TYPES[bi.type]?.name} · {bi.region}{instNotes[bi.id]?" · 📝":""}</div>
                  </div>
                  <span style={{fontSize:15,fontWeight:800,color:av>=85?"#10B981":av>=70?"#F59E0B":"#EF4444"}}>{av}</span>
                  <span onClick={(e)=>{e.stopPropagation();toggleBookmark(bi.id,bi.name);}} style={{cursor:"pointer",fontSize:13,color:"#EC4899"}}>✕</span>
                </div>;})}
              </div>
            </P>}
            {noteInsts.length>0&&<P ac="#7C3AED">
              <div style={{fontSize:13,fontWeight:700,color:T.accentSub,marginBottom:10}}>📝 내 메모 ({noteInsts.length})</div>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {noteInsts.map(ni=><div key={ni.id} style={{padding:"10px 12px",borderRadius:9,background:T.panelBg,border:"1px solid "+T.cardBorder}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
                    <span style={{fontSize:15}}>{ORG_TYPES[ni.type]?.icon||"🏛️"}</span>
                    <span onClick={()=>goInst(ni)} style={{flex:1,fontSize:12,fontWeight:600,color:T.accentSub,cursor:"pointer"}}>{ni.name}</span>
                    <span onClick={()=>{saveNote(ni.id,"");toast("메모 삭제됨");}} style={{cursor:"pointer",fontSize:11,color:T.textMuted}}>🗑️</span>
                  </div>
                  <div style={{fontSize:11,color:T.textSub,lineHeight:1.6,whiteSpace:"pre-wrap",paddingLeft:23}}>{instNotes[ni.id]}</div>
                </div>)}
              </div>
            </P>}
            <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:12}}>
              {favTabObjs.length>0&&<P ac="#F59E0B">
                <div style={{fontSize:13,fontWeight:700,color:"#FCD34D",marginBottom:10}}>⭐ 즐겨찾기 탭 ({favTabObjs.length})</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                  {favTabObjs.map(ft=><span key={ft.id} onClick={()=>setTab(ft.id)} style={{cursor:"pointer",fontSize:11,padding:"7px 12px",borderRadius:8,background:T.panelBg,border:"1px solid "+T.cardBorder,color:T.text,fontWeight:500}}>{ft.ic} {ft.lb}</span>)}
                </div>
              </P>}
              {cmpInsts.length>0&&<P ac="#3B82F6">
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                  <span style={{fontSize:13,fontWeight:700,color:T.accentSub}}>⚖️ 비교함 ({cmpInsts.length})</span>
                  <span onClick={()=>setCompareOpen(true)} style={{cursor:"pointer",fontSize:10,padding:"4px 10px",borderRadius:6,background:T.accent+"20",color:T.accent,fontWeight:600}}>비교 보기 →</span>
                </div>
                <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                  {cmpInsts.map(ci=><span key={ci.id} style={{fontSize:11,padding:"7px 12px",borderRadius:8,background:T.panelBg,border:"1px solid "+T.cardBorder,color:T.text}}>{ORG_TYPES[ci.type]?.icon} {ci.name}</span>)}
                </div>
              </P>}
              {myEvents.length>0 && <P ac="#BE185D">
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                  <span style={{fontSize:13,fontWeight:700,color:"#F9A8D4"}}>🙋 신청한 행사 ({myEvents.length})</span>
                  <span onClick={()=>setTab("events")} style={{cursor:"pointer",fontSize:10,padding:"4px 10px",borderRadius:6,background:"rgba(190,24,93,0.15)",color:"#F9A8D4",fontWeight:600}}>행사 보기 →</span>
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:5}}>
                  {myEvents.map(ek=>{
                    const [ti,st]=ek.split("|");
                    const ev=EVENTS.find(e=>e.title===ti&&e.start===st);
                    return <div key={ek} style={{display:"flex",alignItems:"center",gap:8,padding:"7px 10px",borderRadius:8,background:T.panelBg,border:"1px solid "+T.cardBorder}}>
                      <span style={{fontSize:12}}>🎪</span>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:10,fontWeight:600,color:T.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{ti}</div>
                        <div style={{fontSize:8,color:T.textMuted}}>{st}{ev?" ~ "+ev.end+" · 📍 "+ev.venue:""}</div>
                      </div>
                      <span onClick={()=>toggleEvent(ek,ti)} style={{cursor:"pointer",fontSize:8,padding:"3px 8px",borderRadius:5,background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.25)",color:"#EF4444",fontWeight:600,whiteSpace:"nowrap"}}>취소</span>
                    </div>;
                  })}
                </div>
              </P>}
              {savedJobs.length>0 && <P ac="#F59E0B">
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                  <span style={{fontSize:13,fontWeight:700,color:"#FCD34D"}}>⭐ 스크랩 공고 ({savedJobs.length})</span>
                  <span onClick={()=>setTab("jobs")} style={{cursor:"pointer",fontSize:10,padding:"4px 10px",borderRadius:6,background:"rgba(245,158,11,0.15)",color:"#FCD34D",fontWeight:600}}>채용 보기 →</span>
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:5}}>
                  {savedJobs.map(j=>(
                    <div key={j.id} style={{display:"flex",alignItems:"center",gap:8,padding:"7px 10px",borderRadius:8,background:T.panelBg,border:"1px solid "+T.cardBorder}}>
                      <span style={{fontSize:12}}>💼</span>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:10,fontWeight:600,color:T.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{j.title}</div>
                        <div style={{fontSize:8,color:T.textMuted}}>{j.org} · 마감 {j.deadline} · {j.status}</div>
                      </div>
                      <span onClick={()=>toggleJob(j)} style={{cursor:"pointer",fontSize:8,padding:"3px 8px",borderRadius:5,background:"rgba(245,158,11,0.1)",border:"1px solid rgba(245,158,11,0.3)",color:"#F59E0B",fontWeight:600,whiteSpace:"nowrap"}}>해제</span>
                    </div>
                  ))}
                </div>
              </P>}
            </div>
          </div>;
        })()}

        {tab === "dashboard" && (
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{display:"grid",gridTemplateColumns:isMobile?"repeat(3,1fr)":"repeat(6,1fr)",gap:6}}>
              {[{l:"전체 기관",v:globalStats.n,u:"개",c:"#3B82F6",ic:"🏛️"},
                {l:"평균 점수",v:globalStats.avgAll,u:"점",c:globalStats.avgAll>=80?"#10B981":"#F59E0B",ic:"📊"},
                {l:"우수 기관(85+)",v:globalStats.top85,u:"개",c:"#10B981",ic:"🏆"},
                {l:"개선 필요(<70)",v:globalStats.weak70,u:"개",c:globalStats.weak70>10?"#EF4444":"#F59E0B",ic:"⚠️"},
                {l:"총 인력",v:fm(globalStats.totalStaff),u:"명",c:"#8B5CF6",ic:"👥"},
                {l:"총 예산",v:fm(globalStats.totalBudget),u:"억",c:"#0891B2",ic:"💰"}
              ].map((s,i)=><P key={i} style={{textAlign:"center",padding:10}} data-click="1" onClick={()=>setTab(i<4?"ranking":"stats")}>
                <div style={{fontSize:14}}>{s.ic}</div>
                <div style={{fontSize:18,fontWeight:900,color:s.c}}>{s.v}<span style={{fontSize:8}}>{s.u}</span></div>
                <div style={S.f7}>{s.l}</div>
              </P>)}
            </div>

            {/* ═══ AI 인사이트 + 6대 영역 시각화 ═══ */}
            {(()=>{
              const dims=[
                {l:"디지털화",k:"digital"},{l:"보존",k:"preservation"},{l:"접근",k:"access"},
                {l:"교육",k:"education"}
              ];
              const avg=(k)=>{const vals=INSTITUTIONS.map(i=>i[k]).filter(v=>typeof v==="number");return vals.length?Math.round(vals.reduce((a,b)=>a+b,0)/vals.length):70;};
              const radarData=[
                {l:"디지털화",v:globalStats.avgD},
                {l:"보존",v:globalStats.avgP},
                {l:"접근",v:globalStats.avgA},
                {l:"교육",v:globalStats.avgE},
                {l:"활용",v:Math.round((globalStats.avgD+globalStats.avgA)/2)},
                {l:"관리",v:Math.round((globalStats.avgP+globalStats.avgE)/2)}
              ];
              const best=radarData.reduce((a,b)=>a.v>b.v?a:b);
              const worst=radarData.reduce((a,b)=>a.v<b.v?a:b);
              const trend=[68,71,70,74,77,79,globalStats.avgAll];
              const insights=[
                {ic:"🏆",t:"최고 강점 영역",d:`'${best.l}'이 평균 ${best.v}점으로 가장 우수합니다`,c:"#10B981"},
                {ic:"⚡",t:"우선 개선 영역",d:`'${worst.l}'이 ${worst.v}점으로 집중 지원이 필요합니다`,c:"#EF4444"},
                {ic:"📈",t:"성장 추세",d:`최근 종합점수가 ${trend[0]}→${globalStats.avgAll}점으로 상승 중입니다`,c:"#3B82F6"},
                {ic:"🎯",t:"목표 달성률",d:`우수기관(85+) 비율 ${Math.round(globalStats.top85/globalStats.n*100)}% — 목표 50% 대비`,c:"#8B5CF6"}
              ];
              return <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"1.2fr 1fr 1fr",gap:14}}>
                <P ac="#7C3AED">
                  <div style={{fontSize:12,fontWeight:700,color:T.accentSub,marginBottom:4,display:"flex",alignItems:"center",gap:6}}>🤖 AI 자동 인사이트 <span style={{fontSize:8,padding:"1px 6px",borderRadius:8,background:"#7C3AED22",color:"#C4B5FD"}}>AUTO</span></div>
                  <div style={{fontSize:8,color:T.textMuted,marginBottom:10}}>30개 기관 데이터를 실시간 분석한 결과입니다</div>
                  <div style={{display:"flex",flexDirection:"column",gap:8}}>
                    {insights.map((ins,i)=><div key={i} style={{display:"flex",gap:10,padding:"9px 11px",borderRadius:9,background:T.panelBg,borderLeft:"3px solid "+ins.c}}>
                      <span style={{fontSize:18}}>{ins.ic}</span>
                      <div style={{flex:1}}>
                        <div style={{fontSize:10,fontWeight:700,color:ins.c}}>{ins.t}</div>
                        <div style={{fontSize:9,color:T.textSub,lineHeight:1.5,marginTop:1}}>{ins.d}</div>
                      </div>
                    </div>)}
                  </div>
                </P>
                <P ac="#3B82F6" style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
                  <div style={{fontSize:12,fontWeight:700,color:T.accentSub,marginBottom:8,alignSelf:"flex-start"}}>📡 6대 영역 종합 레이더</div>
                  <Radar data={radarData} size={210} color={T.accent}/>
                  <div style={{display:"flex",gap:10,marginTop:8,flexWrap:"wrap",justifyContent:"center"}}>
                    {radarData.map((d,i)=><span key={i} style={{fontSize:8,color:T.textSub}}>{d.l} <b style={{color:T.accent}}>{d.v}</b></span>)}
                  </div>
                </P>
                <P ac="#10B981">
                  <div style={{fontSize:12,fontWeight:700,color:T.accentSub,marginBottom:12}}>📊 핵심 지표</div>
                  <div style={{display:"flex",justifyContent:"space-around",marginBottom:14}}>
                    <div style={{textAlign:"center"}}><Donut value={globalStats.avgAll} size={80} color="#10B981" label="평균"/><div style={{fontSize:8,color:T.textMuted,marginTop:4}}>종합점수</div></div>
                    <div style={{textAlign:"center"}}><Donut value={Math.round(globalStats.top85/globalStats.n*100)} size={80} color="#3B82F6" label="%"/><div style={{fontSize:8,color:T.textMuted,marginTop:4}}>우수기관</div></div>
                  </div>
                  <div style={{borderTop:"1px solid "+T.cardBorder,paddingTop:10}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                      <span style={{fontSize:9,color:T.textSub}}>종합점수 추이</span>
                      <span style={{fontSize:9,color:"#10B981",fontWeight:700}}>↑ +{globalStats.avgAll-trend[0]}점</span>
                    </div>
                    <Spark data={trend} w={230} ht={40} color="#10B981"/>
                    <div style={{display:"flex",justifyContent:"space-between",fontSize:7,color:T.textMuted,marginTop:2}}><span>6개월 전</span><span>현재</span></div>
                  </div>
                </P>
              </div>;
            })()}

            <div style={{display:"grid",gridTemplateColumns:gc("repeat(9,1fr)"),gap:8}}>
              {Object.entries(ORG_TYPES).map(([k, v]) => {
                const cnt = INSTITUTIONS.filter(i => i.type === k).length;
                return (
                  <P key={k} ac={v.color} style={{cursor:"pointer",padding:12}} onClick={() => { setTF(k); setTab("institutions"); }}>
                    <div style={{fontSize:14,marginBottom:2}}>{v.icon}</div>
                    <div style={{fontSize:8,color:"#4B5563",lineHeight:1.3}}>{v.name}</div>
                    <div style={{fontSize:20,fontWeight:800,color:v.color}}>{cnt}</div>
                    <div style={{display:"flex",gap:2,marginTop:4,justifyContent:"center"}}>
                      <span onClick={e=>{e.stopPropagation();setTF(k);setTab("history");}} style={{fontSize:7,padding:"1px 4px",borderRadius:8,background:"rgba(8,145,178,0.08)",color:"#0891B2",cursor:"pointer"}}>📜</span>
                      <span onClick={e=>{e.stopPropagation();setTF(k);setTab("orgchart");}} style={{fontSize:7,padding:"1px 4px",borderRadius:8,background:"rgba(124,58,237,0.08)",color:"#7C3AED",cursor:"pointer"}}>🏢</span>
                      <span onClick={e=>{e.stopPropagation();setTF(k);setTab("collection");}} style={{fontSize:7,padding:"1px 4px",borderRadius:8,background:"rgba(245,158,11,0.08)",color:"#F59E0B",cursor:"pointer"}}>📦</span>
                      <span onClick={e=>{e.stopPropagation();setTF(k);setTab("diagnosis");}} style={{fontSize:7,padding:"1px 4px",borderRadius:8,background:"rgba(59,130,246,0.08)",color:"#3B82F6",cursor:"pointer"}}>🧠</span>
                    </div>
                  </P>
                );
              })}
            </div>
            <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:14}}>
              <P>
                <div style={{fontSize:12,fontWeight:600,color:T.accentSub,marginBottom:12}}>📊 종합점수 TOP 15</div>
                {globalStats.sorted.slice(0, 15).map((inst, i) => renderTopItem(inst, i))}
              </P>
              <P>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:12}}>
                  <span style={{fontSize:12,fontWeight:600,color:T.accentSub}}>📡 실시간 에이전트</span>
                  <span style={{fontSize:9,color:"#10B981"}}>● LIVE</span>
                </div>
                <div style={{maxHeight:280,overflowY:"auto"}}>
                  {msgs.slice(-10).map(m => renderMsg(m))}
                  <div ref={mRef} />
                </div>
                <div style={{marginTop:8,display:"flex",gap:4}}>
                  <input id="agent-ai-q" placeholder="에이전트에게 질문..." onKeyDown={async(e)=>{
                    if(e.key!=="Enter")return;const v=e.target.value.trim();if(!v)return;e.target.value="";
                    setMsgs(p=>[...p.slice(-40),{a:"USER",f:"USER",t:"AI",m:"💬 "+v,id:Date.now(),ts:new Date().toLocaleTimeString("ko-KR")}]);
                    const r=await AI.ask("KAMP 에이전트 시스템 AI입니다. 전국 공공기관을 관리하는 27개 수집 에이전트를 운영합니다. 1~2문장으로 답하세요.",v+"\n전체평균:"+globalStats.avgAll,{maxTokens:200});
                    if(r)setMsgs(p=>[...p.slice(-40),{a:"AI",f:"AI",t:"USER",m:"🤖 "+r,id:Date.now(),ts:new Date().toLocaleTimeString("ko-KR")}]);
                  }} style={{flex:1,background:"rgba(15,23,42,0.8)",border:"1px solid rgba(59,130,246,0.2)",borderRadius:6,padding:"5px 8px",color:T.text,fontSize:9,outline:"none"}}/>
                </div>
              </P>
            </div>

            {/* AI 활동 기록 (Persistent Storage) */}
            <P ac="#8B5CF6" style={{padding:12}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
                <span style={{fontSize:11,fontWeight:700,color:"#C4B5FD"}}>🧠 AI 활동 기록</span>
                <button onClick={async()=>{
                  const keys=await STORE.list("diag:");
                  const rKeys=await STORE.list("report:");
                  const items=[];
                  for(const k of [...keys,...rKeys].slice(-8)){const v=await STORE.get(k);if(v)items.push({...v,type:k.startsWith("diag")?"진단":"보고서"});}
                  setAiLogItems(items);
                }} style={{padding:"3px 8px",borderRadius:6,border:"1px solid rgba(139,92,246,0.3)",background:"transparent",color:"#A78BFA",fontSize:8,cursor:"pointer"}}>이력 조회</button>
              </div>
              {aiLogItems.length>0?aiLogItems.map((it,i)=><div key={i} style={{margin:"2px 0",fontSize:8,color:T.textSub}}>{it.type} · {it.name||"?"} · {it.ts||""}{it.ai?" — "+String(it.ai).substring(0,40):""}</div>):<div style={{fontSize:8,color:T.textDim}}>AI 진단/보고서 이력을 조회할 수 있습니다.</div>}
            </P>
            <P ac="#F59E0B">
              <div style={{fontSize:12,fontWeight:700,color:"#FCD34D",marginBottom:8}}>📢 최근 알림</div>
              <div style={{display:"flex",flexDirection:"column",gap:4}}>
                {[
                  ...BOARD_POSTS.slice(0,3).map(p=>({ic:"💬",t:p.title,d:p.date,c:"#7C3AED",tab:"board",sub:fI(p.from)?.name})),
                  ...DEADLINES.filter(d=>{const dd=new Date(d.date);const now=new Date();return (dd-now)/(864e5)<=60&&dd>=now;}).slice(0,3).map(d=>({ic:"⏰",t:d.title,d:d.date,c:"#EF4444",tab:"deadline",sub:d.status})),
                  ...EVENTS.slice(0,2).map(e=>({ic:"🎪",t:e.title,d:e.date,c:"#0891B2",tab:"events",sub:e.host}))
                ].sort((a,b)=>(b.d||"").localeCompare(a.d)).slice(0,6).map((a,i)=>(
                  <div key={i} data-click="1" onClick={()=>setTab(a.tab)} style={{display:"flex",alignItems:"center",gap:8,padding:"5px 8px",borderRadius:6,background:T.panelBg,cursor:"pointer"}}>
                    <span style={{fontSize:12}}>{a.ic}</span>
                    <div style={{flex:1}}>
                      <div style={{fontSize:9,fontWeight:600,color:(T.id==="light")?"#475569":T.text}}>{a.t}</div>
                      <div style={S.f7}>{a.sub} · {a.d}</div>
                    </div>
                    <span style={{fontSize:7,padding:"1px 5px",borderRadius:4,background:a.c+"12",color:a.c}}>→</span>
                  </div>
                ))}
              </div>
            </P>
            <P ac="#6366F1">
              <div style={{fontSize:12,fontWeight:700,color:"#A5B4FC",marginBottom:8}}>🚀 플랫폼 퀵 액세스</div>
              <div style={{display:"grid",gridTemplateColumns:gc("repeat(3,1fr)"),gap:4}}>
                {[
                  {ic:"🎬",lb:"콘텐츠 스튜디오",sub:"AI기획 200건·템플릿 100종",tab:"studio",c:"#EF4444"},
                  {ic:"💼",lb:"채용·입시 정보",sub:"채용53·자격35·대학원48",tab:"jobs",c:"#F59E0B"},
                  {ic:"📜",lb:"기록관리 발전사",sub:"6개 시대 38개 이정표",tab:"rmHistory",c:"#8B5CF6"},
                  {ic:"🤖",lb:"AI 에이전트",sub:"협력6종+수집27종",tab:"agents",c:"#0891B2"},
                  {ic:"🇰🇷",lb:"글로벌 쇼케이스",sub:"VIP 브리핑 4대 강점",tab:"briefing",c:"#059669"},
                  {ic:"📖",lb:"플랫폼 가이드",sub:"36개 메뉴 완전 가이드",tab:"guide",c:"#6366F1"}].map((q,i)=><div key={i} onClick={()=>setTab(q.tab)} style={{padding:8,borderRadius:8,background:q.c+"08",border:"1px solid "+q.c+"20",cursor:"pointer",textAlign:"center"}}>
                  <div style={{fontSize:16}}>{q.ic}</div>
                  <div style={{fontSize:9,fontWeight:700,color:q.c,marginTop:2}}>{q.lb}</div>
                  <div style={{fontSize:7,color:T.textMuted}}>{q.sub}</div>
                </div>)}
              </div>
            </P>

            <AIQ title="AI 인사이트" placeholder="예: 전체 기관의 역량 트렌드를 요약해줘" systemPrompt="KAMP 총괄 분석가입니다. 한국 공공기록관리 기관 데이터를 기반으로 인사이트, 트렌드, 정책 제안을 3~5문장으로 간결하게 분석하세요." contextFn={()=>"총 "+INSTITUTIONS.length+"개 기관, 평균 "+globalStats.avgAll+"점, 우수(85+) "+globalStats.top85+"개, 개선필요(<70) "+globalStats.weak70+"개"}/>

            <NavLinks current="dashboard" />
            <div onClick={()=>setTab("guide")} style={{padding:12,borderRadius:12,background:"linear-gradient(135deg,rgba(99,102,241,0.12),rgba(236,72,153,0.08))",border:"1px solid rgba(99,102,241,0.2)",cursor:"pointer",display:"flex",alignItems:"center",gap:10,marginTop:4}}>
              <div style={{fontSize:24}}>📖</div>
              <div style={{flex:1}}>
                <div style={{fontSize:11,fontWeight:700,color:"#A5B4FC"}}>처음 방문하셨나요? 플랫폼 가이드를 확인하세요!</div>
                <div style={{fontSize:8,color:T.textMuted,marginTop:2}}>36개 메뉴 소개 · 6가지 활용 사례 · 메뉴 연결 지도 · 목적별 추천 경로</div>
              </div>
              <span style={{fontSize:9,color:"#6366F1",fontWeight:600}}>가이드 보기 →</span>
            </div>
          </div>
        )}

        {tab === "institutions" && (
          <div style={S.col}>
            <div style={{display:"flex",gap:6,flexWrap:"wrap",alignItems:"center"}}>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 검색..."
                style={{background:"rgba(15,23,42,0.8)",border:"1px solid "+T.cardBorder,borderRadius:7,padding:"6px 10px",color:T.text,fontSize:11,outline:"none",width:160}} />
              <select value={tF} onChange={e => setTF(e.target.value)}
                style={{background:"rgba(15,23,42,0.8)",border:"1px solid "+T.cardBorder,borderRadius:7,padding:"6px 8px",color:T.text,fontSize:10,outline:"none"}}>
                <option value="전체">전체 유형</option>
                {Object.entries(ORG_TYPES).map(([k,v]) => (
                  <option key={k} value={k}>{v.icon} {v.name}</option>
                ))}
              </select>
              <select value={rF} onChange={e => setRF(e.target.value)}
                style={{background:"rgba(15,23,42,0.8)",border:"1px solid "+T.cardBorder,borderRadius:7,padding:"6px 8px",color:T.text,fontSize:10,outline:"none"}}>
                {REGIONS.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <span style={{fontSize:10,color:"#4B5563"}}>{filtered.length}개 기관</span>
              <select value={sortBy} onChange={e=>setSortBy(e.target.value)} style={{background:"rgba(15,23,42,0.8)",border:"1px solid "+T.cardBorder,borderRadius:7,padding:"6px 8px",color:T.text,fontSize:10,outline:"none"}}>
                <option value="score">종합점수순</option>
                <option value="name">이름순</option>
                <option value="est">설립순</option>
                <option value="staff">직원순</option>
                <option value="budget">예산순</option>
              </select>
              {filtered.length > 0 ? <span onClick={()=>{
                try{
                  const sorted=[...filtered].sort((a,b)=>{if(sortBy==="name")return (a.name||"").localeCompare(b.name);if(sortBy==="est")return a.est-b.est;if(sortBy==="staff")return b.staff-a.staff;if(sortBy==="budget")return b.budget-a.budget;return getAvg(b)-getAvg(a);});
                  const head=["기관명","유형","지역","종합점수","디지털화","보존관리","접근성","교육","소장량","직원","예산(억)","설립연도"];
                  const lines=[head.join(",")];
                  sorted.forEach(i=>{lines.push([i.name,ORG_TYPES[i.type]?.name||i.type,i.region,getAvg(i),i.digital,i.preservation,i.access,i.education,String(i.holdings).replace(/,/g,""),i.staff,i.budget,i.est].map(csvCell).join(","));});
                  const csv="\uFEFF"+lines.join("\n");
                  const blob=new Blob([csv],{type:"text/csv;charset=utf-8"});
                  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`KAMP_기관목록_${new Date().toISOString().slice(0,10)}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
                  toast(`${sorted.length}개 기관을 CSV로 내보냈습니다`,"success");
                }catch(e){toast("내보내기에 실패했습니다","error");}
              }} style={{cursor:"pointer",fontSize:10,padding:"6px 11px",borderRadius:7,background:T.accent+"15",border:"1px solid "+T.accent+"33",color:T.accent,fontWeight:600}}>⬇️ CSV</span> : null}
            </div>
            <div style={{display:"grid",gridTemplateColumns:gc("repeat(auto-fill,minmax(290px,1fr))"),gap:10}}>
              {[...filtered].sort((a,b)=>{
                if(sortBy==="name") return (a.name||"").localeCompare(b.name);
                if(sortBy==="est") return a.est-b.est;
                if(sortBy==="staff") return b.staff-a.staff;
                if(sortBy==="budget") return b.budget-a.budget;
                return getAvg(b)-getAvg(a);
              }).map(inst => renderOrgCard(inst))}
              {filtered.length===0 && <div style={{gridColumn:"1/-1",textAlign:"center",padding:"40px 24px"}}>
                <div style={{fontSize:42,marginBottom:12,opacity:0.6}}>🔍</div>
                <div style={{fontSize:14,fontWeight:700,color:T.text,marginBottom:6}}>검색 결과가 없습니다</div>
                <div style={{fontSize:11,color:T.textMuted,marginBottom:16}}>{search?`'${search}'에 대한 기관을 찾지 못했습니다`:"필터 조건에 맞는 기관이 없습니다"}</div>
                <div style={{display:"flex",gap:8,justifyContent:"center",flexWrap:"wrap"}}>
                  <span onClick={()=>{setSearch("");setRF("전체");}} style={{cursor:"pointer",fontSize:11,padding:"7px 16px",borderRadius:8,background:T.accent+"15",border:"1px solid "+T.accent+"33",color:T.accent,fontWeight:600}}>↺ 필터 초기화</span>
                  <span onClick={()=>setTab("ranking")} style={{cursor:"pointer",fontSize:11,padding:"7px 16px",borderRadius:8,background:T.card,border:"1px solid "+T.cardBorder,color:T.textSub,fontWeight:600}}>🏅 전체 순위 보기</span>
                </div>
              </div>}
            </div>
            <RL items={[{ic:"🔍",lb:"기관상세",t:"detail"},{ic:"📊",lb:"총괄현황",t:"dashboard"},{ic:"🏅",lb:"랭킹",t:"ranking"},{ic:"🗺️",lb:"전국지도",t:"map"},{ic:"🧠",lb:"AI진단",t:"diagnosis"}]} c="#B91C1C" setTab={setTab} />
            <AIQ title="AI 기관 추천" placeholder="예: 디지털 전환이 우수한 기관을 추천해줘" systemPrompt="한국 공공기록관리 기관 추천 전문가입니다. 조건에 맞는 기관을 추천하고 그 이유를 3~5문장으로 설명하세요." contextFn={()=>"총 "+INSTITUTIONS.length+"개 기관, 평균 "+globalStats.avgAll+"점"}/>
            <NavLinks current="institutions" />
          </div>
        )}

        {tab === "detail" && detailInst && (() => {
          const sel = detailInst;
          const tp = ORG_TYPES[sel.type];
          const cols = COLLABS.filter(c => c.from === sel.id || c.to === sel.id);
          const sp = SPECIALTIES[sel.id] || {};
          const hasColl = !!COLLECTIONS[sel.id];
          return (
            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                <button onClick={() => setTab("institutions")} style={{background:"rgba(59,130,246,0.1)",border:"1px solid rgba(59,130,246,0.2)",color:T.accentSub,padding:"6px 12px",borderRadius:6,cursor:"pointer",fontSize:10}}>← 기관목록</button>
                <button onClick={() => { setReportTarget(sel.id); setTab("report"); }} style={{background:"rgba(16,185,129,0.1)",border:"1px solid rgba(16,185,129,0.2)",color:"#6EE7B7",padding:"6px 12px",borderRadius:6,cursor:"pointer",fontSize:10}}>📑 보고서</button>
                <button onClick={() => { setDT(sel.id); setTab("diagnosis"); }} style={{background:"rgba(139,92,246,0.1)",border:"1px solid rgba(139,92,246,0.2)",color:"#C4B5FD",padding:"6px 12px",borderRadius:6,cursor:"pointer",fontSize:10}}>🧠 AI진단</button>
                <button onClick={() => { setCmpA(sel.id); setTab("compare"); }} style={{background:"rgba(245,158,11,0.1)",border:"1px solid rgba(245,158,11,0.2)",color:"#FCD34D",padding:"6px 12px",borderRadius:6,cursor:"pointer",fontSize:10}}>📊 비교</button>
                <button onClick={() => toggleCompare(sel.id,sel.name)} style={{background:compareCart.includes(sel.id)?"rgba(245,158,11,0.2)":"rgba(245,158,11,0.06)",border:"1px solid rgba(245,158,11,0.2)",color:"#FCD34D",padding:"6px 12px",borderRadius:6,cursor:"pointer",fontSize:10}}>{compareCart.includes(sel.id)?"⚖️ 비교함에 담김":"⚖️ 비교함 추가"}</button>
                <button onClick={() => toggleBookmark(sel.id,sel.name)} style={{background:bookmarks.includes(sel.id)?"rgba(236,72,153,0.18)":"rgba(236,72,153,0.06)",border:"1px solid rgba(236,72,153,0.25)",color:"#F9A8D4",padding:"6px 12px",borderRadius:6,cursor:"pointer",fontSize:10}}>{bookmarks.includes(sel.id)?"🔖 북마크됨":"🔖 북마크"}</button>
              </div>
              <P ac={tp?.color}>
                <div style={{display:"flex",alignItems:"center",gap:14}}>
                  <div style={{width:54,height:54,borderRadius:14,background:(tp?.color || "#333") + "12",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28}}>{tp?.icon}</div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:20,fontWeight:800}}>{sel.name}</div>
                    <div style={{fontSize:11,color:T.textMuted}}>{sel.desc}</div>
                    <div style={{display:"flex",gap:6,marginTop:6,flexWrap:"wrap"}}>
                      <B c={tp?.color}>{tp?.name}</B>
                      <B c="#64748B">{sel.region}</B>
                      <B c={sC(sel.status)}>{sL(sel.status)}</B>
                      {sp?.badge && <B c="#F59E0B">{sp.badge}</B>}
                      {hasColl && <B c="#0891B2">📦 소장품 보유</B>}
                    </div>
                  </div>
                  <div style={{textAlign:"center",background:(tp?.color || "#333") + "10",padding:"12px 18px",borderRadius:10}}>
                    <div style={{fontSize:30,fontWeight:800,color:tp?.color}}>{getAvg(sel)}</div>
                    <div style={{fontSize:8,color:T.textDim}}>종합</div>
                  </div>
                </div>
                <div style={{display:"flex",gap:4,marginTop:10,flexWrap:"wrap"}}>
                  <span onClick={()=>goHistory(sel)} style={{fontSize:9,padding:"3px 10px",borderRadius:10,background:"rgba(8,145,178,0.08)",color:"#0891B2",cursor:"pointer",border:"1px solid rgba(8,145,178,0.15)"}}>📜 연혁 보기</span>
                  <span onClick={()=>goOrg(sel)} style={{fontSize:9,padding:"3px 10px",borderRadius:10,background:"rgba(124,58,237,0.08)",color:"#7C3AED",cursor:"pointer",border:"1px solid rgba(124,58,237,0.15)"}}>🏢 조직도 보기</span>
                  <span onClick={()=>goColl(sel)} style={{fontSize:9,padding:"3px 10px",borderRadius:10,background:"rgba(245,158,11,0.08)",color:"#F59E0B",cursor:"pointer",border:"1px solid rgba(245,158,11,0.15)"}}>📦 소장품</span>
                  <span onClick={()=>{setSearch(sel.name);setTab("events");}} style={{fontSize:9,padding:"3px 10px",borderRadius:10,background:"rgba(190,24,93,0.08)",color:"#BE185D",cursor:"pointer",border:"1px solid rgba(190,24,93,0.15)"}}>🎪 전시·행사</span>
                  <span onClick={()=>{setSearch("");setTab("news");}} style={{fontSize:9,padding:"3px 10px",borderRadius:10,background:"rgba(8,145,178,0.08)",color:"#0891B2",cursor:"pointer",border:"1px solid rgba(8,145,178,0.15)"}}>📰 뉴스</span>
                  <span onClick={()=>goDiag(sel)} style={{fontSize:9,padding:"3px 10px",borderRadius:10,background:"rgba(59,130,246,0.08)",color:"#3B82F6",cursor:"pointer",border:"1px solid rgba(59,130,246,0.15)"}}>🧠 AI진단</span>
                  <span onClick={()=>goCollab(sel)} style={{fontSize:9,padding:"3px 10px",borderRadius:10,background:"rgba(16,185,129,0.08)",color:"#10B981",cursor:"pointer",border:"1px solid rgba(16,185,129,0.15)"}}>🔗 협력현황</span>
                </div>
              </P>
              <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:10}}>
                {[{ l: "소장", v: sel.holdings, i: "📦" }, { l: "직원", v: fm(sel.staff) + "명", i: "👥" }, { l: "방문자", v: fm(sel.visitors) + "명", i: "🚶" }, { l: "예산", v: fm(sel.budget) + "억원", i: "💰" }].map((s, idx) => (
                  <P key={idx} style={{padding:12}}>
                    <div style={{fontSize:16}}>{s.i}</div>
                    <div style={{fontSize:8,color:T.textDim}}>{s.l}</div>
                    <div style={{fontSize:14,fontWeight:700}}>{s.v}</div>
                  </P>
                ))}
              </div>
              <div style={{display:"grid",gridTemplateColumns:gc("220px 1fr"),gap:12,alignItems:"center"}}>
                <P style={{padding:10,display:"flex",flexDirection:"column",alignItems:"center"}}>
                  <div style={{fontSize:10,fontWeight:700,color:T.accentSub,marginBottom:4,alignSelf:"flex-start"}}>📡 역량 레이더</div>
                  <Radar data={[
                    {l:"디지털화",v:sel.digital},
                    {l:"보존",v:sel.preservation},
                    {l:"접근",v:sel.access},
                    {l:"교육",v:sel.education},
                    {l:"활용",v:Math.round((sel.digital+sel.access)/2)},
                    {l:"관리",v:Math.round((sel.preservation+sel.education)/2)}
                  ]} size={190} color={tp?.color||"#3B82F6"}/>
                  <div style={{display:"flex",justifyContent:"center",gap:8,marginTop:4}}>
                    <span style={{fontSize:7,color:tp?.color}}>■ {sel.name}</span>
                  </div>
                </P>
                <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:8}}>
                  {[{ l: "디지털화", v: sel.digital, c: "#0891B2" }, { l: "보존", v: sel.preservation, c: "#10B981" }, { l: "접근성", v: sel.access, c: "#F59E0B" }, { l: "교육", v: sel.education, c: "#7C3AED" }].map(s => (
                    <P key={s.l} style={{padding:10}}>
                      <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                        <span style={{fontSize:9,color:T.textMuted}}>{s.l}</span>
                        <span style={{fontSize:14,fontWeight:800,color:s.c}}>{s.v} <span style={{fontSize:8,fontWeight:400,color:s.v>=({디지털화:globalStats.avgD,보존:globalStats.avgP,접근성:globalStats.avgA,교육:globalStats.avgE}[s.l])?"#10B981":"#EF4444"}}>{s.v>=({디지털화:globalStats.avgD,보존:globalStats.avgP,접근성:globalStats.avgA,교육:globalStats.avgE}[s.l])?"▲":"▼"}</span></span>
                      </div>
                      <Bar v={s.v} c={s.c} ht={5} />
                      <div style={{fontSize:7,color:T.textDim,marginTop:2,textAlign:"right"}}>전체평균 {({디지털화:globalStats.avgD,보존:globalStats.avgP,접근성:globalStats.avgA,교육:globalStats.avgE}[s.l])}</div>
                    </P>
                  ))}
                </div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:12}}>
                <P ac="#10B981">
                  <div style={{fontSize:12,fontWeight:600,color:"#10B981",marginBottom:8}}>💪 강점</div>
                  {sel.strengths.map((s, i) => (
                    <div key={i} style={{padding:"4px 6px",marginBottom:2,borderRadius:4,background:"rgba(16,185,129,0.05)",fontSize:10,color:T.textSub}}>✅ {s}</div>
                  ))}
                </P>
                <P ac="#EF4444">
                  <div style={{fontSize:12,fontWeight:600,color:"#EF4444",marginBottom:8}}>⚠️ 과제 & 프로젝트</div>
                  {sel.issues.map((s, i) => (
                    <div key={i} style={{fontSize:10,color:T.textSub,marginBottom:2}}>⚡ {s}</div>
                  ))}
                  <div style={{marginTop:6}}>
                    {sel.projects.map((p, i) => (
                      <div key={i} style={{fontSize:10,color:"#4B5563"}}>▸ {p}</div>
                    ))}
                  </div>
                </P>
              </div>
              {/* ═══ 개인 메모 ═══ */}
              <P ac="#7C3AED">
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                  <div style={{fontSize:12,fontWeight:600,color:T.accentSub}}>📝 내 메모 <span style={{fontSize:8,color:T.textMuted,fontWeight:400}}>(이 기기에만 저장)</span></div>
                  {instNotes[sel.id]&&<span style={{fontSize:8,color:"#10B981"}}>● 저장됨</span>}
                </div>
                <textarea value={instNotes[sel.id]||""} onChange={e=>saveNote(sel.id,e.target.value)} placeholder="이 기관에 대한 메모를 남겨보세요. 자동 저장됩니다..." rows={3} style={{width:"100%",background:T.panelBg,border:"1px solid "+T.cardBorder,borderRadius:8,padding:"10px 12px",fontSize:11,color:T.text,outline:"none",fontFamily:"inherit",resize:"vertical",lineHeight:1.6}}/>
              </P>
              <div style={{display:"grid",gridTemplateColumns:hasColl ? "1fr 1fr" :"1fr",gap:12}}>
                {hasColl && (
                  <P ac="#0891B2">
                    <div style={{fontSize:12,fontWeight:600,color:"#0891B2",marginBottom:8}}>📦 소장품·컬렉션</div>
                    <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:4}}>
                      {COLLECTIONS[sel.id].categories.map((cat, ci) => (
                        <div key={ci} style={{padding:"4px 6px",borderRadius:5,background:T.panelBg,fontSize:9}}>
                          <span>{cat.icon} {cat.name}</span>
                          <div style={{fontWeight:700,color:T.text,fontSize:11}}>{cat.count}</div>
                          <div style={{fontSize:7,color:"#4B5563"}}>{cat.note}</div>
                        </div>
                      ))}
                    </div>
                    {COLLECTIONS[sel.id].highlights && (
                      <div style={{marginTop:6,borderTop:"1px solid "+T.cardBorder,paddingTop:4}}>
                        <div style={{fontSize:8,color:T.textSub,marginBottom:2}}>🏆 주요 컬렉션</div>
                        {COLLECTIONS[sel.id].highlights.map((_hm, hi) => (
                          <div key={hi} style={{fontSize:8,color:T.textMuted,marginBottom:1}}>• {h}</div>
                        ))}
                      </div>
                    )}
                    <span onClick={()=>goColl(sel)} style={{display:"inline-block",marginTop:6,fontSize:8,padding:"2px 8px",borderRadius:8,background:"rgba(8,145,178,0.08)",color:"#0891B2",cursor:"pointer",border:"1px solid rgba(8,145,178,0.15)"}}>전체 비교 →</span>
                  </P>
                )}
                <P ac="#F59E0B">
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                    <span style={{fontSize:12,fontWeight:600,color:"#F59E0B"}}>🎯 특화 분야 6축</span>
                    {sp?.badge && <B c="#F59E0B">{sp.badge}</B>}
                  </div>
                  {(() => {
                    const axes = [
                      {k:"records",l:"📄 기록관리",c:"#EF4444"},{k:"preservation",l:"🛡️ 보존복원",c:"#F59E0B"},
                      {k:"digital",l:"💻 디지털혁신",c:"#0891B2"},{k:"education",l:"🎓 교육문화",c:"#7C3AED"},
                      {k:"research",l:"🔬 연구학술",c:"#3B82F6"},{k:"service",l:"🌐 대중서비스",c:"#10B981"}];
                    const vals = axes.map(ax => ({ ...ax, v: sp[ax.k] || 50 }));
                    const maxV = vals.reduce((a, b) => b.v > a.v ? b : a);
                    const sameType = INSTITUTIONS.filter(i => i.type === sel.type && i.id !== sel.id);
                    const typeAvg = {};
                    axes.forEach(ax => {
                      typeAvg[ax.k] = sameType.length > 0
                        ? Math.round(sameType.reduce((s, i) => s + (SPECIALTIES[i.id]?.[ax.k] || 50), 0) / sameType.length) : 50;
                    });
                    return (
                      <div>
                        {vals.map(v => {
                          const diff = v.v - (typeAvg[v.k] || 50);
                          const isMax = v.k === maxV.k;
                          return (
                            <div key={v.k} style={{marginBottom:6}}>
                              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:2}}>
                                <span style={{fontSize:9,color:isMax ? v.c :"#94A3B8",fontWeight:isMax ? 700 :400}}>{v.l} {isMax && "⭐"}</span>
                                <div style={{display:"flex",gap:4,alignItems:"center"}}>
                                  <span style={{fontSize:11,fontWeight:800,color:v.c}}>{v.v}</span>
                                  <span style={{fontSize:8,color:diff > 0 ? "#10B981" :diff < 0 ? "#EF4444" :"#4B5563"}}>
                                    {diff > 0 ? "▲" : diff < 0 ? "▼" : "—"}{Math.abs(diff)}
                                  </span>
                                </div>
                              </div>
                              <div style={{position:"relative",height:6,background:T.card,borderRadius:3}}>
                                <div style={{width:v.v + "%",height:"100%",borderRadius:3,background:isMax ? v.c :v.c + "55"}} />
                                <div style={{position:"absolute",left:typeAvg[v.k] + "%",top:-1,width:1,height:8,background:"#fff3"}} />
                              </div>
                            </div>
                          );
                        })}
                        <div style={{marginTop:6,fontSize:8,color:T.textMuted,borderTop:"1px solid "+T.cardBorder,paddingTop:4}}>
                          💡 <strong style={{color:maxV.c}}>{maxV.l.replace(/[^가-힣a-zA-Z]/g,"")}</strong> 분야 최강({maxV.v}점), 동일유형 대비 {vals.filter(v => v.v > (typeAvg[v.k]||50)).length}개 영역 우위
                        </div>
                      </div>
                    );
                  })()}
                </P>
              </div>
              {cols.length > 0 && (
                <P>
                  <div style={{fontSize:12,fontWeight:600,color:T.accentSub,marginBottom:8}}>🔗 협력 현황 ({cols.length}건)</div>
                  {cols.slice(0, 5).map((c, i) => {
                    const ag = AGENT_TYPES[c.agent];
                    const other = fI(c.from === sel.id ? c.to : c.from);
                    return (
                      <div key={i} style={{display:"flex",alignItems:"center",gap:6,marginBottom:4,padding:"4px 6px",borderRadius:5,background:T.panelBg}}>
                        <span style={{fontSize:11}}>{ag?.icon}</span>
                        <span onClick={()=>other&&goInst(other)} style={{fontSize:10,color:(T.id==="light")?"#475569":T.text,cursor:"pointer",textDecoration:"underline",textDecorationColor:"#334155"}}>{other?.name}</span>
                        <div style={{flex:1}}><Bar v={c.s} c={ag?.color} ht={3} /></div>
                        <span style={{fontSize:10,fontWeight:700,color:c.s >= 85 ? "#10B981" :c.s >= 70 ? "#3B82F6" :"#F59E0B"}}>{c.s}%</span>
                      </div>
                    );
                  })}
                  {cols.length > 5 && <span onClick={()=>goCollab(sel)} style={{fontSize:8,color:"#3B82F6",cursor:"pointer"}}>+{cols.length-5}건 더보기 →</span>}
                </P>
              )}
              <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:12}}>
                <P ac="#7C3AED">
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                    <span style={{fontSize:12,fontWeight:600,color:"#C4B5FD"}}>🏢 조직도</span>
                    {!!REAL_ORG[sel.id] && <B c="#10B981">실제 데이터</B>}
                    <span onClick={()=>goOrg(sel)} style={{fontSize:8,color:"#7C3AED",cursor:"pointer"}}>전체보기 →</span>
                  </div>
                  {(()=>{
                    const org = genOrgChart(sel);
                    const totalP = org.children.reduce((s,c)=>s+c.people,0);
                    return (
                      <div>
                        <div style={{textAlign:"center",marginBottom:8}}>
                          <div style={{display:"inline-block",padding:"3px 12px",borderRadius:6,background:tp?.color+"10",border:"1.5px solid "+tp?.color+"33"}}>
                            <span style={{fontSize:10,fontWeight:700,color:tp?.color}}>👤 {org.name}</span>
                          </div>
                          <div style={{width:1.5,height:6,background:tp?.color+"33",margin:"0 auto"}}/>
                        </div>
                        <div style={{display:"grid",gridTemplateColumns:gc("repeat(")+Math.min(org.children.length,3)+",1fr)",gap:3}}>
                          {org.children.map((dept,di)=>{
                            const pct = totalP>0 ? Math.round((dept.people/totalP)*100) : 0;
                            return (
                              <div key={di} style={{padding:4,borderRadius:4,background:T.panelBg,border:"1px solid "+tp?.color+"11",textAlign:"center"}}>
                                <div style={{fontSize:8,fontWeight:600,color:(T.id==="light")?"#475569":T.text,marginBottom:1}}>{dept.name}</div>
                                <div style={{fontSize:6,color:"#4B5563",lineHeight:1.2,marginBottom:2}}>{dept.sub}</div>
                                {dept.people>0 && (
                                  <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:2}}>
                                    <span style={{fontSize:10,fontWeight:800,color:tp?.color}}>{dept.people}</span>
                                    <span style={{fontSize:6,color:T.textDim}}>명({pct}%)</span>
                                  </div>
                                )}
                                <Bar v={pct} c={tp?.color} ht={2} />
                              </div>
                            );
                          })}
                        </div>
                        <div style={{fontSize:8,color:"#4B5563",marginTop:4,textAlign:"right"}}>총 {fm(sel.staff)}명 · {org.children.length}개 부서</div>
                      </div>
                    );
                  })()}
                </P>
                <P ac="#0891B2">
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                    <span style={{fontSize:12,fontWeight:600,color:"#67E8F9"}}>📜 연혁</span>
                    {!!REAL_HISTORY[sel.id] && <B c="#10B981">실제 데이터</B>}
                    <span onClick={()=>goHistory(sel)} style={{fontSize:8,color:"#0891B2",cursor:"pointer"}}>전체보기 →</span>
                  </div>
                  {(()=>{
                    const history = genHistory(sel);
                    return (
                      <div style={{position:"relative",paddingLeft:12,maxHeight:240,overflowY:"auto"}}>
                        <div style={{position:"absolute",left:3,top:0,bottom:0,width:1.5,background:tp?.color+"33",borderRadius:1}}/>
                        {history.map((ev,j)=>(
                          <div key={j} style={{position:"relative",marginBottom:4,paddingLeft:6}}>
                            <div style={{position:"absolute",left:-11,top:3,width:5,height:5,borderRadius:"50%",background:j===0?tp?.color:j===history.length-1?"#10B981":"#1E293B",border:"1px solid "+tp?.color+"66"}}/>
                            <div style={{display:"flex",gap:6,alignItems:"baseline"}}>
                              <span style={{fontSize:9,fontWeight:600,color:tp?.color,minWidth:30}}>{ev.year}</span>
                              <span style={{fontSize:8,color:T.textSub}}>{ev.event}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                  <div style={{fontSize:8,color:"#4B5563",marginTop:4,textAlign:"right"}}>설립 {sel.est}년 · {sel.region}</div>
                </P>
              </div>
              <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:12}}>
                {(()=>{
                  const instEvents = EVENTS.filter(e=>e.inst===sel.id || (e.multi && e.multi.includes(sel.id)));
                  const nowStr = "2025-02-08"; // 데이터 기준일(2025.02) 고정
                  return instEvents.length > 0 ? (
                    <P ac="#BE185D">
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                        <span style={{fontSize:12,fontWeight:600,color:"#F9A8D4"}}>🎪 전시·행사 ({instEvents.length}건)</span>
                        <span onClick={()=>{setSearch("");setTab("events");}} style={{fontSize:8,color:"#BE185D",cursor:"pointer"}}>전체보기 →</span>
                      </div>
                      {instEvents.slice(0,4).map((ev,ei)=>{
                        const isOn = ev.start<=nowStr && ev.end>=nowStr;
                        return (
                          <div key={ei} style={{padding:"4px 6px",marginBottom:3,borderRadius:5,background:isOn?"rgba(16,185,129,0.04)":"rgba(0,0,0,0.1)",fontSize:9}}>
                            <div style={{display:"flex",gap:4,alignItems:"center"}}>
                              {isOn && <span style={{color:"#10B981",fontSize:7}}>● 진행중</span>}
                              <span style={{fontWeight:600,color:(T.id==="light")?"#475569":T.text}}>{ev.title}</span>
                            </div>
                            <div style={S.f7}>{ev.start} ~ {ev.end} · {ev.venue}</div>
                          </div>
                        );
                      })}
                      {instEvents.length>4 && <div style={{fontSize:8,color:"#4B5563"}}>+{instEvents.length-4}건 더</div>}
                    </P>
                  ) : null;
                })()}
                {(()=>{
                  const instNews = NEWS.filter(n=>n.inst===sel.id);
                  return instNews.length > 0 ? (
                    <P ac="#0891B2">
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                        <span style={{fontSize:12,fontWeight:600,color:"#67E8F9"}}>📰 기관 뉴스 ({instNews.length}건)</span>
                        <span onClick={()=>{setSearch("");setTab("news");}} style={{fontSize:8,color:"#0891B2",cursor:"pointer"}}>전체보기 →</span>
                      </div>
                      {instNews.slice(0,4).map((n,ni)=>(
                        <div key={ni} style={{padding:"4px 6px",marginBottom:3,borderRadius:5,background:T.panelBg,fontSize:9}}>
                          <div style={{fontWeight:600,color:(T.id==="light")?"#475569":T.text}}>{n.title}</div>
                          <div style={S.f7}>{n.date} · {n.src}</div>
                        </div>
                      ))}
                      {instNews.length>4 && <div style={{fontSize:8,color:"#4B5563"}}>+{instNews.length-4}건 더</div>}
                    </P>
                  ) : null;
                })()}
              </div>
              {(()=>{
                const LEGAL_BASIS={
                  PERMANENT:{law:"공공기록물 관리에 관한 법률 제11조",purpose:"영구보존 가치가 있는 기록물을 안전하게 보존·관리하고 국민에게 활용 서비스를 제공",
                    duties:[
                      {id:"D1",duty:"기록물관리 기본정책 수립",desc:"관할 기관의 기록물관리 기본계획 수립·시행",weight:15,field:"digital"},
                      {id:"D2",duty:"기록물 이관 접수",desc:"보존기간 30년 이상 기록물의 체계적 이관 접수",weight:15,field:"records"},
                      {id:"D3",duty:"기록물 평가·선별",desc:"기록물평가심의회 운영, 보존가치 심의·의결",weight:12,field:"records"},
                      {id:"D4",duty:"기록물 보존·복원",desc:"항온항습 환경 유지, 탈산·소독·복원 처리",weight:15,field:"preservation"},
                      {id:"D5",duty:"기록물 공개·열람 서비스",desc:"국민의 알 권리 보장, 열람·복제 서비스 제공",weight:12,field:"service"},
                      {id:"D6",duty:"기록물 디지털화",desc:"장기보존포맷 변환, 디지털 아카이브 구축",weight:10,field:"digital"},
                      {id:"D7",duty:"지도·점검·지원",desc:"관할 기록관에 대한 기록관리 지도·점검",weight:8,field:"records"},
                      {id:"D8",duty:"전시·교육·문화 프로그램",desc:"기록문화 확산을 위한 시민 프로그램 운영",weight:8,field:"education"},
                      {id:"D9",duty:"민간기록물 수집",desc:"보존가치가 높은 민간 기록물 발굴·수집",weight:5,field:"research"}]},
                  ARCHIVE:{law:"공공기록물 관리에 관한 법률 제11조, 지방자치법 제114조",purpose:"지방자치단체의 기록물을 영구 보존하고 지역민에게 기록정보서비스를 제공",
                    duties:[
                      {id:"D1",duty:"지방기록물 이관·관리",desc:"관할 지자체·산하기관 기록물의 이관 접수·관리",weight:15,field:"records"},
                      {id:"D2",duty:"기록물 보존·복원",desc:"전문 서고 운영, 기록물 보존처리",weight:15,field:"preservation"},
                      {id:"D3",duty:"디지털 아카이브 구축",desc:"소장 기록물의 디지털화 및 온라인 서비스",weight:12,field:"digital"},
                      {id:"D4",duty:"기록정보 서비스",desc:"열람·복제·전시·교육 등 대시민 서비스",weight:12,field:"service"},
                      {id:"D5",duty:"지역 기록화 사업",desc:"지역의 역사·문화·기억을 기록화하는 사업",weight:10,field:"research"},
                      {id:"D6",duty:"관할기관 지도·지원",desc:"기록관리 기준 수립, 관할기관 기록관리 지원",weight:10,field:"records"},
                      {id:"D7",duty:"민간기록 수집",desc:"지역의 보존가치 높은 민간 기록물 수집",weight:8,field:"research"},
                      {id:"D8",duty:"기록문화 프로그램",desc:"시민 교육·체험·전시 프로그램 운영",weight:8,field:"education"},
                      {id:"D9",duty:"기록관리 기본계획",desc:"기록물관리 기본계획 및 시행계획 수립",weight:10,field:"digital"}]},
                  GOVT_REC:{law:"공공기록물 관리에 관한 법률 제13조",purpose:"중앙행정기관의 기록물을 관리하고 영구기록물관리기관으로의 이관을 준비",
                    duties:[
                      {id:"D1",duty:"기록물 생산·접수 관리",desc:"해당 기관 기록물의 생산현황 통보 및 접수 관리",weight:18,field:"records"},
                      {id:"D2",duty:"기록물 정리·기술",desc:"기록물 분류체계 관리, 단위과제 확정",weight:15,field:"records"},
                      {id:"D3",duty:"기록물 이관 준비",desc:"보존기간 30년 이상 기록물의 이관 준비 및 실행",weight:15,field:"records"},
                      {id:"D4",duty:"기록물 평가",desc:"보존기간 만료 기록물의 평가 및 폐기 심사",weight:12,field:"records"},
                      {id:"D5",duty:"기록관리 교육",desc:"소속 직원 대상 기록관리 교육·홍보",weight:10,field:"education"},
                      {id:"D6",duty:"기록관리시스템 운영",desc:"RMS 운영 및 전자기록 관리",weight:15,field:"digital"},
                      {id:"D7",duty:"비밀기록물 관리",desc:"비밀기록물의 특수 관리 및 보호 조치",weight:8,field:"preservation"},
                      {id:"D8",duty:"간행물 등록번호 발급",desc:"간행물 발간등록번호 발급 및 관리",weight:7,field:"service"}]},
                  LOCAL_REC:{law:"공공기록물 관리에 관한 법률 제13조",purpose:"지방자치단체의 기록물을 관리하고 기록관리 기준을 적용",
                    duties:[
                      {id:"D1",duty:"기록물 생산현황 통보",desc:"연 1회 기록물 생산현황 통보",weight:15,field:"records"},
                      {id:"D2",duty:"기록물 정리·분류",desc:"기록물 분류기준표(단위과제) 관리",weight:15,field:"records"},
                      {id:"D3",duty:"기록물 이관",desc:"영구기록물관리기관으로의 체계적 이관",weight:15,field:"records"},
                      {id:"D4",duty:"기록물 평가·폐기",desc:"보존기간 만료 기록물의 평가 및 폐기 심사",weight:12,field:"records"},
                      {id:"D5",duty:"기록관리시스템 운영",desc:"RMS 운영 및 전자기록 관리",weight:15,field:"digital"},
                      {id:"D6",duty:"기록관리 교육",desc:"소속 직원 대상 기록관리 교육",weight:10,field:"education"},
                      {id:"D7",duty:"비밀/비공개 기록 관리",desc:"비공개기록물 재분류 및 공개 전환",weight:10,field:"service"},
                      {id:"D8",duty:"간행물 등록",desc:"간행물 발간등록번호 발급",weight:8,field:"service"}]},
                  EDU_REC:{law:"공공기록물 관리에 관한 법률 제13조, 지방교육자치에 관한 법률",purpose:"교육청 및 관할 학교의 기록물을 관리하고 교육기록 보존 체계를 운영",
                    duties:[
                      {id:"D1",duty:"교육기관 기록물 관리",desc:"교육청 및 관할 학교 기록물의 체계적 관리",weight:18,field:"records"},
                      {id:"D2",duty:"기록물 이관·평가",desc:"보존기간 만료 기록물의 평가 및 이관",weight:15,field:"records"},
                      {id:"D3",duty:"기록관리시스템 운영",desc:"NEIS 연계 기록관리시스템 운영",weight:15,field:"digital"},
                      {id:"D4",duty:"기록관리 직무연수",desc:"교직원 대상 기록관리 직무연수 운영",weight:12,field:"education"},
                      {id:"D5",duty:"교육역사 기록 보존",desc:"교육역사관 운영 및 교육기록 보존",weight:10,field:"preservation"},
                      {id:"D6",duty:"학교 기록관리 지원",desc:"관할 학교 기록관리 지도·점검·지원",weight:15,field:"records"},
                      {id:"D7",duty:"간행물 관리",desc:"교육기관 간행물 등록·관리",weight:8,field:"service"},
                      {id:"D8",duty:"비밀기록물 관리",desc:"교육기관 비밀기록물 관리",weight:7,field:"preservation"}]},
                  PUBLIC_REC:{law:"공공기록물 관리에 관한 법률 제13조",purpose:"공공기관의 기록물을 체계적으로 관리하고 영구기록물관리기관으로의 이관을 준비",
                    duties:[
                      {id:"D1",duty:"기록물 생산·접수 관리",desc:"기관 기록물의 생산현황 관리 및 등록",weight:18,field:"records"},
                      {id:"D2",duty:"기록물 분류·정리",desc:"단위과제 관리 및 기록물 분류체계 운영",weight:15,field:"records"},
                      {id:"D3",duty:"기록물 이관",desc:"보존기간 30년 이상 기록물의 이관 준비·실행",weight:15,field:"records"},
                      {id:"D4",duty:"기록물 평가·폐기",desc:"보존기간 만료 기록물의 심의·폐기",weight:12,field:"records"},
                      {id:"D5",duty:"기록관리시스템 운영",desc:"전자기록관리시스템(RMS) 운영",weight:15,field:"digital"},
                      {id:"D6",duty:"직원 기록관리 교육",desc:"기관 내 기록관리 인식 제고 교육",weight:10,field:"education"},
                      {id:"D7",duty:"비공개 기록 관리",desc:"비공개기록물 재분류 및 공개전환",weight:8,field:"service"},
                      {id:"D8",duty:"간행물 등록",desc:"간행물 발간등록번호 발급",weight:7,field:"service"}]},
                  MUSEUM:{law:"박물관 및 미술관 진흥법, 공공기록물 관리에 관한 법률",purpose:"역사·문화 유물 및 기록물을 수집·보존·전시하여 국민의 문화 향유를 지원",
                    duties:[
                      {id:"D1",duty:"유물·기록물 수집",desc:"역사적 가치가 있는 유물과 기록물의 체계적 수집",weight:18,field:"research"},
                      {id:"D2",duty:"보존·복원",desc:"소장품의 과학적 보존처리 및 복원",weight:18,field:"preservation"},
                      {id:"D3",duty:"전시 기획·운영",desc:"상설·기획 전시를 통한 대중 서비스",weight:18,field:"service"},
                      {id:"D4",duty:"교육 프로그램",desc:"시민·학생 대상 교육·체험 프로그램 운영",weight:15,field:"education"},
                      {id:"D5",duty:"학술 연구",desc:"소장품 기반 학술 연구 및 도록 발간",weight:12,field:"research"},
                      {id:"D6",duty:"디지털 아카이브",desc:"소장품 디지털화 및 온라인 서비스",weight:12,field:"digital"},
                      {id:"D7",duty:"국제 교류",desc:"해외 기관과의 교류·순회전시",weight:7,field:"service"}]},
                  LIBRARY:{law:"도서관법, 공공기록물 관리에 관한 법률",purpose:"지식정보자원을 수집·정리·보존하여 국민의 정보접근권과 평생학습을 지원",
                    duties:[
                      {id:"D1",duty:"자료 수집·정리",desc:"도서·기록자료의 체계적 수집 및 정리",weight:18,field:"records"},
                      {id:"D2",duty:"열람·대출 서비스",desc:"국민에게 자료 열람·대출 서비스 제공",weight:18,field:"service"},
                      {id:"D3",duty:"디지털 서비스",desc:"디지털 자료 구축 및 온라인 서비스",weight:15,field:"digital"},
                      {id:"D4",duty:"보존 관리",desc:"귀중본·고문서 등 보존처리",weight:15,field:"preservation"},
                      {id:"D5",duty:"교육·문화 프로그램",desc:"독서진흥·평생학습 프로그램 운영",weight:15,field:"education"},
                      {id:"D6",duty:"참고정보 서비스",desc:"연구·조사 지원 레퍼런스 서비스",weight:12,field:"research"},
                      {id:"D7",duty:"타 기관 협력",desc:"도서관·기록관 간 협력 네트워크",weight:7,field:"service"}]},
                  EXHIBIT:{law:"박물관 및 미술관 진흥법",purpose:"특정 주제의 역사·문화·기술을 전시하여 국민에게 교육·문화 서비스를 제공",
                    duties:[
                      {id:"D1",duty:"전시 기획·운영",desc:"상설·기획 전시의 기획 및 운영",weight:22,field:"service"},
                      {id:"D2",duty:"유물·자료 보존",desc:"소장 자료의 보존·관리",weight:18,field:"preservation"},
                      {id:"D3",duty:"교육·체험 프로그램",desc:"시민·학생 대상 교육·체험 운영",weight:18,field:"education"},
                      {id:"D4",duty:"자료 수집·조사",desc:"관련 자료의 수집 및 조사·연구",weight:15,field:"research"},
                      {id:"D5",duty:"디지털 콘텐츠",desc:"소장품 디지털화 및 온라인 전시",weight:12,field:"digital"},
                      {id:"D6",duty:"홍보·마케팅",desc:"전시·행사 홍보를 통한 방문자 유치",weight:8,field:"service"},
                      {id:"D7",duty:"지역 연계",desc:"지역사회와의 연계 프로그램",weight:7,field:"education"}]},
                  PRIVATE:{law:"박물관 및 미술관 진흥법(등록 시)",purpose:"기업의 역사와 문화를 보존·전시하여 기업 가치를 전승하고 대중에게 공개",
                    duties:[
                      {id:"D1",duty:"기업사 기록 보존",desc:"기업 설립·발전 역사 기록물 보존",weight:22,field:"preservation"},
                      {id:"D2",duty:"전시 운영",desc:"기업사·제품·기술 관련 전시 운영",weight:20,field:"service"},
                      {id:"D3",duty:"교육·체험",desc:"산업·기술 관련 교육·체험 프로그램",weight:15,field:"education"},
                      {id:"D4",duty:"디지털 아카이브",desc:"기업 기록물의 디지털화",weight:12,field:"digital"},
                      {id:"D5",duty:"자료 수집",desc:"관련 자료의 지속적 수집·기증 접수",weight:12,field:"records"},
                      {id:"D6",duty:"연구 지원",desc:"기업사·산업사 연구 지원",weight:10,field:"research"},
                      {id:"D7",duty:"지역 문화 기여",desc:"지역사회 문화·교육 기여",weight:9,field:"education"}]},
                };
                const DEFAULT_DUTIES=[
                  {id:"D1",duty:"기록물 관리·보존",desc:"소관 기록물의 체계적 관리 및 보존",weight:20,field:"preservation"},
                  {id:"D2",duty:"기록물 서비스",desc:"소장 기록물의 열람·전시·교육 서비스",weight:20,field:"service"},
                  {id:"D3",duty:"디지털화",desc:"소장 기록물의 디지털 전환",weight:15,field:"digital"},
                  {id:"D4",duty:"교육·문화 프로그램",desc:"기록문화 확산을 위한 프로그램 운영",weight:15,field:"education"},
                  {id:"D5",duty:"연구·조사",desc:"소장 기록물 기반 연구·조사 활동",weight:15,field:"research"},
                  {id:"D6",duty:"수집·기증",desc:"관련 기록물의 수집·기증 접수",weight:15,field:"records"}];
                const lb = LEGAL_BASIS[sel.type] || {law:"공공기록물 관리에 관한 법률",purpose:"기록물의 체계적 관리·보존·활용",duties:DEFAULT_DUTIES};
                const sp2 = SPECIALTIES[sel.id] || {};
                const scores = lb.duties.map(d=>{
                  const fieldMap={records:sel.digital*0.3+sel.preservation*0.3+sel.access*0.2+sel.education*0.2,
                    preservation:sel.preservation,digital:sel.digital,service:sel.access,education:sel.education,
                    research:(sel.digital+sel.access)/2};
                  const base=fieldMap[d.field]||60;
                  const specBonus=(sp2[d.field]||50)-50;
                  const raw=Math.min(100,Math.max(20,base+specBonus*0.3+((Math.sin(d.id.charCodeAt(1)*sel.id.charCodeAt(0)))*8)));
                  return {...d,score:Math.round(raw)};
                });
                const totalScore=Math.round(scores.reduce((s,d)=>s+d.score*d.weight/100,0));
                const good=scores.filter(d=>d.score>=75).sort((a,b)=>b.score-a.score);
                const weak=scores.filter(d=>d.score<65).sort((a,b)=>a.score-b.score);
                const mid=scores.filter(d=>d.score>=65&&d.score<75);

                const sameType=INSTITUTIONS.filter(i=>i.type===sel.type&&i.id!==sel.id);
                const roleModels=weak.slice(0,3).map(w=>{
                  const fieldKey=w.field;
                  let best=null,bestScore=0;
                  sameType.forEach(inst=>{
                    const isp=SPECIALTIES[inst.id]||{};
                    const sc=isp[fieldKey]||50;
                    if(sc>bestScore){bestScore=sc;best=inst;}
                  });
                  return {weakness:w,model:best,modelScore:bestScore};
                }).filter(r=>r.model);

                return <>
                  <P ac="#6366F1">
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                      <div>
                        <div style={{fontSize:13,fontWeight:800,color:"#A5B4FC"}}>⚖️ 법적 근거 및 설립 목적</div>
                        <div style={{fontSize:8,color:"#4B5563",marginTop:2}}>이 기관이 왜 존재하는지, 반드시 해야 하는 업무는 무엇인지</div>
                      </div>
                      <div style={{textAlign:"center",padding:"6px 14px",borderRadius:8,background:totalScore>=75?"#10B98112":totalScore>=60?"#F59E0B12":"#EF444412"}}>
                        <div style={{fontSize:20,fontWeight:900,color:totalScore>=75?"#10B981":totalScore>=60?"#F59E0B":"#EF4444"}}>{totalScore}</div>
                        <div style={{fontSize:7,color:T.textMuted}}>의무이행 종합</div>
                      </div>
                    </div>
                    <div style={{padding:10,borderRadius:10,background:"rgba(99,102,241,0.06)",border:"1px solid rgba(99,102,241,0.15)",marginBottom:8}}>
                      <div style={{fontSize:10,fontWeight:600,color:"#C4B5FD",marginBottom:3}}>📜 법적 근거</div>
                      <div style={{fontSize:10,color:T.text,fontWeight:700}}>{lb.law}</div>
                      <div style={{fontSize:9,color:T.textSub,marginTop:4}}><b style={{color:"#67E8F9"}}>설립 목적:</b> {lb.purpose}</div>
                    </div>
                  </P>
                  <P ac="#0EA5E9">
                    <div style={{fontSize:12,fontWeight:700,color:"#7DD3FC",marginBottom:8}}>📋 법정 의무업무 이행도</div>
                    <div style={{display:"flex",flexDirection:"column",gap:4}}>
                      {scores.map((d,i)=>{
                        const isGood=d.score>=75; const isWeak=d.score<65;
                        return <div key={i} style={{padding:"6px 8px",borderRadius:8,background:isWeak?"rgba(239,68,68,0.04)":isGood?"rgba(16,185,129,0.04)":"rgba(0,0,0,0.1)",border:"1px solid "+(isWeak?"#EF444420":isGood?"#10B98120":"#1E293B")}}>
                          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:3}}>
                            <div style={{display:"flex",alignItems:"center",gap:4}}>
                              <span style={{fontSize:9,fontWeight:700,color:isWeak?"#FCA5A5":isGood?"#6EE7B7":"#E2E8F0"}}>{isGood?"✅":isWeak?"⚠️":"🔹"} {d.duty}</span>
                              <span style={{fontSize:7,padding:"1px 5px",borderRadius:6,background:(T.id==="light")?"#E2E8F0":T.scrollThumb,color:T.textMuted}}>비중 {d.weight}%</span>
                            </div>
                            <span style={{fontSize:12,fontWeight:800,color:isWeak?"#EF4444":isGood?"#10B981":"#F59E0B"}}>{d.score}</span>
                          </div>
                          <div style={{fontSize:8,color:T.textMuted,marginBottom:3}}>{d.desc}</div>
                          <Bar v={d.score} c={isWeak?"#EF4444":isGood?"#10B981":"#F59E0B"} ht={4} />
                        </div>;
                      })}
                    </div>
                  </P>
                  <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:12}}>
                    <P ac="#10B981">
                      <div style={{fontSize:11,fontWeight:700,color:"#6EE7B7",marginBottom:6}}>🏆 잘 이행하고 있는 업무 ({good.length}건)</div>
                      <div style={{fontSize:8,color:T.textMuted,marginBottom:6}}>다른 기관의 롤모델이 될 수 있는 우수 영역</div>
                      {good.map((d,i)=><div key={i} style={{padding:6,borderRadius:6,background:"rgba(16,185,129,0.04)",marginBottom:3,border:"1px solid #10B98115"}}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                          <span style={{fontSize:9,fontWeight:600,color:"#6EE7B7"}}>✅ {d.duty}</span>
                          <span style={{fontSize:11,fontWeight:800,color:"#10B981"}}>{d.score}</span>
                        </div>
                        <div style={{fontSize:8,color:T.textMuted,marginTop:2}}>💡 이 기관은 '{d.duty}' 분야에서 우수한 성과를 보이고 있어, 동일 유형 기관들의 벤치마킹 대상이 될 수 있습니다.</div>
                      </div>)}
                      {good.length===0 && <div style={{fontSize:9,color:"#4B5563",textAlign:"center",padding:10}}>해당 없음</div>}
                    </P>

                    <P ac="#EF4444">
                      <div style={{fontSize:11,fontWeight:700,color:"#FCA5A5",marginBottom:6}}>⚠️ 보완이 필요한 업무 ({weak.length}건)</div>
                      <div style={{fontSize:8,color:T.textMuted,marginBottom:6}}>법적 의무이나 이행 수준이 미흡하여 개선이 시급한 영역</div>
                      {weak.map((d,i)=><div key={i} style={{padding:6,borderRadius:6,background:"rgba(239,68,68,0.04)",marginBottom:3,border:"1px solid #EF444415"}}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                          <span style={{fontSize:9,fontWeight:600,color:"#FCA5A5"}}>⚠️ {d.duty}</span>
                          <span style={{fontSize:11,fontWeight:800,color:"#EF4444"}}>{d.score}</span>
                        </div>
                        <div style={{fontSize:8,color:T.textMuted,marginTop:2}}>이 업무는 법적으로 반드시 이행해야 하지만 현재 {d.score}점으로 기준 미달입니다. 조속한 개선이 필요합니다.</div>
                      </div>)}
                      {weak.length===0 && <div style={{fontSize:9,color:"#4B5563",textAlign:"center",padding:10}}>모든 의무업무를 양호하게 이행하고 있습니다 👏</div>}
                    </P>
                  </div>
                  {roleModels.length>0 && <P ac="#7C3AED">
                    <div style={{fontSize:12,fontWeight:700,color:"#C4B5FD",marginBottom:8}}>🎯 롤모델 기관 추천 & 협력 제안</div>
                    <div style={{fontSize:9,color:T.textMuted,lineHeight:1.6,marginBottom:8}}>미흡한 업무별로 동일 유형 기관 중 해당 분야에서 가장 우수한 기관을 롤모델로 추천합니다. 해당 기관과의 협력·벤치마킹을 통해 역량을 강화할 수 있습니다.</div>
                    {roleModels.map((r,i)=><div key={i} style={{padding:8,borderRadius:10,background:"rgba(124,58,237,0.04)",border:"1px solid rgba(124,58,237,0.12)",marginBottom:6}}>
                      <div style={S.row4}>
                        <span style={{fontSize:8,fontWeight:700,color:"#FCA5A5",background:"#EF444410",padding:"2px 8px",borderRadius:6}}>⚠️ {r.weakness.duty} ({r.weakness.score}점)</span>
                        <span style={{fontSize:10,color:T.textMuted}}>→</span>
                        <span style={{fontSize:8,fontWeight:700,color:"#6EE7B7",background:"#10B98110",padding:"2px 8px",borderRadius:6}}>🏆 롤모델: {r.model.name} ({r.modelScore}점)</span>
                      </div>
                      <div style={{fontSize:8,color:T.textSub,lineHeight:1.6,marginBottom:4}}>
                        '{r.weakness.duty}' 분야에서 <b style={{color:"#C4B5FD"}}>{r.model.name}</b>이(가) {r.modelScore}점으로 가장 우수합니다.
                        현재 {sel.name}은(는) {r.weakness.score}점으로 <b style={{color:"#FCA5A5"}}>{r.modelScore-r.weakness.score}점 차이</b>가 있습니다.
                      </div>
                      <div style={{display:"flex",gap:4}}>
                        <span onClick={()=>goInst(r.model)} style={{fontSize:8,padding:"3px 8px",borderRadius:6,background:"rgba(99,102,241,0.1)",color:"#A5B4FC",cursor:"pointer",border:"1px solid #6366F120"}}>🔍 {r.model.name} 상세보기</span>
                        <span onClick={()=>goCollab(sel)} style={{fontSize:8,padding:"3px 8px",borderRadius:6,background:"rgba(16,185,129,0.1)",color:"#6EE7B7",cursor:"pointer",border:"1px solid #10B98120"}}>🔗 협력 요청</span>
                        <span onClick={()=>{setDT(sel.id);setTab("diagnosis");}} style={{fontSize:8,padding:"3px 8px",borderRadius:6,background:"rgba(59,130,246,0.1)",color:T.accentSub,cursor:"pointer",border:"1px solid #3B82F620"}}>🧠 AI 정밀진단</span>
                      </div>
                    </div>)}
                  </P>}
                  {weak.length>0 && <P ac="#F59E0B">
                    <div style={{fontSize:12,fontWeight:700,color:"#FCD34D",marginBottom:8}}>📝 보완 계획 수립 가이드</div>
                    <div style={{fontSize:9,color:T.textMuted,lineHeight:1.6,marginBottom:8}}>미흡한 의무업무를 개선하기 위한 단계별 추천 보완 계획입니다.</div>
                    {weak.map((d,i)=><div key={i} style={{padding:8,borderRadius:8,background:"rgba(245,158,11,0.04)",border:"1px solid #F59E0B15",marginBottom:6}}>
                      <div style={{fontSize:10,fontWeight:700,color:"#FCD34D",marginBottom:4}}>📌 {d.duty} (현재 {d.score}점 → 목표 80점)</div>
                      <div style={{display:"flex",flexDirection:"column",gap:3}}>
                        {[
                          {phase:"1단계 (즉시)",act:"현황 파악 및 문제점 진단",detail:d.duty+" 관련 현재 업무 프로세스와 자원(인력·예산·시스템) 점검"},
                          {phase:"2단계 (1~3개월)",act:"개선 계획 수립 및 자원 확보",detail:"롤모델 기관 벤치마킹, 담당 인력 지정, 필요 예산 확보 요청"},
                          {phase:"3단계 (3~6개월)",act:"개선 실행 및 협력 추진",detail:"구체적 개선안 실행, "+((roleModels.find(r=>r.weakness.id===d.id)?.model?.name)||"우수기관")+"과 협력·자문 추진"},
                          {phase:"4단계 (6~12개월)",act:"성과 점검 및 고도화",detail:"이행 성과 자체 점검, AI진단으로 개선 효과 측정, 미비점 추가 보완"}].map((p,j)=><div key={j} style={{display:"flex",gap:6,alignItems:"flex-start"}}>
                          <span style={{fontSize:7,padding:"2px 6px",borderRadius:6,background:"#F59E0B12",color:"#F59E0B",fontWeight:700,flexShrink:0,marginTop:1}}>{p.phase}</span>
                          <div>
                            <div style={{fontSize:9,color:T.text,fontWeight:600}}>{p.act}</div>
                            <div style={{fontSize:7,color:T.textMuted}}>{p.detail}</div>
                          </div>
                        </div>)}
                      </div>
                    </div>)}
                    <div style={{display:"flex",gap:4,marginTop:4}}>
                      <span onClick={()=>{goComp();}} style={{fontSize:9,padding:"4px 12px",borderRadius:8,background:"rgba(245,158,11,0.1)",color:"#FCD34D",cursor:"pointer",border:"1px solid #F59E0B25"}}>🔄 보완계획 관리로 이동</span>
                      <span onClick={()=>{setDT(sel.id);setTab("diagnosis");}} style={{fontSize:9,padding:"4px 12px",borderRadius:8,background:"rgba(59,130,246,0.1)",color:T.accentSub,cursor:"pointer",border:"1px solid #3B82F625"}}>🧠 AI 정밀진단 실시</span>
                      <span onClick={()=>{setTab("laws");}} style={{fontSize:9,padding:"4px 12px",borderRadius:8,background:"rgba(124,58,237,0.1)",color:"#C4B5FD",cursor:"pointer",border:"1px solid #7C3AED25"}}>📚 관련 법령 확인</span>
                    </div>
                  </P>}
                </>;
              })()}
              <P ac="#8B5CF6">
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
                  <div style={{fontSize:12,fontWeight:700,color:"#C4B5FD"}}>🤖 AI에게 이 기관에 대해 질문하기</div>
                  {aiChat.length>0 && <span onClick={()=>setAiChat([])} style={{fontSize:8,color:"#4B5563",cursor:"pointer"}}>대화 초기화</span>}
                  <span onClick={()=>setAiChatWeb(p=>!p)} style={{fontSize:7,padding:"2px 6px",borderRadius:6,background:aiChatWeb?"rgba(16,185,129,0.15)":"rgba(71,85,105,0.2)",color:aiChatWeb?"#6EE7B7":"#64748B",cursor:"pointer"}}>{aiChatWeb?"🌐 웹검색 ON":"🌐 웹검색"}</span>
                </div>
                <div style={{maxHeight:200,overflowY:"auto",marginBottom:8,display:"flex",flexDirection:"column",gap:4}}>
                  {aiChat.length===0 && <div style={{fontSize:9,color:T.textDim,textAlign:"center",padding:12}}>💡 예: "이 기관의 디지털 전환 전략은?", "보존 역량 개선 방안은?", "유사 기관과 비교하면?"</div>}
                  {aiChat.map((m,i)=>(
                    <div key={i} style={{padding:"6px 10px",borderRadius:8,background:m.role==="user"?"rgba(59,130,246,0.1)":"rgba(139,92,246,0.08)",borderLeft:m.role==="user"?"2px solid #3B82F6":"2px solid #8B5CF6",fontSize:9,color:m.role==="user"?"#93C5FD":"#CBD5E1",lineHeight:1.6}}>
                      <span style={{fontWeight:700,fontSize:8}}>{m.role==="user"?"👤 질문":"🤖 AI"}</span><br/>{m.content}
                    </div>
                  ))}
                  {aiChatLoading && <div style={{textAlign:"center",padding:8,fontSize:9,color:"#8B5CF6"}}>🤖 AI 분석 중...</div>}
                </div>
                <div style={{display:"flex",gap:6}}>
                  <input value={aiChatInput} onChange={e=>setAiChatInput(e.target.value)}
                    onKeyDown={e=>{if(e.key==="Enter"&&aiChatInput.trim()&&!aiChatLoading){
                      const q=aiChatInput.trim();setAiChatInput("");
                      const newChat=[...aiChat,{role:"user",content:q}];
                      setAiChat(newChat);
                      setAiChatLoading(true);
                      (async()=>{
                        const sysP=`한국 공공기록관리 전문 분석가입니다.\n기관: ${sel.name} (${ORG_TYPES[sel.type]?.name}, ${sel.region})\n역량: D${sel.digital} P${sel.preservation} A${sel.access} E${sel.education} 종합${getAvg(sel)}\n강점: ${sel.strengths.join(",")}\n과제: ${sel.issues.join(",")}\n3~5문장으로 간결하게 한국어로 답하세요.`;
                        const msgs=newChat.slice(-10).map(m=>({role:m.role,content:m.content}));
                        const r=await AI.ask(sysP,"",{maxTokens:800,messages:msgs,webSearch:aiChatWeb});
                        setAiChat(p=>{const n=[...p,{role:"assistant",content:r||"응답을 가져올 수 없습니다."}];STORE.set("chat:"+sel.id,n.slice(-20));return n;});
                        setAiChatLoading(false);
                      })();
                    }}}
                    placeholder="이 기관에 대해 AI에게 질문하세요..."
                    style={{flex:1,background:"rgba(15,23,42,0.8)",border:"1px solid rgba(139,92,246,0.3)",borderRadius:8,padding:"8px 10px",color:T.text,fontSize:10,outline:"none"}}/>
                  <button disabled={aiChatLoading||!aiChatInput.trim()} onClick={()=>{
                    const q=aiChatInput.trim();if(!q)return;setAiChatInput("");
                    const newChat=[...aiChat,{role:"user",content:q}];
                    setAiChat(newChat);
                    setAiChatLoading(true);
                    (async()=>{
                      const sysP=`한국 공공기록관리 전문 분석가입니다.\n기관: ${sel.name} (${ORG_TYPES[sel.type]?.name}, ${sel.region})\n역량: D${sel.digital} P${sel.preservation} A${sel.access} E${sel.education}\n3~5문장으로 한국어로 답하세요.`;
                      const msgs=newChat.slice(-10).map(m=>({role:m.role,content:m.content}));
                      const r=await AI.ask(sysP,"",{maxTokens:800,messages:msgs,webSearch:aiChatWeb});
                      setAiChat(p=>{const n=[...p,{role:"assistant",content:r||"응답 실패"}];STORE.set("chat:"+sel.id,n.slice(-20));return n;});
                      setAiChatLoading(false);
                    })();
                  }} style={{padding:"8px 16px",borderRadius:8,border:"none",background:aiChatLoading?"#334155":"linear-gradient(135deg,#7C3AED,#3B82F6)",color:"#fff",fontSize:10,fontWeight:600,cursor:aiChatLoading?"not-allowed":"pointer"}}>
                    {aiChatLoading?"...":"전송"}
                  </button>
                </div>
              </P>

              <NavLinks current="detail" inst={sel} />
            </div>
          );
        })()}
        {tab === "detail" && !detailInst && (
          <div style={{padding:20,textAlign:"center"}}>
            <div style={{fontSize:14,color:T.textMuted,marginBottom:10}}>기관을 선택해주세요</div>
            <button onClick={()=>setTab("institutions")} style={{background:"rgba(59,130,246,0.1)",border:"1px solid rgba(59,130,246,0.2)",color:T.accentSub,padding:"8px 16px",borderRadius:8,cursor:"pointer",fontSize:11}}>🏛️ 기관관리로 이동</button>
          </div>
        )}

        {tab === "agents" && (
          <div style={S.col}>
            <div style={{display:"flex",gap:4,borderBottom:"1px solid rgba(255,255,255,0.06)",paddingBottom:8}}>
              {[{v:"collab",l:"🤝 협력 에이전트 (6종)",c:"#BE185D"},{v:"data",l:"🔄 데이터 수집 에이전트 (32종)",c:"#0891B2"}].map(s=>
                <button key={s.v} onClick={()=>setAgentView(s.v)} style={{padding:"6px 14px",borderRadius:20,border:"1px solid "+(agentView===s.v?s.c+"60":"rgba(255,255,255,0.08)"),background:agentView===s.v?s.c+"15":"transparent",color:agentView===s.v?s.c:"#64748B",cursor:"pointer",fontSize:10,fontWeight:agentView===s.v?700:400}}>{s.l}</button>
              )}
            </div>

            {agentView==="collab" && <>
            <div style={{display:"grid",gridTemplateColumns:gc("repeat(6,1fr)"),gap:6}}>
              {Object.entries(AGENT_TYPES).map(([k, a]) => {
                const agentCollabs = COLLABS.filter(c => c.agent === k);
                const avgS = agentCollabs.length ? Math.round(agentCollabs.reduce((s, c) => s + c.s, 0) / agentCollabs.length) : 0;
                const key4agent = k === "POLICY" ? "digital" : k === "DIGITAL" ? "digital" : k === "PRESERVATION" ? "preservation" : k === "ACCESS" ? "access" : k === "EDUCATION" ? "education" : "digital";
                const allAvg = Math.round(INSTITUTIONS.reduce((s, i) => s + i[key4agent], 0) / INSTITUTIONS.length);
                return (
                  <P key={k} ac={a.color} style={{padding:12,textAlign:"center"}}>
                    <div style={{fontSize:22,marginBottom:4}}>{a.icon}</div>
                    <div style={{fontSize:10,fontWeight:700,color:a.color}}>{a.name}</div>
                    <div style={{fontSize:18,fontWeight:800,color:T.text,marginTop:4}}>{agentCollabs.length}<span style={{fontSize:9,color:"#4B5563"}}>건</span></div>
                    <div style={{fontSize:8,color:"#4B5563"}}>평균 {avgS}% · 전체평균 {allAvg}</div>
                  </P>
                );
              })}
            </div>

            {Object.entries(AGENT_TYPES).map(([k, a]) => {
              const agentCollabs = COLLABS.filter(c => c.agent === k);
              const key4agent = k === "POLICY" ? "digital" : k === "DIGITAL" ? "digital" : k === "PRESERVATION" ? "preservation" : k === "ACCESS" ? "access" : k === "EDUCATION" ? "education" : "digital";
              return (
                <P key={k} ac={a.color}>
                  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
                    <div style={{width:36,height:36,borderRadius:9,background:a.color + "15",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>{a.icon}</div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:13,fontWeight:700,color:a.color}}>{a.name} 에이전트</div>
                      <div style={{fontSize:9,color:"#4B5563"}}>전체 {INSTITUTIONS.length}개 기관 운영 · 협력 {agentCollabs.length}건</div>
                    </div>
                  </div>

                  <div style={{fontSize:10,fontWeight:600,color:T.accentSub,marginBottom:6}}>📊 기관유형별 현황 ({INSTITUTIONS.length}개 기관)</div>
                  <div style={{display:"flex",flexDirection:"column",gap:6,marginBottom:12}}>
                    {Object.entries(ORG_TYPES).map(([tk, tv]) => {
                      const orgs = INSTITUTIONS.filter(i => i.type === tk);
                      const avg = orgs.length ? Math.round(orgs.reduce((s, i) => s + i[key4agent], 0) / orgs.length) : 0;
                      const typeCollabs = agentCollabs.filter(c => fI(c.from)?.type === tk || fI(c.to)?.type === tk);
                      return (
                        <div key={tk}>
                          <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:3}}>
                            <span style={{fontSize:10}}>{tv.icon}</span>
                            <span style={{fontSize:9,fontWeight:600,color:tv.color,width:75}}>{tv.name}</span>
                            <div style={{flex:1}}><Bar v={avg} c={tv.color} ht={4} /></div>
                            <span style={{fontSize:9,fontWeight:600,color:T.textSub,width:20}}>{avg}</span>
                            <span style={{fontSize:8,color:T.textDim,width:28}}>{typeCollabs.length}건</span>
                          </div>
                          <div style={{display:"flex",flexWrap:"wrap",gap:2,paddingLeft:20,marginBottom:4}}>
                            {orgs.map(inst => {
                              const v = inst[key4agent];
                              return (
                                <span key={inst.id} onClick={()=>goInst(inst)} style={{fontSize:7,padding:"1px 4px",borderRadius:3,cursor:"pointer",background:v >= 85 ? "rgba(16,185,129,0.08)" :v >= 75 ? "rgba(59,130,246,0.08)" :v >= 65 ? "rgba(245,158,11,0.08)" :"rgba(239,68,68,0.08)",color:v >= 85 ? "#10B981" :v >= 75 ? "#3B82F6" :v >= 65 ? "#F59E0B" :"#EF4444",border:"1px solid " + (v >= 85 ? "#10B98120" :v >= 75 ? "#3B82F620" :v >= 65 ? "#F59E0B20" :"#EF444420")}}>
                                  {inst.name} {v}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div style={{fontSize:10,fontWeight:600,color:T.accentSub,marginBottom:6}}>🔗 협력 프로젝트 ({agentCollabs.length}건)</div>
                  <div style={{maxHeight:200,overflowY:"auto"}}>
                    {agentCollabs.map((c, i) => (
                      <div key={i} style={{padding:"4px 6px",marginBottom:2,borderRadius:4,background:T.panelBg,fontSize:9,display:"flex",alignItems:"center",gap:4}}>
                        <span style={{color:T.textMuted,flex:1}}>{fI(c.from)?.name} → {fI(c.to)?.name}: {c.desc}</span>
                        <span style={{color:c.s >= 85 ? "#10B981" :c.s >= 70 ? "#3B82F6" :"#F59E0B",fontWeight:600}}>{c.s}%</span>
                      </div>
                    ))}
                  </div>
                </P>
              );
            })}
            <P ac="#C9A96E">
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                <div style={{width:36,height:36,borderRadius:9,background:"rgba(201,169,110,0.15)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>🔄</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,fontWeight:800,color:"#C9A96E"}}>🔄 수집·업데이트 에이전트 현황</div>
                  <div style={{fontSize:9,color:T.textMuted}}>각 메뉴별 데이터를 자동 수집·갱신하는 전문 에이전트</div>
                </div>
              </div>
            </P>
            {(()=>{
              const COLLECT_AGENTS=[
                {id:"AG_INST",menu:"🏛️ 기관관리",name:"기관정보 수집 에이전트",tasks:["신규 기관 등록·현황 업데이트","기관 연락처·홈페이지·직원수·예산 갱신","기관 유형 분류 및 메타데이터 정비"],sources:["국가기록원 기관현황","각 기관 홈페이지","공공데이터포털"],cycle:"주 1회",status:"운영중",accuracy:96,items:INSTITUTIONS.length,color:"#3B82F6"},
                {id:"AG_HIST",menu:"📜 기관연혁",name:"연혁 수집 에이전트",tasks:["기관별 신규 이벤트·연혁 수집","조직 변경·이전·통합 이력 추적","인물·업적 데이터 갱신"],sources:["기관 연보","뉴스 모니터링","관보"],cycle:"월 1회",status:"운영중",accuracy:94,items:Object.keys(REAL_HISTORY).length+"개 기관",color:"#F59E0B"},
                {id:"AG_COLL",menu:"📦 소장품·특화",name:"소장품 데이터 에이전트",tasks:["소장기록물 현황 수집","특화 분야·대표 컬렉션 업데이트","디지털화율·보존상태 갱신"],sources:["국가기록원 통계","기관 자체 보고","소장현황 통보"],cycle:"분기 1회",status:"운영중",accuracy:92,items:Object.keys(COLLECTIONS).length+"건",color:"#8B5CF6"},
                {id:"AG_EVENT",menu:"🎪 전시·행사",name:"전시·행사 수집 에이전트",tasks:["국내외 기록관리 전시·행사 수집","일정·장소·참가비 정보 갱신","종료 행사 아카이빙·신규 행사 등록"],sources:["기관 홈페이지","학회 공지","SNS 모니터링"],cycle:"일 1회",status:"운영중",accuracy:95,items:EVENTS.length+"건",color:"#EC4899"},
                {id:"AG_NEWS",menu:"📰 기관뉴스",name:"뉴스 수집 에이전트",tasks:["기록관리 관련 뉴스 크롤링","기관별 보도자료·공지사항 수집","뉴스 분류·태깅·요약 자동화"],sources:["네이버 뉴스","구글 뉴스","기관 보도자료"],cycle:"실시간",status:"운영중",accuracy:97,items:NEWS.length+"건",color:"#0891B2"},
                {id:"AG_JOB",menu:"💼 채용·입시",name:"채용정보 수집 에이전트",tasks:["국내 공공기관 채용공고 수집","해외 기관 채용정보 모니터링","자격시험 일정·변경사항 추적","대학원 입시 정보 갱신"],sources:["잡알리오","NARA·TNA·ICA","Q-net","각 대학 입학처"],cycle:"일 1회",status:"운영중",accuracy:96,items:"채용12+해외10+시험35+대학원48",color:"#10B981"},
                {id:"AG_LAW",menu:"📚 법령DB",name:"법령 수집 에이전트",tasks:["기록관리 관련 법령 제·개정 추적","하위 법규·지침·고시 수집","해외 법령 동향 모니터링"],sources:["국가법령정보센터","관보","해외 입법동향"],cycle:"주 1회",status:"운영중",accuracy:98,items:"47개 법령",color:"#DC2626"},
                {id:"AG_EDU",menu:"🎓 교육관리",name:"교육과정 수집 에이전트",tasks:["국내 교육과정 개설·변경 추적","해외 교육 프로그램 모니터링","온라인 플랫폼 신규 과정 수집","교육 만족도·수료율 데이터 갱신"],sources:["국가기록원 교육","Udemy·Coursera","DPC·SAA","K-MOOC"],cycle:"주 1회",status:"운영중",accuracy:93,items:"핵심8+유형별22+해외10+플랫폼8",color:"#7C3AED"},
                {id:"AG_FIELD",menu:"🧭 견학가이드",name:"견학정보 수집 에이전트",tasks:["기관별 견학 프로그램 수집","예약방법·운영시간·비용 갱신","리뷰·평점 데이터 수집"],sources:["기관 홈페이지","방문후기","지자체 관광정보"],cycle:"월 1회",status:"운영중",accuracy:91,items:INSTITUTIONS.length+"개 기관",color:"#0EA5E9"},
                {id:"AG_RESEARCH",menu:"📝 학술연구",name:"학술 데이터 수집 에이전트",tasks:["기록관리 분야 신규 논문 수집","학술지·학회 정보 갱신","인용지수·트렌드 분석"],sources:["RISS","KCI","SCOPUS","Google Scholar"],cycle:"주 1회",status:"운영중",accuracy:95,items:"논문334+학술지45",color:"#6366F1"},
                {id:"AG_ACAD",menu:"🎒 진학가이드",name:"진학정보 수집 에이전트",tasks:["대학원 입시요강·커리큘럼 갱신","교수진·연구분야 업데이트","졸업생 진로·취업률 수집"],sources:["각 대학 입학처","학과 홈페이지","한국교육개발원"],cycle:"분기 1회",status:"운영중",accuracy:92,items:"48개 대학원",color:"#F97316"},
                {id:"AG_STAT",menu:"📈 통계분석",name:"통계 데이터 수집 에이전트",tasks:["기관별 KPI 데이터 자동 수집","전국 기록관리 통계 갱신","시계열 데이터 축적·분석"],sources:["기관 업무보고","국가기록원 통계","e-나라지표"],cycle:"월 1회",status:"운영중",accuracy:94,items:INSTITUTIONS.length+"개 기관 KPI",color:"#3B82F6"},
                {id:"AG_RANK",menu:"🏅 랭킹",name:"랭킹 산출 에이전트",tasks:["기관 종합점수 자동 산출","유형별·분야별 순위 갱신","전년도 대비 변동 추적"],sources:["AI진단 결과","통계 데이터","교육 이수 데이터"],cycle:"월 1회",status:"운영중",accuracy:96,items:INSTITUTIONS.length+"개 기관 순위",color:"#F59E0B"},
                {id:"AG_COMPARE",menu:"📊 기관비교",name:"비교분석 에이전트",tasks:["기관 간 비교 데이터 자동 생성","강점·약점 자동 분석","벤치마킹 대상 매칭"],sources:["통계 에이전트 결과","랭킹 에이전트 결과"],cycle:"월 1회",status:"운영중",accuracy:93,items:"비교 조합 "+Math.round(INSTITUTIONS.length*(INSTITUTIONS.length-1)/2)+"건",color:"#8B5CF6"},
                {id:"AG_BOARD",menu:"💬 소통게시판",name:"게시판 관리 에이전트",tasks:["스팸·부적절 게시물 자동 필터","키워드 알림·트렌드 분석","답변 자동 분류·라우팅"],sources:["게시판 데이터","AI 콘텐츠 필터"],cycle:"실시간",status:"운영중",accuracy:98,items:"게시물 관리",color:"#EC4899"},
                {id:"AG_MAP",menu:"🗺️ 전국지도",name:"지도 데이터 에이전트",tasks:["기관 위치·좌표 정확도 검증","신규 기관 지도 등록","주변 교통·접근성 정보 갱신"],sources:["국토정보플랫폼","카카오맵API","기관 주소"],cycle:"월 1회",status:"운영중",accuracy:97,items:INSTITUTIONS.length+"개 기관 위치",color:"#059669"},
                {id:"AG_DIAG",menu:"🧠 AI진단",name:"AI 진단 엔진 에이전트",tasks:["기관별 4축 역량 자동 평가","이행도 진단·점수 산출","롤모델 매칭·보완계획 자동 생성"],sources:["통계 데이터","교육 이수","법령 이행"],cycle:"분기 1회",status:"운영중",accuracy:91,items:INSTITUTIONS.length+"개 기관 진단",color:"#DC2626"},
                {id:"AG_DEAD",menu:"⏰ 마감관리",name:"마감일정 추적 에이전트",tasks:["법정 마감일(이관·통보·평가) 추적","D-day 알림 자동 발송","지연기관 경고 자동 생성"],sources:["법령DB","기관 업무계획","국가기록원 일정"],cycle:"일 1회",status:"운영중",accuracy:99,items:"연간 마감 일정",color:"#EF4444"},
                {id:"AG_DISPOSAL",menu:"🗑️ 평가폐기·이관",name:"평가폐기 추적 에이전트",tasks:["기관별 이관·폐기 현황 수집","보존기간 만료 기록물 자동 추적","심의 결과·통계 데이터 갱신"],sources:["국가기록원 이관시스템","기관 보고","RMS 데이터"],cycle:"주 1회",status:"운영중",accuracy:95,items:"이관·폐기 현황",color:"#F97316"},
                {id:"AG_REPORT",menu:"📑 보고서",name:"보고서 생성 에이전트",tasks:["기관별 자동 보고서 생성","월간·분기·연간 리포트 템플릿","PDF 자동 생성·배포"],sources:["전 에이전트 데이터 통합"],cycle:"월 1회",status:"운영중",accuracy:94,items:"보고서 템플릿",color:"#0891B2"},
                {id:"AG_BRIEF",menu:"🇰🇷 글로벌 쇼케이스",name:"쇼케이스 데이터 에이전트",tasks:["총괄 통계 실시간 갱신","UNESCO 등재 현황 추적","세계 주요국 비교 데이터 업데이트"],sources:["UNESCO","각국 국립기록관","국가기록원"],cycle:"분기 1회",status:"운영중",accuracy:96,items:"6개국 비교",color:"#C9A96E"},
                {id:"AG_RMH",menu:"📜 발전사",name:"발전사 데이터 에이전트",tasks:["국내외 기록관리 역사 이벤트 수집","신규 이정표 자동 등록","세계 비교 타임라인 갱신"],sources:["학술논문","기관 연보","ICA 보고서"],cycle:"분기 1회",status:"운영중",accuracy:93,items:"38개 이정표",color:"#B8860B"},
                {id:"AG_COLLAB",menu:"🔗 기관협력",name:"협력 프로젝트 추적 에이전트",tasks:["기관 간 MOU·협력사업 수집","프로젝트 진행률 추적","성과·효과 데이터 갱신"],sources:["기관 보도자료","MOU 데이터","성과보고서"],cycle:"월 1회",status:"운영중",accuracy:92,items:COLLABS.length+"건 협력",color:"#BE185D"},
                {id:"AG_COMP",menu:"🔄 보완계획",name:"보완계획 추적 에이전트",tasks:["기관별 보완계획 이행 추적","단계별 진행률 갱신","기한 초과 경고 발송"],sources:["AI진단 결과","기관 자체보고"],cycle:"월 1회",status:"운영중",accuracy:90,items:"보완계획 추적",color:"#F59E0B"},
                {id:"AG_CMD",menu:"⌨️ 통합관제",name:"관제 시스템 에이전트",tasks:["전체 에이전트 상태 모니터링","이상 탐지·자동 복구","시스템 로그 분석·리포팅"],sources:["전 에이전트 상태 API","시스템 로그"],cycle:"실시간",status:"운영중",accuracy:99,items:"25개 에이전트 관제",color:"#DC2626"},
                {id:"AG_GUIDE",menu:"📖 플랫폼 가이드",name:"가이드 콘텐츠 에이전트",tasks:["신규 메뉴·기능 가이드 자동 생성","사용자 FAQ 수집·답변 갱신","활용 사례 수집"],sources:["사용자 로그","문의 데이터"],cycle:"월 1회",status:"운영중",accuracy:94,items:"36개 메뉴 가이드",color:T.textMuted},
                {id:"AG_INTRO",menu:"🌏 기록관리란",name:"기록관리 소개 에이전트",tasks:["기록관리 개념·트렌드 업데이트","해외 사이트 분석 갱신","목적별 가이드 보완"],sources:["ICA","SAA","학술 동향"],cycle:"분기 1회",status:"운영중",accuracy:93,items:"8개 사이트 분석",color:"#059669"}];
              const running=COLLECT_AGENTS.filter(a=>a.status==="운영중").length;
              const avgAcc=Math.round(COLLECT_AGENTS.reduce((s,a)=>s+a.accuracy,0)/COLLECT_AGENTS.length);
              const realtime=COLLECT_AGENTS.filter(a=>a.cycle==="실시간").length;
              return <>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:6}}>
                  {[{l:"전체 에이전트",v:COLLECT_AGENTS.length,c:"#C9A96E",ic:"🤖"},{l:"운영중",v:running,c:"#10B981",ic:"✅"},{l:"평균 정확도",v:avgAcc+"%",c:"#3B82F6",ic:"🎯"},{l:"실시간 수집",v:realtime,c:"#EF4444",ic:"⚡"}].map((s,i)=><P key={i} style={{textAlign:"center",padding:10}}><div style={{fontSize:16}}>{s.ic}</div><div style={{fontSize:18,fontWeight:900,color:s.c}}>{s.v}</div><div style={S.f8}>{s.l}</div></P>)}
                </div>
                {COLLECT_AGENTS.map(a=><div key={a.id} style={{padding:10,marginBottom:4,borderRadius:10,background:(T.id==="light")?"rgba(255,255,255,0.92)":T.panelBg,borderLeft:"3px solid "+a.color,border:"1px solid "+T.cardBorder,borderLeftWidth:3,borderLeftColor:a.color}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <div style={{width:8,height:8,borderRadius:"50%",background:a.status==="운영중"?"#10B981":"#F59E0B",boxShadow:a.status==="운영중"?"0 0 6px #10B981":"none"}}/>
                    <span style={{fontSize:10,color:a.color,fontWeight:700}}>{a.menu}</span>
                    <span style={{fontSize:11,fontWeight:700,color:T.text,flex:1}}>{a.name}</span>
                    <span style={{fontSize:8,padding:"2px 6px",borderRadius:5,background:a.cycle==="실시간"?"rgba(239,68,68,0.1)":a.cycle==="일 1회"?"rgba(245,158,11,0.1)":"rgba(59,130,246,0.08)",color:a.cycle==="실시간"?"#EF4444":a.cycle==="일 1회"?"#F59E0B":"#93C5FD",fontWeight:600}}>{a.cycle}</span>
                    <div style={{textAlign:"center",minWidth:40}}><div style={{fontSize:12,fontWeight:800,color:a.accuracy>=95?"#10B981":a.accuracy>=90?"#3B82F6":"#F59E0B"}}>{a.accuracy}%</div><div style={{fontSize:6,color:T.textDim}}>정확도</div></div>
                  </div>
                  <div style={{display:"flex",gap:3,marginTop:4,flexWrap:"wrap"}}>
                    {a.tasks.map((t,ti)=><span key={ti} style={{fontSize:7,padding:"2px 6px",borderRadius:4,background:T.card,color:T.textSub,border:"1px solid rgba(255,255,255,0.05)"}}>✓ {t}</span>)}
                  </div>
                  <div style={{display:"flex",gap:6,marginTop:4,fontSize:7,color:T.textDim}}>
                    <span>📡 {a.sources.join(" · ")}</span>
                    <span style={{marginLeft:"auto",color:T.textMuted}}>📊 {a.items}</span>
                  </div>
                </div>)}
              </>;
            })()}
            </>}

            {agentView==="data" && (()=>{
              const DA=[
                {id:"DA01",menu:"dashboard",ic:"📊",nm:"총괄현황 수집",desc:"144개 기관 핵심 지표(소장량·인력·예산·디지털화율) 자동 수집·갱신",src:["국가기록원 통계","정부공시","기관 홈페이지"],cycle:"주 1회",api:"REST",status:"active",lastRun:"2026-02-07 09:00",items:14400,accuracy:97},
                {id:"DA02",menu:"institutions",ic:"🏛️",nm:"기관정보 수집",desc:"144개 기관 기본정보(주소·연락처·설립일·대표자) 변경 감지·갱신",src:["정부조직법","관보","기관 공시"],cycle:"일 1회",api:"크롤링+API",status:"active",lastRun:"2026-02-08 06:00",items:144,accuracy:99},
                {id:"DA03",menu:"detail",ic:"🔍",nm:"기관상세 수집",desc:"기관별 프로젝트·뉴스·행사·점수 변동 실시간 추적",src:["기관 보도자료","정부24","연구정보"],cycle:"일 2회",api:"크롤링",status:"active",lastRun:"2026-02-08 08:00",items:2880,accuracy:94},
                {id:"DA04",menu:"history",ic:"📜",nm:"기관연혁 수집",desc:"기관 연혁·이정표 이벤트 감지 및 타임라인 자동 갱신",src:["관보","기관 연보","보도자료"],cycle:"월 1회",api:"NLP분석",status:"active",lastRun:"2026-02-01 00:00",items:720,accuracy:92},
                {id:"DA05",menu:"orgchart",ic:"🏢",nm:"조직도 수집",desc:"기관 조직개편·인사이동·부서 변경 감지 및 조직도 갱신",src:["관보 인사란","기관 공시","정부조직법"],cycle:"월 2회",api:"크롤링+NLP",status:"active",lastRun:"2026-02-01 00:00",items:144,accuracy:90},
                {id:"DA06",menu:"collection",ic:"📦",nm:"소장품 수집",desc:"기관별 소장 기록물 현황·신규 입수·디지털화 진행률 수집",src:["기관 연보","소장현황 공시","디지털아카이브"],cycle:"월 1회",api:"API+크롤링",status:"active",lastRun:"2026-02-01 00:00",items:1440,accuracy:95},
                {id:"DA07",menu:"events",ic:"🎪",nm:"전시·행사 수집",desc:"전국 기록관리기관 전시·학술대회·교육 행사 일정 자동 수집",src:["기관 홈페이지","문화포털","학회 사이트"],cycle:"일 1회",api:"크롤링",status:"active",lastRun:"2026-02-08 07:00",items:350,accuracy:93},
                {id:"DA08",menu:"fieldtrip",ic:"🧭",nm:"견학정보 수집",desc:"기관별 견학 프로그램·신청정보·리뷰 수집",src:["기관 홈페이지","블로그","SNS"],cycle:"주 1회",api:"크롤링+SNS",status:"active",lastRun:"2026-02-07 06:00",items:200,accuracy:88},
                {id:"DA09",menu:"research",ic:"📝",nm:"학술논문 수집",desc:"기록관리 분야 신규 논문·학술지·보고서 자동 수집 및 분류",src:["KCI","RISS","SSCI","Scopus"],cycle:"주 1회",api:"API",status:"active",lastRun:"2026-02-07 03:00",items:334,accuracy:96},
                {id:"DA10",menu:"academy",ic:"🎒",nm:"진학정보 수집",desc:"기록관리학 대학원 입시·교수진·커리큘럼 변경 추적",src:["대학 홈페이지","학과 공지","교수 DB"],cycle:"분기 1회",api:"크롤링",status:"active",lastRun:"2026-01-15 00:00",items:48,accuracy:95},
                {id:"DA11",menu:"news",ic:"📰",nm:"뉴스 수집",desc:"기록관리 분야 뉴스·보도자료·기관 소식 실시간 수집",src:["네이버뉴스","구글뉴스","기관 보도자료"],cycle:"시간 1회",api:"뉴스API",status:"active",lastRun:"2026-02-08 12:00",items:5200,accuracy:91},
                {id:"DA12",menu:"agents",ic:"🤖",nm:"에이전트 학습",desc:"AI 에이전트 학습데이터 수집·품질관리·성능 모니터링",src:["대화로그","피드백","법령DB"],cycle:"일 1회",api:"내부API",status:"active",lastRun:"2026-02-08 05:00",items:12000,accuracy:94},
                {id:"DA13",menu:"collab",ic:"🔗",nm:"협력정보 수집",desc:"기관 간 MOU·공동프로젝트·협력 실적 추적",src:["관보","기관 보도자료","MOU DB"],cycle:"월 1회",api:"크롤링+NLP",status:"active",lastRun:"2026-02-01 00:00",items:280,accuracy:89},
                {id:"DA14",menu:"studio",ic:"🎬",nm:"콘텐츠 트렌드 수집",desc:"SNS·유튜브 기록관리 콘텐츠 트렌드·바이럴 데이터 수집",src:["YouTube API","Instagram","TikTok","네이버"],cycle:"일 1회",api:"SNS API",status:"active",lastRun:"2026-02-08 04:00",items:8500,accuracy:87},
                {id:"DA15",menu:"compensation",ic:"🔄",nm:"보완현황 수집",desc:"기관별 기록관리 개선과제·이행실적·진행률 추적",src:["기관 보고서","평가결과","공시자료"],cycle:"월 1회",api:"크롤링",status:"active",lastRun:"2026-02-01 00:00",items:720,accuracy:93},
                {id:"DA16",menu:"deadline",ic:"⏰",nm:"마감일정 수집",desc:"법정 의무일정(생산현황통보·이관·평가) 자동 추적·알림",src:["법령DB","기관 일정","국가기록원 공지"],cycle:"주 1회",api:"크롤링",status:"active",lastRun:"2026-02-07 06:00",items:576,accuracy:98},
                {id:"DA17",menu:"disposal",ic:"🗑️",nm:"평가폐기 수집",desc:"보존기간 만료 기록물·폐기심사·이관 현황 수집",src:["RMS 데이터","기관 보고서","국가기록원"],cycle:"월 1회",api:"API",status:"active",lastRun:"2026-02-01 00:00",items:4800,accuracy:96},
                {id:"DA18",menu:"report",ic:"📑",nm:"보고서 데이터 수집",desc:"기관별 기록관리 현황보고서 원시 데이터 수집·검증",src:["기관 보고서","통계DB","평가결과"],cycle:"분기 1회",api:"크롤링+API",status:"active",lastRun:"2026-01-15 00:00",items:576,accuracy:95},
                {id:"DA19",menu:"diagnosis",ic:"🧠",nm:"AI진단 데이터 수집",desc:"기관별 진단 지표 원시데이터·벤치마크 수집",src:["평가결과","통계DB","해외 벤치마크"],cycle:"월 1회",api:"API+크롤링",status:"active",lastRun:"2026-02-01 00:00",items:2880,accuracy:94},
                {id:"DA20",menu:"stats",ic:"📈",nm:"통계 데이터 수집",desc:"소장량·인력·예산·디지털화율 연도별 시계열 데이터 수집",src:["국가통계포털","기관 연보","예산서"],cycle:"분기 1회",api:"KOSIS API",status:"active",lastRun:"2026-01-15 00:00",items:28800,accuracy:97},
                {id:"DA21",menu:"compare",ic:"📊",nm:"비교 데이터 수집",desc:"기관 간 비교용 표준화 지표 수집 및 정규화",src:["통계DB","평가결과","기관 공시"],cycle:"월 1회",api:"API",status:"active",lastRun:"2026-02-01 00:00",items:7200,accuracy:96},
                {id:"DA22",menu:"ranking",ic:"🏅",nm:"랭킹 데이터 수집",desc:"기관 종합점수·영역별 점수 산출 원시데이터 수집",src:["평가결과","통계DB","진단결과"],cycle:"월 1회",api:"내부API",status:"active",lastRun:"2026-02-01 00:00",items:720,accuracy:97},
                {id:"DA23",menu:"command",ic:"🎛️",nm:"관제 로그 수집",desc:"플랫폼 사용로그·명령실행이력·오류로그 수집 분석",src:["시스템로그","사용자행동","에러트래커"],cycle:"실시간",api:"내부API",status:"active",lastRun:"2026-02-08 12:30",items:150000,accuracy:99},
                {id:"DA24",menu:"map",ic:"🗺️",nm:"지리정보 수집",desc:"기관 위치·좌표·교통정보·주변환경 데이터 수집",src:["국토정보","기관 주소DB","지도API"],cycle:"분기 1회",api:"지도API",status:"active",lastRun:"2026-01-15 00:00",items:144,accuracy:99},
                {id:"DA25",menu:"board",ic:"💬",nm:"게시판 모더레이션",desc:"소통게시판 게시글 모니터링·스팸필터·자동분류",src:["게시판DB","사용자신고","AI필터"],cycle:"실시간",api:"내부API",status:"active",lastRun:"2026-02-08 12:30",items:3200,accuracy:95},
                {id:"DA26",menu:"laws",ic:"📚",nm:"법령 업데이트 수집",desc:"기록관리 관련 법령 제·개정·폐지 실시간 추적",src:["법제처 API","관보","국회입법예고"],cycle:"일 1회",api:"법제처API",status:"active",lastRun:"2026-02-08 06:00",items:47,accuracy:99},
                {id:"DA27",menu:"eduMgmt",ic:"🎓",nm:"교육과정 수집",desc:"기록관리 교육과정·수강현황·수료실적 데이터 수집",src:["국가기록원 교육","K-MOOC","기관 교육DB"],cycle:"주 1회",api:"크롤링+API",status:"active",lastRun:"2026-02-07 06:00",items:1200,accuracy:93},
                {id:"DA28",menu:"rmHistory",ic:"📜",nm:"발전사 자료 수집",desc:"한국 기록관리 역사적 사건·이정표 신규 자료 발굴",src:["학술DB","관보 아카이브","구술기록"],cycle:"분기 1회",api:"NLP분석",status:"idle",lastRun:"2026-01-15 00:00",items:38,accuracy:90},
                {id:"DA29",menu:"jobs",ic:"💼",nm:"채용·입시 수집",desc:"기록관리 분야 채용공고·자격시험·대학원 입시 정보 수집",src:["채용사이트 53곳","큐넷","대학원 공지"],cycle:"일 1회",api:"크롤링",status:"active",lastRun:"2026-02-08 07:00",items:136,accuracy:92},
                {id:"DA30",menu:"briefing",ic:"🇰🇷",nm:"글로벌 데이터 수집",desc:"UNESCO·해외 기록관리 기관 동향·통계 데이터 수집",src:["UNESCO","ICA","NARA","TNA"],cycle:"월 1회",api:"API+크롤링",status:"active",lastRun:"2026-02-01 00:00",items:450,accuracy:88},
                {id:"DA31",menu:"guide",ic:"📖",nm:"가이드 자동생성",desc:"메뉴 변경 감지 시 플랫폼 가이드 자동 업데이트",src:["시스템 메타데이터","메뉴 설정","UI 변경로그"],cycle:"변경 시",api:"내부API",status:"active",lastRun:"2026-02-08 10:00",items:32,accuracy:99},
                {id:"DA32",menu:"intro",ic:"🌏",nm:"기록관리 개론 수집",desc:"기록관리 기본 개념·체계 변경 사항 추적 및 콘텐츠 갱신",src:["법령DB","교과서","ICA 표준"],cycle:"분기 1회",api:"NLP분석",status:"idle",lastRun:"2026-01-15 00:00",items:15,accuracy:95}];
              const actCnt=DA.filter(d=>d.status==="active").length;
              const totalItems=DA.reduce((s,d)=>s+d.items,0);
              const avgAcc=Math.round(DA.reduce((s,d)=>s+d.accuracy,0)/DA.length);
              return <>
                <P ac="#0891B2">
                  <div style={{fontSize:14,fontWeight:900,color:"#67E8F9",marginBottom:4}}>🔄 데이터 수집·업데이트 에이전트</div>
                  <div style={S.f9a}>36개 메뉴 각각에 전담 에이전트가 배치되어 자동으로 데이터를 수집하고 업데이트합니다.</div>
                  <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:6,marginTop:8}}>
                    {[{l:"전체 에이전트",v:DA.length+"종",c:"#0891B2",ic:"🤖"},{l:"가동 중",v:actCnt+"종",c:"#10B981",ic:"✅"},{l:"수집 데이터",v:totalItems.toLocaleString()+"건",c:"#F59E0B",ic:"📦"},{l:"평균 정확도",v:avgAcc+"%",c:"#8B5CF6",ic:"🎯"}].map((s,i)=><div key={i} style={{padding:8,borderRadius:8,background:s.c+"08",border:"1px solid "+s.c+"20",textAlign:"center"}}><div style={{fontSize:12}}>{s.ic}</div><div style={{fontSize:14,fontWeight:900,color:s.c}}>{s.v}</div><div style={{fontSize:7,color:T.textMuted}}>{s.l}</div></div>)}
                  </div>
                </P>
                {DA.map(d=><div key={d.id} style={{padding:10,marginBottom:3,borderRadius:10,background:(T.id==="light")?"rgba(255,255,255,0.92)":T.panelBg,borderLeft:"3px solid "+(d.status==="active"?"#10B981":"#F59E0B"),border:"1px solid "+T.cardBorder,cursor:"pointer"}} onClick={()=>setTab(d.menu)}>
                  <div style={S.row4}>
                    <span style={{fontSize:14}}>{d.ic}</span>
                    <div style={{flex:1}}>
                      <div style={{display:"flex",alignItems:"center",gap:4}}>
                        <span style={{fontSize:7,padding:"1px 5px",borderRadius:4,background:d.status==="active"?"rgba(16,185,129,0.1)":"rgba(245,158,11,0.1)",color:d.status==="active"?"#10B981":"#F59E0B",fontWeight:700}}>{d.status==="active"?"● 가동중":"◐ 대기"}</span>
                        <span style={{fontSize:7,color:T.textDim}}>{d.id}</span>
                        <span style={S.f11w}>{d.nm}</span>
                      </div>
                      <div style={{fontSize:8,color:T.textSub,marginTop:2}}>{d.desc}</div>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontSize:9,fontWeight:700,color:"#67E8F9"}}>{d.items.toLocaleString()}건</div>
                      <div style={{fontSize:7,color:T.textMuted}}>정확도 {d.accuracy}%</div>
                    </div>
                  </div>
                  <div style={{display:"flex",gap:4,flexWrap:"wrap",marginTop:4}}>
                    <span style={{fontSize:7,color:T.textDim}}>📡 소스:</span>
                    {d.src.map((s,i)=><span key={i} style={{fontSize:6,padding:"1px 4px",borderRadius:3,background:T.panelBg,color:T.textSub}}>{s}</span>)}
                    <span style={{marginLeft:"auto",fontSize:7,color:T.textDim}}>🔄 {d.cycle}</span>
                    <span style={{fontSize:7,color:T.textDim}}>⏱️ {d.lastRun}</span>
                    <span style={{fontSize:7,padding:"1px 4px",borderRadius:3,background:"rgba(8,145,178,0.1)",color:"#0891B2"}}>{d.api}</span>
                    <span onClick={async(e)=>{
                      e.stopPropagation();const el=e.target;el.textContent="분석중...";
                      const r=await AI.ask("AI 에이전트 성능 분석가입니다. 이 에이전트의 상태를 진단하고 1~2문장으로 개선 제안하세요.",
                        d.nm+": 정확도 "+d.accuracy+"%, "+d.items+"건, 주기 "+d.cycle+", 소스 "+d.src.join(",")+", API "+d.api,{maxTokens:200});
                      el.textContent="🤖";setModal("🤖 "+d.nm+" 분석:\n\n"+(r||"분석 실패"));
                    }} style={{fontSize:7,padding:"1px 5px",borderRadius:3,background:"rgba(139,92,246,0.1)",color:"#A78BFA",cursor:"pointer"}}>🤖</span>
                  </div>
                </div>)}
              </>;
            })()}

            <RL items={[{ic:"🧠",lb:"AI진단",t:"diagnosis"},{ic:"📚",lb:"법령DB",t:"laws"},{ic:"💬",lb:"소통게시판",t:"board"},{ic:"📊",lb:"총괄현황",t:"dashboard"}]} c="#0891B2" setTab={setTab} />

            <AIQ title="AI 에이전트 최적화" placeholder="예: 데이터 수집 정확도를 높이려면?" systemPrompt="AI 에이전트 시스템 전문가입니다. 에이전트 성능 개선 전략을 3~5문장으로 제시하세요." contextFn={()=>"27개 수집 에이전트, 평균 정확도 94%, 총 229,000+ 데이터"}/>
            <NavLinks current="agents" />
          </div>
        )}

        {tab === "collab" && (
          <div style={S.col}>
            <div style={{display:"flex",gap:4,flexWrap:"wrap",borderBottom:"1px solid rgba(255,255,255,0.06)",paddingBottom:8}}>
              {[
                {id:"strategy",ic:"🎯",lb:"전략 로드맵"},
                {id:"network",ic:"🕸️",lb:"협력 네트워크"},
                {id:"programs",ic:"📅",lb:"협력 프로그램"},
                {id:"matching",ic:"🤝",lb:"AI 매칭"},
                {id:"projects",ic:"🚀",lb:"공동 프로젝트"},
                {id:"list",ic:"📋",lb:"협력 현황"}].map(st=>(
                <button key={st.id} onClick={()=>setCollabView(st.id)}
                  style={{padding:"5px 12px",borderRadius:14,border:"1px solid "+(collabView===st.id?"#3B82F6":"#1E293B"),background:collabView===st.id?"rgba(59,130,246,0.12)":"transparent",color:collabView===st.id?"#93C5FD":"#4B5563",cursor:"pointer",fontSize:10,fontWeight:collabView===st.id?700:400}}>
                  {st.ic} {st.lb}
                </button>
              ))}
            </div>
            <div style={{display:"grid",gridTemplateColumns:gc("repeat(6,1fr)"),gap:6}}>
              {(() => {
                const fc = COLLABS;
                const avgS = Math.round(fc.reduce((s, c) => s + c.s, 0) / fc.length);
                const ids = new Set(); fc.forEach(c => { ids.add(c.from); ids.add(c.to); });
                const stratAvg = Math.round(COLLAB_STRATEGIES.reduce((s,st)=>s+st.phases.reduce((ps,p)=>ps+p.progress,0)/st.phases.length,0)/COLLAB_STRATEGIES.length);
                return [
                  { l: "협력 건수", v: fc.length, u: "건", c: "#3B82F6" },
                  { l: "평균 진행률", v: avgS, u: "%", c: "#10B981" },
                  { l: "전략과제", v: COLLAB_STRATEGIES.length, u: "개", c: "#7C3AED" },
                  { l: "전략 진행률", v: stratAvg, u: "%", c: "#F59E0B" },
                  { l: "협력프로그램", v: COLLAB_PROGRAMS.length, u: "개", c: "#0891B2" },
                  { l: "참여기관", v: ids.size, u: "개", c: "#BE185D" }].map((s, i) => (
                  <P key={i} style={{textAlign:"center",padding:8}}>
                    <div style={{fontSize:7,color:"#4B5563"}}>{s.l}</div>
                    <div style={{fontSize:18,fontWeight:800,color:s.c}}>{s.v}<span style={{fontSize:8}}>{s.u}</span></div>
                  </P>
                ));
              })()}
            </div>
            {collabView === "strategy" && (
              <div style={S.col}>
                <P ac="#3B82F6" style={{padding:14}}>
                  <div style={{fontSize:13,fontWeight:700,color:T.accentSub,marginBottom:6}}>🎯 기관협력 비전</div>
                  <div style={{fontSize:10,color:T.textSub,lineHeight:1.7}}>
                    143개 기록관리 기관이 <strong style={{color:T.text}}>상호 연결·상생·발전</strong>하는 기록유산 생태계를 구축합니다.
                    정책·디지털·교육·보존·국제 6대 전략축을 중심으로, 각 기관의 강점을 살려 약점을 보완하고,
                    기록관리의 <strong style={{color:"#F59E0B"}}>정책 역량</strong>, <strong style={{color:"#0891B2"}}>디지털 혁신</strong>, <strong style={{color:"#7C3AED"}}>전문인력 양성</strong>,
                    <strong style={{color:"#10B981"}}>지역 활성화</strong>, <strong style={{color:"#1D4ED8"}}>국제 위상</strong>, <strong style={{color:"#BE185D"}}>민간 확산</strong>을 동시에 달성합니다.
                  </div>
                </P>

                {COLLAB_STRATEGIES.map(st => {
                  const overallProg = Math.round(st.phases.reduce((s,p)=>s+p.progress,0)/st.phases.length);
                  return (
                    <P key={st.id} ac={st.color}>
                      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                        <div style={{width:42,height:42,borderRadius:11,background:st.color+"15",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>{st.icon}</div>
                        <div style={{flex:1}}>
                          <div style={{fontSize:13,fontWeight:700,color:st.color}}>{st.title}</div>
                          <div style={{fontSize:9,color:T.textMuted,marginTop:2}}>{st.goal}</div>
                        </div>
                        <div style={{textAlign:"center",background:st.color+"10",padding:"8px 14px",borderRadius:8}}>
                          <div style={{fontSize:22,fontWeight:800,color:st.color}}>{overallProg}%</div>
                          <div style={S.f7}>전체 진행률</div>
                        </div>
                      </div>
                      <div style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:8}}>
                        <span style={{fontSize:8,color:T.textDim}}>주관:</span>
                        {st.lead.map(id=>{const inst=fI(id);return inst?<span key={id} onClick={()=>goInst(inst)} style={{fontSize:8,padding:"1px 6px",borderRadius:8,background:st.color+"15",color:st.color,cursor:"pointer",fontWeight:700}}>{inst.name}</span>:null;})}
                        <span style={{fontSize:8,color:T.textDim,marginLeft:4}}>협력:</span>
                        {st.partners.map(id=>{const inst=fI(id);return inst?<span key={id} onClick={()=>goInst(inst)} style={{fontSize:8,padding:"1px 6px",borderRadius:8,background:T.card,color:T.textSub,cursor:"pointer"}}>{inst.name}</span>:null;})}
                      </div>
                      <div style={{display:"grid",gridTemplateColumns:gc("repeat(")+st.phases.length+",1fr)",gap:4,marginBottom:8}}>
                        {st.phases.map((p,pi)=>(
                          <div key={pi} style={{padding:"6px 8px",borderRadius:6,background:p.progress>0?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.15)",border:"1px solid "+(p.status==="완료"?"#10B98130":p.status==="진행중"?st.color+"30":"#1E293B")}}>
                            <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                              <span style={{fontSize:7,color:p.status==="완료"?"#10B981":p.status==="진행중"?st.color:T.textDim,fontWeight:600}}>
                                {p.status==="완료"?"✅":p.status==="진행중"?"🔄":"⏳"} {p.status}
                              </span>
                              <span style={S.f7}>{p.period}</span>
                            </div>
                            <div style={{fontSize:8,color:(T.id==="light")?"#475569":T.text,fontWeight:500,marginBottom:3}}>{p.name}</div>
                            <Bar v={p.progress} c={p.status==="완료"?"#10B981":st.color} ht={3} />
                          </div>
                        ))}
                      </div>
                      <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:8}}>
                        <div>
                          <div style={{fontSize:9,fontWeight:600,color:"#10B981",marginBottom:4}}>✨ 기대효과</div>
                          {st.benefits.map((b,bi)=><div key={bi} style={{fontSize:8,color:T.textSub,marginBottom:2}}>• {b}</div>)}
                        </div>
                        <div>
                          <div style={{fontSize:9,fontWeight:600,color:"#F59E0B",marginBottom:4}}>📊 핵심 KPI</div>
                          {st.kpi.map((k,ki)=>(
                            <div key={ki} style={{marginBottom:4}}>
                              <div style={{display:"flex",justifyContent:"space-between",fontSize:8,marginBottom:1}}>
                                <span style={{color:T.textSub}}>{k.name}</span>
                                <span style={{color:T.text,fontWeight:600}}>{k.current} → {k.target}</span>
                              </div>
                              <Bar v={typeof k.current==="number"?Math.round(k.current/k.target*100):50} c={st.color} ht={3} />
                            </div>
                          ))}
                        </div>
                      </div>
                      <div style={{marginTop:6,padding:"4px 8px",borderRadius:4,background:"rgba(29,78,216,0.06)",fontSize:8,color:T.textMuted}}>
                        📜 <strong style={{color:T.accentSub}}>관련 정책:</strong> {st.policy}
                      </div>
                    </P>
                  );
                })}
              </div>
            )}
            {collabView === "network" && (
              <div style={S.col}>
                <P ac="#3B82F6">
                  <div style={{fontSize:12,fontWeight:600,color:T.accentSub,marginBottom:10}}>🕸️ 기관유형 간 협력 밀도 매트릭스</div>
                  <div style={{fontSize:9,color:T.textMuted,marginBottom:8}}>각 셀은 두 기관유형 간의 협력 건수와 평균 진행률을 나타냅니다. 진할수록 밀접한 관계입니다.</div>
                  <div style={{overflowX:"auto"}}>
                    <table style={{width:"100%",borderCollapse:"collapse",fontSize:8}}>
                      <thead>
                        <tr>
                          <th style={{padding:4,textAlign:"left",color:"#4B5563"}}></th>
                          {Object.entries(ORG_TYPES).map(([k,v])=>(
                            <th key={k} style={{padding:4,textAlign:"center",color:v.color,fontSize:7,width:65}}>{v.icon}<br/>{v.name.slice(0,4)}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(ORG_TYPES).map(([rk,rv])=>(
                          <tr key={rk}>
                            <td style={{padding:4,color:rv.color,fontWeight:600,fontSize:7}}>{rv.icon} {rv.name.slice(0,4)}</td>
                            {Object.entries(ORG_TYPES).map(([ck,cv])=>{
                              const pairs = COLLABS.filter(c=>{
                                const ft=fI(c.from)?.type, tt=fI(c.to)?.type;
                                return (ft===rk&&tt===ck)||(ft===ck&&tt===rk);
                              });
                              const cnt = pairs.length;
                              const avg = cnt ? Math.round(pairs.reduce((s,c)=>s+c.s,0)/cnt) : 0;
                              const opacity = Math.min(cnt/10, 1);
                              return (
                                <td key={ck} style={{padding:3,textAlign:"center",background:cnt>0?`rgba(59,130,246,${opacity*0.15})`:"transparent",borderRadius:3,border:"1px solid rgba(255,255,255,0.02)"}}>
                                  {cnt>0 ? <div><div style={{fontWeight:700,color:T.text}}>{cnt}</div><div style={{color:avg>=80?"#10B981":avg>=70?"#3B82F6":"#F59E0B",fontSize:7}}>{avg}%</div></div> : <span style={{color:"#1E293B"}}>-</span>}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </P>
                <P ac="#7C3AED">
                  <div style={{fontSize:12,fontWeight:600,color:"#C4B5FD",marginBottom:10}}>🌟 핵심 허브 기관 TOP 10</div>
                  <div style={{fontSize:9,color:T.textMuted,marginBottom:8}}>협력 건수가 가장 많은 기관 — 네트워크의 중심축 역할을 합니다.</div>
                  {(() => {
                    const hubMap = {};
                    COLLABS.forEach(c=>{
                      hubMap[c.from]=(hubMap[c.from]||0)+1;
                      hubMap[c.to]=(hubMap[c.to]||0)+1;
                    });
                    return Object.entries(hubMap).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([id,cnt],i)=>{
                      const inst = fI(id);
                      if(!inst) return null;
                      const tp = ORG_TYPES[inst.type];
                      const pct = Math.round(cnt/COLLABS.length*100);
                      return (
                        <div key={id} style={{display:"flex",alignItems:"center",gap:8,padding:"5px 0",borderBottom:"1px solid rgba(255,255,255,0.03)"}}>
                          <span style={{width:20,fontSize:10,fontWeight:700,color:i<3?"#F59E0B":"#4B5563",textAlign:"center"}}>{i<3?["🥇","🥈","🥉"][i]:i+1}</span>
                          <span style={{fontSize:12}}>{tp?.icon}</span>
                          <span onClick={()=>goInst(inst)} style={{flex:1,fontSize:10,fontWeight:600,color:(T.id==="light")?"#475569":T.text,cursor:"pointer"}}>{inst.name}</span>
                          <div style={{width:120}}><Bar v={Math.min(pct*3,100)} c={tp?.color} ht={4} /></div>
                          <span style={{fontSize:11,fontWeight:700,color:T.text,width:35,textAlign:"right"}}>{cnt}건</span>
                          <span style={{fontSize:8,color:"#4B5563",width:25}}>{pct}%</span>
                        </div>
                      );
                    });
                  })()}
                </P>
                <P ac="#EF4444">
                  <div style={{fontSize:12,fontWeight:600,color:"#FCA5A5",marginBottom:10}}>⚠️ 협력 사각지대 — 연결 강화 필요 기관</div>
                  <div style={{fontSize:9,color:T.textMuted,marginBottom:8}}>협력 건수가 2건 이하인 기관입니다. 네트워크에 편입시켜 상생 기회를 만들어야 합니다.</div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
                    {(() => {
                      const hubMap = {};
                      COLLABS.forEach(c=>{
                        hubMap[c.from]=(hubMap[c.from]||0)+1;
                        hubMap[c.to]=(hubMap[c.to]||0)+1;
                      });
                      return INSTITUTIONS.filter(inst=>!hubMap[inst.id]||hubMap[inst.id]<=2).slice(0,30).map(inst=>{
                        const tp = ORG_TYPES[inst.type];
                        const cnt = hubMap[inst.id]||0;
                        return (
                          <span key={inst.id} onClick={()=>goInst(inst)} style={{fontSize:8,padding:"2px 8px",borderRadius:8,background:"rgba(239,68,68,0.06)",color:cnt===0?"#EF4444":"#F59E0B",border:"1px solid "+(cnt===0?"#EF444420":"#F59E0B20"),cursor:"pointer"}}>
                            {tp?.icon} {inst.name} ({cnt}건)
                          </span>
                        );
                      });
                    })()}
                  </div>
                </P>
                <P ac="#10B981">
                  <div style={{fontSize:12,fontWeight:600,color:"#6EE7B7",marginBottom:10}}>🏘️ 지역별 협력 클러스터</div>
                  <div style={{display:"grid",gridTemplateColumns:gc("repeat(auto-fill,minmax(200px,1fr))"),gap:6}}>
                    {REGIONS.filter(r=>r!=="전체").map(region=>{
                      const regionInsts = INSTITUTIONS.filter(i=>i.region===region);
                      const regionCollabs = COLLABS.filter(c=>{
                        const fi=fI(c.from), ti=fI(c.to);
                        return fi?.region===region || ti?.region===region;
                      });
                      if(regionInsts.length===0) return null;
                      const avgScore = Math.round(regionInsts.reduce((s,i)=>s+getAvg(i),0)/regionInsts.length);
                      return (
                        <div key={region} style={{padding:8,borderRadius:8,background:T.panelBg,border:"1px solid rgba(16,185,129,0.1)"}}>
                          <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                            <span style={{fontSize:10,fontWeight:700,color:T.text}}>{region}</span>
                            <span style={{fontSize:8,color:"#4B5563"}}>{regionInsts.length}개 기관 · {regionCollabs.length}건 협력</span>
                          </div>
                          <div style={{display:"flex",gap:2,flexWrap:"wrap"}}>
                            {regionInsts.slice(0,6).map(inst=>{
                              const tp=ORG_TYPES[inst.type];
                              return <span key={inst.id} onClick={()=>goInst(inst)} style={{fontSize:7,padding:"1px 4px",borderRadius:4,background:tp?.color+"10",color:tp?.color,cursor:"pointer"}}>{tp?.icon}{inst.name.slice(0,5)}</span>;
                            })}
                            {regionInsts.length>6 && <span style={S.f7}>+{regionInsts.length-6}</span>}
                          </div>
                          <div style={{marginTop:4}}><Bar v={avgScore} c="#10B981" h={3}/></div>
                          <div style={{fontSize:7,color:"#4B5563",textAlign:"right"}}>평균 {avgScore}점</div>
                        </div>
                      );
                    })}
                  </div>
                </P>
              </div>
            )}
            {collabView === "programs" && (
              <div style={S.col}>
                <P ac="#0891B2" style={{padding:14}}>
                  <div style={{fontSize:13,fontWeight:700,color:"#67E8F9",marginBottom:4}}>📅 기관 협력 프로그램 운영 현황</div>
                  <div style={S.f9a}>정기적 네트워킹·교류·공동사업을 통해 기관 간 신뢰를 구축하고 실질적 상생 성과를 창출합니다.</div>
                </P>
                {COLLAB_PROGRAMS.map(prog=>(
                  <P key={prog.id} ac="#0891B2">
                    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                      <div style={{width:38,height:38,borderRadius:10,background:"rgba(8,145,178,0.12)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>{prog.icon}</div>
                      <div style={{flex:1}}>
                        <div style={{fontSize:12,fontWeight:700,color:T.text}}>{prog.name}</div>
                        <div style={{fontSize:9,color:T.textMuted}}>{prog.desc}</div>
                      </div>
                      <B c="#0891B2">{prog.freq}</B>
                    </div>
                    <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:8,marginBottom:8}}>
                      <div>
                        <div style={{fontSize:9,fontWeight:600,color:T.accentSub,marginBottom:4}}>🎯 주요 활동</div>
                        {prog.activities.map((a,ai)=><div key={ai} style={{fontSize:8,color:T.textSub,marginBottom:2}}>▸ {a}</div>)}
                      </div>
                      <div>
                        <div style={{fontSize:9,fontWeight:600,color:"#10B981",marginBottom:4}}>📈 성과</div>
                        <div style={{fontSize:9,color:T.text,fontWeight:500}}>{prog.impact}</div>
                        <div style={{fontSize:9,fontWeight:600,color:"#F59E0B",marginTop:8,marginBottom:4}}>🏛️ 참여기관</div>
                        <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>
                          {prog.participants.map(id=>{const inst=fI(id);return inst?<span key={id} onClick={()=>goInst(inst)} style={{fontSize:7,padding:"1px 5px",borderRadius:6,background:T.card,color:(T.id==="light")?"#475569":T.text,cursor:"pointer"}}>{inst.name}</span>:null;})}
                        </div>
                      </div>
                    </div>
                  </P>
                ))}
              </div>
            )}
            {collabView === "matching" && (
              <div style={S.col}>
                <P ac="#F59E0B" style={{padding:14}}>
                  <div style={{fontSize:13,fontWeight:700,color:"#FCD34D",marginBottom:4}}>🤝 AI 기반 협력 매칭 시스템</div>
                  <div style={S.f9a}>각 기관의 강·약점 데이터를 분석하여 최적의 협력 파트너를 자동으로 추천합니다. 강한 기관이 약한 기관을 돕고, 서로 다른 강점을 교환하여 모두가 발전합니다.</div>
                </P>
                {COLLAB_MATCHING_RULES.map(rule=>(
                  <P key={rule.condition} ac={rule.color}>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                      <div style={{width:36,height:36,borderRadius:9,background:rule.color+"15",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>{rule.icon}</div>
                      <div style={{flex:1}}>
                        <div style={{fontSize:12,fontWeight:700,color:rule.color}}>{rule.label}</div>
                        <div style={{fontSize:9,color:T.textMuted}}>{rule.desc}</div>
                      </div>
                    </div>
                    <div style={{display:"flex",flexDirection:"column",gap:4}}>
                      {(()=>{
                        if(rule.method==="high_helps_low"){
                          const sorted = [...INSTITUTIONS].sort((a,b)=>a[rule.field]-b[rule.field]);
                          const weak = sorted.slice(0,5);
                          const strong = sorted.slice(-5).reverse();
                          return weak.map((w,wi)=>{
                            const s = strong[wi % strong.length];
                            const gap = s[rule.field] - w[rule.field];
                            const wTp = ORG_TYPES[w.type], sTp = ORG_TYPES[s.type];
                            return (
                              <div key={wi} style={{display:"flex",alignItems:"center",gap:6,padding:"5px 8px",borderRadius:6,background:T.panelBg}}>
                                <span onClick={()=>goInst(s)} style={{fontSize:9,fontWeight:600,color:"#10B981",cursor:"pointer",flex:1}}>{sTp?.icon} {s.name} <span style={{fontSize:8,color:"#4B5563"}}>({s[rule.field]})</span></span>
                                <span style={{fontSize:10,color:rule.color}}>→ 지원 →</span>
                                <span onClick={()=>goInst(w)} style={{fontSize:9,fontWeight:600,color:"#EF4444",cursor:"pointer",flex:1}}>{wTp?.icon} {w.name} <span style={{fontSize:8,color:"#4B5563"}}>({w[rule.field]})</span></span>
                                <B c={rule.color}>격차 {gap}점</B>
                              </div>
                            );
                          });
                        } else if(rule.method==="same_region"){
                          const regions = ["서울","경기","부산","대구","광주"];
                          return regions.map(region=>{
                            const insts = INSTITUTIONS.filter(i=>i.region===region).slice(0,4);
                            return (
                              <div key={region} style={{display:"flex",alignItems:"center",gap:6,padding:"5px 8px",borderRadius:6,background:T.panelBg}}>
                                <span style={{fontSize:9,fontWeight:700,color:"#10B981",width:30}}>{region}</span>
                                <div style={{display:"flex",gap:3,flex:1,flexWrap:"wrap"}}>
                                  {insts.map(inst=>{const tp=ORG_TYPES[inst.type]; return <span key={inst.id} onClick={()=>goInst(inst)} style={{fontSize:8,padding:"1px 5px",borderRadius:6,background:tp?.color+"10",color:tp?.color,cursor:"pointer"}}>{inst.name}</span>;})}
                                </div>
                                <span style={{fontSize:8,color:"#4B5563"}}>{insts.length}개 기관 클러스터</span>
                              </div>
                            );
                          });
                        } else if(rule.method==="complementary"){
                          const pairs = [];
                          const fields = ["digital","preservation","access","education"];
                          for(let i=0;i<INSTITUTIONS.length&&pairs.length<5;i++){
                            for(let j=i+1;j<INSTITUTIONS.length&&pairs.length<5;j++){
                              const a=INSTITUTIONS[i], b=INSTITUTIONS[j];
                              const aStr=fields.reduce((m,f)=>a[f]>a[m]?f:m,"digital");
                              const bStr=fields.reduce((m,f)=>b[f]>b[m]?f:m,"digital");
                              const aWk=fields.reduce((m,f)=>a[f]<a[m]?f:m,"digital");
                              const bWk=fields.reduce((m,f)=>b[f]<b[m]?f:m,"digital");
                              if(aStr===bWk && bStr===aWk && a[aStr]-b[aStr]>=rule.threshold){
                                pairs.push({a,b,aStr,bStr});
                              }
                            }
                          }
                          return pairs.map((p,pi)=>{
                            const aTp=ORG_TYPES[p.a.type], bTp=ORG_TYPES[p.b.type];
                            const fLabel={digital:"디지털",preservation:"보존",access:"접근",education:"교육"};
                            return (
                              <div key={pi} style={{display:"flex",alignItems:"center",gap:6,padding:"5px 8px",borderRadius:6,background:T.panelBg}}>
                                <span onClick={()=>goInst(p.a)} style={{fontSize:9,fontWeight:600,color:(T.id==="light")?"#475569":T.text,cursor:"pointer",flex:1}}>{aTp?.icon} {p.a.name}</span>
                                <div style={{textAlign:"center",fontSize:7}}>
                                  <div style={{color:"#3B82F6"}}>⟵ {fLabel[p.bStr]} 공유</div>
                                  <div style={{color:"#F59E0B"}}>{fLabel[p.aStr]} 공유 ⟶</div>
                                </div>
                                <span onClick={()=>goInst(p.b)} style={{fontSize:9,fontWeight:600,color:(T.id==="light")?"#475569":T.text,cursor:"pointer",flex:1,textAlign:"right"}}>{bTp?.icon} {p.b.name}</span>
                              </div>
                            );
                          });
                        } else if(rule.method==="same_type"){
                          return Object.entries(ORG_TYPES).slice(0,5).map(([tk,tv])=>{
                            const insts = INSTITUTIONS.filter(i=>i.type===tk);
                            const top = [...insts].sort((a,b)=>getAvg(b)-getAvg(a)).slice(0,1)[0];
                            const bottom = [...insts].sort((a,b)=>getAvg(a)-getAvg(b)).slice(0,1)[0];
                            if(!top||!bottom||top.id===bottom.id) return null;
                            return (
                              <div key={tk} style={{display:"flex",alignItems:"center",gap:6,padding:"5px 8px",borderRadius:6,background:T.panelBg}}>
                                <span style={{fontSize:10}}>{tv.icon}</span>
                                <span style={{fontSize:9,fontWeight:600,color:tv.color,width:50}}>{tv.name}</span>
                                <span onClick={()=>goInst(top)} style={{fontSize:9,color:"#10B981",cursor:"pointer",flex:1}}>🏆 {top.name} ({getAvg(top)})</span>
                                <span style={{fontSize:9,color:"#F59E0B"}}>→ 멘토링 →</span>
                                <span onClick={()=>goInst(bottom)} style={{fontSize:9,color:"#EF4444",cursor:"pointer",flex:1}}>{bottom.name} ({getAvg(bottom)})</span>
                              </div>
                            );
                          });
                        }
                        return null;
                      })()}
                    </div>
                  </P>
                ))}
              </div>
            )}
            {collabView === "projects" && (
              <div style={S.col}>
                <P ac="#7C3AED" style={{padding:14}}>
                  <div style={{fontSize:13,fontWeight:700,color:"#C4B5FD",marginBottom:4}}>🚀 연도별 공동 프로젝트 로드맵</div>
                  <div style={S.f9a}>기관 협력을 통해 추진하는 구체적 공동 프로젝트와 마일스톤입니다.</div>
                </P>
                {[
                  {year:"2025 상반기",color:"#0891B2",projects:[
                    {name:"기록관리 메타데이터 표준 통일안 v2.0",lead:["NAK","REC_MOIS"],type:"정책",status:65,desc:"ISO 15489·KS 표준 기반 전 기관 공통 메타데이터 스키마 확정"},
                    {name:"AI 기록분류 파일럿 (5개 기관)",lead:["NAK","KISTI"],type:"디지털",status:55,desc:"국가기록원·KISTI 공동 개발 AI 모델을 5개 시범기관에 적용"},
                    {name:"전문요원 역량강화 온라인 플랫폼 베타",lead:["NAK","GNA"],type:"교육",status:60,desc:"LMS 기반 교육 플랫폼 구축, 20개 교육과정 탑재"},
                    {name:"민간기업 기록관리 가이드라인 발간",lead:["NAK"],type:"정책",status:65,desc:"대기업·중소기업·NGO별 맞춤 가이드라인 3종 발간"}]},
                  {year:"2025 하반기",color:"#3B82F6",projects:[
                    {name:"통합 기록검색 API v1.0 출시",lead:["NAK","KISTI","NLK"],type:"디지털",status:15,desc:"12개 주요 기관 기록물 통합검색 RESTful API 오픈"},
                    {name:"보존과학 공동연구소 설립 추진",lead:["NAK","NMK","PR_CHA"],type:"보존",status:10,desc:"보존처리·복원·환경관리 공동 연구시설 설립 타당성 조사"},
                    {name:"지역기록 발굴 공동조사 1차 (5개 지역)",lead:["SMA","GNA"],type:"지역",status:20,desc:"서울·경기·부산·광주·제주 지역 구술기록·생활기록 수집"},
                    {name:"아시아 기록관리 포럼 창립 총회",lead:["NAK","NMK"],type:"국제",status:10,desc:"한·일·중·대만·동남아 기록관리 기관 협력 포럼 창립"}]},
                  {year:"2026",color:"#7C3AED",projects:[
                    {name:"시민 기록유산 포털 정식 오픈",lead:["NAK","NLK","KISTI"],type:"디지털",status:0,desc:"144개 기관 기록물을 시민이 검색·열람·활용할 수 있는 통합 포털"},
                    {name:"AI 기록관리 툴킷 전 기관 배포",lead:["NAK","KISTI"],type:"디지털",status:0,desc:"분류·평가·검색·OCR AI 도구를 전 기관에 무상 배포"},
                    {name:"K-Archives 국제 브랜드 론칭",lead:["NAK","NMK"],type:"국제",status:0,desc:"한국 기록관리 우수사례를 국제 사회에 체계적으로 홍보"},
                    {name:"기록관리 전문요원 500명 양성 완료",lead:["NAK","GNA"],type:"교육",status:0,desc:"온·오프라인 교육과정 이수 500명, 순환교류 50명 달성"},
                    {name:"민간기록물 기탁 활성화 제도 시행",lead:["NAK"],type:"정책",status:0,desc:"민간 기록물 기탁 인센티브 제도 시행, 연간 1만건 목표"}]}].map(yr=>(
                  <P key={yr.year} ac={yr.color}>
                    <div style={{fontSize:12,fontWeight:700,color:yr.color,marginBottom:10}}>{yr.year}</div>
                    {yr.projects.map((proj,pi)=>{
                      const typeColor={정책:"#1D4ED8",디지털:"#0891B2",교육:"#7C3AED",보존:"#D97706",지역:"#10B981",국제:"#BE185D"}[proj.type]||"#3B82F6";
                      return (
                        <div key={pi} style={{padding:"8px 10px",marginBottom:6,borderRadius:8,background:T.panelBg,border:"1px solid "+T.cardBorder}}>
                          <div style={S.row4}>
                            <B c={typeColor}>{proj.type}</B>
                            <span style={{fontSize:10,fontWeight:600,color:T.text,flex:1}}>{proj.name}</span>
                            <span style={{fontSize:11,fontWeight:700,color:proj.status>=50?"#10B981":proj.status>0?"#F59E0B":"#4B5563"}}>{proj.status}%</span>
                          </div>
                          <div style={{fontSize:8,color:T.textSub,marginBottom:4}}>{proj.desc}</div>
                          <div style={{display:"flex",alignItems:"center",gap:4}}>
                            <span style={{fontSize:7,color:T.textDim}}>주관:</span>
                            {proj.lead.map(id=>{const inst=fI(id);return inst?<span key={id} onClick={()=>goInst(inst)} style={{fontSize:7,padding:"1px 5px",borderRadius:6,background:yr.color+"12",color:yr.color,cursor:"pointer"}}>{inst.name}</span>:null;})}
                            <div style={{flex:1,marginLeft:8}}><Bar v={proj.status} c={yr.color} ht={3} /></div>
                          </div>
                        </div>
                      );
                    })}
                  </P>
                ))}
              </div>
            )}
            {collabView === "list" && (
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                  <button onClick={() => setAF("ALL")} style={{padding:"4px 10px",borderRadius:14,border:"1px solid " + (aF === "ALL" ? "#3B82F6" :"#1E293B"),background:aF === "ALL" ? "#3B82F612" :"transparent",color:aF === "ALL" ? "#93C5FD" :"#334155",cursor:"pointer",fontSize:10}}>전체 ({COLLABS.length})</button>
                  {Object.entries(AGENT_TYPES).map(([k, a]) => {
                    const cnt = COLLABS.filter(c => c.agent === k).length;
                    return (
                      <button key={k} onClick={() => setAF(k)} style={{padding:"4px 10px",borderRadius:14,border:"1px solid " + (aF === k ? a.color :"#1E293B"),background:aF === k ? a.color + "12" :"transparent",color:aF === k ? a.color :"#334155",cursor:"pointer",fontSize:10}}>{a.icon} {a.name} ({cnt})</button>
                    );
                  })}
                </div>
                <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                  {Object.entries(ORG_TYPES).map(([k, v]) => {
                    const cnt = COLLABS.filter(c => (aF === "ALL" || c.agent === aF) && (fI(c.from)?.type === k || fI(c.to)?.type === k)).length;
                    if (!cnt) return null;
                    return (
                      <span key={k} style={{fontSize:9,padding:"2px 8px",borderRadius:10,background:v.color + "12",color:v.color,border:"1px solid " + v.color + "25"}}>{v.icon} {v.name} {cnt}건</span>
                    );
                  })}
                </div>
                {COLLABS.filter(c => aF === "ALL" || c.agent === aF).map((c, i) => {
                  const ag = AGENT_TYPES[c.agent];
                  const fi = fI(c.from);
                  const ti = fI(c.to);
                  const fiAvg = fi ? getAvg(fi) : 0;
                  const tiAvg = ti ? getAvg(ti) : 0;
                  return (
                    <P key={i} ac={ag?.color} style={{padding:10}}>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        <span style={{fontSize:14}}>{ag?.icon}</span>
                        <div style={{display:"flex",alignItems:"center",gap:6,flex:1,flexWrap:"wrap"}}>
                          <span onClick={()=>fi&&goInst(fi)} style={{fontSize:11,fontWeight:600,color:(T.id==="light")?"#475569":T.text,cursor:"pointer"}}>
                            {ORG_TYPES[fi?.type]?.icon} {fi?.name}
                            <span style={{fontSize:9,color:fiAvg >= 85 ? "#10B981" :fiAvg >= 75 ? "#3B82F6" :"#F59E0B",marginLeft:3}}>({fiAvg})</span>
                          </span>
                          <span style={{color:ag?.color}}>⟹</span>
                          <span onClick={()=>ti&&goInst(ti)} style={{fontSize:11,fontWeight:600,color:(T.id==="light")?"#475569":T.text,cursor:"pointer"}}>
                            {ORG_TYPES[ti?.type]?.icon} {ti?.name}
                            <span style={{fontSize:9,color:tiAvg >= 85 ? "#10B981" :tiAvg >= 75 ? "#3B82F6" :"#F59E0B",marginLeft:3}}>({tiAvg})</span>
                          </span>
                        </div>
                        <B c={c.s >= 90 ? "#10B981" : c.s >= 80 ? "#3B82F6" : c.s >= 70 ? "#F59E0B" : "#EF4444"}>{c.s}%</B>
                      </div>
                      <div style={{fontSize:10,color:T.textSub,marginTop:4,paddingLeft:22}}>{c.desc}</div>
                      <div style={{marginTop:3,paddingLeft:22}}>
                        <Bar v={c.s} c={ag?.color || "#3B82F6"} ht={3} />
                      </div>
                    </P>
                  );
                })}
              </div>
            )}
            <RL items={[{ic:"🔄",lb:"보완계획",t:"compensation"},{ic:"📑",lb:"보고서",t:"report"},{ic:"🏛️",lb:"기관관리",t:"institutions"},{ic:"🎬",lb:"콘텐츠 스튜디오",t:"studio"}]} c="#0891B2" setTab={setTab} />
            <AIQ title="AI 협력 매칭" placeholder="예: 국가기록원과 시너지를 낼 수 있는 협력 기관을 추천해줘" systemPrompt="한국 공공기록관리 기관 간 협력·MOU 전문가입니다. 기관 특성에 맞는 협력 파트너, 공동사업 아이디어를 3~5문장으로 제안하세요." contextFn={()=>"총 협력건수: "+COLLABS.length+"건"}/>
            <NavLinks current="collab" />
          </div>
        )}
        {tab === "events" && (
          <div style={S.col}>
            <div style={{display:"grid",gridTemplateColumns:gc("repeat(5,1fr)"),gap:6}}>
              {(()=>{
                const now = new Date();
                const nowStr = "2025-02-08"; // 데이터 기준일(2025.02) 고정
                const ongoing = EVENTS.filter(e=>e.start<=nowStr && e.end>=nowStr);
                const upcoming = EVENTS.filter(e=>e.start>nowStr);
                const tags = {};
                EVENTS.forEach(e=>{tags[e.tag]=(tags[e.tag]||0)+1;});
                const instSet = new Set(EVENTS.map(e=>e.inst));
                return [
                  {l:"전체 일정",v:EVENTS.length,u:"건",c:"#3B82F6"},
                  {l:"진행중",v:ongoing.length,u:"건",c:"#10B981"},
                  {l:"예정",v:upcoming.length,u:"건",c:"#F59E0B"},
                  {l:"참여기관",v:instSet.size,u:"개",c:"#7C3AED"},
                  {l:"다기관 공동",v:EVENTS.filter(e=>e.multi).length,u:"건",c:"#BE185D"}].map((s,i)=>(
                  <P key={i} style={{textAlign:"center",padding:8}}>
                    <div style={S.f7}>{s.l}</div>
                    <div style={{fontSize:18,fontWeight:800,color:s.c}}>{s.v}<span style={{fontSize:8}}>{s.u}</span></div>
                  </P>
                ));
              })()}
            </div>
            <div style={S.wrap}>
              {["전체","전시","행사","교육","세미나"].map(tag=>{
                const cnt = tag==="전체"?EVENTS.length:EVENTS.filter(e=>e.tag===tag).length;
                const colors={전체:"#3B82F6",전시:"#0891B2",행사:"#BE185D",교육:"#7C3AED",세미나:"#F59E0B"};
                return (
                  <button key={tag} onClick={()=>setECat(tag==="전체"?"":tag)}
                    style={{padding:"4px 10px",borderRadius:14,border:"1px solid "+(eCat===tag||(!eCat&&tag==="전체")?colors[tag]:"#1E293B"),background:(eCat===tag||(!eCat&&tag==="전체"))?colors[tag]+"12":"transparent",color:(eCat===tag||(!eCat&&tag==="전체"))?colors[tag]:"#334155",cursor:"pointer",fontSize:10}}>
                    {tag} ({cnt})
                  </button>
                );
              })}
            </div>
            {(()=>{
              const now = new Date();
              const nowStr = "2025-02-08"; // 데이터 기준일(2025.02) 고정
              const months = [];
              for(let m=0;m<12;m++){
                const d = new Date(2025, m, 1);
                months.push({label:d.toLocaleDateString("ko-KR",{year:"numeric",month:"long"}), key:m, ym:`2025-${String(m+1).padStart(2,"0")}`});
              }
              return months.map(month=>{
                const mEvents = EVENTS.filter(e=>{
                  if(eCat && e.tag!==eCat) return false;
                  return e.start.startsWith(month.ym) || e.end.startsWith(month.ym) || (e.start<month.ym+"-01" && e.end>=month.ym+"-01");
                });
                if(mEvents.length===0) return null;
                const isCurrent = now.getMonth()===month.key && now.getFullYear()===2025;
                return (
                  <P key={month.key} ac={isCurrent?"#3B82F6":"#1E293B"} style={{padding:12}}>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                      <span style={{fontSize:12,fontWeight:700,color:isCurrent?"#93C5FD":"#64748B"}}>{month.label}</span>
                      {isCurrent && <B c="#10B981">현재</B>}
                      <span style={{fontSize:9,color:"#4B5563",marginLeft:"auto"}}>{mEvents.length}건</span>
                    </div>
                    <div style={{display:"flex",flexDirection:"column",gap:6}}>
                      {mEvents.map((ev,ei)=>{
                        const inst = fX(ev.inst);
                        const tp = (inst&&!inst.ext) ? ORG_TYPES[inst.type] : null;
                        const isOngoing = ev.start<=nowStr && ev.end>=nowStr;
                        const isPast = ev.end<nowStr;
                        const tagColors={전시:"#0891B2",행사:"#BE185D",교육:"#7C3AED",세미나:"#F59E0B"};
                        const tagIcons={전시:"🖼️",행사:"🎉",교육:"📚",세미나:"🎤"};
                        return (
                          <div key={ei} style={{padding:"8px 10px",borderRadius:8,background:isOngoing?"rgba(16,185,129,0.04)":isPast?"rgba(0,0,0,0.15)":"rgba(255,255,255,0.02)",border:"1px solid "+(isOngoing?"#10B98125":isPast?"#1E293B":"rgba(255,255,255,0.05)"),opacity:isPast?0.6:1}}>
                            <div style={S.row4}>
                              <B c={tagColors[ev.tag]||"#3B82F6"}>{tagIcons[ev.tag]||"📋"} {ev.tag}</B>
                              {isOngoing && <B c="#10B981">● 진행중</B>}
                              {isPast && <B c="#4B5563">종료</B>}
                              {ev.multi && <B c="#BE185D">다기관</B>}
                              <span style={{fontSize:8,color:"#4B5563",marginLeft:"auto"}}>{ev.start} ~ {ev.end}</span>
                            </div>
                            <div style={{display:"flex",alignItems:"center",gap:6}}>
                              {inst && <span onClick={()=>{if(!inst.ext)goInst(inst);}} style={{fontSize:9,padding:"1px 6px",borderRadius:6,background:(tp?.color||"#64748B")+"12",color:tp?.color||"#94A3B8",cursor:inst.ext?"default":"pointer",fontWeight:600}}>{inst.ext?inst.icon:tp?.icon} {inst.name}</span>}
                              <span style={{fontSize:11,fontWeight:600,color:T.text,flex:1}}>{ev.title}</span>
                            </div>
                            <div style={{fontSize:9,color:T.textSub,marginTop:3}}>{ev.desc}</div>
                            <div style={{display:"flex",alignItems:"center",gap:6,marginTop:4}}>
                              <span style={{fontSize:8,color:"#4B5563"}}>📍 {ev.venue}</span>
                              {!isPast && (()=>{const ek=ev.title+"|"+ev.start;const joined=myEvents.includes(ek);
                                return <span onClick={()=>toggleEvent(ek,ev.title)} style={{fontSize:8,padding:"2px 9px",borderRadius:10,background:joined?"rgba(16,185,129,0.12)":"rgba(190,24,93,0.1)",border:"1px solid "+(joined?"rgba(16,185,129,0.35)":"rgba(190,24,93,0.3)"),color:joined?"#10B981":"#BE185D",cursor:"pointer",fontWeight:700}}>{joined?"✓ 신청됨":"🙋 참가신청"}</span>;})()}
                              {ev.multi && (
                                <div style={{display:"flex",gap:2,marginLeft:"auto"}}>
                                  <span style={S.f7}>공동:</span>
                                  {ev.multi.map(id=>{const mi=fI(id);return mi?<span key={id} onClick={()=>goInst(mi)} style={{fontSize:7,padding:"0 4px",borderRadius:4,background:"rgba(190,24,93,0.08)",color:"#BE185D",cursor:"pointer"}}>{mi.name}</span>:null;})}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </P>
                );
              });
            })()}
            <P ac="#7C3AED">
              <div style={{fontSize:12,fontWeight:600,color:"#C4B5FD",marginBottom:10}}>🏛️ 기관별 전시·행사 현황</div>
              <div style={{display:"grid",gridTemplateColumns:gc("repeat(auto-fill,minmax(200px,1fr))"),gap:6}}>
                {(()=>{
                  const instMap = {};
                  EVENTS.forEach(e=>{
                    if(!instMap[e.inst]) instMap[e.inst]={total:0,tags:{}};
                    instMap[e.inst].total++;
                    instMap[e.inst].tags[e.tag]=(instMap[e.inst].tags[e.tag]||0)+1;
                  });
                  return Object.entries(instMap).sort((a,b)=>b[1].total-a[1].total).map(([id,data])=>{
                    const inst = fI(id);
                    if(!inst) return null;
                    const tp = ORG_TYPES[inst.type];
                    return (
                      <div key={id} onClick={()=>goInst(inst)} style={{padding:8,borderRadius:8,background:T.panelBg,border:"1px solid rgba(124,58,237,0.1)",cursor:"pointer"}}>
                        <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:4}}>
                          <span style={{fontSize:10}}>{tp?.icon}</span>
                          <span style={{fontSize:10,fontWeight:600,color:(T.id==="light")?"#475569":T.text}}>{inst.name}</span>
                          <span style={{fontSize:11,fontWeight:800,color:"#C4B5FD",marginLeft:"auto"}}>{data.total}</span>
                        </div>
                        <div style={{display:"flex",gap:2}}>
                          {Object.entries(data.tags).map(([tag,cnt])=>{
                            const c={전시:"#0891B2",행사:"#BE185D",교육:"#7C3AED",세미나:"#F59E0B"}[tag]||"#3B82F6";
                            return <span key={tag} style={{fontSize:7,padding:"1px 4px",borderRadius:4,background:c+"12",color:c}}>{tag} {cnt}</span>;
                          })}
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </P>
            <RL items={[{ic:"🎬",lb:"콘텐츠 스튜디오",t:"studio"},{ic:"🧭",lb:"견학가이드",t:"fieldtrip"},{ic:"📰",lb:"기관뉴스",t:"news"},{ic:"🎓",lb:"교육관리",t:"eduMgmt"}]} c="#8B5CF6" setTab={setTab} />

            <AIQ title="AI 행사 기획" placeholder="예: 기록문화 확산을 위한 시민 행사 아이디어는?" systemPrompt="한국 기록문화 전시행사 기획 전문가입니다. 창의적 행사 아이디어를 3~5문장으로 제안하세요." contextFn={()=>"등록행사 "+EVENTS.length+"건"}/>
            <NavLinks current="events" />
          </div>
        )}
        {tab === "news" && (
          <div style={S.col}>
            <div style={{display:"grid",gridTemplateColumns:gc("repeat(5,1fr)"),gap:6}}>
              {(()=>{
                const cats = {};
                NEWS.forEach(n=>{cats[n.cat]=(cats[n.cat]||0)+1;});
                const instSet = new Set(NEWS.map(n=>n.inst));
                const srcSet = new Set(NEWS.map(n=>n.src));
                return [
                  {l:"전체 기사",v:NEWS.length,u:"건",c:"#3B82F6"},
                  {l:"관련 기관",v:instSet.size,u:"개",c:"#7C3AED"},
                  {l:"언론사",v:srcSet.size,u:"개",c:"#0891B2"},
                  {l:"디지털 분야",v:cats["디지털"]||0,u:"건",c:"#10B981"},
                  {l:"정책 분야",v:cats["정책"]||0,u:"건",c:"#F59E0B"}].map((s,i)=>(
                  <P key={i} style={{textAlign:"center",padding:8}}>
                    <div style={S.f7}>{s.l}</div>
                    <div style={{fontSize:18,fontWeight:800,color:s.c}}>{s.v}<span style={{fontSize:8}}>{s.u}</span></div>
                  </P>
                ));
              })()}
            </div>
            <div style={S.wrap}>
              {["전체","디지털","정책","전시","소장품","국제","지역","보존"].map(cat=>{
                const cnt = cat==="전체"?NEWS.length:NEWS.filter(n=>n.cat===cat).length;
                if(cnt===0 && cat!=="전체") return null;
                const colors={전체:"#3B82F6",디지털:"#0891B2",정책:"#1D4ED8",전시:"#BE185D",소장품:"#F59E0B",국제:"#7C3AED",지역:"#10B981",보존:"#D97706"};
                return (
                  <button key={cat} onClick={()=>setNCat(cat==="전체"?"":cat)}
                    style={{padding:"4px 10px",borderRadius:14,border:"1px solid "+(nCat===cat||(!nCat&&cat==="전체")?colors[cat]:"#1E293B"),background:(nCat===cat||(!nCat&&cat==="전체"))?colors[cat]+"12":"transparent",color:(nCat===cat||(!nCat&&cat==="전체"))?colors[cat]:"#334155",cursor:"pointer",fontSize:10}}>
                    {cat} ({cnt})
                  </button>
                );
              })}
            </div>
            <div style={{display:"flex",alignItems:"center",gap:8,padding:"0 2px"}}>
              <input value={nSearch} onChange={e=>setNSearch(e.target.value)} placeholder="🔍 제목·내용·언론사 검색..." style={{flex:1,background:T.card,border:"1px solid "+T.cardBorder,borderRadius:8,padding:"8px 12px",fontSize:11,color:T.text,outline:"none",fontFamily:"inherit"}}/>
              {nSearch&&<span onClick={()=>setNSearch("")} style={{cursor:"pointer",fontSize:10,color:T.textMuted,padding:"4px 8px"}}>✕ 지우기</span>}
            </div>
            {(()=>{
              const q=nSearch.trim().toLowerCase();
              const list=NEWS.filter(n=>(!nCat||n.cat===nCat)&&(!q||(n.title||"").toLowerCase().includes(q)||(n.summary||"").toLowerCase().includes(q)||(n.src||"").toLowerCase().includes(q))).sort((a,b)=>(b.date||"").localeCompare(a.date));
              if(list.length===0)return <P style={{textAlign:"center",padding:"36px 20px"}}>
                <div style={{fontSize:32,marginBottom:10,opacity:0.5}}>📭</div>
                <div style={{fontSize:13,fontWeight:700,color:T.text,marginBottom:6}}>검색 결과가 없습니다</div>
                <div style={{fontSize:11,color:T.textMuted}}>{nSearch?`'${nSearch}'에 대한 기사를 찾지 못했습니다`:"해당 카테고리 기사가 없습니다"}</div>
              </P>;
              return list.map((n,i)=>{
              const inst = fX(n.inst);
              const tp = (inst&&!inst.ext) ? ORG_TYPES[inst.type] : null;
              const catColors={디지털:"#0891B2",정책:"#1D4ED8",전시:"#BE185D",소장품:"#F59E0B",국제:"#7C3AED",지역:"#10B981",보존:"#D97706"};
              const catIcons={디지털:"💻",정책:"⚖️",전시:"🖼️",소장품:"📦",국제:"🌍",지역:"🏘️",보존:"🛡️"};
              const daysAgo = Math.floor((new Date()-new Date(n.date))/(1000*60*60*24));
              return (
                <P key={i} ac={catColors[n.cat]||"#3B82F6"} style={{padding:12}}>
                  <div style={S.row6}>
                    <B c={catColors[n.cat]||"#3B82F6"}>{catIcons[n.cat]||"📋"} {n.cat}</B>
                    {inst && <span onClick={()=>{if(!inst.ext)goInst(inst);}} style={{fontSize:9,padding:"1px 6px",borderRadius:6,background:(tp?.color||"#64748B")+"12",color:tp?.color||"#94A3B8",cursor:inst.ext?"default":"pointer",fontWeight:600}}>{inst.ext?inst.icon:tp?.icon} {inst.name}</span>}
                    <span style={{fontSize:8,color:"#4B5563",marginLeft:"auto"}}>{n.date} · {n.src}</span>
                    {daysAgo<=7 && <B c="#EF4444">NEW</B>}
                  </div>
                  <div style={{fontSize:12,fontWeight:700,color:T.text,marginBottom:4,lineHeight:1.4}}>{n.title}</div>
                  <div style={{fontSize:9,color:T.textSub,lineHeight:1.6}}>{n.summary}</div>
                </P>
              );
            });
            })()}
            <P ac="#3B82F6">
              <div style={{fontSize:12,fontWeight:600,color:T.accentSub,marginBottom:10}}>🏛️ 기관별 뉴스 커버리지</div>
              <div style={{display:"flex",flexDirection:"column",gap:4}}>
                {(()=>{
                  const instMap = {};
                  NEWS.forEach(n=>{
                    if(!instMap[n.inst]) instMap[n.inst]={total:0,cats:{}};
                    instMap[n.inst].total++;
                    instMap[n.inst].cats[n.cat]=(instMap[n.inst].cats[n.cat]||0)+1;
                  });
                  return Object.entries(instMap).sort((a,b)=>b[1].total-a[1].total).map(([id,data])=>{
                    const inst = fI(id);
                    if(!inst) return null;
                    const tp = ORG_TYPES[inst.type];
                    const maxCnt = Math.max(...Object.values(instMap).map(d=>d.total));
                    return (
                      <div key={id} style={{display:"flex",alignItems:"center",gap:6}}>
                        <span onClick={()=>goInst(inst)} style={{fontSize:9,fontWeight:600,color:(T.id==="light")?"#475569":T.text,cursor:"pointer",width:120}}>{tp?.icon} {inst.name}</span>
                        <div style={{flex:1}}><Bar v={Math.round(data.total/maxCnt*100)} c={tp?.color} ht={4} /></div>
                        <span style={{fontSize:10,fontWeight:700,color:T.text,width:25,textAlign:"right"}}>{data.total}</span>
                        <div style={{display:"flex",gap:2,width:100}}>
                          {Object.entries(data.cats).map(([cat,cnt])=>{
                            const c={디지털:"#0891B2",정책:"#1D4ED8",전시:"#BE185D",소장품:"#F59E0B",국제:"#7C3AED",지역:"#10B981",보존:"#D97706"}[cat]||"#3B82F6";
                            return <span key={cat} style={{fontSize:6,padding:"0 3px",borderRadius:3,background:c+"12",color:c}}>{cat}{cnt}</span>;
                          })}
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </P>
            <P ac="#F59E0B">
              <div style={{fontSize:12,fontWeight:600,color:"#FCD34D",marginBottom:10}}>🔥 주요 트렌드 키워드</div>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                {[
                  {word:"AI 기록분류",cnt:6,c:"#0891B2"},{word:"디지털 아카이브",cnt:8,c:"#3B82F6"},
                  {word:"오픈데이터",cnt:4,c:"#10B981"},{word:"보존처리",cnt:5,c:"#D97706"},
                  {word:"유네스코",cnt:3,c:"#7C3AED"},{word:"이건희 컬렉션",cnt:3,c:"#BE185D"},
                  {word:"3D 스캔",cnt:3,c:"#F59E0B"},{word:"전문요원",cnt:4,c:"#1D4ED8"},
                  {word:"시민 기록",cnt:4,c:"#10B981"},{word:"기록관리 표준",cnt:3,c:"#059669"},
                  {word:"마을기록",cnt:2,c:"#D97706"},{word:"고문헌",cnt:2,c:"#7C3AED"}].sort((a,b)=>b.cnt-a.cnt).map((kw,ki)=>(
                  <span key={ki} style={{fontSize:7+kw.cnt,padding:"3px 10px",borderRadius:14,background:kw.c+"10",color:kw.c,border:"1px solid "+kw.c+"20",fontWeight:kw.cnt>=5?700:400}}>
                    {kw.word} <span style={{fontSize:8,opacity:0.7}}>({kw.cnt})</span>
                  </span>
                ))}
              </div>
            </P>

            <AIQ webSearch={true} title="AI 뉴스 분석" placeholder="예: 기록관리 분야 AI 도입 최신 동향은?" systemPrompt="한국 기록관리·아카이브 분야 최신 뉴스 분석가입니다. 주요 트렌드와 이슈를 [번호] 제목 — 요약 형태로 3~5건 분석하세요." contextFn={()=>"등록뉴스 "+NEWS.length+"건, 주요기관 "+INSTITUTIONS.length+"개"}/>

            <RL items={[{ic:"🎪",lb:"전시·행사",t:"events"},{ic:"💬",lb:"소통게시판",t:"board"},{ic:"📊",lb:"총괄현황",t:"dashboard"},{ic:"🎬",lb:"콘텐츠 스튜디오",t:"studio"}]} c="#059669" setTab={setTab} />
            <NavLinks current="news" />
          </div>
        )}
        {tab === "studio" && (()=>{
          const CT=[
            {id:"shorts",icon:"📱",name:"쇼츠/릴스",color:"#EF4444",plat:"YouTube·Instagram·TikTok"},
            {id:"exhibition",icon:"🏛️",name:"온라인 전시",color:"#8B5CF6",plat:"웹사이트·Google Arts"},
            {id:"edu",icon:"🎓",name:"교육 콘텐츠",color:"#3B82F6",plat:"YouTube·K-MOOC·LMS"},
            {id:"card",icon:"📰",name:"카드뉴스",color:"#10B981",plat:"Instagram·Facebook"},
            {id:"podcast",icon:"🎙️",name:"팟캐스트",color:"#F59E0B",plat:"YouTube·Apple·Spotify"},
            {id:"web",icon:"💻",name:"웹 콘텐츠",color:"#0891B2",plat:"웹사이트·네이버포스트"}];
          const AP=[
            {id:"P001",t:"조선왕조실록 — 472년 매일의 기록",ty:["shorts","card","edu"],tg:"MZ세대",hk:"세계에서 가장 오래 연속 기록된 왕조",v:"10만+",vr:"★★★★★",pr:"최우선",sc:"1,893권 사관은 왕도 볼 수 없었다"},
            {id:"P002",t:"훈민정음 해례본 — 세계 유일 문자 해설서",ty:["shorts","card"],tg:"교육·문화",hk:"문자 원리까지 설명한 유일한 나라",v:"30만+",vr:"★★★★★",pr:"최우선",sc:"발음기관 본뜬 과학적 설계"},
            {id:"P003",t:"직지심체요절 — 구텐베르크보다 78년 앞선",ty:["shorts","card","web"],tg:"역사·교양",hk:"세계 최초 금속활자본이 프랑스에?",v:"50만+",vr:"★★★★★",pr:"최우선",sc:"1377년 직지 청주고인쇄박물관"},
            {id:"P004",t:"승정원일기 — 3,243책 세계 최대 연대기",ty:["shorts","edu","podcast"],tg:"기록관리",hk:"288년 매일 국정 빠짐없이",v:"3만+",vr:"★★★☆☆",pr:"높음",sc:"날씨 식사 대화까지 기록"},
            {id:"P005",t:"5·18 민주화운동 기록물",ty:["shorts","exhibition","edu"],tg:"시민·학생",hk:"왜곡에 맞서는 가장 확실한 무기",v:"20만+",vr:"★★★★★",pr:"최우선",sc:"군 작전일지 시민 증언 1,500건"},
            {id:"P006",t:"조선왕조 의궤 — 왕실 행사를 그림으로",ty:["shorts","card","exhibition"],tg:"미술·문화",hk:"600년 전 이벤트 보고서의 아름다움",v:"15만+",vr:"★★★★☆",pr:"높음",sc:"반차도 의궤 2007 UNESCO"},
            {id:"P007",t:"해인사 대장경판 — 8만장 760년의 비밀",ty:["shorts","edu"],tg:"불교·문화재",hk:"나무판이 760년간 썩지 않은 과학",v:"12만+",vr:"★★★★☆",pr:"높음",sc:"장경판전 자연통풍 시스템"},
            {id:"P008",t:"동의보감 — 400년 전 의학 백과사전",ty:["shorts","card"],tg:"의학·과학",hk:"400년 전 의학서가 지금도 현역",v:"8만+",vr:"★★★★☆",pr:"높음",sc:"허준 25권 예방의학"},
            {id:"P009",t:"난중일기 — 이순신 7년 전쟁의 기록",ty:["shorts","card","edu"],tg:"전 국민",hk:"전장에서 매일 쓴 일기의 진실",v:"25만+",vr:"★★★★★",pr:"최우선",sc:"7년 205일 12전12승"},
            {id:"P010",t:"일성록 — 정조의 자기반성 일기 151년",ty:["shorts","podcast"],tg:"역사",hk:"왕이 매일 반성일기를 쓴 나라",v:"5만+",vr:"★★★☆☆",pr:"보통",sc:"정조부터 151년 국정일기"},
            {id:"P011",t:"새마을운동 기록물 — 한강의 기적 증거",ty:["shorts","edu"],tg:"경제·개발",hk:"최빈국에서 선진국으로의 원본 증거",v:"4만+",vr:"★★★☆☆",pr:"보통",sc:"마을 단위 기록부터 대통령 지시문"},
            {id:"P012",t:"KBS 이산가족찾기 — 453시간의 눈물",ty:["shorts","podcast","edu"],tg:"전 세대",hk:"138일 생방송 세계 최장 TV 기록",v:"15만+",vr:"★★★★☆",pr:"높음",sc:"1983년 10만명 신청"},
            {id:"P013",t:"유교책판 — 305개 문중이 500년간 지킨",ty:["card","edu"],tg:"전통문화",hk:"305개 집안이 지켜온 목판",v:"2만+",vr:"★★☆☆☆",pr:"보통",sc:"718종 목판 2015 UNESCO"},
            {id:"P014",t:"조선왕실 어보와 어책 — 금으로 만든 인장",ty:["shorts","card"],tg:"미술·공예",hk:"금과 옥으로 만든 왕실 인장",v:"6만+",vr:"★★★☆☆",pr:"보통",sc:"어보 338과 어책 340점"},
            {id:"P015",t:"국채보상운동 — 담배 끊어 나라 빚 갚기",ty:["shorts","edu"],tg:"경제·시민",hk:"1907년 국민이 담배를 끊은 이유",v:"7만+",vr:"★★★★☆",pr:"높음",sc:"대구에서 전국으로 확산"},
            {id:"P016",t:"조선통신사 — 한일 평화외교 400년",ty:["shorts","card","web"],tg:"외교·역사",hk:"한일 공동 등재한 유일한 유산",v:"8만+",vr:"★★★★☆",pr:"높음",sc:"12차례 외교 문화교류 기록"},
            {id:"P017",t:"UNESCO 16건 총정리 — 세계 2위 대국",ty:["shorts","card","edu","web"],tg:"전 국민",hk:"기록유산 세계 2위 아시아 1위",v:"20만+",vr:"★★★★★",pr:"최우선",sc:"1997년부터 16건 등재"},
            {id:"P018",t:"한국 vs 독일 — 기록유산 1위 2위 대결",ty:["shorts","card"],tg:"역사·교양",hk:"독일 22건 vs 한국 16건",v:"10만+",vr:"★★★★☆",pr:"높음",sc:"두 나라의 기록 DNA 비교"},
            {id:"P019",t:"사라진 기록 — 임진왜란의 교훈",ty:["shorts","edu"],tg:"기록관리·학생",hk:"4곳 중 1곳만 살아남은 교훈",v:"8만+",vr:"★★★★☆",pr:"높음",sc:"전주사고본 유일 생존"},
            {id:"P020",t:"세계기록유산이란? — 왜 기록을 지키는가",ty:["edu","card"],tg:"학생·교육자",hk:"기록 없으면 역사도 없다",v:"3만+",vr:"★★★☆☆",pr:"보통",sc:"UNESCO MoW 프로그램"},
            {id:"P021",t:"조선총독부 기록물 85만건 — 식민의 증거",ty:["shorts","edu","exhibition"],tg:"역사·시민",hk:"일제가 남긴 85만건이 역사 증거",v:"12만+",vr:"★★★★☆",pr:"높음",sc:"토지수탈 강제동원 기록 원본"},
            {id:"P022",t:"토지·임야조사부 350만건 — 할아버지 땅",ty:["shorts","web"],tg:"일반시민",hk:"100년 전 우리 집 땅의 기록",v:"15만+",vr:"★★★★☆",pr:"높음",sc:"일제시대 토지조사부 디지털화"},
            {id:"P023",t:"행정박물 5.2만점 — 관인·훈장의 세계",ty:["shorts","card","exhibition"],tg:"공무원·역사",hk:"정부 도장과 훈장에 담긴 행정사",v:"3만+",vr:"★★★☆☆",pr:"보통",sc:"건국 이후 행정 물적 증거"},
            {id:"P024",t:"금동반가사유상 — 1,400년 전 최고의 미소",ty:["shorts","card"],tg:"문화·관광",hk:"세계 미술사가 극찬한 인류 최고 미소",v:"12만+",vr:"★★★★☆",pr:"높음",sc:"국보 78 83호 국립중앙박물관"},
            {id:"P025",t:"이건희 컬렉션 — 국보 14점이 국민에게",ty:["shorts","card","exhibition"],tg:"미술·문화",hk:"한 사람의 기증이 박물관을 바꾸다",v:"30만+",vr:"★★★★★",pr:"최우선",sc:"2.3만점 인왕제색도 백자달항아리"},
            {id:"P026",t:"신안해저유물 — 바닷속 700년 보물",ty:["shorts","edu"],tg:"역사·탐험",hk:"700년 전 침몰선에서 2.4만점",v:"10만+",vr:"★★★★☆",pr:"높음",sc:"원나라 무역선 국립중앙박물관"},
            {id:"P027",t:"국립중앙도서관 1,308만 권의 세계",ty:["shorts","web"],tg:"독서·교양",hk:"한국 모든 출판물이 모이는 곳",v:"5만+",vr:"★★★☆☆",pr:"보통",sc:"납본제도 디지털도서관"},
            {id:"P028",t:"전쟁기념관 B-52 — 세계 3곳에만",ty:["shorts","card"],tg:"군사·항공",hk:"서울 한복판에 B-52 폭격기",v:"8만+",vr:"★★★★☆",pr:"높음",sc:"미국 외 세계 3곳만 전시"},
            {id:"P029",t:"독립선언서 원본 — 3·1운동의 시작",ty:["shorts","edu","exhibition"],tg:"전 국민",hk:"이 한 장이 역사를 바꿨다",v:"20만+",vr:"★★★★★",pr:"최우선",sc:"1919년 독립기념관 소장"},
            {id:"P030",t:"백남준 미디어아트 — TV를 예술로",ty:["shorts","card","web"],tg:"현대미술",hk:"TV를 쌓아올려 예술 만든 한국인",v:"10만+",vr:"★★★★☆",pr:"높음",sc:"비디오아트 창시자 MMCA"},
            {id:"P031",t:"증평기록관 — 인구 3.5만의 iF Design",ty:["shorts","card","web"],tg:"지자체",hk:"작은 군이 세계 디자인상 받은 비결",v:"5만+",vr:"★★★★☆",pr:"높음",sc:"드론경관기록 시민수집전"},
            {id:"P032",t:"서울기록원 — 2,000만 도시의 기억",ty:["shorts","web","card"],tg:"서울시민",hk:"서울의 기억이 사라지기 전에",v:"5만+",vr:"★★★☆☆",pr:"보통",sc:"2019년 개원 마을 행정 구술기록"},
            {id:"P033",t:"경상남도기록원 — 전국 최초 지방기록원",ty:["shorts","edu"],tg:"기록관리자",hk:"2018년 지방기록관리 새 역사",v:"2만+",vr:"★★☆☆☆",pr:"보통",sc:"GNAMS 전자기록 유통체계"},
            {id:"P034",t:"대통령기록관 — 대통령 기록은 국민의 것",ty:["shorts","edu"],tg:"정치·시민",hk:"대통령 메모부터 선물까지 모두 기록",v:"8만+",vr:"★★★★☆",pr:"높음",sc:"2007년 대통령기록물법"},
            {id:"P035",t:"국립민속박물관 15만점 — 할머니 시대",ty:["shorts","card","exhibition"],tg:"문화·관광",hk:"100년 전 한국인의 삶이 궁금하면",v:"4만+",vr:"★★★☆☆",pr:"보통",sc:"복식 생활용품 의례 15만점"},
            {id:"P036",t:"KISTI 학술논문 1.2억건 — 과학의 바다",ty:["edu","web"],tg:"연구자·학생",hk:"한국 과학기술 논문 1.2억건 한곳에",v:"2만+",vr:"★★☆☆☆",pr:"보통",sc:"ScienceON 활용 가이드"},
            {id:"P037",t:"국회의정 기록 400만건 — 민주주의 기록",ty:["shorts","edu"],tg:"정치·법률",hk:"국회에서 나온 말 한마디까지",v:"3만+",vr:"★★★☆☆",pr:"보통",sc:"의사록 속기록 법안 400만건"},
            {id:"P038",t:"임시정부 기록물 — 대한민국의 뿌리",ty:["shorts","edu","exhibition"],tg:"전 국민",hk:"상해에서 시작된 첫 번째 기록",v:"10만+",vr:"★★★★☆",pr:"높음",sc:"임시의정원 문서 외교문서"},
            {id:"P039",t:"전사자 명비 21만 명 — 이름을 기억하다",ty:["shorts","podcast"],tg:"전 세대",hk:"한국전쟁 21만 명의 이름이 새겨진 곳",v:"7만+",vr:"★★★★☆",pr:"높음",sc:"전쟁기념관 잊지 않겠다는 약속"},
            {id:"P040",t:"독립운동가 구술기록 1,200건",ty:["podcast","edu","shorts"],tg:"역사·교육",hk:"독립운동가 본인의 목소리로 듣는 역사",v:"4만+",vr:"★★★☆☆",pr:"높음",sc:"살아있는 역사 청취 체험"},
            {id:"P041",t:"한국영상자료원 — 한국 영화 100년 기록",ty:["shorts","podcast"],tg:"영화·문화",hk:"1920년대 한국 영화 필름이 아직?",v:"5만+",vr:"★★★★☆",pr:"높음",sc:"영상 복원 작업 과정"},
            {id:"P042",t:"국립고궁박물관 — 조선 왕실의 하루",ty:["shorts","card","exhibition"],tg:"관광·문화",hk:"조선 왕의 하루를 기록물로 재현",v:"8만+",vr:"★★★★☆",pr:"높음",sc:"왕실 유물 4.5만점"},
            {id:"P043",t:"국립한글박물관 — 한글의 과학과 아름다움",ty:["shorts","edu","exhibition"],tg:"교육·문화",hk:"자음 모음에 숨은 과학적 원리",v:"7만+",vr:"★★★★☆",pr:"높음",sc:"한글 창제부터 디지털 시대"},
            {id:"P044",t:"국립현대미술관 — 이건희관 하이라이트",ty:["shorts","card"],tg:"미술",hk:"이건희 기증 1,494점 핵심 투어",v:"8만+",vr:"★★★★☆",pr:"높음",sc:"과천 서울 청주 3관"},
            {id:"P045",t:"한국국학진흥원 — 유교 목판의 세계",ty:["edu","card"],tg:"전통문화",hk:"50만 점 고문서가 잠들어 있는 곳",v:"2만+",vr:"★★☆☆☆",pr:"보통",sc:"유교책판 기탁 보존"},
            {id:"P046",t:"KBS 아카이브 — 방송 역사 8,500만건",ty:["shorts","web"],tg:"방송·문화",hk:"한국 방송 역사가 모두 여기에",v:"5만+",vr:"★★★☆☆",pr:"높음",sc:"TV 라디오 방송기록"},
            {id:"P047",t:"5·18 기록관 구술증언 — 그날의 목소리",ty:["podcast","shorts"],tg:"시민·학생",hk:"40년 전 그날을 기억하는 목소리",v:"5만+",vr:"★★★★☆",pr:"높음",sc:"증언자 1,500건 구술 녹취"},
            {id:"P048",t:"한국학중앙연구원 — 한국학 보물창고",ty:["edu","card"],tg:"학술·교양",hk:"한국학 연구의 모든 것이 여기에",v:"2만+",vr:"★★☆☆☆",pr:"보통",sc:"장서각 왕실문서 고문서"},
            {id:"P049",t:"대한민국역사박물관 — 근현대 100년",ty:["shorts","exhibition"],tg:"역사·시민",hk:"대한민국 근현대사를 한눈에",v:"5만+",vr:"★★★☆☆",pr:"높음",sc:"개항기부터 현대까지"},
            {id:"P050",t:"국립해양박물관 — 바다의 기록",ty:["shorts","card"],tg:"해양·관광",hk:"한국 해양 역사 1만 4천점",v:"3만+",vr:"★★★☆☆",pr:"보통",sc:"해양문화 수중고고학"}
            ];

          const TPS=[
            {id:"T01",nm:"쇼츠 기본형",ty:"shorts",st:"HOOK(3초)→CONTEXT(10초)→BODY(25초)→CTA(5초)",c:"#EF4444"},
            {id:"T02",nm:"쇼츠 퀴즈형",ty:"shorts",st:"질문(3초)→힌트(10초)→정답공개(15초)→해설(15초)",c:"#EF4444"},
            {id:"T03",nm:"쇼츠 비교형",ty:"shorts",st:"VS도입(5초)→A소개(15초)→B소개(15초)→결론(10초)",c:"#EF4444"},
            {id:"T04",nm:"쇼츠 타임라인형",ty:"shorts",st:"시작연도(5초)→전개(30초)→현재(10초)→CTA(5초)",c:"#EF4444"},
            {id:"T05",nm:"쇼츠 반전형",ty:"shorts",st:"통념제시(10초)→BUT(5초)→진실(20초)→CTA(5초)",c:"#EF4444"},
            {id:"T06",nm:"쇼츠 랭킹형",ty:"shorts",st:"TOP발표(5초)→5~2위(30초)→1위(15초)→CTA(5초)",c:"#EF4444"},
            {id:"T07",nm:"쇼츠 ASMR형",ty:"shorts",st:"인트로(3초)→소리1(15초)→소리2(15초)→소리3(15초)",c:"#EF4444"},
            {id:"T08",nm:"쇼츠 타임랩스형",ty:"shorts",st:"Before(5초)→과정(40초)→After(10초)→CTA(5초)",c:"#EF4444"},
            {id:"T09",nm:"쇼츠 듀엣형",ty:"shorts",st:"원본영상(10초)→리액션(20초)→해설(15초)→CTA(5초)",c:"#EF4444"},
            {id:"T10",nm:"쇼츠 챌린지형",ty:"shorts",st:"챌린지소개(10초)→시연(20초)→참여유도(10초)→태그(5초)",c:"#EF4444"},
            {id:"T11",nm:"쇼츠 인터뷰스니펫",ty:"shorts",st:"질문자막(3초)→답변핵심(30초)→반응(10초)→CTA(7초)",c:"#EF4444"},
            {id:"T12",nm:"쇼츠 몰랐던사실형",ty:"shorts",st:"Did you know?(5초)→사실(25초)→출처(10초)→CTA(5초)",c:"#EF4444"},
            {id:"T13",nm:"쇼츠 데이투어형",ty:"shorts",st:"도착(5초)→스팟1(15초)→스팟2(15초)→추천(10초)",c:"#EF4444"},
            {id:"T14",nm:"쇼츠 미니다큐형",ty:"shorts",st:"내레이션(10초)→영상(30초)→결론(10초)→CTA(5초)",c:"#EF4444"},
            {id:"T15",nm:"쇼츠 숫자로보는형",ty:"shorts",st:"숫자제시(5초)→해설(30초)→비교(10초)→CTA(5초)",c:"#EF4444"},
            {id:"T16",nm:"교육 강의형",ty:"edu",st:"목표(2분)→이론(10분)→사례(5분)→요약(3분)",c:"#3B82F6"},
            {id:"T17",nm:"교육 실습형",ty:"edu",st:"개념(5분)→시연(10분)→따라하기(10분)→정리(5분)",c:"#3B82F6"},
            {id:"T18",nm:"교육 토론형",ty:"edu",st:"주제(3분)→찬성(7분)→반대(7분)→종합(3분)",c:"#3B82F6"},
            {id:"T19",nm:"교육 사례분석형",ty:"edu",st:"사례(5분)→분석(10분)→시사점(5분)→적용(5분)",c:"#3B82F6"},
            {id:"T20",nm:"교육 인터뷰형",ty:"edu",st:"게스트(2분)→질문(15분)→시청자Q(5분)→마무리(3분)",c:"#3B82F6"},
            {id:"T21",nm:"교육 시리즈 입문편",ty:"edu",st:"왜배우나(3분)→기초(10분)→로드맵(5분)→과제(2분)",c:"#3B82F6"},
            {id:"T22",nm:"교육 시리즈 심화편",ty:"edu",st:"복습(3분)→심화(12분)→실전(8분)→예고(2분)",c:"#3B82F6"},
            {id:"T23",nm:"교육 퀴즈형",ty:"edu",st:"출제(5분)→풀이(5분)→해설(10분)→보충(5분)",c:"#3B82F6"},
            {id:"T24",nm:"교육 비교분석형",ty:"edu",st:"A소개(5분)→B소개(5분)→비교표(5분)→결론(5분)",c:"#3B82F6"},
            {id:"T25",nm:"교육 타임라인형",ty:"edu",st:"시작(3분)→전개(10분)→전환점(5분)→현재미래(5분)",c:"#3B82F6"},
            {id:"T26",nm:"교육 법령해설형",ty:"edu",st:"개요(5분)→조문(10분)→적용(5분)→FAQ(5분)",c:"#3B82F6"},
            {id:"T27",nm:"교육 현장탐방형",ty:"edu",st:"이동(3분)→현장(10분)→인터뷰(7분)→정리(5분)",c:"#3B82F6"},
            {id:"T28",nm:"교육 문제해결형",ty:"edu",st:"문제(5분)→원인(8분)→해결(8분)→실행(4분)",c:"#3B82F6"},
            {id:"T29",nm:"교육 자격시험형",ty:"edu",st:"출제경향(5분)→핵심(10분)→예상문제(8분)→전략(2분)",c:"#3B82F6"},
            {id:"T30",nm:"교육 마이크로러닝(5분)",ty:"edu",st:"핵심(1분)→설명(2분)→예시(1분)→정리(1분)",c:"#3B82F6"},
            {id:"T31",nm:"카드뉴스 기본형",ty:"card",st:"표지→문제제기→본문3장→정리→CTA",c:"#10B981"},
            {id:"T32",nm:"카드뉴스 인포그래픽형",ty:"card",st:"제목→숫자→차트→비교→출처",c:"#10B981"},
            {id:"T33",nm:"카드뉴스 타임라인형",ty:"card",st:"시작→시대1→시대2→시대3→현재",c:"#10B981"},
            {id:"T34",nm:"카드뉴스 비교형",ty:"card",st:"VS표지→A특징→B특징→비교표→결론",c:"#10B981"},
            {id:"T35",nm:"카드뉴스 퀴즈형",ty:"card",st:"질문→힌트1→힌트2→정답→해설",c:"#10B981"},
            {id:"T36",nm:"카드뉴스 TOP5형",ty:"card",st:"타이틀→5위→4위→3위→2위→1위",c:"#10B981"},
            {id:"T37",nm:"카드뉴스 프로세스형",ty:"card",st:"전체도식→단계1→단계2→단계3→완료",c:"#10B981"},
            {id:"T38",nm:"카드뉴스 용어해설형",ty:"card",st:"용어제시→정의→예시→비교→활용",c:"#10B981"},
            {id:"T39",nm:"카드뉴스 체크리스트형",ty:"card",st:"제목→항목1~3→항목4~6→항목7~10→마무리",c:"#10B981"},
            {id:"T40",nm:"카드뉴스 스토리형",ty:"card",st:"도입→발단→전개→절정→결말·교훈",c:"#10B981"},
            {id:"T41",nm:"카드뉴스 FAQ형",ty:"card",st:"대표질문→Q1+A1→Q2+A2→Q3+A3→안내",c:"#10B981"},
            {id:"T42",nm:"카드뉴스 Before/After형",ty:"card",st:"표지→Before→과정→After→시사점",c:"#10B981"},
            {id:"T43",nm:"카드뉴스 명언형",ty:"card",st:"명언제시→인물소개→배경→해석→적용",c:"#10B981"},
            {id:"T44",nm:"카드뉴스 지도형",ty:"card",st:"전체지도→지역1→지역2→지역3→종합",c:"#10B981"},
            {id:"T45",nm:"카드뉴스 날짜기념형",ty:"card",st:"오늘은→역사적사건→의미→현재→기념CTA",c:"#10B981"},
            {id:"T46",nm:"온라인전시 단일전시형",ty:"exhibition",st:"인트로→작품1~5→해설→관람후기→안내",c:"#8B5CF6"},
            {id:"T47",nm:"온라인전시 테마전시형",ty:"exhibition",st:"테마소개→섹션A→섹션B→섹션C→에필로그",c:"#8B5CF6"},
            {id:"T48",nm:"온라인전시 스크롤 스토리텔링형",ty:"exhibition",st:"히어로→시대1→시대2→시대3→결론",c:"#8B5CF6"},
            {id:"T49",nm:"온라인전시 360도 가상투어형",ty:"exhibition",st:"로비→전시실1→전시실2→특별전시→출구",c:"#8B5CF6"},
            {id:"T50",nm:"온라인전시 큐레이터 해설형",ty:"exhibition",st:"큐레이터소개→선정이유→작품해설→비하인드→추천",c:"#8B5CF6"},
            {id:"T51",nm:"온라인전시 비교전시형",ty:"exhibition",st:"테마→작품A→작품B→비교분석→관람포인트",c:"#8B5CF6"},
            {id:"T52",nm:"온라인전시 시대별전시형",ty:"exhibition",st:"고대→중세→근세→근대→현대",c:"#8B5CF6"},
            {id:"T53",nm:"온라인전시 인터랙티브형",ty:"exhibition",st:"선택화면→경로A→경로B→합류→결말",c:"#8B5CF6"},
            {id:"T54",nm:"온라인전시 기획전시형",ty:"exhibition",st:"기획의도→프롤로그→본전시→에필로그→도록",c:"#8B5CF6"},
            {id:"T55",nm:"온라인전시 소장품하이라이트형",ty:"exhibition",st:"대표작선정→작품1→작품2→작품3→전체보기",c:"#8B5CF6"},
            {id:"T56",nm:"온라인전시 아카이브전시형",ty:"exhibition",st:"컬렉션소개→문서→사진→영상→구술→종합",c:"#8B5CF6"},
            {id:"T57",nm:"온라인전시 가족체험형",ty:"exhibition",st:"미션소개→체험1→체험2→퀴즈→인증",c:"#8B5CF6"},
            {id:"T58",nm:"온라인전시 계절특별전형",ty:"exhibition",st:"계절테마→봄/여름/가을/겨울작품→관람안내",c:"#8B5CF6"},
            {id:"T59",nm:"온라인전시 기증특별전형",ty:"exhibition",st:"기증자소개→기증품→의미→감사→관람",c:"#8B5CF6"},
            {id:"T60",nm:"온라인전시 복원기록전형",ty:"exhibition",st:"손상상태→복원과정→복원결과→보존과학→체험",c:"#8B5CF6"},
            {id:"T61",nm:"팟캐스트 대담형",ty:"podcast",st:"오프닝(1분)→게스트소개(2분)→대담(20분)→클로징(2분)",c:"#F59E0B"},
            {id:"T62",nm:"팟캐스트 내레이션 다큐형",ty:"podcast",st:"인트로(1분)→배경(5분)→본론(15분)→에필로그(4분)",c:"#F59E0B"},
            {id:"T63",nm:"팟캐스트 리뷰형",ty:"podcast",st:"대상소개(3분)→핵심내용(10분)→평가(5분)→추천(2분)",c:"#F59E0B"},
            {id:"T64",nm:"팟캐스트 뉴스브리핑형",ty:"podcast",st:"헤드라인(2분)→뉴스1(5분)→뉴스2(5분)→뉴스3(5분)→전망(3분)",c:"#F59E0B"},
            {id:"T65",nm:"팟캐스트 구술기록 청취형",ty:"podcast",st:"배경(3분)→구술청취(15분)→해설(5분)→의미(2분)",c:"#F59E0B"},
            {id:"T66",nm:"팟캐스트 비하인드 스토리형",ty:"podcast",st:"미스터리제시(3분)→단서(8분)→진실(8분)→후일담(3분)",c:"#F59E0B"},
            {id:"T67",nm:"팟캐스트 패널토론형",ty:"podcast",st:"주제(2분)→패널A(5분)→패널B(5분)→토론(8분)→정리(3분)",c:"#F59E0B"},
            {id:"T68",nm:"팟캐스트 시리즈형",ty:"podcast",st:"지난줄거리(2분)→이번화(18분)→다음예고(2분)→CTA(1분)",c:"#F59E0B"},
            {id:"T69",nm:"팟캐스트 Q&A형",ty:"podcast",st:"질문소개(2분)→답변1(6분)→답변2(6분)→답변3(6분)→마무리(2분)",c:"#F59E0B"},
            {id:"T70",nm:"팟캐스트 현장중계형",ty:"podcast",st:"현장도착(2분)→분위기(5분)→인터뷰(10분)→소감(3분)",c:"#F59E0B"},
            {id:"T71",nm:"팟캐스트 연대기형",ty:"podcast",st:"시작(2분)→시대1(7분)→시대2(7분)→시대3(7분)→결론(2분)",c:"#F59E0B"},
            {id:"T72",nm:"팟캐스트 미니(10분)형",ty:"podcast",st:"인트로(1분)→핵심(7분)→CTA(2분)",c:"#F59E0B"},
            {id:"T73",nm:"팟캐스트 명사초청형",ty:"podcast",st:"소개(2분)→경력(5분)→핵심질문(10분)→조언(3분)→마무리(2분)",c:"#F59E0B"},
            {id:"T74",nm:"팟캐스트 북리뷰형",ty:"podcast",st:"책소개(3분)→핵심내용(10분)→감상(5분)→추천(2분)",c:"#F59E0B"},
            {id:"T75",nm:"팟캐스트 소리기록형",ty:"podcast",st:"소리소개(2분)→청취(10분)→해설(5분)→의미(3분)",c:"#F59E0B"},
            {id:"T76",nm:"웹콘텐츠 스크롤 스토리텔링형",ty:"web",st:"히어로→스크롤1→스크롤2→스크롤3→CTA",c:"#0891B2"},
            {id:"T77",nm:"웹콘텐츠 인터랙티브 타임라인형",ty:"web",st:"시작연도→이벤트클릭→상세팝업→다음시대→종합",c:"#0891B2"},
            {id:"T78",nm:"웹콘텐츠 데이터 시각화형",ty:"web",st:"대시보드→차트1→차트2→필터→인사이트",c:"#0891B2"},
            {id:"T79",nm:"웹콘텐츠 지도탐험형",ty:"web",st:"전체지도→지역클릭→상세정보→사진→다음지역",c:"#0891B2"},
            {id:"T80",nm:"웹콘텐츠 퀴즈게임형",ty:"web",st:"시작→문제1~5→결과→해설→공유",c:"#0891B2"},
            {id:"T81",nm:"웹콘텐츠 가상투어형",ty:"web",st:"입구→파노라마→핫스팟클릭→해설→다음방",c:"#0891B2"},
            {id:"T82",nm:"웹콘텐츠 비교도구형",ty:"web",st:"선택A→선택B→비교결과→상세→공유",c:"#0891B2"},
            {id:"T83",nm:"웹콘텐츠 검색·탐색형",ty:"web",st:"검색바→필터→결과카드→상세→관련항목",c:"#0891B2"},
            {id:"T84",nm:"웹콘텐츠 스토리 분기형",ty:"web",st:"상황제시→선택지A/B→결과A/B→다음선택→엔딩",c:"#0891B2"},
            {id:"T85",nm:"웹콘텐츠 롱폼 아티클형",ty:"web",st:"리드→섹션1→사이드바→섹션2→결론",c:"#0891B2"},
            {id:"T86",nm:"웹콘텐츠 포토에세이형",ty:"web",st:"대표사진→사진+텍스트1→사진+텍스트2→갤러리→마무리",c:"#0891B2"},
            {id:"T87",nm:"웹콘텐츠 뉴스레터형",ty:"web",st:"헤드라인→주요기사→부기사→큐레이션→구독CTA",c:"#0891B2"},
            {id:"T88",nm:"웹콘텐츠 FAQ형",ty:"web",st:"질문목록→아코디언답변→관련링크→문의안내",c:"#0891B2"},
            {id:"T89",nm:"웹콘텐츠 카탈로그형",ty:"web",st:"카테고리→썸네일그리드→상세페이지→관련항목",c:"#0891B2"},
            {id:"T90",nm:"웹콘텐츠 연간보고서형",ty:"web",st:"하이라이트→월별→통계→성과→목표",c:"#0891B2"},
            {id:"T91",nm:"복합 쇼츠+카드뉴스 연동형",ty:"shorts",st:"쇼츠(45초)→카드뉴스(5장)→스토리공유",c:"#F97316"},
            {id:"T92",nm:"복합 교육+퀴즈 연동형",ty:"edu",st:"강의(15분)→퀴즈카드(5장)→해설쇼츠(30초)",c:"#F97316"},
            {id:"T93",nm:"복합 팟캐스트+카드뉴스형",ty:"podcast",st:"팟캐스트(20분)→핵심카드(5장)→쇼츠클립(30초)",c:"#F97316"},
            {id:"T94",nm:"복합 전시+교육 연동형",ty:"exhibition",st:"가상전시→해설교육(10분)→체험퀴즈→인증",c:"#F97316"},
            {id:"T95",nm:"복합 웹+쇼츠 티저형",ty:"web",st:"쇼츠티저(15초)→웹콘텐츠본문→쇼츠하이라이트(30초)",c:"#F97316"},
            {id:"T96",nm:"복합 시리즈 기획형",ty:"edu",st:"시즌기획→에피소드1~10→시즌피날레→다음시즌예고",c:"#F97316"},
            {id:"T97",nm:"복합 캠페인형",ty:"shorts",st:"캠페인소개→챌린지→UGC수집→결과발표→시상",c:"#F97316"},
            {id:"T98",nm:"복합 콜라보형",ty:"shorts",st:"기관A소개→기관B소개→크로스콘텐츠→공동CTA",c:"#F97316"},
            {id:"T99",nm:"복합 시즌별 기획형",ty:"card",st:"봄편→여름편→가을편→겨울편→연간하이라이트",c:"#F97316"},
            {id:"T100",nm:"복합 전체채널 통합형",ty:"web",st:"메인콘텐츠→SNS클립→뉴스레터→팟캐스트→웹아카이브",c:"#F97316"}];
          const topP=AP.filter(p=>p.pr==="최우선").length;
          const PER=20;
          const filtered=pFilter==="all"?AP:pFilter==="top"?AP.filter(p=>p.pr==="최우선"):pFilter==="high"?AP.filter(p=>p.pr==="높음"):AP.filter(p=>p.ty.includes(pFilter));
          const pages=Math.ceil(filtered.length/PER);
          const shown=filtered.slice(pPage*PER,(pPage+1)*PER);

          return <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{padding:18,borderRadius:16,background:"linear-gradient(135deg,rgba(239,68,68,0.06),rgba(139,92,246,0.05))",border:"1px solid rgba(239,68,68,0.15)",position:"relative",overflow:"hidden"}}>
              <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:"linear-gradient(90deg,#EF4444,#8B5CF6,#3B82F6,#10B981,#F59E0B,#0891B2)"}}/>
              <div style={{fontSize:8,color:"#EF4444",letterSpacing:2,marginBottom:4}}>AI-POWERED CONTENT STUDIO</div>
              <div style={{fontSize:18,fontWeight:900,color:T.text}}>🎬 콘텐츠 스튜디오</div>
              <div style={{fontSize:10,color:T.textSub,marginTop:4}}>소장품 활용 전시·교육·쇼츠·릴스 자동 기획·제작 — {AP.length}건</div>
              <div style={{display:"flex",gap:4,marginTop:10}}>
                {[{v:"dashboard",l:"📊 대시보드"},{v:"plans",l:"🤖 AI기획 "+AP.length+"건"},{v:"templates",l:"📐 템플릿"},{v:"schedule",l:"📅 캘린더"},{v:"analytics",l:"📈 성과"}].map(s=>
                  <button key={s.v} onClick={()=>setStudioView(s.v)} style={{padding:"5px 12px",borderRadius:20,border:"1px solid "+(studioView===s.v?"rgba(239,68,68,0.5)":"rgba(239,68,68,0.12)"),background:studioView===s.v?"rgba(239,68,68,0.1)":"transparent",color:studioView===s.v?"#FCA5A5":"#94A3B8",cursor:"pointer",fontSize:10,fontWeight:studioView===s.v?700:400}}>{s.l}</button>
                )}
              </div>
            </div>

            {studioView==="dashboard" && <>
            <P ac="#EF4444">
              <div style={{fontSize:13,fontWeight:700,color:"#FCA5A5",marginBottom:4}}>⚡ AI 콘텐츠 생성기</div>
              <div style={{fontSize:9,color:T.textMuted,marginBottom:10}}>유형을 고르고 주제를 입력하면 Claude가 실무용 초안을 즉시 생성합니다</div>
              <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:8}}>
                {[{v:"shorts",l:"📱 쇼츠 대본"},{v:"card",l:"📰 카드뉴스"},{v:"edu",l:"🎓 교육 콘텐츠"},{v:"podcast",l:"🎙️ 팟캐스트"},{v:"exhibition",l:"🏛️ 온라인전시"},{v:"web",l:"💻 웹콘텐츠"}].map(o=>
                  <button key={o.v} onClick={()=>setGenType(o.v)} style={{padding:"5px 11px",borderRadius:14,border:"1px solid "+(genType===o.v?"#EF4444":"#1E293B"),background:genType===o.v?"rgba(239,68,68,0.12)":"transparent",color:genType===o.v?"#FCA5A5":"#64748B",cursor:"pointer",fontSize:9,fontWeight:genType===o.v?700:400}}>{o.l}</button>)}
              </div>
              <div style={{display:"flex",gap:8}}>
                <input value={genTopic} onChange={e=>setGenTopic(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")runGenerate();}} placeholder="예: 조선왕조실록의 기록 정신, 우리 동네 기록관 이용법" maxLength={80} style={{flex:1,background:"rgba(15,23,42,0.8)",border:"1px solid "+T.cardBorder,borderRadius:8,padding:"9px 12px",color:T.text,fontSize:11,outline:"none"}}/>
                <button onClick={runGenerate} disabled={genLoading} style={{padding:"9px 20px",borderRadius:8,border:"none",background:genLoading?"#334155":"linear-gradient(135deg,#EF4444,#F97316)",color:"#fff",cursor:genLoading?"wait":"pointer",fontSize:11,fontWeight:700,whiteSpace:"nowrap"}}>{genLoading?"⏳ 생성 중...":"⚡ 생성"}</button>
              </div>
              {genResult && <div style={{marginTop:10,padding:12,borderRadius:10,background:"rgba(15,23,42,0.6)",border:"1px solid rgba(239,68,68,0.2)"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                  <span style={{fontSize:10,fontWeight:700,color:"#FCA5A5"}}>📄 생성 결과</span>
                  <div style={{display:"flex",gap:6}}>
                    <span onClick={()=>{try{navigator.clipboard.writeText(genResult);toast("클립보드에 복사했습니다","success");}catch(e){toast("복사 실패","error");}}} style={{cursor:"pointer",fontSize:8,padding:"4px 10px",borderRadius:6,background:T.card,border:"1px solid "+T.cardBorder,color:T.textSub,fontWeight:600}}>📋 복사</span>
                    <span onClick={()=>{try{const blob=new Blob(["\uFEFF"+genResult],{type:"text/markdown;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="KAMP_콘텐츠초안_"+new Date().toISOString().slice(0,10)+".md";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("MD로 저장했습니다","success");}catch(e){toast("저장 실패","error");}}} style={{cursor:"pointer",fontSize:8,padding:"4px 10px",borderRadius:6,background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.3)",color:"#FCA5A5",fontWeight:600}}>⬇️ MD</span>
                  </div>
                </div>
                <div style={{fontSize:10,color:T.textSub,lineHeight:1.75,whiteSpace:"pre-wrap",maxHeight:340,overflowY:"auto"}}>{genResult}</div>
              </div>}
            </P>
              <div style={{display:"grid",gridTemplateColumns:gc("repeat(6,1fr)"),gap:6}}>
                {[{l:"AI 기획안",v:AP.length,c:"#EF4444",ic:"🤖"},{l:"최우선",v:topP,c:"#FFD700",ic:"⭐"},{l:"쇼츠/릴스",v:AP.filter(p=>p.ty.includes("shorts")).length,c:"#EF4444",ic:"📱"},{l:"교육",v:AP.filter(p=>p.ty.includes("edu")).length,c:"#3B82F6",ic:"🎓"},{l:"전시",v:AP.filter(p=>p.ty.includes("exhibition")).length,c:"#8B5CF6",ic:"🏛️"},{l:"예상도달",v:"2,000만+",c:"#10B981",ic:"👁️"}].map((s,i)=><P key={i} style={{textAlign:"center",padding:10}}><div style={{fontSize:14}}>{s.ic}</div><div style={{fontSize:16,fontWeight:900,color:s.c}}>{s.v}</div><div style={{fontSize:7,color:T.textMuted}}>{s.l}</div></P>)}
              </div>
              <P ac="#EF4444"><div style={{fontSize:12,fontWeight:700,color:"#FCA5A5",marginBottom:8}}>⭐ 최우선 추천 — 바이럴 잠재력 TOP</div>
                {AP.filter(p=>p.pr==="최우선").slice(0,8).map(p=><div key={p.id} style={{padding:8,marginBottom:4,borderRadius:8,background:"rgba(239,68,68,0.04)",border:"1px solid rgba(239,68,68,0.1)"}}>
                  <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:2}}>
                    {p.ty.map(t=>{var ct=CT.find(c=>c.id===t);return ct?<span key={t} style={{fontSize:6,padding:"1px 5px",borderRadius:4,background:ct.color+"12",color:ct.color,fontWeight:700}}>{ct.icon}{ct.name}</span>:null;})}
                    <span style={{marginLeft:"auto",fontSize:8,color:"#FFD700"}}>{p.vr}</span>
                    <span style={{fontSize:8,color:"#10B981"}}>{p.v}</span>
                  </div>
                  <div style={{fontSize:11,fontWeight:700,color:T.text}}>{p.t}</div>
                  <div style={{fontSize:8,color:"#FCA5A5"}}>💡 {p.hk}</div>
                </div>)}
              </P>
              <P ac="#8B5CF6"><div style={{fontSize:12,fontWeight:700,color:"#C4B5FD",marginBottom:6}}>📊 유형별 현황</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(3,1fr)"),gap:6}}>
                  {CT.map(t=><div key={t.id} style={{padding:8,borderRadius:8,background:t.color+"06",border:"1px solid "+t.color+"15",textAlign:"center"}}>
                    <div style={{fontSize:16}}>{t.icon}</div>
                    <div style={{fontSize:12,fontWeight:800,color:t.color}}>{AP.filter(p=>p.ty.includes(t.id)).length}건</div>
                    <div style={{fontSize:9,fontWeight:600,color:T.text}}>{t.name}</div>
                    <div style={{fontSize:7,color:T.textMuted}}>{t.plat}</div>
                  </div>)}
                </div>
              </P>
              <P ac="#0891B2"><div style={{fontSize:11,fontWeight:700,color:"#67E8F9",marginBottom:6}}>🔗 연관 메뉴 바로가기</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:4}}>
                  {[{ic:"📦",lb:"소장품·특화",tab:"collection",c:"#F59E0B"},{ic:"🎪",lb:"전시·행사",tab:"events",c:"#8B5CF6"},{ic:"🎓",lb:"교육관리",tab:"eduMgmt",c:"#3B82F6"},{ic:"📰",lb:"기관뉴스",tab:"news",c:"#10B981"},{ic:"🤖",lb:"AI 에이전트",tab:"agents",c:"#0891B2"},{ic:"🏛️",lb:"기관관리",tab:"institutions",c:"#EF4444"},{ic:"🇰🇷",lb:"글로벌 쇼케이스",tab:"briefing",c:"#059669"},{ic:"📝",lb:"학술연구",tab:"research",c:"#7C3AED"}].map((q,i)=><div key={i} onClick={()=>setTab(q.tab)} style={{padding:6,borderRadius:6,background:q.c+"08",border:"1px solid "+q.c+"15",cursor:"pointer",textAlign:"center"}}><span style={{fontSize:12}}>{q.ic}</span><div style={{fontSize:7,fontWeight:600,color:q.c}}>{q.lb}</div></div>)}
                </div>
              </P>
            </>}

            {studioView==="plans" && <>
              <P ac="#EF4444">
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:4}}>
                  <div style={{fontSize:13,fontWeight:800,color:"#FCA5A5"}}>🤖 AI 자동 기획안 ({AP.length}건) — 페이지 {pPage+1}/{pages}</div>
                  <button onClick={async()=>{
                    const r=await AI.askJSON(
                      "당신은 한국 기록유산 콘텐츠 기획 전문가입니다.\n기록유산 홍보 콘텐츠 기획안 3개를 생성하세요.\nJSON 배열로만 출력: [{\"title\":\"제목\",\"type\":\"shorts|card|edu|exhibition|podcast|web\",\"target\":\"대상\",\"hook\":\"15자 이내 훅\",\"source\":\"활용 소장품\",\"views\":\"예상 조회수\"}]",
                      "현재 트렌드와 시즌을 고려하여 새로운 기획안 3개를 제안해주세요. 기존과 겹치지 않는 참신한 주제로."
                    );
                    if(r&&Array.isArray(r)){
                      const msg=r.map(p=>"📌 "+p.title+" ("+p.type+", "+p.target+") — "+p.hook).join("\n");
                      setModal("🤖 AI 생성 기획안:\n\n"+msg);
                    }
                  }} style={{padding:"5px 12px",borderRadius:8,border:"none",background:"linear-gradient(135deg,#7C3AED,#EC4899)",color:"#fff",fontSize:9,fontWeight:700,cursor:"pointer"}}>✨ AI 신규 기획</button>
                </div>
                <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>
                  {[{v:"all",l:"전체"+AP.length},{v:"top",l:"⭐최우선"},{v:"high",l:"🔵높음"},{v:"shorts",l:"📱쇼츠"},{v:"edu",l:"🎓교육"},{v:"card",l:"📰카드"},{v:"exhibition",l:"🏛️전시"},{v:"podcast",l:"🎙️팟캐스트"},{v:"web",l:"💻웹"}].map(f=><button key={f.v} onClick={()=>{setPFilter(f.v);setPPage(0);}} style={{padding:"3px 8px",borderRadius:10,border:"1px solid "+(pFilter===f.v?"#EF4444":"#1E293B"),background:pFilter===f.v?"rgba(239,68,68,0.1)":"transparent",color:pFilter===f.v?"#FCA5A5":"#475569",cursor:"pointer",fontSize:8,fontWeight:pFilter===f.v?700:400}}>{f.l}</button>)}
                </div>
              </P>
              {shown.map(p=><div key={p.id} style={{padding:8,marginBottom:3,borderRadius:8,background:(T.id==="light")?"rgba(255,255,255,0.92)":T.panelBg,borderLeft:"3px solid "+(p.pr==="최우선"?"#FFD700":p.pr==="높음"?"#3B82F6":"#475569")}}>
                <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:2}}>
                  <span style={{fontSize:7,color:T.textDim}}>{p.id}</span>
                  <span style={{fontSize:7,padding:"1px 5px",borderRadius:4,background:p.pr==="최우선"?"rgba(255,215,0,0.1)":"rgba(59,130,246,0.06)",color:p.pr==="최우선"?"#FFD700":p.pr==="높음"?"#93C5FD":"#94A3B8",fontWeight:700}}>{p.pr}</span>
                  {p.ty.map(t=>{var ct=CT.find(c=>c.id===t);return ct?<span key={t} style={{fontSize:6,padding:"1px 3px",borderRadius:3,background:ct.color+"10",color:ct.color}}>{ct.icon}</span>:null;})}
                  <span style={{marginLeft:"auto",fontSize:7,color:"#F59E0B"}}>{p.vr}</span>
                  <span style={{fontSize:7,color:"#10B981"}}>{p.v}</span>
                </div>
                <div style={{fontSize:10,fontWeight:700,color:T.text}}>{p.t}</div>
                <div style={{fontSize:7,color:"#FCA5A5"}}>💡 {p.hk}</div>
              </div>)}
              {pages>1 && <div style={{display:"flex",justifyContent:"center",gap:3,marginTop:6}}>
                <button onClick={()=>setPPage(Math.max(0,pPage-1))} style={{padding:"3px 8px",borderRadius:6,border:"1px solid #1E293B",background:"transparent",color:pPage===0?"#334155":"#93C5FD",cursor:"pointer",fontSize:9}}>←</button>
                {Array.from({length:pages},(_,i)=><button key={i} onClick={()=>setPPage(i)} style={{padding:"3px 6px",borderRadius:6,border:pPage===i?"1px solid #EF4444":"1px solid #1E293B",background:pPage===i?"rgba(239,68,68,0.1)":"transparent",color:pPage===i?"#FCA5A5":"#64748B",cursor:"pointer",fontSize:9}}>{i+1}</button>)}
                <button onClick={()=>setPPage(Math.min(pages-1,pPage+1))} style={{padding:"3px 8px",borderRadius:6,border:"1px solid #1E293B",background:"transparent",color:pPage>=pages-1?"#334155":"#93C5FD",cursor:"pointer",fontSize:9}}>→</button>
              </div>}
            </>}

            {studioView==="templates" && (()=>{
              const cats=[{id:"shorts",nm:"📱 쇼츠/릴스",c:"#EF4444"},{id:"edu",nm:"🎓 교육",c:"#3B82F6"},{id:"card",nm:"📰 카드뉴스",c:"#10B981"},{id:"exhibition",nm:"🏛️ 온라인전시",c:"#8B5CF6"},{id:"podcast",nm:"🎙️ 팟캐스트",c:"#F59E0B"},{id:"web",nm:"💻 웹콘텐츠",c:"#0891B2"}];
              const ft=tCat==="all"?TPS:tCat==="mix"?TPS.filter(t=>t.c==="#F97316"):TPS.filter(t=>t.ty===tCat);
              return <>
                <P ac="#F59E0B">
                  <div style={{fontSize:13,fontWeight:700,color:"#FCD34D",marginBottom:4}}>📐 콘텐츠 제작 템플릿 ({TPS.length}종)</div>
                  <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>
                    <button onClick={()=>setTCat("all")} style={{padding:"3px 8px",borderRadius:10,border:"1px solid "+(tCat==="all"?"#F59E0B":"#1E293B"),background:tCat==="all"?"rgba(245,158,11,0.1)":"transparent",color:tCat==="all"?"#FCD34D":"#475569",cursor:"pointer",fontSize:8}}>전체 {TPS.length}</button>
                    {cats.map(c=>{const cnt=TPS.filter(t=>t.ty===c.id).length;return <button key={c.id} onClick={()=>setTCat(c.id)} style={{padding:"3px 8px",borderRadius:10,border:"1px solid "+(tCat===c.id?c.c:"#1E293B"),background:tCat===c.id?c.c+"15":"transparent",color:tCat===c.id?c.c:"#475569",cursor:"pointer",fontSize:8}}>{c.nm} {cnt}</button>;})}
                    <button onClick={()=>setTCat("mix")} style={{padding:"3px 8px",borderRadius:10,border:"1px solid "+(tCat==="mix"?"#F97316":"#1E293B"),background:tCat==="mix"?"rgba(249,115,22,0.1)":"transparent",color:tCat==="mix"?"#F97316":"#475569",cursor:"pointer",fontSize:8}}>🔗 복합형 {TPS.filter(t=>t.c==="#F97316").length}</button>
                  </div>
                </P>
                {(tCat==="mix"?TPS.filter(t=>t.c==="#F97316"):ft).map(t=><div key={t.id} style={{padding:8,marginBottom:3,borderRadius:8,background:(T.id==="light")?"rgba(255,255,255,0.92)":T.panelBg,borderLeft:"3px solid "+t.c}}>
                  <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:2}}>
                    <span style={{fontSize:7,color:T.textDim}}>{t.id}</span>
                    <span style={{fontSize:10,fontWeight:700,color:t.c}}>{t.nm}</span>
                  </div>
                  <div style={{fontSize:8,color:(T.id==="light")?"#475569":T.text,padding:"4px 8px",borderRadius:4,background:T.panelBg}}>{t.st}</div>
                </div>)}
              </>;
            })()}

            {studioView==="schedule" && <>
              <P ac="#0891B2"><div style={{fontSize:12,fontWeight:700,color:"#67E8F9",marginBottom:4}}>📅 AI 추천 주간 발행 스케줄</div></P>
              {["월","화","수","목","금","토","일"].map((day,di)=>{
                var plan=AP[di%AP.length];var types=["shorts","card","edu","shorts","exhibition","podcast","web"];var ct=CT.find(c=>c.id===types[di]);
                return <div key={di} style={{display:"flex",alignItems:"center",gap:8,padding:8,borderRadius:8,background:di<5?"rgba(0,0,0,0.1)":"rgba(139,92,246,0.04)",border:"1px solid "+T.cardBorder}}>
                  <div style={{width:32,height:32,borderRadius:8,background:(ct?.color||"#333")+"15",display:"flex",alignItems:"center",justifyContent:"center"}}><div style={{fontSize:10,fontWeight:900,color:ct?.color||"#94A3B8"}}>{day}</div></div>
                  <div style={{flex:1}}><span style={{fontSize:7,padding:"1px 4px",borderRadius:3,background:(ct?.color||"#333")+"12",color:ct?.color}}>{ct?.icon} {ct?.name}</span><div style={{fontSize:9,fontWeight:600,color:T.text,marginTop:2}}>{plan?.t}</div></div>
                  <span style={{fontSize:8,color:"#10B981"}}>{plan?.v}</span>
                </div>;
              })}
            </>}

            {studioView==="analytics" && <>
              <P ac="#10B981">
                <div style={{fontSize:12,fontWeight:700,color:"#6EE7B7",marginBottom:6}}>📈 성과 분석 (AI 예측)</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:6}}>
                  {[{l:"총 예상 도달",v:"2,000만+",c:"#10B981",ic:"👁️"},{l:"예상 참여율",v:"8.5%",c:"#3B82F6",ic:"💬"},{l:"바이럴",v:AP.filter(p=>p.vr.indexOf("★★★★★")>=0).length+"건",c:"#EF4444",ic:"🔥"},{l:"교육 효과",v:"매우 높음",c:"#8B5CF6",ic:"🎓"}].map((s,i)=><div key={i} style={{padding:10,borderRadius:8,background:s.c+"06",border:"1px solid "+s.c+"15",textAlign:"center"}}>
                    <div style={{fontSize:14}}>{s.ic}</div><div style={{fontSize:14,fontWeight:900,color:s.c}}>{s.v}</div><div style={{fontSize:7,color:T.textMuted}}>{s.l}</div>
                  </div>)}
                </div>
              </P>
              <P ac="#F59E0B"><div style={{fontSize:12,fontWeight:700,color:"#FCD34D",marginBottom:6}}>🏅 바이럴 잠재력 TOP 10</div>
                {AP.filter(p=>p.vr.indexOf("★★★★★")>=0).slice(0,10).map((p,i)=><div key={p.id} style={{display:"flex",alignItems:"center",gap:6,padding:"4px 6px",marginBottom:2,borderRadius:6,background:i<3?"rgba(255,215,0,0.04)":"rgba(0,0,0,0.1)"}}>
                  <span style={{fontSize:i<3?12:9,fontWeight:900,color:i===0?"#FFD700":i===1?"#C0C0C0":i===2?"#CD7F32":"#64748B",width:18}}>{i<3?["🥇","🥈","🥉"][i]:(i+1)}</span>
                  <div style={{flex:1}}><div style={{fontSize:9,fontWeight:600,color:T.text}}>{p.t}</div></div>
                  <span style={{fontSize:8,color:"#10B981",fontWeight:600}}>{p.v}</span>
                </div>)}
              </P>
              <P ac="#0891B2"><div style={{fontSize:11,fontWeight:700,color:"#67E8F9",marginBottom:6}}>💡 AI 인사이트</div>
                {["📱 쇼츠/릴스 MZ세대 타겟 최적 도달률","🏛️ 소장품 스토리텔링이 바이럴 핵심","⭐ UNESCO 기록유산 콘텐츠 최고 공유율","🎯 몰랐던 한국역사 프레임 해외 효과적","📊 주 3~5회 발행 최적 (화목 쇼츠+수 교육+토 전시)","🤝 기관간 크로스 콘텐츠 시너지 극대화","💻 인터랙티브 웹 체류시간 3배 SEO 효과"].map((t,i)=><div key={i} style={{fontSize:8,color:(T.id==="light")?"#475569":T.text,padding:"4px 8px",borderRadius:4,background:T.panelBg,marginBottom:2}}>{t}</div>)}
              </P>
            </>}

            <NavLinks current="studio" />
          </div>;
        })()}

        {tab === "compensation" && (
          <div style={S.col}>
            <div style={{display:"grid",gridTemplateColumns:gc("repeat(5,1fr)"),gap:8}}>
              {(() => {
                const highC = COMPENSATIONS.filter(x => x.priority === "HIGH").length;
                const medC = COMPENSATIONS.filter(x => x.priority === "MEDIUM").length;
                const avgProg = Math.round(COMPENSATIONS.reduce((s, c) => s + c.progress, 0) / COMPENSATIONS.length);
                const targetAvg = Math.round(COMPENSATIONS.reduce((s, c) => { const t = fI(c.target); return s + (t ? getAvg(t) : 0); }, 0) / COMPENSATIONS.length);
                return [
                  { l: "총 보완건수", v: COMPENSATIONS.length, u: "건", c: "#3B82F6" },
                  { l: "HIGH 우선", v: highC, u: "건", c: "#EF4444" },
                  { l: "MEDIUM 우선", v: medC, u: "건", c: "#F59E0B" },
                  { l: "평균 진행률", v: avgProg, u: "%", c: "#10B981" },
                  { l: "대상 평균점수", v: targetAvg, u: "점", c: "#7C3AED" }].map((s, i) => (
                  <P key={i} style={{textAlign:"center",padding:10}}>
                    <div style={{fontSize:8,color:"#4B5563"}}>{s.l}</div>
                    <div style={{fontSize:18,fontWeight:800,color:s.c}}>{s.v}<span style={{fontSize:9}}>{s.u}</span></div>
                  </P>
                ));
              })()}
            </div>

            <P>
              <div style={{fontSize:11,fontWeight:600,color:T.accentSub,marginBottom:8}}>📊 전체 기관 역량 분석 ({INSTITUTIONS.length}개)</div>
              <div style={{fontSize:9,color:"#4B5563",marginBottom:8}}>보완 대상 🔧 · 최약점 빨간 강조 · 점수 낮은 순 정렬</div>
              {Object.entries(ORG_TYPES).map(([tk, tv]) => {
                const orgs = INSTITUTIONS.filter(i => i.type === tk);
                if (!orgs.length) return null;
                const avgScore = orgs.length ? Math.round(orgs.reduce((s, i) => s + getAvg(i), 0) / orgs.length) : 0;
                return (
                  <div key={tk} style={{marginBottom:8}}>
                    <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:4,padding:"3px 6px",background:tv.color + "10",borderRadius:5}}>
                      <span style={{fontSize:11}}>{tv.icon}</span>
                      <span style={{fontSize:10,fontWeight:700,color:tv.color}}>{tv.name}</span>
                      <span style={{fontSize:9,color:"#4B5563"}}>{orgs.length}개 · 평균 {avgScore}</span>
                    </div>
                    <div style={{display:"grid",gridTemplateColumns:gc("repeat(auto-fill,minmax(260px,1fr))"),gap:4}}>
                      {orgs.sort((a, b) => getAvg(a) - getAvg(b)).map(inst => {
                        const avg = getAvg(inst);
                        const isTarget = COMPENSATIONS.some(c => c.target === inst.id);
                        const comp = COMPENSATIONS.find(c => c.target === inst.id);
                        const scores = [
                          { k: "digital", l: "💻", v: inst.digital },
                          { k: "preservation", l: "🛡️", v: inst.preservation },
                          { k: "access", l: "🔓", v: inst.access },
                          { k: "education", l: "🎓", v: inst.education }];
                        const minV = Math.min(inst.digital, inst.preservation, inst.access, inst.education);
                        return (
                          <div key={inst.id} onClick={()=>goInst(inst)} style={{padding:"4px 6px",borderRadius:5,background:isTarget ? "rgba(239,68,68,0.06)" :"rgba(0,0,0,0.15)",borderLeft:"3px solid " + (isTarget ? "#EF4444" :avg >= 85 ? "#10B981" :avg >= 75 ? "#3B82F6" :"#F59E0B"),cursor:"pointer"}}>
                            <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:2}}>
                              <span style={{fontSize:9,fontWeight:600,color:(T.id==="light")?"#475569":T.text,flex:1}}>{isTarget ? "🔧 " : ""}{inst.name}</span>
                              {isTarget && comp && <B c={comp.priority === "HIGH" ? "#EF4444" : "#F59E0B"}>{comp.priority}</B>}
                              <span style={{fontSize:11,fontWeight:800,color:avg >= 85 ? "#10B981" :avg >= 75 ? "#3B82F6" :avg >= 65 ? "#F59E0B" :"#EF4444"}}>{avg}</span>
                            </div>
                            <div style={{display:"flex",gap:6}}>
                              {scores.map((s, si) => (
                                <div key={si} style={{flex:1,textAlign:"center"}}>
                                  <div style={{fontSize:7,color:"#4B5563"}}>{s.l}</div>
                                  <div style={{fontSize:9,fontWeight:s.v === minV ? 700 :400,color:s.v === minV ? "#EF4444" :s.v >= 85 ? "#10B981" :s.v >= 75 ? "#3B82F6" :"#F59E0B"}}>{s.v}</div>
                                  <Bar v={s.v} c={s.v === minV ? "#EF4444" : tv.color} ht={2} />
                                </div>
                              ))}
                            </div>
                            {isTarget && comp && <div style={{fontSize:8,color:"#EF4444",marginTop:2}}>⚠ {comp.issue} · 진행 {comp.progress}%</div>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </P>

            <div style={{fontSize:12,fontWeight:600,color:T.accentSub}}>🔄 보완계획 상세 (전체 {INSTITUTIONS.length}개 기관)</div>
            <div style={{fontSize:9,color:"#4B5563",marginBottom:4}}>기존 보완계획 {COMPENSATIONS.length}건 + 추가 보완 필요 기관 자동 식별</div>

            {COMPENSATIONS.sort((a, b) => (a.priority === "HIGH" ? 0 : 1) - (b.priority === "HIGH" ? 0 : 1) || a.progress - b.progress).map((p, i) => {
              const t = fI(p.target);
              const tp = ORG_TYPES[t?.type];
              const tAvg = t ? getAvg(t) : 0;
              return (
                <P key={"comp-" + i} ac={p.priority === "HIGH" ? "#EF4444" : "#F59E0B"}>
                  <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:10}}>
                    <span style={{fontSize:20}}>{tp?.icon}</span>
                    <div style={{flex:1}}>
                      <div style={{fontSize:13,fontWeight:700}}>
                        {t?.name}
                        <span style={{fontSize:10,color:tAvg >= 80 ? "#3B82F6" :tAvg >= 70 ? "#F59E0B" :"#EF4444",marginLeft:6}}>종합 {tAvg}점</span>
                        {" "}<B c={p.priority === "HIGH" ? "#EF4444" : "#F59E0B"}>{p.priority}</B>
                      </div>
                      <div style={{fontSize:10,color:"#EF4444",marginTop:2}}>⚠️ {p.issue}</div>
                    </div>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:6,padding:8,background:T.panelBg,borderRadius:6,marginBottom:8,fontSize:10,flexWrap:"wrap"}}>
                    <span style={{color:"#4B5563",fontSize:9}}>지원:</span>
                    {p.helpers.map(hp => {
                      const hi = fI(hp);
                      const hAvg = hi ? getAvg(hi) : 0;
                      return (
                        <span key={hp} style={{color:(T.id==="light")?"#475569":T.text,padding:"2px 6px",borderRadius:4,background:T.card}}>
                          {ORG_TYPES[hi?.type]?.icon} {hi?.name} <span style={{color:"#10B981",fontSize:9}}>({hAvg})</span>
                        </span>
                      );
                    })}
                    <span style={{color:"#10B981"}}>⟹</span>
                    <span style={{color:(T.id==="light")?"#475569":T.text}}>{t?.name} <span style={{color:"#F59E0B",fontSize:9}}>({tAvg})</span></span>
                  </div>
                  <div style={{fontSize:10,color:T.textSub,marginBottom:8}}>💡 {p.solution}</div>
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <div style={{flex:1}}><Bar v={p.progress} c={p.progress >= 30 ? "#10B981" : p.progress >= 15 ? "#3B82F6" : "#F59E0B"} ht={6} /></div>
                    <span style={{fontSize:11,fontWeight:700,color:p.progress >= 30 ? "#10B981" :p.progress >= 15 ? "#3B82F6" :"#F59E0B"}}>{p.progress}%</span>
                  </div>
                </P>
              );
            })}

            <P ac="#F59E0B">
              <div style={{fontSize:12,fontWeight:600,color:"#F59E0B",marginBottom:8}}>⚠️ 추가 보완 필요 기관 (자동 식별)</div>
              <div style={{fontSize:9,color:"#4B5563",marginBottom:8}}>종합 75점 미만이면서 기존 보완계획에 없는 기관</div>
              {(() => {
                const compIds = new Set(COMPENSATIONS.map(c => c.target));
                const needComp = INSTITUTIONS.filter(i => getAvg(i) < 75 && !compIds.has(i.id)).sort((a, b) => getAvg(a) - getAvg(b));
                if (!needComp.length) return (<div style={{fontSize:10,color:"#10B981"}}>✅ 기존 보완계획이 모든 취약 기관을 커버합니다</div>);
                return needComp.map(inst => {
                  const avg = getAvg(inst);
                  const tp = ORG_TYPES[inst.type];
                  const minV = Math.min(inst.digital, inst.preservation, inst.access, inst.education);
                  const weakArea = inst.digital === minV ? "💻 디지털" : inst.preservation === minV ? "🛡️ 보존" : inst.access === minV ? "🔓 접근" : "🎓 교육";
                  const bestHelper = INSTITUTIONS.filter(i => i.type === inst.type && i.id !== inst.id).sort((a, b) => getAvg(b) - getAvg(a))[0];
                  return (
                    <div key={inst.id} style={{display:"flex",alignItems:"center",gap:6,padding:"5px 8px",marginBottom:3,borderRadius:5,background:T.panelBg,borderLeft:"2px solid #F59E0B"}}>
                      <span style={{fontSize:10}}>{tp?.icon}</span>
                      <span style={{fontSize:10,fontWeight:600,color:(T.id==="light")?"#475569":T.text,flex:1}}>{inst.name}</span>
                      <span style={{fontSize:9,color:"#EF4444"}}>{weakArea} {minV}</span>
                      <span style={{fontSize:9,color:"#F59E0B"}}>종합 {avg}</span>
                      {bestHelper && <span style={{fontSize:8,color:"#4B5563"}}>→ 벤치마킹: {bestHelper.name}({getAvg(bestHelper)})</span>}
                    </div>
                  );
                });
              })()}
            </P>

            <P>
              <div style={{fontSize:12,fontWeight:600,color:"#10B981",marginBottom:8}}>✅ 양호 기관 ({INSTITUTIONS.filter(i => getAvg(i) >= 75).length}개)</div>
              <div style={{fontSize:9,color:"#4B5563",marginBottom:8}}>종합 75점 이상 · 현재 보완계획 불필요</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:3}}>
                {INSTITUTIONS.filter(i => getAvg(i) >= 75).sort((a, b) => getAvg(b) - getAvg(a)).map(inst => {
                  const avg = getAvg(inst);
                  const tp = ORG_TYPES[inst.type];
                  return (
                    <span key={inst.id} style={{fontSize:8,padding:"2px 6px",borderRadius:4,background:avg >= 85 ? "rgba(16,185,129,0.08)" :"rgba(59,130,246,0.06)",color:avg >= 85 ? "#10B981" :"#3B82F6",border:"1px solid " + (avg >= 85 ? "#10B98118" :"#3B82F618")}}>
                      {tp?.icon} {inst.name} {avg}
                    </span>
                  );
                })}
              </div>
            </P>

            <P>
              <div style={{fontSize:12,fontWeight:600,color:T.accentSub,marginBottom:10}}>🏥 전체 기관 건강도 ({INSTITUTIONS.length}개)</div>
              <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:8,marginBottom:12}}>
                {[
                  { l: "🟢 우수 (85+)", min: 85, max: 100, c: "#10B981" },
                  { l: "🔵 양호 (75-84)", min: 75, max: 84, c: "#3B82F6" },
                  { l: "🟡 보통 (65-74)", min: 65, max: 74, c: "#F59E0B" },
                  { l: "🔴 취약 (65↓)", min: 0, max: 64, c: "#EF4444" }].map((tier, idx) => {
                  const orgs = INSTITUTIONS.filter(i => { const a = getAvg(i); return a >= tier.min && a <= tier.max; });
                  return (
                    <div key={idx} style={{padding:8,borderRadius:7,background:T.panelBg,borderTop:"2px solid " + tier.c}}>
                      <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                        <span style={{fontSize:10,fontWeight:600,color:tier.c}}>{tier.l}</span>
                        <span style={{fontSize:14,fontWeight:800,color:tier.c}}>{orgs.length}<span style={{fontSize:8,color:"#4B5563"}}>개</span></span>
                      </div>
                      <div style={{maxHeight:200,overflowY:"auto"}}>
                        {orgs.sort((a, b) => getAvg(b) - getAvg(a)).map(inst => {
                          const avg = getAvg(inst);
                          const tp = ORG_TYPES[inst.type];
                          const isTarget = COMPENSATIONS.some(c => c.target === inst.id);
                          return (
                            <div key={inst.id} style={{display:"flex",alignItems:"center",gap:4,padding:"2px 4px",marginBottom:1,borderRadius:3,background:isTarget ? "rgba(239,68,68,0.06)" :"transparent",fontSize:8}}>
                              <span>{tp?.icon}</span>
                              <span style={{flex:1,color:T.textSub}}>{inst.name}</span>
                              {isTarget && <span style={{color:"#EF4444",fontSize:7}}>보완</span>}
                              <span style={{fontWeight:600,color:tier.c}}>{avg}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{fontSize:10,fontWeight:600,color:T.accentSub,marginBottom:8}}>📋 유형별 보완 필요도</div>
              {Object.entries(ORG_TYPES).map(([tk, tv]) => {
                const orgs = INSTITUTIONS.filter(i => i.type === tk);
                const avgScore = orgs.length ? Math.round(orgs.reduce((s, i) => s + getAvg(i), 0) / orgs.length) : 0;
                const weakOrgs = orgs.filter(i => getAvg(i) < 75).sort((a, b) => getAvg(a) - getAvg(b));
                const compTargets = COMPENSATIONS.filter(c => { const t = fI(c.target); return t && t.type === tk; });
                return (
                  <div key={tk} style={{marginBottom:8,padding:8,borderRadius:7,background:T.panelBg,borderLeft:"3px solid " + tv.color}}>
                    <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
                      <span style={{fontSize:12}}>{tv.icon}</span>
                      <span style={{fontSize:10,fontWeight:700,color:tv.color}}>{tv.name}</span>
                      <span style={{fontSize:9,color:"#4B5563"}}>{orgs.length}개 기관 · 평균 {avgScore}점</span>
                      <div style={{flex:1}} />
                      {weakOrgs.length > 0 && <span style={{fontSize:9,color:"#F59E0B"}}>⚠ 취약 {weakOrgs.length}개</span>}
                      {compTargets.length > 0 && <span style={{fontSize:9,color:"#EF4444"}}>🔧 보완중 {compTargets.length}개</span>}
                    </div>
                    <div style={{display:"flex",flexWrap:"wrap",gap:3}}>
                      {orgs.sort((a, b) => getAvg(a) - getAvg(b)).map(inst => {
                        const avg = getAvg(inst);
                        const isTarget = COMPENSATIONS.some(c => c.target === inst.id);
                        return (
                          <span key={inst.id} style={{fontSize:8,padding:"2px 5px",borderRadius:3,background:isTarget ? "rgba(239,68,68,0.1)" :avg < 75 ? "rgba(245,158,11,0.08)" :"rgba(255,255,255,0.03)",color:isTarget ? "#EF4444" :avg >= 85 ? "#10B981" :avg >= 75 ? "#3B82F6" :"#F59E0B",border:"1px solid " + (isTarget ? "#EF444425" :"rgba(255,255,255,0.04)"),fontWeight:isTarget ? 700 :400}}>
                            {inst.name} {avg}{isTarget ? " 🔧" : ""}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </P>

            <P>
              <div style={{fontSize:12,fontWeight:600,color:"#F59E0B",marginBottom:10}}>📋 전체 기관 역량 상세 ({INSTITUTIONS.length}개)</div>
              <div style={{fontSize:9,color:"#4B5563",marginBottom:8}}>모든 기관의 4개 역량지표 · 보완 대상 기관은 🔧 표시 · 최약점은 빨간색 강조</div>
              {Object.entries(ORG_TYPES).map(([tk, tv]) => {
                const orgs = INSTITUTIONS.filter(i => i.type === tk);
                if (!orgs.length) return null;
                return (
                  <div key={tk} style={{marginBottom:10}}>
                    <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6,padding:"4px 8px",background:tv.color + "10",borderRadius:6}}>
                      <span style={{fontSize:12}}>{tv.icon}</span>
                      <span style={{fontSize:11,fontWeight:700,color:tv.color}}>{tv.name}</span>
                      <span style={{fontSize:9,color:"#4B5563"}}>{orgs.length}개</span>
                    </div>
                    <div style={{display:"grid",gridTemplateColumns:gc("repeat(auto-fill,minmax(280px,1fr))"),gap:4}}>
                      {orgs.sort((a, b) => getAvg(a) - getAvg(b)).map(inst => {
                        const avg = getAvg(inst);
                        const isTarget = COMPENSATIONS.some(c => c.target === inst.id);
                        const scores = [
                          { l: "💻", v: inst.digital },
                          { l: "🛡️", v: inst.preservation },
                          { l: "🔓", v: inst.access },
                          { l: "🎓", v: inst.education }];
                        const minV = Math.min(inst.digital, inst.preservation, inst.access, inst.education);
                        return (
                          <div key={inst.id} style={{display:"flex",alignItems:"center",gap:4,padding:"3px 6px",borderRadius:4,background:isTarget ? "rgba(239,68,68,0.06)" :"rgba(0,0,0,0.15)",borderLeft:"2px solid " + (isTarget ? "#EF4444" :avg >= 85 ? "#10B981" :avg >= 75 ? "#3B82F6" :"#F59E0B"),fontSize:8}}>
                            <span style={{color:T.textSub,fontWeight:600,width:75,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                              {isTarget ? "🔧 " : ""}{inst.name}
                            </span>
                            {scores.map((s, si) => (
                              <span key={si} style={{color:s.v === minV ? "#EF4444" :s.v >= 85 ? "#10B981" :s.v >= 75 ? "#3B82F6" :"#F59E0B",fontWeight:s.v === minV ? 700 :400,width:28,textAlign:"center"}}>
                                {s.l}{s.v}
                              </span>
                            ))}
                            <span style={{fontWeight:700,color:avg >= 85 ? "#10B981" :avg >= 75 ? "#3B82F6" :"#F59E0B",width:22,textAlign:"right"}}>{avg}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </P>

            <AIQ title="AI 보완 전략 추천" placeholder="예: 하위 기관의 보완 전략을 추천해줘" systemPrompt="한국 공공기록관리 보완계획 전문가입니다. 기관별 맞춤 보완 전략, 우선순위, 실행 방안을 3~5문장으로 제시하세요." contextFn={()=>{const w=[...INSTITUTIONS].sort((a,b)=>getAvg(a)-getAvg(b)).slice(0,5);return "하위5: "+w.map(i=>i.name+"("+getAvg(i)+")").join(", ")+" / 전체평균 "+globalStats.avgAll;}}/>

            <RL items={[{ic:"🧠",lb:"AI진단",t:"diagnosis"},{ic:"⏰",lb:"마감관리",t:"deadline"},{ic:"📑",lb:"보고서",t:"report"},{ic:"🗑️",lb:"평가폐기",t:"disposal"}]} c="#0891B2" setTab={setTab} />
            <NavLinks current="compensation" />
          </div>
        )}

        {tab === "diagnosis" && (
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <P>
              <div style={{fontSize:12,fontWeight:600,color:T.accentSub,marginBottom:12}}>🧠 AI 자동 진단 & 처방</div>
              <div style={{display:"flex",gap:8,marginBottom:14,flexWrap:"wrap"}}>
                <select value={dT} onChange={e => setDT(e.target.value)}
                  style={{background:"rgba(15,23,42,0.8)",border:"1px solid "+T.cardBorder,borderRadius:7,padding:"7px 10px",color:T.text,fontSize:11,outline:"none",minWidth:280}}>
                  {INSTITUTIONS.map(i => (
                    <option key={i.id} value={i.id}>{ORG_TYPES[i.type]?.icon} {i.name} ({getAvg(i)})</option>
                  ))}
                </select>
                <button onClick={runDiag} disabled={dRun}
                  style={{background:dRun ? "#334155" :"linear-gradient(135deg,#1D4ED8,#3B82F6)",border:"none",borderRadius:7,padding:"7px 16px",color:"#fff",cursor:dRun ? "not-allowed" :"pointer",fontSize:11,fontWeight:600}}>
                  {dRun ? "⏳ 분석 중..." : "🔍 진단 실행"}
                </button>
              </div>
              {dRun && <div style={{textAlign:"center",padding:30}}><div style={{fontSize:36}}>🧠</div><div style={{color:T.accentSub,fontSize:12,marginTop:8}}>AI 분석 중... 4개 역량지표 비교 분석</div></div>}
            </P>

            {dR && (
              <>
                <P ac="#3B82F6">
                  <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:14}}>
                    <div style={{width:54,height:54,borderRadius:14,background:(ORG_TYPES[dR.target.type]?.color || "#333") + "15",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26}}>{ORG_TYPES[dR.target.type]?.icon}</div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:18,fontWeight:800,cursor:"pointer",color:T.accentSub}} onClick={()=>goInst(dR.target)}>{dR.target.name} <span style={{fontSize:9,fontWeight:400}}>→ 상세</span></div>
                      <div style={{display:"flex",gap:6,marginTop:4}}>
                        <B c={ORG_TYPES[dR.target.type]?.color}>{ORG_TYPES[dR.target.type]?.name}</B>
                        <B c="#64748B">{dR.target.region}</B>
                      </div>
                    </div>
                    <div style={{textAlign:"center"}}>
                      <div style={{fontSize:36,fontWeight:800,color:dR.avg >= 85 ? "#10B981" :dR.avg >= 75 ? "#3B82F6" :"#F59E0B"}}>{dR.avg}</div>
                      <div style={{fontSize:9,color:"#4B5563"}}>종합점수</div>
                    </div>
                  </div>
                  <div style={{fontSize:10,fontWeight:600,color:T.accentSub,marginBottom:6}}>📊 역량 지표 분석</div>
                  <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:8,marginBottom:12}}>
                    {[
                      { k: "digital", l: "💻 디지털", v: dR.target.digital },
                      { k: "preservation", l: "🛡️ 보존", v: dR.target.preservation },
                      { k: "access", l: "🔓 접근", v: dR.target.access },
                      { k: "education", l: "🎓 교육", v: dR.target.education }].map(s => {
                      const typeOrgs = INSTITUTIONS.filter(i => i.type === dR.target.type);
                      const typeAvg = typeOrgs.length ? Math.round(typeOrgs.reduce((sum, i) => sum + i[s.k], 0) / typeOrgs.length) : 0;
                      const allAvg = Math.round(INSTITUTIONS.reduce((sum, i) => sum + i[s.k], 0) / INSTITUTIONS.length);
                      const diff = s.v - typeAvg;
                      return (
                        <div key={s.k} style={{padding:8,borderRadius:7,background:T.panelBg,borderTop:"2px solid " + (s.v >= typeAvg ? "#10B981" :"#EF4444")}}>
                          <div style={{fontSize:9,color:"#4B5563",marginBottom:4}}>{s.l}</div>
                          <div style={{fontSize:20,fontWeight:800,color:s.v >= 85 ? "#10B981" :s.v >= 75 ? "#3B82F6" :s.v >= 65 ? "#F59E0B" :"#EF4444"}}>{s.v}</div>
                          <div style={{marginTop:4}}><Bar v={s.v} c={s.v >= typeAvg ? "#10B981" : "#EF4444"} ht={4} /></div>
                          <div style={{fontSize:8,color:"#4B5563",marginTop:4}}>유형평균 {typeAvg} <span style={{color:diff >= 0 ? "#10B981" :"#EF4444"}}>({diff >= 0 ? "+" : ""}{diff})</span></div>
                          <div style={{fontSize:8,color:T.textDim}}>전체평균 {allAvg}</div>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{fontSize:10,fontWeight:600,color:T.accentSub,marginBottom:6}}>🏛️ 동일 유형 내 순위</div>
                  {(() => {
                    const typeOrgs = [...INSTITUTIONS.filter(i => i.type === dR.target.type)].sort((a, b) => getAvg(b) - getAvg(a));
                    const rank = typeOrgs.findIndex(i => i.id === dR.target.id) + 1;
                    return (
                      <div style={{display:"flex",alignItems:"center",gap:8,padding:8,background:T.panelBg,borderRadius:6,marginBottom:8,flexWrap:"wrap"}}>
                        <span style={{fontSize:16,fontWeight:800,color:rank <= 3 ? "#10B981" :"#F59E0B"}}>{rank}위</span>
                        <span style={{fontSize:10,color:"#4B5563"}}>/ {typeOrgs.length}개 기관 중</span>
                        <div style={{flex:1}} />
                        {typeOrgs.slice(0, 5).map((inst, j) => (
                          <span key={inst.id} style={{fontSize:8,padding:"2px 5px",borderRadius:4,background:inst.id === dR.target.id ? "rgba(59,130,246,0.15)" :"rgba(0,0,0,0.2)",color:inst.id === dR.target.id ? "#93C5FD" :"#4B5563",border:inst.id === dR.target.id ? "1px solid rgba(59,130,246,0.3)" :"none"}}>
                            {j + 1}. {inst.name} ({getAvg(inst)})
                          </span>
                        ))}
                      </div>
                    );
                  })()}
                  <div style={{fontSize:10,fontWeight:600,color:T.accentSub,marginBottom:6}}>🔗 현재 협력 현황</div>
                  {(() => {
                    const myCollabs = COLLABS.filter(c => c.from === dR.target.id || c.to === dR.target.id);
                    if (!myCollabs.length) return (<div style={{fontSize:10,color:"#4B5563",padding:6}}>현재 등록된 협력 프로젝트 없음</div>);
                    return myCollabs.map((c, i) => {
                      const ag = AGENT_TYPES[c.agent];
                      return (
                        <div key={i} style={{padding:"4px 6px",marginBottom:2,borderRadius:4,background:(ag?.color || "#333") + "08",borderLeft:"2px solid " + (ag?.color || "#333"),fontSize:9,display:"flex",alignItems:"center",gap:4}}>
                          <span>{ag?.icon}</span>
                          <span style={{color:(T.id==="light")?"#475569":T.text,flex:1}}><span onClick={()=>{const fi=fI(c.from);if(fi)goInst(fi);}} style={{cursor:"pointer",color:T.accentSub}}>{fI(c.from)?.name}</span> → <span onClick={()=>{const ti=fI(c.to);if(ti)goInst(ti);}} style={{cursor:"pointer",color:T.accentSub}}>{fI(c.to)?.name}</span>: {c.desc}</span>
                          <span style={{color:c.s >= 80 ? "#10B981" :"#F59E0B",fontWeight:600}}>{c.s}%</span>
                        </div>
                      );
                    });
                  })()}
                </P>
                {dR.ai && (
                  <P ac="#8B5CF6" style={{position:"relative"}}>
                    <div style={{position:"absolute",top:8,right:12,fontSize:7,padding:"2px 6px",borderRadius:8,background:"rgba(139,92,246,0.15)",color:"#A78BFA"}}>🤖 Claude AI 분석</div>
                    <div style={{fontSize:12,fontWeight:700,color:"#C4B5FD",marginBottom:8}}>🧠 AI 종합 진단</div>
                    <div style={{fontSize:10,color:(T.id==="light")?"#475569":T.text,lineHeight:1.7,marginBottom:10,padding:"8px 12px",background:"rgba(139,92,246,0.06)",borderRadius:8,borderLeft:"3px solid #8B5CF6"}}>{dR.ai.summary}</div>
                    <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:8,marginBottom:8}}>
                      <div>
                        <div style={{fontSize:10,fontWeight:600,color:"#10B981",marginBottom:4}}>💪 AI가 분석한 강점</div>
                        {(dR.ai.strengths||[]).map((s,i)=><div key={i} style={{fontSize:9,color:T.textSub,marginBottom:2}}>✅ {s}</div>)}
                      </div>
                      <div>
                        <div style={{fontSize:10,fontWeight:600,color:"#F59E0B",marginBottom:4}}>⚠️ AI가 발견한 약점</div>
                        {(dR.ai.weaknesses||[]).map((s,i)=><div key={i} style={{fontSize:9,color:T.textSub,marginBottom:2}}>⚡ {s}</div>)}
                      </div>
                    </div>
                    <div style={{marginBottom:6}}>
                      <div style={{fontSize:10,fontWeight:600,color:"#3B82F6",marginBottom:4}}>💊 AI 처방</div>
                      {(dR.ai.prescriptions||[]).map((s,i)=><div key={i} style={{fontSize:9,color:(T.id==="light")?"#475569":T.text,marginBottom:3,padding:"4px 8px",background:"rgba(59,130,246,0.06)",borderRadius:4}}>💡 {s}</div>)}
                    </div>
                    <div style={{display:"flex",gap:8,alignItems:"center"}}>
                      <B c={dR.ai.riskLevel==="HIGH"?"#EF4444":dR.ai.riskLevel==="MEDIUM"?"#F59E0B":"#10B981"}>위험도: {dR.ai.riskLevel}</B>
                      {dR.ai.priority && <B c="#3B82F6">우선개선: {dR.ai.priority}</B>}
                    </div>
                  </P>
                )}
                <P ac="#0891B2" style={{padding:12}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                    <span style={{fontSize:10,fontWeight:600,color:"#67E8F9"}}>📋 진단 이력</span>
                    <button onClick={async()=>{
                      const keys=await STORE.list("diag:"+dR.target.id+":");
                      if(keys.length===0){setModal("아직 저장된 진단 이력이 없습니다.");return;}
                      const items=[];
                      for(const k of keys.slice(-5)){const v=await STORE.get(k);if(v)items.push(v);}
                      setModal("📋 "+dR.target.name+" 진단 이력 (최근 "+items.length+"건):\n\n"+items.map(i=>i.ts+" — 종합 "+i.avg+"점"+(i.ai?" | "+i.ai:"")).join("\n"));
                    }} style={{padding:"3px 8px",borderRadius:6,border:"1px solid rgba(8,145,178,0.3)",background:"transparent",color:"#67E8F9",fontSize:8,cursor:"pointer"}}>이력 조회</button>
                  </div>
                </P>

                {dR.rx.map((rx, i) => {
                  const areaLabel = rx.area === "digital" ? "💻 디지털 전환" : rx.area === "preservation" ? "🛡️ 보존관리" : rx.area === "access" ? "🔓 공개·서비스" : "🎓 교육·활용";
                  const typeAvg = (() => {
                    const orgs = INSTITUTIONS.filter(inst => inst.type === dR.target.type);
                    return orgs.length ? Math.round(orgs.reduce((s, inst) => s + inst[rx.area], 0) / orgs.length) : 0;
                  })();
                  const allAvg = Math.round(INSTITUTIONS.reduce((s, inst) => s + inst[rx.area], 0) / INSTITUTIONS.length);
                  const gap = typeAvg - rx.score;
                  return (
                    <P key={i} ac="#F59E0B">
                      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                        <div style={{fontSize:13,fontWeight:700,color:"#F59E0B"}}>🩺 처방 #{i + 1}: {areaLabel}</div>
                        <div style={{display:"flex",gap:12,fontSize:10}}>
                          <span style={{color:"#EF4444"}}>현재 <b>{rx.score}</b></span>
                          <span style={{color:"#4B5563"}}>유형평균 <b>{typeAvg}</b></span>
                          <span style={{color:"#4B5563"}}>전체평균 <b>{allAvg}</b></span>
                          <span style={{color:"#F59E0B"}}>격차 <b>{gap > 0 ? "-" : "+"}{Math.abs(gap)}</b></span>
                        </div>
                      </div>
                      <div style={{fontSize:10,color:T.textSub,marginBottom:8}}>
                        🎯 목표: 유형 평균({typeAvg}) 이상 달성 → <span style={{color:"#10B981",fontWeight:600}}>+{Math.max(0, typeAvg - rx.score)}점 개선 필요</span>
                      </div>
                      <div style={{fontSize:10,fontWeight:600,color:T.accentSub,marginBottom:6}}>🏆 벤치마킹 대상 TOP 3</div>
                      {rx.helpers.map((_hm, j) => (
                        <div key={j} style={{display:"flex",alignItems:"center",gap:6,padding:"6px 8px",background:T.panelBg,borderRadius:5,marginBottom:3,fontSize:10}}>
                          <span style={{fontSize:12,fontWeight:700,color:j === 0 ? "#F59E0B" :"#334155"}}>{["🥇", "🥈", "🥉"][j]}</span>
                          <span style={{fontSize:12}}>{ORG_TYPES[_hm.type]?.icon}</span>
                          <span style={{color:(T.id==="light")?"#475569":T.text,fontWeight:600,flex:1}}>{_hm.name}</span>
                          <div style={{width:80}}><Bar v={_hm.score} c="#10B981" ht={4} /></div>
                          <span style={{color:"#10B981",fontWeight:700,width:24}}>{_hm.score}</span>
                          <span style={{color:"#F59E0B",fontSize:9}}>+{_hm.score - rx.score}</span>
                        </div>
                      ))}
                      <div style={{marginTop:8,padding:8,background:"rgba(16,185,129,0.05)",borderRadius:6,border:"1px solid rgba(16,185,129,0.1)"}}>
                        <div style={{fontSize:9,fontWeight:600,color:"#10B981",marginBottom:4}}>💡 개선 전략</div>
                        <div style={S.f9a}>
                          {rx.area === "digital" && "• AI 기반 자동분류 시스템 도입 • RMS 고도화 • 디지털 아카이브 플랫폼 구축 • 메타데이터 표준화"}
                          {rx.area === "preservation" && "• 항온항습 시설 확충 • 디지털 마이그레이션 체계화 • 보존처리 전문인력 확보 • 매체변환 프로그램 운영"}
                          {rx.area === "access" && "• 온라인 검색·열람 서비스 확대 • 기록정보 공개 범위 확대 • 이용자 서비스 개선 • API 기반 개방형 서비스"}
                          {rx.area === "education" && "• 기록문화 교육 프로그램 확대 • 시민참여형 아카이브 운영 • 전문요원 역량강화 교육 • 기관 간 교육 네트워크"}
                        </div>
                      </div>
                    </P>
                  );
                })}
              </>
            )}

            <P>
              <div style={{fontSize:12,fontWeight:600,color:T.accentSub,marginBottom:10}}>📊 전체 기관 종합 진단 ({INSTITUTIONS.length}개)</div>
              <div style={{display:"grid",gridTemplateColumns:gc("repeat(5,1fr)"),gap:8,marginBottom:12}}>
                {(() => {
                  const allAvg = Math.round(INSTITUTIONS.reduce((s, i) => s + getAvg(i), 0) / INSTITUTIONS.length);
                  const dAvg = Math.round(INSTITUTIONS.reduce((s, i) => s + i.digital, 0) / INSTITUTIONS.length);
                  const pAvg = Math.round(INSTITUTIONS.reduce((s, i) => s + i.preservation, 0) / INSTITUTIONS.length);
                  const aAvg = Math.round(INSTITUTIONS.reduce((s, i) => s + i.access, 0) / INSTITUTIONS.length);
                  const eAvg = Math.round(INSTITUTIONS.reduce((s, i) => s + i.education, 0) / INSTITUTIONS.length);
                  return [
                    { l: "종합 평균", v: allAvg, c: "#3B82F6" },
                    { l: "💻 디지털", v: dAvg, c: "#0891B2" },
                    { l: "🛡️ 보존", v: pAvg, c: "#7C3AED" },
                    { l: "🔓 접근", v: aAvg, c: "#10B981" },
                    { l: "🎓 교육", v: eAvg, c: "#F59E0B" }].map((s, idx) => (
                    <div key={idx} style={{textAlign:"center",padding:8,borderRadius:7,background:T.panelBg,borderTop:"2px solid " + s.c}}>
                      <div style={{fontSize:8,color:"#4B5563"}}>{s.l}</div>
                      <div style={{fontSize:20,fontWeight:800,color:s.c}}>{s.v}</div>
                    </div>
                  ));
                })()}
              </div>

              <div style={{fontSize:10,fontWeight:600,color:T.accentSub,marginBottom:6}}>🔬 역량별 전체 기관 분포</div>
              {["digital", "preservation", "access", "education"].map(key => {
                const label = key === "digital" ? "💻 디지털" : key === "preservation" ? "🛡️ 보존" : key === "access" ? "🔓 접근" : "🎓 교육";
                const sorted = [...INSTITUTIONS].sort((a, b) => a[key] - b[key]);
                const avg = Math.round(sorted.reduce((s, i) => s + i[key], 0) / sorted.length);
                const top3 = [...sorted].reverse().slice(0, 3);
                const bottom3 = sorted.slice(0, 3);
                return (
                  <div key={key} style={{marginBottom:10,padding:10,borderRadius:7,background:T.panelBg}}>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
                      <span style={{fontSize:11,fontWeight:700,color:T.accentSub}}>{label}</span>
                      <span style={{fontSize:9,color:"#4B5563"}}>전체평균 {avg}</span>
                      <div style={{flex:1}} />
                      <span style={{fontSize:8,color:"#10B981"}}>🏆 {top3.map(i => i.name + "(" + i[key] + ")").join(", ")}</span>
                      <span style={{fontSize:8,color:"#EF4444",marginLeft:8}}>⚠ {bottom3.map(i => i.name + "(" + i[key] + ")").join(", ")}</span>
                    </div>
                    <div style={{display:"flex",flexWrap:"wrap",gap:2}}>
                      {sorted.map(inst => {
                        const v = inst[key];
                        return (
                          <span key={inst.id} onClick={() => { setDT(inst.id); }}
                            style={{fontSize:7,padding:"1px 4px",borderRadius:3,cursor:"pointer",background:v >= 85 ? "rgba(16,185,129,0.1)" :v >= 75 ? "rgba(59,130,246,0.08)" :v >= 65 ? "rgba(245,158,11,0.08)" :"rgba(239,68,68,0.1)",color:v >= 85 ? "#10B981" :v >= 75 ? "#3B82F6" :v >= 65 ? "#F59E0B" :"#EF4444",border:"1px solid " + (v >= 85 ? "#10B98118" :v >= 75 ? "#3B82F618" :v >= 65 ? "#F59E0B18" :"#EF444418")}}>
                            {inst.name} {v}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </P>

            <P>
              <div style={{fontSize:12,fontWeight:600,color:T.accentSub,marginBottom:10}}>🏛️ 유형별 진단 요약</div>
              {Object.entries(ORG_TYPES).map(([tk, tv]) => {
                const orgs = INSTITUTIONS.filter(i => i.type === tk);
                if (!orgs.length) return null;
                const avgAll = Math.round(orgs.reduce((s, i) => s + getAvg(i), 0) / orgs.length);
                const scores = { digital: 0, preservation: 0, access: 0, education: 0 };
                orgs.forEach(i => { scores.digital += i.digital; scores.preservation += i.preservation; scores.access += i.access; scores.education += i.education; });
                Object.keys(scores).forEach(k => { scores[k] = Math.round(scores[k] / orgs.length); });
                const weakest = Object.entries(scores).sort((a, b) => a[1] - b[1])[0];
                const strongest = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
                const wLabel = weakest[0] === "digital" ? "디지털" : weakest[0] === "preservation" ? "보존" : weakest[0] === "access" ? "접근" : "교육";
                const sLabel = strongest[0] === "digital" ? "디지털" : strongest[0] === "preservation" ? "보존" : strongest[0] === "access" ? "접근" : "교육";
                return (
                  <div key={tk} style={{marginBottom:10,padding:10,borderRadius:8,background:T.panelBg,borderLeft:"3px solid " + tv.color}}>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                      <span style={{fontSize:16}}>{tv.icon}</span>
                      <span style={{fontSize:12,fontWeight:700,color:tv.color}}>{tv.name}</span>
                      <span style={{fontSize:10,color:"#4B5563"}}>{orgs.length}개 기관</span>
                      <div style={{flex:1}} />
                      <span style={{fontSize:16,fontWeight:800,color:avgAll >= 85 ? "#10B981" :avgAll >= 75 ? "#3B82F6" :"#F59E0B"}}>{avgAll}<span style={{fontSize:9,color:"#4B5563"}}>점</span></span>
                    </div>
                    <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:6,marginBottom:8}}>
                      {Object.entries(scores).map(([sk, sv]) => {
                        const sl = sk === "digital" ? "💻" : sk === "preservation" ? "🛡️" : sk === "access" ? "🔓" : "🎓";
                        return (
                          <div key={sk} style={{textAlign:"center",padding:4,borderRadius:5,background:sk === weakest[0] ? "rgba(239,68,68,0.08)" :sk === strongest[0] ? "rgba(16,185,129,0.08)" :"rgba(0,0,0,0.15)",border:"1px solid " + (sk === weakest[0] ? "#EF444418" :sk === strongest[0] ? "#10B98118" :"transparent")}}>
                            <div style={{fontSize:8,color:"#4B5563"}}>{sl}</div>
                            <div style={{fontSize:14,fontWeight:700,color:sk === weakest[0] ? "#EF4444" :sk === strongest[0] ? "#10B981" :"#94A3B8"}}>{sv}</div>
                          </div>
                        );
                      })}
                    </div>
                    <div style={{display:"flex",gap:12,fontSize:9,marginBottom:6}}>
                      <span style={{color:"#10B981"}}>💪 강점: {sLabel} ({strongest[1]})</span>
                      <span style={{color:"#EF4444"}}>⚠️ 약점: {wLabel} ({weakest[1]})</span>
                    </div>
                    <div style={{display:"flex",flexWrap:"wrap",gap:2}}>
                      {orgs.sort((a, b) => getAvg(b) - getAvg(a)).map(inst => {
                        const avg = getAvg(inst);
                        return (
                          <span key={inst.id} onClick={() => { setDT(inst.id); }}
                            style={{fontSize:8,padding:"2px 5px",borderRadius:3,cursor:"pointer",background:avg >= 85 ? "rgba(16,185,129,0.08)" :avg >= 75 ? "rgba(59,130,246,0.06)" :"rgba(245,158,11,0.06)",color:avg >= 85 ? "#10B981" :avg >= 75 ? "#3B82F6" :"#F59E0B",border:"1px solid "+T.cardBorder}}>
                            {inst.name} {avg}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </P>

            <P>
              <div style={{fontSize:12,fontWeight:600,color:"#F59E0B",marginBottom:8}}>⚠️ 전체 기관 취약점 순위 ({INSTITUTIONS.length}개)</div>
              <div style={{fontSize:9,color:"#4B5563",marginBottom:10}}>4개 역량 중 가장 낮은 점수 기준 · 클릭 시 해당 기관 진단 선택</div>
              <div style={{maxHeight:500,overflowY:"auto"}}>
                {(() => {
                  const weakList = INSTITUTIONS.map(inst => {
                    const sc = [
                      { k: "digital", l: "💻 디지털", v: inst.digital },
                      { k: "preservation", l: "🛡️ 보존", v: inst.preservation },
                      { k: "access", l: "🔓 접근", v: inst.access },
                      { k: "education", l: "🎓 교육", v: inst.education }];
                    const w = [...sc].sort((a, b) => a.v - b.v)[0];
                    return { inst, weakArea: w.l, weakScore: w.v, avg: getAvg(inst) };
                  }).sort((a, b) => a.weakScore - b.weakScore);
                  return weakList.map((item, idx) => {
                    const tp = ORG_TYPES[item.inst.type];
                    return (
                      <div key={item.inst.id} onClick={() => { setDT(item.inst.id); }}
                        style={{display:"flex",alignItems:"center",gap:6,padding:"5px 8px",marginBottom:2,borderRadius:5,background:idx < 10 ? "rgba(239,68,68,0.04)" :"rgba(0,0,0,0.1)",cursor:"pointer",borderLeft:"2px solid " + (idx < 10 ? "#EF4444" :idx < 30 ? "#F59E0B" :"#334155")}}>
                        <span style={{fontSize:9,fontWeight:700,color:idx < 3 ? "#EF4444" :idx < 10 ? "#F59E0B" :"#334155",width:22,textAlign:"right"}}>{idx + 1}</span>
                        <span style={{fontSize:10}}>{tp?.icon}</span>
                        <span style={{fontSize:10,fontWeight:600,color:(T.id==="light")?"#475569":T.text,flex:1}}>{item.inst.name}</span>
                        <span style={{fontSize:9,color:"#EF4444",fontWeight:600,width:65}}>{item.weakArea} {item.weakScore}</span>
                        <div style={{width:50}}><Bar v={item.weakScore} c={item.weakScore < 65 ? "#EF4444" : item.weakScore < 75 ? "#F59E0B" : "#3B82F6"} ht={3} /></div>
                        <span style={{fontSize:9,color:"#4B5563",width:36}}>종합 {item.avg}</span>
                      </div>
                    );
                  });
                })()}
              </div>
            </P>

            <P>
              <div style={{fontSize:12,fontWeight:600,color:T.accentSub,marginBottom:10}}>📋 전체 기관 4대 역량 상세 ({INSTITUTIONS.length}개)</div>
              <div style={{fontSize:9,color:"#4B5563",marginBottom:4}}>💻디지털 🛡️보존 🔓접근 🎓교육 · 최약점 빨간색 · 클릭 시 진단 선택</div>
              <div style={{display:"grid",gridTemplateColumns:gc("50px 1fr repeat(4,34px) 30px"),gap:0,padding:"4px 6px",borderBottom:"1px solid "+T.cardBorder,marginBottom:4}}>
                <span style={{fontSize:8,color:"#4B5563"}}>유형</span>
                <span style={{fontSize:8,color:"#4B5563"}}>기관명</span>
                <span style={{fontSize:8,color:"#4B5563",textAlign:"center"}}>💻</span>
                <span style={{fontSize:8,color:"#4B5563",textAlign:"center"}}>🛡️</span>
                <span style={{fontSize:8,color:"#4B5563",textAlign:"center"}}>🔓</span>
                <span style={{fontSize:8,color:"#4B5563",textAlign:"center"}}>🎓</span>
                <span style={{fontSize:8,color:"#4B5563",textAlign:"right"}}>종합</span>
              </div>
              <div style={{maxHeight:600,overflowY:"auto"}}>
                {[...INSTITUTIONS].sort((a, b) => getAvg(a) - getAvg(b)).map(inst => {
                  const avg = getAvg(inst);
                  const tp = ORG_TYPES[inst.type];
                  const minV = Math.min(inst.digital, inst.preservation, inst.access, inst.education);
                  const cFn = (v) => v === minV ? "#EF4444" : v >= 85 ? "#10B981" : v >= 75 ? "#3B82F6" : v >= 65 ? "#F59E0B" : "#EF4444";
                  return (
                    <div key={inst.id} onClick={() => { setDT(inst.id); }}
                      style={{display:"grid",gridTemplateColumns:gc("50px 1fr repeat(4,34px) 30px"),gap:0,padding:"3px 6px",borderRadius:3,cursor:"pointer",background:avg < 70 ? "rgba(239,68,68,0.04)" :"transparent",borderLeft:"2px solid " + (avg >= 85 ? "#10B981" :avg >= 75 ? "#3B82F6" :avg >= 65 ? "#F59E0B" :"#EF4444"),marginBottom:1}}>
                      <span style={{fontSize:8,color:tp?.color || "#4B5563"}}>{tp?.icon} <span style={{color:T.textDim}}>{tp?.name?.slice(0, 3)}</span></span>
                      <span style={{fontSize:9,color:(T.id==="light")?"#475569":T.text,fontWeight:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{inst.name}</span>
                      <span style={{fontSize:9,fontWeight:inst.digital === minV ? 700 :400,color:cFn(inst.digital),textAlign:"center"}}>{inst.digital}</span>
                      <span style={{fontSize:9,fontWeight:inst.preservation === minV ? 700 :400,color:cFn(inst.preservation),textAlign:"center"}}>{inst.preservation}</span>
                      <span style={{fontSize:9,fontWeight:inst.access === minV ? 700 :400,color:cFn(inst.access),textAlign:"center"}}>{inst.access}</span>
                      <span style={{fontSize:9,fontWeight:inst.education === minV ? 700 :400,color:cFn(inst.education),textAlign:"center"}}>{inst.education}</span>
                      <span style={{fontSize:9,fontWeight:700,color:avg >= 85 ? "#10B981" :avg >= 75 ? "#3B82F6" :avg >= 65 ? "#F59E0B" :"#EF4444",textAlign:"right"}}>{avg}</span>
                    </div>
                  );
                })}
              </div>
            </P>
            <RL items={[{ic:"🔄",lb:"보완계획",t:"compensation"},{ic:"📊",lb:"기관비교",t:"compare"},{ic:"🏅",lb:"랭킹",t:"ranking"},{ic:"📑",lb:"보고서",t:"report"}]} c="#3B82F6" setTab={setTab} />
            <NavLinks current="diagnosis" />
          </div>
        )}

        {tab === "history" && (
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <P>
              <div style={{fontSize:12,fontWeight:600,color:"#0891B2",marginBottom:10}}>📜 기관 연혁 — 전체 {INSTITUTIONS.length}개 기관</div>
              <div style={{display:"flex",gap:6,marginBottom:10,flexWrap:"wrap"}}>
                <select value={tF} onChange={e => setTF(e.target.value)}
                  style={{background:"rgba(15,23,42,0.8)",border:"1px solid "+T.cardBorder,borderRadius:7,padding:"6px 10px",color:T.text,fontSize:10,outline:"none"}}>
                  <option value="전체">전체 유형</option>
                  {Object.entries(ORG_TYPES).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.name}</option>)}
                </select>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 기관명 검색..."
                  style={{background:"rgba(15,23,42,0.8)",border:"1px solid "+T.cardBorder,borderRadius:7,padding:"6px 10px",color:T.text,fontSize:10,outline:"none",minWidth:180}} />
                <div style={{display:"flex",gap:3,alignItems:"center"}}>
                  <B c="#10B981">✓ 실제 데이터: {Object.keys(REAL_HISTORY).length}개</B>
                  <B c="#4B5563">템플릿: {INSTITUTIONS.length - Object.keys(REAL_HISTORY).length}개</B>
                </div>
              </div>
              <div style={{fontSize:8,color:T.textDim,marginBottom:8}}>출처: 기관 공식 홈페이지, 위키백과, 한국민족문화대백과사전 · 실제 데이터 기관: 국가기록원, 국립중앙박물관, 국립중앙도서관, 전쟁기념관, 독립기념관</div>
            </P>

            {(() => {
              const filtered = INSTITUTIONS.filter(i =>
                (tF === "전체" || i.type === tF) &&
                (!search || i.name.includes(search))
              ).sort((a, b) => a.est - b.est);
              const grouped = {};
              filtered.forEach(i => {
                const tk = i.type;
                if (!grouped[tk]) grouped[tk] = [];
                grouped[tk].push(i);
              });
              return Object.entries(grouped).map(([tk, orgs]) => {
                const tv = ORG_TYPES[tk];
                return (
                  <P key={tk} ac={tv?.color}>
                    <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:10}}>
                      <span style={{fontSize:14}}>{tv?.icon}</span>
                      <span style={{fontSize:12,fontWeight:700,color:tv?.color}}>{tv?.name}</span>
                      <span style={{fontSize:9,color:"#4B5563"}}>{orgs.length}개 기관</span>
                    </div>
                    <div style={{display:"grid",gridTemplateColumns:gc("repeat(auto-fill,minmax(340px,1fr))"),gap:8}}>
                      {orgs.map(inst => {
                        const history = genHistory(inst);
                        const isReal = !!REAL_HISTORY[inst.id];
                        return (
                          <div key={inst.id} style={{padding:10,borderRadius:8,background:T.panelBg,borderLeft:"3px solid " + (isReal ? "#10B981" :tv?.color + "66")}}>
                            <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}>
                              <span onClick={()=>goInst(inst)} style={{fontSize:10,fontWeight:700,color:(T.id==="light")?"#475569":T.text,cursor:"pointer",textDecoration:"underline",textDecorationColor:"#334155"}}>{inst.name}</span>
                              <span style={{fontSize:9,color:"#4B5563"}}>설립 {inst.est}년</span>
                              {isReal && <B c="#10B981">실제</B>}
                              <span onClick={()=>goOrg(inst)} style={{fontSize:8,color:"#7C3AED",cursor:"pointer",marginLeft:"auto"}}>🏢 조직도</span>
                              <span onClick={()=>goDiag(inst)} style={{fontSize:8,color:"#3B82F6",cursor:"pointer"}}>🧠 진단</span>
                            </div>
                            <div style={{position:"relative",paddingLeft:12,maxHeight:200,overflowY:"auto"}}>
                              <div style={{position:"absolute",left:3,top:0,bottom:0,width:1.5,background:tv?.color + "33",borderRadius:1}} />
                              {history.map((ev, j) => (
                                <div key={j} style={{position:"relative",marginBottom:5,paddingLeft:6}}>
                                  <div style={{position:"absolute",left:-11,top:3,width:5,height:5,borderRadius:"50%",background:j === 0 ? tv?.color :j === history.length - 1 ? "#10B981" :"#1E293B",border:"1px solid " + (tv?.color + "66")}} />
                                  <div style={{display:"flex",gap:6,alignItems:"baseline"}}>
                                    <span style={{fontSize:9,fontWeight:600,color:tv?.color,minWidth:30}}>{ev.year}</span>
                                    <span style={{fontSize:8,color:T.textSub}}>{ev.event}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </P>
                );
              });
            })()}
            <RL items={[{ic:"🔍",lb:"기관상세",t:"detail"},{ic:"🏛️",lb:"기관관리",t:"institutions"},{ic:"📜",lb:"발전사",t:"rmHistory"},{ic:"📦",lb:"소장품",t:"collection"}]} c="#B91C1C" setTab={setTab} />
            <AIQ title="AI 연혁 분석" placeholder="예: 이 기관의 주요 전환점은?" systemPrompt="한국 기록관리 기관 연혁 분석가입니다. 기관 발전 과정의 주요 전환점과 의미를 3~5문장으로 해석하세요." contextFn={()=>""}/>
            <NavLinks current="history" />
          </div>
        )}

        {tab === "orgchart" && (
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <P>
              <div style={{fontSize:12,fontWeight:600,color:"#7C3AED",marginBottom:10}}>🏢 조직도 — 전체 {INSTITUTIONS.length}개 기관</div>
              <div style={{display:"flex",gap:6,marginBottom:10,flexWrap:"wrap"}}>
                <select value={tF} onChange={e => setTF(e.target.value)}
                  style={{background:"rgba(15,23,42,0.8)",border:"1px solid "+T.cardBorder,borderRadius:7,padding:"6px 10px",color:T.text,fontSize:10,outline:"none"}}>
                  <option value="전체">전체 유형</option>
                  {Object.entries(ORG_TYPES).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.name}</option>)}
                </select>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 기관명 검색..."
                  style={{background:"rgba(15,23,42,0.8)",border:"1px solid "+T.cardBorder,borderRadius:7,padding:"6px 10px",color:T.text,fontSize:10,outline:"none",minWidth:180}} />
                <div style={{display:"flex",gap:3,alignItems:"center"}}>
                  <B c="#10B981">✓ 실제 조직: {Object.keys(REAL_ORG).length}개</B>
                  <B c="#4B5563">유형별 템플릿: {INSTITUTIONS.length - Object.keys(REAL_ORG).length}개</B>
                </div>
              </div>
              <div style={{fontSize:8,color:T.textDim,marginBottom:8}}>출처: 기관 공식 홈페이지 조직도 · 실제 데이터: 국가기록원, 국립중앙박물관, 국립중앙도서관</div>
            </P>

            <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:8,marginBottom:4}}>
              {Object.entries(ORG_TYPES).map(([tk, tv]) => {
                const cnt = INSTITUTIONS.filter(i => i.type === tk).length;
                const totalStaff = INSTITUTIONS.filter(i => i.type === tk).reduce((s, i) => s + i.staff, 0);
                return (
                  <div key={tk} onClick={() => setTF(tk === tF ? "전체" : tk)} style={{padding:8,borderRadius:7,background:tk === tF ? tv.color + "15" :"rgba(15,23,42,0.6)",border:"1px solid " + (tk === tF ? tv.color + "44" :"rgba(255,255,255,0.04)"),cursor:"pointer",textAlign:"center"}}>
                    <div style={{fontSize:14}}>{tv.icon}</div>
                    <div style={{fontSize:9,fontWeight:600,color:tv.color}}>{tv.name}</div>
                    <div style={{fontSize:8,color:"#4B5563"}}>{cnt}개 · {fm(totalStaff)}명</div>
                  </div>
                );
              })}
            </div>

            {(() => {
              const filtered = INSTITUTIONS.filter(i =>
                (tF === "전체" || i.type === tF) &&
                (!search || i.name.includes(search))
              ).sort((a, b) => b.staff - a.staff);
              return (
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(auto-fill,minmax(380px,1fr))"),gap:10}}>
                  {filtered.map(inst => {
                    const org = genOrgChart(inst);
                    const tp = ORG_TYPES[inst.type];
                    const isReal = !!REAL_ORG[inst.id];
                    const totalP = org.children.reduce((s, c) => s + c.people, 0);
                    return (
                      <P key={inst.id} ac={isReal ? "#10B981" : tp?.color} style={{padding:12}}>
                        <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:8}}>
                          <span style={{fontSize:12}}>{tp?.icon}</span>
                          <span onClick={()=>goInst(inst)} style={{fontSize:11,fontWeight:700,color:(T.id==="light")?"#475569":T.text,cursor:"pointer",textDecoration:"underline",textDecorationColor:"#334155"}}>{inst.name}</span>
                          {isReal && <B c="#10B981">실제</B>}
                          <span onClick={()=>goHistory(inst)} style={{fontSize:8,color:"#0891B2",cursor:"pointer",marginLeft:"auto"}}>📜 연혁</span>
                          <span onClick={()=>goDiag(inst)} style={{fontSize:8,color:"#3B82F6",cursor:"pointer"}}>🧠 진단</span>
                          <span style={{fontSize:9,color:"#4B5563"}}>{fm(inst.staff)}명</span>
                        </div>
                        <div style={{textAlign:"center",marginBottom:8}}>
                          <div style={{display:"inline-block",padding:"4px 14px",borderRadius:6,background:tp?.color + "10",border:"1.5px solid " + tp?.color + "33"}}>
                            <span style={{fontSize:10,fontWeight:700,color:tp?.color}}>👤 {org.name}</span>
                          </div>
                          <div style={{width:1.5,height:8,background:tp?.color + "33",margin:"0 auto"}} />
                        </div>
                        <div style={{display:"grid",gridTemplateColumns:gc("repeat(") + Math.min(org.children.length,3) + ",1fr)",gap:4}}>
                          {org.children.map((dept, di) => {
                            const pct = totalP > 0 ? Math.round((dept.people / totalP) * 100) : 0;
                            return (
                              <div key={di} style={{padding:5,borderRadius:5,background:T.panelBg,border:"1px solid " + tp?.color + "11",textAlign:"center"}}>
                                <div style={{fontSize:9,fontWeight:600,color:(T.id==="light")?"#475569":T.text,marginBottom:1}}>{dept.name}</div>
                                <div style={{fontSize:7,color:"#4B5563",marginBottom:3,lineHeight:1.2}}>{dept.sub}</div>
                                {dept.people > 0 && (
                                  <>
                                    <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:3}}>
                                      <span style={{fontSize:11,fontWeight:800,color:tp?.color}}>{dept.people}</span>
                                      <span style={{fontSize:7,color:T.textDim}}>명 ({pct}%)</span>
                                    </div>
                                    <Bar v={pct} c={tp?.color} ht={2} />
                                  </>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </P>
                    );
                  })}
                </div>
              );
            })()}
            <RL items={[{ic:"🔍",lb:"기관상세",t:"detail"},{ic:"📈",lb:"통계분석",t:"stats"},{ic:"🔄",lb:"보완계획",t:"compensation"},{ic:"📑",lb:"보고서",t:"report"}]} c="#B91C1C" setTab={setTab} />
            <AIQ title="AI 조직 분석" placeholder="예: 이 기관의 조직구조 개선 방안은?" systemPrompt="한국 공공기관 조직 분석 전문가입니다. 기록관리 기관의 조직구조 효율성과 개선 방안을 3~5문장으로 분석하세요." contextFn={()=>""}/>
            <NavLinks current="orgchart" />
          </div>
        )}

        {tab === "collection" && (
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <P>
              <div style={{fontSize:12,fontWeight:600,color:"#F59E0B",marginBottom:10}}>📦 소장품·컬렉션 & 특화 분야 — 전체 {INSTITUTIONS.length}개 기관</div>
              <div style={{display:"flex",gap:6,marginBottom:10,flexWrap:"wrap"}}>
                <select value={tF} onChange={e => setTF(e.target.value)}
                  style={{background:"rgba(15,23,42,0.8)",border:"1px solid "+T.cardBorder,borderRadius:7,padding:"6px 10px",color:T.text,fontSize:10,outline:"none"}}>
                  <option value="전체">전체 유형</option>
                  {Object.entries(ORG_TYPES).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.name}</option>)}
                </select>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 기관명 검색..."
                  style={{background:"rgba(15,23,42,0.8)",border:"1px solid "+T.cardBorder,borderRadius:7,padding:"6px 10px",color:T.text,fontSize:10,outline:"none",minWidth:180}} />
                <B c="#F59E0B">상세 컬렉션: {Object.keys(COLLECTIONS).length}개</B>
                <B c="#7C3AED">특화 배지: {Object.values(SPECIALTIES).filter(s=>s.badge).length}개</B>
              </div>
              <div style={{fontSize:8,color:T.textDim}}>출처: 기관 공식 홈페이지, 위키백과, 한국민족문화대백과사전 · 특화 분야: 6축 레이더 분석 (기록관리·보존복원·디지털혁신·교육문화·연구학술·대중서비스)</div>
            </P>
            <P ac="#7C3AED">
              <div style={{fontSize:11,fontWeight:600,color:"#7C3AED",marginBottom:10}}>🏅 특화 기관 하이라이트</div>
              <div style={{display:"grid",gridTemplateColumns:gc("repeat(auto-fill,minmax(220px,1fr))"),gap:6}}>
                {Object.entries(SPECIALTIES).filter(([,s])=>s.badge).sort((a,b)=>{
                  const sa=Object.values(a[1]).filter(v=>typeof v==="number");
                  const sb=Object.values(b[1]).filter(v=>typeof v==="number");
                  return (sb.reduce((x,y)=>x+y,0)/sb.length)-(sa.reduce((x,y)=>x+y,0)/sa.length);
                }).map(([id,sp])=>{
                  const inst=fI(id); if(!inst) return null;
                  const tp=ORG_TYPES[inst.type];
                  const axes={records:"기록관리",preservation:"보존복원",digital:"디지털혁신",education:"교육문화",research:"연구학술",service:"대중서비스"};
                  const vals=Object.entries(axes).map(([k,l])=>({k,l,v:sp[k]||0}));
                  const maxV=vals.reduce((a,b)=>b.v>a.v?b:a);
                  const hasColl=!!COLLECTIONS[id];
                  return (
                    <div key={id} style={{padding:8,borderRadius:7,background:T.panelBg,border:"1px solid " + (tp?.color||"#333") + "22",cursor:"pointer"}} onClick={()=>goInst(inst)}>
                      <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:4}}>
                        <span style={{fontSize:11}}>{tp?.icon}</span>
                        <span style={{fontSize:9,fontWeight:700,color:(T.id==="light")?"#475569":T.text}}>{inst.name}</span>
                        {hasColl && <B c="#F59E0B">📦</B>}
                      </div>
                      <div style={{marginBottom:4}}><B c={tp?.color}>{sp.badge}</B></div>
                      {vals.map(v=>(
                        <div key={v.k} style={{display:"flex",alignItems:"center",gap:3,marginBottom:1.5}}>
                          <span style={{fontSize:7,color:"#4B5563",width:42,textAlign:"right"}}>{v.l}</span>
                          <div style={{flex:1,height:3,background:T.card,borderRadius:2,overflow:"hidden"}}>
                            <div style={{width:v.v+"%",height:"100%",borderRadius:2,background:v.k===maxV.k?"#F59E0B":tp?.color+"66"}} />
                          </div>
                          <span style={{fontSize:7,fontWeight:600,color:v.k===maxV.k?"#F59E0B":"#334155",width:16}}>{v.v}</span>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </P>
            <P ac="#F59E0B">
              <div style={{fontSize:11,fontWeight:600,color:"#F59E0B",marginBottom:10}}>📦 상세 소장품·컬렉션 ({Object.keys(COLLECTIONS).length}개 기관)</div>
              <div style={{display:"grid",gridTemplateColumns:gc("repeat(auto-fill,minmax(380px,1fr))"),gap:10}}>
                {(()=>{
                  const q=(search||"").trim().toLowerCase();
                  const matched=Object.entries(COLLECTIONS).filter(([id,coll])=>{
                    const inst=fX(id); if(!inst) return false;
                    if(tF!=="전체" && (inst.ext||inst.type!==tF)) return false;
                    if(!q) return true;
                    if(inst.name.toLowerCase().includes(q)) return true;
                    if((coll.categories||[]).some(c=>c.name.toLowerCase().includes(q)||(c.note||"").toLowerCase().includes(q))) return true;
                    if((coll.highlights||[]).some(hl=>hl.toLowerCase().includes(q))) return true;
                    return false;
                  });
                  if(matched.length===0) return <div style={{gridColumn:"1/-1",textAlign:"center",padding:"36px 20px"}}>
                    <div style={{fontSize:32,marginBottom:10,opacity:0.5}}>📦</div>
                    <div style={{fontSize:13,fontWeight:700,color:T.text,marginBottom:6}}>소장품 검색 결과가 없습니다</div>
                    <div style={{fontSize:11,color:T.textMuted,marginBottom:14}}>{search?`'${search}'에 해당하는 기관·소장품을 찾지 못했습니다`:"해당 유형의 상세 컬렉션이 없습니다"}</div>
                    <span onClick={()=>{setSearch("");setTF("전체");}} style={{cursor:"pointer",fontSize:11,padding:"7px 16px",borderRadius:8,background:"rgba(245,158,11,0.12)",border:"1px solid rgba(245,158,11,0.3)",color:"#F59E0B",fontWeight:600}}>↺ 필터 초기화</span>
                  </div>;
                  return matched.map(([id,coll])=>{
                  const inst=fX(id); if(!inst) return null;
                  const tp=inst.ext?null:ORG_TYPES[inst.type];
                  const sp=SPECIALTIES[id]||{};
                  return (
                    <div key={id} style={{padding:10,borderRadius:8,background:T.panelBg,border:"1px solid " + (tp?.color||"#64748B") + "22"}}>
                      <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:8}}>
                        <span style={{fontSize:14}}>{inst.ext?inst.icon:tp?.icon}</span>
                        <div>
                          <span onClick={()=>{if(inst.ext){toast("외부 협력기관입니다 (상세 페이지 없음)","info");}else{goInst(inst);}}} style={{fontSize:11,fontWeight:700,color:(T.id==="light")?"#475569":T.text,cursor:"pointer",textDecoration:inst.ext?"none":"underline",textDecorationColor:"#334155"}}>{inst.name}</span>
                          <div style={{display:"flex",gap:3,marginTop:2}}>
                            <B c={tp?.color||"#64748B"}>{inst.ext?"외부 협력기관":tp?.name}</B>
                            {sp.badge && <B c="#F59E0B">{sp.badge}</B>}
                            {!inst.ext && <B c="#64748B">총 {inst.holdings}</B>}
                          </div>
                        </div>
                        <div style={{marginLeft:"auto",display:"flex",gap:3}}>
                          <span onClick={()=>goHistory(inst)} style={{fontSize:8,color:"#0891B2",cursor:"pointer"}}>📜연혁</span>
                          <span onClick={()=>goOrg(inst)} style={{fontSize:8,color:"#7C3AED",cursor:"pointer"}}>🏢조직</span>
                          <span onClick={()=>goDiag(inst)} style={{fontSize:8,color:"#3B82F6",cursor:"pointer"}}>🧠진단</span>
                        </div>
                      </div>
                      <div style={{display:"grid",gridTemplateColumns:gc("repeat(2,1fr)"),gap:4,marginBottom:8}}>
                        {coll.categories.map((cat,ci)=>(
                          <div key={ci} style={{padding:"4px 6px",borderRadius:5,background:"rgba(245,158,11,0.03)",border:"1px solid rgba(245,158,11,0.08)"}}>
                            <div style={{display:"flex",alignItems:"center",gap:3}}>
                              <span style={{fontSize:11}}>{cat.icon}</span>
                              <span style={{fontSize:8,fontWeight:600,color:(T.id==="light")?"#475569":T.text}}>{cat.name}</span>
                              <span style={{fontSize:9,fontWeight:800,color:"#F59E0B",marginLeft:"auto"}}>{cat.count}</span>
                            </div>
                            <div style={{fontSize:7,color:"#4B5563",marginTop:1,paddingLeft:16}}>{cat.note}</div>
                          </div>
                        ))}
                      </div>
                      {coll.highlights && (
                        <div style={{borderTop:"1px solid "+T.cardBorder,paddingTop:6}}>
                          <div style={{fontSize:8,fontWeight:600,color:T.textSub,marginBottom:3}}>✨ 주요 컬렉션</div>
                          {coll.highlights.map((_hm,hi)=>(
                            <div key={hi} style={{fontSize:8,color:T.textMuted,marginBottom:1}}>• {_hm}</div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                });
                })()}
              </div>
            </P>
            <P ac="#3B82F6">
              <div style={{fontSize:11,fontWeight:600,color:"#3B82F6",marginBottom:10}}>📊 특화 분야 6축 비교 — 전체 기관</div>
              <div style={{fontSize:8,color:T.textDim,marginBottom:8}}>6축: 기록관리 · 보존복원 · 디지털혁신 · 교육문화 · 연구학술 · 대중서비스</div>
              {(() => {
                const axDef = [
                  {k:"records",l:"📄 기록관리",c:"#EF4444"},{k:"preservation",l:"🛡️ 보존복원",c:"#F59E0B"},
                  {k:"digital",l:"💻 디지털",c:"#0891B2"},{k:"education",l:"🎓 교육문화",c:"#7C3AED"},
                  {k:"research",l:"🔬 연구학술",c:"#3B82F6"},{k:"service",l:"🌐 대중서비스",c:"#10B981"}];
                return axDef.map(ax => {
                  const ranked = INSTITUTIONS.filter(i=>(tF==="전체"||i.type===tF)&&(!search||i.name.includes(search)))
                    .map(i=>({inst:i,v:SPECIALTIES[i.id]?.[ax.k]||50}))
                    .sort((a,b)=>b.v-a.v);
                  const top5 = ranked.slice(0,5);
                  return (
                    <div key={ax.k} style={{marginBottom:8,padding:"6px 8px",borderRadius:6,background:ax.c + "06"}}>
                      <div style={{fontSize:9,fontWeight:700,color:ax.c,marginBottom:4}}>{ax.l} TOP 5</div>
                      {top5.map((r,ri) => {
                        const tp = ORG_TYPES[r.inst.type];
                        const sp = SPECIALTIES[r.inst.id];
                        return (
                          <div key={ri} style={{display:"flex",alignItems:"center",gap:5,marginBottom:2}}>
                            <span style={{width:14,fontSize:9,fontWeight:700,color:ri < 3 ? "#F59E0B" :"#334155"}}>{ri < 3 ? ["🥇","🥈","🥉"][ri] : ri + 1}</span>
                            <span style={{fontSize:9}}>{tp?.icon}</span>
                            <span onClick={()=>goInst(r.inst)} style={{fontSize:9,color:(T.id==="light")?"#475569":T.text,cursor:"pointer",minWidth:110}}>{r.inst.name}</span>
                            {sp?.badge && <B c="#F59E0B" style={{fontSize:6}}>{sp.badge}</B>}
                            <div style={{flex:1,height:3,background:T.card,borderRadius:2,overflow:"hidden"}}>
                              <div style={{width:r.v + "%",height:"100%",borderRadius:2,background:ax.c + "88"}} />
                            </div>
                            <span style={{fontSize:9,fontWeight:700,color:ax.c,width:20,textAlign:"right"}}>{r.v}</span>
                          </div>
                        );
                      })}
                    </div>
                  );
                });
              })()}
            </P>
            <RL items={[{ic:"🔍",lb:"기관상세",t:"detail"},{ic:"🎬",lb:"콘텐츠 스튜디오",t:"studio"},{ic:"🎪",lb:"전시·행사",t:"events"},{ic:"🏛️",lb:"기관관리",t:"institutions"}]} c="#F59E0B" setTab={setTab} />

            <AIQ title="AI 소장품 분석" placeholder="예: UNESCO 기록유산의 디지털 활용 방안은?" systemPrompt="한국 기록유산 소장품 전문가입니다. 소장품 보존과 활용 전략을 3~5문장으로 분석하세요." contextFn={()=>"총 소장품 "+INSTITUTIONS.reduce((s,i)=>s+parseInt(i.holdings)||0,0)+"건, "+INSTITUTIONS.length+"개 기관"}/>
            <NavLinks current="collection" />
          </div>
        )}

        {tab === "stats" && (
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:10}}>
              {[
                { l: "총 기관", v: INSTITUTIONS.length, u: "개", c: "#3B82F6" },
                { l: "총 에이전트", v: INSTITUTIONS.length * 6, u: "개", c: "#0891B2" },
                { l: "평균 점수", v: Math.round(INSTITUTIONS.reduce((s, i) => s + getAvg(i), 0) / INSTITUTIONS.length), u: "점", c: "#10B981" },
                { l: "협력 프로젝트", v: COLLABS.length, u: "건", c: "#D97706" }
              ].map((s, i) => (
                <P key={i} style={{textAlign:"center"}}>
                  <div style={{fontSize:8,color:"#4B5563"}}>{s.l}</div>
                  <div style={{fontSize:24,fontWeight:800,color:s.c}}>{s.v}<span style={{fontSize:10}}>{s.u}</span></div>
                </P>
              ))}
            </div>

            <P>
              <div style={{fontSize:12,fontWeight:600,color:T.accentSub,marginBottom:12}}>🏛️ 기관유형별 분포</div>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {Object.entries(ORG_TYPES).map(([tk, tv]) => {
                  const orgs = INSTITUTIONS.filter(i => i.type === tk);
                  const pct = Math.round((orgs.length / INSTITUTIONS.length) * 100);
                  const avgScore = orgs.length ? Math.round(orgs.reduce((s, i) => s + getAvg(i), 0) / orgs.length) : 0;
                  return (
                    <div key={tk} style={{padding:"10px 12px",borderRadius:8,background:T.panelBg,borderLeft:"3px solid " + tv.color}}>
                      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
                        <div style={{display:"flex",alignItems:"center",gap:6}}>
                          <span style={{fontSize:16}}>{tv.icon}</span>
                          <span style={{fontSize:11,fontWeight:700,color:(T.id==="light")?"#475569":T.text}}>{tv.name}</span>
                          <span style={{fontSize:10,fontWeight:800,color:tv.color}}>{orgs.length}개</span>
                          <span style={{fontSize:9,color:T.textDim}}>({pct}%)</span>
                        </div>
                        <div style={{display:"flex",alignItems:"center",gap:8}}>
                          <span style={{fontSize:9,color:"#4B5563"}}>평균</span>
                          <span style={{fontSize:12,fontWeight:700,color:avgScore >= 85 ? "#10B981" :avgScore >= 75 ? "#3B82F6" :"#F59E0B"}}>{avgScore}점</span>
                        </div>
                      </div>
                      <div style={{height:6,background:T.card,borderRadius:3,overflow:"hidden",marginBottom:6}}>
                        <div style={{width:pct + "%",height:"100%",background:"linear-gradient(90deg," + tv.color + "," + tv.color + "88)",borderRadius:3,transition:"width 0.8s"}} />
                      </div>
                      <div style={{display:"flex",flexWrap:"wrap",gap:3}}>
                        {orgs.map(inst => (
                          <span key={inst.id} onClick={() => { goInst(inst); }}
                            style={{fontSize:8,color:T.textMuted,padding:"2px 5px",borderRadius:4,background:T.card,cursor:"pointer",border:"1px solid "+T.cardBorder}}>
                            {inst.name} <span style={{color:getAvg(inst) >= 85 ? "#10B981" :getAvg(inst) >= 75 ? "#3B82F6" :"#F59E0B",fontWeight:600}}>{getAvg(inst)}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </P>

            <P>
              <div style={{fontSize:12,fontWeight:600,color:T.accentSub,marginBottom:12}}>📈 유형별 역량 통계</div>
              <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:14}}>
                {["digital", "preservation", "access", "education"].map(key => {
                  const label = key === "digital" ? "💻 디지털" : key === "preservation" ? "🛡️ 보존" : key === "access" ? "🔓 접근" : "🎓 교육";
                  return (
                    <div key={key}>
                      <div style={{fontSize:11,color:"#4B5563",marginBottom:8}}>{label}</div>
                      {Object.entries(ORG_TYPES).map(([tk, tv]) => {
                        const orgs = INSTITUTIONS.filter(i => i.type === tk);
                        const avg = orgs.length ? Math.round(orgs.reduce((s, i) => s + i[key], 0) / orgs.length) : 0;
                        return (
                          <div key={tk} style={{display:"flex",alignItems:"center",gap:4,marginBottom:4}}>
                            <span style={{fontSize:8,width:55,color:"#4B5563",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{tv.name}</span>
                            <div style={{flex:1}}><Bar v={avg} c={tv.color} ht={4} /></div>
                            <span style={{fontSize:9,fontWeight:600,color:T.textSub,width:18}}>{avg}</span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </P>

            <P>
              <div style={{fontSize:12,fontWeight:600,color:T.accentSub,marginBottom:12}}>📍 지역별 분포 (전체 {INSTITUTIONS.length}개 기관)</div>
              <div style={{display:"grid",gridTemplateColumns:gc("repeat(auto-fill,minmax(200px,1fr))"),gap:8}}>
                {REGIONS.filter(r => r !== "전체").map(r => {
                  const orgs = INSTITUTIONS.filter(i => i.region === r);
                  if (!orgs.length) return null;
                  const pct = Math.round((orgs.length / INSTITUTIONS.length) * 100);
                  return (
                    <div key={r} style={{padding:10,borderRadius:8,background:T.panelBg,border:"1px solid "+T.cardBorder}}>
                      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
                        <span style={{fontSize:12,fontWeight:700,color:T.accentSub}}>📍 {r}</span>
                        <span style={{fontSize:11,fontWeight:800,color:"#3B82F6"}}>{orgs.length}<span style={{fontSize:8,color:T.textDim,fontWeight:400}}>개 ({pct}%)</span></span>
                      </div>
                      <div style={{height:4,background:T.card,borderRadius:2,overflow:"hidden",marginBottom:6}}>
                        <div style={{width:Math.max(pct * 2,5) + "%",height:"100%",background:"linear-gradient(90deg,#3B82F6,#3B82F688)",borderRadius:2}} />
                      </div>
                      <div style={{display:"flex",flexDirection:"column",gap:2}}>
                        {orgs.map(inst => (
                          <div key={inst.id} onClick={() => { goInst(inst); }}
                            style={{display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:9,padding:"2px 4px",borderRadius:3,cursor:"pointer",background:T.card}}>
                            <span style={{color:T.textMuted}}>{ORG_TYPES[inst.type]?.icon} {inst.name}</span>
                            <span style={{color:getAvg(inst) >= 85 ? "#10B981" :getAvg(inst) >= 75 ? "#3B82F6" :"#F59E0B",fontWeight:600}}>{getAvg(inst)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </P>
            <P ac="#8B5CF6">
              <div style={{fontSize:13,fontWeight:700,color:T.accentSub,marginBottom:4}}>🔬 지표 상관관계 분석</div>
              <div style={{fontSize:9,color:T.textMuted,marginBottom:10}}>디지털화 ↔ 접근성 산점도 · 각 점은 1개 기관 · 우상향이면 양의 상관</div>
              {(()=>{
                const pts=INSTITUTIONS.map(i=>({x:i.digital,y:i.access,name:i.name,type:i.type})).filter(p=>typeof p.x==="number"&&typeof p.y==="number");
                const n=pts.length;
                const mx=pts.reduce((s,p)=>s+p.x,0)/n, my=pts.reduce((s,p)=>s+p.y,0)/n;
                let num=0,dx=0,dy=0;pts.forEach(p=>{num+=(p.x-mx)*(p.y-my);dx+=(p.x-mx)**2;dy+=(p.y-my)**2;});
                const r=dx&&dy?num/Math.sqrt(dx*dy):0;
                const slope=dx?num/dx:0, intercept=my-slope*mx;
                const W=560,H=240,pad=34;
                const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
                const xmin=Math.min(...xs)-3,xmax=Math.max(...xs)+3,ymin=Math.min(...ys)-3,ymax=Math.max(...ys)+3;
                const sx=v=>pad+((v-xmin)/(xmax-xmin))*(W-pad*2);
                const sy=v=>H-pad-((v-ymin)/(ymax-ymin))*(H-pad*2);
                const rStr=r.toFixed(2), rLabel=Math.abs(r)>=0.7?"강한":Math.abs(r)>=0.4?"중간":"약한", rColor=Math.abs(r)>=0.7?"#10B981":Math.abs(r)>=0.4?"#F59E0B":"#94A3B8";
                return <div>
                  <div style={{display:"flex",gap:14,marginBottom:8,flexWrap:"wrap"}}>
                    <div style={{padding:"6px 12px",borderRadius:8,background:rColor+"15",border:"1px solid "+rColor+"33"}}>
                      <span style={{fontSize:9,color:T.textMuted}}>상관계수 r</span> <span style={{fontSize:14,fontWeight:800,color:rColor}}>{rStr}</span> <span style={{fontSize:9,color:rColor}}>({rLabel} {r>=0?"양":"음"}의 상관)</span>
                    </div>
                  </div>
                  <svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",height:"auto"}}>
                    <line x1={pad} y1={H-pad} x2={W-pad} y2={H-pad} stroke={T.cardBorder} strokeWidth="1"/>
                    <line x1={pad} y1={pad} x2={pad} y2={H-pad} stroke={T.cardBorder} strokeWidth="1"/>
                    <text x={W/2} y={H-6} textAnchor="middle" fill={T.textMuted} fontSize="9">디지털화 →</text>
                    <text x={10} y={H/2} textAnchor="middle" fill={T.textMuted} fontSize="9" transform={`rotate(-90 10 ${H/2})`}>접근성 →</text>
                    <line x1={sx(xmin)} y1={sy(slope*xmin+intercept)} x2={sx(xmax)} y2={sy(slope*xmax+intercept)} stroke={rColor} strokeWidth="1.5" strokeDasharray="5,4" opacity="0.7"/>
                    {pts.map((p,i)=><circle key={i} cx={sx(p.x)} cy={sy(p.y)} r="4" fill={(ORG_TYPES[p.type]?.color||"#3B82F6")} opacity="0.7"><title>{p.name}: 디지털 {p.x}, 접근 {p.y}</title></circle>)}
                  </svg>
                  <div style={{fontSize:9,color:T.textMuted,marginTop:6,lineHeight:1.6}}>점선은 회귀선입니다. r이 +1에 가까울수록 디지털화가 높은 기관일수록 접근성도 높은 경향을 뜻합니다. 두 지표가 함께 성장하는지 판단하는 데 활용하세요.</div>
                </div>;
              })()}
            </P>
            <RL items={[{ic:"📊",lb:"총괄현황",t:"dashboard"},{ic:"🏅",lb:"랭킹",t:"ranking"},{ic:"📊",lb:"기관비교",t:"compare"},{ic:"📑",lb:"보고서",t:"report"}]} c="#3B82F6" setTab={setTab} />
            <AIQ title="AI 통계 해석" placeholder="예: 기관유형별 역량 차이의 원인을 분석해줘" systemPrompt="한국 공공기록관리 데이터 분석가입니다. 통계 데이터를 해석하고 트렌드, 상관관계, 정책적 시사점을 3~5문장으로 분석하세요." contextFn={()=>"전체 "+INSTITUTIONS.length+"개, 평균 D"+globalStats.avgD+" P"+globalStats.avgP+" A"+globalStats.avgA+" E"+globalStats.avgE}/>
            <NavLinks current="stats" />
          </div>
        )}

        {tab === "command" && (
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <P>
              <div style={{fontSize:11,color:"#3B82F6",marginBottom:8,fontFamily:"monospace"}}>⌨️ KAMP COMMAND — {INSTITUTIONS.length}개 기관 관제</div>
              <div style={{background:"#040610",borderRadius:7,padding:10,maxHeight:300,overflowY:"auto",marginBottom:8,border:"1px solid #1E293B",fontSize:10,fontFamily:"monospace"}}>
                <div style={{color:"#10B981",marginBottom:4}}>KAMP v3.0 — Type 'help' for commands</div>
                {cmdH.map((_hm, i) => (
                  <div key={i} style={{marginBottom:4}}>
                    <div style={{color:"#3B82F6"}}>[{_hm.t}] KAMP&gt; {_hm.cmd}</div>
                    <div style={{color:T.textMuted,paddingLeft:10}}>{_hm.r}</div>
                  </div>
                ))}
              </div>
              <div style={{display:"flex",gap:5}}>
                <span style={{color:"#3B82F6",fontSize:11,lineHeight:"30px",fontFamily:"monospace"}}>KAMP&gt;</span>
                <input value={cmd} onChange={e => setCmd(e.target.value)} onKeyDown={e => e.key === "Enter" && handleCmd()}
                  placeholder="help, status, count, analyze, top..."
                  style={{flex:1,background:"#0F172A",border:"1px solid #1E293B",borderRadius:5,padding:"5px 8px",color:T.text,fontSize:10,fontFamily:"monospace",outline:"none"}} />
                <button onClick={handleCmd} style={{background:"#1D4ED8",border:"none",borderRadius:5,padding:"5px 12px",color:"#fff",cursor:"pointer",fontSize:10,fontWeight:600}}>실행</button>
              </div>
            </P>
            <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:8}}>
              {[
                { c: "status", l: "상태", i: "🟢" }, { c: "count", l: "기관수", i: "📋" },
                { c: "analyze", l: "분석", i: "📊" }, { c: "top", l: "TOP5", i: "🏆" },
                { c: "weak", l: "하위5", i: "⚠️" }, { c: "find 국가기록원", l: "검색", i: "🔍" },
                { c: "deadline", l: "마감", i: "⏰" }, { c: "collab", l: "협력", i: "🔗" },
                { c: "region 서울", l: "서울기관", i: "📍" }, { c: "report", l: "보고서", i: "📄" }
              ].map(q => (
                <button key={q.c} onClick={() => setCmd(q.c)}
                  style={{background:"rgba(15,23,42,0.8)",border:"1px solid rgba(59,130,246,0.08)",borderRadius:7,padding:10,cursor:"pointer",textAlign:"left"}}>
                  <div style={{fontSize:14}}>{q.i}</div>
                  <div style={{fontSize:9,color:T.accentSub,fontWeight:600}}>{q.l}</div>
                </button>
              ))}
            </div>
            <RL items={[{ic:"📊",lb:"총괄현황",t:"dashboard"},{ic:"🧠",lb:"AI진단",t:"diagnosis"},{ic:"📈",lb:"통계분석",t:"stats"},{ic:"🤖",lb:"에이전트",t:"agents"}]} c="#3B82F6" setTab={setTab} />
            <NavLinks current="command" />
          </div>
        )}
        {tab === "compare" && (
          <div style={S.col}>
            <P ac="#3B82F6" style={{padding:14}}>
              <div style={{fontSize:13,fontWeight:700,color:T.accentSub,marginBottom:6}}>📊 기관 성과 비교 분석</div>
              <div style={S.f9a}>두 기관을 선택하여 핵심 지표를 나란히 비교합니다.</div>
              <div style={{display:"flex",gap:10,marginTop:10,alignItems:"center"}}>
                <select value={cmpA} onChange={e=>setCmpA(e.target.value)} style={{flex:1,background:"rgba(15,23,42,0.8)",border:"1px solid rgba(59,130,246,0.3)",borderRadius:7,padding:"8px 10px",color:T.accentSub,fontSize:10,outline:"none"}}>
                  {INSTITUTIONS.map(i=><option key={i.id} value={i.id}>{ORG_TYPES[i.type]?.icon} {i.name}</option>)}
                </select>
                <span style={{fontSize:16,color:"#F59E0B",fontWeight:800}}>VS</span>
                <select value={cmpB} onChange={e=>setCmpB(e.target.value)} style={{flex:1,background:"rgba(15,23,42,0.8)",border:"1px solid rgba(239,68,68,0.3)",borderRadius:7,padding:"8px 10px",color:"#FCA5A5",fontSize:10,outline:"none"}}>
                  {INSTITUTIONS.map(i=><option key={i.id} value={i.id}>{ORG_TYPES[i.type]?.icon} {i.name}</option>)}
                </select>
              </div>
            </P>
            {(()=>{
              const a=fI(cmpA), b=fI(cmpB);
              if(!a||!b) return null;
              const aAvg=getAvg(a), bAvg=getAvg(b);
              const aT=ORG_TYPES[a.type], bT=ORG_TYPES[b.type];
              const fields=[{k:"digital",l:"디지털화",c:"#0891B2"},{k:"preservation",l:"보존관리",c:"#10B981"},{k:"access",l:"접근성",c:"#F59E0B"},{k:"education",l:"교육",c:"#7C3AED"}];
              const metrics=[{l:"소장량",va:a.holdings,vb:b.holdings},{l:"직원",va:fm(a.staff)+"명",vb:fm(b.staff)+"명"},{l:"방문자",va:fm(a.visitors)+"명",vb:fm(b.visitors)+"명"},{l:"예산",va:fm(a.budget)+"억",vb:fm(b.budget)+"억"},{l:"설립",va:a.est+"년",vb:b.est+"년"}];
              const aSp=SPECIALTIES[a.id]||{}, bSp=SPECIALTIES[b.id]||{};
              const spAxes=[{k:"records",l:"기록관리"},{k:"preservation",l:"보존복원"},{k:"digital",l:"디지털혁신"},{k:"education",l:"교육문화"},{k:"research",l:"연구학술"},{k:"service",l:"대중서비스"}];
              return (<>
                <div style={{display:"grid",gridTemplateColumns:gc("1fr auto 1fr"),gap:12,alignItems:"center"}}>
                  <P ac="#3B82F6" onClick={()=>goInst(a)} style={{textAlign:"center",cursor:"pointer",padding:14}}>
                    <div style={{fontSize:14}}>{aT?.icon}</div>
                    <div style={{fontSize:14,fontWeight:800,color:(T.id==="light")?"#475569":T.text}}>{a.name}</div>
                    <div style={{fontSize:9,color:"#4B5563"}}>{aT?.name} · {a.region}</div>
                    <div style={{fontSize:36,fontWeight:900,color:aAvg>=85?"#10B981":aAvg>=75?"#3B82F6":"#F59E0B",marginTop:4}}>{aAvg}</div>
                    <B c={sC(a.status)}>{sL(a.status)}</B>
                  </P>
                  <div style={{textAlign:"center"}}>
                    <div style={{fontSize:24,fontWeight:900,color:aAvg>bAvg?"#3B82F6":aAvg<bAvg?"#EF4444":"#F59E0B"}}>{aAvg>bAvg?"◀":aAvg<bAvg?"▶":"="}</div>
                    <div style={{fontSize:9,color:"#4B5563"}}>차이 {Math.abs(aAvg-bAvg)}점</div>
                  </div>
                  <P ac="#EF4444" onClick={()=>goInst(b)} style={{textAlign:"center",cursor:"pointer",padding:14}}>
                    <div style={{fontSize:14}}>{bT?.icon}</div>
                    <div style={{fontSize:14,fontWeight:800,color:(T.id==="light")?"#475569":T.text}}>{b.name}</div>
                    <div style={{fontSize:9,color:"#4B5563"}}>{bT?.name} · {b.region}</div>
                    <div style={{fontSize:36,fontWeight:900,color:bAvg>=85?"#10B981":bAvg>=75?"#3B82F6":"#F59E0B",marginTop:4}}>{bAvg}</div>
                    <B c={sC(b.status)}>{sL(b.status)}</B>
                  </P>
                </div>
                <P ac="#7C3AED">
                  <div style={{fontSize:12,fontWeight:600,color:"#C4B5FD",marginBottom:10}}>⚔️ 4대 역량 비교</div>
                  {fields.map(f=>{
                    const av=a[f.k], bv=b[f.k], diff=av-bv;
                    return (
                      <div key={f.k} style={{marginBottom:8}}>
                        <div style={{display:"flex",justifyContent:"space-between",fontSize:9,marginBottom:2}}>
                          <span style={{color:T.accentSub,fontWeight:700}}>{av}</span>
                          <span style={{color:f.c,fontWeight:600}}>{f.l}</span>
                          <span style={{color:"#FCA5A5",fontWeight:700}}>{bv}</span>
                        </div>
                        <div style={{display:"flex",height:8,borderRadius:4,overflow:"hidden",background:T.card}}>
                          <div style={{width:av+"%",background:"#3B82F6",borderRadius:"4px 0 0 4px"}}/>
                          <div style={{width:2,background:"#fff3"}}/>
                          <div style={{width:bv+"%",background:"#EF4444",borderRadius:"0 4px 4px 0"}}/>
                        </div>
                        <div style={{textAlign:"center",fontSize:8,color:diff>0?"#3B82F6":diff<0?"#EF4444":"#4B5563",marginTop:1}}>
                          {diff>0?`← ${a.name} +${diff}`:diff<0?`${b.name} +${Math.abs(diff)} →`:"동점"}
                        </div>
                      </div>
                    );
                  })}
                </P>
                <P>
                  <div style={{fontSize:12,fontWeight:600,color:T.accentSub,marginBottom:10}}>📋 기본 지표 비교</div>
                  {metrics.map((m,mi)=>(
                    <div key={mi} style={{display:"grid",gridTemplateColumns:gc("1fr auto 1fr"),gap:8,padding:"5px 0",borderBottom:"1px solid rgba(255,255,255,0.03)"}}>
                      <span style={{fontSize:11,fontWeight:600,color:T.accentSub,textAlign:"right"}}>{m.va}</span>
                      <span style={{fontSize:9,color:"#4B5563",textAlign:"center",width:60}}>{m.l}</span>
                      <span style={{fontSize:11,fontWeight:600,color:"#FCA5A5"}}>{m.vb}</span>
                    </div>
                  ))}
                </P>
                <P ac="#F59E0B">
                  <div style={{fontSize:12,fontWeight:600,color:"#FCD34D",marginBottom:10}}>🎯 특화 분야 6축 비교</div>
                  {spAxes.map(ax=>{
                    const av=aSp[ax.k]||50, bv=bSp[ax.k]||50;
                    return (
                      <div key={ax.k} style={S.row6}>
                        <span style={{width:25,fontSize:11,fontWeight:800,color:T.accentSub,textAlign:"right"}}>{av}</span>
                        <div style={{flex:1,display:"flex",height:6,borderRadius:3,overflow:"hidden",background:T.card}}>
                          <div style={{width:av+"%",background:"#3B82F6"}}/>
                          <div style={{width:1,background:"#fff3"}}/>
                          <div style={{width:bv+"%",background:"#EF4444"}}/>
                        </div>
                        <span style={{width:25,fontSize:11,fontWeight:800,color:"#FCA5A5"}}>{bv}</span>
                        <span style={{width:55,fontSize:8,color:"#4B5563",textAlign:"center"}}>{ax.l}</span>
                      </div>
                    );
                  })}
                </P>
                <P ac="#10B981">
                  <div style={{fontSize:12,fontWeight:600,color:"#6EE7B7",marginBottom:8}}>🏆 종합 비교 요약</div>
                  {(()=>{
                    const wins={a:0,b:0,draw:0};
                    [...fields,...spAxes].forEach(f=>{
                      const av=f.k.length<=10?(a[f.k]||aSp[f.k]||50):(aSp[f.k]||50);
                      const bv=f.k.length<=10?(b[f.k]||bSp[f.k]||50):(bSp[f.k]||50);
                      if(av>bv)wins.a++;else if(bv>av)wins.b++;else wins.draw++;
                    });
                    return (
                      <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr 1fr"),gap:8,textAlign:"center"}}>
                        <div><div style={{fontSize:28,fontWeight:900,color:"#3B82F6"}}>{wins.a}</div><div style={{fontSize:9,color:T.accentSub}}>{a.name} 우위</div></div>
                        <div><div style={{fontSize:28,fontWeight:900,color:"#4B5563"}}>{wins.draw}</div><div style={{fontSize:9,color:T.textMuted}}>동점</div></div>
                        <div><div style={{fontSize:28,fontWeight:900,color:"#EF4444"}}>{wins.b}</div><div style={{fontSize:9,color:"#FCA5A5"}}>{b.name} 우위</div></div>
                      </div>
                    );
                  })()}
                </P>
              </>);
            })()}
            {compareCart.length>=2 && (()=>{
              const items=compareCart.map(id=>fI(id)).filter(Boolean);
              if(items.length<2) return null;
              const rows=[{l:"종합점수",fn:i=>getAvg(i),fmt:v=>v,hi:"max"},{l:"디지털화",fn:i=>i.digital,fmt:v=>v,hi:"max"},{l:"보존관리",fn:i=>i.preservation,fmt:v=>v,hi:"max"},{l:"접근성",fn:i=>i.access,fmt:v=>v,hi:"max"},{l:"교육",fn:i=>i.education,fmt:v=>v,hi:"max"},{l:"직원",fn:i=>i.staff,fmt:v=>fm(v)+"명",hi:"max"},{l:"예산",fn:i=>i.budget,fmt:v=>fm(v)+"억",hi:"max"},{l:"설립",fn:i=>i.est,fmt:v=>v+"년",hi:"min"}];
              return <P ac="#F59E0B">
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10,flexWrap:"wrap",gap:6}}>
                  <span style={{fontSize:13,fontWeight:700,color:"#FCD34D"}}>⚖️ 비교함 다중 비교 ({items.length}개 기관)</span>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <span style={{fontSize:9,color:T.textMuted}}>최우수 값 강조 · 좌하단 ⚖️로 관리</span>
                    <span onClick={()=>{
                      try{
                        const head=["지표",...items.map(i=>i.name)];
                        const lines=[head.join(",")];
                        rows.forEach(r=>{const vals=items.map(i=>{const v=r.fn(i);return typeof r.fmt==="function"?String(r.fmt(v)).replace(/,/g,""):v;});lines.push([r.l,...vals].map(csvCell).join(","));});
                        const csv="\uFEFF"+lines.join("\n");
                        const blob=new Blob([csv],{type:"text/csv;charset=utf-8"});
                        const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`KAMP_기관비교_${new Date().toISOString().slice(0,10)}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
                        toast("비교 표를 CSV로 내보냈습니다","success");
                      }catch(e){toast("내보내기에 실패했습니다","error");}
                    }} style={{cursor:"pointer",fontSize:9,padding:"5px 11px",borderRadius:6,background:"rgba(245,158,11,0.15)",border:"1px solid rgba(245,158,11,0.33)",color:"#FCD34D",fontWeight:600}}>⬇️ CSV</span>
                  </div>
                </div>
                <div style={{overflowX:"auto"}}>
                  <table style={{width:"100%",borderCollapse:"collapse",fontSize:10,minWidth:items.length*120+100}}>
                    <thead><tr style={{borderBottom:"2px solid "+T.cardBorder}}>
                      <th style={{textAlign:"left",padding:"8px 10px",color:T.textMuted,fontWeight:600,position:"sticky",left:0,background:T.dropBg}}>지표</th>
                      {items.map(i=>{const tp=ORG_TYPES[i.type];return <th key={i.id} style={{padding:"8px 10px",textAlign:"center",minWidth:110}}>
                        <div onClick={()=>goInst(i)} style={{cursor:"pointer"}}>
                          <div style={{fontSize:13}}>{tp?.icon}</div>
                          <div style={{fontSize:10,fontWeight:700,color:T.text,lineHeight:1.3}}>{i.name}</div>
                          <div style={{fontSize:7,color:T.textMuted}}>{i.region}</div>
                        </div>
                      </th>;})}
                    </tr></thead>
                    <tbody>
                      {rows.map((r,ri)=>{
                        const vals=items.map(i=>r.fn(i));
                        const best=r.hi==="max"?Math.max(...vals):Math.min(...vals);
                        return <tr key={ri} style={{borderBottom:"1px solid "+T.cardBorder}}>
                          <td style={{padding:"7px 10px",color:T.textSub,fontWeight:600,position:"sticky",left:0,background:T.dropBg}}>{r.l}</td>
                          {items.map((it,ii)=>{const v=vals[ii];const isBest=v===best;return <td key={it.id} style={{padding:"7px 10px",textAlign:"center",color:isBest?"#10B981":T.text,fontWeight:isBest?800:400,background:isBest?"rgba(16,185,129,0.08)":"transparent"}}>{r.fmt(v)}{isBest&&<span style={{fontSize:7,marginLeft:2}}>👑</span>}</td>;})}
                        </tr>;
                      })}
                    </tbody>
                  </table>
                </div>
              </P>;
            })()}
            {compareCart.length<2 && <P ac="#F59E0B" style={{textAlign:"center",padding:"24px 20px"}}>
              <div style={{fontSize:11,color:T.textMuted,lineHeight:1.7,marginBottom:14}}>💡 좌하단 <b style={{color:"#FCD34D"}}>⚖️ 비교함</b>에 기관을 2개 이상 담으면<br/>여기에 여러 기관을 한눈에 비교하는 표가 나타납니다</div>
              <span onClick={()=>{
                const top=[...INSTITUTIONS].sort((x,y)=>getAvg(y)-getAvg(x)).slice(0,3).map(i=>i.id);
                setCompareCart(top);try{localStorage.setItem("kamp3:pref:compare",JSON.stringify(top))}catch(e){}  // nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — 비교함 저장 실패만 무시 — 상태는 메모리에서 유지
                toast("상위 3개 기관을 비교함에 담았습니다","success");
              }} style={{cursor:"pointer",fontSize:11,padding:"8px 18px",borderRadius:9,background:"rgba(245,158,11,0.15)",border:"1px solid rgba(245,158,11,0.33)",color:"#FCD34D",fontWeight:700}}>⚡ 상위 3개 기관으로 바로 시작</span>
            </P>}
            <RL items={[{ic:"🏅",lb:"랭킹",t:"ranking"},{ic:"📈",lb:"통계분석",t:"stats"},{ic:"🏛️",lb:"기관관리",t:"institutions"},{ic:"🧠",lb:"AI진단",t:"diagnosis"}]} c="#3B82F6" setTab={setTab} />
            <AIQ title="AI 비교 분석" placeholder="예: 국가기록원과 서울기록원의 디지털 역량 차이를 분석해줘" systemPrompt="한국 공공기록관리 기관 비교분석 전문가입니다. 기관 간 역량 비교, 벤치마킹 전략을 3~5문장으로 분석하세요." contextFn={()=>"전체 "+INSTITUTIONS.length+"개 기관, 평균 "+globalStats.avgAll+"점"}/>
            <NavLinks current="compare" />
          </div>
        )}
        {tab === "map" && (
          <div style={S.col}>
            <P ac="#10B981" style={{padding:14}}>
              <div style={{fontSize:13,fontWeight:700,color:"#6EE7B7",marginBottom:4}}>🗺️ 전국 기관 분포 & 역량 히트맵</div>
              <div style={S.f9a}>지도에서 시·도를 클릭하면 소속 기관 목록을 확인할 수 있습니다.</div>
            </P>
            <div style={{display:"grid",gridTemplateColumns:gc("340px 1fr"),gap:12}}>
              <P ac="#10B981" style={{padding:8}}>
                <svg viewBox="60 90 220 320" style={{width:"100%",height:"auto"}}>
                  {KOREA_MAP.map(r=>{
                    const rName=r.id; const insts=INSTITUTIONS.filter(i=>i.region===rName);
                    const avg=insts.length?Math.round(insts.reduce((s,i)=>s+getAvg(i),0)/insts.length):0;
                    const heat=avg>=82?"#10B981":avg>=76?"#3B82F6":avg>=70?"#F59E0B":"#EF4444";
                    const isSelected=mapRegion===rName;
                    return (
                      <g key={r.id} onClick={()=>setMapRegion(isSelected?null:rName)} style={{cursor:"pointer"}}>
                        <path d={r.path} fill={isSelected?heat:heat+"55"} stroke={isSelected?"#fff":"#334155"} strokeWidth={isSelected?1.5:0.7}/>
                        <text x={r.cx} y={r.cy-5} textAnchor="middle" fill="#E2E8F0" fontSize={6} fontWeight={700}>{rName}</text>
                        <text x={r.cx} y={r.cy+3} textAnchor="middle" fill={heat} fontSize={7} fontWeight={900}>{avg||""}</text>
                        <text x={r.cx} y={r.cy+10} textAnchor="middle" fill="#64748B" fontSize={4}>{insts.length}개</text>
                      </g>
                    );
                  })}
                </svg>
                <div style={{display:"flex",justifyContent:"center",gap:6,marginTop:4}}>
                  {[{l:"82+",c:"#10B981"},{l:"76~81",c:"#3B82F6"},{l:"70~75",c:"#F59E0B"},{l:"~69",c:"#EF4444"}].map(lg=>(
                    <div key={lg.l} style={{display:"flex",alignItems:"center",gap:2}}>
                      <div style={{width:8,height:8,borderRadius:2,background:lg.c}}/>
                      <span style={{fontSize:7,color:T.textMuted}}>{lg.l}</span>
                    </div>
                  ))}
                </div>
              </P>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {mapRegion ? (
                  <P ac="#3B82F6">
                    <div style={S.row6}>
                      <div style={{fontSize:13,fontWeight:700,color:T.accentSub,flex:1}}>📍 {mapRegion} ({INSTITUTIONS.filter(i=>i.region===mapRegion).length}개 기관)</div>
                      <span onClick={()=>{setRF(mapRegion);setTab("institutions");}} style={{fontSize:8,padding:"3px 8px",borderRadius:6,background:"rgba(59,130,246,0.1)",border:"1px solid rgba(59,130,246,0.2)",color:T.accentSub,cursor:"pointer"}}>🏛️ 기관관리에서 보기</span>
                    </div>
                    <div style={{display:"flex",flexDirection:"column",gap:4,maxHeight:360,overflowY:"auto"}}>
                      {INSTITUTIONS.filter(i=>i.region===mapRegion).sort((a,b)=>getAvg(b)-getAvg(a)).map(inst=>{
                        const tp=ORG_TYPES[inst.type]; const avg=getAvg(inst);
                        return (
                          <div key={inst.id} onClick={()=>goInst(inst)} style={{display:"flex",alignItems:"center",gap:6,padding:"4px 6px",borderRadius:5,background:T.panelBg,cursor:"pointer"}}>
                            <span style={{fontSize:9}}>{tp?.icon}</span>
                            <span style={{fontSize:9,fontWeight:600,color:(T.id==="light")?"#475569":T.text,flex:1}}>{inst.name}</span>
                            <div style={{width:60}}><Bar v={avg} c={tp?.color} ht={3} /></div>
                            <span style={{fontSize:11,fontWeight:800,color:avg>=85?"#10B981":avg>=75?"#3B82F6":"#F59E0B"}}>{avg}</span>
                          </div>
                        );
                      })}
                    </div>
                  </P>
                ) : (
                  <P><div style={{fontSize:10,color:T.textMuted,textAlign:"center",padding:20}}>← 지도에서 시·도를 클릭하세요</div></P>
                )}
                <P ac="#7C3AED">
                  <div style={{fontSize:11,fontWeight:600,color:"#C4B5FD",marginBottom:6}}>📊 지역별 역량 순위</div>
                  {REGIONS.filter(r=>r!=="전체").sort((a,b)=>{
                    const ai=INSTITUTIONS.filter(i=>i.region===a),bi=INSTITUTIONS.filter(i=>i.region===b);
                    const aa=ai.length?ai.reduce((s,i)=>s+getAvg(i),0)/ai.length:0;
                    const ba=bi.length?bi.reduce((s,i)=>s+getAvg(i),0)/bi.length:0;
                    return ba-aa;
                  }).slice(0,10).map((region,ri)=>{
                    const insts=INSTITUTIONS.filter(i=>i.region===region);
                    const avg=insts.length?Math.round(insts.reduce((s,i)=>s+getAvg(i),0)/insts.length):0;
                    return (
                      <div key={region} onClick={()=>setMapRegion(region)} style={{display:"flex",alignItems:"center",gap:4,marginBottom:3,cursor:"pointer"}}>
                        <span style={{width:12,fontSize:9,fontWeight:700,color:ri<3?"#F59E0B":"#4B5563"}}>{ri+1}</span>
                        <span style={{width:35,fontSize:9,fontWeight:600,color:mapRegion===region?"#93C5FD":"#CBD5E1"}}>{region}</span>
                        <div style={{flex:1}}><Bar v={avg} c={avg>=82?"#10B981":avg>=76?"#3B82F6":"#F59E0B"} ht={4} /></div>
                        <span style={{fontSize:10,fontWeight:800,color:T.text,width:20}}>{avg}</span>
                        <span style={{fontSize:7,color:"#4B5563",width:20}}>{insts.length}개</span>
                      </div>
                    );
                  })}
                </P>
              </div>
            </div>
            <RL items={[{ic:"🏛️",lb:"기관관리",t:"institutions"},{ic:"📈",lb:"통계분석",t:"stats"},{ic:"🧭",lb:"견학가이드",t:"fieldtrip"},{ic:"📊",lb:"총괄현황",t:"dashboard"}]} c="#3B82F6" setTab={setTab} />
            <AIQ title="AI 지역 분석" placeholder="예: 서울 지역 기관들의 협력 방안은?" systemPrompt="한국 기록관리 지역 분석 전문가입니다. 지역별 기관 분포와 협력 전략을 3~5문장으로 분석하세요." contextFn={()=>""+INSTITUTIONS.length+"개 기관 분포"}/>
            <NavLinks current="map" />
          </div>
        )}
        {tab === "jobs" && (()=>{
          const DOMESTIC_JOBS=[
            {id:"J01",title:"기록물관리 전문요원 채용",org:"국가기록원",type:"정규직",field:"기록관리",location:"대전",deadline:"2025-04-30",posted:"2025-03-15",salary:"5급 상당",req:["기록관리학 석사 이상","기록물관리 전문요원 자격"],status:"모집중",hot:true},
            {id:"J02",title:"디지털 아카이브 전문인력",org:"서울기록원",type:"정규직",field:"디지털",location:"서울 마포",deadline:"2025-04-15",posted:"2025-03-10",salary:"연구직",req:["기록관리학 또는 정보학 석사","디지털 아카이브 경험 2년+"],status:"모집중",hot:true},
            {id:"J03",title:"보존과학 연구원",org:"국가기록원 보존과학실",type:"정규직",field:"보존",location:"대전",deadline:"2025-05-10",posted:"2025-03-20",salary:"연구직",req:["보존과학·화학 관련 석사","보존처리 실무 경험"],status:"모집중"},
            {id:"J04",title:"기록관리 전문요원",org:"경상남도기록원",type:"정규직",field:"기록관리",location:"창원",deadline:"2025-04-20",posted:"2025-03-12",salary:"6급 상당",req:["기록관리학 석사","전문요원 자격"],status:"모집중"},
            {id:"J05",title:"AI 기록분류 개발자",org:"국가기록원",type:"계약직(2년)",field:"AI·IT",location:"대전",deadline:"2025-05-15",posted:"2025-03-25",salary:"협의",req:["NLP·ML 경험 3년+","Python 능숙"],status:"모집중",hot:true},
            {id:"J06",title:"기록문화 프로그램 기획자",org:"증평기록관",type:"정규직",field:"기획",location:"충북 증평",deadline:"2025-04-25",posted:"2025-03-18",salary:"7급 상당",req:["문화기획 경험","기록관리학 학사 이상"],status:"모집중"},
            {id:"J07",title:"기록관리 전문요원",org:"국회기록보존소",type:"정규직",field:"기록관리",location:"서울 여의도",deadline:"2025-04-10",posted:"2025-03-05",salary:"5급 상당",req:["기록관리학 석사","전문요원 자격"],status:"마감임박",hot:true},
            {id:"J08",title:"교육기록 전문요원",org:"경기도교육정보기록원",type:"정규직",field:"기록관리",location:"경기 수원",deadline:"2025-05-01",posted:"2025-03-22",salary:"6급 상당",req:["기록관리학 석사","NEIS 이해"],status:"모집중"},
            {id:"J09",title:"기록관리 연구원",org:"한국국학진흥원",type:"계약직",field:"연구",location:"경북 안동",deadline:"2025-04-28",posted:"2025-03-14",salary:"연구직",req:["기록관리학 석사","고문서 해독 능력 우대"],status:"모집중"},
            {id:"J10",title:"학예연구사(기록)",org:"대한민국역사박물관",type:"정규직",field:"학예",location:"서울 종로",deadline:"2025-05-05",posted:"2025-03-19",salary:"연구직",req:["기록관리학·사학 석사","전시기획 경험 우대"],status:"모집중"},
            {id:"J11",title:"디지털 기록관리 전문관",org:"청주기록원",type:"정규직",field:"디지털",location:"충북 청주",deadline:"2025-05-20",posted:"2025-03-28",salary:"6급 상당",req:["정보학·기록관리학 석사","시스템 운영 경험"],status:"모집예정"},
            {id:"J12",title:"전자기록 관리원",org:"충남교육청기록원",type:"정규직",field:"기록관리",location:"충남 홍성",deadline:"2025-05-08",posted:"2025-03-16",salary:"7급 상당",req:["기록관리학 학사","RMS 운영 가능"],status:"모집중"}];

          const INTL_JOBS=[
            {id:"I01",title:"Digital Archivist",org:"NARA (미국 국립기록관리청)",country:"🇺🇸",location:"College Park, MD",url:"https://www.archives.gov/careers",field:"디지털",desc:"연방기록 디지털화 및 온라인 서비스 관리"},
            {id:"I02",title:"Records Manager",org:"The National Archives (영국)",country:"🇬🇧",location:"Kew, London",url:"https://www.nationalarchives.gov.uk/about/jobs",field:"기록관리",desc:"정부기록의 평가·이관·접근 서비스"},
            {id:"I03",title:"Preservation Specialist",org:"Library of Congress (미국)",country:"🇺🇸",location:"Washington, DC",url:"https://www.loc.gov/careers",field:"보존",desc:"의회도서관 소장 기록물 보존처리"},
            {id:"I04",title:"AI/ML Engineer - Archives",org:"NARA",country:"🇺🇸",location:"College Park, MD (Remote OK)",url:"https://www.archives.gov/careers",field:"AI·IT",desc:"AI 기반 기록 자동분류·검색 시스템 개발"},
            {id:"I05",title:"Archiviste numérique",org:"Archives nationales (프랑스)",country:"🇫🇷",location:"Paris",url:"https://www.archives-nationales.culture.gouv.fr",field:"디지털",desc:"국립기록관 디지털 아카이브 운영"},
            {id:"I06",title:"Digital Preservation Officer",org:"DPC (디지털보존연합)",country:"🇬🇧",location:"York (Remote OK)",url:"https://www.dpconline.org/about/vacancies",field:"보존",desc:"디지털 보존 표준 개발 및 교육"},
            {id:"I07",title:"Archivar/in",org:"Bundesarchiv (독일 연방기록원)",country:"🇩🇪",location:"Koblenz",url:"https://www.bundesarchiv.de",field:"기록관리",desc:"연방기록물의 평가·수집·서비스"},
            {id:"I08",title:"Records Analyst",org:"NAA (호주 국립기록관)",country:"🇦🇺",location:"Canberra",url:"https://www.naa.gov.au/about-us/careers",field:"기록관리",desc:"호주 정부기록 분석·평가"},
            {id:"I09",title:"Programme Officer - MoW",org:"UNESCO",country:"🌐",location:"Paris",url:"https://careers.unesco.org",field:"국제",desc:"세계기록유산(Memory of the World) 프로그램 운영"},
            {id:"I10",title:"アーキビスト",org:"国立公文書館 (일본)",country:"🇯🇵",location:"Tokyo",url:"https://www.archives.go.jp",field:"기록관리",desc:"일본 국립공문서관 기록관리·서비스"}];

          const EXAM_INFO=[
            {name:"기록물관리 전문요원 시험",org:"국가기록원",period:"매년 상반기",subjects:["기록관리학개론","기록물분류·기술","전자기록관리","기록보존·서비스"],req:"기록관리학 석사 이상",url:"https://www.archives.go.kr",desc:"공공기관 전문요원 배치를 위한 국가자격시험. 합격 시 공공기관 기록관리 전문요원으로 배치 가능",category:"국가자격"},
            {name:"5급 공채 기록관리직",org:"인사혁신처",period:"매년",subjects:["헌법","기록관리학","행정학","정보학"],req:"제한 없음",url:"https://www.gosi.kr",desc:"5급 공무원 기록관리직렬 공개경쟁채용",category:"국가자격"},
            {name:"7급 공채 기록관리직",org:"인사혁신처",period:"매년",subjects:["국어","영어","한국사","기록관리학","행정학"],req:"제한 없음",url:"https://www.gosi.kr",desc:"7급 공무원 기록관리직렬 공개경쟁채용",category:"국가자격"},
            {name:"9급 공채 기록관리직",org:"인사혁신처",period:"매년",subjects:["국어","영어","한국사","기록관리학","행정학"],req:"제한 없음",url:"https://www.gosi.kr",desc:"9급 공무원 기록관리직렬 공개경쟁채용",category:"국가자격"},
            {name:"지방공무원 기록직 시험",org:"각 시·도",period:"매년",subjects:["국어","영어","한국사","기록관리학","행정학"],req:"해당 지역 거주",url:"",desc:"지방자치단체 기록관리직 공개경쟁채용",category:"국가자격"},
            {name:"기록관리학 대학원 입시 (전기)",org:"전국 15개 대학원",period:"매년 10~11월",subjects:["기록관리학개론","면접","서류심사"],req:"학사학위",url:"",desc:"전기 석사과정 입학시험",category:"대학원"},
            {name:"기록관리학 대학원 입시 (후기)",org:"전국 15개 대학원",period:"매년 4~5월",subjects:["기록관리학개론","면접"],req:"학사학위",url:"",desc:"후기 석사과정 입학시험",category:"대학원"},
            {name:"기록관리학 박사과정 입시",org:"주요 대학원",period:"매년 10~11월",subjects:["기록관리학","연구계획서","면접"],req:"석사학위",url:"",desc:"박사과정 입학시험",category:"대학원"},
            {name:"정보처리기사",org:"한국산업인력공단",period:"연 3회",subjects:["소프트웨어설계","데이터베이스","운영체제","정보시스템"],req:"관련학과 졸업",url:"https://www.q-net.or.kr",desc:"디지털 기록관리의 IT 기초 역량 증명",category:"IT자격"},
            {name:"정보처리산업기사",org:"한국산업인력공단",period:"연 3회",subjects:["정보시스템","프로그래밍","데이터베이스"],req:"관련학과 졸업",url:"https://www.q-net.or.kr",desc:"IT 기초 자격, 기록관리시스템 운영에 유용",category:"IT자격"},
            {name:"빅데이터분석기사",org:"한국산업인력공단",period:"연 2회",subjects:["빅데이터 분석기획","탐색","모델링","결과해석"],req:"관련 경력 또는 학위",url:"https://www.q-net.or.kr",desc:"AI 기록분류, 데이터 분석에 유용",category:"IT자격"},
            {name:"정보보안기사",org:"한국산업인력공단",period:"연 2회",subjects:["시스템보안","네트워크보안","정보보안관리"],req:"관련 경력",url:"https://www.q-net.or.kr",desc:"기록물 보안, 개인정보보호에 필수",category:"IT자격"},
            {name:"데이터아키텍처 전문가(DAP)",org:"한국데이터산업진흥원",period:"연 2회",subjects:["데이터 모델링","데이터 품질","데이터 표준"],req:"관련 경력 2년+",url:"https://www.dbguide.net",desc:"기록물 메타데이터 설계에 유용",category:"IT자격"},
            {name:"SQL 개발자(SQLD)",org:"한국데이터산업진흥원",period:"연 4회",subjects:["데이터 모델링","SQL 기본","SQL 활용"],req:"제한 없음",url:"https://www.dbguide.net",desc:"기록관리 DB 활용 능력 증명",category:"IT자격"},
            {name:"리눅스마스터 1급",org:"한국정보통신진흥협회",period:"연 2회",subjects:["리눅스 운영","서버관리","네트워크"],req:"제한 없음",url:"https://www.ihd.or.kr",desc:"기록관리시스템 서버 운영에 유용",category:"IT자격"},
            {name:"클라우드컴퓨팅 기사",org:"한국산업인력공단",period:"연 2회",subjects:["클라우드 아키텍처","운영","보안"],req:"관련 경력",url:"https://www.q-net.or.kr",desc:"클라우드 기반 아카이브 구축에 유용",category:"IT자격"},
            {name:"문헌정보사 1급",org:"한국도서관협회",period:"수시",subjects:["문헌정보학","분류·목록","참고정보서비스"],req:"석사+경력 6년",url:"",desc:"기록관리와 연계되는 도서관 최고급 자격",category:"관련자격"},
            {name:"문헌정보사 2급",org:"한국도서관협회",period:"수시",subjects:["문헌정보학","분류·목록"],req:"관련 학점 이수",url:"",desc:"도서관·기록관 병행 운영 기관에 유용",category:"관련자격"},
            {name:"1급 정사서",org:"문화체육관광부",period:"수시",subjects:["도서관경영","정보서비스"],req:"석사+경력",url:"",desc:"도서관 전문직, 기록관 겸직 가능",category:"관련자격"},
            {name:"2급 정사서",org:"문화체육관광부",period:"수시",subjects:["문헌정보학 관련 과목"],req:"학사+학점 이수",url:"",desc:"공공도서관 사서직, 기록관리 연계",category:"관련자격"},
            {name:"학예사 자격시험 (1급)",org:"국립중앙박물관",period:"격년",subjects:["박물관학","한국사","분야별 전공"],req:"석사+경력 5년",url:"https://www.museum.go.kr",desc:"박물관 최고급 전문 자격",category:"관련자격"},
            {name:"학예사 자격시험 (2급)",org:"국립중앙박물관",period:"격년",subjects:["한국사","박물관학","분야별 전공"],req:"석사 또는 경력",url:"https://www.museum.go.kr",desc:"박물관·기념관 학예연구 자격",category:"관련자격"},
            {name:"학예사 자격시험 (3급)",org:"국립중앙박물관",period:"격년",subjects:["한국사","박물관학"],req:"학사 또는 경력",url:"https://www.museum.go.kr",desc:"박물관·기념관 기초 자격",category:"관련자격"},
            {name:"한국사능력검정시험",org:"국사편찬위원회",period:"연 4회",subjects:["한국사 전 범위"],req:"제한 없음",url:"https://historyexam.go.kr",desc:"기록관리 공무원 시험 가산점, 역사기록 해석 능력",category:"관련자격"},
            {name:"행정사",org:"한국산업인력공단",period:"연 1회",subjects:["행정법","민법","행정학"],req:"제한 없음",url:"https://www.q-net.or.kr",desc:"행정기록물 해석·처리 역량",category:"관련자격"},
            {name:"개인정보관리사(CPPG)",org:"한국인터넷진흥원",period:"연 4회",subjects:["개인정보보호법","관리체계","기술적 보호"],req:"제한 없음",url:"https://www.privacy.go.kr",desc:"비공개기록물·개인정보 관리에 필수",category:"관련자격"},
            {name:"문화재수리기사",org:"한국산업인력공단",period:"연 1회",subjects:["문화재보존","보수기술"],req:"관련 학위 또는 경력",url:"https://www.q-net.or.kr",desc:"유형기록물·고문서 보존복원 관련",category:"관련자격"},
            {name:"Certified Archivist (CA)",org:"ACA (미국)",period:"연 1회",subjects:["Selection/Appraisal","Arrangement/Description","Access/Reference","Preservation"],req:"석사+경력 1년",url:"https://www.certifiedarchivists.org",desc:"미국 아키비스트 국제 인증, 세계적 인지도",category:"국제자격"},
            {name:"Digital Archives Specialist (DAS)",org:"SAA (미국)",period:"수시",subjects:["Digital Curation","Metadata","Digital Preservation","Access Systems"],req:"SAA 회원",url:"https://www2.archivists.org/prof-education/das",desc:"SAA 디지털 아카이브 전문가 인증",category:"국제자격"},
            {name:"Certified Records Manager (CRM)",org:"ICRM (미국)",period:"수시",subjects:["Records Management","Information Governance","Technology","Risk Management"],req:"학사+경력 3년",url:"https://www.icrm.org",desc:"기록관리 전문가 국제 인증, 기업 기록관리에 강점",category:"국제자격"},
            {name:"Information Governance Professional (IGP)",org:"ARMA International",period:"수시",subjects:["IG Principles","Information Security","Compliance","Analytics"],req:"경력 2년+",url:"https://www.arma.org",desc:"정보거버넌스 전문가 인증",category:"국제자격"},
            {name:"Foundation Degree (ARA)",org:"ARA (영국)",period:"수시",subjects:["Archives Management","Digital Records","Preservation"],req:"관련 경력",url:"https://www.archives.org.uk",desc:"영국 기록관리사 기초 자격",category:"국제자격"},
            {name:"Registered Member (ARA)",org:"ARA (영국)",period:"수시",subjects:["포트폴리오 심사","전문성 평가"],req:"기초자격+경력 3년",url:"https://www.archives.org.uk",desc:"영국 기록관리사 정회원 등록",category:"국제자격"},
            {name:"Fellow (ARA)",org:"ARA (영국)",period:"수시",subjects:["탁월한 공헌 심사"],req:"정회원+현저한 기여",url:"https://www.archives.org.uk",desc:"영국 기록관리사 최고 등급",category:"국제자격"},
            {name:"DPC Digital Preservation Award",org:"DPC (영국)",period:"격년",subjects:["디지털 보존 실적 심사"],req:"기관 단위 지원",url:"https://www.dpconline.org",desc:"디지털 보존 분야 국제 최고 권위 시상",category:"국제자격"},
            {name:"Certified Information Professional (CIP)",org:"AIIM",period:"수시",subjects:["Information Management","ECM","Digital Transformation"],req:"경력 2년+",url:"https://www.aiim.org",desc:"정보관리 전문가 인증, 디지털 전환 역량",category:"국제자격"},
            {name:"ISO 30301 Lead Auditor",org:"ISO 인증기관",period:"수시",subjects:["ISO 30301 기록경영","심사기법"],req:"관련 경력 3년+",url:"",desc:"기록경영시스템 국제표준 심사원 자격",category:"국제자격"}];

          const GRAD_PROGRAMS=[
            {name:"명지대학교 기록정보과학전문대학원",loc:"서울",type:"석사·박사",specialties:["기록관리","디지털아카이브","보존"],url:"",note:"국내 최대 기록관리학 전문대학원"},
            {name:"한국외국어대학교 정보기록학과",loc:"서울",type:"석사·박사",specialties:["정보기록학","디지털큐레이션"],url:"",note:"정보학+기록학 융합"},
            {name:"부산대학교 기록관리학과",loc:"부산",type:"석사·박사",specialties:["기록관리","전자기록"],url:"",note:"거점국립대 기록관리학"},
            {name:"전남대학교 기록관리학과",loc:"광주",type:"석사·박사",specialties:["기록관리","지역기록"],url:"",note:"호남권 기록관리 교육 거점"},
            {name:"충남대학교 기록학과",loc:"대전",type:"석사·박사",specialties:["기록학","공공기록"],url:"",note:"국가기록원 인접 대학"},
            {name:"이화여자대학교 문헌정보학과",loc:"서울",type:"석사·박사",specialties:["기록관리","정보조직"],url:"",note:"기록관리 전공 트랙"},
            {name:"중앙대학교 기록관리학과",loc:"서울",type:"석사",specialties:["기록관리","디지털"],url:"",note:"수도권 기록관리 전공"},
            {name:"한남대학교 기록관리학과",loc:"대전",type:"석사",specialties:["기록관리","기록물분류"],url:"",note:"충청권 기록관리학"},
            {name:"신라대학교 기록관리학과",loc:"부산",type:"석사",specialties:["기록관리","역사기록"],url:"",note:"부산권 기록관리학"},
            {name:"경북대학교 기록학과",loc:"대구",type:"석사·박사",specialties:["기록학","고문서"],url:"",note:"영남권 거점국립대"},
            {name:"목포대학교 기록관리학 전공",loc:"전남 목포",type:"석사",specialties:["기록관리","도서관학"],url:"",note:"도서관+기록관리 연계"},
            {name:"서울대학교 협동과정 기록학",loc:"서울",type:"석사·박사",specialties:["기록학","정보학","역사학"],url:"",note:"학제간 융합 협동과정"},
            {name:"연세대학교 문헌정보학과",loc:"서울",type:"석사·박사",specialties:["정보학","디지털도서관","기록"],url:"",note:"정보학 기반 기록관리"},
            {name:"성균관대학교 문헌정보학과",loc:"서울",type:"석사·박사",specialties:["정보조직","디지털","기록"],url:"",note:"기록관리 세부전공"},
            {name:"덕성여자대학교 문헌정보학과",loc:"서울",type:"석사",specialties:["기록관리","문헌정보"],url:"",note:"기록관리 전공 트랙"},
            {name:"공주대학교 기록관리학 전공",loc:"충남 공주",type:"석사",specialties:["기록관리","지역기록"],url:"",note:"충남권 기록관리"},
            {name:"전북대학교 기록관리학과",loc:"전주",type:"석사",specialties:["기록관리","문화기록"],url:"",note:"전북권 기록관리"},
            {name:"배재대학교 기록관리학 전공",loc:"대전",type:"석사",specialties:["기록관리","보존"],url:"",note:"대전권 기록관리"},
            {name:"Univ. of Michigan - School of Information",loc:"🇺🇸 미시간",type:"석사",specialties:["Archives","Digital Curation","Preservation"],url:"https://www.si.umich.edu",note:"미국 기록관리학 #1"},
            {name:"Univ. of Texas at Austin - iSchool",loc:"🇺🇸 텍사스",type:"석사·박사",specialties:["Archives","Information Studies"],url:"https://www.ischool.utexas.edu",note:"미국 남부 기록관리 명문"},
            {name:"Simmons University - SLIS",loc:"🇺🇸 보스턴",type:"석사",specialties:["Archives Management","Cultural Heritage"],url:"https://www.simmons.edu",note:"뉴잉글랜드 기록관리학 전통"},
            {name:"Univ. of Pittsburgh - iSchool",loc:"🇺🇸 피츠버그",type:"석사·박사",specialties:["Archives","Information Science"],url:"https://www.sci.pitt.edu",note:"정보과학+기록관리 융합"},
            {name:"Univ. of Maryland - iSchool",loc:"🇺🇸 메릴랜드",type:"석사·박사",specialties:["Archives","Digital Curation","HCI"],url:"https://ischool.umd.edu",note:"NARA 인접, 실무 연계"},
            {name:"UCLA - Information Studies",loc:"🇺🇸 LA",type:"석사·박사",specialties:["Archival Studies","Moving Image Archive"],url:"https://is.gseis.ucla.edu",note:"영상기록 아카이브 특화"},
            {name:"Univ. of Wisconsin-Madison - iSchool",loc:"🇺🇸 위스콘신",type:"석사·박사",specialties:["Archives","Digital Libraries"],url:"https://ischool.wisc.edu",note:"도서관+기록관리 융합"},
            {name:"San Jose State University - iSchool",loc:"🇺🇸 캘리포니아",type:"석사(온라인)",specialties:["Archives","LIS","Digital"],url:"https://ischool.sjsu.edu",note:"온라인 기록관리학 석사 인기"},
            {name:"Drexel University - CCI",loc:"🇺🇸 필라델피아",type:"석사",specialties:["Library & Archives","Digital Curation"],url:"https://drexel.edu/cci",note:"실무형 기록관리학"},
            {name:"Univ. of British Columbia - Archival Studies",loc:"🇨🇦 밴쿠버",type:"석사·박사",specialties:["Archival Science","InterPARES"],url:"https://www.ubc.ca",note:"InterPARES 본거지, 기록학 이론의 메카"},
            {name:"Univ. of Toronto - iSchool",loc:"🇨🇦 토론토",type:"석사·박사",specialties:["Archives","Museum Studies","Digital"],url:"https://ischool.utoronto.ca",note:"캐나다 최고 정보학"},
            {name:"McGill University - SIS",loc:"🇨🇦 몬트리올",type:"석사",specialties:["Archives","Knowledge Management"],url:"https://www.mcgill.ca/sis",note:"캐나다 불어권 기록관리"},
            {name:"Univ. of Glasgow - Information Management",loc:"🇬🇧 글래스고",type:"석사",specialties:["Archives & Records Mgmt","Digital Preservation"],url:"https://www.gla.ac.uk",note:"영국 기록관리학 명문"},
            {name:"Univ. of Dundee - Archives & Records Mgmt",loc:"🇬🇧 던디",type:"석사",specialties:["Archives","Records Management"],url:"https://www.dundee.ac.uk",note:"원격 수업 가능, 실무형"},
            {name:"UCL - Information Studies",loc:"🇬🇧 런던",type:"석사·박사",specialties:["Archives","Records Management","Digital Humanities"],url:"https://www.ucl.ac.uk/information-studies",note:"런던대 정보학"},
            {name:"Univ. of Liverpool - Archives & Records Mgmt",loc:"🇬🇧 리버풀",type:"석사(온라인)",specialties:["Archives","Records Management"],url:"https://www.liverpool.ac.uk",note:"온라인 석사 인기"},
            {name:"Aberystwyth University - Archives Admin",loc:"🇬🇧 웨일즈",type:"석사",specialties:["Archives Administration","Records Mgmt"],url:"https://www.aber.ac.uk",note:"웨일즈 기록관리학 전통"},
            {name:"École nationale des chartes",loc:"🇫🇷 파리",type:"석사·박사",specialties:["Archivistique","Paléographie"],url:"https://www.chartes.psl.eu",note:"1821년 설립, 프랑스 기록학 최고"},
            {name:"Université d'Angers - Archives",loc:"🇫🇷 앙제",type:"석사",specialties:["Archivistique","Numérique"],url:"",note:"프랑스 디지털 기록관리"},
            {name:"Humboldt-Universität zu Berlin - Archivwissenschaft",loc:"🇩🇪 베를린",type:"석사",specialties:["Archivwissenschaft","Digital Archiving"],url:"https://www.hu-berlin.de",note:"독일 기록학 명문"},
            {name:"Fachhochschule Potsdam - Archiv",loc:"🇩🇪 포츠담",type:"석사",specialties:["Archivwissenschaft","Informationswissenschaft"],url:"https://www.fh-potsdam.de",note:"독일 실무형 기록관리"},
            {name:"Universiteit van Amsterdam - Archival Science",loc:"🇳🇱 암스테르담",type:"석사",specialties:["Archival Science","Digital Heritage"],url:"https://www.uva.nl",note:"네덜란드 기록학 선도"},
            {name:"Leiden University - Book & Digital Media",loc:"🇳🇱 라이든",type:"석사",specialties:["Archives","Book History","Digital Media"],url:"https://www.universiteitleiden.nl",note:"네덜란드 인문학 전통"},
            {name:"Monash University - Information Management",loc:"🇦🇺 멜버른",type:"석사·박사",specialties:["Archives","Records Management","Digital"],url:"https://www.monash.edu",note:"호주 기록관리학 #1"},
            {name:"Charles Sturt University - Information Studies",loc:"🇦🇺 온라인",type:"석사(온라인)",specialties:["Archives","Librarianship"],url:"https://www.csu.edu.au",note:"호주 온라인 기록관리학"},
            {name:"Victoria University of Wellington",loc:"🇳🇿 웰링턴",type:"석사",specialties:["Archives & Records","Digital Heritage"],url:"https://www.wgtn.ac.nz",note:"뉴질랜드 기록관리학"},
            {name:"Gakushuin University - Archives Studies",loc:"🇯🇵 도쿄",type:"석사",specialties:["アーカイブ学","記録管理"],url:"https://www.gakushuin.ac.jp",note:"일본 기록학 선도 대학"},
            {name:"東京大学 大学院 情報学環",loc:"🇯🇵 도쿄",type:"석사·박사",specialties:["情報学","アーカイブ"],url:"https://www.u-tokyo.ac.jp",note:"일본 정보학+기록관리"},
            {name:"Renmin University - Archives",loc:"🇨🇳 북경",type:"석사·박사",specialties:["档案学","信息资源管理"],url:"https://www.ruc.edu.cn",note:"중국 기록관리학 최고"},
            {name:"Wuhan University - Archives",loc:"🇨🇳 무한",type:"석사·박사",specialties:["档案学","数字人文"],url:"https://www.whu.edu.cn",note:"중국 정보관리 명문"}];

          const RECRUIT_SITES=[
            {name:"국가기록원 채용",url:"https://www.archives.go.kr",icon:"🇰🇷",desc:"국가기록원 및 소속기관 채용공고",cat:"국내공공"},
            {name:"잡알리오 (공공기관 채용)",url:"https://www.job.go.kr",icon:"🏛️",desc:"전국 공공기관 채용정보 통합 플랫폼",cat:"국내공공"},
            {name:"나라일터 (공무원 채용)",url:"https://www.gojobs.go.kr",icon:"🏛️",desc:"공무원 채용정보 통합 사이트",cat:"국내공공"},
            {name:"공무원 시험 정보 (사이버국가고시센터)",url:"https://www.gosi.kr",icon:"📝",desc:"5·7·9급 공채 기록관리직 시험 정보",cat:"국내공공"},
            {name:"교육부 채용 (교육기관)",url:"https://www.moe.go.kr",icon:"🎓",desc:"교육청·교육기관 기록관리 채용",cat:"국내공공"},
            {name:"지방자치인재개발원",url:"https://www.logodi.go.kr",icon:"🏛️",desc:"지방공무원 기록관리직 채용·교육",cat:"국내공공"},
            {name:"국회 채용정보",url:"https://www.assembly.go.kr",icon:"🏛️",desc:"국회기록보존소 등 국회 소속기관 채용",cat:"국내공공"},
            {name:"대통령기록관",url:"https://www.pa.go.kr",icon:"🏛️",desc:"대통령기록관 전문인력 채용",cat:"국내공공"},
            {name:"사람인",url:"https://www.saramin.co.kr",icon:"💼",desc:"국내 최대 취업포털 - '기록관리' '아키비스트' 검색",cat:"국내포털"},
            {name:"잡코리아",url:"https://www.jobkorea.co.kr",icon:"💼",desc:"국내 취업포털 - '기록물관리' '전문요원' 검색",cat:"국내포털"},
            {name:"인크루트",url:"https://www.incruit.com",icon:"💼",desc:"국내 취업포털 - '기록관리' 검색",cat:"국내포털"},
            {name:"워크넷 (고용노동부)",url:"https://www.work.go.kr",icon:"🏛️",desc:"정부 운영 취업 플랫폼, 기록관리 채용 검색",cat:"국내포털"},
            {name:"리멤버 커리어",url:"https://career.rememberapp.co.kr",icon:"💼",desc:"경력직 기록관리 전문직 채용",cat:"국내포털"},
            {name:"링크드인 코리아",url:"https://www.linkedin.com/jobs",icon:"💼",desc:"'Records Management Korea' 검색",cat:"국내포털"},
            {name:"한국기록전문가협회(KRAP)",url:"https://www.archivists.or.kr",icon:"📋",desc:"기록관리 전문요원 채용 정보·커뮤니티",cat:"전문"},
            {name:"한국기록학회",url:"https://www.kras.or.kr",icon:"📝",desc:"기록학 학술 커뮤니티, 채용 공유",cat:"전문"},
            {name:"한국기록관리학회",url:"https://www.karms.or.kr",icon:"📝",desc:"기록관리학 학술단체, 취업 정보",cat:"전문"},
            {name:"기록인(Archivist) 카페",url:"https://cafe.naver.com/archivists",icon:"☕",desc:"네이버 기록관리 전문가 커뮤니티",cat:"전문"},
            {name:"한국도서관협회",url:"https://www.kla.kr",icon:"📚",desc:"사서·기록관리 겸직 채용 정보",cat:"전문"},
            {name:"한국박물관협회",url:"https://www.museum.or.kr",icon:"🏛️",desc:"학예사·기록관리 채용 정보",cat:"전문"},
            {name:"NARA Careers (미국)",url:"https://www.archives.gov/careers",icon:"🇺🇸",desc:"미국 국립기록관리청 채용",cat:"해외기관"},
            {name:"TNA Jobs (영국)",url:"https://www.nationalarchives.gov.uk/about/jobs",icon:"🇬🇧",desc:"영국 국립기록관 채용",cat:"해외기관"},
            {name:"Library of Congress Careers",url:"https://www.loc.gov/careers",icon:"🇺🇸",desc:"미국 의회도서관 채용",cat:"해외기관"},
            {name:"Bundesarchiv Stellenangebote",url:"https://www.bundesarchiv.de",icon:"🇩🇪",desc:"독일 연방기록원 채용",cat:"해외기관"},
            {name:"Archives nationales (프랑스)",url:"https://www.archives-nationales.culture.gouv.fr",icon:"🇫🇷",desc:"프랑스 국립기록관 채용",cat:"해외기관"},
            {name:"NAA Careers (호주)",url:"https://www.naa.gov.au/about-us/careers",icon:"🇦🇺",desc:"호주 국립기록관 채용",cat:"해외기관"},
            {name:"Library and Archives Canada",url:"https://www.bac-lac.gc.ca",icon:"🇨🇦",desc:"캐나다 국립도서관기록관 채용",cat:"해외기관"},
            {name:"国立公文書館 (일본)",url:"https://www.archives.go.jp",icon:"🇯🇵",desc:"일본 국립공문서관 채용",cat:"해외기관"},
            {name:"Smithsonian Archives",url:"https://www.si.edu/ohr",icon:"🇺🇸",desc:"스미소니언 아카이브 채용",cat:"해외기관"},
            {name:"National Library of Australia",url:"https://www.nla.gov.au/careers",icon:"🇦🇺",desc:"호주 국립도서관 채용",cat:"해외기관"},
            {name:"ArchivesGig",url:"https://archivesgig.com",icon:"🌐",desc:"기록관리 분야 국제 채용 게시판",cat:"해외플랫폼"},
            {name:"SAA Career Center",url:"https://careers.archivists.org",icon:"🇺🇸",desc:"미국 아키비스트학회 채용 게시판",cat:"해외플랫폼"},
            {name:"ICA Job Opportunities",url:"https://www.ica.org/en/job-opportunities",icon:"🌐",desc:"국제기록관리협의회 채용",cat:"해외플랫폼"},
            {name:"UNESCO Careers",url:"https://careers.unesco.org",icon:"🌐",desc:"유네스코 기록유산 관련 채용",cat:"해외플랫폼"},
            {name:"ARMA International Careers",url:"https://www.arma.org/careers",icon:"🌐",desc:"정보거버넌스 분야 국제 채용",cat:"해외플랫폼"},
            {name:"CILIP (영국 도서관·정보)",url:"https://www.cilip.org.uk/page/jobs",icon:"🇬🇧",desc:"영국 도서관·기록관리 채용",cat:"해외플랫폼"},
            {name:"ARA Jobs (영국)",url:"https://www.archives.org.uk/jobs",icon:"🇬🇧",desc:"영국 기록관리사협회 채용 게시판",cat:"해외플랫폼"},
            {name:"ASA Job Board (호주)",url:"https://www.archivists.org.au/learning-publications/employment",icon:"🇦🇺",desc:"호주 아키비스트학회 채용",cat:"해외플랫폼"},
            {name:"ACA-Quebec Emplois",url:"https://archivistes.qc.ca/emplois",icon:"🇨🇦",desc:"퀘벡 아키비스트협회 채용",cat:"해외플랫폼"},
            {name:"DPC Vacancies",url:"https://www.dpconline.org/about/vacancies",icon:"🇬🇧",desc:"디지털보존연합 채용",cat:"해외플랫폼"},
            {name:"Museum Jobs UK",url:"https://www.museumjobs.com",icon:"🇬🇧",desc:"영국 박물관·기록관 채용",cat:"해외플랫폼"},
            {name:"Indeed - Archivist",url:"https://www.indeed.com",icon:"🌐",desc:"글로벌 취업포털 - 'Archivist' 검색",cat:"해외플랫폼"},
            {name:"LinkedIn - Records Management",url:"https://www.linkedin.com/jobs",icon:"🌐",desc:"글로벌 - 'Records Management' 'Archivist' 검색",cat:"해외플랫폼"},
            {name:"Glassdoor - Archives",url:"https://www.glassdoor.com",icon:"🌐",desc:"글로벌 - 'Archivist' 검색+연봉 정보",cat:"해외플랫폼"}];

          const fColors={기록관리:"#3B82F6",디지털:"#0891B2","AI·IT":"#8B5CF6",보존:"#10B981",기획:"#F59E0B",연구:"#6366F1",학예:"#EC4899",국제:"#DC2626"};
          const stColors={모집중:"#10B981",마감임박:"#EF4444",모집예정:"#F59E0B",마감:"#64748B"};
          const hotJobs=DOMESTIC_JOBS.filter(j=>j.hot);

          return <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <P ac="#3B82F6">
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
                <div>
                  <div style={{fontSize:16,fontWeight:800,color:T.accentSub}}>💼 채용·입시 정보센터</div>
                  <div style={{fontSize:9,color:T.textMuted}}>국내외 기록관리 분야 채용·자격시험·대학원 정보를 한곳에서</div>
                </div>
                <div style={{display:"flex",gap:8}}>
                  {[{l:"국내 채용",v:DOMESTIC_JOBS.filter(j=>j.status!=="마감").length,c:"#3B82F6"},{l:"해외 채용",v:INTL_JOBS.length,c:"#8B5CF6"},{l:"자격·시험",v:EXAM_INFO.length,c:"#F59E0B"},{l:"대학원",v:GRAD_PROGRAMS.length,c:"#10B981"},{l:"채용사이트",v:RECRUIT_SITES.length,c:"#0891B2"}].map((s,i)=><div key={i} style={{textAlign:"center",padding:"6px 10px",borderRadius:8,background:s.c+"10"}}>
                    <div style={{fontSize:16,fontWeight:900,color:s.c}}>{s.v}</div>
                    <div style={{fontSize:7,color:T.textMuted}}>{s.l}</div>
                  </div>)}
                </div>
              </div>
            </P>
            <div style={S.wrap}>
              {[{v:"domestic",l:"🇰🇷 국내 채용"},{v:"intl",l:"🌐 해외 채용"},{v:"exams",l:"📝 자격·시험"},{v:"grad",l:"🎓 대학원·진학"},{v:"sites",l:"🔗 채용사이트 모음"}].map(s=>
                <button key={s.v} onClick={()=>setJobView(s.v)} style={{padding:"5px 14px",borderRadius:14,border:"1px solid "+(jobView===s.v?"#3B82F6":"#1E293B"),background:jobView===s.v?"#3B82F612":"transparent",color:jobView===s.v?"#93C5FD":"#475569",cursor:"pointer",fontSize:10,fontWeight:jobView===s.v?700:400}}>{s.l}</button>
              )}
            </div>
            {jobView==="domestic" && <>
              {hotJobs.length>0 && <P ac="#EF4444">
                <div style={{fontSize:12,fontWeight:700,color:"#FCA5A5",marginBottom:8}}>🔥 HOT 채용 — 주목할 공고</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(2,1fr)"),gap:6}}>
                  {hotJobs.map(j=><div key={j.id} style={{padding:10,borderRadius:10,background:"rgba(239,68,68,0.04)",border:"1px solid rgba(239,68,68,0.12)"}}>
                    <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:4}}>
                      <B c={stColors[j.status]}>{j.status}</B>
                      <B c={fColors[j.field]}>{j.field}</B>
                      <span style={{fontSize:8,color:T.textMuted,marginLeft:"auto"}}>D-{Math.max(0,Math.ceil((new Date(j.deadline)-new Date("2025-03-30"))/(86400000)))}</span>
                    </div>
                    <div style={S.f11w}>{j.title}</div>
                    <div style={{fontSize:9,color:T.textSub,marginTop:2}}>{j.org} · {j.location}</div>
                  </div>)}
                </div>
              </P>}
              <P ac="#3B82F6">
                <div style={{fontSize:12,fontWeight:700,color:T.accentSub,marginBottom:8}}>🇰🇷 국내 채용공고 ({DOMESTIC_JOBS.length}건)</div>
                {DOMESTIC_JOBS.map(j=><div key={j.id} style={{padding:10,marginBottom:6,borderRadius:10,background:T.panelBg,border:isJobSaved(j.id)?"1px solid rgba(245,158,11,0.35)":j.hot?"1px solid rgba(239,68,68,0.12)":"1px solid rgba(255,255,255,0.04)"}}>
                  <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:4}}>
                    <span onClick={()=>toggleJob(j)} title={isJobSaved(j.id)?"스크랩 해제":"스크랩"} style={{cursor:"pointer",fontSize:13,userSelect:"none",color:isJobSaved(j.id)?"#F59E0B":T.textDim}}>{isJobSaved(j.id)?"★":"☆"}</span>
                    <B c={stColors[j.status]}>{j.status}</B>
                    <B c={fColors[j.field]}>{j.field}</B>
                    <B c="#4B5563">{j.type}</B>
                    {j.hot && <span style={{fontSize:8,color:"#EF4444"}}>🔥</span>}
                    <span style={{fontSize:8,color:T.textDim,marginLeft:"auto"}}>마감 {j.deadline}</span>
                  </div>
                  <div style={{fontSize:12,fontWeight:700,color:T.text,marginBottom:3}}>{j.title}</div>
                  <div style={{display:"flex",gap:12,fontSize:9,color:T.textSub,marginBottom:4}}>
                    <span style={{cursor:"pointer",color:"#67E8F9"}} onClick={()=>{const inst=INSTITUTIONS.find(i=>j.org.includes(i.name.substring(0,3)));if(inst)goInst(inst);}}>🏢 {j.org}</span><span>📍 {j.location}</span><span>💰 {j.salary}</span>
                  </div>
                  <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>
                    {j.req.map((r,ri)=><span key={ri} style={{fontSize:8,padding:"2px 6px",borderRadius:5,background:"rgba(59,130,246,0.06)",color:T.accentSub,border:"1px solid rgba(59,130,246,0.12)"}}>✓ {r}</span>)}
                  </div>
                </div>)}
              </P>
            </>}
            {jobView==="intl" && <P ac="#8B5CF6">
              <div style={{fontSize:12,fontWeight:700,color:"#C4B5FD",marginBottom:8}}>🌐 해외 기관 채용정보 ({INTL_JOBS.length}건)</div>
              <div style={{fontSize:9,color:T.textMuted,marginBottom:10}}>세계 주요 기록관리 기관의 채용 정보입니다.</div>
              {INTL_JOBS.map(j=><div key={j.id} style={{display:"flex",alignItems:"center",gap:10,padding:10,marginBottom:6,borderRadius:10,background:T.panelBg,border:"1px solid rgba(139,92,246,0.08)"}}>
                <div style={{fontSize:22}}>{j.country}</div>
                <div style={{flex:1}}>
                  <div style={S.f11w}>{j.title}</div>
                  <div style={S.f9a}>{j.org}</div>
                  <div style={{fontSize:8,color:T.textMuted,marginTop:2}}>{j.desc}</div>
                  <div style={{display:"flex",gap:4,marginTop:3}}>
                    <span style={S.f8}>📍 {j.location}</span>
                    <B c={fColors[j.field]||"#94A3B8"}>{j.field}</B>
                  </div>
                </div>
                <a href={j.url} target="_blank" rel="noopener" style={{fontSize:8,padding:"4px 10px",borderRadius:6,background:"rgba(139,92,246,0.1)",color:"#C4B5FD",textDecoration:"none",border:"1px solid rgba(139,92,246,0.2)"}}>지원 →</a>
              </div>)}
            </P>}
            {jobView==="exams" && <>
              <P ac="#F59E0B">
                <div style={{fontSize:13,fontWeight:700,color:"#FCD34D",marginBottom:4}}>📝 기록관리 관련 자격·시험 정보</div>
                <div style={{fontSize:9,color:T.textMuted,marginBottom:10}}>기록관리 전문가가 되기 위한 국내외 자격시험과 입시 정보입니다.</div>
              </P>
              {EXAM_INFO.map((e,i)=>{
                const catC={국가자격:"#EF4444",대학원:"#3B82F6",IT자격:"#0891B2",관련자격:"#F59E0B",국제자격:"#8B5CF6"}[e.category]||"#94A3B8";
                return <P key={i} ac={catC}>
                  <div style={S.row6}>
                    <B c={catC}>{e.category}</B>
                    <div style={{flex:1}}>
                      <div style={{fontSize:12,fontWeight:700,color:T.text}}>{e.name}</div>
                      <div style={S.f9a}>{e.org}</div>
                    </div>
                    {e.url && <a href={e.url} target="_blank" rel="noopener" style={{fontSize:8,padding:"3px 8px",borderRadius:6,background:catC+"12",color:catC,textDecoration:"none",border:"1px solid "+catC+"25"}}>상세 →</a>}
                  </div>
                  <div style={{fontSize:9,color:(T.id==="light")?"#475569":T.text,marginBottom:6}}>{e.desc}</div>
                  <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:8,fontSize:8,color:T.textMuted}}>
                    <div><span style={{color:T.textSub,fontWeight:600}}>📅 시기:</span> {e.period}</div>
                    <div><span style={{color:T.textSub,fontWeight:600}}>📋 자격:</span> {e.req}</div>
                  </div>
                  <div style={{display:"flex",gap:3,marginTop:6,flexWrap:"wrap"}}>
                    {e.subjects.map((s,si)=><span key={si} style={{fontSize:8,padding:"2px 6px",borderRadius:5,background:T.card,color:(T.id==="light")?"#475569":T.text,border:"1px solid "+T.cardBorder}}>{s}</span>)}
                  </div>
                </P>;
              })}
            </>}
            {jobView==="grad" && <>
              <P ac="#10B981"><div style={{fontSize:13,fontWeight:700,color:"#6EE7B7",marginBottom:4}}>🎓 국내외 기록관리학 대학원</div><div style={{fontSize:9,color:T.textMuted}}>기록관리학 석·박사 과정을 운영하는 주요 대학원</div></P>
              <div style={{display:"grid",gridTemplateColumns:gc("repeat(2,1fr)"),gap:8}}>
                {GRAD_PROGRAMS.map((g,i)=>{
                  const isIntl=g.loc.includes("🇺🇸")||g.loc.includes("🇬🇧")||g.loc.includes("🇨🇦")||g.loc.includes("🇫🇷");
                  return <P key={i} ac={isIntl?"#8B5CF6":"#10B981"}>
                    <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:4}}>
                      <B c={isIntl?"#8B5CF6":"#10B981"}>{isIntl?"해외":"국내"}</B>
                      <B c="#4B5563">{g.type}</B>
                    </div>
                    <div style={{fontSize:11,fontWeight:700,color:T.text,marginBottom:2}}>{g.name}</div>
                    <div style={S.f8}>📍 {g.loc}</div>
                    <div style={{fontSize:8,color:T.textSub,marginTop:3}}>{g.note}</div>
                    <div style={{display:"flex",gap:3,marginTop:4,flexWrap:"wrap"}}>
                      {g.specialties.map((s,si)=><span key={si} style={{fontSize:7,padding:"2px 6px",borderRadius:5,background:T.card,color:(T.id==="light")?"#475569":T.text}}>{s}</span>)}
                    </div>
                    {g.url && <a href={g.url} target="_blank" rel="noopener" style={{display:"inline-block",marginTop:4,fontSize:8,padding:"2px 8px",borderRadius:6,background:"rgba(59,130,246,0.08)",color:T.accentSub,textDecoration:"none"}}>🔗 사이트</a>}
                  </P>;
                })}
              </div>
            </>}
            {jobView==="sites" && <>
              {[{cat:"국내공공",label:"🏛️ 국내 공공기관",color:"#3B82F6"},{cat:"국내포털",label:"💼 국내 취업포털",color:"#0891B2"},{cat:"전문",label:"📋 기록관리 전문",color:"#F59E0B"},{cat:"해외기관",label:"🌐 해외 기관",color:"#8B5CF6"},{cat:"해외플랫폼",label:"🌍 해외 채용 플랫폼",color:"#10B981"}].map(g=>{
                const items=RECRUIT_SITES.filter(s=>s.cat===g.cat);
                return <P key={g.cat} ac={g.color}>
                  <div style={{fontSize:12,fontWeight:700,color:g.color,marginBottom:6}}>{g.label} ({items.length})</div>
                  <div style={{display:"grid",gridTemplateColumns:gc("repeat(2,1fr)"),gap:5}}>
                    {items.map((s,i)=><a key={i} href={s.url} target="_blank" rel="noopener" style={{display:"flex",alignItems:"center",gap:8,padding:8,borderRadius:8,background:T.panelBg,border:"1px solid "+g.color+"12",textDecoration:"none"}}>
                      <span style={{fontSize:16}}>{s.icon}</span>
                      <div style={{flex:1}}><div style={{fontSize:10,fontWeight:600,color:T.text}}>{s.name}</div><div style={{fontSize:7,color:T.textMuted}}>{s.desc}</div></div>
                      <span style={{fontSize:9,color:g.color}}>→</span>
                    </a>)}
                  </div>
                </P>;
              })}
            </>}

            <P ac="#F59E0B"><div style={{fontSize:10,fontWeight:700,color:"#FCD34D",marginBottom:4}}>🔗 채용·입시 관련 메뉴</div>
              <div style={S.wrap}>
                {[{ic:"🎓",lb:"교육관리",t:"eduMgmt"},{ic:"🎒",lb:"진학가이드",t:"academy"},{ic:"📝",lb:"학술연구",t:"research"},{ic:"📚",lb:"법령DB",t:"laws"},{ic:"🎬",lb:"콘텐츠 스튜디오",t:"studio"}].map((q,i)=><span key={i} onClick={()=>setTab(q.t)} style={{fontSize:8,padding:"3px 8px",borderRadius:6,background:"rgba(245,158,11,0.08)",border:"1px solid rgba(245,158,11,0.15)",color:"#FCD34D",cursor:"pointer"}}>{q.ic} {q.lb}</span>)}
              </div>
            </P>
            <AIQ title="AI 채용·진로 상담" placeholder="예: 기록관리 전문요원 준비 방법은?" systemPrompt="한국 기록관리 분야 채용·진로 전문 상담사입니다. 기록관리학 석사, 전문요원 자격시험, 취업 전략 등에 대해 3~5문장으로 답하세요." contextFn={()=>"총 "+INSTITUTIONS.length+"개 기관, 전체 직원 "+globalStats.totalStaff+"명"}/>
            <NavLinks current="jobs" />
          </div>;
        })()}
        {tab === "board" && (
          <div style={S.col}>
            <div style={{display:"grid",gridTemplateColumns:gc("repeat(5,1fr)"),gap:6}}>
              {[{l:"전체 글",v:ALL_POSTS.length,c:"#3B82F6"},{l:"협력요청",v:ALL_POSTS.filter(p=>p.cat==="협력요청").length,c:"#EF4444"},{l:"제안",v:ALL_POSTS.filter(p=>p.cat==="제안").length,c:"#10B981"},{l:"질의",v:ALL_POSTS.filter(p=>p.cat==="질의").length,c:"#F59E0B"},{l:"정보공유",v:ALL_POSTS.filter(p=>p.cat==="정보공유"||p.cat==="성과공유").length,c:"#7C3AED"}].map((s,i)=>(
                <P key={i} style={{textAlign:"center",padding:8}}>
                  <div style={S.f7}>{s.l}</div>
                  <div style={{fontSize:18,fontWeight:800,color:s.c}}>{s.v}</div>
                </P>
              ))}
            </div>
            <div style={S.wrap}>
              {["전체","협력요청","제안","질의","정보공유","성과공유"].map(cat=>{
                const cnt=cat==="전체"?ALL_POSTS.length:ALL_POSTS.filter(p=>p.cat===cat).length;
                if(cnt===0&&cat!=="전체") return null;
                const colors={전체:"#3B82F6",협력요청:"#EF4444",제안:"#10B981",질의:"#F59E0B",정보공유:"#7C3AED",성과공유:"#0891B2"};
                return <button key={cat} onClick={()=>setBoardCat(cat)} style={{padding:"4px 10px",borderRadius:14,border:"1px solid "+(boardCat===cat?colors[cat]:"#1E293B"),background:boardCat===cat?colors[cat]+"12":"transparent",color:boardCat===cat?colors[cat]:"#334155",cursor:"pointer",fontSize:10}}>{cat} ({cnt})</button>;
              })}
              <button onClick={()=>setWriteOpen(o=>!o)} style={{marginLeft:"auto",padding:"5px 14px",borderRadius:14,border:"none",background:writeOpen?"#334155":"linear-gradient(135deg,#7C3AED,#3B82F6)",color:"#fff",cursor:"pointer",fontSize:10,fontWeight:700}}>{writeOpen?"✕ 닫기":"✍️ 글쓰기"}</button>
            </div>
            {writeOpen && <P ac="#7C3AED">
              <div style={{fontSize:12,fontWeight:700,color:T.accentSub,marginBottom:10}}>✍️ 새 글 작성</div>
              <div style={{display:"flex",gap:8,marginBottom:8,flexWrap:"wrap"}}>
                <select value={wCat} onChange={e=>setWCat(e.target.value)} style={{background:"rgba(15,23,42,0.8)",border:"1px solid "+T.cardBorder,borderRadius:7,padding:"7px 10px",color:T.text,fontSize:11,outline:"none"}}>
                  {["정보공유","협력요청","제안","질의","성과공유"].map(c=><option key={c} value={c}>{c}</option>)}
                </select>
                <input value={wTitle} onChange={e=>setWTitle(e.target.value)} placeholder="제목을 입력하세요" maxLength={60} style={{flex:1,minWidth:200,background:"rgba(15,23,42,0.8)",border:"1px solid "+T.cardBorder,borderRadius:7,padding:"7px 12px",color:T.text,fontSize:11,outline:"none"}}/>
              </div>
              <textarea value={wContent} onChange={e=>setWContent(e.target.value)} placeholder="내용을 입력하세요 (다른 기관과 공유할 협력 요청, 제안, 질의 등)" rows={4} maxLength={800} style={{width:"100%",background:"rgba(15,23,42,0.8)",border:"1px solid "+T.cardBorder,borderRadius:7,padding:"10px 12px",color:T.text,fontSize:11,outline:"none",resize:"vertical",fontFamily:"inherit",boxSizing:"border-box"}}/>
              <div style={{display:"flex",justifyContent:"flex-end",gap:8,marginTop:8}}>
                <span style={{fontSize:8,color:T.textDim,alignSelf:"center"}}>{wContent.length}/800</span>
                <button onClick={submitPost} style={{padding:"7px 20px",borderRadius:8,border:"none",background:"linear-gradient(135deg,#7C3AED,#3B82F6)",color:"#fff",cursor:"pointer",fontSize:11,fontWeight:700}}>게시하기</button>
              </div>
            </P>}
            {ALL_POSTS.filter(p=>boardCat==="전체"||p.cat===boardCat).map(post=>{
              const inst=fI(post.from);
              const tp=inst?ORG_TYPES[inst.type]:null;
              const catColors={협력요청:"#EF4444",제안:"#10B981",질의:"#F59E0B",정보공유:"#7C3AED",성과공유:"#0891B2"};
              const statusColors={진행중:"#3B82F6",논의중:"#F59E0B",답변완료:"#10B981",모집중:"#BE185D",공지:"#7C3AED",마감:"#4B5563",공유완료:"#0891B2"};
              return (
                <P key={post.id} ac={catColors[post.cat]}>
                  <div style={S.row6}>
                    <B c={catColors[post.cat]}>{post.cat}</B>
                    <B c={statusColors[post.status]||"#7C3AED"}>{post.status}</B>
                    {post.mine && <B c="#7C3AED">✍️ 내 글</B>}
                    {inst && <span onClick={()=>goInst(inst)} style={{fontSize:9,padding:"1px 5px",borderRadius:6,background:tp?.color+"12",color:tp?.color,cursor:"pointer"}}>{tp?.icon} {inst.name}</span>}
                    <span style={{fontSize:8,color:"#4B5563",marginLeft:"auto"}}>{post.date} · 💬 {post.replies}</span>
                    {post.mine && <span onClick={()=>deletePost(post.id)} style={{fontSize:8,padding:"2px 7px",borderRadius:5,background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.25)",color:"#EF4444",cursor:"pointer",fontWeight:600}}>🗑 삭제</span>}
                  </div>
                  <div style={{fontSize:12,fontWeight:700,color:T.text,marginBottom:4}}>{post.title}</div>
                  <div style={{fontSize:9,color:T.textSub,lineHeight:1.6,marginBottom:6}}>{post.content}</div>
                  <div style={{display:"flex",gap:3,alignItems:"center"}}>
                    <span style={{fontSize:7,color:T.textDim}}>참여:</span>
                    {post.responders.map(id=>{const ri=fI(id);return ri?<span key={id} onClick={()=>goInst(ri)} style={{fontSize:7,padding:"1px 4px",borderRadius:4,background:T.card,color:T.textSub,cursor:"pointer"}}>{ri.name}</span>:null;})}
                  </div>
                </P>
              );
            })}
            <RL items={[{ic:"📰",lb:"기관뉴스",t:"news"},{ic:"🔗",lb:"기관협력",t:"collab"},{ic:"🤖",lb:"에이전트",t:"agents"},{ic:"💼",lb:"채용·입시",t:"jobs"}]} c="#059669" setTab={setTab} />

            <AIQ title="AI 질문 도우미" placeholder="예: 기록물 분류기준표 작성 시 주의사항은?" systemPrompt="한국 기록관리 실무 Q&A 전문가입니다. 기록관리 실무 질문에 정확하고 실용적으로 3~5문장으로 답하세요." contextFn={()=>""+INSTITUTIONS.length+"개 기관 데이터 기반"}/>
            <NavLinks current="board" />
          </div>
        )}
        {tab === "report" && (
          <div style={S.col}>
            <P ac="#1D4ED8" style={{padding:14}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6,flexWrap:"wrap",gap:6}}>
                <div style={{fontSize:13,fontWeight:700,color:T.accentSub}}>📑 기관 종합 보고서</div>
                <div style={{display:"flex",gap:6}}>
                  <span onClick={()=>{try{window.print()}catch(e){/* nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — window.print() 실패(팝업 차단 등)만 무시 — 인쇄 버튼 */}}} style={{cursor:"pointer",fontSize:9,padding:"5px 12px",borderRadius:6,background:T.card,border:"1px solid "+T.cardBorder,color:T.text,fontWeight:600}}>🖨️ 인쇄</span>
                  <span onClick={()=>{
                    try{
                      const inst=fI(reportTarget);if(!inst){toast("기관을 먼저 선택하세요","warning");return;}
                      const avg=getAvg(inst);
                      const md=["# "+inst.name+" 종합 보고서","","- 생성일: "+new Date().toISOString().slice(0,10),"- 유형: "+(ORG_TYPES[inst.type]?.name||inst.type)+" · 지역: "+inst.region+" · 설립: "+inst.est+"년","","## 핵심 지표","| 지표 | 값 |","|---|---|","| 종합점수 | "+avg+" |","| 디지털화 | "+inst.digital+" |","| 보존관리 | "+inst.preservation+" |","| 접근성 | "+inst.access+" |","| 교육 | "+inst.education+" |","| 소장량 | "+inst.holdings+" |","| 직원 | "+inst.staff+"명 |","| 예산 | "+inst.budget+"억 |","","## 강점",...(inst.strengths||[]).map(s=>"- "+s),"","## 현안 과제",...(inst.issues||[]).map(s=>"- "+s),"","## 추진 사업",...(inst.projects||[]).map(s=>"- "+s),"",aiReport?("## AI 분석\n\n"+aiReport):"","---","*KAMP v3 자동 생성 보고서*"].join("\n");
                      const blob=new Blob(["\uFEFF"+md],{type:"text/markdown;charset=utf-8"});
                      const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="KAMP_보고서_"+inst.name+"_"+new Date().toISOString().slice(0,10)+".md";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
                      toast("보고서를 Markdown으로 저장했습니다","success");
                    }catch(e){toast("다운로드 실패","error");}
                  }} style={{cursor:"pointer",fontSize:9,padding:"5px 12px",borderRadius:6,background:"rgba(29,78,216,0.12)",border:"1px solid rgba(29,78,216,0.35)",color:"#60A5FA",fontWeight:700}}>⬇️ MD 저장</span>
                </div>
              </div>
              <div style={{fontSize:9,color:T.textSub,marginBottom:10}}>기관을 선택하면 종합 분석 보고서가 자동으로 생성됩니다.</div>
              <select value={reportTarget} onChange={e=>{setReportTarget(e.target.value);setAiReport(null);}} style={{width:"100%",background:"rgba(15,23,42,0.8)",border:"1px solid rgba(59,130,246,0.3)",borderRadius:7,padding:"8px 10px",color:T.text,fontSize:11,outline:"none"}}>
                {INSTITUTIONS.map(i=><option key={i.id} value={i.id}>{ORG_TYPES[i.type]?.icon} {i.name} ({i.region})</option>)}
              </select>
              <button disabled={aiReportLoading} onClick={async()=>{
                setAiReportLoading(true); setAiReport(null);
                const t=fI(reportTarget); if(!t){setAiReportLoading(false);return;}
                const avg=getAvg(t), rank=globalStats.sorted.findIndex(i=>i.id===t.id)+1;
                const cols=COLLABS.filter(c=>c.from===t.id||c.to===t.id).length;
                const r=await AI.ask(
                  "당신은 한국 공공기록관리 전문 보고서 작성자입니다. 기관 분석 보고서를 작성합니다.\n\n다음 섹션으로 구분하여 작성하세요:\n[종합평가] 3~4문장\n[강점분석] 핵심 강점 3개 (각 1문장)\n[개선과제] 핵심 과제 3개 (각 1문장)\n[전략제안] 구체적 전략 3개 (각 2문장)\n[위험요소] 1~2문장\n[결론] 2문장\n\n각 섹션을 대괄호 제목으로 시작하세요. 전체 500자 이내.",
                  `기관: ${t.name} (${ORG_TYPES[t.type]?.name}, ${t.region}, ${t.est}년)\n직원 ${t.staff}명, 예산 ${t.budget}억, 소장 ${t.holdings}\n역량: 디지털 ${t.digital}, 보존 ${t.preservation}, 접근 ${t.access}, 교육 ${t.education}\n종합 ${avg}점 (${rank}/${INSTITUTIONS.length}위), 협력 ${cols}건\n강점: ${t.strengths.join(", ")}\n과제: ${t.issues.join(", ")}`,
                  {maxTokens:1200}
                );
                setAiReport(r); setAiReportLoading(false);
                STORE.set("report:"+t.id+":"+Date.now(),{id:t.id,name:t.name,ts:new Date().toISOString()});
              }} style={{marginTop:8,width:"100%",padding:"10px",borderRadius:8,border:"none",background:aiReportLoading?"#334155":"linear-gradient(135deg,#7C3AED,#3B82F6)",color:"#fff",fontSize:11,fontWeight:700,cursor:aiReportLoading?"not-allowed":"pointer"}}>
                {aiReportLoading?"🤖 AI 보고서 생성 중...":"🤖 AI 전문 보고서 생성 (Claude)"}
              </button>
            </P>
            {aiReport && (
              <P ac="#8B5CF6" style={{position:"relative"}}>
                <div style={{position:"absolute",top:8,right:12,fontSize:7,padding:"2px 6px",borderRadius:8,background:"rgba(139,92,246,0.15)",color:"#A78BFA"}}>🤖 Claude AI 작성</div>
                <div style={{fontSize:12,fontWeight:700,color:"#C4B5FD",marginBottom:10}}>📝 AI 전문 분석 보고서</div>
                <div style={{fontSize:10,color:(T.id==="light")?"#475569":T.text,lineHeight:1.8,whiteSpace:"pre-wrap"}}>{aiReport.split(/\[/).filter(Boolean).map((sec,i)=>{
                  const title=sec.match(/^([^\]]+)\]/)?.[1];
                  const body=sec.replace(/^[^\]]+\]\s*/,"");
                  return <div key={i} style={{marginBottom:8}}>
                    {title && <div style={{fontSize:11,fontWeight:700,color:T.accentSub,marginBottom:3}}>■ {title}</div>}
                    <div style={{fontSize:9,color:T.textSub,lineHeight:1.7}}>{body.trim()}</div>
                  </div>;
                })}</div>
                <div style={{fontSize:7,color:T.textDim,textAlign:"right",marginTop:6}}>생성: {new Date().toLocaleString("ko-KR")} · KAMP v3 × Claude AI</div>
              </P>
            )}
            {(()=>{
              const t=fI(reportTarget);
              if(!t) return null;
              const tp=ORG_TYPES[t.type], avg=getAvg(t), sp=SPECIALTIES[t.id]||{};
              const cols=COLLABS.filter(c=>c.from===t.id||c.to===t.id);
              const instEvents=EVENTS.filter(e=>e.inst===t.id||(e.multi&&e.multi.includes(t.id)));
              const instNews=NEWS.filter(n=>n.inst===t.id);
              const org=genOrgChart(t), history=genHistory(t);
              const rank=INSTITUTIONS.sort((a,b)=>getAvg(b)-getAvg(a)).findIndex(i=>i.id===t.id)+1;
              return (
                <div style={{background:"rgba(15,23,42,0.4)",border:"1px solid "+T.cardBorder,borderRadius:12,padding:16}}>
                  <div style={{textAlign:"center",padding:"20px 0",borderBottom:"2px solid rgba(59,130,246,0.2)",marginBottom:16}}>
                    <div style={{fontSize:16}}>{tp?.icon}</div>
                    <div onClick={()=>goInst(t)} style={{fontSize:20,fontWeight:900,color:T.text,marginTop:4,cursor:"pointer"}}>{t.name} <span style={{fontSize:9,color:"#3B82F6"}}>→ 상세보기</span></div>
                    <div style={{fontSize:10,color:T.textMuted}}>{t.desc}</div>
                    <div style={{fontSize:9,color:T.textDim,marginTop:6}}>종합 분석 보고서 · {new Date().toLocaleDateString("ko-KR")} · KAMP v3.0</div>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:gc("repeat(5,1fr)"),gap:6,marginBottom:12}}>
                    {[{l:"종합점수",v:avg,c:avg>=85?"#10B981":"#3B82F6"},{l:"전체 순위",v:rank+"/"+INSTITUTIONS.length,c:"#F59E0B"},{l:"직원",v:fm(t.staff)+"명",c:"#7C3AED"},{l:"협력",v:cols.length+"건",c:"#0891B2"},{l:"상태",v:sL(t.status),c:sC(t.status)}].map((s,i)=>(
                      <div key={i} style={{textAlign:"center",padding:8,background:T.panelBg,borderRadius:6}}>
                        <div style={S.f7}>{s.l}</div>
                        <div style={{fontSize:14,fontWeight:800,color:s.c}}>{s.v}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{marginBottom:12}}>
                    <div style={{fontSize:11,fontWeight:700,color:T.accentSub,marginBottom:6}}>■ 4대 역량 분석</div>
                    {[{l:"디지털화",v:t.digital,c:"#0891B2"},{l:"보존관리",v:t.preservation,c:"#10B981"},{l:"접근성",v:t.access,c:"#F59E0B"},{l:"교육",v:t.education,c:"#7C3AED"}].map(f=>(
                      <div key={f.l} style={S.row4}>
                        <span style={{width:50,fontSize:9,color:T.textSub}}>{f.l}</span>
                        <div style={{flex:1}}><Bar v={f.v} c={f.c} ht={5} /></div>
                        <span style={{fontSize:12,fontWeight:800,color:f.c,width:25}}>{f.v}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:8,marginBottom:12}}>
                    <div><div style={{fontSize:10,fontWeight:600,color:"#10B981",marginBottom:4}}>💪 강점</div>{t.strengths.map((s,i)=><div key={i} style={{fontSize:8,color:T.textSub,marginBottom:2}}>✅ {s}</div>)}</div>
                    <div><div style={{fontSize:10,fontWeight:600,color:"#EF4444",marginBottom:4}}>⚠️ 과제</div>{t.issues.map((s,i)=><div key={i} style={{fontSize:8,color:T.textSub,marginBottom:2}}>⚡ {s}</div>)}</div>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:8,marginBottom:12}}>
                    <div><div style={{fontSize:10,fontWeight:600,color:"#C4B5FD",marginBottom:4}}>🏢 조직 ({org.children.length}개 부서)</div>{org.children.slice(0,5).map((d,di)=><div key={di} style={{fontSize:8,color:T.textSub}}>· {d.name} ({d.people}명)</div>)}</div>
                    <div><div style={{fontSize:10,fontWeight:600,color:"#67E8F9",marginBottom:4}}>📜 주요 연혁</div>{history.slice(0,5).map((_hm,hi)=><div key={hi} style={{fontSize:8,color:T.textSub}}>{_hm.year} {_hm.event}</div>)}</div>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr 1fr"),gap:8}}>
                    <div><div style={{fontSize:10,fontWeight:600,color:T.accentSub,marginBottom:4}}>🔗 협력 ({cols.length}건)</div>{cols.slice(0,4).map((c,ci)=>{const o=fI(c.from===t.id?c.to:c.from);return <div key={ci} style={{fontSize:7,color:T.textSub}}>· {o?.name} ({c.s}%)</div>;})}</div>
                    <div><div style={{fontSize:10,fontWeight:600,color:"#F9A8D4",marginBottom:4}}>🎪 전시·행사 ({instEvents.length}건)</div>{instEvents.slice(0,4).map((e,ei)=><div key={ei} style={{fontSize:7,color:T.textSub}}>· {e.title}</div>)}</div>
                    <div><div style={{fontSize:10,fontWeight:600,color:"#67E8F9",marginBottom:4}}>📰 뉴스 ({instNews.length}건)</div>{instNews.slice(0,4).map((n,ni)=><div key={ni} style={{fontSize:7,color:T.textSub}}>· {n.title}</div>)}</div>
                  </div>
                </div>
              );
            })()}
            <RL items={[{ic:"📈",lb:"통계분석",t:"stats"},{ic:"🧠",lb:"AI진단",t:"diagnosis"},{ic:"🔄",lb:"보완계획",t:"compensation"},{ic:"📊",lb:"총괄현황",t:"dashboard"}]} c="#0891B2" setTab={setTab} />
            <NavLinks current="report" />
          </div>
        )}
        {tab === "deadline" && (
          <div style={S.col}>
            <div style={{display:"grid",gridTemplateColumns:gc("repeat(5,1fr)"),gap:6}}>
              {(()=>{
                const now=new Date("2025-02-08"); // 데이터 기준일 고정
                const urgent=DEADLINES.filter(d=>{if(doneDL.includes(d.id))return false;const dd=new Date(d.date);return (dd-now)/(1000*60*60*24)<=30 && dd>=now;}).length;
                const overdue=DEADLINES.filter(d=>!doneDL.includes(d.id)&&new Date(d.date)<now&&d.progress<100).length;
                const avgProg=Math.round(DEADLINES.reduce((s,d)=>s+(doneDL.includes(d.id)?100:d.progress),0)/DEADLINES.length);
                return [{l:"전체 기한",v:DEADLINES.length,c:"#3B82F6"},{l:"✅ 완료",v:doneDL.length,c:"#10B981"},{l:"30일 이내",v:urgent,c:"#F59E0B"},{l:"평균 진행률",v:avgProg+"%",c:"#10B981"},{l:"지연",v:overdue,c:"#BE185D"}].map((s,i)=>(
                  <P key={i} style={{textAlign:"center",padding:8}}><div style={S.f7}>{s.l}</div><div style={{fontSize:18,fontWeight:800,color:s.c}}>{s.v}</div></P>
                ));
              })()}
            </div>
            <div style={S.wrap}>
              {["전체","이관","평가","디지털","보존","교육","정책","시스템","국제","보고","폐기"].map(f=>{
                const cnt=f==="전체"?DEADLINES.length:DEADLINES.filter(d=>d.type===f).length;
                if(cnt===0&&f!=="전체") return null;
                return <button key={f} onClick={()=>setDeadlineFilter(f)} style={{padding:"4px 10px",borderRadius:14,border:"1px solid "+(deadlineFilter===f?"#3B82F6":"#1E293B"),background:deadlineFilter===f?"#3B82F612":"transparent",color:deadlineFilter===f?"#93C5FD":"#334155",cursor:"pointer",fontSize:10}}>{f} ({cnt})</button>;
              })}
            </div>
            {DEADLINES.filter(d=>deadlineFilter==="전체"||d.type===deadlineFilter).sort((a,b)=>(a.date||"").localeCompare(b.date)).map(d=>{
              const now=new Date("2025-02-08"); const dd=new Date(d.date); // 데이터 기준일 고정
              const daysLeft=Math.ceil((dd-now)/(1000*60*60*24));
              const isDone=doneDL.includes(d.id);
              const prog=isDone?100:d.progress;
              const isOverdue=!isDone&&daysLeft<0&&d.progress<100;
              const isUrgent=!isDone&&daysLeft>=0&&daysLeft<=30;
              const pColors={HIGH:"#EF4444",MEDIUM:"#F59E0B",LOW:"#4B5563"};
              return (
                <P key={d.id} ac={isDone?"#10B981":isOverdue?"#EF4444":isUrgent?"#F59E0B":"#1E293B"} style={isDone?{opacity:0.75}:undefined}>
                  <div style={S.row6}>
                    <span onClick={()=>toggleDone(d.id)} title={isDone?"완료 해제":"완료 처리"} style={{cursor:"pointer",fontSize:13,width:22,height:22,borderRadius:6,display:"inline-flex",alignItems:"center",justifyContent:"center",background:isDone?"rgba(16,185,129,0.18)":T.card,border:"1px solid "+(isDone?"#10B981":T.cardBorder),color:isDone?"#10B981":T.textDim,fontWeight:800,userSelect:"none"}}>{isDone?"✓":""}</span>
                    <B c={pColors[d.priority]}>{d.priority}</B>
                    <B c={isDone?"#10B981":isOverdue?"#EF4444":isUrgent?"#F59E0B":"#3B82F6"}>{isDone?"✅ 완료":isOverdue?"⚠️ 지연":isUrgent?"🔥 긴급":"📅 "+d.type}</B>
                    <span style={{fontSize:12,fontWeight:700,color:T.text,flex:1,textDecoration:isDone?"line-through":"none",textDecorationColor:"#10B981"}}>{d.title}</span>
                    <span style={{fontSize:10,fontWeight:700,color:isDone?"#10B981":isOverdue?"#EF4444":isUrgent?"#F59E0B":"#10B981"}}>{prog}%</span>
                  </div>
                  <div style={{fontSize:9,color:T.textSub,marginBottom:4}}>{d.desc}</div>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                    <span style={{fontSize:9,color:isOverdue?"#EF4444":"#64748B"}}>📅 {d.date} ({isDone?"완료됨":isOverdue?`${Math.abs(daysLeft)}일 지연`:daysLeft===0?"오늘 마감":`D-${daysLeft}`})</span>
                    <B c={isDone?"#10B981":d.status==="진행중"?"#3B82F6":d.status==="준비중"?"#F59E0B":"#4B5563"}>{isDone?"완료":d.status}</B>
                  </div>
                  <Bar v={prog} c={isDone?"#10B981":isOverdue?"#EF4444":prog>=50?"#10B981":"#F59E0B"} ht={5} />
                  <div style={{display:"flex",gap:2,marginTop:4,flexWrap:"wrap"}}>
                    <span style={{fontSize:7,color:T.textDim}}>대상:</span>
                    {d.targets.slice(0,6).map(id=>{
                      if(id==="ALL") return <span key="all" style={{fontSize:7,padding:"1px 4px",borderRadius:4,background:"rgba(59,130,246,0.08)",color:T.accentSub}}>전 기관</span>;
                      const inst=fI(id);return inst?<span key={id} onClick={()=>goInst(inst)} style={{fontSize:7,padding:"1px 4px",borderRadius:4,background:T.card,color:T.textSub,cursor:"pointer"}}>{inst.name}</span>:null;
                    })}
                    {d.targets.length>6&&<span style={S.f7}>+{d.targets.length-6}</span>}
                  </div>
                </P>
              );
            })}
            <RL items={[{ic:"🗑️",lb:"평가폐기",t:"disposal"},{ic:"📚",lb:"법령DB",t:"laws"},{ic:"📑",lb:"보고서",t:"report"},{ic:"🔄",lb:"보완계획",t:"compensation"}]} c="#0891B2" setTab={setTab} />

            <AIQ title="AI 마감 관리" placeholder="예: 지연 건의 주요 원인과 대응 방안은?" systemPrompt="한국 공공기록관리 마감 관리 전문가입니다. 마감 우선순위와 일정 관리 전략을 3~5문장으로 제시하세요." contextFn={()=>"총 마감 "+DEADLINES.length+"건"}/>
            <NavLinks current="deadline" />
          </div>
        )}
        {tab === "ranking" && (
          <div style={S.col}>
            <P ac="#F59E0B" style={{padding:14}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                <span style={{fontSize:13,fontWeight:700,color:"#FCD34D"}}>🏅 KAMP Open Institution Leaderboard</span>
                <span style={{fontSize:8,padding:"2px 6px",borderRadius:4,background:"rgba(245,158,11,0.15)",color:"#FCD34D"}}>v2.0</span>
              </div>
              <div style={S.f9a}>Track, rank and evaluate {INSTITUTIONS.length} institutions across 10 benchmarks · Inspired by 🤗 Open LLM Leaderboard</div>
              <div style={{display:"flex",gap:4,marginTop:10,flexWrap:"wrap"}}>
                {[{k:"avg",l:"🏆 Average",e:"종합"},{k:"digital",l:"💻 Digital",e:"디지털"},{k:"preservation",l:"🛡️ Preserve",e:"보존"},{k:"access",l:"🌐 Access",e:"접근성"},{k:"education",l:"🎓 Education",e:"교육"}].map(f=>(
                  <button key={f.k} onClick={()=>setRankField(f.k)} style={{padding:"5px 12px",borderRadius:16,border:"1px solid "+(rankField===f.k?"#F59E0B":"#1E293B"),background:rankField===f.k?"#F59E0B15":"transparent",color:rankField===f.k?"#FCD34D":"#64748B",cursor:"pointer",fontSize:10,fontWeight:rankField===f.k?700:400}}>{f.l}</button>
                ))}
              </div>
              <div style={{display:"flex",gap:3,marginTop:6,flexWrap:"wrap"}}>
                <button onClick={()=>setTF("전체")} style={{padding:"3px 8px",borderRadius:12,border:"1px solid "+(tF==="전체"?"#3B82F6":"#1E293B"),background:tF==="전체"?"#3B82F612":"transparent",color:tF==="전체"?"#93C5FD":"#4B5563",cursor:"pointer",fontSize:9}}>전체</button>
                {Object.entries(ORG_TYPES).map(([k,v])=>(
                  <button key={k} onClick={()=>setTF(k)} style={{padding:"3px 8px",borderRadius:12,border:"1px solid "+(tF===k?v.color:"#1E293B"),background:tF===k?v.color+"12":"transparent",color:tF===k?v.color:"#4B5563",cursor:"pointer",fontSize:9}}>{v.icon} {v.name}</button>
                ))}
              </div>
            </P>
            {(()=>{
              const sorted=[...INSTITUTIONS].filter(i=>tF==="전체"||i.type===tF).sort((a,b)=>{
                const av=rankField==="avg"?getAvg(a):a[rankField]; const bv=rankField==="avg"?getAvg(b):b[rankField]; return bv-av;
              });
              const top3=sorted.slice(0,3);
              const podColors=["#F59E0B","#94A3B8","#CD7F32"];
              return (
                <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr 1fr"),gap:8}}>
                  {[1,0,2].map(pos=>{
                    const inst=top3[pos]; if(!inst)return null;
                    const tp=ORG_TYPES[inst.type]; const score=rankField==="avg"?getAvg(inst):inst[rankField];
                    return (
                      <P key={pos} ac={podColors[pos]} onClick={()=>goInst(inst)} style={{textAlign:"center",cursor:"pointer",padding:pos===0?14:10,marginTop:pos===0?0:10}}>
                        <div style={{fontSize:pos===0?26:18}}>{"🥇🥈🥉"[pos*2]+"🥇🥈🥉"[pos*2+1]}</div>
                        <div style={{fontSize:11}}>{tp?.icon}</div>
                        <div style={{fontSize:pos===0?12:10,fontWeight:800,color:T.text}}>{inst.name}</div>
                        <div style={{fontSize:pos===0?28:22,fontWeight:900,color:podColors[pos]}}>{score}</div>
                      </P>
                    );
                  })}
                </div>
              );
            })()}
            <P style={{padding:0,overflow:"hidden"}}>
              <div style={{display:"grid",gridTemplateColumns:gc("35px 30px 1fr 55px 55px 55px 55px 55px"),gap:0,padding:"8px 10px",background:"rgba(59,130,246,0.06)",borderBottom:"1px solid rgba(255,255,255,0.06)"}}>
                {["#","Type","Institution","Avg ⬇","Digital","Preserve","Access","Edu"].map((_hm,hi)=>(
                  <span key={hi} style={{fontSize:8,fontWeight:700,color:T.textMuted,textAlign:hi>=3?"center":"left"}}>{h}</span>
                ))}
              </div>
              {(()=>{
                const sorted=[...INSTITUTIONS].filter(i=>tF==="전체"||i.type===tF).sort((a,b)=>{
                  const av=rankField==="avg"?getAvg(a):a[rankField]; const bv=rankField==="avg"?getAvg(b):b[rankField]; return bv-av;
                });
                return sorted.slice(0,50).map((inst,i)=>{
                  const tp=ORG_TYPES[inst.type]; const avg=getAvg(inst);
                  const fields=[avg,inst.digital,inst.preservation,inst.access,inst.education];
                  const isTop3=i<3; const isTop10=i<10;
                  return (
                    <div key={inst.id} style={{display:"grid",gridTemplateColumns:gc("35px 30px 1fr 55px 55px 55px 55px 55px"),gap:0,padding:"5px 10px",borderBottom:"1px solid rgba(255,255,255,0.02)",background:isTop3?"rgba(245,158,11,0.03)":"transparent"}}>
                      <span style={{fontSize:10,fontWeight:isTop3?800:600,color:isTop3?"#F59E0B":isTop10?"#93C5FD":"#4B5563"}}>{i<3?["🥇","🥈","🥉"][i]:i+1}</span>
                      <span style={{fontSize:12}}>{tp?.icon}</span>
                      <span onClick={()=>goInst(inst)} style={{fontSize:10,fontWeight:600,color:(T.id==="light")?"#475569":T.text,cursor:"pointer",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{inst.name}</span>
                      {fields.map((v,fi)=>{
                        const bgOpacity=Math.round((v/100)*25);
                        const color=v>=85?"#10B981":v>=75?"#3B82F6":v>=65?"#F59E0B":"#EF4444";
                        return (
                          <span key={fi} style={{fontSize:fi===0?11:10,fontWeight:fi===0?800:600,color:color,textAlign:"center",background:`rgba(${v>=85?"16,185,129":v>=75?"59,130,246":v>=65?"245,158,11":"239,68,68"},0.${bgOpacity>9?bgOpacity:("0"+bgOpacity)})`,borderRadius:3,padding:"1px 0"}}>{v}</span>
                        );
                      })}
                    </div>
                  );
                });
              })()}
            </P>
            <P ac="#BE185D">
              <div style={{fontSize:12,fontWeight:600,color:"#F9A8D4",marginBottom:8}}>🏆 Category Champions ({rankField==="avg"?"종합":"개별 벤치마크"})</div>
              <div style={{display:"grid",gridTemplateColumns:gc("repeat(3,1fr)"),gap:6}}>
                {Object.entries(ORG_TYPES).map(([tk,tv])=>{
                  const best=[...INSTITUTIONS].filter(i=>i.type===tk).sort((a,b)=>{
                    const av=rankField==="avg"?getAvg(a):a[rankField]; const bv=rankField==="avg"?getAvg(b):b[rankField]; return bv-av;
                  })[0];
                  if(!best)return null; const score=rankField==="avg"?getAvg(best):best[rankField];
                  return (
                    <div key={tk} onClick={()=>goInst(best)} style={{padding:6,borderRadius:6,background:T.panelBg,cursor:"pointer",textAlign:"center"}}>
                      <div style={{fontSize:12}}>{tv.icon}</div>
                      <div style={{fontSize:8,fontWeight:600,color:tv.color}}>{tv.name}</div>
                      <div style={{fontSize:9,fontWeight:700,color:T.text}}>{best.name}</div>
                      <div style={{fontSize:16,fontWeight:900,color:"#F59E0B"}}>{score}</div>
                    </div>
                  );
                })}
              </div>
            </P>
            <RL items={[{ic:"📊",lb:"기관비교",t:"compare"},{ic:"🧠",lb:"AI진단",t:"diagnosis"},{ic:"📈",lb:"통계분석",t:"stats"},{ic:"🏛️",lb:"기관관리",t:"institutions"}]} c="#3B82F6" setTab={setTab} />

            <AIQ title="AI 순위 분석" placeholder="예: 상위 기관의 공통 성공 요인은?" systemPrompt="한국 공공기록관리 기관 순위 분석가입니다. 순위 변동 원인과 개선 전략을 3~5문장으로 분석하세요." contextFn={()=>"TOP3: "+globalStats.sorted.slice(0,3).map(i=>i.name+"("+getAvg(i)+")").join(", ")+", 평균 "+globalStats.avgAll}/>
            <NavLinks current="ranking" />
          </div>
        )}
        {tab === "laws" && (
          <div style={S.col}>
            <P ac="#1D4ED8" style={{padding:14}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
                <span style={{fontSize:13,fontWeight:700,color:T.accentSub}}>📚 기록관리 법령·지침 데이터베이스</span>
                <span style={{fontSize:8,padding:"2px 6px",borderRadius:4,background:"rgba(29,78,216,0.15)",color:T.accentSub}}>법제처 law.go.kr 기반</span>
              </div>
              <div style={{fontSize:9,color:T.textSub,marginBottom:8}}>기록관리 관련 법률·시행령·행정규칙·자치법규·국제표준 총 {LAWS.length}개 법령, {LAWS.reduce((s,l)=>s+l.articles.length,0)}개 조문 수록</div>
              <input value={lawSearch} onChange={e=>setLawSearch(e.target.value)} placeholder="🔍 법령명, 조문, 키워드 검색..."
                style={{width:"100%",background:"rgba(15,23,42,0.8)",border:"1px solid rgba(29,78,216,0.3)",borderRadius:7,padding:"8px 10px",color:T.text,fontSize:10,outline:"none"}}/>
            </P>
            <div style={S.wrap}>
              {Object.entries(LAW_CATEGORIES).map(([k,v])=>{
                const cnt=LAWS.filter(l=>l.type===k||(l.cat2&&l.cat2===k)).length;
                if(cnt===0) return null;
                return <div key={k} style={{textAlign:"center",padding:"5px 8px",borderRadius:8,background:"rgba(15,23,42,0.6)",border:"1px solid "+v.color+"22"}}>
                  <div style={{fontSize:12}}>{v.icon}</div><div style={{fontSize:14,fontWeight:800,color:v.color}}>{cnt}</div><div style={S.f7}>{k}</div>
                </div>;
              })}
              <div style={{textAlign:"center",padding:"5px 8px",borderRadius:8,background:"rgba(15,23,42,0.6)",border:"1px solid #3B82F622"}}>
                <div style={{fontSize:12}}>📊</div><div style={{fontSize:14,fontWeight:800,color:"#3B82F6"}}>{LAWS.reduce((s,l)=>s+l.articles.length,0)}</div><div style={S.f7}>총 조문</div>
              </div>
            </div>
            {(()=>{
              const q=lawSearch.trim().toLowerCase();
              const matched=LAWS.filter(law=>{
                if(!q) return true;
                return law.name.toLowerCase().includes(q) || law.articles.some(a=>a.title.toLowerCase().includes(q)||a.summary.toLowerCase().includes(q));
              });
              if(q&&matched.length===0)return <P style={{textAlign:"center",padding:"36px 20px"}}>
                <div style={{fontSize:32,marginBottom:10,opacity:0.5}}>📖</div>
                <div style={{fontSize:13,fontWeight:700,color:T.text,marginBottom:6}}>검색 결과가 없습니다</div>
                <div style={{fontSize:11,color:T.textMuted,marginBottom:14}}>'{lawSearch}'에 해당하는 법령·조문을 찾지 못했습니다</div>
                <span onClick={()=>setLawSearch("")} style={{cursor:"pointer",fontSize:11,padding:"7px 16px",borderRadius:8,background:T.accent+"15",border:"1px solid "+T.accent+"33",color:T.accent,fontWeight:600}}>↺ 검색 초기화</span>
              </P>;
              return matched.map(law=>{
              const typeColors=Object.fromEntries(Object.entries(LAW_CATEGORIES).map(([k,v])=>[k,v.color]));
              return (
                <P key={law.id} ac={typeColors[law.type]}>
                  <div style={S.row6}>
                    <B c={typeColors[law.type]}>{law.type}</B>
                    <B c="#4B5563">{law.cat}</B>
                    <span style={{fontSize:12,fontWeight:700,color:T.text,flex:1}}>{law.name}</span>
                    {law.url && <a href={law.url} target="_blank" rel="noreferrer" style={{fontSize:7,padding:"2px 6px",borderRadius:4,background:"rgba(59,130,246,0.1)",color:T.accentSub,textDecoration:"none"}}>🔗 law.go.kr</a>}
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
                    <span style={{fontSize:8,color:"#4B5563"}}>{law.num} · {law.date}</span>
                    {law.chapters && <div style={{display:"flex",gap:2,flexWrap:"wrap"}}>{law.chapters.map((ch,ci)=><span key={ci} style={{fontSize:6,padding:"1px 4px",borderRadius:3,background:T.card,color:"#4B5563"}}>{ch}</span>)}</div>}
                  </div>
                  <div style={{display:"flex",flexDirection:"column",gap:3}}>
                    {law.articles.map((art,ai)=>{
                      const isMatch=lawSearch&&(art.title.includes(lawSearch)||art.summary.includes(lawSearch));
                      return (
                        <div key={ai} style={{padding:"5px 8px",borderRadius:5,background:isMatch?"rgba(59,130,246,0.08)":"rgba(0,0,0,0.15)",border:isMatch?"1px solid rgba(59,130,246,0.2)":"1px solid transparent"}}>
                          <div style={{display:"flex",gap:6,alignItems:"baseline"}}>
                            <span style={{fontSize:9,fontWeight:700,color:typeColors[law.type],minWidth:40}}>{art.no}</span>
                            <span style={{fontSize:10,fontWeight:600,color:(T.id==="light")?"#475569":T.text}}>{art.title}</span>
                          </div>
                          <div style={{fontSize:8,color:T.textSub,paddingLeft:46,lineHeight:1.5}}>{art.summary}</div>
                        </div>
                      );
                    })}
                  </div>
                </P>
              );
            });
            })()}
            <P ac="#7C3AED"><div style={{fontSize:10,fontWeight:700,color:"#C4B5FD",marginBottom:4}}>🔗 법령 관련 메뉴</div>
              <div style={S.wrap}>
                {[{ic:"⏰",lb:"마감관리",t:"deadline"},{ic:"🗑️",lb:"평가폐기·이관",t:"disposal"},{ic:"🔄",lb:"보완계획",t:"compensation"},{ic:"🧠",lb:"AI진단",t:"diagnosis"},{ic:"📑",lb:"보고서",t:"report"}].map((q,i)=><span key={i} onClick={()=>setTab(q.t)} style={{fontSize:8,padding:"3px 8px",borderRadius:6,background:"rgba(124,58,237,0.08)",border:"1px solid rgba(124,58,237,0.15)",color:"#C4B5FD",cursor:"pointer"}}>{q.ic} {q.lb}</span>)}
              </div>
            </P>

            <AIQ title="AI 법령 해석" placeholder="예: 영구보존 기록물 이관 시 주의사항은?" systemPrompt="한국 공공기록물 관리에 관한 법률 전문가입니다. 공공기록물법, 시행령, 시행규칙을 기반으로 관련 법조문을 인용하여 3~5문장으로 답하세요." contextFn={()=>"등록법령 "+LAWS.length+"건"}/>

            <NavLinks current="laws" />
          </div>
        )}
        {tab === "disposal" && (
          <div style={S.col}>
            <div style={{display:"grid",gridTemplateColumns:gc("repeat(6,1fr)"),gap:6}}>
              {(()=>{
                const latest=DISPOSAL_DATA.annual[DISPOSAL_DATA.annual.length-1];
                const latestT=TRANSFER_DATA.annual[TRANSFER_DATA.annual.length-1];
                return [{l:"평가 대상",v:fm(latest.evaluated),u:"건",c:"#3B82F6"},{l:"폐기 처리",v:fm(latest.disposed),u:"건",c:"#EF4444"},{l:"폐기율",v:latest.rate,u:"%",c:"#F59E0B"},{l:"심의회 개최",v:latest.meetings,u:"회",c:"#7C3AED"},{l:"이관 총량",v:fm(latestT.total),u:"건",c:"#10B981"},{l:"이관 적시율",v:latestT.rate,u:"%",c:"#0891B2"}].map((s,i)=>(
                  <P key={i} style={{textAlign:"center",padding:8}}><div style={S.f7}>{s.l} (2024)</div><div style={{fontSize:16,fontWeight:800,color:s.c}}>{s.v}<span style={{fontSize:7}}>{s.u}</span></div></P>
                ));
              })()}
            </div>
            <P ac="#EF4444">
              <div style={{fontSize:12,fontWeight:600,color:"#FCA5A5",marginBottom:10}}>🗑️ 연도별 평가폐기 현황</div>
              <div style={{display:"flex",gap:4,marginBottom:8}}>
                {DISPOSAL_DATA.annual.map(d=>(
                  <div key={d.year} style={{flex:1,textAlign:"center",padding:6,borderRadius:6,background:T.panelBg}}>
                    <div style={{fontSize:9,fontWeight:700,color:"#FCA5A5"}}>{d.year}</div>
                    <div style={{fontSize:7,color:"#4B5563",marginBottom:3}}>평가 {fm(d.evaluated)}건</div>
                    <Bar v={d.rate} c="#EF4444" h={6}/>
                    <div style={{display:"flex",justifyContent:"space-between",marginTop:3}}>
                      <span style={{fontSize:7,color:"#EF4444"}}>폐기 {fm(d.disposed)}</span>
                      <span style={{fontSize:7,color:"#10B981"}}>보류 {fm(d.retained)}</span>
                    </div>
                    <div style={{fontSize:7,color:"#F59E0B"}}>재책정 {fm(d.reclassified)}</div>
                    <div style={{fontSize:8,fontWeight:700,color:"#FCA5A5",marginTop:2}}>{d.rate}%</div>
                    <div style={{fontSize:7,color:"#7C3AED"}}>심의 {d.meetings}회</div>
                  </div>
                ))}
              </div>
            </P>
            <P ac="#F59E0B">
              <div style={{fontSize:12,fontWeight:600,color:"#FCD34D",marginBottom:10}}>📊 기관유형별 평가폐기 현황 (2024)</div>
              {DISPOSAL_DATA.byType.map(t=>(
                <div key={t.type} style={S.row6}>
                  <span style={{width:70,fontSize:9,fontWeight:600,color:(T.id==="light")?"#475569":T.text}}>{t.type}</span>
                  <div style={{flex:1}}><Bar v={t.rate} c={t.rate>=76?"#10B981":t.rate>=72?"#F59E0B":"#EF4444"} ht={5} /></div>
                  <span style={{fontSize:10,fontWeight:700,color:T.text,width:35}}>{t.rate}%</span>
                  <span style={{fontSize:8,color:"#4B5563",width:50}}>평가{fm(t.evaluated)}</span>
                  <span style={{fontSize:8,color:"#EF4444",width:50}}>폐기{fm(t.disposed)}</span>
                  <span style={{fontSize:8,color:"#7C3AED",width:30}}>심의{t.meetings}회</span>
                </div>
              ))}
            </P>
            <P ac="#7C3AED">
              <div style={{fontSize:12,fontWeight:600,color:"#C4B5FD",marginBottom:10}}>⚖️ 기록물평가심의회 개최·결과 현황</div>
              <div style={{fontSize:8,color:T.textSub,marginBottom:8}}>법적 근거: 공공기록물법 제27조의2 (기록물평가심의회), 시행령 제33조~제35조</div>
              {DISPOSAL_DATA.committees.map((c,ci)=>{
                const inst=fI(c.inst); const tp=inst?ORG_TYPES[inst.type]:null;
                return (
                  <div key={ci} style={{padding:"6px 8px",marginBottom:4,borderRadius:6,background:c.status==="완료"?"rgba(16,185,129,0.04)":"rgba(245,158,11,0.04)",border:"1px solid "+(c.status==="완료"?"rgba(16,185,129,0.1)":"rgba(245,158,11,0.1)")}}>
                    <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:3}}>
                      <B c={c.status==="완료"?"#10B981":"#F59E0B"}>{c.status}</B>
                      {inst && <span onClick={()=>goInst(inst)} style={{fontSize:8,padding:"1px 5px",borderRadius:4,background:tp?.color+"12",color:tp?.color,cursor:"pointer"}}>{tp?.icon} {inst.name}</span>}
                      <span style={{fontSize:10,fontWeight:600,color:(T.id==="light")?"#475569":T.text,flex:1}}>{c.name}</span>
                      <span style={{fontSize:8,color:"#4B5563"}}>{c.date}</span>
                    </div>
                    <div style={{display:"flex",gap:6,fontSize:8,color:T.textSub}}>
                      <span>안건 {c.agenda}건</span>
                      <span style={{color:c.status==="완료"?"#10B981":"#F59E0B"}}>{c.result}</span>
                    </div>
                  </div>
                );
              })}
            </P>
            <P ac="#10B981">
              <div style={{fontSize:12,fontWeight:600,color:"#6EE7B7",marginBottom:10}}>📦 연도별 기록물 이관 현황</div>
              <div style={{fontSize:8,color:T.textSub,marginBottom:8}}>법적 근거: 공공기록물법 제19조의2, 시행령 제40조 (기록관의 소관 기록물 이관)</div>
              <div style={{display:"flex",gap:4,marginBottom:8}}>
                {TRANSFER_DATA.annual.map(d=>{
                  const ePct=Math.round(d.electronic/d.total*100);
                  return (
                    <div key={d.year} style={{flex:1,textAlign:"center",padding:6,borderRadius:6,background:T.panelBg}}>
                      <div style={{fontSize:9,fontWeight:700,color:"#6EE7B7"}}>{d.year}</div>
                      <div style={{fontSize:14,fontWeight:800,color:T.text}}>{fm(d.total)}</div>
                      <div style={S.f7}>총 이관 건</div>
                      <div style={{display:"flex",height:6,borderRadius:3,overflow:"hidden",marginTop:4,background:T.card}}>
                        <div style={{width:ePct+"%",background:"#0891B2"}}/>
                        <div style={{width:(100-ePct)+"%",background:"#F59E0B"}}/>
                      </div>
                      <div style={{display:"flex",justifyContent:"space-between",marginTop:2}}>
                        <span style={{fontSize:6,color:"#0891B2"}}>전자 {ePct}%</span>
                        <span style={{fontSize:6,color:"#F59E0B"}}>비전자 {100-ePct}%</span>
                      </div>
                      <div style={{fontSize:8,fontWeight:700,color:d.rate>=90?"#10B981":"#F59E0B",marginTop:2}}>적시 {d.rate}%</div>
                      <div style={S.f7}>{d.orgs}개 기관</div>
                    </div>
                  );
                })}
              </div>
            </P>
            <P ac="#0891B2">
              <div style={{fontSize:12,fontWeight:600,color:"#67E8F9",marginBottom:10}}>🏛️ 영구기록물관리기관별 이관 수령 현황 (2024)</div>
              {TRANSFER_DATA.byDestination.map(d=>{
                const inst=INSTITUTIONS.find(i=>d.dest.includes(i.name.substring(0,3)));
                return (
                <div key={d.dest} style={S.row4}>
                  <span style={{width:110,fontSize:9,fontWeight:600,color:inst?"#67E8F9":"#CBD5E1",cursor:inst?"pointer":"default"}} onClick={()=>{if(inst)goInst(inst);}}>{d.dest}{inst?" →":""}</span>
                  <div style={{flex:1}}><Bar v={d.pct} c="#0891B2" h={5}/></div>
                  <span style={{fontSize:10,fontWeight:700,color:"#67E8F9",width:50,textAlign:"right"}}>{fm(d.volume)}건</span>
                  <span style={{fontSize:8,color:"#4B5563",width:25}}>{d.orgs}개</span>
                </div>
              );})}
            </P>
            <RL items={[{ic:"📚",lb:"법령DB",t:"laws"},{ic:"⏰",lb:"마감관리",t:"deadline"},{ic:"📦",lb:"소장품",t:"collection"},{ic:"📑",lb:"보고서",t:"report"}]} c="#0891B2" setTab={setTab} />

            <AIQ title="AI 폐기 가이드" placeholder="예: 보존기간 30년 기록물의 폐기 판단 기준은?" systemPrompt="한국 기록물 평가폐기 전문가입니다. 보존/폐기 판단 기준과 관련 법령을 3~5문장으로 안내하세요." contextFn={()=>"기관 "+INSTITUTIONS.length+"개"}/>
            <NavLinks current="disposal" />
          </div>
        )}
        {tab === "eduMgmt" && (
          <div style={S.col}>
            <div style={{display:"grid",gridTemplateColumns:gc("repeat(5,1fr)"),gap:6}}>
              {(()=>{
                const totalEnrolled=EDU_COURSES.reduce((s,c)=>s+c.enrolled,0);
                const totalCapacity=EDU_COURSES.reduce((s,c)=>s+c.capacity,0);
                const avgSat=(EDU_COURSES.reduce((s,c)=>s+c.satisfaction,0)/EDU_COURSES.length).toFixed(1);
                const avgComp=Math.round(EDU_COURSES.reduce((s,c)=>s+c.completion,0)/EDU_COURSES.length);
                const totalProg=Object.values(EDU_PROGRAMS_BY_TYPE).reduce((s,t)=>s+t.programs.length,0);
                return [{l:"국내 과정",v:EDU_COURSES.length+totalProg,u:"개",c:"#3B82F6"},{l:"해외 과정",v:INTL_PROGRAMS.length,u:"개",c:"#8B5CF6"},{l:"온라인 플랫폼",v:ONLINE_PLATFORMS.length,u:"개",c:"#EC4899"},{l:"평균 만족도",v:avgSat,u:"/5",c:"#F59E0B"},{l:"평균 수료율",v:avgComp,u:"%",c:"#10B981"}].map((s,i)=>(
                  <P key={i} style={{textAlign:"center",padding:8}}><div style={S.f7}>{s.l}</div><div style={{fontSize:18,fontWeight:800,color:s.c}}>{s.v}<span style={{fontSize:8}}>{s.u}</span></div></P>
                ));
              })()}
            </div>
            <div style={S.wrap}>
              {[{v:"overview",l:"📊 교육 현황"},{v:"courses",l:"📚 핵심과정 상세"},{v:"byType",l:"🏛️ 기관유형별 교육"},{v:"intl",l:"🌐 해외 교육프로그램"},{v:"platforms",l:"💻 온라인 플랫폼"},{v:"instructors",l:"👨‍🏫 교육운영기관"},{v:"roadmap",l:"🗺️ 학습 로드맵"},{v:"eduRank",l:"🏅 교육 랭킹"}].map(s=>
                <button key={s.v} onClick={()=>setEduView(s.v)} style={{padding:"5px 12px",borderRadius:14,border:"1px solid "+(eduView===s.v?"#7C3AED":"#1E293B"),background:eduView===s.v?"#7C3AED12":"transparent",color:eduView===s.v?"#C4B5FD":"#475569",cursor:"pointer",fontSize:10,fontWeight:eduView===s.v?700:400}}>{s.l}</button>
              )}
            </div>
            {eduView==="overview" && (
              <>
                <P ac="#7C3AED">
                  <div style={{fontSize:12,fontWeight:600,color:"#C4B5FD",marginBottom:10}}>📊 레벨별 교육 현황</div>
                  {["기본","심화","전문"].map(level=>{
                    const courses=EDU_COURSES.filter(c=>c.level===level);
                    const enrolled=courses.reduce((s,c)=>s+c.enrolled,0);
                    const capacity=courses.reduce((s,c)=>s+c.capacity,0);
                    const colors={기본:"#10B981",심화:"#3B82F6",전문:"#F59E0B"};
                    return (
                      <div key={level} style={{display:"flex",alignItems:"center",gap:8,marginBottom:8,padding:"6px 8px",borderRadius:6,background:T.panelBg}}>
                        <B c={colors[level]}>{level}</B>
                        <span style={{fontSize:10,fontWeight:600,color:(T.id==="light")?"#475569":T.text,flex:1}}>{courses.length}개 과정</span>
                        <div style={{width:100}}><Bar v={Math.round(enrolled/capacity*100)} c={colors[level]} ht={5} /></div>
                        <span style={S.f9a}>{enrolled}/{capacity}명</span>
                      </div>
                    );
                  })}
                </P>
                <P ac="#F59E0B">
                  <div style={{fontSize:12,fontWeight:600,color:"#FCD34D",marginBottom:10}}>📅 교육 일정 타임라인</div>
                  {EDU_COURSES.sort((a,b)=>(a.period||"").localeCompare(b.period)).map(c=>{
                    const colors={기본:"#10B981",심화:"#3B82F6",전문:"#F59E0B"};
                    const fillRate=Math.round(c.enrolled/c.capacity*100);
                    return (
                      <div key={c.id} style={{display:"flex",alignItems:"center",gap:6,marginBottom:6,padding:"4px 6px",borderRadius:5,background:T.panelBg}}>
                        <B c={colors[c.level]}>{c.level}</B>
                        <span style={{fontSize:10,fontWeight:600,color:(T.id==="light")?"#475569":T.text,flex:1}}>{c.name}</span>
                        <span style={{fontSize:8,color:"#4B5563"}}>{c.period}</span>
                        <span style={{fontSize:9,fontWeight:700,color:fillRate>=90?"#EF4444":fillRate>=70?"#F59E0B":"#10B981"}}>{fillRate}%</span>
                      </div>
                    );
                  })}
                </P>
              </>
            )}
            {eduView==="courses" && (()=>{
              const months=["3월","4월","5월","6월","7월","8월","9월"];
              const monthCourses={};
              EDU_COURSES.forEach(c=>{const m=c.period&&c.period.match(/-(\d{2})-/);if(m){const mo=parseInt(m[1])+"월";if(!monthCourses[mo])monthCourses[mo]=[];monthCourses[mo].push(c);}});
              const colors={기본:"#10B981",심화:"#3B82F6",전문:"#F59E0B"};
              return <P ac="#7C3AED">
                <div style={{fontSize:13,fontWeight:700,color:T.accentSub,marginBottom:4}}>📅 2025 연간 교육 일정</div>
                <div style={{fontSize:9,color:T.textMuted,marginBottom:12}}>전체 {EDU_COURSES.length}개 과정 · 월별 개설 현황</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(7,1fr)"),gap:6}}>
                  {months.map(mo=>{const cs=monthCourses[mo]||[];return <div key={mo} style={{textAlign:"center"}}>
                    <div style={{fontSize:10,fontWeight:700,color:T.textSub,marginBottom:6}}>{mo}</div>
                    <div style={{display:"flex",flexDirection:"column",gap:3,minHeight:40}}>
                      {cs.map(c=><div key={c.id} title={c.name} style={{padding:"5px 4px",borderRadius:5,background:colors[c.level]+"22",border:"1px solid "+colors[c.level]+"44",cursor:"default"}}>
                        <div style={{fontSize:7,color:colors[c.level],fontWeight:700,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{c.name.replace(/과정$/,"").substring(0,7)}</div>
                      </div>)}
                      {cs.length===0&&<div style={{fontSize:7,color:T.textDim,padding:"5px 0"}}>—</div>}
                    </div>
                  </div>;})}
                </div>
                <div style={{display:"flex",gap:12,justifyContent:"center",marginTop:10}}>
                  {Object.entries(colors).map(([lv,c])=><span key={lv} style={{fontSize:8,color:T.textMuted,display:"flex",alignItems:"center",gap:3}}><span style={{width:8,height:8,borderRadius:2,background:c,display:"inline-block"}}/>{lv}</span>)}
                </div>
              </P>;
            })()}
            {eduView==="courses" && EDU_COURSES.map(c=>{
              const colors={기본:"#10B981",심화:"#3B82F6",전문:"#F59E0B"};
              const fillRate=Math.round(c.enrolled/c.capacity*100);
              return (
                <P key={c.id} ac={colors[c.level]}>
                  <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:8}}>
                    <B c={colors[c.level]}>{c.level}</B>
                    <B c="#4B5563">{c.hours}시간</B>
                    <B c="#0891B2">{c.format}</B>
                    <span style={{fontSize:13,fontWeight:700,color:T.text,flex:1}}>{c.name}</span>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:8,marginBottom:8}}>
                    <div>
                      <div style={{fontSize:9,color:T.textMuted,marginBottom:2}}>📅 {c.period}</div>
                      <div style={{fontSize:9,color:T.textMuted,marginBottom:2}}>🎯 대상: {c.target}</div>
                      <div style={{fontSize:9,color:T.textMuted}}>👨‍🏫 {c.instructor}</div>
                    </div>
                    <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:4}}>
                      <div style={{textAlign:"center",padding:4,borderRadius:4,background:T.panelBg}}>
                        <div style={S.f7}>수강</div>
                        <div style={{fontSize:14,fontWeight:800,color:fillRate>=90?"#EF4444":"#10B981"}}>{c.enrolled}/{c.capacity}</div>
                      </div>
                      <div style={{textAlign:"center",padding:4,borderRadius:4,background:T.panelBg}}>
                        <div style={S.f7}>만족도</div>
                        <div style={{fontSize:14,fontWeight:800,color:"#F59E0B"}}>⭐ {c.satisfaction}</div>
                      </div>
                    </div>
                  </div>
                  <div style={{fontSize:9,fontWeight:600,color:T.accentSub,marginBottom:4}}>📚 교육 모듈</div>
                  <div style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:6}}>
                    {c.modules.map((m,mi)=><span key={mi} style={{fontSize:8,padding:"2px 6px",borderRadius:6,background:T.card,color:T.textSub}}>{mi+1}. {m}</span>)}
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <span style={{fontSize:8,color:"#4B5563"}}>수료율</span>
                    <div style={{flex:1}}><Bar v={c.completion} c={colors[c.level]} ht={4} /></div>
                    <span style={{fontSize:10,fontWeight:700,color:colors[c.level]}}>{c.completion}%</span>
                  </div>
                </P>
              );
            })}
            {eduView==="instructors" && (
              <P ac="#0891B2">
                <div style={{fontSize:12,fontWeight:600,color:"#67E8F9",marginBottom:10}}>👨‍🏫 교육 운영기관 현황</div>
                {(()=>{
                  const instMap={};
                  EDU_COURSES.forEach(c=>{
                    const parts=c.instructor.split("·");
                    parts.forEach(p=>{
                      const name=p.trim();
                      if(!instMap[name])instMap[name]={courses:0,enrolled:0,hours:0};
                      instMap[name].courses++;
                      instMap[name].enrolled+=c.enrolled;
                      instMap[name].hours+=c.hours;
                    });
                  });
                  return Object.entries(instMap).sort((a,b)=>b[1].courses-a[1].courses).map(([name,data])=>(
                    <div key={name} style={{display:"flex",alignItems:"center",gap:8,padding:"6px 8px",marginBottom:4,borderRadius:6,background:T.panelBg}}>
                      <span style={{fontSize:11,fontWeight:700,color:(T.id==="light")?"#475569":T.text,flex:1}}>{name}</span>
                      <B c="#3B82F6">{data.courses}개 과정</B>
                      <span style={S.f9a}>{data.enrolled}명 · {data.hours}시간</span>
                    </div>
                  ));
                })()}
              </P>
            )}
            {eduView==="byType" && <>
              <P ac="#6366F1">
                <div style={{fontSize:13,fontWeight:700,color:"#A5B4FC",marginBottom:4}}>🏛️ 기관 유형별 교육 프로그램 체계</div>
                <div style={{fontSize:9,color:T.textMuted,marginBottom:10}}>모든 기관 유형에서 운영하는 교육을 체계적으로 분류하였습니다. 기관 유형을 클릭하면 상세 과정을 확인할 수 있습니다.</div>
              </P>
              {Object.entries(EDU_PROGRAMS_BY_TYPE).map(([typeKey,typeData])=>{
                const orgType=ORG_TYPES[typeKey];
                return <P key={typeKey} ac={orgType?.color||"#64748B"}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                    <span style={{fontSize:20}}>{orgType?.icon||"🏢"}</span>
                    <div style={{flex:1}}>
                      <div style={{fontSize:12,fontWeight:700,color:orgType?.color||"#E2E8F0"}}>{typeData.label}</div>
                      <div style={{fontSize:9,color:T.textMuted}}>{typeData.programs.length}개 교육과정</div>
                    </div>
                    <div style={{textAlign:"center",padding:"4px 12px",borderRadius:8,background:(orgType?.color||"#333")+"12"}}>
                      <div style={{fontSize:16,fontWeight:800,color:orgType?.color||"#E2E8F0"}}>{typeData.programs.length}</div>
                      <div style={{fontSize:7,color:T.textMuted}}>과정</div>
                    </div>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:gc("repeat(2,1fr)"),gap:6}}>
                    {typeData.programs.map((p,i)=>{
                      const lvC={기본:"#10B981",심화:"#3B82F6",전문:"#F59E0B"}[p.level]||"#94A3B8";
                      return <div key={i} style={{padding:8,borderRadius:8,background:T.panelBg,border:"1px solid "+T.cardBorder}}>
                        <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:4}}>
                          <B c={lvC}>{p.level}</B>
                          <span style={{fontSize:10,fontWeight:600,color:T.text}}>{p.name}</span>
                        </div>
                        <div style={{fontSize:8,color:T.textSub,lineHeight:1.5,marginBottom:4}}>{p.desc}</div>
                        <div style={{display:"flex",gap:6,fontSize:8,color:T.textMuted}}>
                          <span>🏫 {p.org}</span>
                          <span>⏱️ {p.hours}h</span>
                          <span>🎯 {p.target}</span>
                          <span>📋 {p.format}</span>
                        </div>
                      </div>;
                    })}
                  </div>
                </P>;
              })}
              <P ac="#F59E0B">
                <div style={{fontSize:12,fontWeight:700,color:"#FCD34D",marginBottom:8}}>📊 교육 분류 체계 종합</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(3,1fr)"),gap:8}}>
                  {(()=>{
                    const cats={};
                    Object.values(EDU_PROGRAMS_BY_TYPE).forEach(t=>t.programs.forEach(p=>{
                      const key=p.level;if(!cats[key])cats[key]=0;cats[key]++;
                    }));
                    EDU_COURSES.forEach(c=>{const key=c.level;if(!cats[key])cats[key]=0;cats[key]++;});
                    return [
                      {l:"🔰 기본",cnt:cats["기본"]||0,c:"#10B981",d:"입문자·신규 담당자를 위한 기초 역량 교육"},
                      {l:"📘 심화",cnt:cats["심화"]||0,c:"#3B82F6",d:"실무 경험자의 전문 역량 강화 교육"},
                      {l:"🎯 전문",cnt:cats["전문"]||0,c:"#F59E0B",d:"관리자·전문가 대상 고급 과정"}].map((s,i)=><div key={i} style={{padding:10,borderRadius:8,background:s.c+"08",border:"1px solid "+s.c+"20",textAlign:"center"}}>
                      <div style={{fontSize:24,fontWeight:900,color:s.c}}>{s.cnt}</div>
                      <div style={{fontSize:10,fontWeight:700,color:s.c,marginTop:2}}>{s.l}</div>
                      <div style={{fontSize:8,color:T.textMuted,marginTop:2}}>{s.d}</div>
                    </div>);
                  })()}
                </div>
              </P>
            </>}
            {eduView==="intl" && <>
              <P ac="#8B5CF6">
                <div style={{fontSize:13,fontWeight:700,color:"#C4B5FD",marginBottom:4}}>🌐 해외 기관 교육 프로그램</div>
                <div style={{fontSize:9,color:T.textMuted,marginBottom:10}}>세계 주요 기록관리 기관·학회에서 제공하는 교육 프로그램입니다. 국제 표준과 선진 기법을 학습할 수 있습니다.</div>
              </P>
              <div style={{display:"grid",gridTemplateColumns:gc("repeat(2,1fr)"),gap:8}}>
                {INTL_PROGRAMS.map((p,i)=>{
                  const catC={디지털보존:"#0EA5E9",기록관리:"#10B981",국제표준:"#F59E0B",전문가양성:"#8B5CF6",디지털:"#0891B2",전자기록:"#3B82F6",유산보존:"#DC2626",연구:"#6366F1",학위과정:"#7C3AED"}[p.category]||"#94A3B8";
                  return <P key={i} ac={catC}>
                    <div style={S.row6}>
                      <span style={{fontSize:16}}>{p.country.slice(0,2)}</span>
                      <div style={{flex:1}}>
                        <div style={S.f11w}>{p.name}</div>
                        <div style={S.f8}>{p.org} · {p.country.slice(2)}</div>
                      </div>
                      <B c={catC}>{p.category}</B>
                    </div>
                    <div style={{fontSize:9,color:T.textSub,lineHeight:1.6,marginBottom:6}}>{p.desc}</div>
                    <div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}>
                      <span style={S.f8}>📋 {typeof p.level==="string"?p.level:""}</span>
                      <span style={S.f8}>⏱️ {p.hours}{typeof p.hours==="number"?"h":""}</span>
                      <span style={S.f8}>📍 {p.format}</span>
                      <a href={p.url} target="_blank" rel="noopener" style={{marginLeft:"auto",fontSize:8,padding:"3px 8px",borderRadius:6,background:catC+"12",color:catC,textDecoration:"none",border:"1px solid "+catC+"25"}}>🔗 사이트 방문</a>
                    </div>
                  </P>;
                })}
              </div>
            </>}
            {eduView==="platforms" && <>
              <P ac="#EC4899">
                <div style={{fontSize:13,fontWeight:700,color:"#F9A8D4",marginBottom:4}}>💻 국내외 온라인 교육 플랫폼</div>
                <div style={{fontSize:9,color:T.textMuted,marginBottom:6}}>기록관리 관련 과정을 수강할 수 있는 주요 온라인 교육 플랫폼입니다.</div>
              </P>
              {ONLINE_PLATFORMS.map((pl,i)=>{
                const isKR=pl.lang.includes("한국어")&&!pl.lang.includes("영어");
                return <P key={i} ac={isKR?"#3B82F6":"#8B5CF6"}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                    <span style={{fontSize:24}}>{pl.icon}</span>
                    <div style={{flex:1}}>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <span style={{fontSize:14,fontWeight:800,color:T.text}}>{pl.name}</span>
                        {isKR && <B c="#3B82F6">🇰🇷 국내</B>}
                        {!isKR && <B c="#8B5CF6">🌐 해외</B>}
                      </div>
                      <div style={{fontSize:9,color:T.textSub,marginTop:2}}>{pl.desc}</div>
                    </div>
                    <a href={pl.url} target="_blank" rel="noopener" style={{fontSize:9,padding:"5px 12px",borderRadius:8,background:"rgba(59,130,246,0.1)",color:T.accentSub,textDecoration:"none",border:"1px solid rgba(59,130,246,0.2)",fontWeight:600}}>방문 →</a>
                  </div>
                  <div style={{display:"flex",gap:4,marginBottom:6,fontSize:8}}>
                    <span style={{padding:"2px 8px",borderRadius:6,background:T.panelBg,color:T.textSub}}>🌐 {pl.lang}</span>
                    <span style={{padding:"2px 8px",borderRadius:6,background:T.panelBg,color:T.textSub}}>💰 {pl.price}</span>
                  </div>
                  <div style={{fontSize:9,fontWeight:600,color:T.accentSub,marginBottom:4}}>📚 추천 과정</div>
                  <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>
                    {pl.courses.map((c,ci)=><span key={ci} style={{fontSize:8,padding:"3px 8px",borderRadius:6,background:T.card,color:(T.id==="light")?"#475569":T.text,border:"1px solid "+T.cardBorder}}>{c}</span>)}
                  </div>
                </P>;
              })}
            </>}
            {eduView==="roadmap" && <>
              <P ac="#10B981">
                <div style={{fontSize:13,fontWeight:700,color:"#6EE7B7",marginBottom:4}}>🗺️ 기록관리 전문가 학습 로드맵</div>
                <div style={{fontSize:9,color:T.textMuted,marginBottom:10}}>단계별 추천 학습 경로입니다. 현재 수준에 맞는 단계부터 시작하세요.</div>
              </P>
              {[
                {stage:"1단계",title:"입문 Foundation",period:"0~6개월",color:"#10B981",icon:"🌱",
                  items:[
                    {type:"국내",name:"기록관리 기본과정 (국가기록원)",action:"수강"},
                    {type:"국내",name:"K-MOOC 기록관리학 개론",action:"수강"},
                    {type:"국내",name:"KOCW 기록관리학 개론 (명지대)",action:"수강"},
                    {type:"해외",name:"Udemy: Records Management Fundamentals",action:"수강"},
                    {type:"자격",name:"기록물관리 전문요원 시험 준비 시작",action:"준비"}]},
                {stage:"2단계",title:"실무 Practitioner",period:"6개월~2년",color:"#3B82F6",icon:"📘",
                  items:[
                    {type:"국내",name:"AI 기록분류 전문과정 (국가기록원·KISTI)",action:"수강"},
                    {type:"국내",name:"RMS 운영 실무",action:"수강"},
                    {type:"국내",name:"시민 아키비스트 양성과정 (멘토링)",action:"참여"},
                    {type:"해외",name:"SAA Continuing Education 과정",action:"수강"},
                    {type:"해외",name:"Coursera: Metadata for Digital Collections",action:"수강"},
                    {type:"실무",name:"소속 기관 기록물 이관·평가 실무 경험",action:"수행"}]},
                {stage:"3단계",title:"전문가 Expert",period:"2~5년",color:"#F59E0B",icon:"🎯",
                  items:[
                    {type:"국내",name:"보존과학 실무과정 (국가기록원)",action:"수강"},
                    {type:"국내",name:"디지털 아카이브 구축과정",action:"수강"},
                    {type:"해외",name:"DPC Digital Preservation Training",action:"수강"},
                    {type:"해외",name:"ICA Training Programme",action:"수강"},
                    {type:"해외",name:"TNA Digital Skills Programme",action:"수강"},
                    {type:"학술",name:"학술연구 논문 투고 (기록학연구 등)",action:"투고"}]},
                {stage:"4단계",title:"리더 Leader",period:"5년+",color:"#8B5CF6",icon:"🏆",
                  items:[
                    {type:"국내",name:"기관장·관리자 리더십 과정",action:"수강"},
                    {type:"해외",name:"해외 기록관리 벤치마킹 연수",action:"참여"},
                    {type:"해외",name:"UNESCO Memory of the World Training",action:"참여"},
                    {type:"해외",name:"InterPARES Trust AI 연구 프로그램",action:"참여"},
                    {type:"학위",name:"기록관리학 박사과정 / 해외 석사 (던디대 등)",action:"진학"},
                    {type:"기여",name:"후배 멘토링, 정책 자문, 국제 교류",action:"기여"}]}].map((s,si)=><P key={si} ac={s.color}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                  <div style={{width:36,height:36,borderRadius:10,background:s.color+"15",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>{s.icon}</div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:12,fontWeight:800,color:s.color}}>{s.stage}: {s.title}</div>
                    <div style={{fontSize:9,color:T.textMuted}}>추천 기간: {s.period}</div>
                  </div>
                  <div style={{textAlign:"center",padding:"4px 12px",borderRadius:8,background:s.color+"12"}}>
                    <div style={{fontSize:14,fontWeight:800,color:s.color}}>{s.items.length}</div>
                    <div style={{fontSize:7,color:T.textMuted}}>활동</div>
                  </div>
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:4}}>
                  {s.items.map((item,ii)=>{
                    const tc={국내:"#3B82F6",해외:"#8B5CF6",자격:"#F59E0B",실무:"#10B981",학술:"#0891B2",학위:"#7C3AED",기여:"#EC4899"}[item.type]||"#64748B";
                    return <div key={ii} style={{display:"flex",alignItems:"center",gap:6,padding:"5px 8px",borderRadius:6,background:T.panelBg}}>
                      <span style={{fontSize:7,padding:"2px 6px",borderRadius:6,background:tc+"15",color:tc,fontWeight:700}}>{item.type}</span>
                      <span style={{fontSize:9,color:(T.id==="light")?"#475569":T.text,flex:1}}>{item.name}</span>
                      <span style={{fontSize:8,color:s.color,fontWeight:600}}>{item.action}</span>
                    </div>;
                  })}
                </div>
              </P>)}
              <P ac="#C9A96E">
                <div style={{fontSize:12,fontWeight:700,color:"#C9A96E",marginBottom:8}}>📊 교육 자원 총괄</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:8}}>
                  {[
                    {l:"국내 핵심과정",v:EDU_COURSES.length,c:"#3B82F6",ic:"🇰🇷"},
                    {l:"기관유형별 과정",v:Object.values(EDU_PROGRAMS_BY_TYPE).reduce((s,t)=>s+t.programs.length,0),c:"#6366F1",ic:"🏛️"},
                    {l:"해외 프로그램",v:INTL_PROGRAMS.length,c:"#8B5CF6",ic:"🌐"},
                    {l:"온라인 플랫폼",v:ONLINE_PLATFORMS.length,c:"#EC4899",ic:"💻"}].map((s,i)=><div key={i} style={{textAlign:"center",padding:10,borderRadius:10,background:s.c+"08",border:"1px solid "+s.c+"20"}}>
                    <div style={{fontSize:18,marginBottom:2}}>{s.ic}</div>
                    <div style={{fontSize:20,fontWeight:900,color:s.c}}>{s.v}</div>
                    <div style={S.f8}>{s.l}</div>
                  </div>)}
                </div>
              </P>
            </>}
            {eduView==="eduRank" && (()=>{
              const courseRank=[...EDU_COURSES].map(c=>({...c,fillRate:Math.round(c.enrolled/c.capacity*100),score:Math.round(c.satisfaction*20+c.completion*0.3+(c.enrolled/c.capacity*100)*0.2)})).sort((a,b)=>b.score-a.score);
              const TOP_LEARNERS=[
                {name:"김기록",org:"국가기록원",dept:"보존과학과",courses:12,hours:284,avgScore:96,badges:["🏆 학습왕","📜 보존전문가","🌐 해외연수"],specialty:"보존과학"},
                {name:"이아카",org:"서울기록원",dept:"기록서비스과",courses:11,hours:256,avgScore:94,badges:["🥈 우수자","💻 디지털전문가"],specialty:"디지털 아카이브"},
                {name:"박보존",org:"경상남도기록원",dept:"기록관리과",courses:10,hours:240,avgScore:93,badges:["🥉 우수자","🏛️ 지역기록"],specialty:"지역기록화"},
                {name:"정디지",org:"국가기록원",dept:"디지털기록과",courses:9,hours:218,avgScore:91,badges:["🤖 AI 전문가"],specialty:"AI 기록분류"},
                {name:"최전문",org:"국회기록보존소",dept:"기록관리과",courses:9,hours:210,avgScore:90,badges:["📜 의정기록"],specialty:"의정기록"},
                {name:"한교육",org:"경기도교육정보기록원",dept:"기록관리팀",courses:8,hours:196,avgScore:89,badges:["🎒 교육기록"],specialty:"교육기록"},
                {name:"강시민",org:"증평기록관",dept:"기록문화팀",courses:8,hours:188,avgScore:88,badges:["🏆 iF Design"],specialty:"시민기록"},
                {name:"윤법제",org:"국가기록원",dept:"기록정책과",courses:7,hours:172,avgScore:87,badges:["⚖️ 정책전문가"],specialty:"기록정책"},
                {name:"임연구",org:"한국외대",dept:"정보기록학과",courses:7,hours:168,avgScore:92,badges:["📝 논문3편"],specialty:"기록학 연구"},
                {name:"송보안",org:"대통령기록관",dept:"기록관리과",courses:6,hours:156,avgScore:86,badges:["🔒 비밀기록"],specialty:"대통령기록"},
                {name:"조글로",org:"국가기록원",dept:"국제협력팀",courses:6,hours:148,avgScore:91,badges:["🌏 NARA연수"],specialty:"국제협력"},
                {name:"배아키",org:"서울기록원",dept:"수집기록과",courses:6,hours:142,avgScore:85,badges:["📦 수집전문가"],specialty:"기록 수집"},
                {name:"류디아",org:"충남교육청기록원",dept:"기록관리팀",courses:5,hours:128,avgScore:88,badges:["🎓 교육역사"],specialty:"교육역사"},
                {name:"오복원",org:"국가기록원",dept:"보존과학실",courses:5,hours:124,avgScore:90,badges:["🧪 복원기술"],specialty:"복원"},
                {name:"서전시",org:"독립기념관",dept:"전시교육부",courses:5,hours:116,avgScore:84,badges:["🎪 전시기획"],specialty:"전시기획"}];
              const orgEduMap={};
              EDU_COURSES.forEach(c=>{c.instructor.split("·").forEach(p=>{const nm=p.trim();if(!orgEduMap[nm])orgEduMap[nm]={courses:0,enrolled:0,hours:0,satT:0,compT:0};orgEduMap[nm].courses++;orgEduMap[nm].enrolled+=c.enrolled;orgEduMap[nm].hours+=c.hours;orgEduMap[nm].satT+=c.satisfaction;orgEduMap[nm].compT+=c.completion;});});
              Object.values(EDU_PROGRAMS_BY_TYPE).forEach(t=>t.programs.forEach(p=>{const nm=p.org.split("·")[0].trim();if(!orgEduMap[nm])orgEduMap[nm]={courses:0,enrolled:0,hours:0,satT:0,compT:0};orgEduMap[nm].courses++;orgEduMap[nm].hours+=p.hours;orgEduMap[nm].satT+=4.3;orgEduMap[nm].compT+=85;}));
              const orgRank=Object.entries(orgEduMap).map(([nm,d])=>({nm,...d,avgSat:(d.satT/d.courses).toFixed(1),avgComp:Math.round(d.compT/d.courses),score:Math.round(d.courses*15+(d.satT/d.courses)*18+d.compT/d.courses*0.2+d.enrolled*0.05)})).sort((a,b)=>b.score-a.score);
              const md=i=>i===0?"🥇":i===1?"🥈":i===2?"🥉":(i+1);
              const mB=i=>i<3?["rgba(255,215,0,0.06)","rgba(192,192,192,0.06)","rgba(205,127,50,0.06)"][i]:"rgba(0,0,0,0.1)";
              const mD=i=>i<3?["1px solid rgba(255,215,0,0.15)","1px solid rgba(192,192,192,0.12)","1px solid rgba(205,127,50,0.12)"][i]:"1px solid rgba(255,255,255,0.04)";
              return <>
                <P ac="#F59E0B">
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                    <div><div style={{fontSize:13,fontWeight:800,color:"#FCD34D"}}>🏅 인기 교육과정 랭킹</div><div style={S.f8}>만족도·수료율·수강률 종합점수</div></div>
                  </div>
                  {courseRank.map((c,i)=>{const lvC={기본:"#10B981",심화:"#3B82F6",전문:"#F59E0B"}[c.level];
                    return <div key={c.id} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",marginBottom:4,borderRadius:10,background:mB(i),border:mD(i)}}>
                      <div style={{width:26,height:26,borderRadius:"50%",background:i>=3?"#1E293B":"transparent",display:"flex",alignItems:"center",justifyContent:"center",fontSize:i<3?18:11,fontWeight:900,color:T.textMuted}}>{md(i)}</div>
                      <B c={lvC}>{c.level}</B>
                      <div style={{flex:1}}><div style={S.f11w}>{c.name}</div><div style={S.f8}>{c.instructor} · {c.hours}시간</div></div>
                      <div style={{display:"flex",gap:8}}>
                        <div style={{textAlign:"center"}}><div style={{fontSize:10,fontWeight:800,color:"#F59E0B"}}>⭐{c.satisfaction}</div><div style={{fontSize:6,color:T.textDim}}>만족도</div></div>
                        <div style={{textAlign:"center"}}><div style={{fontSize:10,fontWeight:800,color:"#10B981"}}>{c.completion}%</div><div style={{fontSize:6,color:T.textDim}}>수료율</div></div>
                        <div style={{textAlign:"center"}}><div style={{fontSize:10,fontWeight:800,color:c.fillRate>=90?"#EF4444":"#3B82F6"}}>{c.fillRate}%</div><div style={{fontSize:6,color:T.textDim}}>수강률</div></div>
                        <div style={{textAlign:"center",padding:"4px 10px",borderRadius:8,background:i<3?"rgba(255,215,0,0.08)":"rgba(0,0,0,0.15)"}}><div style={{fontSize:14,fontWeight:900,color:i<3?"#FFD700":"#94A3B8"}}>{c.score}</div><div style={{fontSize:6,color:T.textDim}}>종합</div></div>
                      </div>
                    </div>;})}
                </P>

                <P ac="#8B5CF6">
                  <div style={{marginBottom:10}}><div style={{fontSize:13,fontWeight:800,color:"#C4B5FD"}}>👑 우수 수강생 랭킹 TOP 15</div><div style={S.f8}>수강 과정 수·이수 시간·평균 성적 종합</div></div>
                  {TOP_LEARNERS.map((p,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",marginBottom:4,borderRadius:10,background:mB(i),border:mD(i)}}>
                    <div style={{width:26,height:26,borderRadius:"50%",background:i>=3?"#1E293B":"transparent",display:"flex",alignItems:"center",justifyContent:"center",fontSize:i<3?18:11,fontWeight:900,color:T.textMuted}}>{md(i)}</div>
                    <div style={{width:32,height:32,borderRadius:8,background:"linear-gradient(135deg,#4F46E5,#7C3AED)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:"#fff",fontWeight:800}}>{p.name.charAt(0)}</div>
                    <div style={{flex:1}}>
                      <div style={{display:"flex",alignItems:"center",gap:4}}><span style={S.f11w}>{p.name}</span><span style={S.f8}>({p.specialty})</span></div>
                      <div style={S.f8}>{p.org} · {p.dept}</div>
                      <div style={{display:"flex",gap:2,marginTop:2,flexWrap:"wrap"}}>{p.badges.map((b,bi)=><span key={bi} style={{fontSize:7,padding:"1px 5px",borderRadius:5,background:"rgba(139,92,246,0.08)",color:"#A78BFA",border:"1px solid rgba(139,92,246,0.12)"}}>{b}</span>)}</div>
                    </div>
                    <div style={{display:"flex",gap:6}}>
                      <div style={{textAlign:"center"}}><div style={{fontSize:12,fontWeight:800,color:"#3B82F6"}}>{p.courses}</div><div style={{fontSize:6,color:T.textDim}}>과정</div></div>
                      <div style={{textAlign:"center"}}><div style={{fontSize:12,fontWeight:800,color:"#0891B2"}}>{p.hours}</div><div style={{fontSize:6,color:T.textDim}}>시간</div></div>
                      <div style={{textAlign:"center"}}><div style={{fontSize:12,fontWeight:800,color:"#10B981"}}>{p.avgScore}</div><div style={{fontSize:6,color:T.textDim}}>평균</div></div>
                    </div>
                  </div>)}
                </P>

                <P ac="#0EA5E9">
                  <div style={{marginBottom:10}}><div style={{fontSize:13,fontWeight:800,color:"#7DD3FC"}}>🏛️ 교육기관 평가 랭킹</div><div style={S.f8}>운영 과정 수·만족도·수료율·수강생 종합</div></div>
                  {orgRank.map((o,i)=><div key={o.nm} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",marginBottom:4,borderRadius:10,background:mB(i),border:mD(i)}}>
                    <div style={{width:26,height:26,borderRadius:"50%",background:i>=3?"#1E293B":"transparent",display:"flex",alignItems:"center",justifyContent:"center",fontSize:i<3?18:11,fontWeight:900,color:T.textMuted}}>{md(i)}</div>
                    <div style={{flex:1}}><div style={S.f11w}>{o.nm}</div><div style={S.f8}>{o.courses}개 과정 · {o.enrolled>0?o.enrolled+"명 · ":""}총 {o.hours}시간</div></div>
                    <div style={{display:"flex",gap:6}}>
                      <div style={{textAlign:"center"}}><div style={{fontSize:10,fontWeight:800,color:"#F59E0B"}}>⭐{o.avgSat}</div><div style={{fontSize:6,color:T.textDim}}>만족도</div></div>
                      <div style={{textAlign:"center"}}><div style={{fontSize:10,fontWeight:800,color:"#10B981"}}>{o.avgComp}%</div><div style={{fontSize:6,color:T.textDim}}>수료율</div></div>
                      <div style={{textAlign:"center",padding:"4px 10px",borderRadius:8,background:i<3?"rgba(255,215,0,0.08)":"rgba(0,0,0,0.15)"}}><div style={{fontSize:14,fontWeight:900,color:i<3?"#FFD700":"#94A3B8"}}>{o.score}</div><div style={{fontSize:6,color:T.textDim}}>종합</div></div>
                    </div>
                  </div>)}
                </P>

                <P ac="#C9A96E">
                  <div style={{fontSize:12,fontWeight:700,color:"#C9A96E",marginBottom:8}}>📊 교육 랭킹 종합 인사이트</div>
                  <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:8}}>
                    {[{l:"🏅 최고 인기 과정",v:courseRank[0]?.name,sub:"종합 "+courseRank[0]?.score+"점",c:"#FCD34D"},{l:"👑 학습왕",v:TOP_LEARNERS[0].name,sub:TOP_LEARNERS[0].courses+"과정·"+TOP_LEARNERS[0].hours+"h",c:"#C4B5FD"},{l:"🏛️ 최우수 교육기관",v:orgRank[0]?.nm,sub:"종합 "+orgRank[0]?.score+"점",c:"#7DD3FC"},{l:"⭐ 최고 만족도",v:[...EDU_COURSES].sort((a,b)=>b.satisfaction-a.satisfaction)[0]?.name,sub:"⭐"+[...EDU_COURSES].sort((a,b)=>b.satisfaction-a.satisfaction)[0]?.satisfaction+"/5",c:"#6EE7B7"}].map((s,i)=><div key={i} style={{padding:10,borderRadius:10,background:s.c+"08",border:"1px solid "+s.c+"20",textAlign:"center"}}>
                      <div style={S.f8}>{s.l}</div>
                      <div style={{fontSize:10,fontWeight:800,color:s.c,marginTop:4}}>{s.v}</div>
                      <div style={{fontSize:8,color:T.textSub,marginTop:2}}>{s.sub}</div>
                    </div>)}
                  </div>
                </P>
              </>;
            })()}

            <RL items={[{ic:"🎒",lb:"진학가이드",t:"academy"},{ic:"📝",lb:"학술연구",t:"research"},{ic:"🤖",lb:"에이전트",t:"agents"},{ic:"🎬",lb:"콘텐츠 스튜디오",t:"studio"}]} c="#EC4899" setTab={setTab} />
            <AIQ title="AI 교육 추천" placeholder="예: 신규 전문요원을 위한 학습 로드맵을 추천해줘" systemPrompt="한국 기록관리 교육훈련 전문가입니다. 기관유형별 맞춤 교육과정, 역량개발 로드맵, 교육 우선순위를 3~5문장으로 추천하세요." contextFn={()=>"평균 교육점수 "+globalStats.avgE+", "+INSTITUTIONS.length+"개 기관"}/>
            <NavLinks current="eduMgmt" />
          </div>
        )}

        {tab === "fieldtrip" && (
          <div style={S.col}>
            <P ac="#0EA5E9">
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                <div>
                  <div style={{fontSize:15,fontWeight:800,color:"#7DD3FC"}}>🧭 기록관리기관 견학 가이드</div>
                  <div style={{fontSize:9,color:"#4B5563",marginTop:2}}>최신 시설·전시·체험 프로그램을 갖춘 핫플레이스를 소개합니다</div>
                </div>
                <div style={{display:"flex",gap:2}}>
                  {[{v:"hotplace",l:"🔥 핫플레이스"},{v:"guide",l:"📋 견학 안내"},{v:"planner",l:"🗓️ 견학 플래너"}].map(s=>
                    <button key={s.v} onClick={()=>setFtView(s.v)} style={{padding:"5px 10px",borderRadius:14,border:"1px solid "+(ftView===s.v?"#0EA5E9":"#1E293B"),background:ftView===s.v?"#0EA5E912":"transparent",color:ftView===s.v?"#7DD3FC":"#334155",cursor:"pointer",fontSize:10,fontWeight:ftView===s.v?700:400}}>{s.l}</button>
                  )}
                </div>
              </div>
            </P>
            {ftView==="hotplace" && (()=>{

              const hotspots = [
                {id:"SMA",badge:"🏆 최초 지방기록원",since:2019,highlight:"시민참여형 기록문화 공간",features:["기록전시실","시민기록 체험","디지털아카이브 열람","기록보존 견학"],tourInfo:"매주 화~금, 사전예약제, 무료",bestFor:"기록관리 입문, 시민참여 사례",contact:"02-350-5600",addr:"서울 은평구 통일로 684 서울혁신파크",newBuilding:true,techNote:"2017년 건립, 친환경 기록물 전용 보존서고, 항온항습 자동제어, RFID 기록물 관리"},
                {id:"GNA",badge:"🥇 전국 최초 지방기록원",since:2018,highlight:"지역 기록문화의 선도 모델",features:["기록전시실","기록문화 체험","진로·교육 특강","기록 인포그래픽"],tourInfo:"매주 월~금 9시~18시, 무료",bestFor:"지방기록원 운영 사례, 교육프로그램",contact:"055-254-4911",addr:"경남 창원시 의창구 사림로45번길 75",newBuilding:true,techNote:"구 도서관 리모델링, 보존서고·전시실·교육실 완비"},
                {id:"CJA",badge:"⭐ 기초지자체 최초",since:2022,highlight:"직지의 도시, 기록의 미래",features:["기록전시","직지기록 연계","시민기록 체험","지역사 아카이브"],tourInfo:"사전예약제",bestFor:"기초지자체 기록원 모델, 직지문화 연계",contact:"043-201-1234",addr:"충북 청주시",newBuilding:true,techNote:"소규모 최신 보존시설, 시민 접근성 중심 설계"},
                {id:"NAK",badge:"🏛️ 중앙기록물관리기관",since:1969,highlight:"대한민국 기록관리의 심장",features:["나라기록관(성남) 전시관","역사기록관(부산) 기록문화전시관","행정기록관(대전) 보존시설","기록관리교육센터"],tourInfo:"성남·부산·대전 3개소, 사전예약, 무료",bestFor:"국가 기록관리 체계 이해, 보존과학",contact:"042-481-6100",addr:"대전 서구 청사로 189 (본원)",newBuilding:false,techNote:"역사기록관(부산): 1984 건립, 2010 리모델링(196억원), 지하4층~지상2층, 20개 전문서고, 서가길이 31km, 200만권 수용. 행정기록관(대전): 2012 건립, 12개 보존서고, 서가길이 29.7km, 80만권 수용, 내진특등급"},
                {id:"PAK",badge:"📋 대통령기록 전문",since:2007,highlight:"역대 대통령의 기록을 만나다",features:["대통령기록 상설전시","기획전시","대통령 선물 전시","교육프로그램"],tourInfo:"사전예약제, 무료",bestFor:"대통령기록물 이해, 국가기록 체험",contact:"044-211-2300",addr:"세종시 다솜로 250",newBuilding:true,techNote:"2015 세종시 신청사 준공(국새보관함 형상화), 전문보존서고·전시관·교육실"},
                {id:"NMK",badge:"🌏 세계 3위 박물관",since:1945,highlight:"2025년 관람객 650만 돌파",features:["상설전시 6개관","기획전시실","보존과학센터(2025신설)","어린이박물관"],tourInfo:"매일 10시~18시(수·토 ~21시), 상설무료",bestFor:"한국 문화유산 총괄, 보존과학",contact:"02-2077-9000",addr:"서울 용산구 서빙고로 137",newBuilding:false,techNote:"2005 용산 이전, 건물 길이 404m, 세계 13번째 규모. 2025 보존과학센터 개관(지하1~지상3)"},
                {id:"NWMK",badge:"🔤 한글 전문",since:2014,highlight:"한글의 모든 것",features:["상설전시","한글놀이터","기획전시","한글교육"],tourInfo:"매일 10시~18시, 무료",bestFor:"한글·문자 기록 이해",contact:"02-2124-6200",addr:"서울 용산구 서빙고로 139",newBuilding:true,techNote:"2014 개관, 지상3층/지하1층, 전시면적 4,649㎡"},
                {id:"WHMK",badge:"🇰🇷 현대사 전문",since:2012,highlight:"대한민국 근현대사 기록의 보고",features:["상설전시 4개관","어린이체험관","기획전시","역사교육"],tourInfo:"매일 10시~18시(수·토 ~21시), 무료",bestFor:"근현대 기록물 활용 사례",contact:"02-3703-9200",addr:"서울 종로구 세종대로 198",newBuilding:true,techNote:"2012 개관, 광화문 앞 문화체육관광부 건물"},
                {id:"NMSM",badge:"⚓ 해양 전문",since:2012,highlight:"바다의 기록, 해양문화 체험",features:["상설전시 8개관","어린이박물관","기획전시","해양체험"],tourInfo:"매일 9시~18시, 무료(일부유료)",bestFor:"해양기록 보존·전시",contact:"051-309-1900",addr:"부산 영도구 해양로 301번길 45",newBuilding:true,techNote:"2012 개관, 부지 45,386㎡, 연면적 25,870㎡, 4층"},
                {id:"NM_IC",badge:"🏛️ 미륵사지 품은",since:2020,highlight:"백제 문화의 새로운 창",features:["상설전시","미륵사지 연계","체험학습","야외전시"],tourInfo:"매일 9시~18시, 무료",bestFor:"백제 기록유산",contact:"063-830-0900",addr:"전북 익산시 금마면 미륵사지로 362",newBuilding:true,techNote:"2020 개관, 미륵사지 인접, 최신 전시기술 적용"},
                {id:"NMMCA",badge:"🌐 세계문자",since:2023,highlight:"세계 문자문명의 보고",features:["상설전시","체험전시","기획전시","교육프로그램"],tourInfo:"매일 10시~18시, 무료",bestFor:"문자·기록 역사",contact:"032-560-7800",addr:"인천 연수구 센트럴로 217",newBuilding:true,techNote:"2023 개관, 최신 전시·디지털 기술 적용"},
                {id:"NFMK",badge:"📖 문학 전문",since:2023,highlight:"한국문학 기록의 집",features:["상설전시","문학체험관","기획전시","작가프로그램"],tourInfo:"매일 10시~18시, 무료",bestFor:"문학기록 아카이브",contact:"02-6203-2900",addr:"서울 은평구 통일로 684",newBuilding:true,techNote:"2023 개관, 서울혁신파크 내, 최신 전시·교육시설"},
                {id:"IKH",badge:"🏅 독립운동 기록",since:1987,highlight:"국가 독립의 기억",features:["7개 전시관","입체영상관","독립운동 체험","야외전시"],tourInfo:"매일 9시~18시(동절기 ~17시)",bestFor:"독립운동 기록물 보존·전시",contact:"041-560-0114",addr:"충남 천안시 동남구 목천읍 독립기념관로 1",newBuilding:false,techNote:"1987 개관, 부지 400만㎡, 전시면적 1만㎡, 연간 150만명"},
                {id:"EDRA_CN",badge:"🎓 교육청 최초 기록원",since:2026,highlight:"교육기록 전문 보존기관",features:["교육기록 전시","보존서고 견학","교육사 아카이브"],tourInfo:"2026년 개원 예정",bestFor:"교육기록 관리 체계",contact:"041-640-7600",addr:"충남 예산",newBuilding:true,techNote:"2026.1.1 개원, 신축 교육기록 전문 보존시설"}
              ];

              const newBldg = hotspots.filter(_hm=>_hm.newBuilding);
              const recentOpen = hotspots.filter(_hm=>_hm.since>=2019).sort((a,b)=>b.since-a.since);

              return <>
                <P ac="#F59E0B">
                  <div style={{fontSize:12,fontWeight:700,color:"#FCD34D",marginBottom:8}}>🔥 최근 개관 핫플레이스 (2019년 이후)</div>
                  <div style={{fontSize:9,color:"#4B5563",marginBottom:10}}>최신 건축·전시기술을 적용한 기관들. 견학·관람에 최적!</div>
                  <div style={{display:"flex",flexDirection:"column",gap:6}}>
                    {recentOpen.map(_hm=>{
                      const inst=INSTITUTIONS.find(i=>i.id===_hm.id);
                      if(!inst) return null;
                      return <div key={_hm.id} onClick={()=>goInst(inst)} style={{display:"flex",gap:8,padding:"8px 10px",borderRadius:8,background:T.panelBg,cursor:"pointer",border:"1px solid rgba(245,158,11,0.15)"}}>
                        <div style={{minWidth:55,textAlign:"center"}}>
                          <div style={{fontSize:18,lineHeight:1}}>{ORG_TYPES[inst.type]?.icon||"🏛️"}</div>
                          <div style={{fontSize:8,color:"#F59E0B",fontWeight:700,marginTop:2}}>{_hm.since}년</div>
                          <div style={S.f7}>{_hm.badge}</div>
                        </div>
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{display:"flex",alignItems:"center",gap:4}}>
                            <span style={{fontSize:11,fontWeight:700,color:"#FCD34D"}}>{inst.name}</span>
                            {_hm.newBuilding && <span style={{fontSize:7,background:"#DC2626",color:"white",padding:"1px 4px",borderRadius:3,fontWeight:700}}>NEW</span>}
                          </div>
                          <div style={{fontSize:9,color:T.textSub,marginTop:1}}>{_hm.highlight}</div>
                          <div style={{fontSize:8,color:"#4B5563",marginTop:3}}>{_hm.addr}</div>
                          <div style={{display:"flex",gap:3,marginTop:4,flexWrap:"wrap"}}>
                            {_hm.features.slice(0,4).map((f,i)=><span key={i} style={{fontSize:7,background:"rgba(245,158,11,0.1)",color:"#F59E0B",padding:"2px 5px",borderRadius:8,border:"1px solid rgba(245,158,11,0.2)"}}>{f}</span>)}
                          </div>
                        </div>
                        <div style={{minWidth:40,textAlign:"right",fontSize:8,color:"#4B5563"}}>
                          <div>{inst.region}</div>
                          <div style={{color:"#10B981",fontWeight:600}}>{inst.visitors>0?Math.round(inst.visitors/10000)+"만명":"예정"}</div>
                        </div>
                      </div>;
                    })}
                  </div>
                </P>
                <P ac="#7C3AED">
                  <div style={{fontSize:12,fontWeight:700,color:"#C4B5FD",marginBottom:8}}>🏗️ 최신 건축·보존 기술 하이라이트</div>
                  <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:6}}>
                    {hotspots.filter(_hm=>_hm.techNote && _hm.techNote.length>30).slice(0,6).map(_hm=>{
                      const inst=INSTITUTIONS.find(i=>i.id===_hm.id);
                      return <div key={_hm.id} style={{padding:"8px 10px",borderRadius:8,background:T.panelBg,border:"1px solid rgba(124,58,237,0.15)"}}>
                        <div style={{fontSize:10,fontWeight:700,color:"#C4B5FD"}}>{inst?.name||_hm.id}</div>
                        <div style={{fontSize:8,color:T.textSub,marginTop:3,lineHeight:1.5}}>{_hm.techNote}</div>
                      </div>;
                    })}
                  </div>
                </P>
                <P ac="#0EA5E9">
                  <div style={{fontSize:12,fontWeight:700,color:"#7DD3FC",marginBottom:8}}>🎯 목적별 견학 추천</div>
                  {[
                    {cat:"📦 기록관리 실무 이해",desc:"기록물 수집·분류·보존·서비스의 실제를 체험",picks:["NAK","SMA","GNA"]},
                    {cat:"🔬 보존과학·디지털",desc:"보존처리·복원·디지털화 최신 기술 견학",picks:["NAK","NMK","PAK"]},
                    {cat:"🏛️ 전시·교육 프로그램",desc:"우수 전시기획 및 교육프로그램 벤치마킹",picks:["NMK","WHMK","NWMK","NMSM"]},
                    {cat:"🌱 신규 기록원 설립 참고",desc:"최근 설립된 기록원의 건립·운영 사례",picks:["SMA","GNA","CJA","ICA"]},
                    {cat:"📜 역사·문화유산",desc:"한국 역사기록·문화유산의 보존·활용",picks:["NMK","IKH","WHMK","NFMK"]}
                  ].map((r,i)=>
                    <div key={i} style={{marginBottom:8,padding:"6px 8px",borderRadius:6,background:T.panelBg}}>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <span style={{fontSize:10,fontWeight:700,color:"#7DD3FC"}}>{r.cat}</span>
                        <span style={{fontSize:8,color:"#4B5563"}}>{r.desc}</span>
                      </div>
                      <div style={{display:"flex",gap:3,marginTop:4}}>
                        {r.picks.map(pid=>{
                          const pi=INSTITUTIONS.find(i=>i.id===pid);
                          return pi?<button key={pid} onClick={()=>goInst(pi)} style={{fontSize:8,padding:"2px 8px",borderRadius:10,border:"1px solid rgba(14,165,233,0.3)",background:"rgba(14,165,233,0.08)",color:"#7DD3FC",cursor:"pointer"}}>{pi.name}</button>:null;
                        })}
                      </div>
                    </div>
                  )}
                </P>
              </>;
            })()}
            {ftView==="guide" && (
              <>
                <P ac="#10B981">
                  <div style={{fontSize:12,fontWeight:700,color:"#6EE7B7",marginBottom:8}}>📋 견학 신청 안내</div>
                  {[
                    {step:"1️⃣",title:"사전조사",desc:"방문 기관의 홈페이지에서 전시·교육·견학 프로그램 확인"},
                    {step:"2️⃣",title:"사전예약",desc:"대부분 기관은 사전예약 필수. 홈페이지 또는 전화로 예약 (단체 10명 이상 별도 협의)"},
                    {step:"3️⃣",title:"견학준비",desc:"기관별 촬영·반입 규정 사전 확인. 보존서고 견학 시 수첩/연필 지참 (볼펜 금지 기관 있음)"},
                    {step:"4️⃣",title:"견학실시",desc:"도슨트·해설사 프로그램 적극 활용. 보존처리실·서고 견학은 별도 신청 필요"},
                    {step:"5️⃣",title:"사후정리",desc:"견학보고서 작성, 기관 피드백 제공 (지속적 교류 기반)"}
                  ].map((s,i)=>
                    <div key={i} style={{display:"flex",gap:8,alignItems:"flex-start",marginBottom:8,padding:"6px 8px",borderRadius:6,background:T.panelBg}}>
                      <span style={{fontSize:16}}>{s.step}</span>
                      <div>
                        <div style={{fontSize:10,fontWeight:700,color:"#6EE7B7"}}>{s.title}</div>
                        <div style={{fontSize:9,color:T.textSub,marginTop:2}}>{s.desc}</div>
                      </div>
                    </div>
                  )}
                </P>
                <P ac="#0891B2">
                  <div style={{fontSize:12,fontWeight:700,color:"#67E8F9",marginBottom:8}}>📞 주요 기관 견학 연락처</div>
                  <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:4}}>
                    {[
                      {name:"국가기록원 (대전본원)",tel:"042-481-6100",web:"archives.go.kr"},
                      {name:"나라기록관 (성남)",tel:"031-750-2100",web:"archives.go.kr"},
                      {name:"역사기록관 (부산)",tel:"051-550-8001",web:"archives.go.kr"},
                      {name:"대통령기록관 (세종)",tel:"044-211-2300",web:"pa.go.kr"},
                      {name:"서울기록원",tel:"02-350-5600",web:"archives.seoul.go.kr"},
                      {name:"경상남도기록원",tel:"055-254-4911",web:"archives.gyeongnam.go.kr"},
                      {name:"국립중앙박물관",tel:"02-2077-9000",web:"museum.go.kr"},
                      {name:"대한민국역사박물관",tel:"02-3703-9200",web:"much.go.kr"}].map((c,i)=>
                      <div key={i} style={{padding:"5px 8px",borderRadius:6,background:T.panelBg,fontSize:8}}>
                        <div style={{fontWeight:700,color:"#67E8F9",fontSize:9}}>{c.name}</div>
                        <div style={{color:T.textSub,marginTop:1}}>📞 {c.tel}</div>
                        <div style={{color:"#4B5563"}}>🌐 {c.web}</div>
                      </div>
                    )}
                  </div>
                </P>
                <P ac="#F59E0B">
                  <div style={{fontSize:12,fontWeight:700,color:"#FCD34D",marginBottom:8}}>⚠️ 견학 시 유의사항</div>
                  {[
                    "보존서고 내부는 항온항습 환경으로, 음식물·음료 반입 절대 금지",
                    "기록물 촬영은 기관별 규정에 따름 (비공개기록물 촬영 불가)",
                    "보존처리실 견학 시 장갑·마스크 착용 (기관에서 제공하는 경우 있음)",
                    "단체 견학은 최소 2주 전 예약 권장 (교육기관 연계 시 1개월 전)",
                    "국가기록원 기록관리교육센터는 공무원·전문요원 대상 별도 교육과정 운영",
                    "일부 기관은 주말·공휴일 휴관 — 반드시 홈페이지에서 운영시간 확인"
                  ].map((n,i)=>
                    <div key={i} style={{display:"flex",gap:6,alignItems:"flex-start",marginBottom:4}}>
                      <span style={{color:"#F59E0B",fontSize:9}}>•</span>
                      <span style={{fontSize:9,color:T.textSub,lineHeight:1.5}}>{n}</span>
                    </div>
                  )}
                </P>
              </>
            )}
            {ftView==="planner" && (
              <>
                <P ac="#7C3AED">
                  <div style={{fontSize:12,fontWeight:700,color:"#C4B5FD",marginBottom:8}}>🗓️ 추천 견학 코스</div>
                  <div style={{fontSize:9,color:"#4B5563",marginBottom:10}}>목적과 일정에 맞는 최적의 견학 동선을 제안합니다</div>
                  {[
                    {title:"[당일] 서울 기록·박물관 투어",duration:"1일",difficulty:"쉬움",route:["서울기록원(은평)","국립한국문학관(은평)","국립중앙박물관(용산)","대한민국역사박물관(종로)"],tip:"서울기록원↔국립한국문학관은 서울혁신파크 내 도보 5분. 이후 용산→광화문 이동"},
                    {title:"[당일] 세종·대전 공공기록 투어",duration:"1일",difficulty:"보통",route:["대통령기록관(세종)","국가기록원 본원(대전)","행정기록관(대전)"],tip:"세종↔대전 약 30분 거리. 대통령기록관 오전 + 국가기록원 오후 추천"},
                    {title:"[당일] 부산 기록·해양 투어",duration:"1일",difficulty:"쉬움",route:["역사기록관(부산 연제)","국립해양박물관(영도)","국립일제강제동원역사관(남구)"],tip:"역사기록관: 조선왕조실록 태백산사고본(국보) 소장. 견학 후 해양박물관 이동"},
                    {title:"[1박2일] 충청 기록문화 여행",duration:"1박2일",difficulty:"보통",route:["청주기록원(청주)","국립청주박물관(청주)","독립기념관(천안)","충남교육청기록원(예산)"],tip:"Day1: 청주 (기록원+박물관) → Day2: 천안·예산 (독립기념관+교육청기록원)"},
                    {title:"[1박2일] 경남 기록원 집중 탐방",duration:"1박2일",difficulty:"보통",route:["경상남도기록원(창원)","국립진주박물관(진주)","경남교육청기록원(예정)"],tip:"전국 최초 지방기록원의 운영 사례를 집중 학습. 진주박물관 연계"},
                    {title:"[2박3일] 전국 영구기록물관리기관 순회",duration:"2박3일",difficulty:"높음",route:["서울기록원→국가기록원(대전)→대통령기록관(세종)→청주기록원→경상남도기록원(창원)"],tip:"D1:서울 D2:대전·세종·청주 D3:창원. 5개 영구기록물관리기관 완전 정복"}
                  ].map((course,i)=>{
                    const diffColor={쉬움:"#10B981",보통:"#F59E0B",높음:"#EF4444"};
                    return <div key={i} style={{marginBottom:10,padding:"8px 10px",borderRadius:8,background:T.panelBg,border:"1px solid rgba(124,58,237,0.15)"}}>
                      <div style={S.row4}>
                        <span style={{fontSize:11,fontWeight:700,color:"#C4B5FD"}}>{course.title}</span>
                        <B c={diffColor[course.difficulty]}>{course.difficulty}</B>
                        <span style={{fontSize:8,color:"#4B5563"}}>{course.duration}</span>
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:2,marginBottom:4,flexWrap:"wrap"}}>
                        {course.route.map((r,j)=>
                          <span key={j} style={{display:"flex",alignItems:"center",gap:2}}>
                            <span style={{fontSize:8,padding:"2px 6px",background:"rgba(124,58,237,0.12)",border:"1px solid rgba(124,58,237,0.2)",borderRadius:8,color:"#C4B5FD"}}>{r}</span>
                            {j<course.route.length-1 && <span style={{color:"#4B5563",fontSize:10}}>→</span>}
                          </span>
                        )}
                      </div>
                      <div style={{fontSize:8,color:T.textSub,padding:"3px 6px",background:T.panelBg,borderRadius:4}}>💡 {course.tip}</div>
                    </div>;
                  })}
                </P>
                <P ac="#0EA5E9">
                  <div style={{fontSize:12,fontWeight:700,color:"#7DD3FC",marginBottom:8}}>📊 지역별 견학가능 기관 현황</div>
                  {(()=>{
                    const regions=["서울","세종","대전","부산","경기","충북","경남","충남","인천","전북","전남","경북","광주","강원","대구","울산","제주"];
                    const visitableTypes=["PERMANENT","ARCHIVE","MUSEUM","LIBRARY","EXHIBIT"];
                    return <div style={{display:"grid",gridTemplateColumns:gc("repeat(3,1fr)"),gap:4}}>
                      {regions.map(r=>{
                        const cnt=INSTITUTIONS.filter(i=>i.region===r && visitableTypes.includes(i.type)).length;
                        const visitors=INSTITUTIONS.filter(i=>i.region===r && visitableTypes.includes(i.type)).reduce((s,i)=>s+i.visitors,0);
                        if(cnt===0) return null;
                        return <div key={r} style={{padding:"5px 8px",borderRadius:6,background:T.panelBg,textAlign:"center"}}>
                          <div style={{fontSize:10,fontWeight:700,color:"#7DD3FC"}}>{r}</div>
                          <div style={{fontSize:14,fontWeight:800,color:T.text}}>{cnt}<span style={{fontSize:8,color:"#4B5563"}}>개</span></div>
                          {visitors>0 && <div style={{fontSize:7,color:"#10B981"}}>{(visitors/10000).toFixed(0)}만명/년</div>}
                        </div>;
                      }).filter(Boolean)}
                    </div>;
                  })()}
                </P>
              </>
            )}

            <RL items={[{ic:"🗺️",lb:"전국지도",t:"map"},{ic:"🎪",lb:"전시·행사",t:"events"},{ic:"🏛️",lb:"기관관리",t:"institutions"},{ic:"🎓",lb:"교육관리",t:"eduMgmt"}]} c="#0891B2" setTab={setTab} />

            <AIQ title="AI 견학 추천" placeholder="예: AI 기록관리 우수사례를 볼 수 있는 기관은?" systemPrompt="한국 기록관리 기관 견학 전문가입니다. 목적별 맞춤 견학지와 코스를 3~5문장으로 추천하세요." contextFn={()=>"우수기관: "+globalStats.sorted.slice(0,5).map(i=>i.name).join(", ")}/>
            <NavLinks current="fieldtrip" />
          </div>
        )}

        {tab === "research" && (()=>{
          const RS_FIELDS = [
            {id:"ALL",lb:"전체",ic:"📚",c:"#3B82F6"},
            {id:"POLICY",lb:"정책·법제도",ic:"⚖️",c:"#EF4444"},
            {id:"DIGITAL",lb:"디지털·전자기록",ic:"💾",c:"#8B5CF6"},
            {id:"AI_TECH",lb:"AI·자동화",ic:"🤖",c:"#EC4899"},
            {id:"PRESERVE",lb:"보존·복원",ic:"🔬",c:"#10B981"},
            {id:"APPRAISAL",lb:"평가·분류",ic:"📊",c:"#F59E0B"},
            {id:"SERVICE",lb:"서비스·활용",ic:"🎯",c:"#0EA5E9"},
            {id:"COMMUNITY",lb:"민간·공동체",ic:"🏘️",c:"#14B8A6"},
            {id:"EDUCATION",lb:"교육·전문직",ic:"🎓",c:"#6366F1"}];

          const JOURNALS = [
            {id:"JKSARM",name:"한국기록관리학회지",eng:"J. of Korean Society of Archives and Records Management",org:"한국기록관리학회",issn:"1598-1487",scope:"KR",grade:"KCI등재",freq:"연4회",since:2001,url:"https://accesson.kr/jksarm",desc:"국내 기록관리학 대표 학술지",papers:730,impact:0.72,cat:"학술지"},
            {id:"KRAS",name:"기록학연구",eng:"The Korean Journal of Archival Studies",org:"한국기록학회",issn:"1225-1577",scope:"KR",grade:"KCI등재",freq:"연4회",since:2000,url:"https://ksas.jams.or.kr",desc:"기록학 이론·실무 연구",papers:560,impact:0.65,cat:"학술지"},
            {id:"KOSIM",name:"정보관리학회지",eng:"J. of the Korean Society for Information Management",org:"한국정보관리학회",issn:"1013-0799",scope:"KR",grade:"KCI등재",freq:"연4회",since:1984,url:"https://journal.kosim.org",desc:"정보관리 전 분야, 기록관리 포함",papers:1300,impact:0.85,cat:"학술지"},
            {id:"KLISS",name:"한국문헌정보학회지",eng:"J. of the Korean Society for Library and Information Science",org:"한국문헌정보학회",issn:"1225-598X",scope:"KR",grade:"KCI등재",freq:"연4회",since:1970,url:"https://www.koreascience.kr",desc:"문헌정보학 종합, 기록관리 연구 확장",papers:2200,impact:0.90,cat:"학술지"},
            {id:"DCULTURE",name:"디문화아카이브저널",eng:"J. of D-Culture Archives",org:"전북대 문화융복합아카이빙연구소",issn:"2765-5733",scope:"KR",grade:"KCI등재후보",freq:"연2회",since:2021,url:"https://accesson.kr",desc:"디지털 문화 아카이빙 신규 학술지",papers:45,impact:0.30,cat:"학술지"},
            {id:"KLIB",name:"한국도서관·정보학회지",eng:"J. of Korean Library and Information Science Society",org:"한국도서관·정보학회",issn:"2383-6938",scope:"KR",grade:"KCI등재",freq:"연4회",since:1970,url:"https://www.kliss.or.kr",desc:"도서관·정보학, 기록관리 논문 수록",papers:1800,impact:0.78,cat:"학술지"},
            {id:"KBIBLIA",name:"한국비블리아학회지",eng:"J. of the Korean Biblia Society for Library and Information Science",org:"한국비블리아학회",issn:"1229-2435",scope:"KR",grade:"KCI등재",freq:"연4회",since:1990,url:"https://www.biblia.or.kr",desc:"문헌정보학, 기록관리 관련 논문 수록",papers:900,impact:0.62,cat:"학술지"},
            {id:"KDLIS",name:"한국디지털도서관정보학회지",eng:"J. of Korean Digital Library Information Science",org:"한국디지털도서관정보학회",issn:"2092-9749",scope:"KR",grade:"KCI등재후보",freq:"연4회",since:2002,url:"",desc:"디지털도서관·아카이브 연구",papers:350,impact:0.35,cat:"학술지"},
            {id:"NAKNEWS",name:"기록인(記錄人)",eng:"Archivists' Magazine",org:"국가기록원",issn:"",scope:"KR",grade:"발간지",freq:"계간",since:2008,url:"https://www.archives.go.kr",desc:"국가기록원 분기별 소식지·전문매거진",papers:500,impact:0,cat:"발간지"},
            {id:"NAKANN",name:"국가기록원 연보",eng:"National Archives of Korea Annual Report",org:"국가기록원",issn:"",scope:"KR",grade:"연보",freq:"연1회",since:2004,url:"https://www.archives.go.kr",desc:"국가기록관리 연간 실적·통계 보고서",papers:20,impact:0,cat:"발간지"},
            {id:"RAMAG",name:"기록관리 이슈페이퍼",eng:"Records Management Issue Paper",org:"국가기록원",issn:"",scope:"KR",grade:"이슈페이퍼",freq:"수시",since:2015,url:"https://www.archives.go.kr",desc:"기록관리 현안·정책 이슈 분석",papers:60,impact:0,cat:"발간지"},
            {id:"MHIST",name:"기억과 전망",eng:"Memory and Future Vision",org:"민주화운동기념사업회",issn:"1599-712X",scope:"KR",grade:"KCI등재",freq:"연2회",since:2002,url:"https://www.kdemo.or.kr",desc:"민주화운동·사회기록 관련 학술지",papers:350,impact:0.55,cat:"학술지"},
            {id:"DIGH",name:"디지털인문학",eng:"Korean Journal of Digital Humanities",org:"인문콘텐츠학회",issn:"2713-7422",scope:"KR",grade:"KCI등재",freq:"연2회",since:2020,url:"",desc:"디지털 인문학·아카이브 학술지",papers:80,impact:0.40,cat:"학술지"},
            {id:"HERI",name:"문화재",eng:"Cultural Heritage",org:"국립문화재연구원",issn:"0495-346X",scope:"KR",grade:"KCI등재",freq:"연4회",since:1965,url:"https://www.nrich.go.kr",desc:"문화재 보존·복원, 기록유산 연구",papers:2500,impact:0.60,cat:"학술지"},
            {id:"KHISTD",name:"한국사연구",eng:"The Journal of Korean History",org:"한국사연구회",issn:"1226-498X",scope:"KR",grade:"KCI등재",freq:"연4회",since:1968,url:"",desc:"한국사 연구, 고문서·기록유산 관련",papers:2000,impact:0.75,cat:"학술지"},
            {id:"KARCH",name:"건축역사연구",eng:"J. of Architectural History",org:"한국건축역사학회",issn:"1226-6558",scope:"KR",grade:"KCI등재",freq:"연6회",since:1992,url:"",desc:"건축기록물·도면 아카이브 연구",papers:1100,impact:0.50,cat:"학술지"},
            {id:"ORALH",name:"구술사연구",eng:"Korean Journal of Oral History",org:"한국구술사학회",issn:"2093-2340",scope:"KR",grade:"KCI등재",freq:"연2회",since:2010,url:"",desc:"구술기록 수집·관리·활용 전문",papers:200,impact:0.45,cat:"학술지"},
            {id:"LAWREV",name:"행정법연구",eng:"Administrative Law Journal",org:"행정법이론실무학회",issn:"1225-620X",scope:"KR",grade:"KCI등재",freq:"연4회",since:1997,url:"",desc:"행정법·공공기록물법 관련 법학연구",papers:800,impact:0.70,cat:"학술지"},
            {id:"SEOULARC",name:"서울기록원 연구보고서",eng:"Seoul Metropolitan Archives Research Report",org:"서울기록원",issn:"",scope:"KR",grade:"연구보고서",freq:"연1~2회",since:2019,url:"https://archives.seoul.go.kr",desc:"서울시 기록관리 연구·사업 보고서",papers:15,impact:0,cat:"발간지"},
            {id:"PRESARC",name:"대통령기록관 소식지",eng:"Presidential Archives Newsletter",org:"대통령기록관",issn:"",scope:"KR",grade:"소식지",freq:"계간",since:2007,url:"https://pa.go.kr",desc:"대통령기록물 관리·전시·교육 소식",papers:100,impact:0,cat:"발간지"},
            {id:"ARSC",name:"Archival Science",eng:"Archival Science",org:"Springer",issn:"1389-0166",scope:"INT",grade:"SSCI/Scopus",freq:"연4회",since:2001,url:"https://link.springer.com/journal/10502",desc:"국제 기록학 최고 권위 학술지",papers:650,impact:2.1,cat:"학술지"},
            {id:"AA",name:"The American Archivist",eng:"The American Archivist",org:"Society of American Archivists",issn:"0360-9081",scope:"INT",grade:"Scopus",freq:"연2회",since:1938,url:"https://americanarchivist.org",desc:"미국기록학회, 최장수 기록학 학술지",papers:3200,impact:1.5,cat:"학술지"},
            {id:"ARCHVR",name:"Archivaria",eng:"Archivaria",org:"Association of Canadian Archivists",issn:"0318-6954",scope:"INT",grade:"Scopus",freq:"연2회",since:1975,url:"https://archivaria.ca",desc:"캐나다기록학회, 국제 기록학 연구",papers:1600,impact:1.2,cat:"학술지"},
            {id:"ARCREC",name:"Archives and Records",eng:"Archives and Records",org:"ARA(UK)",issn:"2325-7962",scope:"INT",grade:"Scopus",freq:"연2회",since:2013,url:"https://www.tandfonline.com",desc:"영국기록학회, 실무 사례 중심",papers:320,impact:0.9,cat:"학술지"},
            {id:"RMJ",name:"Records Management Journal",eng:"Records Management Journal",org:"Emerald",issn:"0956-5698",scope:"INT",grade:"SSCI/Scopus",freq:"연3회",since:1989,url:"https://www.emerald.com",desc:"기록관리 전문, 전자기록·정보거버넌스",papers:850,impact:1.8,cat:"학술지"},
            {id:"COMMA",name:"Comma",eng:"Comma: International Journal on Archives",org:"ICA",issn:"1680-1865",scope:"INT",grade:"Peer-reviewed",freq:"연2회",since:2001,url:"https://www.ica.org",desc:"ICA 공식 학술지, 국제 기록정책",papers:220,impact:0.6,cat:"학술지"},
            {id:"JASIS",name:"JASIST",eng:"J. of the Association for Information Science and Technology",org:"Wiley/ASIS&T",issn:"2330-1643",scope:"INT",grade:"SSCI/SCIE",freq:"월간",since:1950,url:"https://asistdl.onlinelibrary.wiley.com",desc:"정보과학 최고 학술지, 기록관리 논문 수록",papers:5000,impact:3.5,cat:"학술지"},
            {id:"IPM",name:"Information Processing & Management",eng:"Information Processing & Management",org:"Elsevier",issn:"0306-4573",scope:"INT",grade:"SSCI/SCIE",freq:"격월",since:1963,url:"https://www.sciencedirect.com",desc:"정보처리·검색, AI 기록관리 논문",papers:4000,impact:7.4,cat:"학술지"},
            {id:"LISR",name:"Library & Information Science Research",eng:"Library & Information Science Research",org:"Elsevier",issn:"0740-8188",scope:"INT",grade:"SSCI",freq:"연4회",since:1979,url:"https://www.sciencedirect.com",desc:"도서관·정보학, 기록관리 교육 연구",papers:1500,impact:2.8,cat:"학술지"},
            {id:"GOVINFO",name:"Government Information Quarterly",eng:"Government Information Quarterly",org:"Elsevier",issn:"0740-624X",scope:"INT",grade:"SSCI",freq:"연4회",since:1984,url:"https://www.sciencedirect.com",desc:"정부정보·전자정부, 공공기록 정책",papers:2000,impact:7.0,cat:"학술지"},
            {id:"DIGLIB",name:"D-Lib Magazine",eng:"D-Lib Magazine",org:"CNRI",issn:"1082-9873",scope:"INT",grade:"Peer-reviewed",freq:"격월(~2017)",since:1995,url:"http://www.dlib.org",desc:"디지털도서관·보존, 역사적 영향력",papers:1200,impact:0,cat:"발간지"},  // nextsast:ignore ULTRA-TLS-002 — 학술지 목록의 서지 데이터(url) — D-Lib Magazine 공식 주소가 http 뿐이고 앱이 이 값으로 통신하지 않음
            {id:"JDIS",name:"Journal of Documentation",eng:"Journal of Documentation",org:"Emerald",issn:"0022-0418",scope:"INT",grade:"SSCI",freq:"연6회",since:1945,url:"https://www.emerald.com",desc:"문서학·정보학, 기록관리 이론 논문",papers:2800,impact:2.5,cat:"학술지"},
            {id:"ARCI",name:"Archival Issues",eng:"Archival Issues",org:"Midwest Archives Conference",issn:"1067-4993",scope:"INT",grade:"Peer-reviewed",freq:"연2회",since:1976,url:"https://www.midwestarc.org",desc:"미국 중서부 기록학, 실무 연구",papers:400,impact:0.4,cat:"학술지"},
            {id:"ARCMSS",name:"Archives and Manuscripts",eng:"Archives and Manuscripts",org:"Australian Society of Archivists",issn:"0157-6895",scope:"INT",grade:"Scopus",freq:"연2회",since:1955,url:"https://www.tandfonline.com",desc:"호주기록학회, 기록관리·보존",papers:800,impact:0.8,cat:"학술지"},
            {id:"PROVN",name:"Provenance",eng:"Provenance: The Journal of the Society of Georgia Archivists",org:"Society of Georgia Archivists",issn:"0739-4241",scope:"INT",grade:"Peer-reviewed",freq:"연1회",since:1983,url:"https://digitalcommons.kennesaw.edu/provenance",desc:"미국 남부 기록학, 출처주의 연구",papers:250,impact:0.3,cat:"학술지"},
            {id:"SAANEWS",name:"Archival Outlook",eng:"Archival Outlook",org:"Society of American Archivists",issn:"1520-3379",scope:"INT",grade:"뉴스레터",freq:"격월",since:1988,url:"https://www2.archivists.org",desc:"SAA 공식 뉴스레터, 미국 기록계 소식",papers:1000,impact:0,cat:"발간지"},
            {id:"ICANEWS",name:"Flash",eng:"ICA Flash Newsletter",org:"ICA",issn:"",scope:"INT",grade:"뉴스레터",freq:"월간",since:2000,url:"https://www.ica.org",desc:"ICA 월간 뉴스레터, 국제 기록관리 소식",papers:600,impact:0,cat:"발간지"},
            {id:"JLIP",name:"Journal of Librarianship and Information Practice",eng:"Journal of Librarianship and Information Practice",org:"SAGE",issn:"0961-0006",scope:"INT",grade:"Scopus",freq:"연4회",since:1969,url:"https://journals.sagepub.com",desc:"도서관·정보실무, 기록관리 서비스",papers:1200,impact:1.3,cat:"학술지"},
            {id:"DPRES",name:"International Journal of Digital Curation",eng:"International Journal of Digital Curation",org:"Digital Curation Centre",issn:"1746-8256",scope:"INT",grade:"Peer-reviewed",freq:"연2회",since:2006,url:"http://www.ijdc.net",desc:"디지털큐레이션·보존 전문 학술지",papers:350,impact:1.0,cat:"학술지"},  // nextsast:ignore ULTRA-TLS-002 — 학술지 목록의 서지 데이터(url) — IJDCC 공식 주소가 http 뿐이고 앱이 이 값으로 통신하지 않음
            {id:"PROLG",name:"Prologue",eng:"Prologue Magazine",org:"NARA(미국)",issn:"0033-1031",scope:"INT",grade:"매거진",freq:"계간",since:1969,url:"https://www.archives.gov/publications/prologue",desc:"미국 NARA 공식 매거진, 기록 활용·역사",papers:2000,impact:0,cat:"발간지"},
            {id:"GAZT",name:"La Gazette des Archives",eng:"La Gazette des Archives",org:"AAF(프랑스)",issn:"0016-5522",scope:"INT",grade:"Peer-reviewed",freq:"연4회",since:1933,url:"https://www.archivistes.org",desc:"프랑스기록학회, 프랑스어권 대표 학술지",papers:2500,impact:0.4,cat:"학술지"},
            {id:"ARCHIVAR",name:"Der Archivar",eng:"Der Archivar",org:"Landesarchiv NRW(독일)",issn:"0003-9500",scope:"INT",grade:"전문잡지",freq:"연4회",since:1947,url:"https://www.archive.nrw.de",desc:"독일 기록학 대표 전문잡지",papers:3000,impact:0,cat:"발간지"},
            {id:"DPCBLOG",name:"DPC Technology Watch",eng:"DPC Technology Watch Report",org:"Digital Preservation Coalition",issn:"",scope:"INT",grade:"기술보고서",freq:"수시",since:2004,url:"https://www.dpconline.org",desc:"디지털보존 기술 동향 보고서",papers:80,impact:0,cat:"발간지"},
            {id:"JEMST",name:"Journal of the Society of Archivists",eng:"Journal of the Society of Archivists (→Archives and Records)",org:"Society of Archivists(UK)",issn:"0037-9816",scope:"INT",grade:"Scopus(~2012)",freq:"연2회(~2012)",since:1955,url:"https://www.tandfonline.com",desc:"영국 기록학 역사적 학술지(2013~ Archives and Records로 계승)",papers:1000,impact:0,cat:"학술지"},
            {id:"AABC",name:"AABC Newsletter",eng:"Archives Association of British Columbia Newsletter",org:"AABC",issn:"",scope:"INT",grade:"뉴스레터",freq:"연4회",since:1990,url:"https://aabc.ca",desc:"캐나다 BC주 기록학회 소식지",papers:300,impact:0,cat:"발간지"}];

          const PAPERS = [
            {id:1,title:"전자기록관리 업무 및 기록정보서비스에서의 생성형 AI 기술 활용",authors:"강윤아, 오효정",year:2023,journal:"JKSARM",vol:"23(4)",field:"AI_TECH",scope:"KR",doi:"10.14404/JKSARM.2023.23.4.179",cite:12,tags:["생성형AI","ChatGPT"],forEdu:true,forReport:true},
            {id:2,title:"기계학습을 활용한 기록물 텍스트 자동분류 연구",authors:"방재현",year:2017,journal:"KOSIM",vol:"34(4)",field:"AI_TECH",scope:"KR",doi:"10.3743/KOSIM.2017.34.4.321",cite:28,tags:["기계학습","자동분류"],forEdu:true,forReport:true},
            {id:3,title:"인공지능을 활용한 지능형 기록관리 방안",authors:"김인택",year:2017,journal:"JKSARM",vol:"17(4)",field:"AI_TECH",scope:"KR",doi:"10.14404/JKSARM.2017.17.4.225",cite:35,tags:["인공지능","지능형기록관리"],forEdu:true,forReport:true},
            {id:4,title:"지능형 아카이브 솔루션을 활용한 공개재분류 연구",authors:"임선희 외",year:2021,journal:"JKSARM",vol:"21(3)",field:"AI_TECH",scope:"KR",doi:"",cite:8,tags:["공개재분류","AI"],forReport:true},
            {id:5,title:"공공기록관리 분야의 빅데이터 활용 방법과 시사점",authors:"홍덕용",year:2021,journal:"JKSARM",vol:"21(1)",field:"AI_TECH",scope:"KR",doi:"",cite:10,tags:["빅데이터","공공기록물"],forReport:true},
            {id:6,title:"생산기관 직제분석 자동화 및 공통 활용 방안",authors:"강윤아, 김현진, 박태연, 오효정",year:2021,journal:"JKSARM",vol:"21(1)",field:"AI_TECH",scope:"KR",doi:"",cite:6,tags:["직제분석","자동화"],forReport:true},
            {id:7,title:"딥러닝 기반 기록물 분류체계 자동 매핑 연구",authors:"최동운, 방재현",year:2020,journal:"KOSIM",vol:"37(1)",field:"AI_TECH",scope:"KR",doi:"",cite:15,tags:["딥러닝","분류체계"],forEdu:true,forReport:true},
            {id:8,title:"텍스트마이닝을 이용한 기록관리학 연구동향 분석",authors:"이재윤, 문주영, 김희정",year:2007,journal:"KLISS",vol:"41(1)",field:"AI_TECH",scope:"KR",doi:"",cite:42,tags:["텍스트마이닝","연구동향"],forEdu:true},
            {id:9,title:"GPT 기반 기록물 기술(Description) 자동생성 가능성 탐색",authors:"김민경, 오효정",year:2024,journal:"JKSARM",vol:"24(2)",field:"AI_TECH",scope:"KR",doi:"",cite:2,tags:["GPT","자동생성"],forReport:true},
            {id:10,title:"AI 기반 기록물 보존기간 자동책정 시범사업 성과분석",authors:"윤충현, 유영문",year:2023,journal:"KRAS",vol:"78",field:"AI_TECH",scope:"KR",doi:"",cite:5,tags:["AI","보존기간"],forReport:true},
            {id:11,title:"이미지 기록물 자동분류를 위한 CNN 모델 적용",authors:"이현정, 최상희",year:2022,journal:"KOSIM",vol:"39(3)",field:"AI_TECH",scope:"KR",doi:"",cite:7,tags:["CNN","이미지분류"],forEdu:true},
            {id:12,title:"챗봇 기반 기록정보서비스 프로토타입 개발",authors:"조성환, 방재현",year:2022,journal:"JKSARM",vol:"22(2)",field:"AI_TECH",scope:"KR",doi:"",cite:4,tags:["챗봇","기록정보서비스"],forReport:true},
            {id:13,title:"OCR 기반 근대 기록물 텍스트 추출 자동화",authors:"이수진",year:2021,journal:"KRAS",vol:"70",field:"AI_TECH",scope:"KR",doi:"",cite:9,tags:["OCR","텍스트추출"],forEdu:true},
            {id:14,title:"자연어처리 기반 기록물 개체명인식 실험",authors:"이승준",year:2023,journal:"KOSIM",vol:"40(2)",field:"AI_TECH",scope:"KR",doi:"",cite:3,tags:["NLP","개체명인식"],forEdu:true},
            {id:15,title:"AI 기반 개인정보 비식별처리 자동화 방안",authors:"정세라, 오효정",year:2023,journal:"JKSARM",vol:"23(2)",field:"AI_TECH",scope:"KR",doi:"",cite:4,tags:["AI","비식별처리"],forReport:true},
            {id:16,title:"BERT 모델 파인튜닝을 통한 기록물 자동분류",authors:"서동민",year:2024,journal:"KOSIM",vol:"41(1)",field:"AI_TECH",scope:"KR",doi:"",cite:1,tags:["BERT","파인튜닝"],forEdu:true},
            {id:17,title:"기록관리 분야 데이터분석 방법론 동향",authors:"박태연, 오효정",year:2020,journal:"JKSARM",vol:"20(3)",field:"AI_TECH",scope:"KR",doi:"",cite:11,tags:["데이터분석","방법론"],forEdu:true},
            {id:18,title:"지능형 기록관리시스템(i-Works) 구축 사례",authors:"주현우",year:2019,journal:"KRAS",vol:"62",field:"AI_TECH",scope:"KR",doi:"",cite:14,tags:["i-Works","지능형"],forReport:true},
            {id:19,title:"AI 시대 기록관리 전문직의 역량 변화 전망",authors:"김태민",year:2024,journal:"KRAS",vol:"81",field:"AI_TECH",scope:"KR",doi:"",cite:1,tags:["AI","전문직"],forEdu:true},
            {id:20,title:"기록물 메타데이터 자동생성을 위한 LLM 활용",authors:"강윤아, 김현진, 오효정",year:2024,journal:"JKSARM",vol:"24(3)",field:"AI_TECH",scope:"KR",doi:"",cite:0,tags:["LLM","메타데이터"],forEdu:true,forReport:true},
            {id:21,title:"토픽모델링 기반 기록관리학 연구주제 변화 분석",authors:"김수정, 박태연",year:2024,journal:"JKSARM",vol:"24(1)",field:"AI_TECH",scope:"KR",doi:"",cite:2,tags:["토픽모델링","LDA"],forEdu:true},
            {id:22,title:"RPA 활용 기록관리 반복업무 자동화 사례",authors:"김인택",year:2022,journal:"JKSARM",vol:"22(4)",field:"AI_TECH",scope:"KR",doi:"",cite:5,tags:["RPA","업무효율"],forReport:true},
            {id:23,title:"Word2Vec을 이용한 기록물 유사도 분석",authors:"최상희",year:2020,journal:"KOSIM",vol:"37(3)",field:"AI_TECH",scope:"KR",doi:"",cite:8,tags:["Word2Vec","유사도"],forEdu:true},
            {id:24,title:"블록체인 기반 기록물 진본증명 시스템 설계",authors:"설재화, 오효정",year:2023,journal:"JKSARM",vol:"23(1)",field:"AI_TECH",scope:"KR",doi:"",cite:6,tags:["블록체인","진본증명"],forReport:true},
            {id:25,title:"기록물 감성분석 적용 방안 연구",authors:"김현진, 오효정",year:2022,journal:"KOSIM",vol:"39(4)",field:"AI_TECH",scope:"KR",doi:"",cite:3,tags:["감성분석","텍스트"],forEdu:true},
            {id:26,title:"Artificial intelligence in records management: opportunities and challenges",authors:"Borglund, E., Engvall, T.",year:2022,journal:"RMJ",vol:"32(2)",field:"AI_TECH",scope:"INT",doi:"10.1108/RMJ-08-2021-0030",cite:45,tags:["AI","opportunities"],forEdu:true,forReport:true},
            {id:27,title:"Machine learning for automated metadata generation",authors:"Hutchinson, T.",year:2020,journal:"ARCHVR",vol:"89",field:"AI_TECH",scope:"INT",doi:"",cite:22,tags:["ML","metadata"],forEdu:true},
            {id:28,title:"Natural language processing for archival description",authors:"Jansen, A.",year:2021,journal:"AA",vol:"84(1)",field:"AI_TECH",scope:"INT",doi:"",cite:18,tags:["NLP","description"],forEdu:true,forReport:true},
            {id:29,title:"Big data and records management: current state and future",authors:"Baron, J.",year:2019,journal:"RMJ",vol:"29(1)",field:"AI_TECH",scope:"INT",doi:"",cite:38,tags:["big data","e-discovery"],forReport:true},
            {id:30,title:"AI-powered archival quality assessment framework",authors:"Makhlouf Shabou, B.",year:2023,journal:"ARSC",vol:"23(2)",field:"AI_TECH",scope:"INT",doi:"",cite:12,tags:["AI","quality"],forReport:true},
            {id:31,title:"Deep learning for handwritten historical document recognition",authors:"Colavizza, G. et al.",year:2019,journal:"JASIS",vol:"70(11)",field:"AI_TECH",scope:"INT",doi:"",cite:55,tags:["deep learning","OCR"],forEdu:true},
            {id:32,title:"Automated subject classification using neural networks",authors:"Golub, K.",year:2020,journal:"JDIS",vol:"76(4)",field:"AI_TECH",scope:"INT",doi:"",cite:20,tags:["neural networks","classification"],forEdu:true},
            {id:33,title:"Text mining approaches to analyse archival finding aids",authors:"Zhang, S., Yakel, E.",year:2021,journal:"ARSC",vol:"21(3)",field:"AI_TECH",scope:"INT",doi:"",cite:14,tags:["text mining","finding aids"],forEdu:true},
            {id:34,title:"Computational archival science: definition and scope",authors:"Marciano, R. et al.",year:2018,journal:"AA",vol:"81(1)",field:"AI_TECH",scope:"INT",doi:"",cite:48,tags:["computational","archival science"],forEdu:true,forReport:true},
            {id:35,title:"Predictive analytics for records retention scheduling",authors:"Franks, P.",year:2020,journal:"RMJ",vol:"30(3)",field:"AI_TECH",scope:"INT",doi:"",cite:16,tags:["predictive","retention"],forReport:true},
            {id:36,title:"Image classification of archival photographs using CNNs",authors:"Rhee, H.L.",year:2021,journal:"JASIS",vol:"72(8)",field:"AI_TECH",scope:"INT",doi:"",cite:25,tags:["CNN","photographs"],forEdu:true},
            {id:37,title:"Chatbots for archival reference: a feasibility study",authors:"Duff, W., Yakel, E.",year:2022,journal:"AA",vol:"85(2)",field:"AI_TECH",scope:"INT",doi:"",cite:10,tags:["chatbot","reference"],forReport:true},
            {id:38,title:"Named entity recognition in historical documents",authors:"Ehrmann, M. et al.",year:2020,journal:"JDIS",vol:"76(6)",field:"AI_TECH",scope:"INT",doi:"",cite:33,tags:["NER","historical"],forEdu:true},
            {id:39,title:"Automated records classification: a systematic review",authors:"Engvall, T., Borglund, E.",year:2023,journal:"RMJ",vol:"33(1)",field:"AI_TECH",scope:"INT",doi:"",cite:8,tags:["systematic review","classification"],forEdu:true,forReport:true},
            {id:40,title:"GPT and the future of archival description",authors:"Padilla, T.",year:2024,journal:"ARSC",vol:"24(1)",field:"AI_TECH",scope:"INT",doi:"",cite:5,tags:["GPT","LLM"],forEdu:true,forReport:true}
            ];

          const filtered = PAPERS.filter(p=>(rsCat==="ALL"||p.field===rsCat) && (rsScope==="all"||(rsScope==="kr"&&p.scope==="KR")||(rsScope==="int"&&p.scope==="INT")));
          const fieldStats = RS_FIELDS.filter(f=>f.id!=="ALL").map(f=>({...f,cnt:PAPERS.filter(p=>p.field===f.id).length,krCnt:PAPERS.filter(p=>p.field===f.id&&p.scope==="KR").length,intCnt:PAPERS.filter(p=>p.field===f.id&&p.scope==="INT").length}));

          return <div style={S.col}>
            <P ac="#6366F1">
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                <div>
                  <div style={{fontSize:15,fontWeight:800,color:"#A5B4FC"}}>📝 기록관리 학술 연구 코너</div>
                  <div style={{fontSize:9,color:"#4B5563",marginTop:2}}>국내·해외 주요 논문 {PAPERS.length}편 | 학술지 {JOURNALS.length}종 | 분야 {RS_FIELDS.length-1}개</div>
                </div>
                <div style={{display:"flex",gap:2}}>
                  {[{v:"papers",l:"📄 논문"},{v:"journals",l:"📰 학술지"},{v:"report",l:"📋 보고서 활용"}].map(s=>
                    <button key={s.v} onClick={()=>setRsView(s.v)} style={{padding:"5px 10px",borderRadius:14,border:"1px solid "+(rsView===s.v?"#6366F1":"#1E293B"),background:rsView===s.v?"#6366F112":"transparent",color:rsView===s.v?"#A5B4FC":"#334155",cursor:"pointer",fontSize:10,fontWeight:rsView===s.v?700:400}}>{s.l}</button>
                  )}
                </div>
              </div>
            </P>
            {rsView==="papers" && <>
              <P ac="#8B5CF6">
                <div style={{fontSize:12,fontWeight:700,color:"#C4B5FD",marginBottom:8}}>📊 분야별 연구 현황</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:4}}>
                  {fieldStats.map(f=><div key={f.id} onClick={()=>setRsCat(f.id===rsCat?"ALL":f.id)} style={{padding:"6px 8px",borderRadius:6,background:rsCat===f.id?"rgba(139,92,246,0.15)":"rgba(0,0,0,0.15)",border:"1px solid "+(rsCat===f.id?f.c+"40":"transparent"),cursor:"pointer",textAlign:"center"}}>
                    <div style={{fontSize:14}}>{f.ic}</div>
                    <div style={{fontSize:9,fontWeight:700,color:f.c}}>{f.lb}</div>
                    <div style={S.f7}>국내 {f.krCnt} · 해외 {f.intCnt}</div>
                  </div>)}
                </div>
              </P>
              <div style={{display:"flex",gap:3,alignItems:"center"}}>
                <span style={{fontSize:9,color:"#4B5563"}}>범위:</span>
                {[{v:"all",l:"전체"},{v:"kr",l:"🇰🇷 국내"},{v:"int",l:"🌍 해외"}].map(s=>
                  <button key={s.v} onClick={()=>setRsScope(s.v)} style={{padding:"3px 10px",borderRadius:10,border:"1px solid "+(rsScope===s.v?"#6366F1":"#1E293B"),background:rsScope===s.v?"#6366F112":"transparent",color:rsScope===s.v?"#A5B4FC":"#334155",cursor:"pointer",fontSize:9,fontWeight:rsScope===s.v?700:400}}>{s.l}</button>
                )}
                <span style={{fontSize:9,color:"#4B5563",marginLeft:6}}>{filtered.length}편</span>
                {rsCat!=="ALL" && <button onClick={()=>setRsCat("ALL")} style={{padding:"2px 8px",borderRadius:8,border:"1px solid #374151",background:"transparent",color:"#9CA3AF",cursor:"pointer",fontSize:8}}>✕ 필터초기화</button>}
              </div>
              {filtered.sort((a,b)=>b.year-a.year||b.cite-a.cite).map(p=>{
                const j=JOURNALS.find(j=>j.id===p.journal);
                const fld=RS_FIELDS.find(f=>f.id===p.field);
                return <div key={p.id} style={{padding:"8px 10px",borderRadius:8,background:T.panelBg,border:"1px solid "+(fld?.c||"#374151")+"20"}}>
                  <div style={{display:"flex",alignItems:"flex-start",gap:6}}>
                    <div style={{minWidth:28,textAlign:"center",paddingTop:2}}>
                      <span style={{fontSize:7,background:p.scope==="KR"?"#1E40AF":"#7C2D12",color:"white",padding:"1px 4px",borderRadius:3,fontWeight:700}}>{p.scope==="KR"?"국내":"해외"}</span>
                      <div style={{fontSize:7,color:fld?.c,marginTop:2}}>{fld?.ic}</div>
                    </div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:10,fontWeight:700,color:T.text,lineHeight:1.4}}>{p.title}</div>
                      <div style={{fontSize:8,color:T.textSub,marginTop:2}}>{p.authors} ({p.year})</div>
                      <div style={{display:"flex",alignItems:"center",gap:4,marginTop:2}}>
                        <span style={{fontSize:8,color:"#6366F1",fontWeight:600}}>{j?.name||p.journal}</span>
                        <span style={S.f7}>{p.vol}</span>
                        {p.doi && <span style={{fontSize:7,color:"#374151"}}>DOI:{p.doi.slice(0,25)}...</span>}
                      </div>
                      <div style={{display:"flex",gap:3,marginTop:4,flexWrap:"wrap",alignItems:"center"}}>
                        {p.tags.slice(0,4).map((t,i)=><span key={i} style={{fontSize:7,background:fld?.c+"12",color:fld?.c,padding:"1px 5px",borderRadius:6,border:"1px solid "+fld?.c+"25"}}>{t}</span>)}
                        <span style={{fontSize:7,color:"#F59E0B",fontWeight:700,marginLeft:4}}>📌 인용 {p.cite}회</span>
                        {p.forEdu && <span style={{fontSize:6,background:"#10B98120",color:"#10B981",padding:"1px 4px",borderRadius:3}}>교육활용</span>}
                        {p.forTrip && <span style={{fontSize:6,background:"#0EA5E920",color:"#0EA5E9",padding:"1px 4px",borderRadius:3}}>견학연계</span>}
                        {p.forReport && <span style={{fontSize:6,background:"#F59E0B20",color:"#F59E0B",padding:"1px 4px",borderRadius:3}}>보고서</span>}
                      </div>
                    </div>
                  </div>
                </div>;
              })}
            </>}
            {rsView==="journals" && <>
              <P ac="#0891B2">
                <div style={{fontSize:12,fontWeight:700,color:"#67E8F9",marginBottom:8}}>📰 국내 주요 학술지</div>
                {JOURNALS.filter(j=>j.scope==="KR").map(j=><div key={j.id} style={{marginBottom:8,padding:"8px 10px",borderRadius:8,background:T.panelBg}}>
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <B c="#0891B2">{j.grade}</B>
                    <span style={{fontSize:11,fontWeight:700,color:"#67E8F9"}}>{j.name}</span>
                    <span style={S.f7}>({j.since}~)</span>
                  </div>
                  <div style={{fontSize:8,color:T.textSub,marginTop:2}}>{j.eng}</div>
                  <div style={{fontSize:8,color:"#4B5563",marginTop:1}}>{j.desc}</div>
                  <div style={{display:"flex",gap:8,marginTop:4,fontSize:8}}>
                    <span style={{color:"#10B981"}}>📊 IF: {j.impact}</span>
                    <span style={{color:T.textSub}}>📄 누적 {j.papers}편</span>
                    <span style={{color:T.textSub}}>{j.freq}</span>
                    <span style={{color:T.textSub}}>ISSN: {j.issn}</span>
                  </div>
                </div>)}
              </P>
              <P ac="#7C3AED">
                <div style={{fontSize:12,fontWeight:700,color:"#C4B5FD",marginBottom:8}}>🌍 해외 주요 학술지</div>
                {JOURNALS.filter(j=>j.scope==="INT").map(j=><div key={j.id} style={{marginBottom:8,padding:"8px 10px",borderRadius:8,background:T.panelBg}}>
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <B c="#7C3AED">{j.grade}</B>
                    <span style={{fontSize:11,fontWeight:700,color:"#C4B5FD"}}>{j.name}</span>
                    <span style={S.f7}>({j.since}~)</span>
                  </div>
                  <div style={{fontSize:8,color:T.textSub,marginTop:2}}>{j.eng}</div>
                  <div style={{fontSize:8,color:"#4B5563",marginTop:1}}>{j.org} | {j.desc}</div>
                  <div style={{display:"flex",gap:8,marginTop:4,fontSize:8}}>
                    <span style={{color:"#10B981"}}>📊 IF: {j.impact}</span>
                    <span style={{color:T.textSub}}>📄 누적 {j.papers}편+</span>
                    <span style={{color:T.textSub}}>{j.freq}</span>
                    <span style={{color:T.textSub}}>ISSN: {j.issn}</span>
                  </div>
                </div>)}
              </P>
              <P ac="#F59E0B">
                <div style={{fontSize:12,fontWeight:700,color:"#FCD34D",marginBottom:8}}>🔗 논문 검색 플랫폼</div>
                <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:4}}>
                  {[
                    {name:"KCI (한국학술지인용색인)",url:"kci.go.kr",desc:"국내 등재학술지 통합 검색·인용분석",scope:"국내"},
                    {name:"DBpia",url:"dbpia.co.kr",desc:"국내 학술논문 원문 제공",scope:"국내"},
                    {name:"RISS (학술연구정보서비스)",url:"riss.kr",desc:"학위논문·학술지·단행본 통합검색",scope:"국내"},
                    {name:"earticle",url:"earticle.net",desc:"학술논문 원문 서비스",scope:"국내"},
                    {name:"Google Scholar",url:"scholar.google.com",desc:"글로벌 학술문헌 통합 검색",scope:"국제"},
                    {name:"Scopus",url:"scopus.com",desc:"Elsevier 인용 데이터베이스",scope:"국제"},
                    {name:"Web of Science",url:"webofscience.com",desc:"Clarivate 인용색인",scope:"국제"},
                    {name:"JSTOR",url:"jstor.org",desc:"인문·사회과학 아카이브 학술DB",scope:"국제"}].map((p,i)=><div key={i} style={{padding:"5px 8px",borderRadius:6,background:T.panelBg}}>
                    <div style={{fontSize:9,fontWeight:700,color:"#FCD34D"}}>{p.name}</div>
                    <div style={{fontSize:8,color:T.textSub,marginTop:1}}>{p.desc}</div>
                    <div style={S.f7}>🌐 {p.url} | {p.scope}</div>
                  </div>)}
                </div>
              </P>
            </>}
            {rsView==="report" && <>
              <P ac="#10B981">
                <div style={{fontSize:12,fontWeight:700,color:"#6EE7B7",marginBottom:8}}>📋 교육 프로그램 연계 논문</div>
                <div style={{fontSize:9,color:"#4B5563",marginBottom:8}}>교육·연수 교재 및 참고문헌으로 활용 가능한 논문</div>
                {PAPERS.filter(p=>p.forEdu).sort((a,b)=>b.cite-a.cite).map(p=>{
                  const fld=RS_FIELDS.find(f=>f.id===p.field);
                  return <div key={p.id} style={{display:"flex",gap:6,alignItems:"center",marginBottom:4,padding:"4px 6px",borderRadius:5,background:T.panelBg}}>
                    <span style={{fontSize:7,background:p.scope==="KR"?"#1E40AF":"#7C2D12",color:"white",padding:"1px 3px",borderRadius:2,minWidth:18,textAlign:"center"}}>{p.scope==="KR"?"KR":"INT"}</span>
                    <span style={{fontSize:7,color:fld?.c}}>{fld?.ic}</span>
                    <span style={{fontSize:9,color:(T.id==="light")?"#475569":T.text,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.title}</span>
                    <span style={S.f7}>{p.year}</span>
                    <span style={{fontSize:7,color:"#F59E0B"}}>인용{p.cite}</span>
                  </div>;
                })}
              </P>
              <P ac="#0EA5E9">
                <div style={{fontSize:12,fontWeight:700,color:"#7DD3FC",marginBottom:8}}>🧭 견학 연계 논문</div>
                <div style={{fontSize:9,color:"#4B5563",marginBottom:8}}>견학 전 사전학습 및 견학보고서 참고문헌으로 활용</div>
                {PAPERS.filter(p=>p.forTrip).map(p=>{
                  const fld=RS_FIELDS.find(f=>f.id===p.field);
                  return <div key={p.id} style={{display:"flex",gap:6,alignItems:"center",marginBottom:4,padding:"4px 6px",borderRadius:5,background:T.panelBg}}>
                    <span style={{fontSize:7,color:fld?.c}}>{fld?.ic}</span>
                    <span style={{fontSize:9,color:(T.id==="light")?"#475569":T.text,flex:1}}>{p.title}</span>
                    <span style={S.f7}>{p.authors} ({p.year})</span>
                  </div>;
                })}
              </P>
              <P ac="#F59E0B">
                <div style={{fontSize:12,fontWeight:700,color:"#FCD34D",marginBottom:8}}>📊 보고서·정책 제안용 논문</div>
                <div style={{fontSize:9,color:"#4B5563",marginBottom:8}}>기관 보고서, 정책보고서, 사업계획서의 근거자료로 인용 가능</div>
                {PAPERS.filter(p=>p.forReport).sort((a,b)=>b.cite-a.cite).slice(0,12).map(p=>{
                  const fld=RS_FIELDS.find(f=>f.id===p.field);
                  return <div key={p.id} style={{display:"flex",gap:6,alignItems:"center",marginBottom:4,padding:"4px 6px",borderRadius:5,background:T.panelBg}}>
                    <span style={{fontSize:7,background:p.scope==="KR"?"#1E40AF":"#7C2D12",color:"white",padding:"1px 3px",borderRadius:2,minWidth:18,textAlign:"center"}}>{p.scope==="KR"?"KR":"INT"}</span>
                    <span style={{fontSize:7,color:fld?.c}}>{fld?.ic}</span>
                    <span style={{fontSize:9,color:(T.id==="light")?"#475569":T.text,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.title}</span>
                    <span style={{fontSize:7,color:"#F59E0B",fontWeight:700}}>인용{p.cite}</span>
                  </div>;
                })}
              </P>
              <P ac="#7C3AED">
                <div style={{fontSize:12,fontWeight:700,color:"#C4B5FD",marginBottom:8}}>✍️ 참고문헌 작성 가이드</div>
                {[
                  {style:"KCI/한국식",example:"강윤아, 오효정. (2023). 전자기록관리 업무 및 기록정보서비스에서의 생성형 AI 기술 활용. 한국기록관리학회지, 23(4), 179-200."},
                  {style:"APA 7th",example:"Kang, Y., & Oh, H. (2023). Application of generative AI technology in electronic records management. Journal of Korean Society of Archives and Records Management, 23(4), 179-200."},
                  {style:"Chicago",example:"강윤아, 오효정. \"전자기록관리 업무 및 기록정보서비스에서의 생성형 AI 기술 활용.\" 한국기록관리학회지 23, no. 4 (2023): 179-200."}].map((s,i)=><div key={i} style={{marginBottom:6,padding:"6px 8px",borderRadius:6,background:T.panelBg}}>
                  <div style={{fontSize:9,fontWeight:700,color:"#C4B5FD"}}>{s.style}</div>
                  <div style={{fontSize:8,color:T.textSub,marginTop:2,fontStyle:"italic",lineHeight:1.4}}>{s.example}</div>
                </div>)}
              </P>
            </>}

            <RL items={[{ic:"🎒",lb:"진학가이드",t:"academy"},{ic:"🎓",lb:"교육관리",t:"eduMgmt"},{ic:"📚",lb:"법령DB",t:"laws"},{ic:"🤖",lb:"에이전트",t:"agents"}]} c="#EC4899" setTab={setTab} />
            <AIQ webSearch={true} title="AI 연구 도우미" placeholder="예: 기록관리 분야 AI 활용 최신 연구동향은?" systemPrompt="한국 기록관리학 연구 전문가입니다. 학술 연구동향, 방법론, 관련 이론을 3~5문장으로 답하세요. 주요 학술지(JKSARM, KOSIM, KLISS)를 참고하세요." contextFn={()=>""+INSTITUTIONS.length+"개 기관 데이터 기반"}/>
            <NavLinks current="research" />
          </div>;
        })()}

        {tab === "academy" && (()=>{
          const SCHOOLS = [

            {id:"SNU",name:"서울대학교",dept:"인문대학 협동과정 기록학전공",degree:"석사·박사",type:"국립",scope:"KR",since:2002,region:"서울",capacity:10,grads:200,faculty:[{n:"이승휘",r:"교수",s:"기록관리 정책·법제도"},{n:"정긍식",r:"교수",s:"한국법제사·고문서"}],curriculum:["기록관리학개론","기록의 평가·수집","기록정리·기술","전자기록관리","기록보존론","기록관리법제"],features:["인문대학 협동과정(국사학+문헌정보학+사회학)","국내 최고 수준 연구역량","국가기록원·서울기록원 연계"],alumni:["다수 국가기록원·대학 기록관 전문요원 배출"],url:"archivist.snu.ac.kr"},
            {id:"EWHA",name:"이화여자대학교",dept:"일반대학원 문헌정보학과 기록관리학전공 / 정책과학대학원",degree:"석사·박사",type:"사립",scope:"KR",since:2000,region:"서울",capacity:15,grads:350,faculty:[{n:"정연경",r:"교수",s:"기록관리학 교육·북미 비교연구"},{n:"김지현",r:"교수",s:"디지털아카이빙·보존"}],curriculum:["기록관리학개론","기록관리실습","디지털보존","기록정보서비스","기록관리법규","메타데이터"],features:["국내 최대 기록관리학 교육기관(일반+정책대학원 이원화)","한국기록관리학회지 발행기관","정연경 교수: 기록전문직 양성 연구 선도"],alumni:["한국기록관리학회 핵심 인력 다수 배출"],url:"lis.ewha.ac.kr"},
            {id:"MJU",name:"명지대학교",dept:"기록정보과학전문대학원",degree:"석사",type:"사립",scope:"KR",since:2004,region:"서울",capacity:30,grads:500,faculty:[{n:"이해영",r:"교수",s:"기록정보서비스·이용자연구"},{n:"임진희",r:"교수",s:"전자기록관리·장기보존"}],curriculum:["기록관리전공","문화자원기록전공","데이터기록전공","기록관리실습(필수)"],features:["국내 유일 기록관리 전문대학원","3개 세부전공(기록관리·문화자원기록·데이터기록)","현장실습 필수","최다 졸업생 배출"],alumni:["전국 공공기관 기록물관리전문요원 최다 배출"],url:"record.mju.ac.kr"},
            {id:"HUFS",name:"한국외국어대학교",dept:"일반대학원 정보기록학과",degree:"석사·박사",type:"사립",scope:"KR",since:2005,region:"서울",capacity:12,grads:180,faculty:[{n:"이영학",r:"교수",s:"기록학 이론·역사기록"},{n:"방재현",r:"교수",s:"AI·기계학습 기록관리"}],curriculum:["기록학개론","기록물분류·기술","전자기록관리","기록보존","디지털아카이빙"],features:["정보기록학 독립학과","AI·기록관리 융합 연구 강점","방재현 교수: AI 기록관리 선구자"],alumni:["AI기반 기록관리 전문인력 배출"],url:"hufs.ac.kr"},
            {id:"CAU",name:"중앙대학교",dept:"일반대학원 문헌정보학과 기록관리학전공",degree:"석사·박사",type:"사립",scope:"KR",since:2001,region:"서울",capacity:10,grads:180,faculty:[{n:"김유승",r:"교수",s:"기록정보서비스·공공기록관리"},{n:"김학래",r:"교수",s:"지식정보학·데이터과학"}],curriculum:["기록관리학개론","기록정리기술론","전자기록관리","기록정보서비스","기록관리법규연구"],features:["문헌정보학과 내 기록관리학전공","데이터과학·AI 연계 교육","김유승 교수: 의정활동기록 연구"],alumni:[],url:"cau.ac.kr"},
            {id:"PNU",name:"부산대학교",dept:"일반대학원 문헌정보학과 기록관리학전공",degree:"석사·박사",type:"국립",scope:"KR",since:2000,region:"부산",capacity:8,grads:150,faculty:[{n:"설문원",r:"교수",s:"기록물평가·선별·기록관리체계"},{n:"이은주",r:"교수",s:"기록정보서비스·이용자"}],curriculum:["기록관리학개론","기록물평가론","기록관리실습","전자기록관리시스템"],features:["2000년 가을 협동과정 설립→2019년 문헌정보학과 전공 개편","설문원 교수: 공공기록물 평가 권위자","국가기록원 역사기록관(부산) 인접"],alumni:[],url:"lais.pusan.ac.kr"},
            {id:"JNU",name:"전북대학교",dept:"일반대학원 기록관리학과/문헌정보학과",degree:"석사·박사",type:"국립",scope:"KR",since:2001,region:"전북",capacity:8,grads:120,faculty:[{n:"오효정",r:"교수",s:"AI·텍스트마이닝·디지털아카이빙"},{n:"박태연",r:"교수",s:"기록관리시스템·데이터분석"}],curriculum:["기록관리학개론","디지털기록관리","기록정보서비스","보존과학"],features:["문화융복합아카이빙연구소 운영","오효정 교수: 생성형AI 기록관리 선도 연구","NRF 연구과제 다수"],alumni:[],url:"jbnu.ac.kr"},
            {id:"CNU",name:"충남대학교",dept:"대학원 기록학과(협동과정)",degree:"석사·박사",type:"국립",scope:"KR",since:2000,region:"대전",capacity:8,grads:120,faculty:[{n:"박지태",r:"교수",s:"기록관리 이론·정책"},{n:"이재윤",r:"교수(겸)",s:"계량정보학"}],curriculum:["기록관리학개론","기록물정리기술","보존관리론","기록관리법제"],features:["문헌정보학+국사학+사학 협동과정","국가기록원 본원(대전) 인접 지리적 이점","2000년 국내 초기 개설"],alumni:[],url:"human.cnu.ac.kr"},
            {id:"HNU",name:"한남대학교",dept:"일반대학원 기록관리학과",degree:"석사·박사",type:"사립",scope:"KR",since:2001,region:"대전",capacity:8,grads:100,faculty:[{n:"김익한",r:"교수",s:"기록학 이론·아키비스트윤리"}],curriculum:["기록관리학개론","한국기록관리역사","외국기록관리역사","기록관경영론","고문서세미나"],features:["기록관리학 독립학과","역사학 기반 전통적 기록학 강점","김익한 교수: 기록학 이론·윤리"],alumni:[],url:"gra.hannam.ac.kr"},
            {id:"JBU",name:"중부대학교",dept:"휴먼텍대학원 기록물관리학과",degree:"석사",type:"사립",scope:"KR",since:2003,region:"충남",capacity:10,grads:80,faculty:[{n:"김상호",r:"교수",s:"기록관리실무"}],curriculum:["기록관리학개론","기록물분류기술","전자기록관리","기록보존관리"],features:["야간·직장인 대상 교육과정","실무 중심 커리큘럼"],alumni:[],url:"joongbu.ac.kr"},

            {id:"UMICH",name:"University of Michigan",dept:"School of Information - Archives & Records Management",degree:"MSI",type:"Public",scope:"INT",since:1926,region:"미국 미시간",capacity:30,grads:2000,faculty:[{n:"Paul Conway",r:"Prof.",s:"Digital preservation"},{n:"Margaret Hedstrom",r:"Prof.Emerita",s:"Electronic records, digital archives"}],curriculum:["Archival Access Systems","Preservation of Information","Digital Curation","Records Management"],features:["US News Top 5 Information School","InterPARES 프로젝트 참여","강력한 디지털보존 연구"],alumni:["다수 NARA·미국 국립기관 아키비스트"],url:"si.umich.edu"},
            {id:"SIMMONS",name:"Simmons University",dept:"School of Library & Information Science - Archives Management",degree:"MS(LIS)",type:"Private",scope:"INT",since:1902,region:"미국 보스턴",capacity:25,grads:1500,faculty:[{n:"Anastasia Weigle",r:"Assoc.Prof.",s:"Archives Management"}],curriculum:["Archives Management","Archival Access","Managing Electronic Records","Preservation","인턴십 필수(60시간)"],features:["US News #1 Archives & Preservation","100% 온라인 가능","뉴잉글랜드 역사자원 접근"],alumni:["Steven D. Booth(SAA Fellow, Getty Research Institute)"],url:"simmons.edu"},
            {id:"UBC",name:"University of British Columbia",dept:"School of Information - Master of Archival Studies",degree:"MAS",type:"Public",scope:"INT",since:1981,region:"캐나다 밴쿠버",capacity:20,grads:800,faculty:[{n:"Luciana Duranti",r:"Prof.",s:"Archival theory, InterPARES"},{n:"Jenny Bunn",r:"Assoc.Prof.",s:"Archival description"}],curriculum:["Archival Theory","Appraisal","Digital Records Forensics","Preservation"],features:["InterPARES 프로젝트 본거지","Luciana Duranti: 세계적 기록학 이론가","캐나다 기록학 최고 명문"],alumni:["국제 기록학 리더 다수"],url:"slais.ubc.ca"},
            {id:"UCL",name:"University College London",dept:"Department of Information Studies - Archives & Records Management",degree:"MA",type:"Public",scope:"INT",since:1919,region:"영국 런던",capacity:25,grads:1200,faculty:[{n:"Elizabeth Shepherd",r:"Prof.Emerita",s:"Records management legislation"},{n:"Andrew Flinn",r:"Prof.",s:"Community archives"}],curriculum:["Archives Theory & Practice","Records Management","Digital Preservation","Community Archives"],features:["영국 기록학 최고 명문","Archives and Records 학술지 연계","Andrew Flinn: 커뮤니티 아카이브 세계적 권위자"],alumni:["영국 National Archives 다수 인력"],url:"ucl.ac.uk/information-studies"},
            {id:"MONASH",name:"Monash University",dept:"Faculty of IT - Information Technology (Archives & Recordkeeping)",degree:"Master",type:"Public",scope:"INT",since:1990,region:"호주 멜버른",capacity:20,grads:600,faculty:[{n:"Sue McKemmish",r:"Prof.Emerita",s:"Recordkeeping, archival multiverse"},{n:"Frank Upward",r:"Assoc.Prof.",s:"Records continuum model"}],curriculum:["Recordkeeping Theory","Digital Recordkeeping","Indigenous Archives","Information Governance"],features:["Records Continuum Model 발원지","Sue McKemmish: Archival Multiverse 이론","호주·아시아태평양 기록학 중심"],alumni:["호주 National Archives, 아시아 각국 기록기관"],url:"monash.edu"}];

          const filtered = SCHOOLS.filter(s=>acScope==="all"||(acScope==="kr"&&s.scope==="KR")||(acScope==="int"&&s.scope==="INT"));
          const krSchools = SCHOOLS.filter(s=>s.scope==="KR");
          const intSchools = SCHOOLS.filter(s=>s.scope==="INT");

          return <div style={S.col}>
            <P ac="#EC4899">
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                <div>
                  <div style={{fontSize:15,fontWeight:800,color:"#F9A8D4"}}>🎒 기록관리학 진학 가이드</div>
                  <div style={{fontSize:9,color:"#4B5563",marginTop:2}}>국내 {krSchools.length}개 · 해외 {intSchools.length}개 대학(원) | 기록관리 분야의 꿈을 응원합니다!</div>
                </div>
                <div style={{display:"flex",gap:2}}>
                  {[{v:"schools",l:"🏫 대학원"},{v:"career",l:"💼 진로안내"},{v:"people",l:"👤 주요인물"}].map(s=>
                    <button key={s.v} onClick={()=>setAcView(s.v)} style={{padding:"5px 10px",borderRadius:14,border:"1px solid "+(acView===s.v?"#EC4899":"#1E293B"),background:acView===s.v?"#EC489912":"transparent",color:acView===s.v?"#F9A8D4":"#334155",cursor:"pointer",fontSize:10,fontWeight:acView===s.v?700:400}}>{s.l}</button>
                  )}
                </div>
              </div>
            </P>

            {acView==="schools" && <>
              <div style={{display:"flex",gap:3,alignItems:"center"}}>
                {[{v:"all",l:"전체 "+SCHOOLS.length+"개"},{v:"kr",l:"🇰🇷 국내 "+krSchools.length+"개"},{v:"int",l:"🌍 해외 "+intSchools.length+"개"}].map(s=>
                  <button key={s.v} onClick={()=>setAcScope(s.v)} style={{padding:"3px 10px",borderRadius:10,border:"1px solid "+(acScope===s.v?"#EC4899":"#1E293B"),background:acScope===s.v?"#EC489912":"transparent",color:acScope===s.v?"#F9A8D4":"#334155",cursor:"pointer",fontSize:9,fontWeight:acScope===s.v?700:400}}>{s.l}</button>
                )}
              </div>
              <div style={{display:"grid",gridTemplateColumns:gc("repeat(5,1fr)"),gap:4}}>
                {[
                  {l:"총 대학원",v:SCHOOLS.length,u:"개",c:"#EC4899"},
                  {l:"국내",v:krSchools.length,u:"개",c:"#3B82F6"},
                  {l:"해외",v:intSchools.length,u:"개",c:"#8B5CF6"},
                  {l:"연간정원(국내추정)",v:krSchools.reduce((s,x)=>s+x.capacity,0),u:"명",c:"#10B981"},
                  {l:"누적졸업생(추정)",v:Math.round(SCHOOLS.reduce((s,x)=>s+x.grads,0)/100)*100+"+",u:"명",c:"#F59E0B"}].map((s,i)=><P key={i} style={{textAlign:"center",padding:8}}><div style={S.f7}>{s.l}</div><div style={{fontSize:16,fontWeight:800,color:s.c}}>{s.v}<span style={{fontSize:7}}>{s.u}</span></div></P>)}
              </div>
              {filtered.map(s=><P key={s.id} ac={s.scope==="KR"?"#3B82F6":"#8B5CF6"}>
                <div style={{display:"flex",alignItems:"flex-start",gap:8}}>
                  <div style={{minWidth:50,textAlign:"center"}}>
                    <span style={{fontSize:7,background:s.scope==="KR"?"#1E40AF":"#5B21B6",color:"white",padding:"1px 5px",borderRadius:3,fontWeight:700}}>{s.scope==="KR"?"국내":"해외"}</span>
                    <div style={{fontSize:7,color:"#4B5563",marginTop:2}}>{s.type}</div>
                    <div style={{fontSize:7,color:T.textSub}}>{s.since}~</div>
                  </div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:12,fontWeight:800,color:s.scope==="KR"?"#93C5FD":"#C4B5FD"}}>{s.name}</div>
                    <div style={S.f9a}>{s.dept}</div>
                    <div style={{display:"flex",gap:6,marginTop:4,fontSize:8}}>
                      <span style={{color:"#10B981"}}>📋 {s.degree}</span>
                      <span style={{color:"#F59E0B"}}>👥 정원 ~{s.capacity}명</span>
                      <span style={{color:T.textSub}}>🎓 졸업생 {s.grads}명+</span>
                      <span style={{color:"#4B5563"}}>📍 {s.region}</span>
                    </div>
                    <div style={{marginTop:6}}>
                      <div style={{fontSize:8,fontWeight:700,color:(T.id==="light")?"#475569":T.text}}>👨‍🏫 교수진</div>
                      <div style={{display:"flex",gap:3,marginTop:2,flexWrap:"wrap"}}>
                        {s.faculty.map((f,i)=><span key={i} style={{fontSize:7,padding:"2px 6px",background:T.panelBg,borderRadius:6,color:T.textSub}}><span style={{color:T.text,fontWeight:600}}>{f.n}</span> {f.r} · {f.s}</span>)}
                      </div>
                    </div>
                    <div style={{marginTop:4}}>
                      <div style={{fontSize:8,fontWeight:700,color:(T.id==="light")?"#475569":T.text}}>📚 주요 교과목</div>
                      <div style={{display:"flex",gap:2,marginTop:2,flexWrap:"wrap"}}>
                        {s.curriculum.slice(0,6).map((c,i)=><span key={i} style={{fontSize:7,padding:"1px 5px",background:s.scope==="KR"?"rgba(59,130,246,0.1)":"rgba(139,92,246,0.1)",color:s.scope==="KR"?"#60A5FA":"#A78BFA",borderRadius:6}}>{c}</span>)}
                      </div>
                    </div>
                    <div style={{marginTop:4}}>
                      {s.features.map((f,i)=><div key={i} style={{fontSize:8,color:T.textSub,display:"flex",gap:3,alignItems:"flex-start"}}>
                        <span style={{color:"#F59E0B"}}>★</span><span>{f}</span>
                      </div>)}
                    </div>
                  </div>
                </div>
              </P>)}
            </>}

            {acView==="career" && <>
              <P ac="#10B981">
                <div style={{fontSize:12,fontWeight:700,color:"#6EE7B7",marginBottom:8}}>💼 기록물관리전문요원이 되려면?</div>
                {[
                  {step:"1️⃣",title:"자격 요건 확인",desc:"공공기록물법 시행령 제78조: 기록관리학 석사학위 취득 → 기록물관리 전문요원 자격 자동 부여"},
                  {step:"2️⃣",title:"대학원 진학",desc:"기록관리학 교육과정 운영 대학원(25개교 26개 과정) 중 선택. 석사 2년, 석박사 통합 4~5년"},
                  {step:"3️⃣",title:"핵심 교과 이수",desc:"기록관리학개론, 기록물분류·기술, 전자기록관리, 기록보존, 기록관리법규, 기록관리실습 등 필수"},
                  {step:"4️⃣",title:"현장실습",desc:"국가기록원, 지방기록원, 공공기관 기록관 등에서 실습. 일부 대학원은 필수 과목"},
                  {step:"5️⃣",title:"취업·배치",desc:"중앙행정기관·지자체·교육청·국공립대학·공공기관 기록관에 전문요원으로 배치"}].map((s,i)=><div key={i} style={{display:"flex",gap:8,alignItems:"flex-start",marginBottom:8,padding:"6px 8px",borderRadius:6,background:T.panelBg}}>
                  <span style={{fontSize:16}}>{s.step}</span>
                  <div><div style={{fontSize:10,fontWeight:700,color:"#6EE7B7"}}>{s.title}</div><div style={{fontSize:9,color:T.textSub,marginTop:2}}>{s.desc}</div></div>
                </div>)}
              </P>
              <P ac="#0EA5E9">
                <div style={{fontSize:12,fontWeight:700,color:"#7DD3FC",marginBottom:8}}>🗺️ 진출 분야</div>
                <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:4}}>
                  {[
                    {field:"중앙행정기관",desc:"각 부처 기록관 전문요원",icon:"🏛️",demand:"높음"},
                    {field:"지방자치단체",desc:"시·도·시·군·구 기록관",icon:"🏢",demand:"높음"},
                    {field:"교육청·국공립대학",desc:"교육기관 기록관",icon:"🎓",demand:"보통"},
                    {field:"국가기록원·기록원",desc:"영구기록물관리기관",icon:"📦",demand:"보통"},
                    {field:"공공기관·공기업",desc:"공사·공단 기록관",icon:"⚡",demand:"높음"},
                    {field:"민간기업·아카이브",desc:"기업기록관·사립 아카이브",icon:"💼",demand:"증가중"},
                    {field:"디지털아카이빙",desc:"IT·디지털보존 전문",icon:"💾",demand:"급증"},
                    {field:"연구·교육",desc:"대학교수·연구원",icon:"🔬",demand:"보통"}].map((f,i)=><div key={i} style={{padding:"6px 8px",borderRadius:6,background:T.panelBg}}>
                    <div style={{display:"flex",alignItems:"center",gap:4}}>
                      <span style={{fontSize:14}}>{f.icon}</span>
                      <div>
                        <div style={{fontSize:9,fontWeight:700,color:"#7DD3FC"}}>{f.field}</div>
                        <div style={{fontSize:8,color:T.textSub}}>{f.desc}</div>
                      </div>
                    </div>
                    <div style={{fontSize:7,color:f.demand==="급증"?"#EF4444":f.demand==="높음"?"#F59E0B":"#10B981",textAlign:"right",fontWeight:600}}>수요: {f.demand}</div>
                  </div>)}
                </div>
              </P>
              <P ac="#F59E0B">
                <div style={{fontSize:12,fontWeight:700,color:"#FCD34D",marginBottom:8}}>📊 기록관리 전문직 현황</div>
                {[
                  {l:"전국 기록물관리전문요원",v:"약 800명+",d:"중앙+지방+교육+대학+공공기관"},
                  {l:"연간 신규 배출",v:"약 150~200명",d:"25개 대학원 석사과정 졸업"},
                  {l:"1인 기록관 비율",v:"약 70%+",d:"대부분 기관이 전문요원 1명 배치"},
                  {l:"평균 연봉(공공)",v:"4,000~5,500만원",d:"공무원·공공기관 보수체계 적용"}].map((s,i)=><div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4,padding:"4px 8px",borderRadius:5,background:T.panelBg}}>
                  <div><span style={{fontSize:9,fontWeight:700,color:"#FCD34D"}}>{s.l}</span><span style={{fontSize:7,color:"#4B5563",marginLeft:6}}>{s.d}</span></div>
                  <span style={{fontSize:10,fontWeight:800,color:T.text}}>{s.v}</span>
                </div>)}
              </P>
            </>}

            {acView==="people" && (()=>{
              const PF=[
                {id:"THEORY",lb:"기록학 이론",ic:"📖",c:"#8B5CF6"},
                {id:"POLICY",lb:"정책·법제도",ic:"⚖️",c:"#EF4444"},
                {id:"DIGITAL",lb:"디지털·전자기록",ic:"💾",c:"#3B82F6"},
                {id:"AI",lb:"AI·자동화",ic:"🤖",c:"#EC4899"},
                {id:"PRESERVE",lb:"보존·복원",ic:"🔬",c:"#10B981"},
                {id:"APPRAISAL",lb:"평가·분류·기술",ic:"📊",c:"#F59E0B"},
                {id:"SERVICE",lb:"서비스·활용",ic:"🎯",c:"#0EA5E9"},
                {id:"COMMUNITY",lb:"민간·공동체",ic:"🏘️",c:"#14B8A6"},
                {id:"EDUCATION",lb:"교육·전문직",ic:"🎓",c:"#6366F1"},
                {id:"HISTORY",lb:"역사기록·고문서",ic:"📜",c:"#A16207"}];
              const PP=[

                {n:"김익한",o:"한남대 교수",f:"THEORY",s:"KR",t:"기록학 이론 정립, 아키비스트 윤리, 한국기록학회 핵심"},
                {n:"곽건홍",o:"국가기록원(전 원장)",f:"THEORY",s:"KR",t:"국가기록관리 혁신, 기록학 담론 형성, 한국 기록문화 선도"},
                {n:"이영학",o:"한국외대 교수",f:"THEORY",s:"KR",t:"기록학 이론·역사기록, 한국기록학회 활동"},
                {n:"조영삼",o:"명지대 겸임교수",f:"THEORY",s:"KR",t:"아카이브 이론·기록문화, 시민기록 운동"},
                {n:"이경래",o:"한신대 교수",f:"THEORY",s:"KR",t:"기록학 사회적 역할, 기억·정의 담론"},
                {n:"김상호",o:"한국외대 박사",f:"THEORY",s:"KR",t:"기록물 가치론, 기록학 철학적 기초 연구"},
                {n:"나영선",o:"한남대 박사",f:"THEORY",s:"KR",t:"기록학 지식체계 연구, 기록관리학 정체성"},
                {n:"이광재",o:"한국외대 박사",f:"THEORY",s:"KR",t:"기록학적 관점의 정보공개, 알권리와 기록"},
                {n:"정기애",o:"한남대 박사",f:"THEORY",s:"KR",t:"기록의 해석과 맥락, 기록관리 담론 분석"},
                {n:"김효선",o:"이화여대 박사",f:"THEORY",s:"KR",t:"기록관리 패러다임 변화, 포스트커스터디 담론"},
                {n:"한봉숙",o:"한남대 강사",f:"THEORY",s:"KR",t:"기록관리 원칙의 현대적 재해석"},
                {n:"김태영",o:"중앙대 박사",f:"THEORY",s:"KR",t:"기록학 학제성 연구, 인접학문과의 관계"},
                {n:"서혜란",o:"한국외대 박사",f:"THEORY",s:"KR",t:"기록과 증거, 기록의 법적 기능 이론"},
                {n:"이재영",o:"부산대 박사",f:"THEORY",s:"KR",t:"기록학적 관점의 디지털전환 담론"},
                {n:"노명환",o:"한국외대 교수",f:"THEORY",s:"KR",t:"유럽 기록관리사 연구, 독일 기록학"},
                {n:"최영실",o:"이화여대 박사",f:"THEORY",s:"KR",t:"기록관리의 사회적 책무, 기록 투명성"},
                {n:"윤종수",o:"서울기록원 연구원",f:"THEORY",s:"KR",t:"기록의 생산맥락 연구, 출처주의 현대적 적용"},
                {n:"김진성",o:"명지대 박사",f:"THEORY",s:"KR",t:"기록과 권력관계, 비판적 기록학"},
                {n:"이승억",o:"한국학중앙연구원",f:"THEORY",s:"KR",t:"기록학과 역사학의 접점, 한국학 기록연구"},
                {n:"박성진",o:"국가기록원 연구관",f:"THEORY",s:"KR",t:"한국 근현대 기록관리 역사, 제도사"},

                {n:"이승휘",o:"서울대 교수",f:"POLICY",s:"KR",t:"공공기록물법 개정, 국가기록관리 체계 혁신 연구"},
                {n:"김명훈",o:"한성대 교수",f:"POLICY",s:"KR",t:"기록의 정보자산화, 각국 국립기록청 정책 비교"},
                {n:"박종연",o:"한양대 겸임교수",f:"POLICY",s:"KR",t:"한국기록전문가협회장, 기록물 기본법 제정 연구"},
                {n:"전수진",o:"충남대 교수",f:"POLICY",s:"KR",t:"기록관리 정책·제도, 공공기록물 관리체계"},
                {n:"안병우",o:"한신대 명예교수",f:"POLICY",s:"KR",t:"기록관리법 제정 기여, 한국 기록학 초창기"},
                {n:"이원규",o:"정부기록보존소(전)",f:"POLICY",s:"KR",t:"한국 현대 기록관리 초석, 정부기록관리 제도화"},
                {n:"이영남",o:"국가기록원 학예연구관",f:"POLICY",s:"KR",t:"국가기록관리 정책 기획, 기록관리 표준 개발"},
                {n:"조이현",o:"한국외대 박사",f:"POLICY",s:"KR",t:"기록관리 거버넌스, 지방기록물관리기관 정책"},
                {n:"송정숙",o:"부산대 강사",f:"POLICY",s:"KR",t:"부산지역 기록관리 정책, 지방기록원 설립 연구"},
                {n:"천권주",o:"서울기록원 부장",f:"POLICY",s:"KR",t:"서울기록원 설립 실무, 지방기록원 운영모델"},
                {n:"김장한",o:"한양대 박사",f:"POLICY",s:"KR",t:"기록관리 법규 비교 연구, 공공기록물법 해석"},
                {n:"최재호",o:"국가기록원",f:"POLICY",s:"KR",t:"기록관리 표준(ISO15489) 국내 도입 실무"},
                {n:"이진영",o:"한국기록전문가협회",f:"POLICY",s:"KR",t:"기록전문요원 처우·제도 개선 활동"},
                {n:"서은경",o:"한성대 교수",f:"POLICY",s:"KR",t:"정보정책, 기록관리 관련 법제도 연구"},
                {n:"최정태",o:"부산대 명예교수",f:"POLICY",s:"KR",t:"한국 기록관리학 초창기 교육, 부산대 기록학 설립"},
                {n:"배삼열",o:"국가기록원",f:"POLICY",s:"KR",t:"기록관리기관 평가제도, 성과관리"},
                {n:"유승원",o:"한국외대 박사",f:"POLICY",s:"KR",t:"대통령기록관리 제도 연구, 대통령기록물법"},
                {n:"이정훈",o:"국가기록원",f:"POLICY",s:"KR",t:"기록관리 기관운영평가, 공공표준 개발"},
                {n:"김희정",o:"중앙대 박사",f:"POLICY",s:"KR",t:"공공데이터·기록관리 정책 융합 연구"},
                {n:"정태영",o:"국가기록원",f:"POLICY",s:"KR",t:"국가기록관리 중장기 발전 계획 수립"},

                {n:"임진희",o:"명지대 교수",f:"DIGITAL",s:"KR",t:"전자기록 장기보존(PDF/A), 디지털보존 실무"},
                {n:"이소연",o:"덕성여대 교수",f:"DIGITAL",s:"KR",t:"전자기록관리시스템, 메타데이터, ISO표준"},
                {n:"현문수",o:"부산대 강사",f:"DIGITAL",s:"KR",t:"디지털 기록관리, 전자기록 진본성, 블록체인"},
                {n:"소현수",o:"국가기록원",f:"DIGITAL",s:"KR",t:"차세대 기록관리시스템(RMS) 개발"},
                {n:"주현우",o:"한국중부발전",f:"DIGITAL",s:"KR",t:"지능형 기록관리시스템(i-Works) 구축"},
                {n:"왕호성",o:"한국외대 박사",f:"DIGITAL",s:"KR",t:"온나라문서시스템, 행정정보시스템 기록관리"},
                {n:"류한조",o:"국가기록원",f:"DIGITAL",s:"KR",t:"CAMS(중앙기록관리시스템) 개발·운영"},
                {n:"오세라",o:"서울기록원",f:"DIGITAL",s:"KR",t:"디지털 아카이빙 플랫폼, 시민기록 디지털화"},
                {n:"이재용",o:"한컴 기술이사",f:"DIGITAL",s:"KR",t:"전자문서 장기보존포맷, 문서보안 기술"},
                {n:"김선태",o:"국가기록원",f:"DIGITAL",s:"KR",t:"디지털 객체 식별체계, URI 기반 기록관리"},
                {n:"정미리",o:"이화여대 박사",f:"DIGITAL",s:"KR",t:"웹 아카이빙, 소셜미디어 기록수집"},
                {n:"박민영",o:"명지대 박사",f:"DIGITAL",s:"KR",t:"클라우드 환경 전자기록관리, SaaS 모델"},
                {n:"최주호",o:"국가기록원",f:"DIGITAL",s:"KR",t:"전자기록 이관·인수 체계, OAIS 모델 적용"},
                {n:"구본혁",o:"서울시 정보기획관",f:"DIGITAL",s:"KR",t:"서울시 전자기록관리체계 구축"},
                {n:"한희정",o:"전북대 박사",f:"DIGITAL",s:"KR",t:"디지털 보존 메타데이터(PREMIS) 적용"},
                {n:"안대진",o:"명지대 박사",f:"DIGITAL",s:"KR",t:"전자기록 장기보존 전략, 에뮬레이션"},
                {n:"이지원",o:"이화여대 박사",f:"DIGITAL",s:"KR",t:"전자기록물 무결성 검증, 해시 알고리즘"},
                {n:"설재화",o:"전북대 박사과정",f:"DIGITAL",s:"KR",t:"NFT·블록체인 기반 기록 진본증명"},
                {n:"김영란",o:"국가기록원",f:"DIGITAL",s:"KR",t:"시청각기록물 디지털 변환 표준"},
                {n:"장효정",o:"한국외대 박사",f:"DIGITAL",s:"KR",t:"전자메일 기록관리, 메시지 아카이빙"},

                {n:"오효정",o:"전북대 교수",f:"AI",s:"KR",t:"생성형AI 기록관리 활용, 문화융복합아카이빙연구소장"},
                {n:"방재현",o:"한국외대 교수",f:"AI",s:"KR",t:"기록물 자동분류·딥러닝 기록관리 국내 최초 연구"},
                {n:"박태연",o:"전북대 교수",f:"AI",s:"KR",t:"기록관리시스템·데이터분석, 직제분석 자동화"},
                {n:"강윤아",o:"전북대 박사과정",f:"AI",s:"KR",t:"생성형AI 기록정보서비스 활용, NRF 연구"},
                {n:"김인택",o:"서울기록원",f:"AI",s:"KR",t:"인공지능 활용 지능형 기록관리 방안"},
                {n:"김현진",o:"전북대 연구원",f:"AI",s:"KR",t:"생산기관 직제분석 자동화, AI 기반 분류"},
                {n:"이승준",o:"KAIST 연구원",f:"AI",s:"KR",t:"자연어처리(NLP) 기록물 분석, 개체명인식"},
                {n:"최동운",o:"한국외대 박사",f:"AI",s:"KR",t:"딥러닝 기반 기록물 분류 모델 개발"},
                {n:"정영미",o:"연세대 교수",f:"AI",s:"KR",t:"텍스트마이닝, 자동색인, 정보검색 AI"},
                {n:"홍덕용",o:"공공기록관리 연구자",f:"AI",s:"KR",t:"공공기록관리 빅데이터 활용 방법 연구"},
                {n:"김용",o:"전북대 교수",f:"AI",s:"KR",t:"지능형 정보시스템, 기록관리 자동화 연구"},
                {n:"이수진",o:"명지대 박사",f:"AI",s:"KR",t:"OCR 기반 고문서 텍스트 추출 자동화"},
                {n:"최상희",o:"대구가톨릭대 교수",f:"AI",s:"KR",t:"텍스트분석, 기록물 자동분류 알고리즘"},
                {n:"윤충현",o:"국가기록원",f:"AI",s:"KR",t:"AI 기반 기록물 보존기간 자동책정 연구"},
                {n:"김민경",o:"전북대 박사과정",f:"AI",s:"KR",t:"GPT 기반 기록물 기술(Description) 자동생성"},
                {n:"서동민",o:"ETRI 연구원",f:"AI",s:"KR",t:"한국어 NLP 모델의 기록관리 응용"},
                {n:"이현정",o:"명지대 박사",f:"AI",s:"KR",t:"이미지 기록물 AI 자동분류, CNN 모델"},
                {n:"조성환",o:"한국외대 석사",f:"AI",s:"KR",t:"챗봇 기반 기록정보서비스 프로토타입"},
                {n:"정세라",o:"전북대 연구원",f:"AI",s:"KR",t:"AI 기반 개인정보 비식별처리 자동화"},
                {n:"유영문",o:"국가기록원",f:"AI",s:"KR",t:"AI 보존기간 책정 시범사업 추진"},

                {n:"박지선",o:"국가기록원",f:"PRESERVE",s:"KR",t:"종이기록물 산성화·탈산처리 효과 분석"},
                {n:"이미영",o:"국가기록원",f:"PRESERVE",s:"KR",t:"기록물 보존환경 모니터링 시스템 설계"},
                {n:"신동헌",o:"국가기록원",f:"PRESERVE",s:"KR",t:"기록물 보존처리·복원, 보존과학 실무"},
                {n:"양월운",o:"명지대 겸임",f:"PRESERVE",s:"KR",t:"기록물 매체 보존, 필름아카이브 보존"},
                {n:"김경훈",o:"한국문화재보존과학회",f:"PRESERVE",s:"KR",t:"한지 보존과학, 전통기록물 복원"},
                {n:"손계영",o:"국가기록원",f:"PRESERVE",s:"KR",t:"마이크로필름 기록물 디지털 변환·보존"},
                {n:"최윤정",o:"국가기록원",f:"PRESERVE",s:"KR",t:"시청각기록물(필름·사진) 보존처리"},
                {n:"이옥경",o:"명지대 박사",f:"PRESERVE",s:"KR",t:"종이기록물 해충방제, 훈증처리 연구"},
                {n:"홍완표",o:"국가기록원",f:"PRESERVE",s:"KR",t:"기록물 보존시설 설계·환경기준"},
                {n:"김현옥",o:"국립중앙박물관",f:"PRESERVE",s:"KR",t:"고문서·전적 보존복원 전문가"},
                {n:"유재은",o:"국가기록원",f:"PRESERVE",s:"KR",t:"디지털 매체 장기보존(CD/DVD/HDD)"},
                {n:"정승철",o:"한국학중앙연구원",f:"PRESERVE",s:"KR",t:"고문서 보존과학, 재질분석"},
                {n:"이인숙",o:"국립중앙도서관",f:"PRESERVE",s:"KR",t:"도서·기록물 대량 탈산처리 사업"},
                {n:"서지혜",o:"명지대 석사",f:"PRESERVE",s:"KR",t:"재난 대비 기록물 긴급복구 매뉴얼"},
                {n:"조수인",o:"문화재청",f:"PRESERVE",s:"KR",t:"국보·보물급 기록유산 보존관리"},
                {n:"김미란",o:"국가기록원",f:"PRESERVE",s:"KR",t:"전자매체 기록물 마이그레이션 전략"},
                {n:"박소영",o:"서울기록원",f:"PRESERVE",s:"KR",t:"서울시 시청각기록 디지털 복원"},
                {n:"이정민",o:"국가기록원",f:"PRESERVE",s:"KR",t:"보존처리 기술 표준·매뉴얼 개발"},
                {n:"최다은",o:"명지대 석사",f:"PRESERVE",s:"KR",t:"근대기록물 보존환경 최적조건 연구"},
                {n:"강승완",o:"국립해양박물관",f:"PRESERVE",s:"KR",t:"해양기록물·해도 보존복원 전문가"},

                {n:"설문원",o:"부산대 교수",f:"APPRAISAL",s:"KR",t:"공공기록물 평가 이론, 보존기간·기능분류"},
                {n:"이은주",o:"부산대 교수",f:"APPRAISAL",s:"KR",t:"기록정리·기술표준, 기록정보서비스"},
                {n:"김지현",o:"이화여대 교수",f:"APPRAISAL",s:"KR",t:"디지털아카이빙, ISO 30301 기록경영시스템"},
                {n:"남영준",o:"중앙대 교수",f:"APPRAISAL",s:"KR",t:"기록관리학 연구동향 분석, 정보관리학"},
                {n:"장로사",o:"한국외대 강사",f:"APPRAISAL",s:"KR",t:"한국 기록관리학 연구동향, 학제성 분석"},
                {n:"김태수",o:"연세대 명예교수",f:"APPRAISAL",s:"KR",t:"목록학·분류학, 기록물 조직론 기초"},
                {n:"이미화",o:"공주대 교수",f:"APPRAISAL",s:"KR",t:"자료조직·메타데이터, ISAD(G) 적용"},
                {n:"김성수",o:"충남대 교수",f:"APPRAISAL",s:"KR",t:"기록물 기술표준, 한국형 ISAD(G)"},
                {n:"박효순",o:"국가기록원",f:"APPRAISAL",s:"KR",t:"기록물 분류체계(BRM) 개발·운영"},
                {n:"송병호",o:"한국외대 박사",f:"APPRAISAL",s:"KR",t:"기록물 분류체계 재설계, 기능분류"},
                {n:"심세현",o:"명지대 석사",f:"APPRAISAL",s:"KR",t:"기록물 기술규칙 비교(ISAD/DACS/K)"},
                {n:"이원영",o:"국가기록원",f:"APPRAISAL",s:"KR",t:"기록물 보존기간 책정 기준표 개선"},
                {n:"조윤희",o:"부산대 박사",f:"APPRAISAL",s:"KR",t:"공공기록물 평가·폐기 의사결정 모형"},
                {n:"최영미",o:"서울기록원",f:"APPRAISAL",s:"KR",t:"서울시 기록물 분류체계·평가체계"},
                {n:"김현지",o:"이화여대 석사",f:"APPRAISAL",s:"KR",t:"연구데이터 기술 메타데이터 스키마"},
                {n:"이혜원",o:"전북대 박사",f:"APPRAISAL",s:"KR",t:"기능분류체계(BRM)와 기록분류 정합성"},
                {n:"정경희",o:"한성대 교수",f:"APPRAISAL",s:"KR",t:"학술정보 분류·조직, 기록정보 분류"},
                {n:"유현경",o:"국가기록원",f:"APPRAISAL",s:"KR",t:"기록물 유형별 평가 가이드라인"},
                {n:"배성중",o:"부산대 박사과정",f:"APPRAISAL",s:"KR",t:"AtoM 기반 기록물 기술·접근체계"},
                {n:"김건",o:"중앙대 박사",f:"APPRAISAL",s:"KR",t:"링크드데이터 기반 기록물 기술"},

                {n:"이해영",o:"명지대 교수",f:"SERVICE",s:"KR",t:"기록정보서비스·이용자연구, 최다졸업생 배출"},
                {n:"김유승",o:"중앙대 교수",f:"SERVICE",s:"KR",t:"기록정보서비스, 의정활동기록, 공공기록물"},
                {n:"김장환",o:"한국학중앙연구원",f:"SERVICE",s:"KR",t:"한국학 디지털아카이브, 장서각 기록 서비스"},
                {n:"백지원",o:"전북대 석사과정",f:"SERVICE",s:"KR",t:"고령자 기록정보서비스, 디지털 포용"},
                {n:"임소연",o:"중앙대 석사과정",f:"SERVICE",s:"KR",t:"국회기록보존소 의정활동기록서비스 개선"},
                {n:"김판준",o:"성균관대 교수",f:"SERVICE",s:"KR",t:"정보검색·이용자서비스, 기록정보 접근"},
                {n:"노영희",o:"건국대 교수",f:"SERVICE",s:"KR",t:"도서관·기록관 통합서비스, LAM 연계"},
                {n:"심원식",o:"성균관대 교수",f:"SERVICE",s:"KR",t:"디지털도서관·아카이브, 정보서비스 평가"},
                {n:"이수상",o:"부산대 교수",f:"SERVICE",s:"KR",t:"정보서비스론, 아카이브 이용자 행동"},
                {n:"이용재",o:"동의대 교수",f:"SERVICE",s:"KR",t:"공공도서관 기록서비스, 지역기록 활용"},
                {n:"박현영",o:"대통령기록관",f:"SERVICE",s:"KR",t:"대통령기록 전시·교육 서비스 운영"},
                {n:"한미경",o:"서울기록원",f:"SERVICE",s:"KR",t:"기록 전시기획, 시민 대상 기록활용"},
                {n:"윤대현",o:"국가기록원",f:"SERVICE",s:"KR",t:"기록정보 온라인 서비스(CARTS) 운영"},
                {n:"최민희",o:"이화여대 박사",f:"SERVICE",s:"KR",t:"기록관 교육프로그램 개발·효과분석"},
                {n:"장지숙",o:"명지대 석사",f:"SERVICE",s:"KR",t:"기록관 체험학습 프로그램 설계"},
                {n:"이진수",o:"한국학중앙연구원",f:"SERVICE",s:"KR",t:"한국학 기록 디지털 서비스, 시맨틱웹"},
                {n:"김서현",o:"대통령기록관",f:"SERVICE",s:"KR",t:"대통령기록 교육·체험 서비스 기획"},
                {n:"황진현",o:"국가기록원",f:"SERVICE",s:"KR",t:"기록물 열람·복제 서비스 제도"},
                {n:"유지원",o:"서울기록원",f:"SERVICE",s:"KR",t:"서울시 기록정보 공개·활용 플랫폼"},
                {n:"정영숙",o:"부산기록원 준비단",f:"SERVICE",s:"KR",t:"지방기록원 기록정보서비스 모델"},

                {n:"윤은하",o:"전북대 교수",f:"COMMUNITY",s:"KR",t:"민간기록관리, 지방기록물관리기관 역할"},
                {n:"손동유",o:"명지대 박사",f:"COMMUNITY",s:"KR",t:"민간 아카이브 활성화, 법·제도 모색"},
                {n:"이도순",o:"기록활동가",f:"COMMUNITY",s:"KR",t:"기록활동가 양성 교육 프로그램"},
                {n:"이연창",o:"연구자",f:"COMMUNITY",s:"KR",t:"관계형 아카이브 환경모형 연구"},
                {n:"권미현",o:"서울기록원",f:"COMMUNITY",s:"KR",t:"시민기록 수집·관리, 마을아카이브"},
                {n:"이호신",o:"한국외대 박사",f:"COMMUNITY",s:"KR",t:"마을공동체 아카이브, 주민참여 기록"},
                {n:"김명훈",o:"한국학중앙연구원",f:"COMMUNITY",s:"KR",t:"향토기록물 관리, 지역문화자원 아카이빙"},
                {n:"이승민",o:"이화여대 박사",f:"COMMUNITY",s:"KR",t:"기억기관 협력(LAM), 문화유산기관 연계"},
                {n:"최혜경",o:"인천시 기록관",f:"COMMUNITY",s:"KR",t:"시민참여 기록수집, 구술기록 프로젝트"},
                {n:"강민정",o:"성공회대 연구원",f:"COMMUNITY",s:"KR",t:"노동기록, 민주화운동 아카이브"},
                {n:"김주관",o:"민주화운동기념사업회",f:"COMMUNITY",s:"KR",t:"민주화운동 기록물 수집·DB 구축"},
                {n:"이정연",o:"경기기록원",f:"COMMUNITY",s:"KR",t:"경기도 마을기록 수집, 지역아카이브"},
                {n:"박미애",o:"여성가족부",f:"COMMUNITY",s:"KR",t:"여성기록, 젠더 아카이브 구축"},
                {n:"전병혁",o:"5·18기록관",f:"COMMUNITY",s:"KR",t:"5·18 민주화운동 기록물 UNESCO 등재"},
                {n:"이재인",o:"부산민주항쟁기념관",f:"COMMUNITY",s:"KR",t:"지역민주화운동 기록수집·전시"},
                {n:"장윤서",o:"서대문형무소역사관",f:"COMMUNITY",s:"KR",t:"독립운동 기록물 아카이빙, 시민교육"},
                {n:"김수현",o:"4·16기록저장소",f:"COMMUNITY",s:"KR",t:"세월호 기록물 수집·보존, 사회적 기록"},
                {n:"안은별",o:"한겨레 기록팀",f:"COMMUNITY",s:"KR",t:"미디어 아카이브, 신문기록 디지털화"},
                {n:"류영석",o:"전주시 기록관",f:"COMMUNITY",s:"KR",t:"지방자치단체 기록관리, 지역기록문화"},
                {n:"조은성",o:"제주4·3연구소",f:"COMMUNITY",s:"KR",t:"제주4·3 기록물 관리, 구술증언 아카이브"},

                {n:"정연경",o:"이화여대 교수",f:"EDUCATION",s:"KR",t:"기록전문직 양성 교육, 북미·한국 비교, 교육지침"},
                {n:"이윤정",o:"이화여대 박사",f:"EDUCATION",s:"KR",t:"한국 기록관리학 대학원 교육지침서 모형"},
                {n:"김순희",o:"전남대 교수",f:"EDUCATION",s:"KR",t:"기록관리 전문가 실무능력 교육 프로그램"},
                {n:"김수정",o:"전북대 박사과정",f:"EDUCATION",s:"KR",t:"기록학 학위논문 연구영역 분석(2002~2024)"},
                {n:"장혜란",o:"상명대 교수",f:"EDUCATION",s:"KR",t:"문헌정보학 교육, 기록관리학 교과과정 연구"},
                {n:"남태우",o:"중앙대 명예교수",f:"EDUCATION",s:"KR",t:"문헌정보학 교육체계, 기록관리 교과 설계"},
                {n:"윤혜영",o:"이화여대 석사",f:"EDUCATION",s:"KR",t:"기록관리학 교육과정 개선방안 연구"},
                {n:"김태민",o:"한국기록전문가협회",f:"EDUCATION",s:"KR",t:"전문요원 보수교육 프로그램 운영"},
                {n:"이경남",o:"국가기록원",f:"EDUCATION",s:"KR",t:"기록관리 전문교육원 교육과정 개발"},
                {n:"조수진",o:"명지대 석사",f:"EDUCATION",s:"KR",t:"기록관리 인턴십 교육효과 분석"},
                {n:"이현주",o:"한국외대 박사",f:"EDUCATION",s:"KR",t:"기록관리학 핵심역량 모형 개발"},
                {n:"김선영",o:"충남대 강사",f:"EDUCATION",s:"KR",t:"기록관리학 협동과정 교육과정 평가"},
                {n:"정혜경",o:"KDI 국제정책대학원",f:"EDUCATION",s:"KR",t:"공공정책 기록관리 교육, 국제협력"},
                {n:"류법모",o:"한국기록학회",f:"EDUCATION",s:"KR",t:"기록학회 학술대회 운영, 학술교류"},
                {n:"한상완",o:"연세대 명예교수",f:"EDUCATION",s:"KR",t:"문헌정보학 원로, 기록관리학 교육 초석"},
                {n:"구정화",o:"한국기록관리학회",f:"EDUCATION",s:"KR",t:"학회 운영, 기록관리학 학술 발전"},
                {n:"이재윤",o:"명지대 교수",f:"EDUCATION",s:"KR",t:"계량정보학, 학술지 분석, 기록학 연구평가"},
                {n:"오삼균",o:"성균관대 교수",f:"EDUCATION",s:"KR",t:"정보조직론, 링크드데이터·기록관리 교육"},
                {n:"차미경",o:"이화여대 교수",f:"EDUCATION",s:"KR",t:"도서관·기록관 경영, 전문직 윤리"},
                {n:"오경묵",o:"숙명여대 교수",f:"EDUCATION",s:"KR",t:"정보관리교육, 기록관리 융합교육"},

                {n:"정긍식",o:"서울대 교수",f:"HISTORY",s:"KR",t:"한국법제사·고문서, 조선왕조실록 연구"},
                {n:"이상찬",o:"서울대 명예교수",f:"HISTORY",s:"KR",t:"조선시대 기록문화, 실록·의궤 연구"},
                {n:"김문희",o:"전남대 연구자",f:"HISTORY",s:"KR",t:"광주학생독립운동 디지털 아카이브"},
                {n:"장우권",o:"전남대 교수",f:"HISTORY",s:"KR",t:"역사기록물 디지털화, 기록문화콘텐츠"},
                {n:"박태선",o:"더아카이브연구소장",f:"HISTORY",s:"KR",t:"의정활동기록, 국회기록 아카이빙"},
                {n:"김경수",o:"서울대 국사학과",f:"HISTORY",s:"KR",t:"조선왕조실록 편찬체계, 사관제도"},
                {n:"이근호",o:"충남대 교수",f:"HISTORY",s:"KR",t:"조선시대 기록관리 역사, 승정원일기"},
                {n:"이상훈",o:"한국학중앙연구원",f:"HISTORY",s:"KR",t:"고문서 해제·정리, 장서각 자료 연구"},
                {n:"배우성",o:"서울시립대 교수",f:"HISTORY",s:"KR",t:"조선시대 지도·지리지 기록 연구"},
                {n:"정창권",o:"건양대 교수",f:"HISTORY",s:"KR",t:"디지털 인문학, 역사기록 시각화"},
                {n:"전경목",o:"한국학중앙연구원",f:"HISTORY",s:"KR",t:"고문서학, 조선시대 문서양식 연구"},
                {n:"심영환",o:"한국학중앙연구원",f:"HISTORY",s:"KR",t:"왕실기록물 연구, 의궤 분석"},
                {n:"김건우",o:"규장각한국학연구원",f:"HISTORY",s:"KR",t:"규장각 기록물 정리·서비스"},
                {n:"오항녕",o:"전주대 교수",f:"HISTORY",s:"KR",t:"조선시대 기록문화·사관(史官) 연구"},
                {n:"이상백",o:"한국국학진흥원",f:"HISTORY",s:"KR",t:"유교문화 기록물 수집·디지털화"},
                {n:"김지수",o:"국립한글박물관",f:"HISTORY",s:"KR",t:"한글 고문서 아카이빙, 언간 연구"},
                {n:"서영희",o:"한국역사연구회",f:"HISTORY",s:"KR",t:"근대 공문서 제도사, 식민지기 기록"},
                {n:"최승현",o:"독립기념관",f:"HISTORY",s:"KR",t:"독립운동 기록물 수집·정리·DB화"},
                {n:"박수진",o:"국립고궁박물관",f:"HISTORY",s:"KR",t:"왕실기록물·의궤 전시·활용"},
                {n:"이동희",o:"한국영상자료원",f:"HISTORY",s:"KR",t:"영화·영상기록물 보존, 필름아카이브"},

                {n:"Luciana Duranti",o:"UBC(캐나다)",f:"THEORY",s:"INT",t:"InterPARES 총괄, 전자기록 진본성, 현대 기록학 이론 대가"},
                {n:"Terry Cook",o:"캐나다(故)",f:"THEORY",s:"INT",t:"Macro-appraisal 이론 창시, 포스트모던 기록학 선구자"},
                {n:"Eric Ketelaar",o:"Amsterdam(네덜란드)",f:"THEORY",s:"INT",t:"Archivalization, 기록의 의미론적 해석, 기록학 철학"},
                {n:"Brien Brothman",o:"캐나다",f:"THEORY",s:"INT",t:"기록과 시간성, 기록학 포스트모던 이론"},
                {n:"Verne Harris",o:"남아공",f:"THEORY",s:"INT",t:"기록과 정의, 넬슨만델라 기록관, 해방기록학"},
                {n:"Heather MacNeil",o:"Toronto(캐나다)",f:"THEORY",s:"INT",t:"기록의 신뢰성·진본성, 외교학적 접근"},
                {n:"Tom Nesmith",o:"Manitoba(캐나다)",f:"THEORY",s:"INT",t:"기록의 사회화, 기록학 이론의 역사적 전환"},
                {n:"John Ridener",o:"미국",f:"THEORY",s:"INT",t:"From Polders to Postmodernism 저자, 기록학 이론사"},
                {n:"Geoffrey Yeo",o:"UCL(영국)",f:"THEORY",s:"INT",t:"기록(record) 개념 재정의, 정보학적 접근"},
                {n:"Angelika Menne-Haritz",o:"독일",f:"THEORY",s:"INT",t:"독일 기록학 이론, 연방기록원 원장 역임"},
                {n:"Theo Thomassen",o:"네덜란드",f:"THEORY",s:"INT",t:"기록학 교육·이론, 암스테르담 기록학교"},
                {n:"Trevor Livelton",o:"캐나다",f:"THEORY",s:"INT",t:"Archival Theory, Records, and the Public 저자"},
                {n:"Jennifer Meehan",o:"미국",f:"THEORY",s:"INT",t:"기록기술(Description) 이론, 해석학적 접근"},
                {n:"Laura Millar",o:"캐나다",f:"THEORY",s:"INT",t:"Archives: Principles and Practices 교재 저자"},
                {n:"Ciaran Trace",o:"Texas(미국)",f:"THEORY",s:"INT",t:"기록 리터러시, 일상기록, 기록학 이론"},
                {n:"Fiorella Foscarini",o:"Toronto(캐나다)",f:"THEORY",s:"INT",t:"기능적 분석론, 기록의 맥락 연구"},
                {n:"Giovanni Michetti",o:"Sapienza(이탈리아)",f:"THEORY",s:"INT",t:"기록학 외교학(Diplomatics), 유럽 기록이론"},
                {n:"Hans Booms",o:"독일(故)",f:"THEORY",s:"INT",t:"사회적 가치 기반 평가론, 독일 연방기록원"},
                {n:"Carol Couture",o:"Montréal(캐나다)",f:"THEORY",s:"INT",t:"캐나다 기록학 통합접근, 퀘벡 기록학"},
                {n:"Jean-Yves Rousseau",o:"Montréal(캐나다)",f:"THEORY",s:"INT",t:"Les Fondements de la discipline archivistique 공저"},

                {n:"Elizabeth Shepherd",o:"UCL(영국)",f:"POLICY",s:"INT",t:"영국 기록관리법제, Records management 교육"},
                {n:"David Bearman",o:"미국",f:"POLICY",s:"INT",t:"전자기록 정책, Archives & Museum Informatics"},
                {n:"Adrian Cunningham",o:"호주",f:"POLICY",s:"INT",t:"호주 National Archives 정책, 기록관리 표준"},
                {n:"James Lowry",o:"리버풀대(영국)",f:"POLICY",s:"INT",t:"displaced archives, 탈식민 기록학"},
                {n:"Trudy Peterson",o:"미국",f:"POLICY",s:"INT",t:"인권기록, ICA 인권실무그룹, 미 NARA 전 부총장"},
                {n:"David Wallace",o:"Michigan(미국)",f:"POLICY",s:"INT",t:"정부기록 정책, 책임행정과 기록관리"},
                {n:"Charles Dollar",o:"미국",f:"POLICY",s:"INT",t:"전자기록 정책 선구자, NARA 전자기록 프로그램"},
                {n:"Michael Duchein",o:"프랑스",f:"POLICY",s:"INT",t:"Respect des fonds 원칙, ICA 사무총장 역임"},
                {n:"Dagmar Hájková",o:"체코",f:"POLICY",s:"INT",t:"유럽 기록관리 법제, 동유럽 기록정책"},
                {n:"Normand Charbonneau",o:"캐나다",f:"POLICY",s:"INT",t:"캐나다 LAC 정책, 국가기록 접근정책"},
                {n:"Sarah Tyacke",o:"영국",f:"POLICY",s:"INT",t:"영국 TNA(The National Archives) 초대 CEO"},
                {n:"Ian Wilson",o:"캐나다",f:"POLICY",s:"INT",t:"캐나다 NAC→LAC 통합, ICA 회장 역임"},
                {n:"Jeff James",o:"영국",f:"POLICY",s:"INT",t:"영국 TNA CEO, 디지털전환 정책"},
                {n:"David Fricker",o:"호주",f:"POLICY",s:"INT",t:"호주 NAA 원장, ICA 회장, 기록정책 리더"},
                {n:"Anthea Seles",o:"ICA",f:"POLICY",s:"INT",t:"ICA 사무총장, 국제기록관리 정책 조율"},
                {n:"Margaret Crockett",o:"영국",f:"POLICY",s:"INT",t:"IRMT, 개발도상국 기록관리 역량강화"},
                {n:"Anne Thurston",o:"영국",f:"POLICY",s:"INT",t:"IRMT 설립, 개발도상국 기록관리 정책"},
                {n:"Jay Atherton",o:"캐나다(故)",f:"POLICY",s:"INT",t:"Records life cycle→Continuum 전환 기여"},
                {n:"Nancy Bartlett",o:"Michigan(미국)",f:"POLICY",s:"INT",t:"Bentley Library 소장, 미국 기록정책"},
                {n:"Lorraine O'Donnell",o:"아일랜드",f:"POLICY",s:"INT",t:"아일랜드 NAI, EU 기록관리 정책 협력"},

                {n:"Margaret Hedstrom",o:"Michigan(미국)",f:"DIGITAL",s:"INT",t:"전자기록·디지털보존, 디지털큐레이션 선도"},
                {n:"Paul Conway",o:"Michigan(미국)",f:"DIGITAL",s:"INT",t:"디지털 보존·접근성, 디지털화 품질"},
                {n:"Seamus Ross",o:"Toronto(캐나다)",f:"DIGITAL",s:"INT",t:"디지털큐레이션 선구자, iSchool 설립 기여"},
                {n:"Cal Lee",o:"UNC(미국)",f:"DIGITAL",s:"INT",t:"디지털 포렌식·Born-digital, BitCurator"},
                {n:"Corinne Rogers",o:"UBC(캐나다)",f:"DIGITAL",s:"INT",t:"InterPARES Trust, 클라우드 전자기록"},
                {n:"Kate Theimer",o:"미국",f:"DIGITAL",s:"INT",t:"ArchivesNext, 웹2.0 아카이브, 디지털 활용"},
                {n:"Kenneth Thibodeau",o:"미국",f:"DIGITAL",s:"INT",t:"NARA ERA시스템, 전자기록보존 체계 설계"},
                {n:"Jeff Rothenberg",o:"RAND(미국)",f:"DIGITAL",s:"INT",t:"에뮬레이션 전략, 디지털보존 선구자"},
                {n:"Clifford Lynch",o:"CNI(미국)",f:"DIGITAL",s:"INT",t:"디지털 정보보존, Coalition for Networked Info"},
                {n:"Henry Gladney",o:"IBM(미국)",f:"DIGITAL",s:"INT",t:"Trustworthy digital objects, 디지털보존"},
                {n:"Adam Jansen",o:"Waterloo(캐나다)",f:"DIGITAL",s:"INT",t:"NLP 활용 기록물 자동처리, 컴퓨팅 아카이브"},
                {n:"Kathleen Roe",o:"미국",f:"DIGITAL",s:"INT",t:"SAA 전 회장, 디지털 기록 활용·접근"},
                {n:"Mark Matienzo",o:"Stanford(미국)",f:"DIGITAL",s:"INT",t:"ArchivesSpace, 링크드데이터·디지털아카이브"},
                {n:"Bradley Daigle",o:"Virginia(미국)",f:"DIGITAL",s:"INT",t:"디지털큐레이션 서비스, NDSA 활동"},
                {n:"Trevor Owens",o:"미국 의회도서관",f:"DIGITAL",s:"INT",t:"Theory and Craft of Digital Preservation 저자"},
                {n:"Butch Lazorchak",o:"미국 의회도서관",f:"DIGITAL",s:"INT",t:"디지털 보존 인프라, NDIIPP 프로그램"},
                {n:"Megan Phillips",o:"NARA(미국)",f:"DIGITAL",s:"INT",t:"NARA 디지털보존 프레임워크 개발"},
                {n:"Andrea Goethals",o:"Harvard(미국)",f:"DIGITAL",s:"INT",t:"디지털보존 파일포맷 레지스트리"},
                {n:"Jenny Bunn",o:"UCL(영국)",f:"DIGITAL",s:"INT",t:"디지털 기록 기술(Description), 영국 기록학"},
                {n:"William Kilbride",o:"DPC(영국)",f:"DIGITAL",s:"INT",t:"Digital Preservation Coalition 대표"},

                {n:"Erik Borglund",o:"Mid Sweden Univ.",f:"AI",s:"INT",t:"AI in records management, 자동화·기계학습"},
                {n:"Tove Engvall",o:"Mid Sweden Univ.",f:"AI",s:"INT",t:"AI 기록관리 기회와 도전, 자동분류"},
                {n:"Basma Makhlouf Shabou",o:"HEG Genève(스위스)",f:"AI",s:"INT",t:"기록품질 평가, AI기반 기록관리 혁신"},
                {n:"Jason Baron",o:"미국",f:"AI",s:"INT",t:"e-Discovery, 빅데이터 기록관리, NARA 전 소송국장"},
                {n:"Natasha Khramtsovsky",o:"러시아",f:"AI",s:"INT",t:"러시아 전자기록관리, AI 자동분류 도입"},
                {n:"Zhiying Lian",o:"Wuhan Univ.(중국)",f:"AI",s:"INT",t:"중국 기록관리 AI 자동분류·검색"},
                {n:"Pei-Chia Lan",o:"NTNU(대만)",f:"AI",s:"INT",t:"AI 기반 중문 기록물 자동분류"},
                {n:"Dallas Liddle",o:"미국",f:"AI",s:"INT",t:"텍스트마이닝 역사기록 분석, 디지털인문학"},
                {n:"Tim Hutchinson",o:"Saskatchewan(캐나다)",f:"AI",s:"INT",t:"메타데이터 자동생성, AI 기록기술"},
                {n:"Hea Lim Rhee",o:"Maryland(미국)",f:"AI",s:"INT",t:"이미지 기록물 자동분류, 시각검색"},
                {n:"Patricia Franks",o:"San José(미국)",f:"AI",s:"INT",t:"Records & Information Management, AI 응용"},
                {n:"Anne Gilliland",o:"UCLA(미국)",f:"AI",s:"INT",t:"AERI, 기록학 다양성, 컴퓨테이셔널 아카이브"},
                {n:"Sarah Zhang",o:"Michigan(미국)",f:"AI",s:"INT",t:"ML 기반 기록물 감정분석, 접근성 향상"},
                {n:"Giovanni Colavizza",o:"Amsterdam(네덜란드)",f:"AI",s:"INT",t:"AI·디지털인문학, 기록물 자동분석"},
                {n:"Nicola Ferro",o:"Padova(이탈리아)",f:"AI",s:"INT",t:"정보검색·디지털도서관, AI 기반 아카이브"},
                {n:"Koraljka Golub",o:"Linnaeus(스웨덴)",f:"AI",s:"INT",t:"자동분류·주제색인, AI 기반 기록조직"},
                {n:"Shigeo Sugimoto",o:"Tsukuba(일본)",f:"AI",s:"INT",t:"디지털아카이브, 메타데이터, AI 적용"},
                {n:"Kazufumi Fukuda",o:"일본 국립공문서관",f:"AI",s:"INT",t:"일본 기록관리 디지털화, AI 목록작성"},
                {n:"Viviane Frings-Hessami",o:"Monash(호주)",f:"AI",s:"INT",t:"난민기록 AI 분석, 다문화 기록관리"},
                {n:"Adam Kriesberg",o:"Maryland(미국)",f:"AI",s:"INT",t:"정부 오픈데이터, AI 기반 기록 활용"},

                {n:"Paul Banks",o:"미국(故)",f:"PRESERVE",s:"INT",t:"Columbia 보존프로그램 설립, 현대 보존교육 선구자"},
                {n:"Michèle Cloonan",o:"Simmons(미국)",f:"PRESERVE",s:"INT",t:"보존학 교육, 문화유산 보존 이론·윤리"},
                {n:"Patrick Ngulube",o:"UNISA(남아공)",f:"PRESERVE",s:"INT",t:"아프리카 기록보존, 개발도상국 기록관리"},
                {n:"Nancy McGovern",o:"MIT(미국)",f:"PRESERVE",s:"INT",t:"디지털 보존관리, NDSA 핵심 멤버"},
                {n:"Helen Tibbo",o:"UNC(미국)",f:"PRESERVE",s:"INT",t:"기록 접근·보존, DigCCurr, 디지털큐레이션 교육"},
                {n:"Ross Harvey",o:"호주",f:"PRESERVE",s:"INT",t:"Digital Curation 교재 저자, 디지털보존 교육"},
                {n:"Deirdre Stam",o:"Columbia(미국)",f:"PRESERVE",s:"INT",t:"보존교육, 기록보존과학 프로그램"},
                {n:"Per-Gunnar Ottosson",o:"스웨덴",f:"PRESERVE",s:"INT",t:"스웨덴 Riksarkivet 보존, 북유럽 기록보존"},
                {n:"John Dean",o:"Cornell(미국)",f:"PRESERVE",s:"INT",t:"종이보존·복원, 보존과학 실무 전문가"},
                {n:"Sherelyn Ogden",o:"미국",f:"PRESERVE",s:"INT",t:"보존환경관리, Preservation of Library Materials"},
                {n:"Abigail Sellen",o:"영국",f:"PRESERVE",s:"INT",t:"디지털·물리 기록의 보존 인터페이스"},
                {n:"Mirjam Foot",o:"영국",f:"PRESERVE",s:"INT",t:"영국 Preservation Advisory Centre, 보존정책"},
                {n:"Debra Hess Norris",o:"Delaware(미국)",f:"PRESERVE",s:"INT",t:"사진보존, Winterthur 보존프로그램"},
                {n:"Jan Lyall",o:"호주",f:"PRESERVE",s:"INT",t:"호주 NLA 보존정책, IFLA 보존위원회"},
                {n:"Graham Matthews",o:"Loughborough(영국)",f:"PRESERVE",s:"INT",t:"재난대비 기록보존, 영국 보존교육"},
                {n:"Johan Mannerheim",o:"스웨덴",f:"PRESERVE",s:"INT",t:"웹아카이빙 보존, 스웨덴 국립도서관"},
                {n:"Ingeborg Verheul",o:"네덜란드",f:"PRESERVE",s:"INT",t:"IFLA 보존핵심활동, 네덜란드 기록보존"},
                {n:"Marie-Thérèse Varlamoff",o:"프랑스",f:"PRESERVE",s:"INT",t:"IFLA PAC 센터장, 국제 기록보존 협력"},
                {n:"Yola de Lusenet",o:"네덜란드",f:"PRESERVE",s:"INT",t:"European Commission on Preservation & Access"},
                {n:"Majlis Bremer-Laamanen",o:"핀란드",f:"PRESERVE",s:"INT",t:"핀란드 국립도서관 디지털보존, 대량디지털화"},

                {n:"Frank Boles",o:"Central Michigan(미국)",f:"APPRAISAL",s:"INT",t:"기록물 평가 이론·방법론, 미국 평가 실무"},
                {n:"Mark Greene",o:"미국(故)",f:"APPRAISAL",s:"INT",t:"MPLP 혁신, SAA 전 회장"},
                {n:"Dennis Meissner",o:"미국",f:"APPRAISAL",s:"INT",t:"MPLP 공동 제안자, 미네소타역사학회"},
                {n:"Victoria Lemieux",o:"UBC(캐나다)",f:"APPRAISAL",s:"INT",t:"블록체인 기록관리, 리스크 관리, 세계은행 자문"},
                {n:"Daniel Pitti",o:"Virginia(미국)",f:"APPRAISAL",s:"INT",t:"EAD 개발자, 기록기술 표준 선구자"},
                {n:"Michael Fox",o:"미국",f:"APPRAISAL",s:"INT",t:"EAD 실무, DACS 표준 기여"},
                {n:"Richard Pearce-Moses",o:"미국",f:"APPRAISAL",s:"INT",t:"SAA 용어사전 편집, 기록기술 표준"},
                {n:"Steven Hensen",o:"Duke(미국)",f:"APPRAISAL",s:"INT",t:"APPM(기록물 목록규칙) 개발, DACS 기초"},
                {n:"Chris Hurley",o:"호주",f:"APPRAISAL",s:"INT",t:"병렬출처(Parallel provenance), 호주 기술이론"},
                {n:"Glenda Acland",o:"호주",f:"APPRAISAL",s:"INT",t:"호주 기록관리 평가, Queensland SA"},
                {n:"Barbara Craig",o:"Toronto(캐나다)",f:"APPRAISAL",s:"INT",t:"기록 평가론, 캐나다 기록학 교육"},
                {n:"Marion Beyea",o:"캐나다",f:"APPRAISAL",s:"INT",t:"캐나다 기록 평가·수집 실무, ACA 회장"},
                {n:"Lucile Hamer",o:"미국",f:"APPRAISAL",s:"INT",t:"NARA 평가실무, 연방기록 처분일정"},
                {n:"James O'Toole",o:"Boston College(미국)",f:"APPRAISAL",s:"INT",t:"Understanding Archives & Manuscripts 교재"},
                {n:"Karen Benedict",o:"미국",f:"APPRAISAL",s:"INT",t:"기업기록 평가, 비즈니스 아카이브 가이드"},
                {n:"Prom Christopher",o:"Illinois(미국)",f:"APPRAISAL",s:"INT",t:"ArchivesSpace 개발, 기록기술 디지털도구"},
                {n:"Kerstin Carlson",o:"미국",f:"APPRAISAL",s:"INT",t:"기록 기술규칙(DACS) 개정위원"},
                {n:"Michael Piggott",o:"호주",f:"APPRAISAL",s:"INT",t:"호주 기록학 역사, Archives and Societal Provenance"},
                {n:"Bruno Delmas",o:"프랑스",f:"APPRAISAL",s:"INT",t:"프랑스 기록학 교육, 현대외교학(Diplomatics)"},
                {n:"Shadrack Katuu",o:"남아공",f:"APPRAISAL",s:"INT",t:"기록관리시스템 비교평가, 아프리카 기록학"},

                {n:"Randall Jimerson",o:"Western Washington(미국)",f:"SERVICE",s:"INT",t:"Archives Power, 아카이브의 사회적 역할"},
                {n:"Wendy Duff",o:"Toronto(캐나다)",f:"SERVICE",s:"INT",t:"기록정보서비스·이용자연구, 접근성"},
                {n:"Elizabeth Yakel",o:"Michigan(미국)",f:"SERVICE",s:"INT",t:"아카이브 이용자 행동, AI기반 서비스"},
                {n:"Michelle Caswell",o:"UCLA(미국)",f:"SERVICE",s:"INT",t:"기록과 사회정의, 커뮤니티 기록 활용"},
                {n:"Magia Krause",o:"Illinois(미국)",f:"SERVICE",s:"INT",t:"1차 사료 교육활용, 아카이브 리터러시"},
                {n:"Daniel Caron",o:"캐나다",f:"SERVICE",s:"INT",t:"LAC 전 관장, 기록·도서관 통합서비스"},
                {n:"Mary Jo Pugh",o:"미국",f:"SERVICE",s:"INT",t:"Providing Reference Services for Archives 교재"},
                {n:"Elsie Freeman Finch",o:"미국",f:"SERVICE",s:"INT",t:"아카이브 아웃리치·교육 프로그램 선구자"},
                {n:"Gabrielle Blais",o:"캐나다",f:"SERVICE",s:"INT",t:"기록관 교육·전시 프로그램, LAC 서비스"},
                {n:"Marylyn Goo",o:"Singapore NAS",f:"SERVICE",s:"INT",t:"싱가포르 NAS 기록서비스, 아시아 모델"},
                {n:"Kate Manning",o:"호주",f:"SERVICE",s:"INT",t:"호주 NAA 기록접근서비스, 온라인 제공"},
                {n:"Cassie Findlay",o:"호주",f:"SERVICE",s:"INT",t:"기록관리 실무, Archives & Records 호주 편집"},
                {n:"John Fleckner",o:"미국",f:"SERVICE",s:"INT",t:"스미소니언 기록서비스, SAA 전 회장"},
                {n:"Valerie Geenfield",o:"NARA(미국)",f:"SERVICE",s:"INT",t:"NARA 기록접근 서비스, 연방기록 열람"},
                {n:"Eliot Wilczek",o:"Tufts(미국)",f:"SERVICE",s:"INT",t:"디지털 아카이브 접근서비스, 대학기록관"},
                {n:"Jorma Ahonen",o:"핀란드",f:"SERVICE",s:"INT",t:"핀란드 국립기록원 서비스, 북유럽 모델"},
                {n:"Robert Sink",o:"New York Public Library",f:"SERVICE",s:"INT",t:"NYPL 기록컬렉션 서비스, 공공활용"},
                {n:"Yvonne Ng",o:"WITNESS(미국)",f:"SERVICE",s:"INT",t:"인권영상기록 활용, 비디오 아카이브 접근"},
                {n:"Kimberly Anderson",o:"UCLA(미국)",f:"SERVICE",s:"INT",t:"아카이브 다양성, 소외계층 기록서비스"},
                {n:"Jeannette Bastian",o:"Simmons(미국)",f:"SERVICE",s:"INT",t:"식민지 기록, 커뮤니티 기억, 기록 활용"},

                {n:"Andrew Flinn",o:"UCL(영국)",f:"COMMUNITY",s:"INT",t:"커뮤니티 아카이브·사회정의, 참여형 선도"},
                {n:"Ricardo Punzalan",o:"Michigan(미국)",f:"COMMUNITY",s:"INT",t:"디아스포라 아카이브, 필리핀계 미국인 기록"},
                {n:"Jarrett Drake",o:"Princeton(미국)",f:"COMMUNITY",s:"INT",t:"비판적 기록학, 인종정의, 커뮤니티 기록"},
                {n:"Joel Wurl",o:"미국",f:"COMMUNITY",s:"INT",t:"이민 기록, IHRC"},
                {n:"Isto Huvila",o:"Uppsala(스웨덴)",f:"COMMUNITY",s:"INT",t:"참여형 아카이브, 정보행동, 고고학 기록"},
                {n:"Rebecka Sheffield",o:"Toronto(캐나다)",f:"COMMUNITY",s:"INT",t:"LGBTQ+ 커뮤니티 아카이브"},
                {n:"K.J. Rawson",o:"Holy Cross(미국)",f:"COMMUNITY",s:"INT",t:"Digital Transgender Archive 설립"},
                {n:"Samip Mallick",o:"미국",f:"COMMUNITY",s:"INT",t:"South Asian American Digital Archive 설립"},
                {n:"Steven Fullwood",o:"미국",f:"COMMUNITY",s:"INT",t:"Schomburg Center, 흑인기록 커뮤니티"},
                {n:"Bergis Jules",o:"미국",f:"COMMUNITY",s:"INT",t:"Shift Design, 소셜미디어 커뮤니티 아카이빙"},
                {n:"Stacy Wood",o:"미국",f:"COMMUNITY",s:"INT",t:"급진적 공감(Radical empathy), 커뮤니티 기록"},
                {n:"Diana Marsh",o:"미국",f:"COMMUNITY",s:"INT",t:"원주민 기록, Smithsonian 커뮤니티 아카이브"},
                {n:"Lorraine Dong",o:"San Francisco(미국)",f:"COMMUNITY",s:"INT",t:"아시아계 미국인 커뮤니티 아카이브"},
                {n:"Rosten Woo",o:"미국",f:"COMMUNITY",s:"INT",t:"커뮤니티 기록 시각화, 도시기록 예술"},
                {n:"Mary Stevens",o:"UCL(영국)",f:"COMMUNITY",s:"INT",t:"영국 이주민 커뮤니티 아카이브"},
                {n:"Anna Googasian",o:"미국",f:"COMMUNITY",s:"INT",t:"아르메니안 디아스포라 커뮤니티 기록"},
                {n:"Nicola Laurent",o:"호주",f:"COMMUNITY",s:"INT",t:"입양기록, Rights in Records by Design"},
                {n:"Shannon Faulkhead",o:"호주(Monash)",f:"COMMUNITY",s:"INT",t:"호주 원주민(Aboriginal) 기록, Koorie"},
                {n:"Nathan Sentence",o:"호주",f:"COMMUNITY",s:"INT",t:"호주 원주민 문화기관, 탈식민 아카이브"},
                {n:"Mireille Katambwe",o:"콩고/벨기에",f:"COMMUNITY",s:"INT",t:"아프리카 커뮤니티 기록, 구술역사"},

                {n:"Richard Cox",o:"Pittsburgh(미국)",f:"EDUCATION",s:"INT",t:"기록전문직 교육·정체성, 미국 기록학 교육"},
                {n:"Anne Gilliland",o:"UCLA(미국)",f:"EDUCATION",s:"INT",t:"Archival Multiverse, AERI 공동설립"},
                {n:"Sue McKemmish",o:"Monash(호주)",f:"EDUCATION",s:"INT",t:"Records Continuum, Archival Multiverse"},
                {n:"Karen Anderson",o:"Mid Sweden Univ.",f:"EDUCATION",s:"INT",t:"기록관리 교육 국제화, 북유럽 기록학"},
                {n:"Kelvin White",o:"Oklahoma(미국)",f:"EDUCATION",s:"INT",t:"기록전문직 다양성, 아프리카계 미국인 기록"},
                {n:"Frank Upward",o:"Monash(호주)",f:"EDUCATION",s:"INT",t:"Records Continuum Model 창시자, 호주 기록교육"},
                {n:"Mckemmish, Piggott, Reed, Upward",o:"Monash(호주)",f:"EDUCATION",s:"INT",t:"Archives: Recordkeeping in Society 공저"},
                {n:"Patricia Franks",o:"San José(미국)",f:"EDUCATION",s:"INT",t:"Records & Information Management 교재"},
                {n:"Caroline Williams",o:"Liverpool(영국)",f:"EDUCATION",s:"INT",t:"영국 기록학 교육, ARA 활동"},
                {n:"Gillian Oliver",o:"Monash(호주)",f:"EDUCATION",s:"INT",t:"Records Management in Context 교재, 뉴질랜드→호주"},
                {n:"Alexandrina Buchanan",o:"Liverpool(영국)",f:"EDUCATION",s:"INT",t:"영국 기록학 교육, 역사적 건축기록"},
                {n:"Mark Brogan",o:"Curtin(호주)",f:"EDUCATION",s:"INT",t:"호주 기록관리 교육, 정보관리 융합"},
                {n:"Cecilia Salvatore",o:"Dominican(미국)",f:"EDUCATION",s:"INT",t:"미국 기록학 교육과정 분석, 소규모 대학"},
                {n:"Alex Thurman",o:"Columbia(미국)",f:"EDUCATION",s:"INT",t:"Columbia 기록관리 교육, RBML"},
                {n:"Umi Asma' Mokhtar",o:"말레이시아",f:"EDUCATION",s:"INT",t:"동남아시아 기록관리 교육 발전"},
                {n:"Shadrack Katuu",o:"남아공/ICA",f:"EDUCATION",s:"INT",t:"아프리카 기록교육, ICA 교육위원회"},
                {n:"Mpho Ngoepe",o:"UNISA(남아공)",f:"EDUCATION",s:"INT",t:"남아프리카 기록관리 교육, 오픈 아카이브"},
                {n:"Darra Hofman",o:"UBC(캐나다)",f:"EDUCATION",s:"INT",t:"기록관리·법학 융합교육, 프라이버시"},
                {n:"Joanne Evans",o:"Monash(호주)",f:"EDUCATION",s:"INT",t:"Rights in Records, 기록교육 혁신"},
                {n:"Anthony Bernier",o:"San José(미국)",f:"EDUCATION",s:"INT",t:"LIS 교육, 기록·정보전문직 교육과정"},

                {n:"Hilary Jenkinson",o:"영국(故)",f:"HISTORY",s:"INT",t:"A Manual of Archive Administration, 영국 기록학 아버지"},
                {n:"Theodore Schellenberg",o:"미국(故)",f:"HISTORY",s:"INT",t:"Modern Archives, 1·2차 가치론, 미국 기록학 정립"},
                {n:"Ernst Posner",o:"미국(故)",f:"HISTORY",s:"INT",t:"Archives in the Ancient World, 유럽→미국 기록학"},
                {n:"Muller, Feith, Fruin",o:"네덜란드(故)",f:"HISTORY",s:"INT",t:"네덜란드 매뉴얼(1898), 근대 기록학 원칙 성문화"},
                {n:"Peter Walne",o:"영국(故)",f:"HISTORY",s:"INT",t:"ICA 사전, 국제 기록용어 표준화"},
                {n:"Eugenio Casanova",o:"이탈리아(故)",f:"HISTORY",s:"INT",t:"Archivistica 교재(1928), 이탈리아 기록학 체계화"},
                {n:"Adolf Brenneke",o:"독일(故)",f:"HISTORY",s:"INT",t:"독일 기록학 이론, Archivkunde 저자"},
                {n:"Charles Kecskemeti",o:"헝가리/프랑스(故)",f:"HISTORY",s:"INT",t:"ICA 사무총장, 국제 기록학 협력 기초"},
                {n:"Robert-Henri Bautier",o:"프랑스(故)",f:"HISTORY",s:"INT",t:"프랑스 고문서학(Paléographie), 중세 기록"},
                {n:"Elio Lodolini",o:"이탈리아(故)",f:"HISTORY",s:"INT",t:"이탈리아 기록학 이론, Archivistica 교재"},
                {n:"Michel Roberge",o:"캐나다",f:"HISTORY",s:"INT",t:"기록관리시스템 설계, 캐나다 기록관리 실무"},
                {n:"Ann Laura Stoler",o:"New School(미국)",f:"HISTORY",s:"INT",t:"Along the Archival Grain, 식민지 기록의 인류학"},
                {n:"Antoinette Burton",o:"Illinois(미국)",f:"HISTORY",s:"INT",t:"Archive Stories, 기록과 역사서술"},
                {n:"Arlette Farge",o:"프랑스",f:"HISTORY",s:"INT",t:"The Allure of the Archives, 기록의 매혹"},
                {n:"Jacques Derrida",o:"프랑스(故)",f:"HISTORY",s:"INT",t:"Archive Fever, 기록에 대한 철학적 성찰"},
                {n:"Carolyn Steedman",o:"Warwick(영국)",f:"HISTORY",s:"INT",t:"Dust, 기록·기억·역사의 관계 탐구"},
                {n:"Francis Blouin",o:"Michigan(미국)",f:"HISTORY",s:"INT",t:"Processing the Past, Bentley Library 소장"},
                {n:"William Rosenberg",o:"Michigan(미국)",f:"HISTORY",s:"INT",t:"Processing the Past 공저, 기록과 역사학"},
                {n:"Marlene Manoff",o:"MIT(미국)",f:"HISTORY",s:"INT",t:"기록의 물질성, 도서관·아카이브 이론"},
                {n:"Achille Mbembe",o:"남아공",f:"HISTORY",s:"INT",t:"The Power of the Archive, 아프리카 기록 담론"}];
              const filtP=PP.filter(p=>(pField==="ALL"||p.f===pField)&&(pScope==="all"||(pScope==="kr"&&p.s==="KR")||(pScope==="int"&&p.s==="INT")));
              const krCnt=PP.filter(p=>p.s==="KR").length;
              const intCnt=PP.filter(p=>p.s==="INT").length;
              return <>
              <P ac="#7C3AED">
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                  <div>
                    <div style={{fontSize:12,fontWeight:700,color:"#C4B5FD"}}>👤 기록관리 분야 주요 인물 {PP.length}명</div>
                    <div style={{fontSize:8,color:"#4B5563"}}>🇰🇷 국내 {krCnt}명 · 🌍 해외 {intCnt}명 | {PF.length}개 분야별 분류</div>
                  </div>
                  <div style={{display:"flex",gap:2}}>
                    {[{v:"all",l:"전체"},{v:"kr",l:"🇰🇷국내"},{v:"int",l:"🌍해외"}].map(s=>
                      <button key={s.v} onClick={()=>setPScope(s.v)} style={{padding:"3px 8px",borderRadius:8,border:"1px solid "+(pScope===s.v?"#7C3AED":"#1E293B"),background:pScope===s.v?"#7C3AED15":"transparent",color:pScope===s.v?"#C4B5FD":"#4B5563",cursor:"pointer",fontSize:8}}>{s.l}</button>
                    )}
                  </div>
                </div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(5,1fr)"),gap:3,marginBottom:8}}>
                  <div onClick={()=>setPField("ALL")} style={{padding:"4px",borderRadius:5,background:pField==="ALL"?"rgba(124,58,237,0.15)":"rgba(0,0,0,0.15)",border:"1px solid "+(pField==="ALL"?"#7C3AED40":"transparent"),cursor:"pointer",textAlign:"center"}}>
                    <div style={{fontSize:9,fontWeight:700,color:"#C4B5FD"}}>전체</div>
                    <div style={S.f7}>{filtP.length}명</div>
                  </div>
                  {PF.map(f=>{const cnt=PP.filter(p=>p.f===f.id&&(pScope==="all"||(pScope==="kr"&&p.s==="KR")||(pScope==="int"&&p.s==="INT"))).length;return <div key={f.id} onClick={()=>setPField(pField===f.id?"ALL":f.id)} style={{padding:"4px",borderRadius:5,background:pField===f.id?f.c+"15":"rgba(0,0,0,0.15)",border:"1px solid "+(pField===f.id?f.c+"40":"transparent"),cursor:"pointer",textAlign:"center"}}>
                    <div style={{fontSize:10}}>{f.ic}</div>
                    <div style={{fontSize:7,fontWeight:600,color:f.c}}>{f.lb}</div>
                    <div style={S.f7}>{cnt}명</div>
                  </div>;})}
                </div>
              </P>
              {(()=>{
                const grouped=pField==="ALL"?PF.map(f=>({...f,people:filtP.filter(p=>p.f===f.id)})).filter(g=>g.people.length>0):[{...PF.find(f=>f.id===pField),people:filtP}];
                return grouped.map(g=><P key={g.id} ac={g.c}>
                  <div style={{fontSize:10,fontWeight:700,color:g.c,marginBottom:4}}>{g.ic} {g.lb} ({g.people.length}명)</div>
                  {g.people.map((p,i)=><div key={i} style={{display:"flex",gap:5,alignItems:"flex-start",marginBottom:3,padding:"3px 6px",borderRadius:5,background:T.panelBg}}>
                    <span style={{fontSize:6,background:p.s==="KR"?"#1E40AF":"#5B21B6",color:"white",padding:"1px 3px",borderRadius:2,marginTop:1,minWidth:14,textAlign:"center"}}>{p.s==="KR"?"KR":"INT"}</span>
                    <div style={{flex:1,minWidth:0}}>
                      <span style={{fontSize:9,fontWeight:700,color:T.text}}>{p.n}</span>
                      <span style={{fontSize:7,color:T.textSub,marginLeft:4}}>{p.o}</span>
                      <div style={{fontSize:7,color:T.textSub,marginTop:1,lineHeight:1.3}}>{p.t}</div>
                    </div>
                  </div>)}
                </P>);
              })()}
            </>;
            })()}

            <RL items={[{ic:"📝",lb:"학술연구",t:"research"},{ic:"🎓",lb:"교육관리",t:"eduMgmt"},{ic:"💼",lb:"채용·입시",t:"jobs"},{ic:"📚",lb:"법령DB",t:"laws"}]} c="#EC4899" setTab={setTab} />

            <AIQ title="AI 진학 상담" placeholder="예: 기록관리학 대학원 선택 시 고려사항은?" systemPrompt="한국 기록관리학 진학자격 상담사입니다. 대학원 선택과 자격시험 준비를 3~5문장으로 안내하세요." contextFn={()=>""+INSTITUTIONS.length+"개 기관 채용시장"}/>
            <NavLinks current="academy" />
          </div>;
        })()}
        {tab === "guide" && (()=>{

          const MENU_CATS=[
            {id:"OVERVIEW",lb:"플랫폼 개요",ic:"🌐",c:"#6366F1",menus:[
              {id:"briefing",ic:"🇰🇷",lb:"글로벌 쇼케이스",desc:"대한민국 기록관리의 세계적 위상을 VIP 브리핑 형식으로 소개합니다. 해외 관계자·국제기구 대상 프레젠테이션용 콘텐츠입니다.",tips:["UNESCO 세계기록유산 현황 확인","한국 기록관리 강점 4대 영역 분석"],related:["dashboard","intro","rmHistory"]},
              {id:"rmHistory",ic:"📜",lb:"발전사",desc:"한국 기록관리의 발전사를 6개 시대(고대~현대)로 구분하여 38개 이정표로 보여줍니다. 주요국 비교 분석도 제공합니다.",tips:["시대별 토글로 이정표 확인","한국 vs 주요 5개국 비교"],related:["briefing","intro","laws"]},
              {id:"guide",ic:"📖",lb:"플랫폼 가이드",desc:"KAMP v3.0 플랫폼의 전체 메뉴 구조와 사용법을 안내합니다. 각 메뉴의 설명, 활용 팁, 관련 메뉴 연결을 제공합니다.",tips:["카테고리별 메뉴 탐색","관련 메뉴 클릭으로 바로 이동"],related:["dashboard","institutions","diagnosis"]},
              {id:"intro",ic:"🌏",lb:"기록관리란",desc:"기록관리의 기본 개념과 중요성, 기록관리 전문가의 역할, 한국 기록관리 체계를 소개합니다.",tips:["기록관리 입문자를 위한 개요","법적 근거와 체계 이해"],related:["laws","rmHistory","briefing"]}]},
            {id:"MGMT",lb:"기관 관리",ic:"🏛️",c:"#B91C1C",menus:[
              {id:"dashboard",ic:"📊",lb:"총괄현황",desc:"전국 기록관리기관의 전체 현황을 한눈에 파악합니다. 유형별·지역별 기관 분포, 핵심 통계(소장량/인력/예...",tips:["각 유형 카드를 클릭하면 해당 유형 기관 목록으로 이동","우측 아이콘(📜🏢📦🧠)으로 연혁/조직도/소장품/AI진단에 바로 접근"],related:["institutions","stats","map","ranking"]},
              {id:"institutions",ic:"🏛️",lb:"기관관리",desc:"수록된 기관의 상세 목록을 유형별·지역별로 필터링하여 조회합니다. 각 기관의 종합점수, 소장량, 인력, 강...",tips:["유형 필터(10종)와 지역 필터(18개 지역) 조합 가능","기관 카드 클릭 → 기관상세(detail) 페이지로 이동","검색창으로 기관명 직접 검색 가능"],related:["detail","compare","ranking","map"]},
              {id:"detail",ic:"🔍",lb:"기관상세",desc:"선택한 기관의 상세 프로필을 확인합니다. 종합점수(디지털화/보존/접근성/교육), 강점과 과제, 진행 프로젝트...",tips:["기관관리 목록에서 기관 클릭으로 진입","하단 바로가기에서 연혁/조직도/소장품 등으로 이동 가능"],related:["history","orgchart","collection","diagnosis"]},
              {id:"history",ic:"📜",lb:"기관연혁",desc:"각 기관의 설립부터 현재까지 주요 연혁을 타임라인 형태로 보여줍니다. 기관별 발전 과정과 주요 이정표를 한눈에 파악할 수 있습니다.",tips:["검색으로 특정 기관 연혁 필터링","연도별 주요 사건 확인"],related:["detail","institutions","collection"]},
              {id:"orgchart",ic:"🏢",lb:"조직도",desc:"기관의 조직 구성과 부서별 인원, 주요 업무를 시각화합니다.",tips:["각 부서를 클릭하면 상세 업무 확인"],related:["detail","stats","compensation"]},
              {id:"collection",ic:"📦",lb:"소장품·특화",desc:"기관별 소장 기록물 현황과 특화 컬렉션을 소개합니다. 소장량, 디지털화율, 대표 소장품 목록을 제공합니다.",tips:["기관별 특화 분야와 대표 컬렉션 확인","소장품 규모와 디지털화 진행률 비교"],related:["detail","compare","stats"]}]},
            {id:"ANALYSIS",lb:"분석·진단",ic:"🧠",c:"#3B82F6",menus:[
              {id:"diagnosis",ic:"🧠",lb:"AI진단",desc:"AI가 각 기관의 기록관리 수준을 자동 진단하고 개선 방안을 제시합니다. 밀리터리(군기록), 국가기록원 등 기관유형별 맞춤 진단이 가능합니다.",tips:["기관을 선택한 후 진단 시작","진단 결과에서 약점 영역 확인 → 보완계획으로 연결"],related:["compensation","compare","ranking"]},
              {id:"stats",ic:"📈",lb:"통계분석",desc:"수록 기관의 각종 통계를 차트와 그래프로 시각화합니다. 소장량·인력·예산·디지털화율 등 다양한 지표를 분석합니다.",tips:["연도별 변화 추이 확인","유형별·지역별 비교 분석"],related:["dashboard","ranking","compare"]},
              {id:"compare",ic:"📊",lb:"기관비교",desc:"두 기관을 선택하여 주요 지표를 1:1 비교합니다. 소장량, 인력, 예산, 디지털화율, 종합점수를 레이더 차...",tips:["좌측/우측 기관 드롭다운에서 비교 대상 선택","5대 영역 레이더 차트로 강약점 한눈에 파악"],related:["ranking","stats","institutions"]},
              {id:"ranking",ic:"🏅",lb:"랭킹",desc:"수록 기관의 종합점수 및 영역별(디지털화/보존/접근성/교육) 순위를 제공합니다.",tips:["영역별 기준 전환으로 다양한 관점에서 순위 확인","상위/하위 기관을 클릭하면 상세 페이지로 이동"],related:["compare","diagnosis","stats"]}]},
            {id:"OPS",lb:"운영·관리",ic:"⚙️",c:"#0891B2",menus:[
              {id:"studio",ic:"🎬",lb:"콘텐츠 스튜디오",desc:"소장품을 활용한 쇼츠·릴스·전시·교육 콘텐츠를 AI가 자동으로 기획·제작·추천합니다. 200개 기획안, 10...",tips:["AI 기획안: 필터로 유형별·우선순위별 탐색","템플릿: 쇼츠/교육/카드뉴스/전시/팟캐스트/웹/복합 7개 카테고리"],related:["collection","events","eduMgmt"]},
              {id:"collab",ic:"🔗",lb:"기관협력",desc:"기관 간 협력 프로그램, MOU, 공동 프로젝트를 관리합니다.",tips:["협력 전략/네트워크/프로그램/매칭/프로젝트 5가지 서브뷰"],related:["compensation","report","institutions"]},
              {id:"compensation",ic:"🔄",lb:"보완계획",desc:"기관별 취약 영역을 식별하고 구체적인 보완 계획을 수립합니다. 우선순위, 담당자, 기한을 설정하여 체계적으로 관리합니다.",tips:["AI진단 결과를 바탕으로 보완 항목 자동 생성","우선순위별 필터링으로 중요 과제 집중"],related:["diagnosis","deadline","report"]},
              {id:"disposal",ic:"🗑️",lb:"평가폐기·이관",desc:"기록물의 보존기간 만료 후 평가·폐기·이관 업무를 관리합니다. 연도별 폐기 대상, 이관 일정, 평가 기준을 체계적으로 관리합니다.",tips:["보존기간 만료 기록물 자동 알림","폐기 심사 프로세스 추적"],related:["laws","deadline","collection"]},
              {id:"deadline",ic:"⏰",lb:"마감관리",desc:"기관별 주요 업무 마감일정을 관리합니다. 생산현황 통보, 이관, 평가, 교육 등 법정 의무 일정을 추적합니다.",tips:["마감 임박 항목 자동 하이라이트","법령 연계로 근거 조항 바로 확인"],related:["disposal","laws","report"]},
              {id:"report",ic:"📑",lb:"보고서",desc:"기관별 기록관리 현황 보고서를 자동 생성합니다. 통계, 진단 결과, 보완 계획을 종합한 정기 보고서를 출력합니다.",tips:["기관 선택 후 보고서 자동 생성","PDF 출력 기능(예정)"],related:["stats","diagnosis","compensation"]},
              {id:"command",ic:"⌨️",lb:"통합관제",desc:"CLI(명령줄 인터페이스) 방식으로 플랫폼 기능을 빠르게 조작합니다. 검색, 통계, 진단 등을 명령어로 실행합니다.",tips:["help 명령으로 사용 가능한 명령어 확인","scan, stats, deploy 등 다양한 명령어 지원"],related:["dashboard","diagnosis","stats"]}]},
            {id:"COMM",lb:"소통·정보",ic:"📰",c:"#059669",menus:[
              {id:"events",ic:"🎪",lb:"전시·행사",desc:"전국 기록관리기관의 전시회, 학술대회, 교육 행사 등을 달력형으로 보여줍니다.",tips:["월별 행사 일정 확인","기관 클릭으로 행사 상세 정보 확인"],related:["news","fieldtrip","eduMgmt"]},
              {id:"news",ic:"📰",lb:"기관뉴스",desc:"기록관리 분야의 최신 뉴스와 기관별 소식을 모아봅니다.",tips:["유형별·기관별 필터링","최신순/관련도순 정렬"],related:["events","board","dashboard"]},
              {id:"jobs",ic:"💼",lb:"채용·입시",desc:"기록관리 분야 채용공고(국내외 53개 사이트), 자격시험(35개), 대학원(48개교) 정보를 통합 제공합니다.",tips:["국내채용/해외채용/자격시험/대학원 4개 카테고리","채용사이트 직접 링크 제공"],related:["academy","eduMgmt","research"]},
              {id:"board",ic:"💬",lb:"소통게시판",desc:"기록관리 실무자 간 정보 교류, 질의응답, 사례 공유를 위한 커뮤니티 공간입니다.",tips:["카테고리별 게시글 필터링","질문/답변/공유/건의 카테고리 활용"],related:["news","collab","agents"]},
              {id:"map",ic:"🗺️",lb:"전국지도",desc:"전국 17개 시·도별 기록관리기관 분포를 지도 형태로 시각화합니다.",tips:["지역 클릭 → 해당 지역 기관 필터링"],related:["institutions","stats","fieldtrip"]},
              {id:"agents",ic:"🤖",lb:"AI에이전트",desc:"12개 전문 AI 에이전트가 기록관리 관련 질의에 답변합니다.",tips:["질문 입력 → 적합한 에이전트가 자동 매칭"],related:["diagnosis","laws","board"]}]},
            {id:"LEGAL",lb:"법령·제도",ic:"⚖️",c:"#7C3AED",menus:[
              {id:"laws",ic:"📚",lb:"법령DB",desc:"기록관리 관련 47개 법령(법률/시행령/시행규칙/훈령 등)의 전문을 검색하고 조회합니다.",tips:["키워드 검색으로 관련 조항 빠르게 찾기","법률-시행령-시행규칙 간 연계 조항 확인"],related:["disposal","deadline","compensation"]}]},
            {id:"EDU",lb:"교육·학술",ic:"🎓",c:"#EC4899",menus:[
              {id:"eduMgmt",ic:"🎓",lb:"교육관리",desc:"기록관리 전문인력 교육 프로그램을 관리합니다. 신규 전문요원 교육, 보수교육, AI 교육 등 다양한 과정을 운영합니다.",tips:["교육과정별 커리큘럼 상세 확인","수료/미수료 현황 추적"],related:["academy","research","agents"]},
              {id:"fieldtrip",ic:"🧭",lb:"견학가이드",desc:"전국 기록관리기관 견학 정보를 제공합니다. 핫플레이스, 견학 가이드, 여행 플래너 3가지 서브뷰로 구성됩니다.",tips:["핫플레이스: 인기 견학지 TOP 순위","견학가이드: 기관별 견학 신청 정보","여행 플래너: 지역별 코스 추천"],related:["map","events","institutions"]},
              {id:"research",ic:"📝",lb:"학술연구",desc:"기록관리 분야 주요 논문 334편, 학술지 45종을 9개 분야별로 분류하여 제공합니다. 교육 활용 논문과 보고서 활용 논문을 별도 표시합니다.",tips:["논문: 분야별·국내외 필터로 원하는 논문 탐색","학술지: KCI등재/Scopus/SSCI 등급별 정렬","보고서 활용: 실무 보고서 작성에 참고할 논문 선별"],related:["academy","laws","agents"]},
              {id:"academy",ic:"🎒",lb:"진학가이드",desc:"기록관리학 대학원 15개교 정보, 진로 로드맵, 주요 인물 400명(국내200+해외200)을 제공합니다. 기...",tips:["학교별 교수진/커리큘럼/연구분야 확인","주요인물: 10개 분야별 필터로 관심 분야 전문가 탐색","진로 로드맵: 학부→대학원→자격→취업 경로 안내"],related:["research","eduMgmt","fieldtrip"]}]}];

          const ALL_MENUS = MENU_CATS.flatMap(c=>c.menus);

          const CASES=[
            {id:1,ic:"👤",title:"신규 기록물관리 전문요원",role:"공공기관 신규 전문요원",scenario:"처음 발령받은 기록물관리 전문요원이 업무 파악과 역량 강화에 활용",steps:[
              {act:"📖 가이드 → 메뉴 소개에서 전체 기능 파악",tab:"guide"},
              {act:"🏛️ 기관관리에서 소속 기관 유형별 현황 확인",tab:"institutions"},
              {act:"🧠 AI진단으로 소속 기관의 기록관리 수준 파악",tab:"diagnosis"},
              {act:"📚 법령DB에서 공공기록물법 관련 조항 학습",tab:"laws"},
              {act:"🎓 교육관리에서 신규 전문요원 필수 교육과정 확인",tab:"eduMgmt"},
              {act:"📝 학술연구에서 분야별 핵심 논문 학습",tab:"research"},
              {act:"🤖 AI에이전트에 실무 질문 → 전문 답변 받기",tab:"agents"}]},
            {id:2,ic:"📊",title:"기관장·관리자",role:"기록관리기관 관리자",scenario:"기관의 기록관리 수준을 진단하고 개선 전략을 수립하는 데 활용",steps:[
              {act:"📊 총괄현황에서 전국 기관 현황 개요 파악",tab:"dashboard"},
              {act:"📊 기관비교로 유사 기관 대비 강약점 분석",tab:"compare"},
              {act:"🏅 랭킹에서 전국 순위 확인",tab:"ranking"},
              {act:"🧠 AI진단으로 정밀 진단 실시",tab:"diagnosis"},
              {act:"🔄 보완계획 수립 → 우선순위·담당자·기한 설정",tab:"compensation"},
              {act:"📑 보고서 자동 생성 → 상급기관 보고",tab:"report"},
              {act:"🔗 기관협력으로 타 기관과 공동 프로젝트 발굴",tab:"collab"}]},
            {id:3,ic:"🎒",title:"기록관리학 전공 학생",role:"대학원생·진학 희망자",scenario:"기록관리학 진학을 준비하거나 학위논문 주제를 탐색하는 학생",steps:[
              {act:"🎒 진학가이드에서 15개 대학원 정보 비교",tab:"academy"},
              {act:"👤 주요인물 400명에서 관심 분야 교수진 탐색",tab:"academy"},
              {act:"📝 학술연구에서 분야별 핵심 논문 검색",tab:"research"},
              {act:"🧭 견학가이드로 기관 방문 계획 수립",tab:"fieldtrip"},
              {act:"🗺️ 전국지도에서 기관 분포 파악",tab:"map"},
              {act:"🎪 전시·행사에서 학술대회·세미나 일정 확인",tab:"events"},
              {act:"🏛️ 기관관리에서 취업 대상 기관 탐색",tab:"institutions"}]},
            {id:4,ic:"📋",title:"국가기록원 정책 담당자",role:"기록관리 정책 기획자",scenario:"전국 기록관리 실태를 파악하고 정책을 수립하는 데 활용",steps:[
              {act:"📊 총괄현황에서 전국 144개 기관 개요 파악",tab:"dashboard"},
              {act:"📈 통계분석으로 유형별·지역별 심층 분석",tab:"stats"},
              {act:"🗺️ 전국지도에서 기관 공백 지역 식별",tab:"map"},
              {act:"🏅 랭킹으로 우수/부진 기관 파악",tab:"ranking"},
              {act:"📚 법령DB에서 법 개정 필요사항 검토",tab:"laws"},
              {act:"🗑️ 평가폐기·이관으로 전국 기록물 폐기 현황 파악",tab:"disposal"},
              {act:"📑 보고서로 정책 보고서 생성",tab:"report"}]},
            {id:5,ic:"🔬",title:"기록관리 연구자",role:"학술 연구자·교수",scenario:"기록관리 분야 연구 동향을 파악하고 연구 자료를 수집하는 데 활용",steps:[
              {act:"📝 학술연구에서 334편 논문을 분야별 탐색",tab:"research"},
              {act:"📰 학술지 45종의 발행 현황·IF 비교",tab:"research"},
              {act:"👤 진학가이드 주요인물에서 공동 연구자 탐색",tab:"academy"},
              {act:"📈 통계분석으로 연구 데이터 수집",tab:"stats"},
              {act:"🏛️ 기관관리에서 연구 대상 기관 선정",tab:"institutions"},
              {act:"📚 법령DB에서 법·제도 분석 자료 확보",tab:"laws"},
              {act:"🔗 기관협력에서 산학 협력 기회 탐색",tab:"collab"}]},
            {id:6,ic:"🌐",title:"시민·일반 이용자",role:"기록에 관심있는 시민",scenario:"기록관리기관을 방문하거나 기록 서비스를 이용하려는 시민",steps:[
              {act:"📖 가이드에서 플랫폼 사용법 숙지",tab:"guide"},
              {act:"🧭 견학가이드 핫플레이스에서 인기 방문지 확인",tab:"fieldtrip"},
              {act:"🗺️ 전국지도에서 가까운 기관 찾기",tab:"map"},
              {act:"🎪 전시·행사에서 현재 진행 중인 전시 확인",tab:"events"},
              {act:"📰 뉴스에서 기록관리 관련 최신 소식 확인",tab:"news"},
              {act:"🏛️ 기관관리에서 방문 기관 상세 정보 확인",tab:"institutions"}]}];

          const FEATURES=[
            {ic:"🔗",title:"유기적 연결",desc:"모든 메뉴가 '바로가기' 링크로 상호 연결되어, 하나의 정보에서 관련 기능으로 즉시 이동할 수 있습니다."},
            {ic:"🔍",title:"통합 검색",desc:"기관명, 키워드로 기관 목록·법령·논문·인물을 통합 검색할 수 있습니다."},
            {ic:"🤖",title:"AI 기반 분석",desc:"AI진단, AI에이전트 등 인공지능 기반 자동 분석과 상담 기능을 제공합니다."},
            {ic:"📊",title:"다차원 비교",desc:"기관비교·랭킹·통계 등 다양한 관점에서 데이터를 비교·분석할 수 있습니다."},
            {ic:"📚",title:"법령·학술 통합",desc:"법령DB 47개 법령, 논문 334편, 학술지 45종, 주요인물 400명의 방대한 학술 데이터를 제공합니다."},
            {ic:"🗺️",title:"지역 기반 서비스",desc:"전국지도, 견학가이드 등 지역 기반 시각화와 탐색 기능을 제공합니다."}];

          return <div style={S.col}>
            <P ac="#6366F1">
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                <div>
                  <div style={{fontSize:16,fontWeight:900,color:"#A5B4FC"}}>📖 KAMP v3.0 플랫폼 가이드</div>
                  <div style={{fontSize:9,color:"#4B5563",marginTop:2}}>대한민국 기록관리 기관 통합 관리 플랫폼 | 36개 메뉴 | 6개 활용 사례</div>
                </div>
                <div style={{display:"flex",gap:3}}>
                  {[{v:"overview",l:"🌐 개요"},{v:"menus",l:"📋 메뉴 소개"},{v:"cases",l:"💡 활용 사례"},{v:"connect",l:"🔗 연결 지도"}].map(s=>
                    <button key={s.v} onClick={()=>setGView(s.v)} style={{padding:"5px 10px",borderRadius:14,border:"1px solid "+(gView===s.v?"#6366F1":"#1E293B"),background:gView===s.v?"#6366F112":"transparent",color:gView===s.v?"#A5B4FC":"#334155",cursor:"pointer",fontSize:10,fontWeight:gView===s.v?700:400}}>{s.l}</button>
                  )}
                </div>
              </div>
            </P>
            {gView==="overview" && <>
              <P ac="#4F46E5">
                <div style={{fontSize:13,fontWeight:800,color:"#C4B5FD",marginBottom:10}}>🇰🇷 KAMP — Korea Archives Management Platform</div>
                <div style={{fontSize:10,color:T.textSub,lineHeight:1.8,marginBottom:12}}>
                  KAMP v3.0은 대한민국 144개 기록관리기관의 현황을 통합 관리하고, AI 기반 진단·분석·협력 기능을 제공하는 종합 플랫폼입니다.
                  기관 관리자, 기록물관리 전문요원, 연구자, 학생, 시민 등 누구나 목적에 맞게 활용할 수 있도록 36개 전문 메뉴를 제공합니다.
                </div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(3,1fr)"),gap:6}}>
                  {FEATURES.map((f,i)=><div key={i} style={{background:"rgba(79,70,229,0.06)",borderRadius:10,padding:10,border:"1px solid rgba(79,70,229,0.12)"}}>
                    <div style={{fontSize:18,marginBottom:4}}>{f.ic}</div>
                    <div style={{fontSize:10,fontWeight:700,color:"#C4B5FD",marginBottom:3}}>{f.title}</div>
                    <div style={{fontSize:8,color:T.textMuted,lineHeight:1.6}}>{f.desc}</div>
                  </div>)}
                </div>
              </P>
              <P ac="#0891B2">
                <div style={{fontSize:12,fontWeight:700,color:"#67E8F9",marginBottom:8}}>📊 플랫폼 핵심 수치</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:6}}>
                  {[{v:"144",l:"등록 기관",c:"#EF4444"},{v:"9",l:"기관 유형",c:"#F59E0B"},{v:"47",l:"법령 DB",c:"#8B5CF6"},{v:"334",l:"학술 논문",c:"#3B82F6"},{v:"45",l:"학술지·발간지",c:"#10B981"},{v:"400",l:"주요 인물",c:"#EC4899"},{v:"15",l:"대학원",c:"#6366F1"},{v:"27",l:"전문 메뉴",c:"#0EA5E9"}].map((n,i)=>
                    <div key={i} style={{textAlign:"center",background:n.c+"08",borderRadius:8,padding:8,border:"1px solid "+n.c+"20"}}>
                      <div style={{fontSize:18,fontWeight:900,color:n.c}}>{n.v}</div>
                      <div style={{fontSize:8,color:T.textMuted,marginTop:2}}>{n.l}</div>
                    </div>
                  )}
                </div>
              </P>
              <P ac="#059669">
                <div style={{fontSize:12,fontWeight:700,color:"#6EE7B7",marginBottom:8}}>🗂️ 6대 메뉴 카테고리</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(3,1fr)"),gap:6}}>
                  {MENU_CATS.filter(c=>c.id!=="OVERVIEW").map(c=><div key={c.id} style={{background:c.c+"08",borderRadius:10,padding:10,border:"1px solid "+c.c+"20",cursor:"pointer"}} onClick={()=>{setGView("menus");setGCat(c.id);}}>
                    <div style={{fontSize:14,marginBottom:3}}>{c.ic}</div>
                    <div style={{fontSize:10,fontWeight:700,color:c.c}}>{c.lb}</div>
                    <div style={{fontSize:8,color:T.textMuted,marginTop:2}}>{c.menus.length}개 메뉴</div>
                    <div style={{display:"flex",flexWrap:"wrap",gap:2,marginTop:4}}>
                      {c.menus.map(m=><span key={m.id} style={{fontSize:7,padding:"1px 4px",borderRadius:6,background:c.c+"10",color:c.c}}>{m.ic} {m.lb}</span>)}
                    </div>
                  </div>)}
                </div>
              </P>
            </>}
            {gView==="menus" && <>
              <P ac="#8B5CF6">
                <div style={{fontSize:12,fontWeight:700,color:"#C4B5FD",marginBottom:8}}>📋 카테고리 선택</div>
                <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>
                  <button onClick={()=>setGCat("ALL")} style={{padding:"4px 10px",borderRadius:10,border:"1px solid "+(gCat==="ALL"?"#8B5CF6":"#1E293B"),background:gCat==="ALL"?"#8B5CF615":"transparent",color:gCat==="ALL"?"#C4B5FD":"#4B5563",cursor:"pointer",fontSize:9}}>📚 전체 ({ALL_MENUS.length})</button>
                  {MENU_CATS.filter(c=>c.id!=="OVERVIEW").map(c=>
                    <button key={c.id} onClick={()=>setGCat(c.id)} style={{padding:"4px 10px",borderRadius:10,border:"1px solid "+(gCat===c.id?c.c:"#1E293B"),background:gCat===c.id?c.c+"15":"transparent",color:gCat===c.id?c.c:"#4B5563",cursor:"pointer",fontSize:9}}>{c.ic} {c.lb} ({c.menus.length})</button>
                  )}
                </div>
              </P>
              {(gCat==="ALL"?MENU_CATS.filter(c=>c.id!=="OVERVIEW"):MENU_CATS.filter(c=>c.id===gCat)).map(cat=>
                <div key={cat.id}>
                  <P ac={cat.c}>
                    <div style={{fontSize:11,fontWeight:700,color:cat.c,marginBottom:8}}>{cat.ic} {cat.lb}</div>
                    <div style={{display:"flex",flexDirection:"column",gap:8}}>
                      {cat.menus.map(m=><div key={m.id} style={{background:T.panelBg,borderRadius:10,padding:10,border:"1px solid "+cat.c+"20"}}>
                        <div style={S.row6}>
                          <span style={{fontSize:16}}>{m.ic}</span>
                          <span style={S.f11w}>{m.lb}</span>
                          <span onClick={()=>setTab(m.id)} style={{fontSize:8,padding:"2px 8px",borderRadius:8,background:cat.c+"15",color:cat.c,cursor:"pointer",marginLeft:"auto",border:"1px solid "+cat.c+"30"}}>바로가기 →</span>
                        </div>
                        <div style={{fontSize:9,color:T.textSub,lineHeight:1.7,marginBottom:6}}>{m.desc}</div>
                        <div style={{fontSize:8,fontWeight:600,color:"#67E8F9",marginBottom:4}}>💡 활용 팁</div>
                        <div style={{display:"flex",flexDirection:"column",gap:2,marginBottom:6}}>
                          {m.tips.map((t,i)=><div key={i} style={{fontSize:8,color:T.textMuted,paddingLeft:8,borderLeft:"2px solid "+cat.c+"30"}}>• {t}</div>)}
                        </div>
                        <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>
                          <span style={{fontSize:7,color:T.textDim}}>연결 메뉴:</span>
                          {m.related.map(r=>{const rm=ALL_MENUS.find(x=>x.id===r);return rm?<span key={r} onClick={()=>setTab(r)} style={{fontSize:7,padding:"1px 5px",borderRadius:6,background:"rgba(99,102,241,0.1)",color:"#A5B4FC",cursor:"pointer"}}>{rm.ic} {rm.lb}</span>:null;})}
                        </div>
                      </div>)}
                    </div>
                  </P>
                </div>
              )}
            </>}
            {gView==="cases" && <>
              <P ac="#EC4899">
                <div style={{fontSize:12,fontWeight:700,color:"#F9A8D4",marginBottom:6}}>💡 누가, 어떻게 활용할 수 있나요?</div>
                <div style={{fontSize:9,color:T.textMuted,lineHeight:1.6}}>KAMP v3.0은 다양한 사용자가 각자의 목적에 맞게 활용할 수 있습니다. 아래 6가지 대표 시나리오를 참고하세요.</div>
              </P>
              {CASES.map(cs=><P key={cs.id} ac="#4F46E5">
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                  <div style={{fontSize:22}}>{cs.ic}</div>
                  <div>
                    <div style={{fontSize:11,fontWeight:700,color:"#C4B5FD"}}>{cs.title}</div>
                    <div style={S.f8}>{cs.role}</div>
                  </div>
                </div>
                <div style={{fontSize:9,color:T.textSub,lineHeight:1.6,marginBottom:8,padding:8,background:"rgba(79,70,229,0.06)",borderRadius:8}}>{cs.scenario}</div>
                <div style={{fontSize:8,fontWeight:600,color:"#67E8F9",marginBottom:4}}>📌 추천 활용 순서</div>
                <div style={{display:"flex",flexDirection:"column",gap:4}}>
                  {cs.steps.map((s,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:6,padding:6,borderRadius:8,background:T.panelBg,border:"1px solid rgba(99,102,241,0.1)",cursor:"pointer"}} onClick={()=>setTab(s.tab)}>
                    <div style={{width:18,height:18,borderRadius:"50%",background:"#6366F120",display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,fontWeight:700,color:"#A5B4FC",flexShrink:0}}>{i+1}</div>
                    <div style={{fontSize:9,color:(T.id==="light")?"#475569":T.text}}>{s.act}</div>
                    <span style={{fontSize:7,color:"#6366F1",marginLeft:"auto",flexShrink:0}}>이동 →</span>
                  </div>)}
                </div>
              </P>)}
            </>}
            {gView==="connect" && <>
              <P ac="#0EA5E9">
                <div style={{fontSize:12,fontWeight:700,color:"#7DD3FC",marginBottom:6}}>🔗 메뉴 간 연결 지도</div>
                <div style={{fontSize:9,color:T.textMuted,lineHeight:1.6,marginBottom:8}}>모든 메뉴는 유기적으로 연결되어 있습니다. 하나의 메뉴에서 다른 메뉴로 자연스럽게 이동하며 업무를 수행할 수 있습니다.</div>
              </P>
              {MENU_CATS.filter(c=>c.id!=="OVERVIEW").map(cat=><P key={cat.id} ac={cat.c}>
                <div style={{fontSize:10,fontWeight:700,color:cat.c,marginBottom:6}}>{cat.ic} {cat.lb}</div>
                <div style={{display:"flex",flexDirection:"column",gap:4}}>
                  {cat.menus.map(m=><div key={m.id} style={{display:"flex",alignItems:"center",gap:6,padding:6,borderRadius:8,background:T.panelBg}}>
                    <span onClick={()=>setTab(m.id)} style={{fontSize:9,fontWeight:600,color:T.text,cursor:"pointer",minWidth:80}}>{m.ic} {m.lb}</span>
                    <span style={{fontSize:8,color:T.textDim}}>→</span>
                    <div style={{display:"flex",gap:2,flexWrap:"wrap",flex:1}}>
                      {m.related.map(r=>{const rm=ALL_MENUS.find(x=>x.id===r);const rc=MENU_CATS.find(c=>c.menus.some(x=>x.id===r));return rm?<span key={r} onClick={()=>setTab(r)} style={{fontSize:7,padding:"2px 6px",borderRadius:6,background:(rc?rc.c:"#6366F1")+"12",color:rc?rc.c:"#6366F1",cursor:"pointer",border:"1px solid "+(rc?rc.c:"#6366F1")+"20"}}>{rm.ic} {rm.lb}</span>:null;})}
                    </div>
                  </div>)}
                </div>
              </P>)}
              <P ac="#F59E0B">
                <div style={{fontSize:10,fontWeight:700,color:"#FCD34D",marginBottom:6}}>💡 핵심 활용 흐름</div>
                <div style={{display:"flex",flexDirection:"column",gap:6}}>
                  {[
                    {flow:"기관 탐색 흐름",path:["📊 총괄현황","🏛️ 기관관리","🔍 기관상세","📜 연혁","🏢 조직도","📦 소장품"],c:"#EF4444"},
                    {flow:"진단·개선 흐름",path:["🧠 AI진단","🔄 보완계획","⏰ 마감관리","📑 보고서","🔗 기관협력"],c:"#3B82F6"},
                    {flow:"학술·교육 흐름",path:["📝 학술연구","🎒 진학가이드","🎓 교육관리","📚 법령DB","🤖 AI에이전트"],c:"#8B5CF6"},
                    {flow:"견학·탐방 흐름",path:["🧭 견학가이드","🗺️ 전국지도","🎪 전시·행사","📰 뉴스","🏛️ 기관관리"],c:"#10B981"}].map((f,i)=><div key={i} style={{padding:8,borderRadius:8,background:f.c+"08",border:"1px solid "+f.c+"15"}}>
                    <div style={{fontSize:9,fontWeight:700,color:f.c,marginBottom:4}}>{f.flow}</div>
                    <div style={{display:"flex",alignItems:"center",gap:3,flexWrap:"wrap"}}>
                      {f.path.map((p,j)=><React.Fragment key={j}>
                        <span style={{fontSize:8,padding:"2px 6px",borderRadius:6,background:f.c+"12",color:f.c}}>{p}</span>
                        {j<f.path.length-1&&<span style={{fontSize:8,color:f.c+"80"}}>→</span>}
                      </React.Fragment>)}
                    </div>
                  </div>)}
                </div>
              </P>
            </>}

            <RL items={[{ic:"📊",lb:"총괄현황",t:"dashboard"},{ic:"🏛️",lb:"기관관리",t:"institutions"},{ic:"🧠",lb:"AI진단",t:"diagnosis"},{ic:"🎬",lb:"콘텐츠 스튜디오",t:"studio"}]} c="#6366F1" setTab={setTab} />
            <AIQ title="AI 가이드 도우미" placeholder="예: KAMP 플랫폼 사용법을 알려줘" systemPrompt="KAMP 플랫폼 사용 가이드 전문가입니다. 기능 사용법, 활용 팁을 3~5문장으로 안내하세요." contextFn={()=>"36개 탭, "+INSTITUTIONS.length+"개 수록 기관"}/>
            <NavLinks current="guide" />
          </div>;
        })()}
        {tab === "intro" && (()=>{
          const SITES=[
            {id:"seoul",name:"서울기록원",url:"https://archives.seoul.go.kr",est:2019,region:"서울",type:"지방기록물관리기관",parent:"서울특별시",
             feat:["디지털 아카이브 플랫폼","컬렉션 기반 기록탐색(전거레코드/시소러스)","서울 기록화 사업(시정사진/행정구역/인물)","리서치 가이드 제공","시민 프로그램(전시/교육/체험)","카탈로그+Aggregation 단위 기록정보 패키징"],
             services:["기록물 열람·복제","온라인 디지털 아카이브","전시·교육 프로그램","기록 큐레이션 콘텐츠"],
             collections:["서울시 시정기록","역대 서울시장 사진기록","행정구역·공간 기록","시민 수집 기록"],
             highlight:"국내 최초 지방기록물관리기관. 디지털 아카이브와 시민 참여 프로그램이 특히 우수",ic:"🏙️",c:"#3B82F6"},
            {id:"gyeongnam",name:"경상남도기록원",url:"https://archives.gyeongnam.go.kr",est:2018,region:"경남 창원",type:"지방기록물관리기관",parent:"경상남도",
             feat:["영구기록관리시스템(GNAMS) 구축","전자기록 유통체계 전국 최초 구축","기록서비스담당 신설","진로·교육특강 프로그램","광복80주년 특별전시 등 기획전시"],
             services:["기록물 열람·복제 서비스","온라인 공개 기록물 열람","찾아가는 진로·교육특강","기록문화 체험 프로그램"],
             collections:["경남 공공기록물(도·시군 19개 기관)","독립운동가 수형인명부","민간 수집 기록물","속기록(녹취록) 539건 지정"],
             highlight:"전국 최초 지방기록물관리기관(2018). 전자기록 유통체계 선도적 구축",ic:"🏔️",c:"#059669"},
            {id:"cheongju",name:"청주기록원",url:"https://cheongju.go.kr/archives",est:2020,region:"충북 청주",type:"지방기록물관리기관",parent:"청주시",
             feat:["기록문화 부흥 지향","시민기록관 운영","아카이브즈 구축","간행물 발간등록 관리","기록문화 프로그램"],
             services:["기록문화 특강","시민기록관 운영","아카이브즈 열람","간행물 발간번호 등록"],
             collections:["청주시 행정기록물","시민 기록","기록문화 자료"],
             highlight:"'청주 기록문화 부흥의 시작'을 슬로건으로 기록문화 확산에 주력",ic:"📜",c:"#B91C1C"},
            {id:"nanet",name:"국회기록보존소(국회기록원)",url:"https://archives.nanet.go.kr",est:2000,region:"서울 여의도",type:"헌법기관 기록물관리기관",parent:"국회도서관",
             feat:["의정활동 기록물 큐레이션","임시정부·임시의정원 기록물","국회의장 선물 기록","국회특별위원회 기록 분석","사이버전시관 운영","구술기록(역대 국회의장단)"],
             services:["기록물 큐레이션 서비스","온라인 원문 열람","사이버 전시관","국회사 연표"],
             collections:["국회 의정활동 기록물","대한민국 임시의정원 기록","독립선언서 등 역사기록","국회의장 선물·기증물"],
             highlight:"대한민국 의정사의 핵심 사료를 보존. 임시의정원 기록물 등 역사적 가치가 매우 높음",ic:"🏛️",c:"#7C3AED"},
            {id:"nak",name:"국가기록원",url:"https://www.archives.go.kr",est:1969,region:"대전·성남·부산",type:"중앙영구기록물관리기관",parent:"행정안전부",
             feat:["3개 전문보존시설(서고 124개, 서가길이 347.5km)","기록관리 정책 총괄","공개재분류 사업","기록관리교육센터 운영","기록사랑 공모전","온라인서포터즈(나라기록 넷띠)"],
             services:["국가기록포털 통합검색","기록물 열람·사본 발급","지적기록(토지·임야대장)","관보 검색·열람","기록관리 교육훈련"],
             collections:["조선총독부 기록물","정부수립 이후 행정기록","대통령기록물","UNESCO 세계기록유산","지적·임야 기록물"],
             highlight:"대한민국 기록관리의 최상위 기관. 3개 권역별 보존시설과 최첨단 보존 기술 보유",ic:"🇰🇷",c:"#DC2626"},
            {id:"jparchives",name:"증평기록관 디지털주제아카이브",url:"https://jparchives.kr",est:2021,region:"충북 증평",type:"기초지자체 기록관",parent:"증평군",
             feat:["디지털 주제 아카이브(전국 우수 사례)","드론 촬영 경관 기록","주간증평 뉴스레터","공동체 기억과 아카이브","시민 기록 수집전","iF Design 본상 수상(2024)"],
             services:["디지털 아카이브 온라인 열람","주간증평 뉴스레터","경관기록 스토리텔링","시민 기록 수집·공모"],
             collections:["증평 경관기록(드론 촬영)","마을공동체 기록","선거·행정 기록","시민 수집 기록"],
             highlight:"2022 대통령 표창, 2024 iF Design 본상. 기초지자체 기록관의 전국 최우수 사례",ic:"🏆",c:"#F59E0B"},
            {id:"goeia",name:"경기도교육정보기록원",url:"https://goeia.go.kr",est:2009,region:"경기 수원",type:"교육청 기록관리기관",parent:"경기도교육청",
             feat:["NEIS 서버 운영·관리","학교정보화 현장지원시스템","경기교육역사관 운영","사이버안전센터 운영","교직원 기록관리 직무연수"],
             services:["나이스 사용자 지원","기록물 관리·열람","교육역사관·전시실","온라인 설문조사시스템"],
             collections:["경기도교육청 행정기록","도내 고등·특수학교 기록","교육역사 자료","교육정보시스템 데이터"],
             highlight:"교육정보화(NEIS)와 기록관리를 통합 수행하는 독특한 모델",ic:"🎓",c:"#4338CA"},
            {id:"cneedu",name:"충청남도교육청기록원",url:"https://www.cne.go.kr",est:2015,region:"충남 홍성",type:"교육청 기록관리기관",parent:"충청남도교육청",
             feat:["교육청 기록물 통합관리","기록관리 교직원 연수","교육기관 기록물 평가·이관","교육행정 기록 보존"],
             services:["기록물 열람·복제","기록관리 직무연수","교육기관 기록관리 지원"],
             collections:["충남교육청 행정기록","도내 학교 기록물","교육정책 기록"],
             highlight:"충남 교육 분야 기록물을 체계적으로 관리하는 교육기록 전문기관",ic:"📚",c:"#0891B2"}];

          const RM_STEPS=[
            {step:"생산",ic:"📝",desc:"공공기관이 업무를 수행하면서 문서, 사진, 영상, 전자기록 등을 생산합니다.",detail:"모든 공공기관은 업무 수행 과정에서 기록을 생산할 의무가 있으며, 이는 행정의 투명성과 책임성을 확보하는 출발점입니다."},
            {step:"등록",ic:"📋",desc:"생산된 기록물에 분류번호, 보존기간 등 메타데이터를 부여하여 기록관리시스템에 등록합니다.",detail:"업무관리시스템(온나라)이나 전자문서시스템에서 자동으로 등록되며, 보존기간은 1년~영구까지 책정됩니다."},
            {step:"분류·정리",ic:"📂",desc:"기록물을 기능분류체계(BRM)에 따라 분류하고, 단위과제별로 정리합니다.",detail:"정부기능분류체계(BRM)는 정부의 모든 기능을 대·중·소·단위과제로 체계화한 것입니다."},
            {step:"이관",ic:"📦",desc:"보존기간 30년 이상 기록물은 영구기록물관리기관으로 이관합니다.",detail:"생산기관 기록관에서 2년 이상 보관 후 영구기록물관리기관(국가기록원, 지방기록원 등)으로 이관합니다."},
            {step:"평가·선별",ic:"⚖️",desc:"기록물의 보존가치를 평가하여 영구보존, 기간연장, 폐기를 결정합니다.",detail:"기록물평가심의회를 통해 민간위원과 기관 내부위원이 보존가치를 심의·의결합니다."},
            {step:"보존",ic:"🔒",desc:"영구보존 결정된 기록물을 최적의 환경(항온·항습)에서 안전하게 보존합니다.",detail:"종이기록물은 탈산·복원 처리하고, 전자기록은 장기보존포맷(PDF/A)으로 변환하여 보존합니다."},
            {step:"서비스",ic:"🔓",desc:"보존된 기록물을 국민에게 열람·복제·전시·교육 등으로 제공합니다.",detail:"온라인 검색, 현장 열람, 전시, 교육 프로그램 등 다양한 형태로 기록정보서비스를 제공합니다."}];

          const RM_TYPES=[
            {type:"영구기록물관리기관",ic:"🏛️",desc:"보존기간 30년 이상의 기록물을 영구적으로 보존·관리하는 기관",ex:"국가기록원, 서울기록원, 경상남도기록원, 국회기록보존소, 대통령기록관",law:"공공기록물법 제11조"},
            {type:"기록관",ic:"🗄️",desc:"각 공공기관에 설치되어 해당 기관의 기록물을 관리하는 조직",ex:"중앙행정기관 기록관, 지자체 기록관, 교육청 기록관, 대학 기록관",law:"공공기록물법 제13조"},
            {type:"특수기록관리기관",ic:"⭐",desc:"헌법기관 등에 설치된 기록물관리기관",ex:"국회기록보존소, 법원기록보존소, 헌법재판소 기록관",law:"공공기록물법 제12조"}];

          return <div style={S.col}>
            <P ac="#0EA5E9">
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                <div>
                  <div style={{fontSize:16,fontWeight:900,color:"#7DD3FC"}}>🌏 기록관리(Records Management)란?</div>
                  <div style={{fontSize:9,color:"#4B5563",marginTop:2}}>기록관리의 개념 · 체계 · 실제 기관 사이트 분석 · 활용 가이드</div>
                </div>
                <div style={{display:"flex",gap:3}}>
                  {[{v:"what",l:"📚 기록관리란"},{v:"sites",l:"🏛️ 기관 사이트 비교"},{v:"explore",l:"🔍 탐색 가이드"}].map(s=>
                    <button key={s.v} onClick={()=>setIntroView(s.v)} style={{padding:"5px 10px",borderRadius:14,border:"1px solid "+(introView===s.v?"#0EA5E9":"#1E293B"),background:introView===s.v?"#0EA5E912":"transparent",color:introView===s.v?"#7DD3FC":"#334155",cursor:"pointer",fontSize:10,fontWeight:introView===s.v?700:400}}>{s.l}</button>
                  )}
                </div>
              </div>
            </P>
            {introView==="what" && <>
              <P ac="#4F46E5">
                <div style={{fontSize:13,fontWeight:800,color:"#C4B5FD",marginBottom:8}}>📚 기록관리(Records Management)의 정의</div>
                <div style={{fontSize:10,color:T.textSub,lineHeight:1.9,marginBottom:12}}>
                  <b style={{color:"#A5B4FC"}}>기록관리</b>란 공공기관이나 민간조직이 업무 수행 과정에서 생산한 <b style={{color:"#67E8F9"}}>기록물</b>(문서, 사진, 영상, 전자파일 등)을 체계적으로 생산·분류·보존·활용하는 모든 활동을 말합니다.
                  기록은 단순한 서류가 아니라, 국가 운영의 <b style={{color:"#FCA5A5"}}>투명성</b>과 <b style={{color:"#FCA5A5"}}>책임성</b>을 보장하고, 국민의 <b style={{color:"#FCA5A5"}}>알 권리</b>를 실현하며, 미래 세대에게 역사를 전승하는 소중한 자산입니다.
                </div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:6}}>
                  {[{ic:"⚖️",t:"투명성 확보",d:"정부 활동의 근거와 과정을 기록으로 남겨 행정의 투명성을 보장"},{ic:"🔐",t:"권리 보호",d:"국민의 재산권, 신분 등 법적 권리를 증명하는 공적 증거"},{ic:"📖",t:"역사 전승",d:"현재 세대의 경험과 지식을 미래 세대에게 전달하는 문화유산"},{ic:"🧠",t:"지식 자원",d:"축적된 기록은 정책 수립과 연구의 핵심 지식 자원"}].map((v,i)=>
                    <div key={i} style={{background:"rgba(79,70,229,0.06)",borderRadius:10,padding:10,border:"1px solid rgba(79,70,229,0.12)"}}>
                      <div style={{fontSize:20,marginBottom:4}}>{v.ic}</div>
                      <div style={{fontSize:10,fontWeight:700,color:"#C4B5FD",marginBottom:3}}>{v.t}</div>
                      <div style={{fontSize:8,color:T.textMuted,lineHeight:1.6}}>{v.d}</div>
                    </div>
                  )}
                </div>
              </P>

              <P ac="#0891B2">
                <div style={{fontSize:12,fontWeight:700,color:"#67E8F9",marginBottom:8}}>📋 기록물의 생애주기 (Life Cycle)</div>
                <div style={{display:"flex",flexDirection:"column",gap:6}}>
                  {RM_STEPS.map((s,i)=><div key={i} style={{display:"flex",alignItems:"flex-start",gap:8,padding:8,borderRadius:10,background:"rgba(8,145,178,0.04)",border:"1px solid rgba(8,145,178,0.1)"}}>
                    <div style={{width:32,height:32,borderRadius:"50%",background:"#0891B215",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>{s.ic}</div>
                    <div style={{flex:1}}>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <span style={{fontSize:8,fontWeight:700,color:"#0891B2",background:"#0891B215",padding:"2px 8px",borderRadius:8}}>STEP {i+1}</span>
                        <span style={S.f11w}>{s.step}</span>
                      </div>
                      <div style={{fontSize:9,color:T.textSub,marginTop:3,lineHeight:1.6}}>{s.desc}</div>
                      <div style={{fontSize:8,color:T.textDim,marginTop:2,lineHeight:1.5,fontStyle:"italic"}}>{s.detail}</div>
                    </div>
                    {i<RM_STEPS.length-1 && <div style={{fontSize:12,color:"#0891B240",alignSelf:"center"}}>↓</div>}
                  </div>)}
                </div>
              </P>

              <P ac="#7C3AED">
                <div style={{fontSize:12,fontWeight:700,color:"#C4B5FD",marginBottom:8}}>🏛️ 기록물관리기관의 종류</div>
                <div style={{display:"flex",flexDirection:"column",gap:6}}>
                  {RM_TYPES.map((t,i)=><div key={i} style={{padding:10,borderRadius:10,background:"rgba(124,58,237,0.04)",border:"1px solid rgba(124,58,237,0.12)"}}>
                    <div style={S.row4}>
                      <span style={{fontSize:16}}>{t.ic}</span>
                      <span style={S.f11w}>{t.type}</span>
                      <span style={{fontSize:7,color:"#7C3AED",background:"#7C3AED12",padding:"2px 6px",borderRadius:6,marginLeft:"auto"}}>{t.law}</span>
                    </div>
                    <div style={{fontSize:9,color:T.textSub,marginBottom:3}}>{t.desc}</div>
                    <div style={S.f8}>예시: {t.ex}</div>
                  </div>)}
                </div>
              </P>

              <P ac="#F59E0B">
                <div style={{fontSize:12,fontWeight:700,color:"#FCD34D",marginBottom:8}}>📜 기록관리 관련 주요 법령</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(2,1fr)"),gap:6}}>
                  {[
                    {t:"공공기록물 관리에 관한 법률",d:"기록관리의 기본법. 기록물의 생산·관리·보존·활용에 관한 사항을 규정",y:"1999 제정"},
                    {t:"대통령기록물 관리에 관한 법률",d:"대통령기록물의 보호·관리·활용에 관한 특별법",y:"2007 제정"},
                    {t:"지방자치법 제114조",d:"지방자치단체가 기록물관리기관을 설치할 수 있는 근거",y:"개정"},
                    {t:"전자정부법",d:"전자문서와 전자기록의 생산·관리에 관한 규정",y:"2001 제정"}].map((l,i)=><div key={i} style={{padding:8,borderRadius:8,background:"rgba(245,158,11,0.05)",border:"1px solid rgba(245,158,11,0.12)"}}>
                    <div style={{fontSize:10,fontWeight:700,color:"#FCD34D",marginBottom:2}}>{l.t}</div>
                    <div style={{fontSize:8,color:T.textMuted,lineHeight:1.5}}>{l.d}</div>
                    <div style={{fontSize:7,color:"#F59E0B",marginTop:2}}>{l.y}</div>
                  </div>)}
                </div>
                <div onClick={()=>setTab("laws")} style={{marginTop:8,fontSize:9,color:"#F59E0B",cursor:"pointer",textAlign:"center"}}>📚 법령DB에서 47개 법령 전체 보기 →</div>
              </P>
            </>}
            {introView==="sites" && <>
              <P ac="#3B82F6">
                <div style={{fontSize:12,fontWeight:700,color:T.accentSub,marginBottom:6}}>🏛️ 주요 기록관리기관 사이트 분석·비교</div>
                <div style={{fontSize:9,color:T.textMuted,lineHeight:1.6,marginBottom:8}}>국내 주요 영구기록물관리기관 및 기록관 8곳의 웹사이트를 분석하여 구성, 특징, 서비스를 비교합니다.</div>
              </P>
              <P ac="#1E40AF">
                <div style={{fontSize:11,fontWeight:700,color:T.accentSub,marginBottom:8}}>📊 기관별 핵심 비교</div>
                <div style={{overflowX:"auto"}}>
                  <table style={{width:"100%",borderCollapse:"collapse",fontSize:8}}>
                    <thead>
                      <tr style={{borderBottom:"1px solid "+T.cardBorder}}>
                        {["기관","유형","설립","지역","핵심 특징"].map(_hm=><th key={_hm} style={{padding:"6px 4px",textAlign:"left",color:T.accentSub,fontWeight:600}}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {SITES.map(s=><tr key={s.id} style={{borderBottom:"1px solid "+T.cardBorder}}>
                        <td style={{padding:"6px 4px",color:T.text,fontWeight:600}}><span style={{marginRight:3}}>{s.ic}</span>{s.name}</td>
                        <td style={{padding:"6px 4px",color:T.textMuted}}>{s.type}</td>
                        <td style={{padding:"6px 4px",color:T.textMuted}}>{s.est}</td>
                        <td style={{padding:"6px 4px",color:T.textMuted}}>{s.region}</td>
                        <td style={{padding:"6px 4px",color:T.textSub}}>{s.highlight}</td>
                      </tr>)}
                    </tbody>
                  </table>
                </div>
              </P>
              {SITES.map(s=><P key={s.id} ac={s.c}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                  <div style={{fontSize:24}}>{s.ic}</div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:12,fontWeight:800,color:T.text}}>{s.name}</div>
                    <div style={S.f8}>{s.parent} | {s.type} | {s.est}년 설립 | {s.region}</div>
                  </div>
                  <a href={s.url} target="_blank" rel="noopener" style={{fontSize:8,padding:"4px 10px",borderRadius:8,background:s.c+"15",color:s.c,textDecoration:"none",border:"1px solid "+s.c+"30"}}>🔗 사이트 방문</a>
                </div>
                <div style={{fontSize:9,color:"#FCD34D",fontWeight:600,marginBottom:6,padding:6,borderRadius:6,background:"rgba(245,158,11,0.05)"}}>{s.highlight}</div>
                <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:8}}>
                  <div>
                    <div style={{fontSize:9,fontWeight:600,color:"#67E8F9",marginBottom:4}}>✨ 주요 특징</div>
                    {s.feat.map((f,i)=><div key={i} style={{fontSize:8,color:T.textSub,paddingLeft:8,borderLeft:"2px solid "+s.c+"30",marginBottom:2}}>• {f}</div>)}
                  </div>
                  <div>
                    <div style={{fontSize:9,fontWeight:600,color:"#A5B4FC",marginBottom:4}}>🎯 제공 서비스</div>
                    {s.services.map((v,i)=><div key={i} style={{fontSize:8,color:T.textSub,paddingLeft:8,borderLeft:"2px solid #6366F130",marginBottom:2}}>• {v}</div>)}
                    <div style={{fontSize:9,fontWeight:600,color:"#F9A8D4",marginTop:6,marginBottom:4}}>📦 주요 소장 기록</div>
                    {s.collections.map((c,i)=><div key={i} style={{fontSize:8,color:T.textSub,paddingLeft:8,borderLeft:"2px solid #EC489930",marginBottom:2}}>• {c}</div>)}
                  </div>
                </div>
              </P>)}

              <P ac="#059669">
                <div style={{fontSize:11,fontWeight:700,color:"#6EE7B7",marginBottom:6}}>📈 사이트 구성 비교 분석</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(2,1fr)"),gap:8}}>
                  <div style={{padding:8,borderRadius:8,background:"rgba(5,150,105,0.06)",border:"1px solid rgba(5,150,105,0.12)"}}>
                    <div style={{fontSize:10,fontWeight:700,color:"#6EE7B7",marginBottom:4}}>🏆 우수 사례</div>
                    <div style={{fontSize:8,color:T.textSub,lineHeight:1.7}}>
                      • <b style={{color:"#7DD3FC"}}>서울기록원</b>: 디지털 아카이브의 모범. 컬렉션 기반 탐색, 리서치 가이드, 전거레코드 등 학술적으로도 우수한 시스템<br/>
                      • <b style={{color:"#FCD34D"}}>증평기록관</b>: 기초지자체 최고 사례. 디지털 주제 아카이브로 iF Design 본상·대통령 표창. 드론 경관기록 혁신적<br/>
                      • <b style={{color:"#C4B5FD"}}>국회기록보존소</b>: 의정활동 큐레이션 콘텐츠가 뛰어남. 임시의정원 기록물의 역사적 가치 탁월
                    </div>
                  </div>
                  <div style={{padding:8,borderRadius:8,background:"rgba(5,150,105,0.06)",border:"1px solid rgba(5,150,105,0.12)"}}>
                    <div style={{fontSize:10,fontWeight:700,color:"#6EE7B7",marginBottom:4}}>🔑 공통 특징</div>
                    <div style={{fontSize:8,color:T.textSub,lineHeight:1.7}}>
                      • 모든 기관이 <b style={{color:"#67E8F9"}}>온라인 기록물 열람</b> 서비스를 지향<br/>
                      • <b style={{color:"#67E8F9"}}>전시·교육·체험</b> 프로그램으로 시민 접근성 강화<br/>
                      • <b style={{color:"#67E8F9"}}>디지털 전환</b>(전자기록 이관, 디지털 아카이브)이 핵심 과제<br/>
                      • <b style={{color:"#67E8F9"}}>기록문화 확산</b>과 시민 참여를 중요 가치로 추구<br/>
                      • 지역 특성을 반영한 <b style={{color:"#67E8F9"}}>맞춤형 컬렉션</b> 구축
                    </div>
                  </div>
                </div>
              </P>
            </>}
            {introView==="explore" && <>
              <P ac="#EC4899">
                <div style={{fontSize:12,fontWeight:700,color:"#F9A8D4",marginBottom:6}}>🔍 기록관리 탐색 가이드</div>
                <div style={{fontSize:9,color:T.textMuted,lineHeight:1.6}}>기록관리에 관심이 있다면 어디서부터 시작할까요? 목적별 추천 탐색 경로를 안내합니다.</div>
              </P>
              {[
                {ic:"🔰",title:"기록관리가 처음이라면",desc:"기록관리의 기본 개념과 체계를 이해하고 싶은 분",steps:[
                  {t:"이 페이지의 '기록관리란' 탭에서 개념과 생애주기 학습",a:()=>setIntroView("what")},
                  {t:"국가기록원(archives.go.kr) 방문 → '기록관리업무' 메뉴 탐색",a:null},
                  {t:"📚 KAMP 법령DB에서 공공기록물법 학습",a:()=>setTab("laws")},
                  {t:"🧭 견학가이드에서 국가기록원·서울기록원 견학 신청",a:()=>setTab("fieldtrip")}]},
                {ic:"🎓",title:"기록관리학을 공부하고 싶다면",desc:"기록관리 분야로 진학·취업을 준비하는 학생",steps:[
                  {t:"🎒 KAMP 진학가이드에서 15개 대학원 비교",a:()=>setTab("academy")},
                  {t:"📝 학술연구에서 334편 논문을 분야별 탐색",a:()=>setTab("research")},
                  {t:"👤 주요인물 400명에서 관심 분야 전문가 검색",a:()=>{setTab("academy");}},
                  {t:"서울기록원 디지털 아카이브에서 실제 기록물 체험",a:null}]},
                {ic:"💼",title:"기록관리 실무자라면",desc:"공공기관에서 기록관리 업무를 담당하는 전문요원",steps:[
                  {t:"🏛️ KAMP 기관관리에서 유사 기관 현황 파악",a:()=>setTab("institutions")},
                  {t:"🧠 AI진단으로 소속 기관의 기록관리 수준 진단",a:()=>setTab("diagnosis")},
                  {t:"📚 법령DB에서 관련 법령·지침 확인",a:()=>setTab("laws")},
                  {t:"경상남도기록원 업무자료실에서 시행계획 참고",a:null},
                  {t:"🤖 AI에이전트에 실무 질문 → 전문 답변",a:()=>setTab("agents")}]},
                {ic:"🏠",title:"우리 지역의 기록이 궁금하다면",desc:"내가 사는 지역의 역사와 기록을 알고 싶은 시민",steps:[
                  {t:"증평기록관(jparchives.kr) 디지털 아카이브에서 주민 기록 탐색",a:null},
                  {t:"🗺️ KAMP 전국지도에서 가까운 기록관리기관 찾기",a:()=>setTab("map")},
                  {t:"🧭 견학가이드에서 방문 가능한 기관 확인",a:()=>setTab("fieldtrip")},
                  {t:"국가기록포털에서 우리 지역 행정기록 검색",a:null}]}].map((g,i)=><P key={i} ac="#4F46E5">
                <div style={S.row6}>
                  <span style={{fontSize:20}}>{g.ic}</span>
                  <div>
                    <div style={{fontSize:11,fontWeight:700,color:"#C4B5FD"}}>{g.title}</div>
                    <div style={S.f8}>{g.desc}</div>
                  </div>
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:4}}>
                  {g.steps.map((s,j)=><div key={j} onClick={s.a||undefined} style={{display:"flex",alignItems:"center",gap:6,padding:6,borderRadius:8,background:T.panelBg,cursor:s.a?"pointer":"default"}}>
                    <div style={{width:18,height:18,borderRadius:"50%",background:"#6366F120",display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,fontWeight:700,color:"#A5B4FC",flexShrink:0}}>{j+1}</div>
                    <div style={{fontSize:9,color:s.a?"#CBD5E1":"#94A3B8"}}>{s.t}</div>
                    {s.a && <span style={{fontSize:7,color:"#6366F1",marginLeft:"auto"}}>이동 →</span>}
                  </div>)}
                </div>
              </P>)}

              <P ac="#F59E0B">
                <div style={{fontSize:11,fontWeight:700,color:"#FCD34D",marginBottom:6}}>🔗 추천 외부 사이트</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(2,1fr)"),gap:6}}>
                  {SITES.map(s=><div key={s.id} style={{padding:8,borderRadius:8,background:s.c+"08",border:"1px solid "+s.c+"15"}}>
                    <div style={{fontSize:10,fontWeight:600,color:s.c}}>{s.ic} {s.name}</div>
                    <div style={{fontSize:8,color:T.textMuted,marginTop:2,marginBottom:4}}>{s.highlight}</div>
                    <a href={s.url} target="_blank" rel="noopener" style={{fontSize:8,color:s.c,textDecoration:"none"}}>🔗 {s.url}</a>
                  </div>)}
                </div>
              </P>
            </>}

            <RL items={[{ic:"📜",lb:"발전사",t:"rmHistory"},{ic:"🇰🇷",lb:"글로벌 쇼케이스",t:"briefing"},{ic:"📚",lb:"법령DB",t:"laws"},{ic:"📊",lb:"총괄현황",t:"dashboard"}]} c="#6366F1" setTab={setTab} />
            <AIQ title="AI 기록관리 튜터" placeholder="예: 기록관리란 무엇이고 왜 중요한가요?" systemPrompt="한국 기록관리학 교육자입니다. 기록관리 개념, 원칙, 중요성을 초보자도 이해할 수 있게 3~5문장으로 설명하세요." contextFn={()=>""}/>
            <NavLinks current="intro" />
          </div>;
        })()}
        {tab === "rmHistory" && (()=>{
          const ERAS=[
            {id:"ancient",label:"고대~고려",period:"~1392",color:"#B8860B",icon:"🏺"},
            {id:"joseon",label:"조선시대",period:"1392~1897",color:"#FFD700",icon:"📜"},
            {id:"modern",label:"근대",period:"1897~1945",color:"#F59E0B",icon:"📋"},
            {id:"postwar",label:"해방~민주화",period:"1945~1999",color:"#3B82F6",icon:"🏛️"},
            {id:"digital",label:"디지털 전환",period:"1999~2015",color:"#8B5CF6",icon:"💻"},
            {id:"ai",label:"AI·혁신",period:"2015~현재",color:"#10B981",icon:"🤖"}];

          const TIMELINE=[

            {era:"ancient",y:"372",kr:"고구려 태학(太學) 설립 — 최초의 국가 교육·기록 기관",gl:"로마제국: 타불라리움(Tabularium) 국가기록 보관소 운영",icon:"🏛️"},
            {era:"ancient",y:"545",kr:"백제 고흥, 『서기(書記)』 편찬 — 한국 최초의 역사기록 편찬",gl:"비잔틴: 유스티니아누스 법전 편찬 (529~534)",icon:"📖"},
            {era:"ancient",y:"682",kr:"신라 국학(國學) 설립, 기록·교육 제도 정비",gl:"아랍: 이슬람 문명의 바이트 알히크마(지혜의 집) 구상",icon:"🎓"},
            {era:"ancient",y:"958",kr:"고려 과거제 도입 — 국가 기록 생산 체계화",gl:"중국: 송나라 과거제 완성, 관료제 기록 체계 정립",icon:"📝"},
            {era:"ancient",y:"1145",kr:"김부식 『삼국사기』 편찬 — 현존 최고(最古) 한국 역사서",gl:"영국: 카운터롤(Counter Roll) 재정기록 체계 도입",icon:"📜"},
            {era:"ancient",y:"1234",kr:"세계 최초 금속활자 인쇄 (『상정고금예문』 추정)",gl:"유럽: 양피지 기반 기록 문화, 수도원 스크립토리움",icon:"🖨️"},
            {era:"ancient",y:"1281",kr:"일연 『삼국유사』 편찬 — 신화·전설 포함 종합 기록",gl:"원나라: 몽골 제국 역참(驛站) 기반 정보 전달 체계",icon:"📚"},

            {era:"joseon",y:"1392",kr:"조선 건국, 춘추관 설치 — 국가 기록 관리의 제도화",gl:"이탈리아: 피렌체 메디치가 문서보관소 설립",icon:"🏛️"},
            {era:"joseon",y:"1413",kr:"태종, 4대 사고(史庫) 체계 확립 — 분산보존의 시작",gl:"영국: 왕실 기록보관 체계 정비 시작",icon:"🗄️"},
            {era:"joseon",y:"1443",kr:"세종, 훈민정음 창제 — 독자적 문자에 의한 기록 혁명",gl:"독일: 구텐베르크 금속활자 인쇄술 발명 (1450)",icon:"✏️"},
            {era:"joseon",y:"1469",kr:"『경국대전』 완성 — 국가 행정·기록 체계 법제화",gl:"스페인: 시만카스 왕립문서보관소 구상 (1540 설립)",icon:"⚖️"},
            {era:"joseon",y:"1592",kr:"임진왜란, 전주사고본만 유일 보존 — 기록보존의 교훈",gl:"바티칸: 비밀 아카이브(Archivio Segreto) 공식 설치 (1612)",icon:"🔥"},
            {era:"joseon",y:"1606",kr:"5대 사고 재건 (춘추관·태백산·오대산·적상산·정족산)",gl:"영국: 국가기록법(Public Records) 논의 시작",icon:"🏔️"},
            {era:"joseon",y:"1623",kr:"승정원일기 기록 시작 (1623~1910, 3,243책 세계 최대)",gl:"프랑스: 리슐리외 추기경의 국가문서 관리 체계 정비",icon:"📚"},
            {era:"joseon",y:"1776",kr:"정조, 규장각 설립 — 왕실 도서관·연구기관·기록보관",gl:"미국: 독립선언서 작성 (1776) → 국가기록의 상징",icon:"🏛️"},
            {era:"joseon",y:"1865",kr:"조선왕조실록 총 1,893권 472년간 완성 — 세계 최장 연대기",gl:"영국: Public Record Office 설립(1838), 근대 기록관리 선도",icon:"📜"},

            {era:"modern",y:"1897",kr:"대한제국 선포, 근대 행정기록 체계 도입 시도",gl:"국제: 제1차 국제 아카이브 회의 (브뤼셀, 1910 전후)",icon:"🏢"},
            {era:"modern",y:"1910",kr:"일제강점기, 조선총독부 기록 체계 도입 — 식민 기록",gl:"영국: PRO 체계 완성, 기록관리 선진국 지위 확립",icon:"📋"},
            {era:"modern",y:"1919",kr:"대한민국 임시정부 수립 — 독립운동 기록물 생산",gl:"국제: 국제연맹(League of Nations) 문서관리 체계 구축",icon:"🇰🇷"},
            {era:"modern",y:"1934",kr:"조선총독부 조선사편수회, 식민사관 기록 편찬",gl:"미국: NARA(국립기록관리청) 설립 (1934) — 독립 연방기관",icon:"🏛️"},
            {era:"modern",y:"1945",kr:"해방, 조선총독부 기록물 접수·관리 시작",gl:"유엔: 국제기록관리협의회(ICA) 설립 (1948)",icon:"🕊️"},

            {era:"postwar",y:"1948",kr:"대한민국 정부수립 — 국가기록관리 체계 시작",gl:"ICA: 국제기록관리협의회 공식 출범 (파리, 1948)",icon:"🇰🇷"},
            {era:"postwar",y:"1962",kr:"정부기록물 마이크로필름 촬영 개시",gl:"미국: 케네디 대통령 기록물 관리 체계화",icon:"📷"},
            {era:"postwar",y:"1969",kr:"정부기록보존소 설립 (현 국가기록원 전신)",gl:"캐나다: Public Archives of Canada 현대화 (1971 재설립)",icon:"🏢"},
            {era:"postwar",y:"1977",kr:"국가기록 보존 관련 첫 법령 정비",gl:"ICA: 기록 기술의 국제 원칙 논의 시작",icon:"⚖️"},
            {era:"postwar",y:"1984",kr:"부산기록관(금정산) 개원 — 조선 사고 전통 계승",gl:"호주: ASA(호주아키비스트학회) 전자기록 관리 논의",icon:"🏔️"},
            {era:"postwar",y:"1997",kr:"훈민정음·조선왕조실록, UNESCO 세계기록유산 등재",gl:"UNESCO: Memory of the World 프로그램 본격화",icon:"🌏"},
            {era:"postwar",y:"1999",kr:"「공공기록물 관리에 관한 법률」 제정 — 현대 기록관리 기반",gl:"영국: TNA(The National Archives) 통합 출범 (2003)",icon:"⚖️"},

            {era:"digital",y:"2000",kr:"전자기록관리시스템(ERMS) 도입 논의",gl:"호주: DIRKS(전자기록관리 방법론) 세계 최초 제정",icon:"💻"},
            {era:"digital",y:"2004",kr:"국가기록원으로 명칭 변경, 기록관리 전문화",gl:"ICA: ISAD(G) 제2판, 기록 기술 국제표준 완성",icon:"🔄"},
            {era:"digital",y:"2006",kr:"기록물관리 전문요원 제도 시행 — 전문인력 의무 배치",gl:"미국: NARA 전자기록 아카이브 ERA 시스템 개발 착수",icon:"👩‍🎓"},
            {era:"digital",y:"2007",kr:"「대통령기록물법」 제정, 성남 서고 완공",gl:"영국: TNA 디지털 보존 프로그램 PRONOM 확대",icon:"📦"},
            {era:"digital",y:"2009",kr:"기록관리 표준(KS X ISO 15489) 채택",gl:"ISO: ISO 30300 기록경영시스템 시리즈 개발 시작",icon:"📐"},
            {era:"digital",y:"2011",kr:"5·18 민주화운동 기록물 UNESCO 등재",gl:"DPC: 디지털보존연합 국제 교육 프로그램 확대",icon:"🌏"},
            {era:"digital",y:"2013",kr:"난중일기·새마을운동 기록물 UNESCO 등재 (총 11건)",gl:"미국: NARA ERA 시스템 본격 운영, 전자이관 시작",icon:"🏅"},
            {era:"digital",y:"2015",kr:"유교책판·KBS 이산가족 기록물 UNESCO 등재 (총 13건)",gl:"EU: GDPR 논의 본격화 — 기록관리와 개인정보 교차점",icon:"🌐"},

            {era:"ai",y:"2017",kr:"조선왕실 어보·국채보상·조선통신사 UNESCO 등재 (총 16건)",gl:"ICA: AI와 기록관리 국제 포럼 최초 개최",icon:"🌏"},
            {era:"ai",y:"2018",kr:"경상남도기록원 개원 — 전국 최초 지방기록물관리기관",gl:"영국: TNA AI 기반 문서 분류 파일럿 프로젝트",icon:"🎉"},
            {era:"ai",y:"2019",kr:"서울기록원 개원 — 디지털 아카이브 플랫폼 선도",gl:"미국: NARA AI/ML 기록분류 연구 프로그램 시작",icon:"💻"},
            {era:"ai",y:"2021",kr:"증평기록관 디지털 주제 아카이브 — 기초지자체 혁신 모델",gl:"ISO: ISO 23081 메타데이터 개정, AI 연계 확대",icon:"🏆"},
            {era:"ai",y:"2022",kr:"증평기록관 국가기록관리 대통령 표창 수상",gl:"UNESCO: AI와 기록유산 보존 국제 지침 발표",icon:"🎖️"},
            {era:"ai",y:"2023",kr:"ChatGPT 등장 이후 AI 기반 기록관리 연구 급증",gl:"국제: 전 세계 아카이브 기관 AI 도입 가속화",icon:"🤖"},
            {era:"ai",y:"2024",kr:"국가기록원 AI 기록분류 도입, 증평기록관 iF Design 본상",gl:"미국: NARA AI 기록 자동분류 시스템 실용화",icon:"🧠"},
            {era:"ai",y:"2025",kr:"지방기록물관리기관 설립 확대, 디지털 전환 가속화",gl:"국제: AI 기반 기록관리가 글로벌 표준으로 자리매김",icon:"🚀"}];

          const MILESTONES_COMPARE=[
            {topic:"국가기록관리 법률",kr:{y:1999,desc:"공공기록물법 제정"},us:{y:1934,desc:"NARA 설립법"},uk:{y:1838,desc:"Public Record Office Act"},fr:{y:1794,desc:"국립기록관 법령"},jp:{y:1999,desc:"국립공문서관법 개정"},de:{y:1988,desc:"연방기록원법"}},
            {topic:"국가기록관 설립",kr:{y:1969,desc:"정부기록보존소"},us:{y:1934,desc:"NARA"},uk:{y:1838,desc:"PRO→TNA"},fr:{y:1790,desc:"AN"},jp:{y:1971,desc:"국립공문서관"},de:{y:1952,desc:"연방기록원"}},
            {topic:"전자기록관리 시작",kr:{y:2000,desc:"ERMS 도입"},us:{y:1998,desc:"ERA 구상"},uk:{y:2003,desc:"TNA Digital"},fr:{y:2005,desc:"VITAM"},jp:{y:2009,desc:"전자공문서 관리"},de:{y:2006,desc:"DIMAG"}},
            {topic:"전문인력 제도",kr:{y:2006,desc:"전문요원 의무배치"},us:{y:1936,desc:"SAA 설립"},uk:{y:1947,desc:"SoA→ARA"},fr:{y:1821,desc:"에콜드샤르트"},jp:{y:2004,desc:"아키비스트 인증"},de:{y:1894,desc:"마르부르크 아카이브학교"}},
            {topic:"대통령기록물 관리",kr:{y:2007,desc:"대통령기록물법"},us:{y:1978,desc:"Presidential Records Act"},uk:{y:"-",desc:"총리실 기록관리"},fr:{y:"-",desc:"대통령 아카이브"},jp:{y:"-",desc:"내각 기록관리"},de:{y:"-",desc:"연방수상실 기록"}},
            {topic:"AI 기록관리 도입",kr:{y:2024,desc:"AI 기록분류"},us:{y:2023,desc:"NARA AI/ML"},uk:{y:2021,desc:"TNA AI 파일럿"},fr:{y:2023,desc:"AI 연구"},jp:{y:2024,desc:"AI 검토 중"},de:{y:2023,desc:"AI 파일럿"}},
            {topic:"UNESCO 등재 건수",kr:{y:2017,desc:"16건 (세계 2위)"},us:{y:"-",desc:"6건"},uk:{y:"-",desc:"4건"},fr:{y:"-",desc:"14건"},jp:{y:"-",desc:"7건"},de:{y:"-",desc:"22건 (세계 1위)"}}];

          const curEra = ERAS.find(e => {
            const items = TIMELINE.filter(t => t.era === e.id);
            return items.length > 0;
          }) || ERAS[0];

          return <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{padding:20,borderRadius:16,background:"linear-gradient(135deg,rgba(15,23,42,0.95),rgba(30,41,59,0.9))",border:"1px solid rgba(255,215,0,0.2)",position:"relative",overflow:"hidden"}}>
              <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:"linear-gradient(90deg,#B8860B,#FFD700,#8B5CF6,#3B82F6,#10B981)"}}/>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <div>
                  <div style={{fontSize:9,color:"#C9A96E",letterSpacing:2,marginBottom:4}}>RECORDS MANAGEMENT HISTORY</div>
                  <div style={{fontSize:20,fontWeight:900,color:T.text}}>📜 기록관리 발전사</div>
                  <div style={{fontSize:11,color:T.textSub,marginTop:4}}>고대 기록문화부터 AI 시대까지 — 대한민국과 세계 주요국의 기록관리 발전을 비교합니다</div>
                </div>
                <div style={{display:"flex",gap:4}}>
                  {ERAS.map(e=><div key={e.id} style={{textAlign:"center",padding:"4px 8px",borderRadius:6,background:e.color+"12",border:"1px solid "+e.color+"25"}}>
                    <div style={{fontSize:12}}>{e.icon}</div>
                    <div style={{fontSize:7,color:e.color,fontWeight:600}}>{e.period}</div>
                  </div>)}
                </div>
              </div>
              <div style={{display:"flex",gap:4,marginTop:12}}>
                {[{v:"timeline",l:"🕰️ 통합 타임라인"},{v:"compare",l:"📊 주요국 비교"},{v:"eras",l:"🏛️ 시대별 상세"},{v:"insights",l:"💡 인사이트"}].map(s=>
                  <button key={s.v} onClick={()=>setRmhView(s.v)} style={{padding:"6px 14px",borderRadius:20,border:"1px solid "+(rmhView===s.v?"rgba(255,215,0,0.5)":"rgba(255,215,0,0.12)"),background:rmhView===s.v?"rgba(255,215,0,0.1)":"transparent",color:rmhView===s.v?"#FFD700":"#94A3B8",cursor:"pointer",fontSize:10,fontWeight:rmhView===s.v?700:400}}>{s.l}</button>
                )}
              </div>
            </div>
            {rmhView==="timeline" && <>
              {ERAS.map(era=>{
                const items=TIMELINE.filter(t=>t.era===era.id);
                if(!items.length) return null;
                return <P key={era.id} ac={era.color}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
                    <div style={{width:36,height:36,borderRadius:10,background:era.color+"15",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>{era.icon}</div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:13,fontWeight:800,color:era.color}}>{era.label}</div>
                      <div style={{fontSize:9,color:T.textMuted}}>{era.period} · {items.length}개 이정표</div>
                    </div>
                  </div>
                  <div style={{position:"relative",paddingLeft:16}}>
                    <div style={{position:"absolute",left:5,top:0,bottom:0,width:2,background:era.color+"33",borderRadius:1}}/>
                    {items.map((t,i)=><div key={i} style={{position:"relative",marginBottom:10,paddingLeft:14}}>
                      <div style={{position:"absolute",left:-13,top:5,width:8,height:8,borderRadius:"50%",background:era.color+"30",border:"2px solid "+era.color}}/>
                      <div style={{display:"flex",gap:4,alignItems:"baseline",marginBottom:3}}>
                        <span style={{fontSize:13,fontWeight:800,color:era.color,minWidth:36}}>{t.y}</span>
                        <span style={{fontSize:14}}>{t.icon}</span>
                      </div>
                      <div style={{display:"grid",gridTemplateColumns:gc("1fr 1fr"),gap:8}}>
                        <div style={{padding:8,borderRadius:8,background:"rgba(255,215,0,0.04)",border:"1px solid rgba(255,215,0,0.1)"}}>
                          <div style={{fontSize:7,color:"#FFD700",fontWeight:700,marginBottom:2}}>🇰🇷 대한민국</div>
                          <div style={{fontSize:9,color:T.text,lineHeight:1.5}}>{t.kr}</div>
                        </div>
                        <div style={{padding:8,borderRadius:8,background:"rgba(139,92,246,0.04)",border:"1px solid rgba(139,92,246,0.1)"}}>
                          <div style={{fontSize:7,color:"#A78BFA",fontWeight:700,marginBottom:2}}>🌐 세계</div>
                          <div style={{fontSize:9,color:(T.id==="light")?"#475569":T.text,lineHeight:1.5}}>{t.gl}</div>
                        </div>
                      </div>
                    </div>)}
                  </div>
                </P>;
              })}
            </>}
            {rmhView==="compare" && <>
              <P ac="#FFD700">
                <div style={{fontSize:13,fontWeight:800,color:"#FFD700",marginBottom:4}}>📊 주요 분야별 한국 vs 세계 주요국 비교</div>
                <div style={{fontSize:9,color:T.textMuted,marginBottom:12}}>기록관리 주요 이정표를 분야별로 한국과 미국·영국·프랑스·일본·독일을 비교합니다.</div>
              </P>
              {MILESTONES_COMPARE.map((m,i)=>{
                const countries=[{flag:"🇰🇷",name:"한국",d:m.kr,hl:true},{flag:"🇺🇸",name:"미국",d:m.us},{flag:"🇬🇧",name:"영국",d:m.uk},{flag:"🇫🇷",name:"프랑스",d:m.fr},{flag:"🇯🇵",name:"일본",d:m.jp},{flag:"🇩🇪",name:"독일",d:m.de}];
                const earliest=countries.filter(c=>c.d.y!=="-").sort((a,b)=>(+a.d.y)-(+b.d.y));
                return <P key={i} ac={i%2===0?"#C9A96E":"#8B5CF6"}>
                  <div style={{fontSize:12,fontWeight:700,color:i%2===0?"#C9A96E":"#C4B5FD",marginBottom:8}}>{m.topic}</div>
                  <div style={{display:"grid",gridTemplateColumns:gc("repeat(6,1fr)"),gap:6}}>
                    {countries.map((c,ci)=>{
                      const isFirst=earliest.length>0&&earliest[0].flag===c.flag;
                      return <div key={ci} style={{padding:8,borderRadius:8,background:c.hl?"rgba(255,215,0,0.06)":isFirst?"rgba(16,185,129,0.04)":"rgba(0,0,0,0.15)",border:c.hl?"1px solid rgba(255,215,0,0.2)":isFirst?"1px solid rgba(16,185,129,0.15)":"1px solid rgba(255,255,255,0.04)",textAlign:"center"}}>
                        <div style={{fontSize:16}}>{c.flag}</div>
                        <div style={{fontSize:8,fontWeight:700,color:c.hl?"#FFD700":"#CBD5E1",marginTop:2}}>{c.name}</div>
                        <div style={{fontSize:14,fontWeight:900,color:c.hl?"#FFD700":isFirst?"#10B981":"#94A3B8",marginTop:4}}>{c.d.y}</div>
                        <div style={{fontSize:7,color:T.textMuted,marginTop:2,lineHeight:1.4}}>{c.d.desc}</div>
                        {isFirst && <div style={{fontSize:7,color:"#10B981",marginTop:2}}>🏆 최초</div>}
                      </div>;
                    })}
                  </div>
                </P>;
              })}
            </>}
            {rmhView==="eras" && <>
              {ERAS.map(era=>{
                const items=TIMELINE.filter(t=>t.era===era.id);
                const DETAILS={
                  ancient:{title:"기록 문화의 태동",summary:"한국은 삼국시대부터 고유한 기록 전통을 발전시켰습니다. 태학·국학 등 교육기관을 통해 기록 인력을 양성하고, 『삼국사기』『삼국유사』 등 체계적 역사 서술을 이루었습니다. 특히 1234년 세계 최초 금속활자 인쇄는 기록 복제·보급의 혁명적 사건이었습니다.",keypoints:["세계 최초 금속활자 (1234) — 구텐베르크(1450)보다 216년 앞서","체계적 역사 편찬 전통 (삼국사기·삼국유사)","국가 교육기관을 통한 기록 인력 양성"]},
                  joseon:{title:"세계 최고 수준의 기록 체계",summary:"조선은 인류 역사상 가장 체계적인 기록관리 체계를 구축했습니다. 사고(史庫) 제도를 통한 분산보존, 실록·승정원일기 등 중층적 기록 체계, 훈민정음 창제를 통한 기록의 민주화는 세계 어디에서도 찾아볼 수 없는 독보적 성취입니다.",keypoints:["4대→5대 사고 분산보존 — 현대 백업 시스템의 원조","조선왕조실록 472년 — 세계 최장 연대기","승정원일기 3,243책 — 세계 최대 단일 연대기록","훈민정음 — 기록의 민주화, 세계 유일 문자 해설서 보유","규장각 — 왕실 도서관+연구+기록보관 통합 기관"]},
                  modern:{title:"격변기의 기록",summary:"대한제국·일제강점기·임시정부 시기는 한국 기록관리의 단절과 재건의 시기였습니다. 일제에 의한 식민 기록 체계가 도입되었으나, 대한민국 임시정부는 독립운동 기록을 체계적으로 생산하여 훗날 중요한 역사 자료가 되었습니다.",keypoints:["대한제국의 근대 행정기록 체계 시도","일제강점기 조선총독부 기록 체계 (단절의 시기)","대한민국 임시정부 독립운동 기록물 생산","해방 후 조선총독부 기록물 접수·관리"]},
                  postwar:{title:"현대 기록관리 체계 구축",summary:"해방과 정부수립 이후 한국은 현대적 기록관리 체계를 구축해 나갔습니다. 1969년 정부기록보존소 설립, 1999년 공공기록물법 제정은 한국 기록관리의 두 축입니다. UNESCO 세계기록유산 등재(1997~)를 통해 한국 기록의 세계적 가치도 입증되었습니다.",keypoints:["1969년 정부기록보존소 설립 (국가기록원 전신)","1999년 공공기록물법 — 현대 기록관리의 법적 기반","1997년 UNESCO 최초 등재 (훈민정음·조선왕조실록)","부산기록관 개원 (1984) — 조선 사고 전통 계승"]},
                  digital:{title:"디지털 전환과 제도 완성",summary:"2000년대 이후 한국은 전자기록관리 선진국으로 도약했습니다. 전문요원 제도(2006), 대통령기록물법(2007), UNESCO 등재 확대(16건) 등 제도적 완성과 함께 디지털 아카이브 구축이 가속화되었습니다.",keypoints:["기록물관리 전문요원 의무배치 (2006)","대통령기록물법 제정 (2007)","UNESCO 세계기록유산 16건 달성 (세계 2위)","국제 표준(ISO 15489) 채택 (2009)"]},
                  ai:{title:"AI 혁신과 지방분권",summary:"2018년 경상남도기록원, 2019년 서울기록원 개원으로 지방기록관리 시대가 열렸습니다. 증평기록관은 기초지자체의 혁신 모델을 제시했고, 2024년 국가기록원의 AI 기록분류 도입은 한국이 AI 기록관리에서도 세계를 선도하고 있음을 보여줍니다.",keypoints:["경상남도기록원 (2018) — 최초 지방기록물관리기관","서울기록원 (2019) — 디지털 아카이브 선도","증평기록관 — iF Design 본상, 대통령 표창","국가기록원 AI 기록분류 도입 (2024)","지방기록원 설립 확대, 디지털 전환 가속화"]},
                };
                const detail=DETAILS[era.id]||{title:"",summary:"",keypoints:[]};
                return <P key={era.id} ac={era.color}>
                  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                    <div style={{width:44,height:44,borderRadius:12,background:era.color+"15",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24}}>{era.icon}</div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:14,fontWeight:800,color:era.color}}>{era.label}: {detail.title}</div>
                      <div style={{fontSize:9,color:T.textMuted}}>{era.period} · {items.length}개 이정표</div>
                    </div>
                  </div>
                  <div style={{fontSize:10,color:(T.id==="light")?"#475569":T.text,lineHeight:1.7,marginBottom:10,padding:"8px 12px",borderRadius:8,background:era.color+"06",border:"1px solid "+era.color+"15"}}>{detail.summary}</div>
                  <div style={{fontSize:10,fontWeight:600,color:era.color,marginBottom:4}}>핵심 포인트</div>
                  <div style={{display:"flex",flexDirection:"column",gap:3}}>
                    {detail.keypoints.map((kp,ki)=><div key={ki} style={{display:"flex",gap:6,alignItems:"flex-start",padding:"4px 8px",borderRadius:6,background:T.panelBg}}>
                      <span style={{color:era.color,fontSize:10,marginTop:1}}>▸</span>
                      <span style={{fontSize:9,color:T.text,lineHeight:1.5}}>{kp}</span>
                    </div>)}
                  </div>
                </P>;
              })}
            </>}
            {rmhView==="insights" && <>
              <P ac="#FFD700">
                <div style={{fontSize:13,fontWeight:800,color:"#FFD700",marginBottom:8}}>💡 한국 기록관리의 세계사적 의의</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(3,1fr)"),gap:8}}>
                  {[
                    {ic:"🖨️",t:"금속활자 세계 최초",d:"1234년 세계 최초 금속활자 인쇄. 구텐베르크(1450)보다 216년 앞서 기록 복제·보급을 혁신. 이는 단순한 기술이 아니라 지식의 민주화를 향한 도약이었습니다.",c:"#FFD700"},
                    {ic:"🗄️",t:"분산보존의 원조",d:"조선의 4대→5대 사고 체계는 현대 IT의 분산 백업·재해복구(DR)의 원조입니다. 임진왜란 때 전주사고본만 유일 보존된 사건은 분산보존의 가치를 극적으로 증명했습니다.",c:"#F59E0B"},
                    {ic:"📜",t:"세계 최장 연대기",d:"조선왕조실록 472년(1392~1863)은 세계에서 가장 오래 이어진 단일 왕조 연대기입니다. 중국의 어떤 왕조도, 유럽의 어떤 왕실도 이 정도의 연속적 기록을 남기지 못했습니다.",c:"#3B82F6"},
                    {ic:"📚",t:"세계 최대 단일 기록",d:"승정원일기 288년(1623~1910) 3,243책은 세계 최대 규모의 단일 연대기록물입니다. 매일매일의 국정을 빠짐없이 기록한 사례는 세계 역사에서 유례가 없습니다.",c:"#8B5CF6"},
                    {ic:"✏️",t:"기록의 민주화",d:"1443년 훈민정음 창제는 기록을 소수 엘리트에서 전 국민으로 확대한 혁명적 사건입니다. 문자 창제 원리를 담은 해례본까지 보유한 것은 세계에서 유일합니다.",c:"#EC4899"},
                    {ic:"🌏",t:"UNESCO 16건 세계 2위",d:"대한민국은 세계 2위(아시아 1위)의 UNESCO 세계기록유산 보유국입니다. 고대부터 현대까지 고르게 분포된 등재 목록은 한국 기록 전통의 깊이를 증명합니다.",c:"#10B981"},
                    {ic:"⚖️",t:"30년 만에 선진 법제",d:"1999년 공공기록물법 제정 이후 불과 30년 만에 세계적 수준의 기록관리 법·제도를 완성했습니다. 전문요원 의무배치, 대통령기록물법 등은 아시아 최고 수준입니다.",c:"#0891B2"},
                    {ic:"🏛️",t:"지방분권 기록관리",d:"2018~2019년 지방기록물관리기관 설립은 기록관리의 지방분권화라는 새로운 패러다임을 열었습니다. 증평기록관의 iF Design 수상은 소규모 기관의 가능성을 세계에 보여주었습니다.",c:"#7C3AED"},
                    {ic:"🤖",t:"AI 기록관리 선도",d:"2024년 국가기록원의 AI 기록분류 도입은 한국이 디지털 시대에도 기록관리 혁신을 선도하고 있음을 보여줍니다. 630년 전통 위에 최첨단 기술을 더하는 것이 한국의 방식입니다.",c:"#DC2626"}].map((s,i)=><div key={i} style={{padding:12,borderRadius:10,background:s.c+"06",border:"1px solid "+s.c+"15"}}>
                    <div style={{fontSize:22,marginBottom:6}}>{s.ic}</div>
                    <div style={{fontSize:11,fontWeight:700,color:s.c,marginBottom:4}}>{s.t}</div>
                    <div style={{fontSize:8,color:T.textSub,lineHeight:1.7}}>{s.d}</div>
                  </div>)}
                </div>
              </P>

              <P ac="#C9A96E">
                <div style={{fontSize:12,fontWeight:700,color:"#C9A96E",marginBottom:6}}>📈 타임라인 통계</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(6,1fr)"),gap:6}}>
                  {ERAS.map(e=>{const cnt=TIMELINE.filter(t=>t.era===e.id).length;return <div key={e.id} style={{textAlign:"center",padding:10,borderRadius:10,background:e.color+"08",border:"1px solid "+e.color+"20"}}>
                    <div style={{fontSize:16}}>{e.icon}</div>
                    <div style={{fontSize:18,fontWeight:900,color:e.color}}>{cnt}</div>
                    <div style={S.f8}>{e.label}</div>
                    <div style={{fontSize:7,color:T.textDim}}>{e.period}</div>
                  </div>;})}
                </div>
              </P>

              <div style={{padding:20,borderRadius:16,background:"linear-gradient(135deg,rgba(255,215,0,0.04),rgba(139,92,246,0.03))",border:"1px solid rgba(201,169,110,0.15)",textAlign:"center"}}>
                <div style={{fontSize:11,color:"#C9A96E",letterSpacing:2,marginBottom:6}}>A LEGACY CONTINUES</div>
                <div style={{fontSize:14,fontWeight:800,color:T.text,lineHeight:1.8}}>"630년 기록 전통 위에 AI를 더하다"</div>
                <div style={{fontSize:10,color:T.textSub,marginTop:4}}>조선의 사고(史庫)에서 디지털 아카이브까지, 대한민국의 기록관리는 끊임없이 진화하고 있습니다.</div>
                <div style={{fontSize:10,color:"#C9A96E",fontWeight:600,marginTop:8}}>🇰🇷 총 {TIMELINE.length}개 이정표 · 6개 시대 · 6개국 비교</div>
              </div>
            </>}

            <P ac="#8B5CF6"><div style={{fontSize:10,fontWeight:700,color:"#C4B5FD",marginBottom:4}}>🔗 발전사 관련 메뉴</div>
              <div style={S.wrap}>
                {[{ic:"🇰🇷",lb:"글로벌 쇼케이스",t:"briefing"},{ic:"🌏",lb:"기록관리란",t:"intro"},{ic:"📚",lb:"법령DB",t:"laws"},{ic:"📜",lb:"기관연혁",t:"history"},{ic:"🎬",lb:"콘텐츠 스튜디오",t:"studio"}].map((q,i)=><span key={i} onClick={()=>setTab(q.t)} style={{fontSize:8,padding:"3px 8px",borderRadius:6,background:"rgba(139,92,246,0.08)",border:"1px solid rgba(139,92,246,0.15)",color:"#C4B5FD",cursor:"pointer"}}>{q.ic} {q.lb}</span>)}
              </div>
            </P>

            <AIQ title="AI 역사 해석" placeholder="예: 한국 기록관리의 디지털 전환 과정은?" systemPrompt="한국 기록관리 발전사 전문가입니다. 기록관리 역사와 발전 과정을 3~5문장으로 해석하세요." contextFn={()=>"1999 공공기록물법 제정, 2024 AI 전환기"}/>
            <NavLinks current="rmHistory" />
          </div>;
        })()}
        {tab === "briefing" && (()=>{
          const totalHoldings=INSTITUTIONS.reduce((s,i)=>s+parseInt(String(i.holdings).replace(/[^0-9]/g,"")||"0"),0);
          const totalStaff=INSTITUTIONS.reduce((s,i)=>s+i.staff,0);
          const totalBudget=INSTITUTIONS.reduce((s,i)=>s+i.budget,0);
          const totalVisitors=INSTITUTIONS.reduce((s,i)=>s+i.visitors,0);
          const avgDig=Math.round(INSTITUTIONS.reduce((s,i)=>s+i.digital,0)/INSTITUTIONS.length);
          const avgPre=Math.round(INSTITUTIONS.reduce((s,i)=>s+i.preservation,0)/INSTITUTIONS.length);
          const avgAcc=Math.round(INSTITUTIONS.reduce((s,i)=>s+i.access,0)/INSTITUTIONS.length);
          const avgEdu=Math.round(INSTITUTIONS.reduce((s,i)=>s+i.education,0)/INSTITUTIONS.length);
          const regionCounts={};
          INSTITUTIONS.forEach(i=>{regionCounts[i.region]=(regionCounts[i.region]||0)+1;});
          const topRegions=Object.entries(regionCounts).sort((a,b)=>b[1]-a[1]).slice(0,8);
          const typeCounts={};
          INSTITUTIONS.forEach(i=>{typeCounts[i.type]=(typeCounts[i.type]||0)+1;});
          const top5=[...INSTITUTIONS].sort((a,b)=>((b.digital+b.preservation+b.access+b.education)/4)-((a.digital+a.preservation+a.access+a.education)/4)).slice(0,10);

          const HISTORY_KR=[
            {y:"1392",e:"조선 건국, 사고(史庫) 제도 시작 — 실록 분산 보관 체계 확립",ic:"📜"},
            {y:"1413",e:"태종, 춘추관 사고 정비 — 4대 사고 체계의 기원",ic:"🏛️"},
            {y:"1592",e:"임진왜란으로 3대 사고 소실, 전주사고본만 유일 보존",ic:"🔥"},
            {y:"1606",e:"5대 사고 체계 재건 (춘추관·태백산·오대산·적상산·정족산)",ic:"🗄️"},
            {y:"1910",e:"일제강점기, 조선총독부 기록 체계 도입",ic:"📋"},
            {y:"1948",e:"대한민국 정부수립, 국가기록관리 체계 시작",ic:"🇰🇷"},
            {y:"1962",e:"정부주요기록물 마이크로필름 촬영 개시",ic:"📷"},
            {y:"1969",e:"정부기록보존소 설립 (현 국가기록원의 전신)",ic:"🏢"},
            {y:"1984",e:"부산기록관(금정산) 개원 — 조선시대 사고 전통 계승",ic:"🏔️"},
            {y:"1999",e:"「공공기록물 관리에 관한 법률」 제정 — 기록관리 법적 기반 확립",ic:"⚖️"},
            {y:"2004",e:"국가기록원으로 명칭 변경, 기록관리 전문화",ic:"🔄"},
            {y:"2006",e:"기록물관리 전문요원 제도 시행 — 전문인력 배치 의무화",ic:"👩‍🎓"},
            {y:"2007",e:"「대통령기록물법」 제정, 성남 최첨단 서고 완공",ic:"📦"},
            {y:"2013",e:"유네스코 세계기록유산 등재 확대 (훈민정음 등 16건)",ic:"🌏"},
            {y:"2017",e:"대통령기록관 독립 운영 체계 강화",ic:"🏛️"},
            {y:"2018",e:"경상남도기록원 개원 — 전국 최초 지방기록물관리기관",ic:"🎉"},
            {y:"2019",e:"서울기록원 개원 — 국내 최초 지방기록원 디지털 아카이브",ic:"💻"},
            {y:"2021",e:"증평기록관 디지털 주제 아카이브 오픈 — 기초지자체 혁신 모델",ic:"🏆"},
            {y:"2022",e:"증평기록관, 국가기록관리 대통령 표창 수상",ic:"🎖️"},
            {y:"2024",e:"국가기록원 AI 기반 기록관리 도입, 증평기록관 iF Design 본상",ic:"🤖"},
            {y:"2025",e:"지방기록물관리기관 설립 확대, 디지털 전환 가속화",ic:"🚀"}];

          const UNESCO=[
            {name:"훈민정음 해례본",y:1997,desc:"한글 창제 원리를 담은 세계 유일의 문자 해설서"},
            {name:"조선왕조실록",y:1997,desc:"472년간(1392-1863) 25대 왕의 역사를 기록한 세계 최장 연대기"},
            {name:"직지심체요절",y:2001,desc:"세계 최초 금속활자 인쇄본 (1377년)"},
            {name:"승정원일기",y:2001,desc:"288년간(1623-1910) 3,243책 — 세계 최대 단일 연대기록"},
            {name:"조선왕조 의궤",y:2007,desc:"국가 주요 행사를 그림과 글로 기록한 종합 보고서"},
            {name:"해인사 대장경판",y:2007,desc:"8만대장경 — 세계 최대 완본 목판 불경"},
            {name:"동의보감",y:2009,desc:"아시아 전통의학의 집대성, 25개 분야 의학백과"},
            {name:"일성록",y:2011,desc:"국왕의 일일 일정과 국정 기록 (1760-1910)"},
            {name:"5·18 민주화운동 기록물",y:2011,desc:"민주주의를 위한 시민 투쟁의 기록"},
            {name:"난중일기",y:2013,desc:"이순신 장군의 7년간 전쟁 일기 (1592-1598)"},
            {name:"새마을운동 기록물",y:2013,desc:"농촌 현대화 운동의 체계적 기록"},
            {name:"한국의 유교책판",y:2015,desc:"305개 문중 718종의 목판 기록"},
            {name:"KBS 이산가족을 찾습니다",y:2015,desc:"453시간 45분 생방송 기록"},
            {name:"조선왕실 어보와 어책",y:2017,desc:"왕실의 권위와 전통을 담은 의례 기록물"},
            {name:"국채보상운동 기록물",y:2017,desc:"1907년 국민의 자발적 국가부채 상환 기록"},
            {name:"조선통신사 기록물",y:2017,desc:"한일 양국의 평화 외교 기록 (공동 등재)"}];

          const GLOBAL_COMPARE=[
            {country:"🇺🇸 미국",inst:"NARA",holdings:"130억+ 페이지",staff:"2,700+",feat:"연방기록관리 총괄, 독립선언서 보관"},
            {country:"🇬🇧 영국",inst:"TNA",holdings:"1,100만+ 건",staff:"600+",feat:"1838년 설립, 디지털 아카이브 선도"},
            {country:"🇫🇷 프랑스",inst:"AN",holdings:"4억+ 건",staff:"500+",feat:"프랑스 혁명기록 등 중세부터 보존"},
            {country:"🇩🇪 독일",inst:"BArch",holdings:"5억+ 건",staff:"800+",feat:"연방기록원, 베를린장벽 기록 보존"},
            {country:"🇯🇵 일본",inst:"NAJ",holdings:"5,800만+ 건",staff:"200+",feat:"2001년 설립, 디지털 아카이브 확대"},
            {country:"🇰🇷 대한민국",inst:"NAK",holdings:"1억+ 건",staff:totalStaff+"명",feat:"UNESCO 16건 세계 2위, 조선왕조실록 472년"}];

          const gs={hd:{fontSize:13,fontWeight:900,letterSpacing:"-0.3px"},sub:{fontSize:9,color:T.textSub,lineHeight:1.7},accent:"#C9A96E",cardBg:"rgba(15,23,42,0.6)",border:"1px solid rgba(201,169,110,0.15)"};

          return <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{padding:20,borderRadius:16,background:"linear-gradient(135deg,rgba(15,23,42,0.95),rgba(30,41,59,0.9))",border:"1px solid rgba(201,169,110,0.3)",position:"relative",overflow:"hidden"}}>
              <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:"linear-gradient(135deg,#B8860B,#FFD700,#DAA520)"}}/>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <div>
                  <div style={{fontSize:10,color:gs.accent,fontWeight:600,letterSpacing:2,marginBottom:4}}>REPUBLIC OF KOREA · PRESIDENTIAL BRIEFING</div>
                  <div style={{fontSize:22,fontWeight:900,color:T.text,letterSpacing:"-0.5px"}}>🇰🇷 Korea Archives Management</div>
                  <div style={{fontSize:12,color:T.textSub,marginTop:4}}>대한민국 기록관리 글로벌 쇼케이스 — 630년 기록 전통의 현대적 계승</div>
                </div>
                <div style={{textAlign:"center",padding:"10px 20px",borderRadius:12,background:"rgba(201,169,110,0.08)",border:"1px solid rgba(201,169,110,0.2)"}}>
                  <div style={{fontSize:28,fontWeight:900,color:gs.accent}}>{INSTITUTIONS.length}</div>
                  <div style={{fontSize:8,color:T.textSub}}>Registered Institutions</div>
                </div>
              </div>
              <div style={{display:"flex",gap:4,marginTop:12}}>
                {[{v:"overview",l:"📊 Overview"},{v:"heritage",l:"🏛️ Heritage"},{v:"institutions",l:"🗂️ Institutions"},{v:"global",l:"🌐 Global Standing"},{v:"showcase",l:"🏆 Showcase"}].map(s=>
                  <button key={s.v} onClick={()=>setBrView(s.v)} style={{padding:"6px 14px",borderRadius:20,border:"1px solid "+(brView===s.v?"rgba(201,169,110,0.5)":"rgba(201,169,110,0.15)"),background:brView===s.v?"rgba(201,169,110,0.12)":"transparent",color:brView===s.v?"#FFD700":"#94A3B8",cursor:"pointer",fontSize:10,fontWeight:brView===s.v?700:400,letterSpacing:0.3}}>{s.l}</button>
                )}
              </div>
            </div>

            {brView==="overview" && <>
              <div style={{display:"grid",gridTemplateColumns:gc("repeat(6,1fr)"),gap:8}}>
                {[{v:INSTITUTIONS.length,l:"기관 Institutions",c:"#FFD700",ic:"🏛️"},{v:"1억+",l:"소장 Holdings",c:"#3B82F6",ic:"📦"},{v:fm(totalStaff),l:"전문인력 Staff",c:"#10B981",ic:"👥"},{v:fm(totalBudget),l:"예산 Budget(억)",c:"#F59E0B",ic:"💰"},{v:fm(totalVisitors),l:"방문자 Visitors",c:"#EC4899",ic:"🚶"},{v:"16",l:"UNESCO 기록유산",c:"#8B5CF6",ic:"🌏"}].map((n,i)=><div key={i} style={{textAlign:"center",padding:14,borderRadius:12,background:gs.cardBg,border:gs.border}}>
                  <div style={{fontSize:22,marginBottom:4}}>{n.ic}</div>
                  <div style={{fontSize:22,fontWeight:900,color:n.c}}>{n.v}</div>
                  <div style={{fontSize:7,color:T.textMuted,marginTop:2}}>{n.l}</div>
                </div>)}
              </div>
              <P ac="#C9A96E">
                <div style={{...gs.hd,color:gs.accent,marginBottom:10}}>📈 4대 핵심 역량 National Competency</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(4,1fr)"),gap:8}}>
                  {[{l:"Digitalization",v:avgDig,c:"#0EA5E9"},{l:"Preservation",v:avgPre,c:"#10B981"},{l:"Accessibility",v:avgAcc,c:"#F59E0B"},{l:"Education",v:avgEdu,c:"#8B5CF6"}].map((s,i)=>
                    <div key={i} style={{padding:12,borderRadius:10,background:s.c+"08",border:"1px solid "+s.c+"20",textAlign:"center"}}>
                      <div style={{fontSize:28,fontWeight:900,color:s.c}}>{s.v}</div>
                      <Bar v={s.v} c={s.c} ht={6} />
                      <div style={{fontSize:9,fontWeight:700,color:s.c,marginTop:6}}>{s.l}</div>
                    </div>)}
                </div>
              </P>
              <P ac="#C9A96E">
                <div style={{...gs.hd,color:gs.accent,marginBottom:10}}>🏛️ 9개 기관 유형 Institution Categories</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(3,1fr)"),gap:6}}>
                  {Object.entries(ORG_TYPES).map(([k,v])=>{const cnt=typeCounts[k]||0;return <div key={k} style={{padding:10,borderRadius:10,background:v.color+"08",border:"1px solid "+v.color+"20",display:"flex",alignItems:"center",gap:8}}>
                    <div style={{fontSize:22}}>{v.icon}</div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:9,fontWeight:700,color:v.color}}>{v.name}</div>
                      <div style={{fontSize:16,fontWeight:900,color:T.text}}>{cnt}</div>
                      <Bar v={Math.round(cnt/INSTITUTIONS.length*100)} c={v.color} ht={3} />
                    </div>
                  </div>;})}
                </div>
              </P>
              <P ac="#C9A96E">
                <div style={{...gs.hd,color:gs.accent,marginBottom:10}}>🗺️ 전국 분포 Regional Distribution</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                  {topRegions.map(([r,c],i)=><div key={r} style={{padding:"8px 14px",borderRadius:10,background:i===0?"rgba(255,215,0,0.08)":"rgba(201,169,110,0.04)",border:gs.border,textAlign:"center",minWidth:80}}>
                    <div style={{fontSize:16,fontWeight:900,color:i===0?"#FFD700":gs.accent}}>{c}</div>
                    <div style={S.f9a}>{r}</div>
                  </div>)}
                </div>
              </P>
            </>}

            {brView==="heritage" && <>
              <P ac="#C9A96E">
                <div style={{...gs.hd,color:gs.accent,marginBottom:6}}>📜 630 Years of Records Heritage</div>
                <div style={{...gs.sub,marginBottom:12}}>조선 건국(1392)부터 AI 기반 기록관리(2025)까지, 세계에서 가장 오래되고 체계적인 기록 전통.</div>
                <div style={{position:"relative",paddingLeft:20}}>
                  <div style={{position:"absolute",left:8,top:0,bottom:0,width:2,background:"linear-gradient(180deg,#FFD700,#C9A96E,#8B5CF6,#3B82F6,#10B981)",borderRadius:1}}/>
                  {HISTORY_KR.map((_hm,i)=>{const eraC=parseInt(_hm.y)<1900?"#FFD700":parseInt(_hm.y)<1970?"#F59E0B":"#3B82F6";
                    return <div key={i} style={{position:"relative",marginBottom:8,paddingLeft:14}}>
                      <div style={{position:"absolute",left:-14,top:4,width:10,height:10,borderRadius:"50%",background:eraC+"20",border:"2px solid "+eraC}}/>
                      <div style={{display:"flex",alignItems:"baseline",gap:8}}>
                        <span style={{fontSize:12,fontWeight:800,color:eraC,minWidth:36}}>{_hm.y}</span>
                        <span style={{fontSize:14,marginRight:4}}>{_hm.ic}</span>
                        <span style={{fontSize:10,color:(T.id==="light")?"#475569":T.text,lineHeight:1.5}}>{_hm.e}</span>
                      </div>
                    </div>;})}
                </div>
              </P>
              <P ac="#8B5CF6">
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                  <div><div style={{...gs.hd,color:"#C4B5FD"}}>🌏 UNESCO Memory of the World — 16건</div><div style={{fontSize:9,color:T.textMuted,marginTop:2}}>대한민국은 세계 2위(아시아 1위) 유네스코 세계기록유산 보유국</div></div>
                  <div style={{textAlign:"center",padding:"8px 16px",borderRadius:10,background:"rgba(139,92,246,0.1)",border:"1px solid rgba(139,92,246,0.2)"}}><div style={{fontSize:24,fontWeight:900,color:"#A78BFA"}}>16</div><div style={{fontSize:7,color:T.textMuted}}>World #2</div></div>
                </div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(2,1fr)"),gap:6}}>
                  {UNESCO.map((u,i)=><div key={i} style={{padding:8,borderRadius:8,background:i<4?"rgba(255,215,0,0.04)":"rgba(139,92,246,0.03)",border:i<4?"1px solid rgba(255,215,0,0.12)":"1px solid rgba(139,92,246,0.08)"}}>
                    <div style={{display:"flex",alignItems:"baseline",gap:4}}><span style={{fontSize:10,fontWeight:700,color:i<4?"#FFD700":"#C4B5FD"}}>{u.name}</span><span style={{fontSize:7,color:T.textMuted,marginLeft:"auto"}}>{u.y}</span></div>
                    <div style={{fontSize:8,color:T.textSub,marginTop:2,lineHeight:1.5}}>{u.desc}</div>
                  </div>)}
                </div>
              </P>
            </>}

            {brView==="institutions" && <>
              <P ac="#C9A96E">
                <div style={{...gs.hd,color:gs.accent,marginBottom:10}}>🏆 TOP 10 Institutions</div>
                <div style={{display:"flex",flexDirection:"column",gap:4}}>
                  {top5.map((inst,i)=>{const tp=ORG_TYPES[inst.type];const avg=Math.round((inst.digital+inst.preservation+inst.access+inst.education)/4);
                    return <div key={inst.id} onClick={()=>goInst(inst)} style={{display:"flex",alignItems:"center",gap:8,padding:10,borderRadius:10,background:i<3?"rgba(255,215,0,0.04)":gs.cardBg,border:i<3?"1px solid rgba(255,215,0,0.12)":gs.border,cursor:"pointer"}}>
                      <div style={{width:24,height:24,borderRadius:"50%",background:i===0?"#FFD700":i===1?"#C0C0C0":i===2?"#CD7F32":"#1E293B",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:900,color:i<3?"#000":"#64748B"}}>{i+1}</div>
                      <div style={{fontSize:16}}>{tp?.icon}</div>
                      <div style={{flex:1}}><div style={S.f11w}>{inst.name}</div><div style={S.f8}>{tp?.name} · {inst.region}</div></div>
                      <div style={{display:"flex",gap:4}}>{[{l:"DIG",v:inst.digital,c:"#0EA5E9"},{l:"PRE",v:inst.preservation,c:"#10B981"},{l:"ACC",v:inst.access,c:"#F59E0B"},{l:"EDU",v:inst.education,c:"#8B5CF6"}].map(s=><div key={s.l} style={{textAlign:"center",minWidth:32}}><div style={{fontSize:10,fontWeight:800,color:s.c}}>{s.v}</div><div style={{fontSize:6,color:T.textDim}}>{s.l}</div></div>)}</div>
                      <div style={{textAlign:"center",padding:"4px 10px",borderRadius:8,background:avg>=80?"#10B98112":"#F59E0B12"}}><div style={{fontSize:16,fontWeight:900,color:avg>=80?"#10B981":"#F59E0B"}}>{avg}</div></div>
                    </div>;})}
                </div>
              </P>
              <P ac="#BE185D">
                <div style={{...gs.hd,color:"#F9A8D4",marginBottom:8}}>🎪 Major Exhibitions & Events</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(2,1fr)"),gap:6}}>
                  {EVENTS.slice(0,8).map((ev,i)=>{const inst=fX(ev.inst);return <div key={i} style={{padding:8,borderRadius:8,background:"rgba(190,24,93,0.03)",border:"1px solid rgba(190,24,93,0.1)"}}>
                    <div style={{fontSize:10,fontWeight:700,color:"#F9A8D4"}}>{ev.title}</div>
                    <div style={{fontSize:8,color:T.textMuted,marginTop:2}}>{ev.start} ~ {ev.end}</div>
                    <div style={{fontSize:8,color:T.textSub}}>{inst?.name}</div>
                  </div>;})}
                </div>
              </P>
              <P ac="#0891B2">
                <div style={{...gs.hd,color:"#67E8F9",marginBottom:8}}>📰 Latest News</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(2,1fr)"),gap:6}}>
                  {NEWS.slice(0,8).map((n,i)=>{const inst=fX(n.inst);return <div key={i} style={{padding:8,borderRadius:8,background:"rgba(8,145,178,0.03)",border:"1px solid rgba(8,145,178,0.1)"}}>
                    <div style={{fontSize:10,fontWeight:600,color:(T.id==="light")?"#475569":T.text}}>{n.title}</div>
                    <div style={{fontSize:8,color:T.textMuted,marginTop:2}}>{n.date} · {inst?.name}</div>
                  </div>;})}
                </div>
              </P>
            </>}

            {brView==="global" && <>
              <P ac="#C9A96E">
                <div style={{...gs.hd,color:gs.accent,marginBottom:6}}>🌐 Global Comparison</div>
                <div style={{...gs.sub,marginBottom:10}}>대한민국은 630년 기록 전통과 UNESCO 16건(세계 2위)을 보유한 기록관리 강국입니다.</div>
                <div style={{display:"flex",flexDirection:"column",gap:6}}>
                  {GLOBAL_COMPARE.map((g,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:10,borderRadius:10,background:g.country.includes("🇰🇷")?"rgba(255,215,0,0.06)":gs.cardBg,border:g.country.includes("🇰🇷")?"1px solid rgba(255,215,0,0.2)":gs.border}}>
                    <div style={{fontSize:20,minWidth:30}}>{g.country.slice(0,2)}</div>
                    <div style={{flex:1}}><div style={{display:"flex",alignItems:"baseline",gap:6}}><span style={{fontSize:11,fontWeight:800,color:g.country.includes("🇰🇷")?"#FFD700":"#E2E8F0"}}>{g.country.slice(2)}</span><span style={{fontSize:9,color:T.textMuted}}>{g.inst}</span></div><div style={{fontSize:8,color:T.textSub,marginTop:2}}>{g.feat}</div></div>
                    <div style={{textAlign:"center",minWidth:70}}><div style={{fontSize:10,fontWeight:700,color:(T.id==="light")?"#475569":T.text}}>{g.holdings}</div><div style={{fontSize:7,color:T.textDim}}>Holdings</div></div>
                    <div style={{textAlign:"center",minWidth:50}}><div style={{fontSize:10,fontWeight:700,color:(T.id==="light")?"#475569":T.text}}>{g.staff}</div><div style={{fontSize:7,color:T.textDim}}>Staff</div></div>
                  </div>)}
                </div>
              </P>
              <P ac="#FFD700">
                <div style={{...gs.hd,color:"#FFD700",marginBottom:8}}>🏅 Korea's Strengths</div>
                <div style={{display:"grid",gridTemplateColumns:gc("repeat(3,1fr)"),gap:8}}>
                  {[{ic:"📜",t:"630년 기록 전통",d:"조선 사고 제도부터 이어진 세계 최장 기록 보존 전통"},{ic:"🌏",t:"UNESCO 16건",d:"훈민정음, 조선왕조실록, 직지심체요절 등 세계 2위"},{ic:"📖",t:"조선왕조실록 472년",d:"세계에서 가장 오래 이어진 단일 왕조 연대기"},{ic:"📚",t:"승정원일기 3,243책",d:"288년 세계 최대 규모 단일 연대기록물"},{ic:"⚖️",t:"체계적 법·제도",d:"공공기록물법, 전문요원 제도 등 선진 법적 기반"},{ic:"💻",t:"디지털 혁신",d:"전자기록관리시스템, AI 기반 기록분류"},{ic:"🏛️",t:"전국 인프라",d:"144개 기관의 전국적 기록관리 네트워크"},{ic:"🎓",t:"전문인력 양성",d:"15개 대학원, 기록물관리 전문요원 국가자격"},{ic:"🏆",t:"혁신 사례",d:"증평 iF Design, 서울기록원 디지털 아카이브"}].map((s,i)=><div key={i} style={{padding:10,borderRadius:10,background:"rgba(255,215,0,0.03)",border:"1px solid rgba(255,215,0,0.1)"}}>
                    <div style={{fontSize:20,marginBottom:4}}>{s.ic}</div>
                    <div style={{fontSize:10,fontWeight:700,color:"#FFD700",marginBottom:3}}>{s.t}</div>
                    <div style={{fontSize:8,color:T.textSub,lineHeight:1.6}}>{s.d}</div>
                  </div>)}
                </div>
              </P>
            </>}

            {brView==="showcase" && <>
              <P ac="#FFD700"><div style={{...gs.hd,color:"#FFD700",marginBottom:6}}>🏆 Innovation Showcase</div><div style={{...gs.sub}}>대한민국 기록관리 분야의 세계적 혁신 사례</div></P>
              {[
                {name:"증평기록관 디지털 주제 아카이브",ic:"🏆",c:"#F59E0B",region:"충북 증평",awards:["2024 iF Design 본상","2022 대통령 표창","2021 IDEA 본상"],desc:"인구 3.5만 소규모 군에서 세계적 수준의 디지털 아카이브를 구축. 드론 촬영 경관기록, 시민 기록 수집전,...",url:"https://jparchives.kr"},
                {name:"서울기록원",ic:"🏙️",c:"#3B82F6",region:"서울",awards:["국내 최초 지방기록물관리기관","디지털 아카이브 선도"],desc:"2019년 개원. 컬렉션 기반 기록탐색, 전거레코드, 리서치 가이드 등 학술적으로 우수한 디지털 아카이브. ...",url:"https://archives.seoul.go.kr"},
                {name:"경상남도기록원",ic:"🏔️",c:"#059669",region:"경남 창원",awards:["전국 최초 지방기록물관리기관(2018)","전자기록 유통체계 최초 구축"],desc:"영구기록관리시스템(GNAMS) 선도적 구축, 찾아가는 진로·교육특강 등 지역밀착형 프로그램.",url:"https://archives.gyeongnam.go.kr"},
                {name:"국가기록원",ic:"🇰🇷",c:"#DC2626",region:"대전·성남·부산",awards:["서고 124개, 서가길이 347.5km","기록관리 정책 총괄"],desc:"1969년 설립. 조선총독부 기록물부터 현대 행정기록까지 1억+ 건 보유. 3개 권역별 보존시설과 AI 기반 기록관리 도입.",url:"https://www.archives.go.kr"},
                {name:"국회기록보존소",ic:"🏛️",c:"#7C3AED",region:"서울 여의도",awards:["대한민국 의정사 핵심 사료","임시의정원 기록물"],desc:"국회 의정활동 기록 보존. 임시의정원 기록물, 독립선언서 등 역사적 가치가 매우 높은 기록물 소장.",url:"https://archives.nanet.go.kr"}].map((s,i)=><P key={i} ac={s.c}>
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                  <div style={{fontSize:28}}>{s.ic}</div>
                  <div style={{flex:1}}><div style={{fontSize:14,fontWeight:800,color:T.text}}>{s.name}</div><div style={{fontSize:9,color:T.textMuted}}>{s.region}</div></div>
                  <a href={s.url} target="_blank" rel="noopener" style={{fontSize:8,padding:"4px 12px",borderRadius:8,background:s.c+"15",color:s.c,textDecoration:"none",border:"1px solid "+s.c+"30"}}>🔗 Visit</a>
                </div>
                <div style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:8}}>{s.awards.map((a,j)=><span key={j} style={{fontSize:8,padding:"3px 8px",borderRadius:6,background:"rgba(255,215,0,0.06)",color:"#FFD700",border:"1px solid rgba(255,215,0,0.15)"}}>🏅 {a}</span>)}</div>
                <div style={{fontSize:9,color:T.textSub,lineHeight:1.7}}>{s.desc}</div>
              </P>)}
              <div style={{padding:20,borderRadius:16,background:"linear-gradient(135deg,rgba(255,215,0,0.05),rgba(201,169,110,0.03))",border:"1px solid rgba(201,169,110,0.2)",textAlign:"center"}}>
                <div style={{fontSize:9,color:gs.accent,letterSpacing:2,marginBottom:8}}>A MESSAGE FROM KOREA</div>
                <div style={{fontSize:14,fontWeight:800,color:T.text,lineHeight:1.8,maxWidth:600,margin:"0 auto"}}>"기록은 과거를 기억하고, 현재를 설명하며, 미래를 준비하는 가장 확실한 방법입니다."</div>
                <div style={{fontSize:10,color:T.textSub,marginTop:6}}>"Records are the most reliable way to remember the past, explain the present, and prepare for the future."</div>
                <div style={{fontSize:10,color:gs.accent,marginTop:10,fontWeight:600}}>🇰🇷 Republic of Korea — 630 Years of Records Heritage</div>
              </div>
            </>}

            <P ac="#059669"><div style={{fontSize:10,fontWeight:700,color:"#6EE7B7",marginBottom:4}}>🔗 관련 메뉴</div>
              <div style={S.wrap}>
                {[{ic:"📊",lb:"총괄현황",t:"dashboard"},{ic:"📜",lb:"발전사",t:"rmHistory"},{ic:"🌏",lb:"기록관리란",t:"intro"},{ic:"🎬",lb:"콘텐츠 스튜디오",t:"studio"},{ic:"📈",lb:"통계분석",t:"stats"}].map((q,i)=><span key={i} onClick={()=>setTab(q.t)} style={{fontSize:8,padding:"3px 8px",borderRadius:6,background:"rgba(5,150,105,0.08)",border:"1px solid rgba(5,150,105,0.15)",color:"#6EE7B7",cursor:"pointer"}}>{q.ic} {q.lb}</span>)}
              </div>
            </P>

            <AIQ webSearch={true} title="AI 글로벌 분석" placeholder="예: 한국과 일본의 기록관리 체계 차이는?" systemPrompt="국제 기록관리 비교분석 전문가입니다. 주요국의 기록관리 체계 차이를 3~5문장으로 분석하세요." contextFn={()=>"한국 "+INSTITUTIONS.length+"개 기관, 국가기록원 중심 체계"}/>
            <NavLinks current="briefing" />
          </div>;
        })()}

      </main>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1E293B; border-radius: 2px; }
        button, select, input { font-family: 'Noto Sans KR', sans-serif; }
        button:hover { opacity: 0.92; }
        [data-card] { transition: transform 0.15s, box-shadow 0.15s; }
        [data-card]:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.4); }
        [data-click] { transition: background 0.15s; cursor: pointer; }
        [data-click]:hover { background: rgba(59,130,246,0.06) !important; }
        input:focus, select:focus { border-color: rgba(59,130,246,0.5) !important; outline: none; }
        input::placeholder { color: #1E293B; }
        select option { background: #0F172A; color: #E2E8F0; }
      `}</style>
      {modal && <div role="dialog" aria-modal="true" aria-label="AI 결과" onClick={()=>setModal(null)} style={{position:"fixed",top:0,left:0,right:0,bottom:0,background:"rgba(0,0,0,0.7)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9999}}>
        <div onClick={e=>e.stopPropagation()} style={{background:(T.id==="light")?"#E2E8F0":T.scrollThumb,border:"1px solid rgba(139,92,246,0.3)",borderRadius:16,padding:24,maxWidth:500,maxHeight:"70vh",overflow:"auto",boxShadow:"0 20px 60px rgba(0,0,0,0.5)"}}>
          <div style={{fontSize:11,color:T.text,whiteSpace:"pre-wrap",lineHeight:1.7}}>{modal}</div>
          <button onClick={()=>setModal(null)} style={{marginTop:12,padding:"6px 20px",borderRadius:8,border:"none",background:"linear-gradient(135deg,#7C3AED,#3B82F6)",color:"#fff",fontSize:10,cursor:"pointer",display:"block",marginLeft:"auto"}}>닫기</button>
        </div>
      </div>}
    </div>
  );
}
