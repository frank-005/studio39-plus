export function optimizedImageUrl(url, width = 1200) {
  if (typeof url !== 'string' || !url.includes('images.unsplash.com')) return url || '';

  const imageUrl = new URL(url, typeof window === 'undefined' ? 'https://www.studio39ke.com' : window.location.origin);
  imageUrl.searchParams.set('auto', 'format');
  imageUrl.searchParams.set('fit', 'crop');
  imageUrl.searchParams.set('w', String(width));
  imageUrl.searchParams.set('q', '78');
  imageUrl.searchParams.set('fm', 'webp');
  return imageUrl.toString();
}

export function imageSrcSet(url, widths = [640, 960, 1280, 1600]) {
  if (typeof url !== 'string') return undefined;
  if (url.includes('images.unsplash.com')) {
    return widths.map((width) => `${optimizedImageUrl(url, width)} ${width}w`).join(', ');
  }

  const localVariant = url.match(/^(.*)-(720|1200|1800)\.jpg$/);
  if (localVariant) {
    return [720, 1200, 1800]
      .map((width) => `${localVariant[1]}-${width}.jpg ${width}w`)
      .join(', ');
  }

  return undefined;
}
