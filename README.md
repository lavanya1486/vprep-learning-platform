# VPrep – Your Smart Study Hub for VITians 

**VPrep** is a student-focused learning platform built to make academic resources easily accessible to VIT students. It provides a centralized place to explore subject-wise notes, assignments, and Previous Year Questions (PYQs) without having to search through multiple groups and scattered resources.

**Live Website:** https://vprep-web.netlify.app/

## Features

- **Course Catalogue:** Browse courses organized by programme and university categories.
- **Subject-wise Resources:** Access notes, assignments, and Previous Year Questions in one place.
- **AI Study Tools:** Summarize PDFs and generate 8-, 10-, and 12-mark questions from uploaded or course-resource PDFs.
- **Easy Downloads:** Download study materials directly from subject pages.
- **CAT & Term End Preparation:** Find academic resources to support exam preparation.
- **Decap CMS Integration:** Manage subjects and upload study materials without manually editing website code.
- **Responsive Design:** Smooth browsing experience across desktop and mobile devices.
- **Static Deployment:** Supports deployment through Netlify and Vercel.

## Project Structure

```text
.
├── index.html                 # Entry page and redirect to the main site
├── User/
│   ├── VPrepMain.html         # Main course catalogue
│   ├── VPrepMain.css          # Catalogue styles
│   ├── VPrepMain.js           # Catalogue interactions
│   ├── SubScript.js           # Subject-page materials loading
│   ├── SubStyle.css           # Subject-page styles
│   └── *.html                 # Subject pages
├── content/materials/         # CMS-managed subject JSON files
├── User/materials/            # Uploaded PDF and other study files
├── cms/
│   ├── index.html             # Decap CMS application
│   └── config.yml             # CMS and collection configuration
├── api/                       # Vercel serverless API
├── netlify/functions/         # Netlify serverless API
├── server/                    # Shared AI API handler
├── netlify.toml               # Netlify publish and redirect settings
└── vercel.json                # Vercel redirect settings
```

## AI Study Tools setup

The AI tools use Google Gemini from a serverless function; the API key is never sent to the browser. Add `GEMINI_API_KEY` as an environment variable in the Netlify or Vercel project settings, then redeploy. The frontend calls `/api/generate` on either host.

Students can upload a PDF or select an existing course resource. PDF text is extracted in the browser (up to 30 pages) and sent to the serverless function for processing. The tool produces a summary or five questions each for 8-, 10-, and 12-mark categories. Image-only/scanned PDFs need OCR before they can be used.

For local development, set `GEMINI_API_KEY` in your environment and run `node server/dev-server.js` from the repository root. Open `http://127.0.0.1:3000/User/VPrepMain.html`. A static preview server or opening the HTML file directly does not provide the API endpoint and will not run the AI tools.

The deployed generation endpoint is public and unauthenticated. Configure Gemini API quotas and billing alerts before promoting the feature to a public deployment.

## License

Copyright © 2026 Lavanya Pandit. All Rights Reserved.

VPrep and its source code are proprietary. No part of this project may be copied, reproduced, modified, distributed, or republished without prior written permission from the author.

You may not claim this project or any part of its implementation as your own.

Unauthorized use or redistribution is prohibited.

---

## Made for VITians, by a VITian

VPrep was created with one simple goal: to make academic resources easier to access and help students prepare smarter.

Less searching, more studying. Happy learning!

**Built with ❤️ by Lavanya Pandit**

[Explore VPrep](https://vprep-web.netlify.app/)