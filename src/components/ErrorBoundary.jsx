import React from "react";

/** 앱 전역 에러 경계 — 화이트스크린 대신 복구 UI 제공 */
export default class ErrorBoundary extends React.Component {
  constructor(props){ super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error){ return { error }; }
  componentDidCatch(error, info){ console.error("[KAMP ErrorBoundary]", error, info); }
  render(){
    if (!this.state.error) return this.props.children;
    return (
      <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"#070B14",color:"#E2E8F0",fontFamily:"'Noto Sans KR',sans-serif",padding:24,textAlign:"center"}}>
        <div style={{fontSize:52,marginBottom:16}}>🏛️</div>
        <h1 style={{fontSize:22,fontWeight:800,marginBottom:8,color:"#FCA5A5"}}>일시적인 오류가 발생했습니다</h1>
        <p style={{fontSize:13,color:"#94A3B8",marginBottom:20,lineHeight:1.7}}>
          불편을 드려 죄송합니다. 아래 버튼으로 다시 시도하거나,<br/>
          문제가 계속되면 GitHub 이슈로 알려주세요.
        </p>
        <div style={{display:"flex",gap:10}}>
          <button onClick={()=>location.reload()} style={{padding:"10px 22px",borderRadius:10,border:"none",background:"linear-gradient(135deg,#7C3AED,#3B82F6)",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer"}}>↺ 새로고침</button>
          <button onClick={()=>{try{Object.keys(localStorage).filter(k=>k.startsWith("kamp3:")).forEach(k=>localStorage.removeItem(k));}catch(e){/* nextsast:ignore KR-GOV-KISA-4-03-EXCEPT-001 — localStorage 정리 실패만 무시 — 이어서 location.reload() 로 재시작 */} location.reload();}} style={{padding:"10px 22px",borderRadius:10,border:"1px solid #334155",background:"transparent",color:"#94A3B8",fontSize:13,fontWeight:600,cursor:"pointer"}}>데이터 초기화 후 재시작</button>
        </div>
        <pre style={{marginTop:24,fontSize:10,color:"#475569",maxWidth:640,overflow:"auto",whiteSpace:"pre-wrap"}}>{String(this.state.error).slice(0,300)}</pre>
      </div>
    );
  }
}
