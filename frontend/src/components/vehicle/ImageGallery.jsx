import { useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { cn } from '@/utils/cn';

const FALLBACK =
  'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200&q=70&auto=format&fit=crop';

const ImageGallery = ({ images = [], title = '' }) => {
  const safeImages = images.length ? images : [FALLBACK];
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const prev = () => setActiveIdx((i) => (i === 0 ? safeImages.length - 1 : i - 1));
  const next = () => setActiveIdx((i) => (i === safeImages.length - 1 ? 0 : i + 1));

  return (
    <>
      {/* Gallery container */}
      <div className="flex flex-col gap-3">
        {/* Main image */}
        <div className="relative overflow-hidden rounded-xl bg-neutral-100 group">
          <img
            src={safeImages[activeIdx]}
            alt={`${title} — image ${activeIdx + 1}`}
            className="w-full object-cover"
            style={{ aspectRatio: '16 / 10' }}
            onError={(e) => { e.currentTarget.src = FALLBACK; }}
          />

          {/* Prev / Next */}
          {safeImages.length > 1 && (
            <>
              <button
                onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full
                           bg-neutral-900/60 hover:bg-neutral-900/80 text-white flex items-center
                           justify-center transition-colors"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={next}
                className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full
                           bg-neutral-900/60 hover:bg-neutral-900/80 text-white flex items-center
                           justify-center transition-colors"
                aria-label="Next image"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* Counter + zoom */}
          <div className="absolute bottom-3 right-3 flex items-center gap-2">
            {safeImages.length > 1 && (
              <span className="text-xs font-medium bg-neutral-900/60 text-white px-2 py-1 rounded">
                {activeIdx + 1} / {safeImages.length}
              </span>
            )}
            <button
              onClick={() => setLightboxOpen(true)}
              className="p-1.5 bg-neutral-900/60 hover:bg-neutral-900/80 text-white rounded
                         transition-colors"
              aria-label="View full size"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Thumbnails */}
        {safeImages.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {safeImages.map((src, i) => (
              <button
                key={i}
                onClick={() => setActiveIdx(i)}
                className={cn(
                  'flex-shrink-0 h-16 w-24 rounded-lg overflow-hidden border-2 transition-colors',
                  i === activeIdx
                    ? 'border-brand-600'
                    : 'border-transparent hover:border-neutral-300'
                )}
                aria-label={`View image ${i + 1}`}
                aria-pressed={i === activeIdx}
              >
                <img
                  src={src}
                  alt={`Thumbnail ${i + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.currentTarget.src = FALLBACK; }}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/90"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-5xl max-h-[90vh] w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={safeImages[activeIdx]}
              alt={`${title} — full size`}
              className="w-full max-h-[85vh] object-contain rounded-xl"
              onError={(e) => { e.currentTarget.src = FALLBACK; }}
            />

            {safeImages.length > 1 && (
              <>
                <button
                  onClick={prev}
                  className="absolute left-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full
                             bg-white/20 hover:bg-white/30 text-white flex items-center justify-center"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  onClick={next}
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full
                             bg-white/20 hover:bg-white/30 text-white flex items-center justify-center"
                  aria-label="Next image"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute -top-10 right-0 text-sm text-white/70 hover:text-white"
            >
              Close ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ImageGallery;
