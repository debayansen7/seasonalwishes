import type { FaceImage } from "./cards/types";

/** A drawn stand-in face for demos, so we never ship someone's real photo. */
export function sampleFace(): FaceImage | null {
  if (typeof document === "undefined") return null;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 400;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#f4c9a0"; c.fillRect(0, 0, 400, 400);
  c.fillStyle = "#3b2414"; c.beginPath(); c.ellipse(200, 90, 190, 120, 0, 0, 7); c.fill();
  c.fillStyle = "#e9b98c"; c.beginPath(); c.ellipse(200, 230, 135, 160, 0, 0, 7); c.fill();
  c.fillStyle = "#3b2414"; c.beginPath(); c.ellipse(200, 110, 150, 70, 0, Math.PI, 0); c.fill();
  c.fillStyle = "#1b1b1b";
  c.beginPath(); c.arc(150, 220, 13, 0, 7); c.fill();
  c.beginPath(); c.arc(250, 220, 13, 0, 7); c.fill();
  c.strokeStyle = "#a3122a"; c.lineWidth = 10; c.lineCap = "round";
  c.beginPath(); c.arc(200, 280, 55, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  c.fillStyle = "rgba(215,38,61,.25)";
  c.beginPath(); c.arc(130, 275, 22, 0, 7); c.fill();
  c.beginPath(); c.arc(270, 275, 22, 0, 7); c.fill();
  return { image: cv, width: 400, height: 400 };
}
