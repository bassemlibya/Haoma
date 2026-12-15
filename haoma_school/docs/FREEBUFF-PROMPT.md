Read docs/DESIGN.md and .github/copilot-instructions.md fully before changing anything.

Goal: make public/index.html match the approved mockups in docs/design/ exactly (layout, colors, spacing, texts), without changing behavior or data.

Do in this order, one commit each:
1. Replace the cell modal with a popover menu anchored to the clicked cell (5 actions as in DESIGN.md, keep the existing functions setCell, moveCell, setExam, delete). Close on outside click and Escape. On phones show it as a bottom sheet.
2. Exams screen: restyle to the mockup (filter card, date x grade grid, cells with subject and time).
3. Print preview: restyle the toolbar and sheet frame as in the Print mockup. Printing output must stay unchanged.
4. Settings and Subscription screens as cards in the same style (subscription plans: فصل واحد 350 د.ل، سنوية 500 د.ل، 3 سنوات 960 د.ل).
5. Replace lock()/login()/register with the three auth screens from public/design/auth.html, keeping the existing AES-GCM local encryption.
6. Empty states, keyboard focus styles, mobile layout under 800px.

Rules: single file, vanilla JS, no frameworks or build step, Arabic RTL white theme only, do not rename D.* fields, do not touch the official plan, escape all user text with esc(). Compare each screen with its mockup before finishing and list any visible difference in the final message. Open one pull request.
