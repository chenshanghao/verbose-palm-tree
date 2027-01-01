'use strict';

let demo = null,
  showTimer = 0;
function demoGate(id) {
  const a = CASES[id];
  show(
    '跟诊示范 · 病例 ' + pad(id + 1),
    `<div class="lessonIntro"><img src="${ART[0][id]}" alt=""><div><h3>${a.title}</h3><p>${a.name} · ${a.sex} · ${a.age} 岁</p></div></div><p>示范将展示参考诊断和处置，支持暂停和逐步回看。观看时暂停接诊计时，保留你的作答，不计入成绩。</p>`,
    B('close', '继续自练', 'outline') + B('startDemo:' + id, I('Play', 16) + '播放示范', 'primary'),
    'narrow',
    'lessonGate',
  );
}
function beginDemo(id) {
  const a = CASES[id];
  demo = { a, frames: lesson(a), idx: 0, time: 0, speed: 1, playing: true, end: false };
  show(
    '跟诊示范 · ' + a.title,
    '<div id="movie"></div><div class="track" id="track"></div><div id="movieBtns" class="row between"></div>',
    '',
    'theater',
    'lesson',
  );
  frame(0);
  clearInterval(showTimer);
  showTimer = setInterval(tickDemo, 90);
}
function frame(i) {
  const d = demo;
  d.idx = Math.min(d.frames.length - 1, Math.max(0, i));
  d.time = 0;
  d.end = false;
  const [phase, title, body, art, overlay, badge] = d.frames[d.idx],
    id = d.a.id;
  d.duration = Math.min(13800, Math.max(4450, 1600 + (body.length + title.length) * 152));
  d.last = performance.now();
  by('movie').innerHTML =
    `<div class="film">${art === 'idle' || art === 'talk' ? `<img alt="${d.a.name}" src="${ART[0][id]}">${art === 'talk' ? '<img class="dialogFrame" alt="" src="' + ART[1][id] + '">' : ''}<div class="overlay">${wave()}${overlay}</div>` : `<div class="animPanel">${diagram(art, d.a)}<b>${overlay}</b><small>动画示意 · 仅供教学</small></div>`}<span class="filmBadge">${badge}</span></div>
 <div class="lessonText"><div class="row between"><b>${phase}</b><small>${d.idx + 1} / ${d.frames.length}</small></div><h3>${title}</h3><p>${body}</p></div>`;
  by('track').innerHTML = d.frames
    .map((f, j) =>
      B(
        'seek:' + j,
        '<span style="width:' +
          (j < d.idx ? '100' : '0') +
          '%" ' +
          (j === d.idx ? 'id="durationBar"' : '') +
          '></span>',
        'chapter',
        j + 1 + ' · ' + f[0],
      ),
    )
    .join('');
  filmControls();
  modal.querySelector('.modalBody').scrollTop = 0;
}
function filmControls() {
  const d = demo;
  by('movieBtns').innerHTML =
    `<div class="row">${B('prevDemo', I('SkipBack', 18), 'subtle', '上一段')}${B('playDemo', I(d.end ? 'RotateCcw' : d.playing ? 'Pause' : 'Play', 18) + (d.end ? '重播' : d.playing ? '暂停' : '播放'), 'primary')}${B('nextDemo', I('SkipForward', 18), 'subtle', '下一段')}</div><div class="row">${B('speedDemo', d.speed + '×', 'teal', '切换播放速度')}${B('close', '结束示范', 'outline')}</div>`;
  modal.classList.toggle('freeze', !d.playing);
}
function tickDemo() {
  if (dialogMode !== 'lesson' || !demo || !modal.open) {
    clearInterval(showTimer);
    return;
  }
  let d = demo,
    now = performance.now();
  if (d.playing && !document.hidden) {
    d.time += Math.min(now - d.last, 210) * d.speed;
    by('durationBar').style.width = Math.min(100, (d.time / d.duration) * 100) + '%';
    if (d.time >= d.duration) {
      if (d.idx === d.frames.length - 1) {
        d.playing = false;
        d.end = true;
        filmControls();
      } else frame(d.idx + 1);
    }
  }
  d.last = now;
}
function demoAct(a, i) {
  switch (a) {
    case 'demo':
      demoGate(i);
      return;
    case 'startDemo':
      beginDemo(i);
      return;
    case 'seek':
      frame(i);
      return;
    case 'playDemo':
      if (demo.end) {
        demo.playing = true;
        frame(0);
      } else {
        demo.playing = !demo.playing;
        filmControls();
      }
      return;
    case 'nextDemo':
      frame(demo.idx + 1);
      return;
    case 'prevDemo':
      frame(demo.idx - 1);
      return;
    case 'speedDemo':
      demo.speed = demo.speed === 2 ? 0.75 : demo.speed === 0.75 ? 1 : demo.speed + 0.5;
      filmControls();
      return;
  }
}
document.addEventListener('keydown', (e) => {
  if (dialogMode !== 'lesson' || e.repeat) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    frame(demo.idx + (e.key === 'ArrowLeft' ? -1 : 1));
  } else if (e.code === 'Space') {
    e.preventDefault();
    demoAct('playDemo');
  }
});
