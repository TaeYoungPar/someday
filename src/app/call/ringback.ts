// 클릭 이벤트에서 바로 재생해야 모바일 브라우저에서도 소리가 날 수 있습니다.
export const ringbackDuration = 4400;
let ringback: HTMLAudioElement | undefined;

export function getRingback() {
  return ringback ??= new Audio("/ringback.wav");
}

export function playRingback(restart = false) {
  const audio = getRingback();
  if (restart) audio.currentTime = 0;
  // 직접 주소로 들어오는 경우 자동 재생이 차단되어도 화면은 전환됩니다.
  void audio.play().catch(() => {});
}
