/* StratAtlas template engine: builds Excel (SheetJS) and Word (.docx via JSZip) per framework */
(function(){
const F=(f,z)=>z?{t:'n',f,z}:{t:'n',f};
const FS=f=>({t:'s',f});
const P=v=>({t:'n',v,z:'0%'});
const q=s=>String(s).replace(/"/g,"'");
const cl=(n)=>{let s='';n++;while(n>0){let m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s};
function eqW(n){const w=[];let s=0;for(let i=0;i<n;i++){let v=i<n-1?Math.round(100/n)/100:Math.round((1-s)*100)/100;w.push(v);s+=v}return w}

const K={};
K.score=(p)=>{p=p.length?p:['Factor 1','Factor 2','Factor 3','Factor 4','Factor 5'];const n=p.length,e=n+1,w=eqW(n);
 const a=[['Factor','Weight (total 1.00)','Rating (1-5)','Weighted score','Rank','Evidence / notes']];
 p.forEach((x,i)=>{const r=i+2;a.push([x,w[i],3+(i%3)-1,F(`B${r}*C${r}`,'0.00'),F(`RANK(D${r},$D$2:$D$${e})`),''])});
 const t=n+2;a.push(['Total',F(`SUM(B2:B${e})`,'0.00'),'',F(`SUM(D2:D${e})`,'0.00')]);
 a.push(['Weight check',FS(`IF(ABS(B${t}-1)>0.001,"Weights must total 1.00","OK")`)]);
 a.push(['Verdict',FS(`IF(D${t}>=3.5,"Strong - exploit and protect",IF(D${t}>=2.5,"Moderate - act on the low scores","Weak - priority action needed"))`)]);
 a.push(['Strongest factor',FS(`INDEX(A2:A${e},MATCH(MAX(D2:D${e}),D2:D${e},0))`)]);
 a.push(['Weakest factor',FS(`INDEX(A2:A${e},MATCH(MIN(D2:D${e}),D2:D${e},0))`)]);
 return {a,h:0,n,w:[34,18,14,16,8,40],tip:'Change weights (must total 1.00) and ratings 1-5. Weighted score, rank and verdict update automatically.'}};
K.matrix2x2=(p)=>{const X=q(p[0]||'Axis X'),Y=q(p[1]||'Axis Y');const n=8,e=n+1;
 const L=[`High ${X} / High ${Y}`,`Low ${X} / High ${Y}`,`High ${X} / Low ${Y}`,`Low ${X} / Low ${Y}`],M=['Prioritise / invest','Build the X dimension','Build the Y dimension','Monitor, fix or exit'];
 const a=[['Item',`${X} (1-10)`,`${Y} (1-10)`,'Size / value','Quadrant','Suggested move','Notes']];
 const s=[[8,7],[3,8],[7,3],[2,2],[6,6],[4,7],[9,4],[5,3]];
 for(let i=0;i<n;i++){const r=i+2;a.push([`Item ${i+1}`,s[i][0],s[i][1],100,FS(`IF(OR(B${r}="",C${r}=""),"",IF(AND(B${r}>=5.5,C${r}>=5.5),"${L[0]}",IF(C${r}>=5.5,"${L[1]}",IF(B${r}>=5.5,"${L[2]}","${L[3]}"))))`),FS(`IF(E${r}="","",IF(E${r}="${L[0]}","${M[0]}",IF(E${r}="${L[1]}","${M[1]}",IF(E${r}="${L[2]}","${M[2]}","${M[3]}"))))`),''])}
 a.push([]);a.push(['Quadrant','Count','Total size']);
 L.forEach(l=>{const r=a.length+1;a.push([l,F(`COUNTIF($E$2:$E$${e},A${r})`),F(`SUMIF($E$2:$E$${e},A${r},$D$2:$D$${e})`)])});
 return {a,h:0,n,w:[32,16,16,14,34,26,30],tip:'Score each item 1-10 on both axes (5.5 is the dividing line). The quadrant and move are calculated.'}};
K.lists=(p)=>{const n=p.length*3;const a=[['Section','Item','Impact (1-5)','Urgency / likelihood (1-5)','Priority score','Rank','Owner','Action']];
 p.forEach((s,j)=>{for(let k=0;k<3;k++){const r=a.length+1;a.push([s,'',3,3,F(`C${r}*D${r}`),F(`RANK(E${r},$E$2:$E$${n+1})`),'',''])}});
 a.push([]);a.push(['Section','Items listed','Average priority','Top priority']);
 p.forEach(s=>{const r=a.length+1;a.push([s,F(`COUNTIFS($A$2:$A$${n+1},A${r},$B$2:$B$${n+1},"<>")`),F(`IFERROR(AVERAGEIF($A$2:$A$${n+1},A${r},$E$2:$E$${n+1}),0)`,'0.0'),F(`SUMPRODUCT(MAX(($A$2:$A$${n+1}=A${r})*$E$2:$E$${n+1}))`)])});
 return {a,h:0,n,w:[24,40,12,20,14,8,16,36],tip:'Write items in each section and rate impact and urgency. Priority = impact x urgency; the summary ranks sections.'}};
K.canvas=(p)=>{const n=p.length,e=n+1;const a=[['Block','Your content','Key assumption','Confidence (1-5)','Evidence status']];
 p.forEach(b=>a.push([b,'','',3,'Untested']));
 a.push([]);
 a.push(['Completeness',F(`COUNTA(B2:B${e})/${n}`,'0%')]);
 a.push(['Average confidence',F(`IFERROR(AVERAGE(D2:D${e}),0)`,'0.0')]);
 a.push(['Validated blocks',F(`COUNTIF(E2:E${e},"Validated")/${n}`,'0%')]);
 a.push(['Riskiest block (lowest confidence)',FS(`INDEX(A2:A${e},MATCH(MIN(D2:D${e}),D2:D${e},0))`)]);
 return {a,h:0,n,w:[30,50,40,16,18],tip:'Fill each block. Use Evidence status Untested / Tested / Validated. Completeness and the riskiest block are calculated.'}};
K.steps=(p)=>{const n=p.length,e=n+1;const a=[['#','Step','What to do / output','Owner','Start date','Due date','Status','% complete','Days left']];
 p.forEach((s,i)=>{const r=i+2;a.push([i+1,s,'','',F(i?`F${r-1}`:'TODAY()','dd-mmm-yy'),F(`E${r}+7`,'dd-mmm-yy'),'Not started',P(0),F(`IF(G${r}="Done",0,F${r}-TODAY())`)])});
 a.push([]);
 a.push(['','Overall progress',F(`AVERAGE(H2:H${e})`,'0%')]);
 a.push(['','Steps done',F(`COUNTIF(G2:G${e},"Done")&" of ${n}"`)]);
 a.push(['','Overdue steps',F(`COUNTIFS(I2:I${e},"<0",G2:G${e},"<>Done")`)]);
 a.push(['','Planned finish',F(`MAX(F2:F${e})`,'dd-mmm-yy')]);
 return {a,h:0,n,w:[5,30,40,16,12,12,14,12,10],tip:'Status: Not started / In progress / Done. Dates chain automatically; edit any due date to re-plan.'}};
K.kpi=(p)=>{const n=p.length,e=n+1;const a=[['KPI','Unit','Direction (Higher/Lower)','Baseline','Target','Actual','Variance','% of target','RAG status','Comment']];
 p.forEach((k,i)=>{const r=i+2;a.push([k,'','Higher',100,120,110+i*3,F(`F${r}-E${r}`),F(`IFERROR(IF(C${r}="Lower",E${r}/F${r},F${r}/E${r}),0)`,'0%'),FS(`IF(H${r}>=1,"Green",IF(H${r}>=0.9,"Amber","Red"))`),''])});
 a.push([]);
 a.push(['Average achievement','','','','','','',F(`AVERAGE(H2:H${e})`,'0%')]);
 a.push(['Green KPIs','','','','','','',F(`COUNTIF(I2:I${e},"Green")`)]);
 a.push(['Red KPIs','','','','','','',F(`COUNTIF(I2:I${e},"Red")`)]);
 return {a,h:0,n,w:[30,10,18,12,12,12,12,12,12,30],tip:'Set Direction to Lower for metrics where lower is better (cost, defects). % of target and RAG are calculated.'}};
K.gap=(p)=>{const n=p.length,e=n+1,w=eqW(n);const a=[['Dimension','Current (1-5)','Target (1-5)','Gap','Weight','Weighted gap','Priority','Action','Owner']];
 p.forEach((d,i)=>{const r=i+2;a.push([d,2+(i%2),4,F(`C${r}-B${r}`),w[i],F(`D${r}*E${r}`,'0.00'),FS(`IF(D${r}>=2,"High",IF(D${r}>=1,"Medium","Low"))`),'',''])});
 a.push([]);
 a.push(['Total weighted gap','','','','',F(`SUM(F2:F${e})`,'0.00')]);
 a.push(['Current maturity vs target',F(`AVERAGE(B2:B${e})/AVERAGE(C2:C${e})`,'0%')]);
 a.push(['Biggest gap',FS(`INDEX(A2:A${e},MATCH(MAX(D2:D${e}),D2:D${e},0))`)]);
 return {a,h:0,n,w:[30,14,14,8,10,14,12,36,16],tip:'Score current and target 1-5. Gap, weighted gap and priority are calculated.'}};
K.finance=()=>{const a=[['Inputs',''],['Discount rate (WACC)',{t:'n',v:0.1,z:'0%'}],['Project / option name','Option A'],[],[],
 ['Year','Cash inflows (benefits)','Cash outflows (costs)','Net cash flow','Discount factor','Present value','Cumulative net cash']];
 const inf=[0,30000,35000,40000,40000,45000],out=[100000,5000,5000,5000,5000,5000];
 for(let y=0;y<=5;y++){const r=7+y;a.push([y,inf[y],out[y],F(`B${r}-C${r}`),F(`1/(1+$B$2)^A${r}`,'0.000'),F(`D${r}*E${r}`,'#,##0'),F(`SUM($D$7:D${r})`,'#,##0')])}
 a.push([]);
 a.push(['NPV',F('SUM(F7:F12)','#,##0')]);
 a.push(['NPV (Excel check)',F('NPV(B2,D8:D12)+D7','#,##0')]);
 a.push(['IRR',F('IFERROR(IRR(D7:D12),"n/a")','0.0%')]);
 a.push(['PV of benefits',F('SUMPRODUCT(B7:B12,E7:E12)','#,##0')]);
 a.push(['PV of costs',F('SUMPRODUCT(C7:C12,E7:E12)','#,##0')]);
 a.push(['Benefit-cost ratio',F('IFERROR(B17/B18,0)','0.00')]);
 a.push(['Payback year',F('IFERROR(INDEX(A7:A12,MATCH(TRUE,INDEX(G7:G12>=0,0),0)),"Beyond year 5")')]);
 a.push(['Decision',FS('IF(B14>0,"Accept - creates value","Reject - destroys value")')]);
 return {a,h:5,n:6,w:[26,22,22,18,16,16,20],tip:'Enter the discount rate and yearly cash flows (year 0 = investment). NPV, IRR, payback and benefit-cost ratio are calculated.'}};
K.risk=()=>{const n=8,e=n+1;const a=[['ID','Risk description','Category','Probability (1-5)','Impact (1-5)','Score','Level','Response','Owner','Status']];
 const s=[[4,5],[3,4],[2,5],[4,2],[3,3],[1,4],[5,3],[2,2]];
 for(let i=0;i<n;i++){const r=i+2;a.push([`R${i+1}`,'','',s[i][0],s[i][1],F(`D${r}*E${r}`),FS(`IF(F${r}>=15,"High",IF(F${r}>=8,"Medium","Low"))`),'Reduce','','Open'])}
 a.push([]);
 a.push(['High risks','',F(`COUNTIF(G2:G${e},"High")`)]);a.push(['Medium risks','',F(`COUNTIF(G2:G${e},"Medium")`)]);a.push(['Low risks','',F(`COUNTIF(G2:G${e},"Low")`)]);
 a.push(['Average score','',F(`AVERAGE(F2:F${e})`,'0.0')]);a.push(['Top risk','',FS(`INDEX(A2:A${e},MATCH(MAX(F2:F${e}),F2:F${e},0))`)]);
 a.push([]);a.push(['Heat map (count)','Impact 1','Impact 2','Impact 3','Impact 4','Impact 5']);
 for(let pr=5;pr>=1;pr--){const row=[`Probability ${pr}`];for(let im=1;im<=5;im++)row.push(F(`COUNTIFS($D$2:$D$${e},${pr},$E$2:$E$${e},${im})`));a.push(row)}
 return {a,h:0,n,w:[16,40,14,16,12,8,10,16,14,10],tip:'Score probability and impact 1-5. Score = P x I; 15+ is High, 8-14 Medium. The heat map counts risks per cell. Response: Avoid / Reduce / Transfer / Accept.'}};
K.schedule=()=>{const n=8,e=n+1;const a=[['ID','Task','Predecessor ID','Start','Duration (days)','End','% complete','Owner','Status']];
 const d=[5,10,7,12,6,8,4,3];
 for(let i=0;i<n;i++){const r=i+2;a.push([i+1,`Task ${i+1}`,i?i:'',i?F(`IFERROR(INDEX($F$2:$F$${e},MATCH(C${r},$A$2:$A$${e},0)),D$2)`,'dd-mmm-yy'):F('TODAY()','dd-mmm-yy'),d[i],F(`D${r}+E${r}`,'dd-mmm-yy'),P(0),'','Not started'])}
 a.push([]);
 a.push(['Project start','',F(`MIN(D2:D${e})`,'dd-mmm-yy')]);a.push(['Project finish','',F(`MAX(F2:F${e})`,'dd-mmm-yy')]);
 a.push(['Duration (days)','',F(`MAX(F2:F${e})-MIN(D2:D${e})`)]);a.push(['Weighted % complete','',F(`IFERROR(SUMPRODUCT(E2:E${e},G2:G${e})/SUM(E2:E${e}),0)`,'0%')]);
 return {a,h:0,n,w:[6,32,14,12,14,12,12,14,14],tip:'Give each task a predecessor ID; start dates follow the predecessor finish. Change durations and the plan recalculates.'}};
K.okr=()=>{const a=[['Objective','Key result','Start value','Target value','Current value','Progress','Confidence (1-10)','Objective score']];
 for(let o=0;o<3;o++)for(let k=0;k<3;k++){const r=a.length+1,f=2+o*3;a.push([k?'':`Objective ${o+1}`,`Key result ${o+1}.${k+1}`,0,100,40+k*15,F(`IFERROR(MAX(0,MIN(1,(E${r}-C${r})/(D${r}-C${r}))),0)`,'0%'),7,k?'':F(`AVERAGE(F${f}:F${f+2})`,'0.00')])}
 a.push([]);a.push(['Overall score','','','','',F('AVERAGE(F2:F10)','0.00')]);
 a.push(['Grade','','','','',FS('IF(F12>=0.7,"On track (0.7+ = success)",IF(F12>=0.4,"Progressing","At risk"))')]);
 return {a,h:0,n:9,w:[28,40,12,12,14,12,16,16],tip:'Update Current value weekly. Progress and objective scores (0-1) are calculated; 0.7 is a good outcome for stretch OKRs.'}};
K.burndown=()=>{const a=[['Total story points',100],['Sprint length (days)',10],[],[],['Day','Ideal remaining','Actual remaining','Completed that day','Ahead (+) / behind (-)']];
 const act=[100,95,88,84,75,70,58,50,41,30,22];
 for(let d=0;d<=10;d++){const r=6+d;a.push([d,F(`MAX(0,$B$1-$B$1/$B$2*A${r})`,'0.0'),act[d],d?F(`C${r-1}-C${r}`):0,F(`B${r}-C${r}`,'0.0')])}
 a.push([]);a.push(['Average daily burn',F('AVERAGE(D7:D16)','0.0')]);
 a.push(['Days needed at this pace',F('IFERROR(B1/B18,"")','0.0')]);
 a.push(['Forecast',FS('IF(B19<=B2,"Will finish within the sprint","Scope at risk - re-plan")')]);
 return {a,h:4,n:11,w:[22,18,18,20,22],tip:'Enter remaining points each day in column C. Ideal line, daily burn and the finish forecast are calculated.'}};
K.moscow=()=>{const n=10,e=n+1;const a=[['Requirement','Priority (Must/Should/Could/Won\'t)','Effort (days)','Value (1-5)','Value per effort']];
 const pr=['Must','Must','Must','Should','Should','Should','Could','Could','Won\'t','Could'];
 for(let i=0;i<n;i++){const r=i+2;a.push([`Requirement ${i+1}`,pr[i],3+i%4,5-i%5,F(`IFERROR(D${r}/C${r},0)`,'0.00')])}
 a.push([]);a.push(['Category','Effort','Share of effort']);
 ['Must','Should','Could',"Won't"].forEach(c=>{const r=a.length+1;a.push([c,F(`SUMIF($B$2:$B$${e},A${r},$C$2:$C$${e})`),F(`IFERROR(B${r}/SUM($C$2:$C$${e}),0)`,'0%')])});
 a.push(['Check',FS(`IF(C14<=0.6,"OK - Musts are within 60% of effort","Too many Musts - renegotiate scope")`)]);
 return {a,h:0,n,w:[34,30,14,12,16],tip:'Tag each requirement Must / Should / Could / Won\'t and estimate effort. The 60% Must rule is checked automatically.'}};
K.evm=()=>{const a=[['Budget at completion (BAC)',500000],[],[],[],['Period','PV (cum.)','EV (cum.)','AC (cum.)','CV = EV-AC','SV = EV-PV','CPI','SPI','EAC = BAC/CPI','ETC','VAC','TCPI','Status']];
 const pv=[50000,120000,200000,290000,380000,500000],ev=[45000,110000,180000,0,0,0],ac=[50000,125000,205000,0,0,0];
 for(let i=0;i<6;i++){const r=6+i;a.push([`Period ${i+1}`,pv[i],ev[i],ac[i],F(`C${r}-D${r}`,'#,##0'),F(`C${r}-B${r}`,'#,##0'),F(`IFERROR(C${r}/D${r},0)`,'0.00'),F(`IFERROR(C${r}/B${r},0)`,'0.00'),F(`IFERROR($B$1/G${r},0)`,'#,##0'),F(`IFERROR(I${r}-D${r},0)`,'#,##0'),F(`IFERROR($B$1-I${r},0)`,'#,##0'),F(`IFERROR(($B$1-C${r})/($B$1-D${r}),0)`,'0.00'),FS(`IF(C${r}=0,"Not reported",IF(AND(G${r}>=1,H${r}>=1),"On budget and schedule",IF(G${r}<1,IF(H${r}<1,"Over budget and late","Over budget"),"Behind schedule")))`)])}
 return {a,h:4,n:6,w:[26,12,12,12,12,12,8,8,14,12,12,8,26],tip:'Enter cumulative PV, EV and AC per period. CPI/SPI below 1.00 signal overrun or delay; EAC forecasts the final cost.'}};
K.pert=()=>{const n=6,e=n+1;const a=[['Task','Optimistic (O)','Most likely (M)','Pessimistic (P)','Expected (O+4M+P)/6','Std dev (P-O)/6','Variance','On critical path? (Y/N)']];
 const s=[[2,4,8],[3,5,9],[1,2,4],[4,6,12],[2,3,5],[3,4,7]];
 for(let i=0;i<n;i++){const r=i+2;a.push([`Task ${i+1}`,...s[i],F(`(B${r}+4*C${r}+D${r})/6`,'0.00'),F(`(D${r}-B${r})/6`,'0.00'),F(`F${r}^2`,'0.00'),i%3===2?'N':'Y'])}
 a.push([]);
 a.push(['Critical path expected duration',F(`SUMIF(H2:H${e},"Y",E2:E${e})`,'0.0')]);
 a.push(['Critical path std dev',F(`SQRT(SUMIF(H2:H${e},"Y",G2:G${e}))`,'0.00')]);
 a.push(['Target duration',20]);
 a.push(['Probability of meeting target',F('IFERROR(NORMDIST(B11,B9,B10,TRUE),0)','0%')]);
 a.push(['Duration at 80% confidence',F('IFERROR(NORMINV(0.8,B9,B10),0)','0.0')]);
 return {a,h:0,n,w:[34,14,14,14,20,16,10,20],tip:'Give three estimates per task and mark critical-path tasks Y. Expected duration, risk and the probability of hitting your target are calculated.'}};
K.wbs=()=>{const c=['1','1.1','1.2','2','2.1','2.2','3','3.1','3.2'],n=c.length,e=n+1;const a=[['WBS code','Level','Deliverable / work package','Owner','Hours','Rate','Cost','Notes']];
 c.forEach((x,i)=>{const r=i+2,top=!x.includes('.');a.push([{t:'s',v:x},F(`LEN(A${r})-LEN(SUBSTITUTE(A${r},".",""))+1`),top?`Deliverable ${x}`:`Work package ${x}`,'',top?F(`SUMPRODUCT((LEFT($A$${r+1}:$A$${e},LEN(A${r})+1)=A${r}&".")*$E$${r+1}:$E$${e})`):40,top?'':1500,top?F(`SUMPRODUCT((LEFT($A$${r+1}:$A$${e},LEN(A${r})+1)=A${r}&".")*$G$${r+1}:$G$${e})`,'#,##0'):F(`E${r}*F${r}`,'#,##0'),''])});
 a.push([]);a.push(['Total hours','',F(`SUMIF(B2:B${e},2,E2:E${e})`)]);a.push(['Total cost','',F(`SUMIF(B2:B${e},2,G2:G${e})`,'#,##0')]);
 return {a,h:0,n,w:[12,8,40,16,10,10,14,30],tip:'Add work packages with codes like 1.3 under deliverable 1. Deliverable totals roll up automatically.'}};
K.raci=(p,f)=>{const R=['Sponsor','Project manager','Team lead','Specialist','Business owner'],n=8,e=n+1;const a=[['Task / deliverable',...R,'# Accountable','# Responsible','Check']];
 const s=['A','R','C','I','C'];
 for(let i=0;i<n;i++){const r=i+2,row=[`Task ${i+1}`];R.forEach((_,j)=>row.push(s[(j+i)%5]));row.push(F(`COUNTIF(B${r}:F${r},"A")`),F(`COUNTIF(B${r}:F${r},"R")`),FS(`IF(G${r}=1,IF(H${r}>=1,"OK","Add a Responsible"),"Need exactly one A")`));a.push(row)}
 a.push([]);a.push(['Legend: R Responsible, A Accountable, C Consulted, I Informed'+(f&&/RASCI/.test(f)?', S Supportive':'')]);
 return {a,h:0,n,w:[30,14,16,14,14,16,14,14,22],tip:'Enter R, A, C or I per role. Each task must have exactly one A and at least one R; the Check column flags problems.'}};
K.raid=()=>{const n=8,e=n+1;const t=['Risk','Assumption','Issue','Dependency'];const a=[['ID','Type','Description','Owner','Priority (1-5)','Raised','Due','Status','Days open']];
 for(let i=0;i<n;i++){const r=i+2;a.push([i+1,t[i%4],'','',3,F(`TODAY()-${(i+1)*3}`,'dd-mmm-yy'),F(`F${r}+14`,'dd-mmm-yy'),i%3?'Open':'Closed',F(`IF(H${r}="Closed",0,TODAY()-F${r})`)])}
 a.push([]);a.push(['Type','Total','Open']);
 t.forEach(x=>{const r=a.length+1;a.push([x,F(`COUNTIF($B$2:$B$${e},A${r})`),F(`COUNTIFS($B$2:$B$${e},A${r},$H$2:$H$${e},"Open")`)])});
 return {a,h:0,n,w:[6,14,44,16,14,12,12,10,10],tip:'Log each Risk, Assumption, Issue or Dependency with an owner. Open counts and days open are calculated.'}};
K.bcg=()=>{const n=6,e=n+1;const a=[['Business unit','Revenue','Your market share','Largest rival share','Relative market share','Market growth rate','Quadrant','Typical strategy','Share of portfolio revenue']];
 const s=[[500,0.3,0.2,0.15],[800,0.35,0.15,0.03],[200,0.05,0.25,0.18],[150,0.04,0.3,0.02],[300,0.22,0.2,0.12],[100,0.08,0.1,0.06]];
 s.forEach((x,i)=>{const r=i+2;a.push([`Unit ${i+1}`,x[0],{t:'n',v:x[1],z:'0%'},{t:'n',v:x[2],z:'0%'},F(`IFERROR(C${r}/D${r},0)`,'0.00'),{t:'n',v:x[3],z:'0%'},FS(`IF(AND(E${r}>=1,F${r}>=0.1),"Star",IF(E${r}>=1,"Cash Cow",IF(F${r}>=0.1,"Question Mark","Dog")))`),FS(`IF(G${r}="Star","Invest to grow",IF(G${r}="Cash Cow","Harvest cash, defend share",IF(G${r}="Question Mark","Invest selectively or divest","Divest or reposition")))`),F(`B${r}/SUM($B$2:$B$${e})`,'0%')])});
 a.push([]);a.push(['Quadrant','Units','Revenue']);
 ['Star','Cash Cow','Question Mark','Dog'].forEach(c=>{const r=a.length+1;a.push([c,F(`COUNTIF($G$2:$G$${e},A${r})`),F(`SUMIF($G$2:$G$${e},A${r},$B$2:$B$${e})`)])});
 return {a,h:0,n,w:[20,12,16,18,20,18,16,30,22],tip:'Relative share = your share / largest rival. Relative share 1.0 and growth 10% are the dividing lines (edit in formulas if needed).'}};
K.space=()=>{const g=[['Financial strength (FS)',1,'+1 worst to +7 best',['Return on investment','Leverage','Liquidity','Cash flow']],['Competitive advantage (CA)',-1,'-1 best to -7 worst',['Market share','Product quality','Customer loyalty','Technological know-how']],['Environmental stability (ES)',-1,'-1 best to -7 worst',['Rate of inflation','Technological change','Price elasticity','Competitive pressure']],['Industry strength (IS)',1,'+1 worst to +7 best',['Growth potential','Profit potential','Financial stability','Resource utilisation']]];
 const a=[['Dimension','Factor','Score','Scale']],av=[];
 g.forEach(([d,sg,sc,fs])=>{const s=a.length+1;fs.forEach((f,i)=>a.push([i?'':d,f,sg*(sg>0?(4+i%3):(2+i%2)),sc]));av.push(`AVERAGE(C${s}:C${s+3})`)});
 a.push([]);const b=a.length+1;
 a.push(['Average FS','',F(av[0],'0.00')]);a.push(['Average CA','',F(av[1],'0.00')]);a.push(['Average ES','',F(av[2],'0.00')]);a.push(['Average IS','',F(av[3],'0.00')]);
 a.push(['X axis = CA + IS','',F(`C${b+1}+C${b+3}`,'0.00')]);a.push(['Y axis = FS + ES','',F(`C${b}+C${b+2}`,'0.00')]);
 a.push(['Recommended posture','',FS(`IF(AND(C${b+4}>=0,C${b+5}>=0),"Aggressive",IF(AND(C${b+4}<0,C${b+5}>=0),"Conservative",IF(AND(C${b+4}<0,C${b+5}<0),"Defensive","Competitive")))`)]);
 return {a,h:0,n:16,w:[28,30,10,22],tip:'Score FS and IS from +1 to +7; CA and ES from -1 to -7. The directional vector and posture are calculated.'}};
K.breakeven=()=>{const a=[['Fixed costs (per period)',200000],['Selling price per unit',500],['Variable cost per unit',300],['Expected units',1500],[],
 ['Contribution per unit',F('B2-B3')],['Contribution margin ratio',F('IFERROR(B6/B2,0)','0%')],['Break-even units',F('IFERROR(B1/B6,0)','#,##0')],['Break-even revenue',F('B8*B2','#,##0')],['Profit at expected units',F('B4*B6-B1','#,##0')],['Margin of safety',F('IFERROR((B4-B8)/B4,0)','0%')],[],
 ['Units','Revenue','Total cost','Profit']];
 for(let i=0;i<=8;i++){const r=14+i;a.push([F(`ROUND(B8*${i/4},0)`),F(`A${r}*$B$2`,'#,##0'),F(`$B$1+A${r}*$B$3`,'#,##0'),F(`B${r}-C${r}`,'#,##0')])}
 return {a,h:12,n:9,w:[28,16,16,16],tip:'Enter fixed cost, price, variable cost and expected volume. Break-even point and the sensitivity table update automatically.'}};
K.dupont=()=>{const a=[['Input','This year','Last year','Change'],['Net income',120,100],['Sales',1000,900],['Average total assets',800,760],['Average shareholder equity',400,420],[],['Net profit margin'],['Asset turnover'],['Equity multiplier'],['ROE (DuPont)'],['ROE check (NI / equity)'],['ROA']];
 const fx={7:r=>`IFERROR(X2/X3,0)`,8:r=>`IFERROR(X3/X4,0)`,9:r=>`IFERROR(X4/X5,0)`,10:r=>`X7*X8*X9`,11:r=>`IFERROR(X2/X5,0)`,12:r=>`IFERROR(X2/X4,0)`};
 a.forEach((row,i)=>{const r=i+1;if(r>=2&&r<=5)row.push(F(`B${r}-C${r}`,'#,##0'));if(fx[r]){const z=r===8||r===9?'0.00':'0.0%';row.push(F(fx[r]().replace(/X/g,'B'),z),F(fx[r]().replace(/X/g,'C'),z),F(`B${r}-C${r}`,z))}});
 a.push([]);a.push(['Main driver of change',FS('IF(ABS(D7)*10>=MAX(ABS(D8),ABS(D9)),"Profitability (margin)",IF(ABS(D8)>=ABS(D9),"Efficiency (asset turnover)","Leverage (equity multiplier)"))')]);
 return {a,h:0,n:4,w:[30,14,14,14],tip:'Enter net income, sales, assets and equity for two years. ROE is split into margin x turnover x leverage.'}};
K.eva=()=>{const a=[['Input','Value'],['Operating profit (EBIT)',250000],['Tax rate',{t:'n',v:0.25,z:'0%'}],['Invested capital',1500000],['WACC',{t:'n',v:0.11,z:'0%'}],[],
 ['NOPAT',F('B2*(1-B3)','#,##0')],['Capital charge',F('B4*B5','#,##0')],['EVA',F('B7-B8','#,##0')],['ROIC',F('IFERROR(B7/B4,0)','0.0%')],['Spread (ROIC - WACC)',F('B10-B5','0.0%')],['Verdict',FS('IF(B9>0,"Value created","Value destroyed")')]];
 return {a,h:0,n:4,w:[30,18],tip:'EVA = NOPAT - (invested capital x WACC). A positive spread means you earn more than the cost of capital.'}};
K.fmea=()=>{const n=8,e=n+1;const a=[['Process step','Failure mode','Effect','Severity (1-10)','Cause','Occurrence (1-10)','Current controls','Detection (1-10)','RPN','Priority','Recommended action','Owner']];
 for(let i=0;i<n;i++){const r=i+2;a.push([`Step ${i+1}`,'','',4+i%6,'',2+i%5,'',3+i%4,F(`D${r}*F${r}*H${r}`),FS(`IF(I${r}>=200,"Critical",IF(I${r}>=100,"High",IF(I${r}>=50,"Medium","Low")))`),'',''])}
 a.push([]);a.push(['Highest RPN',F(`MAX(I2:I${e})`)]);a.push(['Critical + high items',F(`COUNTIF(J2:J${e},"Critical")+COUNTIF(J2:J${e},"High")`)]);
 return {a,h:0,n,w:[16,26,26,14,24,16,24,14,8,10,30,14],tip:'Rate severity, occurrence and detection 1-10. RPN = S x O x D; act first on Critical (200+) and High (100+).'}};
K.pareto=()=>{const n=8,e=n+1;const a=[['Cause (sort by count, largest first)','Count','% of total','Cumulative %','Class']];
 const c=[120,85,40,25,15,9,4,2];
 for(let i=0;i<n;i++){const r=i+2;a.push([`Cause ${i+1}`,c[i],F(`B${r}/SUM($B$2:$B$${e})`,'0%'),F(`SUM($B$2:B${r})/SUM($B$2:$B$${e})`,'0%'),FS(`IF(D${r}<=0.8,"Vital few","Useful many")`)])}
 a.push([]);a.push(['Total',F(`SUM(B2:B${e})`)]);a.push(['Vital few causes',F(`COUNTIF(E2:E${e},"Vital few")`)]);
 return {a,h:0,n,w:[36,10,12,14,14],tip:'List causes with counts, sorted largest first. Cumulative % shows the vital few that cause about 80% of the problem.'}};
K.ltv=()=>{const a=[['Input','Value'],['Average revenue per user per month',{t:'n',v:999}],['Gross margin',{t:'n',v:0.7,z:'0%'}],['Monthly churn',{t:'n',v:0.04,z:'0.0%'}],['Customer acquisition cost (CAC)',{t:'n',v:4500}],[],
 ['Average customer lifetime (months)',F('IFERROR(1/B4,0)','0.0')],['Lifetime value (LTV)',F('IFERROR(B2*B3/B4,0)','#,##0')],['LTV / CAC',F('IFERROR(B8/B5,0)','0.0')],['CAC payback (months)',F('IFERROR(B5/(B2*B3),0)','0.0')],['Verdict',FS('IF(B9>=3,"Healthy (3:1 or better)",IF(B9>=1,"Marginal - improve retention or CAC","Losing money per customer"))')]];
 return {a,h:0,n:4,w:[36,18],tip:'Enter ARPU, margin, churn and CAC. LTV/CAC above 3 and payback under 12 months are healthy for most subscription businesses.'}};


K.learning=()=>{const a=[['First unit cost',100000],['Learning rate (e.g. 80% = cost falls 20% each time volume doubles)',{t:'n',v:0.8,z:'0%'}],['Exponent b = LOG(rate)/LOG(2)',F('LOG(B2)/LOG(2)','0.000')],[],['Cumulative units (n)','Unit cost = C1 x n^b','Cumulative total cost','Average cost per unit']];
 [1,2,4,8,16,32,64,128,256,512].forEach((n,i)=>{const r=6+i;a.push([n,F(`$B$1*A${r}^$B$3`,'#,##0'),F(`$B$1*A${r}^($B$3+1)/($B$3+1)`,'#,##0'),F(`C${r}/A${r}`,'#,##0')])});
 a.push([]);a.push(['Cost of unit at target volume','',F('$B$1*B18^$B$3','#,##0')]);a.push(['Target volume',500]);
 return {a,h:4,n:10,w:[44,24,24,22],tip:'Enter the first-unit cost and learning rate. Unit cost at every doubling of volume is calculated with the learning-curve formula.'}};
K.ev=()=>{const a=[['Option','Outcome','Probability','Payoff','Probability x payoff']];const o=[['Option A','Good',0.5,500000],['Option A','Average',0.3,150000],['Option A','Poor',0.2,-200000],['Option B','Good',0.4,300000],['Option B','Average',0.4,200000],['Option B','Poor',0.2,50000],['Option C','Good',0.3,800000],['Option C','Average',0.3,100000],['Option C','Poor',0.4,-300000]];
 o.forEach((x,i)=>{const r=i+2;a.push([x[0],x[1],{t:'n',v:x[2],z:'0%'},x[3],F(`C${r}*D${r}`,'#,##0')])});
 a.push([]);a.push(['Option','Expected value','Probability check','Worst case']);
 ['Option A','Option B','Option C'].forEach(x=>{const r=a.length+1;a.push([x,F(`SUMIF($A$2:$A$10,A${r},$E$2:$E$10)`,'#,##0'),FS(`IF(ABS(SUMIF($A$2:$A$10,A${r},$C$2:$C$10)-1)<0.001,"OK","Probabilities must total 100%")`),F(`SUMPRODUCT(MIN(($A$2:$A$10=A${r})*$D$2:$D$10+($A$2:$A$10<>A${r})*1E+15))`,'#,##0')])});
 a.push(['Best option by expected value',FS('INDEX(A13:A15,MATCH(MAX(B13:B15),B13:B15,0))')]);
 return {a,h:0,n:9,w:[18,14,14,14,20],tip:'List outcomes per option with probabilities (must total 100% per option) and payoffs. Expected value = sum of probability x payoff.'}};
K.wsjf=()=>{const n=8,e=n+1;const a=[['Feature / epic','User-business value (1-20)','Time criticality (1-20)','Risk reduction / opportunity (1-20)','Cost of delay','Job size (1-20)','WSJF','Rank']];
 for(let i=0;i<n;i++){const r=i+2;a.push([`Item ${i+1}`,[8,13,5,20,3,8,13,1][i],[5,8,13,3,20,2,1,8][i],[3,1,8,5,2,13,5,3][i],F(`B${r}+C${r}+D${r}`),[5,8,3,13,2,8,5,1][i],F(`IFERROR(E${r}/F${r},0)`,'0.00'),F(`RANK(G${r},$G$2:$G$${e})`)])}
 a.push([]);a.push(['Do first',FS(`INDEX(A2:A${e},MATCH(1,H2:H${e},0))`)]);
 return {a,h:0,n,w:[28,22,20,28,14,14,10,8],tip:'Score each item on a modified Fibonacci scale (1,2,3,5,8,13,20). WSJF = cost of delay / job size; do the highest first.'}};
K.sigma=()=>{const a=[['Input','Value'],['Units produced / transactions',10000],['Defect opportunities per unit',5],['Defects found',120],[],
 ['DPU (defects per unit)',F('B4/B2','0.0000')],['DPO (defects per opportunity)',F('B4/(B2*B3)','0.000000')],['DPMO',F('B7*1000000','#,##0')],['Yield (first time right)',F('1-B7','0.00%')],['Sigma level (with 1.5 shift)',F('NORMSINV(1-B7)+1.5','0.00')],['Target sigma',4.5],['Gap to target',F('B11-B10','0.00')]];
 return {a,h:0,n:4,w:[34,18],tip:'Enter units, opportunities per unit and defects. DPMO, yield and sigma level are calculated (6 sigma = 3.4 DPMO).'}};
K.oee=()=>{const n=5,e=n+1;const a=[['Line / machine','Planned time (min)','Downtime (min)','Ideal cycle time (min/unit)','Total units','Good units','Availability','Performance','Quality','OEE','Class']];
 for(let i=0;i<n;i++){const r=i+2;a.push([`Line ${i+1}`,480,[45,60,30,90,20][i],1,[380,350,400,300,420][i],[370,330,395,280,415][i],F(`(B${r}-C${r})/B${r}`,'0%'),F(`IFERROR(D${r}*E${r}/(B${r}-C${r}),0)`,'0%'),F(`IFERROR(F${r}/E${r},0)`,'0%'),F(`G${r}*H${r}*I${r}`,'0%'),FS(`IF(J${r}>=0.85,"World class",IF(J${r}>=0.6,"Typical","Low"))`)])}
 a.push([]);a.push(['Average OEE','','','','','','','','',F(`AVERAGE(J2:J${e})`,'0%')]);
 return {a,h:0,n,w:[16,16,14,22,12,12,12,12,10,10,14],tip:'OEE = Availability x Performance x Quality. 85% is world class; find which of the three losses is biggest.'}};
K.forecast=()=>{const a=[['Moving-average window (periods)',3],[],['Period','Actual','Forecast (moving average)','Error','Absolute % error']];const act=[120,132,128,140,151,149,160,172,168,181,190,0];
 act.forEach((v,i)=>{const r=4+i,w='$B$1';a.push([`P${i+1}`,v||'',i>=3?F(`AVERAGE(OFFSET(B${r},-${w},0,${w},1))`,'0.0'):'',i>=3?F(`IF(B${r}="","",B${r}-C${r})`,'0.0'):'',i>=3?F(`IF(B${r}="","",ABS(D${r})/B${r})`,'0.0%'):''])});
 a.push([]);a.push(['MAPE (mean absolute % error)',F('AVERAGE(E7:E14)','0.0%')]);a.push(['Next period forecast',F('C15','0.0')]);a.push(['Linear trend forecast (next period)',F('FORECAST(12,B4:B14,ROW(B4:B14)-3)','0.0')]);a.push(['Accuracy',FS('IF(B17<=0.1,"Good (MAPE 10% or less)",IF(B17<=0.2,"Reasonable","Poor - review method"))')]);
 return {a,h:2,n:12,w:[30,12,26,12,18],tip:'Enter actuals per period. Moving-average forecast, error, MAPE and a linear-trend forecast are calculated.'}};
K.makebuy=()=>{const a=[['Input','Value'],['Annual volume (units)',10000],['Make: fixed cost per year',500000],['Make: variable cost per unit',120],['Buy: price per unit',180],['Buy: transaction / management cost per year',50000],[],
 ['Total cost to make',F('B3+B2*B4','#,##0')],['Total cost to buy',F('B6+B2*B5','#,##0')],['Saving from best option',F('ABS(B8-B9)','#,##0')],['Indifference volume (units)',F('IFERROR((B3-B6)/(B5-B4),0)','#,##0')],['Cost decision',FS('IF(B8<B9,"Make is cheaper","Buy is cheaper")')],[],['Strategic check (1-5)','Score'],['Is it a core competence?',4],['Supply risk if bought',3],['Need for control / IP protection',4],['Average strategic score',F('AVERAGE(B15:B17)','0.0')],['Overall recommendation',FS('IF(AND(B8<B9,B18>=3),"Make",IF(B18>=4,"Make (strategic)","Buy"))')]];
 return {a,h:0,n:5,w:[42,18],tip:'Compare full costs. Above the indifference volume the option with lower variable cost wins. The strategic scores can override pure cost.'}};
K.nps=()=>{const a=[['Score (0-10)','Responses'],...[0,1,2,3,4,5,6,7,8,9,10].map((s,i)=>[s,[2,1,3,4,5,8,10,25,30,40,32][i]]),[],
 ['Total responses',F('SUM(B2:B12)')],['Promoters (9-10)',F('SUM(B11:B12)')],['Passives (7-8)',F('SUM(B9:B10)')],['Detractors (0-6)',F('SUM(B2:B8)')],['% promoters',F('B15/B14','0%')],['% detractors',F('B17/B14','0%')],['NPS',F('ROUND((B18-B19)*100,0)')],['Band',FS('IF(B20>=50,"Excellent",IF(B20>=30,"Great",IF(B20>=0,"Good","Needs work")))')]];
 return {a,h:0,n:11,w:[22,14],tip:'Enter how many customers gave each score 0-10. NPS = % promoters - % detractors (range -100 to +100).'}};


const FX={
score:[['Weighted score','= Weight x Rating','Each factor counts in proportion to its importance.'],['Total score','= SUM(weighted scores)','With weights totalling 1 and ratings 1-5, the total sits between 1 and 5; 2.5-3 is average.'],['Weight check','= IF(SUM(weights)=1,"OK",...)','Weights must add up to 1.00 (100%).'],['Rank','= RANK(score, all scores)','Orders factors from most to least important to act on.']],
matrix2x2:[['Quadrant','= IF(AND(X>=5.5,Y>=5.5),"High/High",...)','Each item is placed by comparing both scores with the 5.5 midpoint of a 1-10 scale.'],['Quadrant count','= COUNTIF(quadrant column, quadrant)','How many items fall in each quadrant.'],['Quadrant size','= SUMIF(quadrant column, quadrant, size)','Total value (revenue, budget, people) in each quadrant.']],
lists:[['Priority score','= Impact x Urgency','Both on 1-5, so priority runs from 1 to 25.'],['Rank','= RANK(priority, all priorities)','Which items to tackle first.'],['Section average','= AVERAGEIF(section, name, priority)','How pressing each section is overall.']],
canvas:[['Completeness','= COUNTA(filled blocks) / number of blocks','Share of the canvas you have filled in.'],['Average confidence','= AVERAGE(confidence 1-5)','How sure you are about the model overall.'],['Riskiest block','= INDEX(blocks, MATCH(MIN(confidence), confidence, 0))','The block with the lowest confidence: test it first.']],
steps:[['Due date','= Start + 7','Default one-week steps; edit to suit.'],['Days left','= IF(Status="Done",0,Due - TODAY())','Negative means overdue.'],['Overall progress','= AVERAGE(% complete)','Average completion across all steps.'],['Overdue steps','= COUNTIFS(days left,"<0",status,"<>Done")','Steps past their due date and not done.']],
kpi:[['Variance','= Actual - Target','Positive is above target for higher-is-better KPIs.'],['% of target','= Actual / Target (or Target / Actual when lower is better)','100% or more means target met.'],['RAG status','= IF(%>=100%,"Green",IF(%>=90%,"Amber","Red"))','Green met, Amber within 10%, Red more than 10% short.']],
gap:[['Gap','= Target - Current','How far each dimension must improve.'],['Weighted gap','= Gap x Weight','Gap scaled by importance.'],['Maturity vs target','= AVERAGE(current) / AVERAGE(target)','Overall progress towards the target state.']],
finance:[['Net cash flow','= Inflows - Outflows','Per year.'],['Discount factor','= 1 / (1 + r)^t','r is the discount rate (WACC), t the year.'],['Present value','= Net cash flow x Discount factor','Value of that year\'s cash today.'],['NPV','= SUM(present values)  (check: NPV(r, years 1-5) + year 0)','Above 0 creates value.'],['IRR','= IRR(net cash flows)','The rate at which NPV = 0; compare with your cost of capital.'],['Benefit-cost ratio','= PV of benefits / PV of costs','Above 1 means benefits exceed costs.'],['Payback year','= first year cumulative net cash >= 0','How long until the investment is recovered.']],
risk:[['Risk score','= Probability x Impact','Both on 1-5, so scores run 1-25.'],['Level','= IF(score>=15,"High",IF(score>=8,"Medium","Low"))','Standard banding for a 5x5 matrix.'],['Heat map cell','= COUNTIFS(probability, p, impact, i)','Number of risks in each cell of the 5x5 grid.']],
schedule:[['Start','= finish date of the predecessor task','Tasks start when their predecessor ends (finish-to-start).'],['End','= Start + Duration','In calendar days.'],['Weighted % complete','= SUMPRODUCT(duration, % complete) / SUM(duration)','Longer tasks count more.']],
okr:[['Key-result progress','= MAX(0, MIN(1, (Current - Start) / (Target - Start)))','Scored 0 to 1.'],['Objective score','= AVERAGE(its key-result scores)',''],['Grade','0.7+ on track, 0.4-0.7 progressing, below 0.4 at risk','Stretch OKRs are expected to land around 0.7.']],
burndown:[['Ideal remaining','= Total - Total / Sprint days x Day','A straight line from total scope to zero.'],['Completed that day','= Remaining yesterday - Remaining today',''],['Days needed','= Total / Average daily burn','Compare with sprint length to forecast finish.']],
moscow:[['Value per effort','= Value / Effort','Quick-win indicator.'],['Effort by category','= SUMIF(priority, "Must", effort) etc.',''],['Must share','= Must effort / Total effort','Should be 60% or less to leave contingency.']],
evm:[['CV (cost variance)','= EV - AC','Negative = over budget.'],['SV (schedule variance)','= EV - PV','Negative = behind schedule.'],['CPI','= EV / AC','Below 1 = over budget.'],['SPI','= EV / PV','Below 1 = behind schedule.'],['EAC','= BAC / CPI','Forecast final cost if current efficiency continues.'],['ETC','= EAC - AC','Cost still to come.'],['VAC','= BAC - EAC','Expected overrun (negative) or saving.'],['TCPI','= (BAC - EV) / (BAC - AC)','Efficiency needed on remaining work to finish on budget.']],
pert:[['Expected time (E)','= (O + 4M + P) / 6','Beta-distribution estimate.'],['Standard deviation','= (P - O) / 6',''],['Path standard deviation','= SQRT(SUM of variances on the critical path)',''],['Probability of meeting target','= NORMDIST(target, path E, path SD, TRUE)',''],['80% confidence duration','= NORMINV(0.8, path E, path SD)','Use for commitments.']],
wbs:[['Level','= number of dots in the WBS code + 1','1 = deliverable, 2 = work package.'],['Cost','= Hours x Rate','For work packages.'],['Roll-up','= SUMPRODUCT((code starts with parent & ".") x values)','Deliverable totals add up their work packages.']],
raci:[['# Accountable','= COUNTIF(row, "A")','Must be exactly 1.'],['# Responsible','= COUNTIF(row, "R")','Must be at least 1.'],['Check','= IF(A=1, IF(R>=1,"OK","Add a Responsible"), "Need exactly one A")','']],
raid:[['Days open','= IF(Status="Closed", 0, TODAY() - Raised)',''],['Open by type','= COUNTIFS(type, x, status, "Open")','']],
bcg:[['Relative market share','= Your share / Largest rival\'s share','Above 1.0 means you are the market leader.'],['Quadrant','= IF(AND(RMS>=1, growth>=10%),"Star", IF(RMS>=1,"Cash Cow", IF(growth>=10%,"Question Mark","Dog")))','Thresholds are conventional; adjust for your industry.'],['Portfolio share','= Unit revenue / Total revenue','']],
space:[['Dimension average','= AVERAGE(factor scores)','FS and IS scored +1 to +7; CA and ES -1 to -7.'],['X axis','= CA average + IS average',''],['Y axis','= FS average + ES average',''],['Posture','X>=0,Y>=0 Aggressive; X<0,Y>=0 Conservative; X<0,Y<0 Defensive; X>=0,Y<0 Competitive','']],
breakeven:[['Contribution per unit','= Price - Variable cost',''],['Contribution margin ratio','= Contribution / Price',''],['Break-even units','= Fixed costs / Contribution per unit',''],['Break-even revenue','= Break-even units x Price',''],['Profit','= Units x Contribution - Fixed costs',''],['Margin of safety','= (Expected units - Break-even units) / Expected units','How far sales can fall before a loss.']],
dupont:[['Net profit margin','= Net income / Sales',''],['Asset turnover','= Sales / Average total assets',''],['Equity multiplier','= Average total assets / Average equity','Measures leverage.'],['ROE','= Margin x Turnover x Multiplier  (= Net income / Equity)','']],
eva:[['NOPAT','= EBIT x (1 - Tax rate)',''],['Capital charge','= Invested capital x WACC',''],['EVA','= NOPAT - Capital charge','Positive = value created.'],['ROIC','= NOPAT / Invested capital',''],['Spread','= ROIC - WACC','']],
fmea:[['RPN','= Severity x Occurrence x Detection','Each 1-10, so RPN runs 1-1000.'],['Priority','= IF(RPN>=200,"Critical",IF(RPN>=100,"High",IF(RPN>=50,"Medium","Low")))','Also act on any severity of 9-10.']],
pareto:[['% of total','= Count / SUM(counts)',''],['Cumulative %','= running SUM / total','Data must be sorted largest first.'],['Class','= IF(cumulative<=80%,"Vital few","Useful many")','']],
ltv:[['Customer lifetime (months)','= 1 / Monthly churn',''],['LTV','= ARPU x Gross margin / Monthly churn',''],['LTV / CAC','= LTV / CAC','3 or more is healthy.'],['CAC payback (months)','= CAC / (ARPU x Gross margin)','Under 12 months is healthy.']],
learning:[['Exponent b','= LOG(learning rate) / LOG(2)','80% rate gives b = -0.322.'],['Unit cost of the nth unit','= C1 x n^b','Cost falls by (1 - rate) every time volume doubles.'],['Cumulative cost','= C1 x n^(b+1) / (b+1)','Approximate total for the first n units.'],['Average cost','= Cumulative cost / n','']],
ev:[['Probability x payoff','= Probability x Payoff',''],['Expected value','= SUMIF(option, x, probability x payoff)','Long-run average outcome of each option.'],['Probability check','= SUMIF(option, x, probability) = 100%',''],['Worst case','= MIN(payoffs of the option)','Use with EV when risk appetite is low.']],
wsjf:[['Cost of delay','= User-business value + Time criticality + Risk reduction',''],['WSJF','= Cost of delay / Job size','Do the highest WSJF first.']],
sigma:[['DPU','= Defects / Units',''],['DPO','= Defects / (Units x Opportunities)',''],['DPMO','= DPO x 1,000,000',''],['Yield','= 1 - DPO',''],['Sigma level','= NORMSINV(1 - DPO) + 1.5','Includes the conventional 1.5 sigma long-term shift; 6 sigma = 3.4 DPMO.']],
oee:[['Availability','= (Planned time - Downtime) / Planned time',''],['Performance','= Ideal cycle time x Total units / Run time',''],['Quality','= Good units / Total units',''],['OEE','= Availability x Performance x Quality','85% is world class.']],
forecast:[['Moving-average forecast','= AVERAGE(previous n actuals)','n is the window in cell B1.'],['Error','= Actual - Forecast',''],['MAPE','= AVERAGE(ABS(error) / Actual)','Under 10% is good accuracy.'],['Linear trend','= FORECAST(next period, actuals, periods)','Least-squares straight line.']],
makebuy:[['Total cost to make','= Fixed cost + Volume x Variable cost',''],['Total cost to buy','= Management cost + Volume x Price',''],['Indifference volume','= (Make fixed - Buy fixed) / (Buy price - Make variable)','Volume where both cost the same.']],
nps:[['Promoters','= responses scoring 9-10',''],['Detractors','= responses scoring 0-6',''],['NPS','= (% promoters - % detractors) x 100','Ranges from -100 to +100.']]};

function build(fw){const fn=K[fw.k]||K.score;const t=fn(fw.p||[],fw.n);return t}

function xlsx(fw,cats,all){const t=build(fw);const wn=(fw.with||[]).map(i=>(all||[]).find(x=>x.id===i)).filter(Boolean).map(x=>x.n).join(', ');const wb=XLSX.utils.book_new();
 const g=[['StratAtlas template',fw.n],['Category',cats[fw.c]],[],['About',fw.about||''],[],['Why use it',fw.why],['What you get',fw.out||''],['When to use it',fw.when],['Typical triggers',fw.trig||''],['Time needed',fw.time||''],['Where to use it',fw.where],['Who uses it',fw.who||''],[],['Inputs you need',fw.in||''],['Common mistakes',fw.mis||''],['Often used with',wn],[],['How to use it','']];
 fw.how.forEach((h,i)=>g.push([`Step ${i+1}`,h]));
 g.push([],['Worksheet tip',t.tip],['Note','Inputs: overwrite the sample values in the Worksheet tab. Cells with formulas recalculate when opened in Excel, Google Sheets or LibreOffice.'],[],['Made with','StratAtlas - strategy framework atlas']);
 const gs=XLSX.utils.aoa_to_sheet(g);gs['!cols']=[{wch:18},{wch:110}];XLSX.utils.book_append_sheet(wb,gs,'Guide');
 const ws=XLSX.utils.aoa_to_sheet(t.a);ws['!cols']=t.w.map(w=>({wch:w}));XLSX.utils.book_append_sheet(wb,ws,'Worksheet');
 const act=[['Decision / next action','Owner','Due date','Status','Linked worksheet item']];for(let i=0;i<8;i++)act.push(['','','','Open','']);
 act.push([],['Open actions',F('COUNTIF(D2:D9,"Open")')],['Done actions',F('COUNTIF(D2:D9,"Done")')]);
 const as=XLSX.utils.aoa_to_sheet(act);as['!cols']=[{wch:44},{wch:16},{wch:12},{wch:10},{wch:30}];XLSX.utils.book_append_sheet(wb,as,'Actions');
 const fr=[['Measure','Formula','What it means']].concat((FX[fw.k]||FX.score).map(x=>[x[0],x[1],x[2]]));const fsh=XLSX.utils.aoa_to_sheet(fr);fsh['!cols']=[{wch:30},{wch:70},{wch:60}];XLSX.utils.book_append_sheet(wb,fsh,'Formulas');
 wb.Workbook={CalcPr:{fullCalcOnLoad:true}};
 return new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})])}

