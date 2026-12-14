'use strict';
const $=s=>document.querySelector(s),slides=[...document.querySelectorAll('section')],music=$('#music');
const flow={
  "12": [
    {
      "seconds": 30,
      "type": "think",
      "label": "獨立思考",
      "title": "先寫下一句話",
      "text": "我選＿＿，最重要的理由是＿＿。",
      "sub": "請先保留答案，等大家一起表態。"
    },
    {
      "seconds": 15,
      "type": "speak",
      "label": "同時表態",
      "title": "三、二、一，請比手勢",
      "text": "比 1 選 A　　比 2 選 B",
      "sub": "請記住自己的選擇。"
    },
    {
      "seconds": 105,
      "type": "speak",
      "label": "聽取理由",
      "title": "你願意承擔哪個風險？",
      "text": "你剛才說的好處，值得你承擔什麼代價？",
      "sub": "請兩位各說 30 秒，再聽一個不同的理由。"
    }
  ],
  "13": [
    {
      "seconds": 45,
      "type": "speak",
      "label": "第一位",
      "title": "先替另一案說話",
      "text": "如果採用我沒選的方案，＿＿會得到＿＿，因為＿＿。",
      "sub": "另一位先聽，稍後要能轉述。"
    },
    {
      "seconds": 45,
      "type": "speak",
      "label": "交換",
      "title": "現在換另一位",
      "text": "想想看，還有誰的處境會因此不同？",
      "sub": "試著說出他實際會得到的好處。"
    },
    {
      "seconds": 100,
      "type": "speak",
      "label": "轉述",
      "title": "你聽到了什麼？",
      "text": "請用自己的話，說出鄰座替另一案提出的理由。",
      "sub": "請兩至三位分享，每位約 30 秒。"
    },
    {
      "seconds": 50,
      "type": "speak",
      "label": "追問",
      "title": "同樣是群演，需要都一樣嗎？",
      "text": "有人需要到場賺一班，有人可能更需要不必到場的收入。你會怎麼確認？",
      "sub": "再想想看，誰要接手完成這個鏡頭？"
    }
  ],
  "14": [
    {
      "seconds": 30,
      "type": "think",
      "label": "再想一次",
      "title": "這次你多考慮了誰？",
      "text": "我選＿＿。為了＿＿，我會請製片＿＿。",
      "sub": "可以維持原案，也可以改選。請給一項能執行的交代。"
    },
    {
      "seconds": 15,
      "type": "speak",
      "label": "重新表態",
      "title": "三、二、一，再比一次",
      "text": "比 1 選 A，90 人到場。比 2 選 B，10 人到場，另 10 人授權。",
      "sub": "先留下第二次的答案。"
    },
    {
      "seconds": 135,
      "type": "speak",
      "label": "製片等你的交代",
      "title": "請把兩次理由放在一起",
      "text": "你新增了哪個考量？製片今晚要替誰做哪件事？",
      "sub": "請維持原案的人先說。有改選者，也請說出影響你的那句話。"
    }
  ]
};
let page=0,step=0,remaining=0,running=false,deadline=0,started=false,completed=[];
let audioEnabled=false,muted=false,duck=false,audioFailed=false,fadeFrame=0,soundEpoch=0;
music.volume=0;const fmt=v=>String(Math.floor(v/60)).padStart(2,'0')+':'+String(Math.ceil(v)%60).padStart(2,'0');
function active(){return flow[page]?.[step]||null}function round(){return page===14?3:page===13?2:page===12?1:0}function canPlayMusic(n,t){return n!==3&&t==='think'}
function fade(target,ms,pauseAfter=false){cancelAnimationFrame(fadeFrame);const from=music.volume,t=performance.now();function tick(now){const f=Math.min(1,(now-t)/ms);music.volume=Math.max(0,Math.min(1,from+(target-from)*f));if(f<1)fadeFrame=requestAnimationFrame(tick);else if(pauseAfter)music.pause()}fadeFrame=requestAnimationFrame(tick)}
function stopSound(immediate=false){soundEpoch++;cancelAnimationFrame(fadeFrame);if(immediate){music.pause();music.volume=0}else fade(0,350,true)}
async function syncSound(){const epoch=++soundEpoch;if(!(running&&active()&&canPlayMusic(round(),active().type)&&audioEnabled&&!muted&&!audioFailed)){stopSound(active()?.type==='speak'||round()===3||!active());return}cancelAnimationFrame(fadeFrame);try{await music.play();if(epoch!==soundEpoch){music.pause();return}fade(duck?.06:.25,1000)}catch(e){if(epoch!==soundEpoch)return;audioFailed=true;stopSound(true);paint()}}

