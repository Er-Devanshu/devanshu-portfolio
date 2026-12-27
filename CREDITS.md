# Credits and licences

The site's own code and text are by Devanshu Tayal. The pieces below come from others and keep their own licences.

## Fonts (SIL Open Font License 1.1)

All fonts are self-hosted from the `@fontsource` npm packages; nothing is loaded from Google or another server.
The OFL allows use, embedding and redistribution (including in the website and the PDF), as long as the fonts are
not sold on their own and the licence travels with them (it is in each package's `LICENSE` file under
`node_modules/@fontsource/`).

| Font | Used for | Package |
|---|---|---|
| Inter | Body text | `@fontsource/inter` |
| Instrument Serif | Headings | `@fontsource/instrument-serif` |
| IBM Plex Mono | Small labels | `@fontsource/ibm-plex-mono` |
| Charis SIL | The CV PDF (embedded in the PDF) | `@fontsource/charis-sil` |
| Sacramento | The signature beside the About portrait: its letters were turned into SVG outlines (`src/components/ui/Signature.jsx`), so the font file itself is not shipped. Sacramento is OFL 1.1. | — |

## Icons

- **Lucide** (`lucide-react`), ISC licence: the line icons.
- The **LinkedIn** and **GitHub** marks (`src/components/ui/Icon.jsx`, `scripts/build-cv.mjs`) are trademarks of
  LinkedIn Corporation and GitHub, Inc., used only to link to Devanshu's profiles on those sites.

## Certification badges and brand names

The badges in `public/images/badges/` (Microsoft Certified Associate, Salesforce Agentforce Specialist, Salesforce Tableau Next Consultant, AWS Certified
AI Practitioner) belong to Microsoft, Salesforce and Amazon Web Services. They are shown only to represent
certifications Devanshu holds, as the issuers' badge programmes allow. Product names such as Microsoft Fabric,
Power BI, Tableau, Databricks, AWS and IBM are trademarks of their owners.

## Pictures

- Portraits and the "DT" logo: supplied by Devanshu Tayal (the logo ships as a single SVG).
- Community covers in `public/images/covers/`: artwork of the communities shown on Beyond Code. Where each one came
  from and the permission to use it is not recorded here yet; add it (Devanshu to confirm).
- Project and case-study illustrations are drawn in code for this site; they are illustrations, not client data.

## Software

React, React Router, Vite and the other npm packages listed in `package.json` keep their own (MIT, ISC or similar)
licences, found in each package's folder in `node_modules/`.
