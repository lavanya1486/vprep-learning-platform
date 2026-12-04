# VPrep – Your Smart Study Hub for VITians 

**VPrep** is a student-focused learning platform built to make academic resources easily accessible to VIT students. It provides a centralized place to explore subject-wise notes, assignments, and Previous Year Questions (PYQs) without having to search through multiple groups and scattered resources.

**Live Website:** https://vprep-web.netlify.app/

## Features

- **Course Catalogue:** Browse courses organized by programme and university categories.
- **Subject-wise Resources:** Access notes, assignments, and Previous Year Questions in one place.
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
├── netlify.toml               # Netlify publish and redirect settings
└── vercel.json                # Vercel redirect settings
```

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