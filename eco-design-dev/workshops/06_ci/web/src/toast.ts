export function showToast(message: string, duration = 2500) {
  if (!document.getElementById('toast')) {
    const element = document.createElement('div');
    element.id = 'toast';
    element.setAttribute('role', 'status');
    document.body.append(element);
  }
  const toast = document.getElementById('toast') as HTMLElement;
  toast.textContent = message;
  toast.style.position = 'fixed';
  toast.style.bottom = '1rem';
  toast.style.left = '50%';
  toast.style.padding = '0.5rem 1rem';
  toast.style.background = '#1f4a28';
  toast.style.color = 'white';
  toast.style.borderRadius = '0.5rem';
  toast.style.opacity = '1';
  setTimeout(() => {
    toast.style.opacity = '0';
  }, duration);
}
