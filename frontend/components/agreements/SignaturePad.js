'use client';

import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import SignatureCanvas from 'react-signature-canvas';

// Responsive signature pad. Parent gets: isEmpty(), clear(), toDataURL()
const SignaturePad = forwardRef(function SignaturePad({ height = 180 }, ref) {
  const wrapRef = useRef(null);
  const sigRef = useRef(null);
  const [width, setWidth] = useState(0);
  const [hasInk, setHasInk] = useState(false);

  // ResizeObserver fires once on observe, then on every size change
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useImperativeHandle(ref, () => ({
    isEmpty: () => !sigRef.current || sigRef.current.isEmpty(),
    clear: () => {
      sigRef.current?.clear();
      setHasInk(false);
    },
    toDataURL: () => sigRef.current?.toDataURL('image/png'),
  }));

  return (
    <div>
      <div ref={wrapRef} className="relative rounded-xl bg-white border-2 border-dashed border-gray-300 overflow-hidden">
        {width > 0 && (
          <SignatureCanvas
            ref={sigRef}
            penColor="#0b1f4d"
            minWidth={1}
            maxWidth={2.6}
            onBegin={() => setHasInk(true)}
            canvasProps={{ width, height, className: 'block touch-none cursor-crosshair' }}
          />
        )}
        {!hasInk && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
            Sign here with mouse or finger
          </span>
        )}
        <span className="pointer-events-none absolute left-6 right-6 bottom-8 border-b border-gray-300" />
      </div>
      <div className="flex justify-end mt-2">
        <button
          type="button"
          onClick={() => {
            sigRef.current?.clear();
            setHasInk(false);
          }}
          className="text-xs text-gray-400 hover:text-white transition-colors"
        >
          Clear signature
        </button>
      </div>
    </div>
  );
});

export default SignaturePad;
