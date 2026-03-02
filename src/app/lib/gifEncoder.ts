/**
 * GIF Encoder using gif.js library
 * Captures canvas frames and encodes them as an animated GIF
 */

export interface GifOptions {
  quality: number; // 1-30, lower is better
  workers: number;
  workerScript?: string;
  width?: number;
  height?: number;
  repeat: number; // 0 for infinite loop
  frameDelay: number; // delay between frames in ms
}

export function createGifFromCanvas(
  canvas: HTMLCanvasElement,
  duration: number = 3000,
  fps: number = 15,
  onProgress?: (progress: number) => void,
): Promise<Blob> {
  return new Promise(async (resolve, reject) => {
    try {
      // Dynamically import gif.js
      const GIF = (await import("gif.js")).default;

      const frameDelay = 1000 / fps;
      const frameCount = Math.floor((duration / 1000) * fps);

      const gif = new GIF({
        workers: 2,
        quality: 10,
        width: canvas.width,
        height: canvas.height,
        repeat: 0, // infinite loop
        workerScript: "/node_modules/gif.js/dist/gif.worker.js",
      });

      // Listen for progress
      if (onProgress) {
        gif.on("progress", (p: number) => {
          onProgress(Math.round(p * 100));
        });
      }

      // Listen for finished
      gif.on("finished", (blob: Blob) => {
        resolve(blob);
      });

      // Capture frames
      const captureFrame = (index: number) => {
        if (index >= frameCount) {
          // All frames captured, render GIF
          gif.render();
          return;
        }

        // Capture current frame
        setTimeout(() => {
          gif.addFrame(canvas, { copy: true, delay: frameDelay });
          captureFrame(index + 1);
        }, frameDelay);
      };

      // Start capturing
      captureFrame(0);
    } catch (error) {
      reject(error);
    }
  });
}

export async function downloadGif(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
