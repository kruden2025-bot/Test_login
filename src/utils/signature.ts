/**
 * Utility to generate an elegant digital signature PNG Data URL for a user
 */
export const generateDefaultSignature = (firstName: string, lastName: string): string => {
  if (typeof document === 'undefined') return '';

  try {
    const canvas = document.createElement('canvas');
    canvas.width = 300;
    canvas.height = 100;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Set dark ink color
    ctx.strokeStyle = '#0f172a';
    ctx.fillStyle = '#0f172a';
    
    const fullName = `${firstName} ${lastName}`;

    // Render handwritten-styled text
    ctx.font = 'italic 500 22px "Prompt", "TH Sarabun New", "Angsana New", cursive, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fullName, 150, 42);

    // Decorative cursive stroke underneath
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(30, 68);
    ctx.bezierCurveTo(90, 80, 210, 48, 270, 72);
    ctx.stroke();

    // Accent dot at the end of signature
    ctx.beginPath();
    ctx.arc(274, 70, 2, 0, Math.PI * 2);
    ctx.fill();

    return canvas.toDataURL('image/png');
  } catch (e) {
    console.error("Error generating default signature", e);
    return '';
  }
};
