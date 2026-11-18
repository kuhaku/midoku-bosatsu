const reloadDistance = 72;

export function setupPullToReload(
  timeline: HTMLElement,
  canPull: () => boolean,
  showHint: (message: string) => void,
  reload: () => void,
): void {
  let start: Touch | undefined;
  let pulling = false;

  function reset(): void {
    start = undefined;
    if (pulling) showHint('');
    pulling = false;
  }

  timeline.addEventListener('touchstart', event => {
    reset();
    if (event.touches.length === 1 && canPull()) start = event.touches[0];
  }, { passive: true });

  timeline.addEventListener('touchmove', event => {
    if (!start) return;
    const touch = event.touches[0];
    if (event.touches.length !== 1 || !event.cancelable || !canPull()) {
      reset();
      return;
    }
    const distance = touch.clientY - start.clientY;
    if (distance <= 0 || Math.abs(touch.clientX - start.clientX) >= distance) {
      reset();
      return;
    }
    event.preventDefault();
    pulling = true;
    showHint(distance >= reloadDistance ? '離すと未読リロード' : '下に引くと未読リロード');
  }, { passive: false });

  timeline.addEventListener('touchend', event => {
    const end = event.changedTouches[0];
    const distance = start && end ? end.clientY - start.clientY : 0;
    const ready = pulling && start && end && event.touches.length === 0
      && end.identifier === start.identifier && distance >= reloadDistance
      && distance > Math.abs(end.clientX - start.clientX) && canPull();
    reset();
    if (ready) reload();
  });
  timeline.addEventListener('touchcancel', reset);
}
