// ========== 音乐数据 ==========
const musicList = [
  {
    name: '起风了',
    artist: '买辣椒也用券',
    src: 'mp3/music0.mp3',
    cover: 'img/record0.jpg',
    bg: 'img/bg0.png',
    mv: 'mp4/video0.mp4'
  },
  {
    name: '光年之外',
    artist: '邓紫棋',
    src: 'mp3/music1.mp3',
    cover: 'img/record1.jpg',
    bg: 'img/bg1.png',
    mv: 'mp4/video1.mp4'
  },
  {
    name: '晴天',
    artist: '周杰伦',
    src: 'mp3/music2.mp3',
    cover: 'img/record2.jpg',
    bg: 'img/bg2.png',
    mv: 'mp4/video2.mp4'
  },
  {
    name: '平凡之路',
    artist: '朴树',
    src: 'mp3/music3.mp3',
    cover: 'img/record3.jpg',
    bg: 'img/bg3.png',
    mv: 'mp4/video3.mp4'
  }
];

// ========== 播放模式 ==========
const MODE = {
  LOOP: 1,       // 列表循环
  SINGLE: 2,     // 单曲循环
  SHUFFLE: 3     // 随机播放
};

// ========== 全局状态 ==========
let currentIndex = 0;
let isPlaying = false;
let playMode = MODE.LOOP;
let volume = 0.8;
let isMuted = false;

// ========== DOM 元素 ==========
const audio = document.getElementById('audio');
const disc = document.getElementById('disc');
const discCover = document.getElementById('disc-cover');
const needle = document.getElementById('needle');
const songName = document.getElementById('song-name');
const songArtist = document.getElementById('song-artist');
const playIcon = document.getElementById('play-icon');
const btnPlay = document.getElementById('btn-play');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const btnMode = document.getElementById('btn-mode');
const btnList = document.getElementById('btn-list');
const btnVolume = document.getElementById('btn-volume');
const volumeIcon = document.getElementById('volume-icon');
const currentTimeEl = document.getElementById('current-time');
const totalTimeEl = document.getElementById('total-time');
const progressBar = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');
const progressThumb = document.getElementById('progress-thumb');
const progressBuffer = document.getElementById('progress-buffer');
const volumeBar = document.getElementById('volume-bar');
const volumeFill = document.getElementById('volume-fill');
const volumeThumb = document.getElementById('volume-thumb');
const bgLayer = document.getElementById('bg-layer');
const playlistEl = document.getElementById('playlist');
const sidebarPlaylist = document.getElementById('sidebar-playlist');
const playlistSidebar = document.getElementById('playlist-sidebar');
const sidebarOverlay = document.getElementById('sidebar-overlay');
const sidebarClose = document.getElementById('sidebar-close');
const mvModal = document.getElementById('mv-modal');
const mvVideo = document.getElementById('mv-video');
const mvTitle = document.getElementById('mv-title');
const mvClose = document.getElementById('mv-close');
const mvListEl = document.querySelector('.mv-list');

// 标签切换
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');

// ========== 工具函数 ==========

// 音频播放时间换算
function transTime(value) {
  var time = '';
  var h = parseInt(value / 3600);
  value %= 3600;
  var m = parseInt(value / 60);
  var s = parseInt(value % 60);
  if (h > 0) {
    time = formatTime(h + ':' + m + ':' + s);
  } else {
    time = formatTime(m + ':' + s);
  }
  return time;
}

// 格式化时间显示，补零对齐
function formatTime(value) {
  var time = '';
  var s = value.split(':');
  var i = 0;
  for (; i < s.length - 1; i++) {
    time += s[i].length == 1 ? '0' + s[i] : s[i];
    time += ':';
  }
  time += s[i].length == 1 ? '0' + s[i] : s[i];
  return time;
}

// ========== 初始化 ==========
function init() {
  // 设置初始音量
  audio.volume = volume;
  updateVolumeUI();

  // 渲染播放列表
  renderPlaylist();

  // 渲染MV列表
  renderMVList();

  // 加载第一首歌
  loadSong(0);

  // 绑定事件
  bindEvents();
}

// ========== 渲染播放列表 ==========
function renderPlaylist() {
  let html = '';
  musicList.forEach((song, index) => {
    html += `
      <li data-index="${index}" class="${index === currentIndex ? 'active' : ''}">
        <div class="song-index"><span>${index + 1}</span></div>
        <div class="song-details">
          <div class="song-title">${song.name}</div>
          <div class="song-artist-small">${song.artist}</div>
        </div>
      </li>
    `;
  });
  playlistEl.innerHTML = html;
  sidebarPlaylist.innerHTML = html;
}

// ========== 渲染MV列表 ==========
function renderMVList() {
  let html = '';
  musicList.forEach((song, index) => {
    html += `
      <div class="mv-item" data-index="${index}">
        <div class="mv-cover">
          <img src="${song.cover}" alt="${song.name}">
        </div>
        <div class="mv-name">${song.name} - ${song.artist}</div>
      </div>
    `;
  });
  mvListEl.innerHTML = html;
}

