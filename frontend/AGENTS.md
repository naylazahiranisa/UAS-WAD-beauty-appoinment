<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:image-constraint -->
# NEVER create or overwrite image files in `public/images/`

Real photo files live in `public/images/services/` and may also exist in other subdirectories under `public/images/`. Do NOT generate, create, or overwrite any `.jpg`, `.png`, `.webp`, or other image files in `public/images/` or its subdirectories. Using `write` tool with binary content (e.g. a Base64-encoded placeholder image) that targets a path under `public/images/` is also forbidden. If a placeholder is needed for testing or fallback, use inline CSS `background-color` or a data-URI SVG directly in the component — never a physical file on disk.
<!-- END:image-constraint -->