function paint(){
 const a=slides[page],st=active(),n=flow[page]?.length||0;
 $('#counter').textContent=String(page+1).padStart(2,'0')+' / 22';
 $('#prev').disabled=page===0;$('#next').disabled=page===21;
 $('#start').disabled=!st||remaining<=0;$('#reset').disabled=!st;
 $('#start').textContent=running?'暫停':'開始';
 $('#advance').style.visibility=st?'visible':'hidden';
 $('#advance').textContent=step<n-1?'下一步 · '+flow[page][step+1].label:'本關完成，下一幕';
 $('#mute').textContent=muted?'取消靜音':'靜音 M';
 $('#enable').textContent=audioEnabled?'已啟用':'啟用音訊';
 $('#soundState').textContent=audioFailed?'無法播放':muted?'已靜音':!audioEnabled?'配樂關':running&&st?.type==='think'&&page===12?'思考配樂':'配樂待命';
 $('.timebox').classList.toggle('hidden',!st);
 document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('selected',b.dataset.phase===a.dataset.phase));
 if(!st)return;
 $('#clock').textContent=remaining<=0?'請收束':String(Math.floor(Math.ceil(remaining)/60)).padStart(2,'0')+':'+String(Math.ceil(remaining)%60).padStart(2,'0');
 $('#stepLabel').textContent=st.label;$('#budget').textContent=running?'計時中':remaining<=0?'等候下一步':started?'已暫停':'按開始計時';
 const task=a.querySelector('.task');if(task.dataset.current!==String(step)){
 task.dataset.current=step;[...task.children].forEach((x,i)=>x.textContent=[(step+1)+' / '+n+'　'+st.label,st.title,st.text,st.sub][i])
 }
}
function pause(){if(running)remaining=Math.max(0,(deadline-performance.now())/1000);running=false;stopSound();paint()}
function start(){if(!active()||remaining<=0)return;if(running){pause();return}started=true;running=true;deadline=performance.now()+remaining*1000;syncSound();paint()}
function resetStep(){pause();remaining=active()?.seconds||0;started=false;paint()}
function show(i){pause();page=Math.max(0,Math.min(slides.length-1,i));step=0;started=false;completed=[];remaining=active()?.seconds||0;slides.forEach((s,n)=>s.hidden=n!==page);stopSound(true);paint();history.replaceState(null,'','#S'+String(page+1).padStart(2,'0'))}
function advance(){if(page===21)return;if(active()&&step<flow[page].length-1){pause();completed[step]=true;step++;remaining=active().seconds;started=false;stopSound(true);paint()}else show(page+1)}
function previous(){if(active()&&step>0){pause();step--;completed.fill(false,step);remaining=active().seconds;started=false;stopSound(true);paint()}else show(page-1)}
function toggleMute(){muted=!muted;syncSound();paint()}
function theme(){const light=document.documentElement.dataset.theme!=='light';document.documentElement.dataset.theme=light?'light':'dark';document.querySelectorAll('.word').forEach(x=>x.src='assets/word-'+(light?'light':'dark')+'.png');$('#theme').textContent=light?'深色':'淺色'}
$('#enable').onclick=async()=>{try{cancelAnimationFrame(fadeFrame);music.volume=0;await music.play();music.pause();audioEnabled=true;audioFailed=false;await syncSound()}catch(e){audioFailed=true;audioEnabled=false}paint()};music.addEventListener('error',()=>{audioFailed=true;stopSound(true);paint()});$('#start').onclick=start;$('#reset').onclick=resetStep;$('#advance').onclick=advance;$('#prev').onclick=()=>show(page-1);$('#next').onclick=()=>show(page+1);$('#mute').onclick=toggleMute;$('#theme').onclick=theme;
document.querySelectorAll('.tabs [data-phase]').forEach(button=>{button.onclick=()=>{const target=slides.findIndex(slide=>slide.dataset.phase===button.dataset.phase);if(target>=0)show(target)}});
document.addEventListener('keydown',e=>{if(e.target.closest('button,input,a')&&[' ','Enter'].includes(e.key))return;if(['ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();show(page+1)}if(['ArrowLeft','ArrowUp'].includes(e.key)){e.preventDefault();show(page-1)}if(e.key==='PageDown'||e.key.toLowerCase()==='n'){e.preventDefault();advance()}if(e.key==='PageUp'||e.key.toLowerCase()==='p'){e.preventDefault();previous()}if(e.key===' '){e.preventDefault();start()}if(e.key.toLowerCase()==='m')toggleMute();if(e.key.toLowerCase()==='d'){duck=!duck;syncSound()}if(e.key.toLowerCase()==='l')theme();if(e.key.toLowerCase()==='f'){if(!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{});else document.exitFullscreen()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});setInterval(()=>{if(!running)return;remaining=Math.max(0,(deadline-performance.now())/1000);if(remaining<=0){running=false;soundEpoch++;fade(0,1800,true)}paint()},100);function resize(){document.documentElement.style.setProperty('--scale',Math.min(innerWidth/1280,innerHeight/720))}addEventListener('resize',resize);resize();const target=Number(location.hash.replace('#S',''));show(Number.isFinite(target)&&target>0?target-1:0);
