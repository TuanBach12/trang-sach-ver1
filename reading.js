/* Active reading time; each session has a unique ID so restored backups won't double-count. */
Object.assign(icons,{clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>'});
document.querySelectorAll('[data-icon="clock"]').forEach(n=>n.innerHTML=icon('clock'));
const readingKey='trangsach-reading-sessions-v1';
function validReadingLog(log){const cleaned={};if(!log||typeof log!=='object'||Array.isArray(log))return cleaned;for(const [id,v] of Object.entries(log)){if(id==='__proto__'||id==='constructor'||id==='prototype')continue;if(!v||typeof v.day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v.day)||typeof v.bookId!=='string'||typeof v.title!=='string'||!Number.isFinite(v.ms)||v.ms<0)continue;cleaned[id]={day:v.day,bookId:v.bookId,title:v.title.slice(0,300),ms:v.ms}}return cleaned}
function mergeReadingLogs(a,b){const out=validReadingLog(a);for(const [id,x] of Object.entries(validReadingLog(b)))if(!out[id]||out[id].ms<x.ms)out[id]=x;return out}
function restoreReadingCheckpoint(){prefs.readingSessions=mergeReadingLogs(prefs.readingSessions,get(readingKey,{}))}
function checkpointReading(){try{localStorage.setItem(readingKey,JSON.stringify(prefs.readingSessions||{}))}catch{}}
restoreReadingCheckpoint();
function dayKey(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function recentDays(){return Array.from({length:7},(_,i)=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(6-i));return {key:dayKey(d),label:d.toLocaleDateString('vi-VN',{weekday:'short'}),date:d}})}
function compactDuration(ms){let seconds=Math.floor(ms/1000),h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60);return h?(h+' giờ'+(m?' '+m+' phút':'')):m?m+' phút':seconds?seconds+' giây':'0 phút'}
function elapsedClock(ms){let t=Math.floor(ms/1000),h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return (h?h+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
function records(){return Object.values(prefs.readingSessions||{})}
function totalOf(list){return list.reduce((n,v)=>n+v.ms,0)}
function refreshReadTime(){const el=$('reading-today');if(el)el.textContent=compactDuration(totalOf(records().filter(x=>x.day===dayKey())))}
let clockBook=null,clockRunId=null,manualPause=false,clockStart=null,elapsedSession=0,clockDirty=false,lastPersist=0;
function accountTime(){const now=performance.now();if(clockStart===null)return;const delta=Math.min(3000,Math.max(0,now-clockStart));clockStart=now;if(!clockBook||delta===0)return;elapsedSession+=delta;prefs.readingSessions??={};const day=dayKey(),id=clockRunId+'-'+day;if(!prefs.readingSessions[id])prefs.readingSessions[id]={day,bookId:clockBook.id,title:clockBook.title,ms:0};prefs.readingSessions[id].ms+=delta;clockDirty=true}
function flushRead(){if(!clockDirty)return;checkpointReading();save();clockDirty=false;lastPersist=performance.now();refreshReadTime()}
function updateClockDisplay(){const timer=$('reading-timer');if(!timer)return;$('timer-value').textContent=elapsedClock(elapsedSession);timer.classList.toggle('paused',manualPause||clockStart===null);$('timer-state').textContent=manualPause?'▶':'Ⅱ';timer.setAttribute('aria-label',manualPause?'Tiếp tục đếm giờ đọc':'Tạm dừng đếm giờ đọc');timer.title=manualPause?'Tiếp tục đếm giờ đọc':'Tạm dừng đếm giờ đọc'}
function syncReadingClock(){accountTime();const shouldRun=!!clockBook&&!!current&&!$('reader').hidden&&!document.hidden&&!manualPause;if(shouldRun&&clockStart===null)clockStart=performance.now();if(!shouldRun&&clockStart!==null){clockStart=null;flushRead()}updateClockDisplay()}
function stopReadingClock(){accountTime();clockStart=null;flushRead();clockBook=null;clockRunId=null;manualPause=false;elapsedSession=0;updateClockDisplay()}
function startReadingClock(book){stopReadingClock();if(!book)return;clockBook={id:book.id,title:book.title};clockRunId=newId();manualPause=false;elapsedSession=0;syncReadingClock()}
$('reading-timer').onclick=()=>{if(!clockBook)return;accountTime();manualPause=!manualPause;syncReadingClock();flushRead();toast(manualPause?'Đã tạm dừng đếm giờ đọc':'Đã tiếp tục đếm giờ đọc')};
document.addEventListener('visibilitychange',()=>{syncReadingClock();if(document.hidden)flushRead()});
window.addEventListener('pagehide',()=>{accountTime();clockStart=null;flushRead()});
window.addEventListener('pageshow',syncReadingClock);
setInterval(()=>{if(!clockBook)return;syncReadingClock();if(clockDirty&&performance.now()-lastPersist>=5000)flushRead()},1000);
const timerOpen=openBook;openBook=async function(id){stopReadingClock();await timerOpen(id);if(current?.id===id&&!$('reader').hidden)startReadingClock(current)};
const timerBack=back;back=function(){stopReadingClock();timerBack();refreshReadTime()};$('back').onclick=back;
const timerRender=render;render=function(){timerRender();refreshReadTime()};
$('reading-stats').onclick=()=>{accountTime();flushRead();showReadingStats()};
function showReadingStats(){const all=records(),days=recentDays(),today=totalOf(all.filter(x=>x.day===dayKey())),week=totalOf(all.filter(x=>days.some(d=>d.key===x.day))),life=totalOf(all),daily=days.map(d=>({...d,ms:totalOf(all.filter(x=>x.day===d.key))}));const max=Math.max(60000,...daily.map(d=>d.ms));const books=new Map();for(const r of all){const b=books.get(r.bookId)||{title:r.title,ms:0,id:r.bookId};b.ms+=r.ms;books.set(r.bookId,b)}const rows=[...books.values()].filter(b=>b.ms>=1000).sort((a,b)=>b.ms-a.ms);function summary(label,ms){const t=compactDuration(ms);return '<div><span>'+label+'</span><strong class="'+(t.length>12?'long-time':'')+'">'+esc(t)+'</strong></div>'}
modal('Thời gian đọc','<div class="reading-summary">'+summary('Hôm nay',today)+summary('7 ngày qua',week)+summary('Tổng cộng',life)+'</div><h3 class="reading-modal-heading">7 ngày gần đây</h3><div class="reading-chart" aria-label="Biểu đồ thời gian đọc bảy ngày">'+daily.map(d=>'<div class="reading-chart-day" title="'+esc(d.key+': '+compactDuration(d.ms))+'"><span>'+esc(d.ms>=3600000?(d.ms/3600000).toFixed(1)+'h':Math.floor(d.ms/60000)+'p')+'</span><div class="reading-chart-track"><span style="height:'+Math.min(100,d.ms/max*100)+'%"></span></div><span class="reading-chart-label">'+esc(d.label)+'</span></div>').join('')+'</div><h3 class="reading-modal-heading">Theo từng sách</h3><div class="reading-book-list">'+(rows.length?rows.map(b=>{let book=data.find(x=>x.id===b.id);return '<div class="reading-book-row">'+(book?.cover?'<img alt="" src="'+esc(book.cover)+'">':'')+'<span class="reading-book-title">'+esc(book?.title||b.title)+'</span><b>'+esc(compactDuration(b.ms))+'</b></div>'}).join(''):'<p class="note">Mở một cuốn sách để bắt đầu tính thời gian đọc.</p>')+'</div><p class="note">Tự động đếm khi trang đọc đang mở và hiển thị. Có thể tạm dừng bằng nút đồng hồ trong trang đọc.</p>')}
refreshReadTime();
