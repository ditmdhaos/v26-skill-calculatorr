
const DEFAULT_DATA = JSON.parse(JSON.stringify(window.SKILL_DATA));
let db = JSON.parse(localStorage.getItem("v26SkillData") || JSON.stringify(DEFAULT_DATA));
let type = "batter";
let imageFile = null;

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const levels = [5,6,7,8,9,10];

function normalize(s){
  return (s||"").replace(/\s+/g,"").replace(/[★☆]/g,"").replace(/[()\/~+\-]/g,"").toLowerCase();
}
function levenshtein(a,b){
  a=normalize(a); b=normalize(b);
  const dp=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
  for(let i=0;i<=a.length;i++)dp[i][0]=i;
  for(let j=0;j<=b.length;j++)dp[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)
    dp[i][j]=Math.min(dp[i-1][j]+1,dp[i][j-1]+1,dp[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  return dp[a.length][b.length];
}
function baseName(name){ return name.split("(")[0].replace(/[★☆]/g,"").trim(); }

function contextScore(name){
  let s=0;
  const card=$("#cardType").value, hand=$("#handedness").value, role=$("#role").value, extra=$("#extra").value;
  if(hand && name.includes(hand)) s+=5;
  if(role && name.includes(role)) s+=4;
  if(extra && name.includes(extra)) s+=4;
  if(card==="impact" && name.includes("임팩")) s+=5;
  if(card==="golden" && name.includes("골글")) s+=5;
  if((card==="signature"||card==="allstar") && name.includes("시그/올스타")) s+=5;
  if(card==="national" && name.includes("국대")) s+=5;
  return s;
}

function optionsFor(query=""){
  const rows=db[type];
  if(!query) return rows;
  const qbase=baseName(query);
  return rows.map(r=>({
    ...r,
    _rank: (baseName(r.name)===qbase?30:0) + contextScore(r.name) - levenshtein(r.name,query)
  })).sort((a,b)=>b._rank-a._rank);
}

function addSkillRow(skillName="", level=10){
  const row=document.createElement("div");
  row.className="skill-row";
  const select=document.createElement("select");
  select.className="skill-select";
  const levelSel=document.createElement("select"); levelSel.className="level-select";
  const score=document.createElement("div"); score.className="scorebox";
  const remove=document.createElement("button"); remove.className="remove"; remove.textContent="×";
  row.append(select,levelSel,score,remove);
  $("#skillRows").append(row);

  function fillOptions(preferred){
    const sorted=[...db[type]].sort((a,b)=>a.name.localeCompare(b.name,"ko"));
    select.innerHTML='<option value="">스킬 선택</option>'+sorted.map(r=>`<option value="${escapeHtml(r.name)}">${escapeHtml(r.name)}</option>`).join("");
    if(preferred && db[type].some(r=>r.name===preferred)) select.value=preferred;
  }
  fillOptions(skillName);
  levelSel.innerHTML=levels.map(l=>`<option value="${l}">Lv.${l}</option>`).join("");
  levelSel.value=String(level);
  const update=()=>{score.textContent=getScore(select.value,+levelSel.value);calcTotal()};
  select.addEventListener("change",update); levelSel.addEventListener("change",update);
  remove.addEventListener("click",()=>{row.remove();calcTotal()});
  update();
  return row;
}

function escapeHtml(s){return s.replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]))}
function getScore(name,lv){
  const r=db[type].find(x=>x.name===name);
  const v=r?.scores?.[String(lv)];
  return typeof v==="number" ? v.toFixed(2) : "—";
}
function calcTotal(){
  let t=0;
  $$(".skill-row").forEach(r=>{
    const n=r.querySelector(".skill-select").value, lv=+r.querySelector(".level-select").value;
    const item=db[type].find(x=>x.name===n); const v=item?.scores?.[String(lv)];
    if(typeof v==="number") t+=v;
    r.querySelector(".scorebox").textContent=typeof v==="number"?v.toFixed(2):"—";
  });
  $("#total").textContent=t.toFixed(2);
}

