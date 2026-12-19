/* 모든 페이지가 함께 쓰는 동작. 각 묶음은 그 페이지에 해당 요소가 있을 때만 실행 */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];

/* 원문: 이 PC에서 열면 폴더의 PDF, 웹에서는 교육청이 안내한 공식 전자책(쪽수 같음) */
const LOCAL=location.protocol==='file:';
const PDF=encodeURIComponent('AI·에듀테크_가이드라인.pdf'),BOOK='https://onlinebooks.co.kr/books/zekp/';
const source=n=>LOCAL?PDF+(n?`#page=${n}`:''):BOOK+(n?`#p=${n}`:'');
const pg=n=>`<a class="p" data-p="${n}">${n}쪽</a>`;
const link=()=>{
  $$('a.p[data-p]').forEach(a=>{a.href=source(a.dataset.p);a.target='_blank';a.rel='noopener';a.setAttribute('aria-label',`가이드라인 ${a.dataset.p}쪽 열기`)});
  $$('a[data-pdf]').forEach(a=>{a.href=source();a.target='_blank';a.rel='noopener'});
};

/* 동작: 220ms ease-out, 움직임 줄이기 설정이면 생략 */
const still=matchMedia('(prefers-reduced-motion: reduce)');
const enter=(el,y=0)=>{if(!still.matches&&el.animate)el.animate([{opacity:0,transform:`translateY(${y}px)`},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'})};
const slide=(ind,to,anim)=>{
  if(!anim)ind.style.transition='none';
  ind.style.width=to.offsetWidth+'px';ind.style.height=to.offsetHeight+'px';
  ind.style.transform=`translate(${to.offsetLeft}px,${to.offsetTop}px)`;
  if(!anim){ind.offsetWidth;ind.style.transition=''}
};

/* 홈: AI 도구를 교실까지 미는 복도. 값 0~60, 10마다 문 하나. 빨간 문은 해당하면 필수 */
if($('#hall')){
  const gates=[
   ['진단','수업 목표에 맞나요?','사전 단계, 권장',27],
   ['후보','교원의 의견을 모았나요?','1단계',28],
   ['기준','개인정보 필수 기준 5가지를 갖췄나요?','2단계, 개인정보를 다루면 필수',28,1],
   ['심의','학교운영위원회 심의를 거쳤나요?','3단계, 심의 대상이면 필수',29,1],
   ['동의','보호자나 학생 본인의 동의를 받았나요?','4단계, 개인정보를 다루면 필수',29,1]
  ];
  const ends=[['AI 도구를 교실까지 밀어 보세요.','문마다 확인할 질문이 나옵니다.'],['도구마다 거칠 문이 다릅니다.','내 도구에 해당하는 절차를 찾아보세요.']];
  const hall=$('#hall'),push=$('#push');
  let geo,stop=0;
  const move=()=>{
    const v=push.value/10,{s,lift,reach,tool,room,doors,cells,names}=geo;
    const open=doors.map((_,i)=>Math.min(1,Math.max(0,(v-(i+1-reach-.25))/.25))),passed=open.filter(o=>o>.5).length,now=v>5.6?6:passed;
    tool.style.transform=`translateX(${s*v}px)`;
    doors.forEach((d,i)=>d.style.transform=`translateY(${-lift*open[i]}px)`);
    cells.forEach((c,i)=>c.classList.toggle('on',i<=passed));
    room.classList.toggle('on',passed===5);
    names.forEach((n,i)=>n.classList.toggle('on',i<passed));
    const g=gates[now-1],[ask,sub]=g?[g[1],`${g[2]} ${pg(g[3])}`]:ends[now?1:0];
    push.setAttribute('aria-valuetext',g?`${g[0]}: ${g[1]} ${g[2]}`:now?`교실 도착. ${ask}`:'출발 전');
    if(now===stop)return;
    stop=now;
    $('#now').innerHTML=`<p class="ask">${ask}</p><p>${sub}</p>`;
    $('#ans').textContent=now===6?'확인하고 쓰세요.':'써도 될까요?';
    link();enter($('#now'),8);
  };
  const lay=()=>{
    const svg=hall.querySelector('svg'),w=hall.clientWidth||600,h=hall.clientHeight||240,small=w<560;
    const floor=h-36,tw=small?46:Math.round(Math.min(120,w*.12,floor*.5)),dw=small?8:12,s=(w-20-tw)/6,x=[0,1,2,3,4,5,6].map(i=>10+tw/2+s*i),edge=[0,...x.slice(1,6),w];
    const bx=x[5]+dw/2+(small?8:16),bw=w-bx-(small?8:16),by=small?10:16,bh=Math.min(small?42:76,(floor-tw-10)*.72);
    push.style.setProperty('--tw',tw+'px');
    svg.innerHTML=`<clipPath id="hallClip"><rect width="${w}" height="${floor}" rx="14"/></clipPath><g clip-path="url(#hallClip)">`+
      edge.slice(0,6).map((e,i)=>`<rect class="cell" x="${e-.5}" width="${edge[i+1]-e+1}" height="${floor}"/>`).join('')+
      `<g class="room"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="8"/><text x="${bx+bw/2}" y="${by+bh/2+(small?6:9)}" text-anchor="middle" font-size="${small?16:25}" font-weight="800" fill="#fff">교실</text></g>`+
      gates.map((g,i)=>`<rect class="door" x="${x[i+1]-dw/2}" y="-3" width="${dw}" height="${floor+6}" fill="${g[4]?'var(--red)':'#8A6642'}" stroke="#fff" stroke-width="2"/>`).join('')+`</g>`+
      gates.map((g,i)=>`<text class="name" x="${x[i+1]}" y="${h-7}" text-anchor="middle" font-size="${small?16:19}">${g[0]}</text>`).join('')+
      (small?'':`<path class="hint" d="M${10+tw+22} ${floor-10-tw/2-8}l8 8l-8 8m12 -16l8 8l-8 8" fill="none" stroke="var(--sky)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`)+
      `<g class="tool"><g class="nudge"><rect class="ring" x="5" y="${floor-15-tw}" width="${tw+10}" height="${tw+10}" rx="18" fill="none" stroke="none" stroke-width="4"/><rect x="10" y="${floor-10-tw}" width="${tw}" height="${tw}" rx="14" fill="var(--sky)"/><text x="${10+tw/2}" y="${floor-10-tw/2+tw*.15}" text-anchor="middle" font-size="${tw*.43}" font-weight="800" fill="#fff">AI</text></g></g>`;
    const all=c=>[...svg.querySelectorAll(c)];
    geo={s,lift:floor-12,reach:(tw/2+dw/2)/s,tool:all('.tool')[0],room:all('.room')[0],doors:all('.door'),cells:all('.cell'),names:all('.name')};
    move();
  };
  const to=v=>{hall.classList.add('used');hall.classList.remove('drag');push.value=v;move()};
  push.addEventListener('input',()=>{hall.classList.add('used');move()});
  push.addEventListener('pointermove',e=>{if(e.buttons)hall.classList.add('drag')});
  ['pointerup','pointercancel','blur'].forEach(t=>push.addEventListener(t,()=>hall.classList.remove('drag')));
  push.addEventListener('change',()=>to(Math.round(push.value/10)*10));
  push.addEventListener('keydown',e=>{
    const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];
    if(d){e.preventDefault();to((Math.round(push.value/10)+d)*10)}
  });
  lay();
  const hallRo=new ResizeObserver(lay);hallRo.observe(hall);
}

/* 도입 절차: a 개인정보 있음, b 교과 콘텐츠만 해당, c 둘 다 아님 */
if($('#q')){
  const q=$('#q'),kind=()=>new FormData(q).get('k'),chosen=()=>q.querySelector('input:checked').closest('label');
  const steps=k=>[
    ['사전','수업 목표에 맞는지 진단',`법적 의무는 아니지만 교육청이 권장합니다. ${pg(27)}`],
    ['1단계','후보 도구 결정',`학교장이 교원 의견을 모으고, 심의가 필요한 도구인지 확인합니다. ${pg(28)}`],
    {a:['2단계','개인정보 필수 기준 5가지 확인',`공급자가 올린 자료는 에듀집(edzip.kr)에서 볼 수 있습니다. ${pg(28)}`,1],
     b:['2단계','선택 기준 활용 여부 결정',`개인정보 필수 기준은 적용 대상이 아닙니다. 교육 효과 같은 선택 기준은 학교 판단에 따라 검토할 수 있습니다. ${pg(28)}`],
     c:['2단계','심의 대상이 아닌지 확인',`해당하지 않으면 심의 단계를 거치지 않습니다. ${pg(26)}`]}[k],
    k==='c'?['3단계','심의 없이 확정',`바로 4단계로 넘어갑니다. ${pg(29)}`]
      :['3단계','학교운영위원회 심의',`회의 7일 전까지 자료를 보내고, 일정과 안건을 홈페이지에 공고합니다. ${pg(29)}`,1],
    k==='a'?['4단계','도입 확정, 개인정보 동의 받기',`쓰기 전에 보호자(또는 학생 본인)에게 받습니다. ${pg(29)} 만 14세 미만은 법정대리인 동의를 확인합니다. ${pg(28)}`,1]
      :['4단계','도입 확정',`개인정보가 조금이라도 들어가면 그 전에 동의를 받아야 합니다. ${pg(29)}`]
  ];

  /* 노선도: 빨간 역은 필수 */
  const draw=()=>{
    const k=kind(),r=k!=='c',agree=k==='a',svg=$('#map'),w=svg.clientWidth||600,small=w<560;
    const pad=small?28:56,s=(w-2*pad)/4,x=[0,1,2,3,4].map(i=>pad+i*s),m=92,u=44,d=140,R=small?18:20;
    const c=y=>`M${x[2]} ${m}C${x[2]+s*.55} ${m} ${x[2]+s*.45} ${y} ${x[3]} ${y}C${x[3]+s*.55} ${y} ${x[3]+s*.45} ${m} ${x[4]} ${m}`;
    const line=(p,on)=>`<path d="${p}" fill="none" stroke="${on?'var(--sky)':'var(--off)'}" stroke-width="${on?11:3}"${on?'':' stroke-dasharray="3 7"'} stroke-linecap="round"/>`;
    const st=(cx,cy,t,label,ly,on,must)=>`<circle cx="${cx}" cy="${cy}" r="${on?R:R-3}" fill="${must?'var(--red)':'#fff'}" stroke="${must?'#fff':on?'var(--sky)':'var(--off)'}" stroke-width="${must?4:on?5:3}"/>`+
      `<text x="${cx}" y="${cy+6}" text-anchor="middle" font-size="${t.length>1?16:18}" font-weight="800" letter-spacing="${t.length>1?'-1':'0'}" fill="${must?'#fff':on?'var(--accent)':'var(--soft)'}">${t}</text>`+
      `<text x="${cx}" y="${ly}" text-anchor="middle" font-size="${small?16:on?19:17}" font-weight="${on?800:500}" letter-spacing="-.5" fill="${on?'var(--ink)':'var(--soft)'}">${label}</text>`;
    svg.innerHTML=line(c(r?d:u),0)+line(`M${x[0]} ${m}L${x[2]} ${m}`,1)+line(c(r?u:d),1).replace('<path','<path id="live" pathLength="1"')+
      st(x[0],m,'사전','진단',m-34,1)+st(x[1],m,'1',small?'후보':'후보 결정',m-34,1)+st(x[2],m,'2',small?'기준':'기준 확인',m-34,1,agree)+
      st(x[3],u,'3','학운위 심의',u-30,r,r)+st(x[3],d,'3','바로 확정',d+40,!r)+
      st(x[4],m,'4',agree?(small?'동의':'동의 받기'):(small?'확정':'도입 확정'),m-34,1,agree);
    svg.setAttribute('aria-label',`도입 절차 노선도: 진단, 후보 결정, 기준 확인, ${r?'학교운영위원회 심의':'심의 없이 바로 확정'}, ${agree?'개인정보 동의 받기':'도입 확정'}`);
  };
  const trace=()=>{const p=$('#live');if(!still.matches&&p.animate)p.animate([{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],{duration:220,easing:'ease-out'})};

  /* 복사 버튼: 누르는 즉시 처리 중, 중복 누름 방지, 완료 체크 */
  const copyBtn=$('#copy');
  let plain='',busy=false,timer=0;
  const setCopy=(s,t)=>{copyBtn.dataset.state=s;copyBtn.querySelector('span').textContent=t;copyBtn.setAttribute('aria-disabled',s!=='idle')};
  const freeCopy=()=>{clearTimeout(timer);busy=false;setCopy('idle','절차 복사')};
  const copyText=async s=>{
    try{await navigator.clipboard.writeText(s);return true}catch{
      const ta=document.createElement('textarea');ta.value=s;document.body.append(ta);ta.select();
      let ok=false;try{ok=document.execCommand('copy')}catch{} ta.remove();copyBtn.focus();return ok;
    }
  };
  copyBtn.addEventListener('click',async()=>{
    if(busy)return;
    busy=true;setCopy('busy','복사 중');$('#copied').textContent='';
    const [ok]=await Promise.all([copyText(plain),new Promise(r=>setTimeout(r,220))]);
    if(ok){setCopy('done','복사 완료');timer=setTimeout(freeCopy,1800)}else freeCopy();
    $('#copied').textContent=ok?'메신저에 붙여 넣으세요.':'복사하지 못했습니다. 내용을 직접 선택해 복사하세요.';
  });
  const strip=h=>{const e=document.createElement('div');e.innerHTML=h;e.querySelectorAll('a.p').forEach(n=>n.textContent=`(${n.textContent})`);return e.textContent.replace(/\s+/g,' ').trim()};

  const render=e=>{
    const t=steps(kind()),on=chosen();
    $('#todo').innerHTML=t.map(a=>`<li><span>${a[0]}</span><div><b>${a[1]}${a[3]?'<em>필수</em>':''}</b>${a[2]}</div></li>`).join('');
    plain=[`[AI·에듀테크 도구 도입 절차: ${on.querySelector('.out').textContent}]`,`해당: ${on.querySelector('.cond').textContent}`,'',...t.map(a=>`- ${a[0]} ${a[1]}${a[3]?' [필수]':''}: ${strip(a[2])}`),'','쪽수: 서울특별시교육청 「AI·에듀테크 공교육 도입 및 활용 가이드라인」 v1.0'].join('\n');
    $('#copied').textContent='';
    if(copyBtn.dataset.state==='done')freeCopy();
    draw();link();slide($('.ind'),on,!!e);
    if(e){trace();enter($('#todo'),8)}
  };
  q.addEventListener('change',render);
  q.addEventListener('submit',e=>e.preventDefault());
  render();
  const mapRo=new ResizeObserver(()=>{draw();slide($('.ind'),chosen())});
  [$('#map'),q].forEach(e=>mapRo.observe(e));
}

/* 수업 활용: 36개월 동안 만 14세 이상 비율 */
if($('#ageMap')){
  const age=()=>{
    const svg=$('#ageMap'),w=svg.clientWidth||600,small=w<460,top=34,bot=268,X=i=>w*i/36,Y=v=>bot-(bot-top)*v;
    const fs=small?19:27,two=(a,b,x)=>`<tspan x="${x}">${a}</tspan><tspan x="${x}" dy="${fs*1.25}">${b}</tspan>`;
    svg.innerHTML=`<clipPath id="ageClip"><rect x="0" y="${top}" width="${w}" height="${bot-top}" rx="14"/></clipPath>`+
     `<text x="0" y="20" font-size="16" font-weight="500" fill="var(--soft)">만 14세 이상 학생의 비율${small?'':'(3월~이듬해 2월)'}</text>`+
     `<g clip-path="url(#ageClip)"><rect x="0" y="${top}" width="${w}" height="${bot-top}" fill="#F4B980"/>`+
     `<path d="M${X(10)} ${Y(0)}L${X(22)} ${Y(1)}L${w} ${Y(1)}L${w} ${bot}Z" fill="var(--mark)"/>`+
     [12,24].map(i=>`<path d="M${X(i)} ${top}V${bot}" stroke="#fff" stroke-width="4"/>`).join('')+`</g>`+
     ['1학년','2학년','3학년'].map((n,i)=>`<text x="${X(12*i+6)}" y="${bot+32}" text-anchor="middle" font-size="20" font-weight="800" fill="var(--ink)">${n}</text>`).join('')+
     `<text y="${top+fs+14}" font-size="${fs}" font-weight="800" fill="var(--ink)">${two('만 14세','미만',small?12:20)}</text>`+
     `<text y="${bot-fs*1.25-16}" text-anchor="end" font-size="${fs}" font-weight="800" fill="var(--ink)">${two('만 14세','이상',w-(small?12:20))}</text>`;
  };
  age();
  const ageRo=new ResizeObserver(age);ageRo.observe($('#ageMap'));
}

/* 상황별 기준: [상황, 할 일, 설명, 하지 않을 일, 설명] */
if($('#tabs')){
  const sign=no=>`<span class="sign${no?' no':''}" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="${no?'M4 4l8 8M12 4l-8 8':'M3 8.5 6.5 12 13 4.5'}"/></svg></span>`;
  const cases=[
   ['수업','오류를 찾아 고치게 합니다',`AI의 답은 정답이 아니라 검증 대상입니다. ${pg(33)}`,
           '전 과정에 쓰지 않습니다',`어려운 탐구 단계 등 꼭 필요한 순간에만 씁니다. ${pg(33)}`],
   ['과제','프롬프트와 성찰 기록도 받습니다',`허용 범위, 출처 표기 방식, 채점 기준을 먼저 알립니다. ${pg(74)}`,
           '접근성 차이를 결과 차이로 만들지 않습니다',`도구를 쓰기 어려운 학생도 할 수 있는 과제를 냅니다. ${pg(74)}`],
   ['평가','허용 단계를 미리 알립니다',`AI 활용 능력이 아닌 교과 역량을 평가합니다. ${pg(74)}`,
           '이름, 학번, 행동 특성을 넣지 않습니다',`성적 산출과 생활기록부 작성에 적용됩니다. ${pg(74)}`],
   ['행정 업무','참고 자료로만 씁니다',`공신력 있는 자료와 대조하고 직접 고쳐 완성합니다. ${pg(75)}`,
           '성명과 전화번호를 넣지 않습니다',`데이터는 누구인지 알 수 없게 익명화합니다. ${pg(75)}`],
   ['도구 개발','쓰기 전에 충분히 시험합니다',`결과물의 타당성과 편향성을 확인합니다. ${pg(75)}`,
           '학생 이름과 성적을 넣지 않습니다',`개발할 때도, 학생이 쓸 때도 유출을 막습니다. ${pg(75)}`]
  ];
  const tabs=$('#tabs'),pen=tabs.querySelector('.pen');
  tabs.insertAdjacentHTML('beforeend',cases.map((c,i)=>`<button type="button" role="tab" id="t${i}" aria-controls="s${i}" aria-selected="${!i}" tabindex="${i?-1:0}">${c[0]}</button>`).join(''));
  $('#panels').innerHTML=cases.map((c,i)=>`<h2 class="print">${c[0]}</h2><div class="pair" role="tabpanel" id="s${i}" aria-labelledby="t${i}"${i?' hidden':''}><div><h3>${sign(0)}이렇게 합니다</h3><b>${c[1]}</b>${c[2]}</div><div><h3>${sign(1)}이렇게 하지 않습니다</h3><b>${c[3]}</b>${c[4]}</div></div>`).join('');
  const btn=[...tabs.querySelectorAll('button')],pane=$$('.pair');
  let at=0;
  const show=i=>{
    if(i===at)return;
    at=i;
    btn.forEach((b,n)=>{b.setAttribute('aria-selected',n===i);b.tabIndex=n===i?0:-1});
    pane.forEach((p,n)=>p.hidden=n!==i);
    slide(pen,btn[i],true);enter(pane[i],8);
  };
  btn.forEach((b,i)=>b.addEventListener('click',()=>show(i)));
  tabs.addEventListener('keydown',e=>{
    const n=btn.length,i={ArrowRight:(at+1)%n,ArrowLeft:(at+n-1)%n,Home:0,End:n-1}[e.key];
    if(i!==undefined){e.preventDefault();show(i);btn[i].focus()}
  });
  const tabRo=new ResizeObserver(()=>slide(pen,btn[at]));
  [tabs,...btn].forEach(e=>tabRo.observe(e));
}

/* 수업 전 점검: 표시는 이 브라우저에만 저장 */
if($('#checks')){
  const checks=[
   ['연령 제한과 이용 약관','도구의 조건을 직접 확인했습니다.',49],
   ['개인정보 처리방침','학생 데이터를 어떻게 다루는지 확인했습니다.',49],
   ['대체 활동','동의하지 않았거나 기기가 없는 학생의 활동을 준비했습니다.',49],
   ['목적과 허용 범위','학생과 학부모에게 미리 알렸습니다.',49],
   ['즉시 개입','부적절한 콘텐츠가 나오면 바로 제어할 수 있습니다.',50]
  ];
  const KEY='ai-guide-check';
  let saved=[];try{saved=JSON.parse(localStorage.getItem(KEY))||[]}catch{}
  $('#checks').innerHTML=checks.map((c,i)=>`<li><label for="c${i}"><input type="checkbox" id="c${i}"${saved[i]?' checked':''}><span><b>${c[0]}</b>${c[1]}</span></label>${pg(c[2])}</li>`).join('');
  const boxes=$$('#checks input');
  const tally=()=>{
    const n=boxes.filter(b=>b.checked).length;
    $('#count').textContent=`${n}/5`;
    $('#state').textContent=n===5?'수업을 시작할 준비가 됐습니다.':`${5-n}가지가 남았습니다.`;
    try{localStorage.setItem(KEY,JSON.stringify(boxes.map(b=>b.checked)))}catch{}
  };
  boxes.forEach(b=>b.addEventListener('change',tally));
  $('#reset').addEventListener('click',()=>{boxes.forEach(b=>b.checked=false);tally()});
  tally();
}

/* 빈틈: [제목, 확인한 사실, 우리가 할 일] */
if($('#gaps')){
  const gaps=[
   ['점검표와 절차가 어긋납니다',`심의 대상이 아니면 심의 없이 확정하는데 ${pg(29)}, 점검표는 심의를 통과한 도구인지 묻습니다. ${pg(49)}`,'비대상 도구는 ‘비대상 확인’으로 표시합니다.'],
   ['동의의 법적 근거가 엇갈립니다',`본문은 정보통신망법을 들지만 ${pg(77)}, 법령 목록에는 개인정보 보호법 제22조의2가 있습니다. ${pg(81)}`,'동의서 문구를 확정하기 전에 교육청에 확인합니다.'],
   ['AI 활용 표기 예시가 없습니다',`출처 표기 방식을 구체적으로 안내하라고 하지만 ${pg(74)}, 본책에 예시 문구는 없습니다.`,'교과별로 허용 단계와 표기 문구를 맞춥니다.'],
   ['서비스별 연령표가 없습니다',`서비스마다 가입 연령이 다를 수 있다고만 안내합니다. ${pg(32)}`,'쓰는 도구의 약관 연령을 확인해 목록으로 나눕니다.'],
   ['바뀔 수 있는 첫 판입니다',`v1.0이며 ${pg(82)}, 용어와 심의 절차가 수정될 수 있습니다. ${pg(10)} ${pg(26)}`,'새 학년을 준비할 때 최신판을 확인합니다.'],
   ['문항이 많고 순서가 없습니다',`중학교 교사용만 25문항인데 우선순위가 없습니다. ${pg(49)} ${pg(50)}`,'<a href="check.html">수업 전 점검</a>의 다섯 가지부터 확인합니다.']
  ];
  $('#gaps').innerHTML=gaps.map((g,i)=>`<details${i?'':' open'}><summary><span>${g[0]}</span><i class="plus" aria-hidden="true"></i></summary><div class="in"><p><strong>가이드라인에서 확인한 내용</strong>${g[1]}</p><p><strong>우리가 할 일</strong>${g[2]}</p></div></details>`).join('');
  $$('details').forEach((d,i)=>d.addEventListener('toggle',()=>{if(d.open&&d.dataset.ready)enter(d.querySelector('.in'),8);d.dataset.ready=1}));
  addEventListener('beforeprint',()=>$$('details').forEach(d=>d.open=true));
}

link();
}
