import { useRef } from "react";
import html2canvas from "html2canvas";

// ============================================================================
// SCREENSHOT CAPTURE COMPONENT
// ============================================================================
// Component for capturing and downloading screenshots
export function ScreenshotCapture() {
  const ToCaptureRef = useRef();

  const captureScreenshot = () => {
    const canvasPromise = html2canvas(ToCaptureRef.current, {
      useCORS: true,
    });
    canvasPromise.then((canvas) => {
      const dataURL = canvas.toDataURL("image/png");
      // Create a link element for download
      const a = document.createElement("a");
      a.href = dataURL;
      a.download = "screenshot.png";
      // Append and click to trigger download
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });
  };

  return (
    <div ref={ToCaptureRef}>
      <h1>Hello hello</h1>
      <img
        alt="temp"
        style={{ width: "500px" }}
        src="https://images.pexels.com/photos/2694037/pexels-photo-2694037.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
      />
      <button onClick={captureScreenshot}>Screenshot</button>
    </div>
  );
}