function resetRows(){ $("#skillRows").innerHTML=""; addSkillRow(); addSkillRow(); addSkillRow(); }
resetRows();

$("#addSkill").onclick=()=>addSkillRow();
$$("#typeTabs button").forEach(btn=>btn.onclick=()=>{
  type=btn.dataset.type; $$("#typeTabs button").forEach(b=>b.classList.toggle("active",b===btn));
  configureFilters(); resetRows(); renderEditor();
});
function configureFilters(){
  if(type==="batter"){
    $("#handLabel").firstChild.textContent="타격 타입";
    $("#handedness").innerHTML='<option value="">선택 안 함</option><option>좌타</option><option>우타</option><option>양타</option>';
    $("#roleLabel").firstChild.textContent="타순/배치";
    $("#role").innerHTML='<option value="">선택 안 함</option><option value="타순배치">타순 배치</option><option value="타순배치X">타순 미배치</option><option value="타순0">조건 0</option>';
    $("#extraLabel").firstChild.textContent="주루";
    $("#extra").innerHTML='<option value="">선택 안 함</option><option value="129이하">129 이하</option><option value="130~141">130~141</option><option value="142+">142 이상</option>';
  } else {
    $("#handLabel").firstChild.textContent="투구 타입";
    $("#handedness").innerHTML='<option value="">선택 안 함</option><option value="좌투">좌투</option><option value="우투">우투</option>';
    $("#roleLabel").firstChild.textContent="보직";
    $("#role").innerHTML='<option value="">선택 안 함</option><option>선발</option><option>중계</option><option>불펜</option><option>추격조</option><option>롱릴리프</option><option>필승조</option><option>셋업1</option><option>셋업2</option><option>마무리</option>';
    $("#extraLabel").firstChild.textContent="철완 구간";
    $("#extra").innerHTML='<option value="">선택 안 함</option><option value="100116">100~116</option><option value="117119">117~119</option><option value="120133">120~133</option><option value="134139">134~139</option><option value="140149">140~149</option>';
  }
}
configureFilters();

["cardType","handedness","role","extra"].forEach(id=>$("#"+id).addEventListener("change",()=>{}));

$("#imageInput").addEventListener("change",e=>loadImage(e.target.files[0]));
const dz=$("#dropzone");
["dragenter","dragover"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add("drag")}));
["dragleave","drop"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove("drag")}));
dz.addEventListener("drop",e=>loadImage(e.dataTransfer.files[0]));
function loadImage(file){
  if(!file) return; imageFile=file;
  $("#preview").src=URL.createObjectURL(file); $("#preview").classList.remove("hidden");
  $("#analyzeBtn").disabled=false; $("#ocrStatus").textContent="이미지 준비됨";
}

$("#showOcrBtn").onclick=()=>$("#ocrText").classList.toggle("hidden");

// ---------- V2 OCR: 작은 한글 스킬명에 맞춘 정밀 인식 ----------
async function fileToCanvas(file, crop=null, mode="contrast"){
  const bitmap = await createImageBitmap(file);
  const sx = crop ? Math.round(bitmap.width * crop.x) : 0;
  const sy = crop ? Math.round(bitmap.height * crop.y) : 0;
  const sw = crop ? Math.round(bitmap.width * crop.w) : bitmap.width;
  const sh = crop ? Math.round(bitmap.height * crop.h) : bitmap.height;

  // 작은 스킬 텍스트를 OCR이 읽기 쉽게 확대. 너무 커져 모바일 메모리를 잡아먹지 않게 제한.
  const targetW = Math.min(1900, Math.max(1100, sw * 2.6));
  const scale = targetW / sw;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(sw * scale);
  canvas.height = Math.round(sh * scale);
  const ctx = canvas.getContext("2d", {willReadFrequently:true});
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

  const img = ctx.getImageData(0,0,canvas.width,canvas.height);
  const d = img.data;
  for(let i=0;i<d.length;i+=4){
    const g = Math.round(d[i]*0.299 + d[i+1]*0.587 + d[i+2]*0.114);
    let v;
    if(mode==="binary"){
      // 흰 카드 위의 어두운 한글을 강하게 분리
      v = g > 170 ? 255 : 0;
    } else {
      // 회색조 + 대비 강화
      v = Math.max(0, Math.min(255, Math.round((g-128)*1.9+128)));
    }
    d[i]=d[i+1]=d[i+2]=v;
  }
  ctx.putImageData(img,0,0);
  return canvas;
}

