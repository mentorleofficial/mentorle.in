// The widths next/image asks for (Next's defaults: deviceSizes + imageSizes). The image route only makes these, so
// nobody can fill the CDN cache with made-up sizes.
export const DEVICE_SIZES = [640, 750, 828, 1080, 1200, 1920, 2048, 3840];
export const IMAGE_SIZES = [32, 48, 64, 96, 128, 256, 384];
export const IMAGE_WIDTHS = [...IMAGE_SIZES, ...DEVICE_SIZES];

// One quality for every image (the old default), so each image has one cached copy per width.
export const IMAGE_QUALITY = 75;

// The allowed width closest to (and not below) the one asked for.
export const imageWidth = (width: number) => IMAGE_WIDTHS.find((allowed) => allowed >= width) ?? IMAGE_WIDTHS[IMAGE_WIDTHS.length - 1];