// ========== 加载歌曲 ==========
function loadSong(index) {
  currentIndex = index;
  const song = musicList[index];

  // 更新音频源
  audio.src = song.src;

  // 更新封面
  discCover.src = song.cover;

  // 更新歌曲信息
  songName.textContent = song.name;
  songArtist.textContent = song.artist;

  // 更新背景
  bgLayer.style.backgroundImage = `url(${song.bg})`;

  // 更新播放列表高亮
  updatePlaylistActive();

  // 如果正在播放则自动播放新歌
  if (isPlaying) {
    audio.play().catch(() => {});
  }
}

// ========== 更新播放列表高亮 ==========
function updatePlaylistActive() {
  // 主面板列表
  playlistEl.querySelectorAll('li').forEach((li, i) => {
    li.classList.toggle('active', i === currentIndex);
  });
  // 侧边栏列表
  sidebarPlaylist.querySelectorAll('li').forEach((li, i) => {
    li.classList.toggle('active', i === currentIndex);
  });
}

// ========== 播放/暂停 ==========
function togglePlay() {
  if (isPlaying) {
    pauseSong();
  } else {
    playSong();
  }
}

function playSong() {
  isPlaying = true;
  audio.play().catch(() => {});
  playIcon.src = 'img/暂停.png';
  disc.classList.remove('paused');
  disc.classList.add('playing');
  needle.classList.remove('needle-paused');
  needle.classList.add('needle-playing');
  btnPlay.classList.add('is-playing');
}

function pauseSong() {
  isPlaying = false;
  audio.pause();
  playIcon.src = 'img/继续播放.png';
  disc.classList.remove('playing');
  disc.classList.add('paused');
  needle.classList.remove('needle-playing');
  needle.classList.add('needle-paused');
  btnPlay.classList.remove('is-playing');
}

// ========== 上一首/下一首 ==========
function prevSong() {
  let index;
  if (playMode === MODE.SHUFFLE) {
    index = Math.floor(Math.random() * musicList.length);
    if (musicList.length > 1) {
      while (index === currentIndex) {
        index = Math.floor(Math.random() * musicList.length);
      }
    }
  } else {
    index = (currentIndex - 1 + musicList.length) % musicList.length;
  }
  loadSong(index);
  if (isPlaying) playSong();
}

function nextSong() {
  let index;
  if (playMode === MODE.SHUFFLE) {
    index = Math.floor(Math.random() * musicList.length);
    if (musicList.length > 1) {
      while (index === currentIndex) {
        index = Math.floor(Math.random() * musicList.length);
      }
    }
  } else {
    index = (currentIndex + 1) % musicList.length;
  }
  loadSong(index);
  if (isPlaying) playSong();
}

// ========== 播放模式切换 ==========
function toggleMode() {
  playMode = playMode % 3 + 1;
  updateModeUI();
}

function updateModeUI() {
  btnMode.querySelector('img').src = `img/mode${playMode}.png`;
  const modeNames = { 1: '列表循环', 2: '单曲循环', 3: '随机播放' };
  btnMode.title = modeNames[playMode];
}

// ========== 进度条 ==========
function updateProgress() {
  if (audio.duration) {
    const percent = (audio.currentTime / audio.duration) * 100;
    progressFill.style.width = percent + '%';
    currentTimeEl.textContent = transTime(audio.currentTime);
  }
}

function setProgress(e) {
  const rect = progressBar.getBoundingClientRect();
  const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
  const percent = x / rect.width;
  if (audio.duration) {
    audio.currentTime = percent * audio.duration;
  }
}

// ========== 音量控制 ==========
function setVolume(e) {
  const rect = volumeBar.getBoundingClientRect();
  const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
  volume = x / rect.width;
  audio.volume = volume;
  isMuted = volume === 0;
  updateVolumeUI();
}

function toggleMute() {
  isMuted = !isMuted;
  audio.muted = isMuted;
  updateVolumeUI();
}

function updateVolumeUI() {
  const displayVolume = isMuted ? 0 : volume;
  volumeFill.style.width = (displayVolume * 100) + '%';
  if (isMuted || displayVolume === 0) {
    volumeIcon.src = 'img/静音.png';
  } else {
    volumeIcon.src = 'img/音量.png';
  }
}

// ========== MV播放 ==========
function playMV(index) {
  const song = musicList[index];
  // 暂停音乐
  if (isPlaying) pauseSong();
  // 设置MV
  mvTitle.textContent = song.name + ' - ' + song.artist;
  mvVideo.src = song.mv;
  mvModal.classList.remove('hidden');
  mvVideo.play().catch(() => {});
}

function closeMV() {
  mvVideo.pause();
  mvVideo.src = '';
  mvModal.classList.add('hidden');
}

// ========== 侧边栏 ==========
function openSidebar() {
  playlistSidebar.classList.remove('hidden');
  sidebarOverlay.classList.remove('hidden');
}

