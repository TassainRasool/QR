# QR Studio

A free, browser-based QR code generator built with React, TypeScript, Vite, Tailwind CSS and `qr-code-styling`.

## Features in this starter
- Website, text, WhatsApp, Wi-Fi, email, phone, vCard contact and location QR payloads
- Live QR preview
- Foreground/background colors, dot styles, corner styles and error correction
- Optional center logo
- PNG and SVG download
- Copy QR image where browser clipboard support allows
- Responsive premium-minimal interface
- No account, backend or QR API

## Run locally
1. Install Node.js 20 or newer.
2. Extract this project.
3. Open a terminal in the `qr-studio` folder.
4. Run:

```bash
npm install
npm run dev
```

5. Open the local URL printed by Vite.

## Production build
```bash
npm run build
npm run preview
```

## Notes
- QR generation runs locally in the browser. User-entered content is not uploaded by this application.
- These are static QR codes. Dynamic redirects, scan analytics and editable destinations would require hosted infrastructure.
- Before printing, test the downloaded code with more than one QR scanner. Very light foreground colors, low contrast, or large center logos can make codes harder to scan.
