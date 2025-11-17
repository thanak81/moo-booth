"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

export default function PhotoBooth() {
  const sketchRef = useRef(null);
  const [capturedImg, setCapturedImg] = useState([]);
  const [filter, setFilter] = useState("none");
  const filterRef = useRef("none");
  const [p5Instance, setP5Instance] = useState(null);
  // Function to create styled card with image
  const createStyledCard = (imageDataUrl, index) => {
    return new Promise((resolve) => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      // Photo booth strip size: 2x6 inches at 300dpi (600x1800px)
      canvas.width = 600;
      canvas.height = 1800;

      // White background with slight cream tint
      ctx.fillStyle = "#FFFEF7";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Load the captured image
      const img = new window.Image();
      img.onload = () => {
        // Single photo centered
        const photoWidth = 540;
        const photoHeight = 405; // 4:3 ratio
        const padding = 30;
        const yPos = (canvas.height - photoHeight) / 2 - 50;

        // Photo frame with subtle shadow
        ctx.shadowColor = "rgba(0, 0, 0, 0.2)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;

        // White border around photo
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(
          padding - 10,
          yPos - 10,
          photoWidth + 20,
          photoHeight + 20
        );

        ctx.shadowColor = "transparent";

        // Draw the photo
        ctx.drawImage(img, padding, yPos, photoWidth, photoHeight);

        // Thin black border
        ctx.strokeStyle = "#333333";
        ctx.lineWidth = 1;
        ctx.strokeRect(padding, yPos, photoWidth, photoHeight);

        // Add date at the bottom
        const date = new Date().toLocaleDateString("en-US", {
          month: "2-digit",
          day: "2-digit",
          year: "numeric",
        });

        ctx.fillStyle = "#666666";
        ctx.font = 'bold 18px "Courier New", monospace';
        ctx.textAlign = "center";
        ctx.fillText(date, canvas.width / 2, canvas.height - 60);

        // Photo number
        ctx.fillStyle = "#999999";
        ctx.font = '14px "Courier New", monospace';
        ctx.fillText(`#${index + 1}`, canvas.width / 2, canvas.height - 40);

        // Photo booth branding
        ctx.fillText("📷 by MOO BOOTH", canvas.width / 2, canvas.height - 20);

        // Add perforated edge effect at top and bottom
        ctx.fillStyle = "#CCCCCC";
        for (let x = 0; x < canvas.width; x += 20) {
          ctx.fillRect(x, 5, 10, 3);
          ctx.fillRect(x, canvas.height - 8, 10, 3);
        }

        resolve(canvas.toDataURL("image/png"));
      };
      img.src = imageDataUrl;
    });
  };

  // Create strip with all captured images
  const createPhotoStrip = () => {
    return new Promise((resolve) => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      const numPhotos = capturedImg.length;
      const photoHeight = 405;
      const gap = 20;
      const padding = 30;
      const topPadding = 40;
      const bottomPadding = 80;

      // Calculate total height based on number of photos
      canvas.width = 600;
      canvas.height =
        topPadding +
        photoHeight * numPhotos +
        gap * (numPhotos - 1) +
        bottomPadding;

      // White background with slight cream tint
      ctx.fillStyle = "#FFFEF7";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      let loadedCount = 0;
      const images = [];

      // Load all images
      capturedImg.forEach((imgSrc, i) => {
        const img = new window.Image();
        img.onload = () => {
          images[i] = img;
          loadedCount++;

          if (loadedCount === numPhotos) {
            // Draw all photos
            images.forEach((img, i) => {
              const yPos = topPadding + i * (photoHeight + gap);
              const photoWidth = 540;

              // Photo frame with subtle shadow
              ctx.shadowColor = "rgba(0, 0, 0, 0.2)";
              ctx.shadowBlur = 8;
              ctx.shadowOffsetX = 2;
              ctx.shadowOffsetY = 2;

              // White border around photo
              ctx.fillStyle = "#FFFFFF";
              ctx.fillRect(
                padding - 10,
                yPos - 10,
                photoWidth + 20,
                photoHeight + 20
              );

              ctx.shadowColor = "transparent";

              // Draw the photo
              ctx.drawImage(img, padding, yPos, photoWidth, photoHeight);

              // Thin black border
              ctx.strokeStyle = "#333333";
              ctx.lineWidth = 1;
              ctx.strokeRect(padding, yPos, photoWidth, photoHeight);
            });

            // Add date at the bottom
            const date = new Date().toLocaleDateString("en-US", {
              month: "2-digit",
              day: "2-digit",
              year: "numeric",
            });

            ctx.fillStyle = "#666666";
            ctx.font = 'bold 18px "Courier New", monospace';
            ctx.textAlign = "center";
            ctx.fillText(date, canvas.width / 2, canvas.height - 40);

            // Photo booth branding
            ctx.fillStyle = "#999999";
            ctx.font = '14px "Courier New", monospace';
            ctx.fillText(
              "📷 by MOO BOOTH",
              canvas.width / 2,
              canvas.height - 20
            );
            // Add perforated edge effect at top and bottom
            ctx.fillStyle = "#CCCCCC";
            for (let x = 0; x < canvas.width; x += 20) {
              ctx.fillRect(x, 5, 10, 3);
              ctx.fillRect(x, canvas.height - 8, 10, 3);
            }

            resolve(canvas.toDataURL("image/png"));
          }
        };
        img.src = imgSrc;
      });
    });
  };

  // Download styled card
  const downloadStyledCard = async (img, index) => {
    const styledCard = await createStyledCard(img, index);
    const link = document.createElement("a");
    link.href = styledCard;
    link.download = `photo-booth-strip-${index + 1}.png`;
    link.click();
  };

  // Download all photos as one strip
  const downloadAllAsStrip = async () => {
    const strip = await createPhotoStrip();
    const link = document.createElement("a");
    link.href = strip;
    link.download = `photo-booth-strip-all.png`;
    link.click();
  };

  // Print styled card
  const printStyledCard = async (img, index) => {
    const styledCard = await createStyledCard(img, index);
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>Print Photo Booth Strip</title>
          <style>
            @page {
              size: 2in 6in portrait;
              margin: 0;
            }
            body {
              margin: 0;
              padding: 0;
              display: flex;
              justify-content: center;
              align-items: center;
              background: white;
            }
            img {
              width: 2in;
              height: 6in;
              display: block;
            }
            @media screen {
              body {
                background: #f5f5f5;
                padding: 20px;
              }
              img {
                box-shadow: 0 8px 16px rgba(0,0,0,0.2);
                border: 1px solid #ddd;
              }
            }
            @media print {
              body {
                background: white;
                padding: 0;
              }
              img {
                box-shadow: none;
                border: none;
              }
            }
          </style>
        </head>
        <body>
          <img src="${styledCard}" onload="setTimeout(() => window.print(), 500);" />
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Print all photos as one strip
  const printAllAsStrip = async () => {
    const strip = await createPhotoStrip();
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>Print Photo Booth Strip</title>
          <style>
            @page {
              size: portrait;
              margin: 0.5in;
            }
            body {
              margin: 0;
              padding: 0;
              display: flex;
              justify-content: center;
              align-items: center;
              background: white;
            }
            img {
              max-width: 100%;
              height: auto;
              display: block;
            }
            @media screen {
              body {
                background: #f5f5f5;
                padding: 20px;
              }
              img {
                box-shadow: 0 8px 16px rgba(0,0,0,0.2);
                border: 1px solid #ddd;
              }
            }
            @media print {
              body {
                background: white;
                padding: 0;
              }
              img {
                box-shadow: none;
                border: none;
              }
            }
          </style>
        </head>
        <body>
          <img src="${strip}" onload="setTimeout(() => window.print(), 500);" />
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  useEffect(() => {
    filterRef.current = filter;
  }, [filter]);

  useEffect(() => {
    import("p5").then((p5Module) => {
      const p5 = p5Module.default;

      const sketch = (s) => {
        let video;
        let countdown = 0;
        let flashOpacity = 0;
        let takingPhoto = false;
        let countdownInterval;
        let showMessage = false;
        let messageTimer;
        let messageAlpha = 0;

        s.setup = () => {
          s.createCanvas(640, 480);
          video = s.createCapture(s.VIDEO);
          video.size(640, 480);
          video.hide();

          const btn = s.createButton("📸 Take Photo");
          btn.position(10, 500);
          btn.mousePressed(startCountdown);
        };

        function startCountdown() {
          if (takingPhoto) return;
          takingPhoto = true;
          countdown = 3;

          countdownInterval = setInterval(() => {
            countdown--;
            if (countdown <= 0) {
              clearInterval(countdownInterval);
              takePhoto();
            }
          }, 1000);
        }

        // 🎨 Beautiful Filters
        function vintageFilter() {
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            const r = s.pixels[i];
            const g = s.pixels[i + 1];
            const b = s.pixels[i + 2];

            // Sepia tone with grain
            s.pixels[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189 + 20);
            s.pixels[i + 1] = Math.min(
              255,
              r * 0.349 + g * 0.686 + b * 0.168 + 10
            );
            s.pixels[i + 2] = r * 0.272 + g * 0.534 + b * 0.131;
          }
          s.updatePixels();
          s.filter(s.POSTERIZE, 10);
        }

        function dreamyFilter() {
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            // Soft pastel effect
            s.pixels[i] = Math.min(255, s.pixels[i] * 1.15 + 30);
            s.pixels[i + 1] = Math.min(255, s.pixels[i + 1] * 1.1 + 25);
            s.pixels[i + 2] = Math.min(255, s.pixels[i + 2] * 1.2 + 35);
          }
          s.updatePixels();
          s.filter(s.BLUR, 1);
        }

        function sunsetFilter() {
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            const y = Math.floor(i / 4 / s.width);
            const gradient = y / s.height;

            s.pixels[i] = Math.min(255, s.pixels[i] * 1.2 + gradient * 40);
            s.pixels[i + 1] = s.pixels[i + 1] * (0.9 - gradient * 0.2);
            s.pixels[i + 2] = s.pixels[i + 2] * (0.7 - gradient * 0.3);
          }
          s.updatePixels();
        }

        function cinematicFilter() {
          s.loadPixels();
          // Teal and orange look
          for (let i = 0; i < s.pixels.length; i += 4) {
            const r = s.pixels[i];
            const g = s.pixels[i + 1];
            const b = s.pixels[i + 2];
            const brightness = (r + g + b) / 3;

            if (brightness > 128) {
              // Highlights: warm orange
              s.pixels[i] = Math.min(255, r * 1.15);
              s.pixels[i + 1] = Math.min(255, g * 1.05);
              s.pixels[i + 2] = b * 0.85;
            } else {
              // Shadows: cool teal
              s.pixels[i] = r * 0.85;
              s.pixels[i + 1] = Math.min(255, g * 1.05);
              s.pixels[i + 2] = Math.min(255, b * 1.2);
            }
          }
          s.updatePixels();
        }

        function polaroidFilter() {
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            // Faded, slightly cyan-shifted look
            s.pixels[i] = s.pixels[i] * 0.95 + 15;
            s.pixels[i + 1] = Math.min(255, s.pixels[i + 1] * 1.05 + 20);
            s.pixels[i + 2] = Math.min(255, s.pixels[i + 2] * 1.1 + 25);
          }
          s.updatePixels();

          // Vignette effect
          s.loadPixels();
          const centerX = s.width / 2;
          const centerY = s.height / 2;
          const maxDist = Math.sqrt(centerX * centerX + centerY * centerY);

          for (let y = 0; y < s.height; y++) {
            for (let x = 0; x < s.width; x++) {
              const i = (x + y * s.width) * 4;
              const dist = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
              const vignette = 1 - (dist / maxDist) * 0.6;

              s.pixels[i] *= vignette;
              s.pixels[i + 1] *= vignette;
              s.pixels[i + 2] *= vignette;
            }
          }
          s.updatePixels();
        }

        function neonFilter() {
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            const avg = (s.pixels[i] + s.pixels[i + 1] + s.pixels[i + 2]) / 3;

            // Vibrant neon colors
            if (avg > 170) {
              s.pixels[i] = 255;
              s.pixels[i + 1] = Math.min(255, avg * 1.2);
              s.pixels[i + 2] = 255;
            } else if (avg > 85) {
              s.pixels[i] = 0;
              s.pixels[i + 1] = Math.min(255, avg * 1.5);
              s.pixels[i + 2] = 255;
            } else {
              s.pixels[i] = avg * 0.5;
              s.pixels[i + 1] = avg * 0.3;
              s.pixels[i + 2] = avg * 0.8;
            }
          }
          s.updatePixels();
        }

        function monochrome() {
          s.filter(s.GRAY);
          // Add contrast
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            const gray = s.pixels[i];
            const contrast = (gray - 128) * 1.3 + 128;
            s.pixels[i] =
              s.pixels[i + 1] =
              s.pixels[i + 2] =
                Math.max(0, Math.min(255, contrast));
          }
          s.updatePixels();
        }

        function retroFilter() {
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            // 80s VHS tape look
            s.pixels[i] = Math.min(255, s.pixels[i] * 1.2 + 20);
            s.pixels[i + 1] *= 0.85;
            s.pixels[i + 2] *= 0.75;
          }
          s.updatePixels();
          s.filter(s.POSTERIZE, 6);
        }

        function goldenHourFilter() {
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            // Warm golden glow
            s.pixels[i] = Math.min(255, s.pixels[i] * 1.25 + 35);
            s.pixels[i + 1] = Math.min(255, s.pixels[i + 1] * 1.15 + 20);
            s.pixels[i + 2] = s.pixels[i + 2] * 0.8;
          }
          s.updatePixels();
        }

        function cyberpunkFilter() {
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            const r = s.pixels[i];
            const g = s.pixels[i + 1];
            const b = s.pixels[i + 2];
            const brightness = (r + g + b) / 3;

            // Hot pink and cyan
            if (brightness > 140) {
              s.pixels[i] = Math.min(255, r * 1.3);
              s.pixels[i + 1] = g * 0.4;
              s.pixels[i + 2] = Math.min(255, b * 1.2);
            } else {
              s.pixels[i] = r * 0.6;
              s.pixels[i + 1] = Math.min(255, g * 1.2);
              s.pixels[i + 2] = Math.min(255, b * 1.4);
            }
          }
          s.updatePixels();
        }

        function frostyFilter() {
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            // Icy blue-white effect
            const avg = (s.pixels[i] + s.pixels[i + 1] + s.pixels[i + 2]) / 3;
            s.pixels[i] = Math.min(255, avg * 1.1 + 30);
            s.pixels[i + 1] = Math.min(255, avg * 1.15 + 40);
            s.pixels[i + 2] = Math.min(255, avg * 1.2 + 50);
          }
          s.updatePixels();
        }

        function filmNoirFilter() {
          s.filter(s.GRAY);
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            const gray = s.pixels[i];
            // High contrast with crushed blacks
            let adjusted;
            if (gray < 80) {
              adjusted = gray * 0.4;
            } else if (gray > 180) {
              adjusted = Math.min(255, gray * 1.2);
            } else {
              adjusted = gray;
            }
            s.pixels[i] = s.pixels[i + 1] = s.pixels[i + 2] = adjusted;
          }
          s.updatePixels();
        }

        function popArtFilter() {
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            // Vibrant, saturated colors
            s.pixels[i] = s.pixels[i] > 127 ? 255 : s.pixels[i] * 0.5;
            s.pixels[i + 1] =
              s.pixels[i + 1] > 127 ? 255 : s.pixels[i + 1] * 0.5;
            s.pixels[i + 2] =
              s.pixels[i + 2] > 127 ? 255 : s.pixels[i + 2] * 0.5;
          }
          s.updatePixels();
          s.filter(s.POSTERIZE, 4);
        }

        function auroraFilter() {
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            const y = Math.floor(i / 4 / s.width);
            const wave = Math.sin((y / s.height) * Math.PI * 3) * 0.3;

            // Aurora borealis colors
            s.pixels[i] = Math.min(255, s.pixels[i] * (0.7 + wave));
            s.pixels[i + 1] = Math.min(255, s.pixels[i + 1] * (1.2 + wave));
            s.pixels[i + 2] = Math.min(
              255,
              s.pixels[i + 2] * (1.3 + wave * 0.5)
            );
          }
          s.updatePixels();
        }

        function lavenderFilter() {
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            // Soft purple haze
            s.pixels[i] = Math.min(255, s.pixels[i] * 1.1 + 25);
            s.pixels[i + 1] = Math.min(255, s.pixels[i + 1] * 1.05 + 15);
            s.pixels[i + 2] = Math.min(255, s.pixels[i + 2] * 1.15 + 35);
          }
          s.updatePixels();
          s.filter(s.BLUR, 0.5);
        }

        function clarendonFilter() {
          // Instagram Clarendon-like: bright, high contrast, vivid colors
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            const r = s.pixels[i];
            const g = s.pixels[i + 1];
            const b = s.pixels[i + 2];

            // Increase contrast and saturation
            s.pixels[i] = Math.min(255, (r - 128) * 1.3 + 128 + 10);
            s.pixels[i + 1] = Math.min(255, (g - 128) * 1.3 + 128 + 5);
            s.pixels[i + 2] = Math.min(255, (b - 128) * 1.25 + 128);
          }
          s.updatePixels();
        }

        function lomoFilter() {
          // Lomography: heavy vignette, saturated colors, high contrast
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            // Boost saturation
            s.pixels[i] = Math.min(255, s.pixels[i] * 1.2);
            s.pixels[i + 1] = Math.min(255, s.pixels[i + 1] * 1.2);
            s.pixels[i + 2] = Math.min(255, s.pixels[i + 2] * 1.2);
          }
          s.updatePixels();

          // Heavy vignette
          s.loadPixels();
          const centerX = s.width / 2;
          const centerY = s.height / 2;
          const maxDist = Math.sqrt(centerX * centerX + centerY * centerY);

          for (let y = 0; y < s.height; y++) {
            for (let x = 0; x < s.width; x++) {
              const i = (x + y * s.width) * 4;
              const dist = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
              const vignette = 1 - (dist / maxDist) * 0.8;

              s.pixels[i] *= vignette;
              s.pixels[i + 1] *= vignette;
              s.pixels[i + 2] *= vignette;
            }
          }
          s.updatePixels();
        }

        function valenciaFilter() {
          // Instagram Valencia: warm, faded, yellow tint
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            s.pixels[i] = Math.min(255, s.pixels[i] * 1.1 + 25);
            s.pixels[i + 1] = Math.min(255, s.pixels[i + 1] * 1.08 + 20);
            s.pixels[i + 2] = s.pixels[i + 2] * 0.95;
          }
          s.updatePixels();
          s.filter(s.BLUR, 0.3);
        }

        function kelvinFilter() {
          // Instagram Kelvin: warm amber tones with contrast
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            const r = s.pixels[i];
            const g = s.pixels[i + 1];
            const b = s.pixels[i + 2];

            s.pixels[i] = Math.min(255, r * 1.25 + 30);
            s.pixels[i + 1] = Math.min(255, g * 1.1 + 15);
            s.pixels[i + 2] = b * 0.85;
          }
          s.updatePixels();
        }

        function toasterFilter() {
          // Instagram Toaster: dark edges, warm center
          s.loadPixels();
          const centerX = s.width / 2;
          const centerY = s.height / 2;
          const maxDist = Math.sqrt(centerX * centerX + centerY * centerY);

          for (let y = 0; y < s.height; y++) {
            for (let x = 0; x < s.width; x++) {
              const i = (x + y * s.width) * 4;
              const dist = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
              const warmth = 1 - (dist / maxDist) * 0.5;

              s.pixels[i] = Math.min(255, s.pixels[i] * (1.2 * warmth) + 20);
              s.pixels[i + 1] = Math.min(255, s.pixels[i + 1] * (1.1 * warmth));
              s.pixels[i + 2] = s.pixels[i + 2] * (0.9 * warmth);
            }
          }
          s.updatePixels();
        }

        function nashvilleFilter() {
          // Instagram Nashville: warm, pink tones
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            s.pixels[i] = Math.min(255, s.pixels[i] * 1.2 + 30);
            s.pixels[i + 1] = Math.min(255, s.pixels[i + 1] * 1.05 + 10);
            s.pixels[i + 2] = Math.min(255, s.pixels[i + 2] * 1.1 + 20);
          }
          s.updatePixels();
        }

        function hudsonFilter() {
          // Instagram Hudson: cool blue shadows, bright highlights
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            const brightness =
              (s.pixels[i] + s.pixels[i + 1] + s.pixels[i + 2]) / 3;

            if (brightness < 100) {
              // Cool shadows
              s.pixels[i] = s.pixels[i] * 0.9;
              s.pixels[i + 1] = Math.min(255, s.pixels[i + 1] * 1.1);
              s.pixels[i + 2] = Math.min(255, s.pixels[i + 2] * 1.2 + 20);
            } else {
              // Bright highlights
              s.pixels[i] = Math.min(255, s.pixels[i] * 1.15);
              s.pixels[i + 1] = Math.min(255, s.pixels[i + 1] * 1.1);
              s.pixels[i + 2] = s.pixels[i + 2] * 1.05;
            }
          }
          s.updatePixels();
        }

        function x1977Filter() {
          // Instagram 1977: pink/red tint, light leak effect
          s.loadPixels();
          for (let i = 0; i < s.pixels.length; i += 4) {
            s.pixels[i] = Math.min(255, s.pixels[i] * 1.15 + 30);
            s.pixels[i + 1] = s.pixels[i + 1] * 0.98;
            s.pixels[i + 2] = s.pixels[i + 2] * 0.95;
          }
          s.updatePixels();
        }

        function applyFilter() {
          s.image(video, 0, 0, s.width, s.height);

          switch (filterRef.current) {
            case "vintage":
              vintageFilter();
              break;
            case "dreamy":
              dreamyFilter();
              break;
            case "sunset":
              sunsetFilter();
              break;
            case "cinematic":
              cinematicFilter();
              break;
            case "polaroid":
              polaroidFilter();
              break;
            case "neon":
              neonFilter();
              break;
            case "monochrome":
              monochrome();
              break;
            case "retro":
              retroFilter();
              break;
            case "golden":
              goldenHourFilter();
              break;
            case "cyberpunk":
              cyberpunkFilter();
              break;
            case "frosty":
              frostyFilter();
              break;
            case "noir":
              filmNoirFilter();
              break;
            case "popart":
              popArtFilter();
              break;
            case "aurora":
              auroraFilter();
              break;
            case "lavender":
              lavenderFilter();
              break;
            case "clarendon":
              clarendonFilter();
              break;
            case "lomo":
              lomoFilter();
              break;
            case "valencia":
              valenciaFilter();
              break;
            case "kelvin":
              kelvinFilter();
              break;
            case "toaster":
              toasterFilter();
              break;
            case "nashville":
              nashvilleFilter();
              break;
            case "hudson":
              hudsonFilter();
              break;
            case "1977":
              x1977Filter();
              break;
          }
        }

        function takePhoto() {
          setTimeout(() => {
            flashOpacity = 255;
            const captured = s.get();
            setCapturedImg((prev) => [...prev, captured.canvas.toDataURL()]);
            takingPhoto = false;
            countdown = 0;

            showMessage = true;
            messageAlpha = 255;
            clearTimeout(messageTimer);
            messageTimer = setTimeout(() => (showMessage = false), 1200);
          }, 50);
        }

        s.draw = () => {
          s.clear();
          applyFilter();

          // Countdown
          if (countdown > 1) {
            s.textAlign(s.CENTER, s.CENTER);
            s.textSize(100);
            s.fill(255, 0, 0);
            s.text(countdown, s.width / 2, s.height / 2);
          }

          // Flash effect
          if (flashOpacity > 0) {
            s.noStroke();
            s.fill(255, flashOpacity);
            s.rect(0, 0, s.width, s.height);
            flashOpacity -= 15;
          }

          // "Photo captured!" message
          if (showMessage) {
            s.textAlign(s.CENTER, s.CENTER);
            s.textSize(50);
            s.fill(0, 0, 0, messageAlpha * 0.6);
            s.text("Photo captured!", s.width / 2 + 3, s.height / 2 + 3);
            s.fill(255, 255, 255, messageAlpha);
            s.text("Photo captured!", s.width / 2, s.height / 2);
            messageAlpha = Math.max(0, messageAlpha - 5);
          }
        };

        s.remove = () => {
          clearInterval(countdownInterval);
          clearTimeout(messageTimer);
          video?.remove();
        };
      };

      const instance = new p5(sketch, sketchRef.current);
      return () => instance.remove();
    });
  }, []);

  const filters = [
    { id: "none", label: "Original", emoji: "✨", desc: "No filter" },

    // Instagram-inspired classics
    {
      id: "clarendon",
      label: "Clarendon",
      emoji: "☀️",
      desc: "Bright & vivid",
    },
    { id: "valencia", label: "Valencia", emoji: "🌼", desc: "Warm & faded" },
    { id: "kelvin", label: "Kelvin", emoji: "🔥", desc: "Amber tones" },
    { id: "toaster", label: "Toaster", emoji: "🍞", desc: "Dark edges" },
    { id: "nashville", label: "Nashville", emoji: "🎸", desc: "Pink warmth" },
    { id: "hudson", label: "Hudson", emoji: "🏙️", desc: "Cool blue" },
    { id: "1977", label: "1977", emoji: "📻", desc: "Retro pink" },
    { id: "lomo", label: "Lomo", emoji: "📷", desc: "Heavy vignette" },

    // Original artistic filters
    { id: "vintage", label: "Vintage", emoji: "🕰️", desc: "Sepia & grain" },
    { id: "dreamy", label: "Dreamy", emoji: "☁️", desc: "Soft pastel" },
    { id: "golden", label: "Golden", emoji: "🌟", desc: "Warm glow" },
    { id: "sunset", label: "Sunset", emoji: "🌅", desc: "Gradient warmth" },
    { id: "cinematic", label: "Cinematic", emoji: "🎬", desc: "Teal & orange" },
    { id: "polaroid", label: "Polaroid", emoji: "📸", desc: "Faded vignette" },
    { id: "cyberpunk", label: "Cyberpunk", emoji: "🤖", desc: "Pink & cyan" },
    { id: "neon", label: "Neon", emoji: "💜", desc: "Electric vibes" },
    { id: "frosty", label: "Frosty", emoji: "❄️", desc: "Icy blue" },
    { id: "aurora", label: "Aurora", emoji: "🌌", desc: "Northern lights" },
    { id: "lavender", label: "Lavender", emoji: "💐", desc: "Purple haze" },
    { id: "noir", label: "Film Noir", emoji: "🎭", desc: "High contrast" },
    { id: "popart", label: "Pop Art", emoji: "🎨", desc: "Bold colors" },
    { id: "monochrome", label: "B&W", emoji: "⚫", desc: "Classic B&W" },
    { id: "retro", label: "Retro", emoji: "🕹️", desc: "VHS style" },
  ];

  return (
    <div
      className="flex flex-col items-center min-h-screen py-8 px-4"
      style={{
        background: "linear-gradient(to bottom right, #FAF3E0, #DCC7AA)",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      {/* 🧋 Branding Header */}
      <header className="text-center mb-8">
        <h1
          className="text-5xl font-extrabold mb-2"
          style={{
            fontFamily: "'Pacifico', cursive",
            color: "#6B4F3B",
            textShadow: "2px 2px 0px #F5E6C5",
          }}
        >
          Moo Coffee ☕ x Moo Booth 📸
        </h1>
        <p className="text-lg text-[#3E2C1C] font-medium">
          Capture your sweetest coffee moments 🍮
        </p>
      </header>

      {/* 📸 Camera Sketch */}
      <div
        ref={sketchRef}
        className="rounded-xl overflow-hidden shadow-2xl border-[6px] border-[#DCC7AA]"
        style={{ width: "640px", maxWidth: "90%" }}
      ></div>

      {/* <button
        onClick={() => p5Instance?.startCountdown()}
        className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-[#C9A26B] hover:bg-[#A47551] text-[#3E2C1C] px-6 py-3 rounded-full font-semibold shadow-lg border-2 border-[#6B4F3B]"
      >
        📸 Take Photo
      </button> */}
      {/* ☕ Filter Buttons */}
      <div className="flex flex-wrap justify-center gap-3 mt-6 max-w-4xl">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            title={f.desc}
            className={`px-4 py-2 rounded-full font-semibold transition-all transform hover:scale-105 ${
              filter === f.id
                ? "bg-[#6B4F3B] text-[#FAF3E0] shadow-lg"
                : "bg-[#FAF3E0] text-[#3E2C1C] border border-[#C9A26B] hover:bg-[#F3E0B3]"
            }`}
            style={{
              boxShadow:
                filter === f.id ? "0 4px 12px rgba(107,79,59,0.4)" : "none",
            }}
          >
            <span className="mr-1">{f.emoji}</span> {f.label}
          </button>
        ))}
      </div>

      {/* 🖼️ Gallery Section */}
      {capturedImg.length > 0 && (
        <div className="mt-12 w-full max-w-6xl text-center">
          <h2
            className="text-3xl mb-6"
            style={{ fontFamily: "'Pacifico', cursive", color: "#6B4F3B" }}
          >
            Coffee Memories Wall ☕📸
          </h2>
          <div className="flex flex-wrap justify-center gap-10 mt-10">
            {capturedImg.map((img, i) => (
              <div
                key={i}
                className="relative bg-[#FFFDF7] border-4 border-[#E2C9A4] rounded-md p-2 shadow-xl transform hover:scale-105 transition-all"
                style={{ width: "220px", height: "280px" }}
              >
                <div className="absolute -top-6 left-1/2 w-[2px] h-6 bg-[#6B4F3B]" />
                <div
                  className="absolute -top-8 left-1/2 w-6 h-3 rounded-sm"
                  style={{
                    background: "#C9A26B",
                    transform: "translateX(-50%) rotate(-5deg)",
                    boxShadow: "0 2px 3px rgba(0,0,0,0.3)",
                  }}
                ></div>

                <div className="relative w-full h-[200px] overflow-hidden bg-[#EEE] rounded-sm shadow-inner">
                  <Image
                    src={img}
                    alt={`Captured ${i}`}
                    fill
                    style={{ objectFit: "cover" }}
                  />
                </div>

                <p className="mt-3 text-[#6B4F3B] text-xs italic">
                  {new Date().toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
                <p className="text-[10px] text-[#A47551] font-semibold">
                  Moo Booth - Moo Coffee
                </p>

                <div className="absolute top-4 right-4 opacity-0 hover:opacity-100 transition-opacity flex flex-col gap-2">
                  <button
                    onClick={() => downloadStyledCard(img, i)}
                    className="bg-[#FAF3E0] text-[#3E2C1C] rounded-full p-2 shadow-md hover:bg-[#E2C9A4]"
                  >
                    ⬇️
                  </button>
                  <button
                    onClick={() => printStyledCard(img, i)}
                    className="bg-[#FAF3E0] text-[#3E2C1C] rounded-full p-2 shadow-md hover:bg-[#E2C9A4]"
                  >
                    🖨️
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-10">
            <button
              onClick={downloadAllAsStrip}
              className="bg-[#6B4F3B] hover:bg-[#3E2C1C] text-[#FAF3E0] px-6 py-3 rounded-full font-semibold shadow-md transition-all"
            >
              ⬇️ Download All as Strip
            </button>
            <button
              onClick={printAllAsStrip}
              className="bg-[#A47551] hover:bg-[#6B4F3B] text-[#FAF3E0] px-6 py-3 rounded-full font-semibold shadow-md transition-all"
            >
              🖨️ Print All as Strip
            </button>
            <button
              onClick={() => setCapturedImg([])}
              className="bg-[#C9A26B] hover:bg-[#A47551] text-white px-6 py-3 rounded-full font-semibold shadow-md transition-all"
            >
              🗑️ Clear All Photos
            </button>
          </div>
          ;
        </div>
      )}

      {/* Footer */}
      <footer className="mt-12 text-sm text-[#6B4F3B] opacity-80">
        <p>© {new Date().getFullYear()} Moo Coffee x Moo Booth ☕📸</p>
        <p>Made with love & caffeine 💖</p>
      </footer>
    </div>
  );
}