function closeSidebar() {
  playlistSidebar.classList.add('hidden');
  sidebarOverlay.classList.add('hidden');
}

// ========== 绑定事件 ==========
function bindEvents() {
  // 播放/暂停
  btnPlay.addEventListener('click', togglePlay);

  // 上一首/下一首
  btnPrev.addEventListener('click', prevSong);
  btnNext.addEventListener('click', nextSong);

  // 播放模式
  btnMode.addEventListener('click', toggleMode);

  // 播放列表按钮（移动端）
  btnList.addEventListener('click', openSidebar);
  sidebarClose.addEventListener('click', closeSidebar);
  sidebarOverlay.addEventListener('click', closeSidebar);

  // 音频事件
  audio.addEventListener('timeupdate', updateProgress);
  audio.addEventListener('loadedmetadata', () => {
    totalTimeEl.textContent = transTime(audio.duration);
  });
  audio.addEventListener('progress', () => {
    // 更新缓冲进度
    if (audio.buffered.length > 0 && audio.duration) {
      const bufferedEnd = audio.buffered.end(audio.buffered.length - 1);
      const percent = (bufferedEnd / audio.duration) * 100;
      progressBuffer.style.width = percent + '%';
    }
  });
  audio.addEventListener('ended', () => {
    if (playMode === MODE.SINGLE) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    } else {
      nextSong();
      playSong();
    }
  });

  // 进度条拖拽
  let isDraggingProgress = false;
  progressBar.addEventListener('mousedown', (e) => {
    isDraggingProgress = true;
    setProgress(e);
  });
  document.addEventListener('mousemove', (e) => {
    if (isDraggingProgress) setProgress(e);
  });
  document.addEventListener('mouseup', () => {
    isDraggingProgress = false;
  });

  // 触摸支持 - 进度条
  progressBar.addEventListener('touchstart', (e) => {
    isDraggingProgress = true;
    setProgress(e.touches[0]);
  });
  document.addEventListener('touchmove', (e) => {
    if (isDraggingProgress) {
      setProgress(e.touches[0]);
    }
  });
  document.addEventListener('touchend', () => {
    isDraggingProgress = false;
  });

  // 音量控制
  let isDraggingVolume = false;
  volumeBar.addEventListener('mousedown', (e) => {
    isDraggingVolume = true;
    setVolume(e);
  });
  document.addEventListener('mousemove', (e) => {
    if (isDraggingVolume) setVolume(e);
  });
  document.addEventListener('mouseup', () => {
    isDraggingVolume = false;
  });

  // 触摸支持 - 音量
  volumeBar.addEventListener('touchstart', (e) => {
    isDraggingVolume = true;
    setVolume(e.touches[0]);
  });
  document.addEventListener('touchmove', (e) => {
    if (isDraggingVolume) setVolume(e.touches[0]);
  });
  document.addEventListener('touchend', () => {
    isDraggingVolume = false;
  });

  // 静音切换
  btnVolume.addEventListener('click', toggleMute);

  // 播放列表点击
  playlistEl.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (li) {
      const index = parseInt(li.dataset.index);
      loadSong(index);
      playSong();
    }
  });

  // 侧边栏播放列表点击
  sidebarPlaylist.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (li) {
      const index = parseInt(li.dataset.index);
      loadSong(index);
      playSong();
      closeSidebar();
    }
  });

  // MV列表点击
  mvListEl.addEventListener('click', (e) => {
    const item = e.target.closest('.mv-item');
    if (item) {
      const index = parseInt(item.dataset.index);
      playMV(index);
    }
  });

  // MV弹窗关闭
  mvClose.addEventListener('click', closeMV);
  mvModal.addEventListener('click', (e) => {
    if (e.target === mvModal) closeMV();
  });

  // 标签切换
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      tabContents.forEach(tc => tc.classList.remove('active'));
      document.getElementById(target + '-panel').classList.add('active');
    });
  });

  // 键盘快捷键
  document.addEventListener('keydown', (e) => {
    switch (e.key) {
      case ' ':
        e.preventDefault();
        togglePlay();
        break;
      case 'ArrowLeft':
        if (audio.duration) audio.currentTime = Math.max(0, audio.currentTime - 5);
        break;
      case 'ArrowRight':
        if (audio.duration) audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
        break;
      case 'ArrowUp':
        e.preventDefault();
        volume = Math.min(1, volume + 0.1);
        audio.volume = volume;
        isMuted = false;
        audio.muted = false;
        updateVolumeUI();
        break;
      case 'ArrowDown':
        e.preventDefault();
        volume = Math.max(0, volume - 0.1);
        audio.volume = volume;
        updateVolumeUI();
        break;
      case 'n':
      case 'N':
        nextSong();
        break;
      case 'p':
      case 'P':
        prevSong();
        break;
    }
  });

  // ESC关闭弹窗
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!mvModal.classList.contains('hidden')) closeMV();
      if (!playlistSidebar.classList.contains('hidden')) closeSidebar();
    }
  });
}

// ========== 启动 ==========
document.addEventListener('DOMContentLoaded', init);
