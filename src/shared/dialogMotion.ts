const running = new WeakMap<HTMLDialogElement, Animation>();
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function openDialog(dialog: HTMLDialogElement | null, trigger: HTMLElement) {
  if (!dialog || dialog.open) return;
  dialog.showModal();
  if (reduced()) return;
  const from = trigger.getBoundingClientRect();
  const target = dialog.getBoundingClientRect();
  dialog.style.transformOrigin = `${from.left + from.width / 2 - target.left}px ${from.top + from.height / 2 - target.top}px`;
  running.get(dialog)?.cancel();
  running.set(dialog, dialog.animate(
    [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'scale(1)' }],
    { duration: 300, easing: 'ease-out' },
  ));
}

export function closeDialog(dialog: HTMLDialogElement | null) {
  if (!dialog?.open) return;
  if (reduced()) { dialog.close(); return; }
  const style = getComputedStyle(dialog);
  const from = { opacity: style.opacity, transform: style.transform };
  running.get(dialog)?.cancel();
  const animation = dialog.animate([from, { opacity: 0, transform: 'scale(.96)' }], { duration: 200, easing: 'ease-in' });
  running.set(dialog, animation);
  animation.onfinish = () => { running.delete(dialog); dialog.close(); };
}
