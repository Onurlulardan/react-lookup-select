export function lockScroll(body: HTMLElement) {
  const style = body.style;
  const properties = ['overflow', 'overflow-x', 'overflow-y'];
  const original = properties.map((name) => [name, style.getPropertyValue(name), style.getPropertyPriority(name)] as const);
  style.setProperty('overflow', 'hidden', 'important');
  return () => {
    properties.forEach((name) => style.removeProperty(name));
    original.forEach(([name, value, priority]) => {
      if (value) style.setProperty(name, value, priority);
    });
  };
}