/* ---- DOCX ---- */
const x=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const run=(t,o={})=>`<w:r><w:rPr>${o.b?'<w:b/>':''}${o.c?`<w:color w:val="${o.c}"/>`:''}<w:sz w:val="${o.s||22}"/><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/></w:rPr><w:t xml:space="preserve">${x(t)}</w:t></w:r>`;
const para=(t,o={})=>`<w:p><w:pPr><w:spacing w:after="${o.a==null?120:o.a}" w:before="${o.bf||0}"/>${o.num?'<w:ind w:left="360" w:hanging="360"/>':''}</w:pPr>${run(t,o)}</w:p>`;
const cell=(t,o={})=>`<w:tc><w:tcPr><w:tcW w:w="${o.w||2000}" w:type="dxa"/>${o.fill?`<w:shd w:val="clear" w:color="auto" w:fill="${o.fill}"/>`:''}</w:tcPr><w:p><w:pPr><w:spacing w:after="40"/></w:pPr>${run(t,{b:o.b,s:18,c:o.c})}</w:p></w:tc>`;
function table(head,rows){const W=Math.floor(9600/head.length);
 const b='<w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(k=>`<w:${k} w:val="single" w:sz="4" w:color="999999"/>`).join('')+'</w:tblBorders>';
 return `<w:tbl><w:tblPr><w:tblW w:w="9600" w:type="dxa"/>${b}</w:tblPr><w:tblGrid>${head.map(()=>`<w:gridCol w:w="${W}"/>`).join('')}</w:tblGrid><w:tr><w:trPr><w:tblHeader/></w:trPr>${head.map(h=>cell(h,{b:1,fill:'111111',c:'FFFFFF',w:W})).join('')}</w:tr>${rows.map(r=>`<w:tr><w:trPr><w:trHeight w:val="400"/></w:trPr>${head.map((_,i)=>cell(r[i]||'',{w:W})).join('')}</w:tr>`).join('')}</w:tbl>${para('',{a:120})}`}
