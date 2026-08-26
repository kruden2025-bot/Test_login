import React, { useEffect, useRef, useState } from 'react';

interface SignatureImageProps {
  src: string;
  alt?: string;
  className?: string;
}

export const SignatureImage: React.FC<SignatureImageProps> = ({ src, alt, className }) => {
  const [processedSrc, setProcessedSrc] = useState<string>(src);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!src) {
      setProcessedSrc('');
      return;
    }
    
    // If it's already a PNG data URL that was just uploaded with our fix, just use it
    // Wait, even existing JPEGs might be fixed. Let's process everything to ensure transparent background.
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setProcessedSrc(src);
        return;
      }
      
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      // Check the background color by sampling the 4 corners
      const corners = [
        [0, 0],
        [canvas.width - 1, 0],
        [0, canvas.height - 1],
        [canvas.width - 1, canvas.height - 1],
      ];
      
      let isDarkBackground = true;
      let isWhiteBackground = true;
      let isTransparent = false;
      
      for (const [cx, cy] of corners) {
        const idx = (cy * canvas.width + cx) * 4;
        const r = data[idx];
        const g = data[idx+1];
        const b = data[idx+2];
        const a = data[idx+3];
        
        if (a < 128) isTransparent = true;
        
        const brightness = (r + g + b) / 3;
        
        if (brightness > 50) isDarkBackground = false;
        if (brightness < 200) isWhiteBackground = false;
      }
      
      // If it already has a transparent background, do nothing
      if (isTransparent) {
        setProcessedSrc(src);
        return;
      }
      
      // If it's a dark background (like from JPEG conversion of transparent PNG with white ink)
      if (isDarkBackground) {
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i+1];
          const b = data[i+2];
          
          // Invert colors to make white ink black
          // NO: To keep original colors (if they were uploaded as white on black), we should not invert here, but wait...
          // If it's black background and white ink, the user wants white ink, but wait, on white paper it will be invisible.
          // So if it was truly a dark background, we SHOULD probably invert it... but wait, the user said "signature has color before upload, but black after".
          // This implies the user uploads a signature with a WHITE background (or transparent), and the isWhiteBackground logic forces it black.
          // Let's just fix both to preserve colors as best as possible.
          
          // Keep original color but invert brightness for alpha calculation
          const invertedBrightness = 255 - ((r + g + b) / 3);
          // Set alpha based on how far it is from black (black = transparent)
          data[i+3] = 255 - invertedBrightness;
          
          // REMOVED: Force ink to be black-ish to preserve original color
        }
        ctx.putImageData(imageData, 0, 0);
        setProcessedSrc(canvas.toDataURL('image/png'));
      } 
      else if (isWhiteBackground) {
        // If it's a white background (like a standard signature), make white transparent
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i+1];
          const b = data[i+2];
          const brightness = (r + g + b) / 3;
          
          // The brighter the pixel, the more transparent
          data[i+3] = 255 - brightness;
          
          // REMOVED: Convert color to black to preserve original color
        }
        ctx.putImageData(imageData, 0, 0);
        setProcessedSrc(canvas.toDataURL('image/png'));
      }
      else {
        // If we can't tell, just use original
        setProcessedSrc(src);
      }
    };
    img.src = src;
  }, [src]);

  if (!src) {
    return null;
  }
  
  return <img src={processedSrc} alt={alt || 'signature'} className={className} />;
};
