# Service and pricing guide

- [Website PDF](../../public/documents/treydmark-tech-service-pricing-guide.pdf)
- [Editable copy and FAQ draft](Treydmark-Tech-Service-and-Pricing-Guide-Master.md)

The [pricing guide and FAQ task](https://app.notion.com/p/42a79c71a87e81adb28dc71f6a8ae243) tracks the guide and the separate website FAQ.

## Updating the guide

Edit the Markdown master and run `python3 docs/service-pricing/build-guide.py` from the repository root with ReportLab installed. The renderer uses macOS system fonts by default. Set `TREYDMARK_GUIDE_FONT_DIR` to a directory containing Arial, Arial Bold, and Georgia TrueType fonts if needed. This script is only for editorial updates and is not part of the website build.

The homepage download link sits just below the care plan cards. Keep the public URL `/documents/treydmark-tech-service-pricing-guide.pdf` stable for referrals. When prices or terms change, check the website and PDF together, render all four pages to confirm layout, and verify the contact and download links.