async function docx(fw,cats,all){const t=build(fw);const wn=(fw.with||[]).map(i=>(all||[]).find(x=>x.id===i)).filter(Boolean).map(x=>x.n);const hdr=t.a[t.h].map(String).slice(0,7);
 const rows=[];for(let i=1;i<=Math.min(t.n,16);i++){const r=t.a[t.h+i]||[];const f=r[0];rows.push([typeof f==='object'?(f.v||''):String(f==null?'':f)])}
 let b='';
 b+=para('STRATATLAS TEMPLATE',{s:18,c:'FF4A1C',b:1,a:40});
 b+=para(fw.n,{s:44,b:1,a:60});
 b+=para(cats[fw.c],{s:22,c:'666666',a:240});
 if(fw.about){b+=para('About this framework',{s:26,b:1,bf:160,a:60});b+=para(fw.about)}
 [['Why use it',fw.why+(fw.out?' What you get: '+fw.out+'.':'')],['When to use it',fw.when+(fw.trig?' Typical triggers: '+fw.trig:'')+(fw.time?' Time needed: '+fw.time+'.':'')],['Where to use it',fw.where+(fw.who?' Who uses it: '+fw.who+'.':'')],['Inputs you need',fw.in?fw.in+'.':''],['Common mistakes to avoid',fw.mis?fw.mis+'.':''],['Often used with',wn.join(', ')]].filter(x=>x[1]).forEach(([h,v])=>{b+=para(h,{s:26,b:1,bf:160,a:60});b+=para(v)});
 b+=para('How to use it',{s:26,b:1,bf:160,a:60});fw.how.forEach((h,i)=>b+=para(`${i+1}.  ${h.replace(/\.$/,'')}.`,{num:1}));
 b+=para('Worksheet',{s:26,b:1,bf:240,a:60});b+=para(t.tip,{c:'555555',s:20});b+=table(hdr,rows);
 b+=para('Scores and calculations: use the matching Excel template from StratAtlas — it computes every total automatically.',{s:18,c:'777777'});
 b+=para('Formulas explained',{s:26,b:1,bf:240,a:60});b+=table(['Measure','Formula','What it means'],(FX[fw.k]||FX.score));
 b+=para('Decisions and next actions',{s:26,b:1,bf:240,a:60});b+=table(['Decision / action','Owner','Due date','Status'],[[],[],[],[],[]]);
 b+=para('Notes',{s:26,b:1,bf:240,a:60});for(let i=0;i<5;i++)b+=para('______________________________________________________________________________',{c:'BBBBBB'});
 const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${b}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`;
 const z=new JSZip();
 z.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
 z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
 z.file('word/document.xml',doc);
 return await z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}

/* ---- Ad template ---- */
const AD_FIELDS=[['Title','Short headline of your requirement (max 80 characters)'],['Category','Consulting / Strategy project / PMO / Training / Hiring / Partnership / Other'],['Description','What you need, scope, timeline (max 600 characters)'],['Budget (INR)','Number or range, e.g. 50000-80000'],['Country','e.g. India'],['State','e.g. Telangana'],['City','e.g. Hyderabad'],['Postal code','e.g. 500081'],['Contact name','Your name'],['Contact email','name@company.com'],['Contact phone','+91 ...'],['Website (optional)','https://...']];
function adTemplate(){const wb=XLSX.utils.book_new();
 const a=[['Field','Your value','Instructions']];AD_FIELDS.forEach(([f,h])=>a.push([f,'',h]));
 a.push([],['Characters used in Title',F('LEN(B2)')],['Characters used in Description',F('LEN(B4)')],['Ready to upload?',FS('IF(AND(LEN(B2)>0,LEN(B2)<=80,LEN(B4)>0,LEN(B4)<=600,LEN(B6)>0,LEN(B8)>0,LEN(B10)>0,ISNUMBER(SEARCH("@",B11))),"Yes - upload this file","No - fill required fields")')]);
 const ws=XLSX.utils.aoa_to_sheet(a);ws['!cols']=[{wch:26},{wch:60},{wch:60}];XLSX.utils.book_append_sheet(wb,ws,'Ad');
 const r=XLSX.utils.aoa_to_sheet([['StratAtlas Marketplace - ad rules'],['1. Pay first (Standard Rs 199 or Pinned Rs 499), then upload this filled file.'],['2. Keep the field names in column A unchanged. Fill column B only.'],['3. Ads are reviewed by an admin before they go live.'],['4. Every ad is deleted automatically 72 hours after it is published.'],['5. Pinned ads show at the top and bottom of every marketplace page.'],['6. No misleading, illegal or personal-data-harvesting content.']]);r['!cols']=[{wch:90}];XLSX.utils.book_append_sheet(wb,r,'Rules');
 return new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})])}
function parseAd(buf){const wb=XLSX.read(buf,{type:'array'});const ws=wb.Sheets['Ad']||wb.Sheets[wb.SheetNames[0]];const rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:''});
 const o={};rows.forEach(r=>{const k=String(r[0]||'').trim();AD_FIELDS.forEach(([f])=>{if(k===f)o[f]=String(r[1]==null?'':r[1]).trim()})});return o}

window.TPL={xlsx,docx,adTemplate,parseAd,AD_FIELDS,build,FX};
})();