function uniqueBaseNames(){
  return [...new Set(db[type].map(x=>baseName(x.name)))];
}

function cleanOCRLine(s){
  return (s||"")
    .replace(/[|_[\]{}<>·•:;'",.?!]/g," ")
    .replace(/\s+/g," ")
    .trim();
}

function charSimilarity(a,b){
  a=normalize(a); b=normalize(b);
  if(!a || !b) return 0;
  if(a.includes(b) || b.includes(a)) return Math.min(a.length,b.length)/Math.max(a.length,b.length) + .18;
  const dist=levenshtein(a,b);
  return Math.max(0,1-dist/Math.max(a.length,b.length));
}

// OCR 한 줄 안에 다른 글자가 섞여 있어도 실제 스킬명 부분을 찾아 비교
function bestLineSimilarity(line, skill){
  const a=normalize(line), b=normalize(skill);
  if(!a || !b) return 0;
  if(a.includes(b)) return 1;
  let best=charSimilarity(a,b);
  const minLen=Math.max(1,b.length-2), maxLen=Math.min(a.length,b.length+3);
  for(let len=minLen;len<=maxLen;len++){
    for(let i=0;i+len<=a.length;i++){
      best=Math.max(best,charSimilarity(a.slice(i,i+len),b));
    }
  }
  return best;
}

function resolveVariant(base){
  const variants=db[type].filter(x=>baseName(x.name)===base);
  if(!variants.length) return null;
  if(variants.length===1) return variants[0].name;

  // 중요한 점: '어떤 스킬인지'를 정한 뒤에만 카드/보직/좌우타 조건을 사용한다.
  // 따라서 순위경쟁을 패기로 바꾸는 식의 오인식을 막는다.
  const ranked=variants.map((x,i)=>({name:x.name,score:contextScore(x.name),i}))
    .sort((a,b)=>b.score-a.score || a.i-b.i);
  return ranked[0].name;
}

function findSkillCandidates(text){
  const lines=text.split(/\n/).map(cleanOCRLine).filter(Boolean);
  const bases=uniqueBaseNames();
  const hits=[];

  lines.forEach((line,lineIndex)=>{
    // 레벨 숫자는 비교에서 제거하되 한글 이름은 유지
    const nameLine=line.replace(/(?:lv\.?|레벨)?\s*(10|[5-9])\b/ig," ").replace(/[0-9]/g," ").trim();
    if(!nameLine) return;

    let best=null;
    for(const base of bases){
      const sim=bestLineSimilarity(nameLine,base);
      if(!best || sim>best.sim) best={base,sim};
    }
    if(!best) return;

    const n=normalize(best.base).length;
    // 2~3글자 스킬은 오인식 위험이 높아 더 엄격하게
    const threshold = n<=3 ? .82 : n===4 ? .61 : .57;
    if(best.sim>=threshold){
      hits.push({base:best.base,sim:best.sim,lineIndex,line});
    }
  });

  // 같은 스킬이 여러 OCR 패스에서 잡혀도 최고 신뢰도 하나만 사용
  const map=new Map();
  for(const h of hits){
    if(!map.has(h.base) || map.get(h.base).sim<h.sim) map.set(h.base,h);
  }
  return {lines,hits:[...map.values()].sort((a,b)=>a.lineIndex-b.lineIndex)};
}

function levelsFromText(text){
  const lines=text.split(/\n/).map(cleanOCRLine).filter(Boolean);
  const vals=[];
  lines.forEach((line,i)=>{
    // 독립적으로 보이는 5~10만 레벨 후보로 사용
    const matches=[...line.matchAll(/(?:^|[^0-9])(10|[5-9])(?:[^0-9]|$)/g)];
    matches.forEach(m=>vals.push({level:+m[1],lineIndex:i}));
  });
  return vals;
}

function mergeOCRTexts(texts){
  // 이름 후보는 모든 OCR 패스에서 합치고, 레벨 숫자도 모음
  const baseMap=new Map();
  const levelLists=[];
  texts.forEach((text,pass)=>{
    const r=findSkillCandidates(text);
    r.hits.forEach(h=>{
      const k=h.base;
      const enriched={...h,pass};
      if(!baseMap.has(k) || baseMap.get(k).sim<h.sim) baseMap.set(k,enriched);
    });
    levelLists.push(levelsFromText(text));
  });

  const skills=[...baseMap.values()]
    .sort((a,b)=>a.pass-b.pass || a.lineIndex-b.lineIndex)
    .slice(0,6);

  // 가장 스킬 수와 비슷한 OCR 패스의 레벨 목록을 우선 사용
  let levelsBest=[];
  for(const list of levelLists){
    if(!levelsBest.length || Math.abs(list.length-skills.length)<Math.abs(levelsBest.length-skills.length)){
      levelsBest=list;
    }
  }

  // 스킬 3개 / 레벨 3개처럼 개수가 맞으면 화면 순서대로 연결
  const result=[];
  if(skills.length && levelsBest.length>=skills.length && levelsBest.length<=skills.length+2){
    const chosen=levelsBest.slice(0,skills.length);
    skills.forEach((s,i)=>result.push({
      base:s.base,
      name:resolveVariant(s.base),
      level:chosen[i]?.level || 10,
      confidence:s.sim
    }));
  } else {
    // 같은 줄 또는 가까운 줄의 레벨을 찾음
    const primaryLevels=levelLists[0]||[];
    skills.forEach(s=>{
      let near=[...primaryLevels].sort((a,b)=>Math.abs(a.lineIndex-s.lineIndex)-Math.abs(b.lineIndex-s.lineIndex))[0];
      result.push({
        base:s.base,
        name:resolveVariant(s.base),
        level:near?.level || 10,
        confidence:s.sim
      });
    });
  }

  // 중복 제거
  const used=new Set();
  return result.filter(x=>{
    if(!x.name || used.has(x.base)) return false;
    used.add(x.base); return true;
  });
}

$("#analyzeBtn").onclick=async()=>{
  if(!imageFile) return;
  const btn=$("#analyzeBtn");
  btn.disabled=true;
  $("#ocrStatus").textContent="정밀 OCR 준비 중";

  let worker=null;
  try{
    worker=await Tesseract.createWorker("kor+eng", 1, {
      logger:m=>{
        if(m.status==="recognizing text"){
          $("#ocrStatus").textContent=`이미지 분석 중 ${Math.round((m.progress||0)*100)}%`;
        } else if(m.status){
          $("#ocrStatus").textContent="OCR 준비 중";
        }
      }
    });

    if(worker.setParameters){
      await worker.setParameters({
        tessedit_pageseg_mode: "11",
        preserve_interword_spaces: "1"
      });
    }

    // 1) 전체 이미지 대비 강화
    $("#ocrStatus").textContent="1/3 전체 화면 분석";
    const full=await fileToCanvas(imageFile,null,"contrast");
    const r1=await worker.recognize(full);

    // 2) 게임의 스킬 카드가 주로 위치하는 중앙 영역 확대
    $("#ocrStatus").textContent="2/3 스킬 영역 확대 분석";
    const center=await fileToCanvas(imageFile,{x:.18,y:.12,w:.64,h:.76},"contrast");
    const r2=await worker.recognize(center);

    // 3) 흰 배경/검은 글자 이진화 버전
    $("#ocrStatus").textContent="3/3 글자 강조 분석";
    const binary=await fileToCanvas(imageFile,{x:.18,y:.12,w:.64,h:.76},"binary");
    const r3=await worker.recognize(binary);

    const texts=[r1.data.text||"",r2.data.text||"",r3.data.text||""];
    $("#ocrText").value=texts.map((t,i)=>`===== OCR ${i+1} =====\n${t}`).join("\n\n");

    const found=mergeOCRTexts(texts);

    if(found.length){
      $("#skillRows").innerHTML="";
      found.slice(0,6).forEach(f=>addSkillRow(f.name,f.level));
      calcTotal();
      const uncertain=found.filter(f=>f.confidence<.72).length;
      $("#ocrStatus").textContent=`${found.length}개 스킬 감지${uncertain?` · ${uncertain}개 확인 필요`:""}`;
      if(uncertain){
        alert("일부 스킬명의 OCR 신뢰도가 낮습니다. 아래 스킬명과 레벨을 한 번 확인해 주세요.");
      }
    } else {
      $("#ocrStatus").textContent="자동 인식 실패";
      alert("스킬명을 자동으로 찾지 못했습니다. OCR 원문 보기 또는 수동 선택을 사용해 주세요.");
    }
  }catch(e){
    console.error(e);
    $("#ocrStatus").textContent="OCR 오류";
    alert("OCR 처리 중 오류가 발생했습니다. 인터넷 연결 상태를 확인한 뒤 다시 시도해 주세요.");
  }finally{
    if(worker) try{await worker.terminate()}catch{}
    btn.disabled=false;
  }
};

function saveDB(){localStorage.setItem("v26SkillData",JSON.stringify(db))}
function renderEditor(){
  const box=$("#dataEditor"); box.innerHTML="";
  const table=document.createElement("table"); table.className="editor-table";
  table.innerHTML="<thead><tr><th>스킬</th>"+levels.map(l=>`<th>${l}</th>`).join("")+"</tr></thead>";
  const body=document.createElement("tbody");
  db[type].forEach((item,idx)=>{
    const tr=document.createElement("tr");
    tr.innerHTML=`<td>${escapeHtml(item.name)}</td>`+levels.map(l=>`<td><input data-idx="${idx}" data-lv="${l}" value="${item.scores[l]??""}"></td>`).join("");
    body.appendChild(tr);
  });
  table.appendChild(body); box.appendChild(table);
  box.querySelectorAll("input").forEach(inp=>inp.addEventListener("change",e=>{
    const i=+e.target.dataset.idx,lv=e.target.dataset.lv,v=e.target.value.trim();
    db[type][i].scores[lv]=v===""?null:Number(v); saveDB(); calcTotal();
  }));
}
renderEditor();

$("#exportData").onclick=()=>{
  const blob=new Blob([JSON.stringify(db,null,2)],{type:"application/json"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="v26-skill-data.json"; a.click();
};
$("#importData").addEventListener("change",async e=>{
  const f=e.target.files[0]; if(!f)return;
  try{const imported=JSON.parse(await f.text()); if(!imported.batter||!imported.pitcher)throw Error(); db=imported;saveDB();resetRows();renderEditor();alert("점수표를 불러왔습니다.");}
  catch{alert("올바른 데이터 파일이 아닙니다.");}
});
$("#resetData").onclick=()=>{
  if(!confirm("수정한 점수표를 모두 기본값으로 되돌릴까요?"))return;
  db=JSON.parse(JSON.stringify(DEFAULT_DATA)); saveDB();resetRows();renderEditor();
};
