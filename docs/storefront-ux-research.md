# Cartunez storefront UX research

Reviewed 4 December 2026. The audit followed three customer tasks from the existing combined site through the revised local production build: finding an accessory for a particular car and budget, checking a guest order before paying, and asking the Secunderabad workshop for a quote.

## Product discovery

An exact part number could be visible in Magento and still produce no search result in the previous storefront. The search dialog matched a single phrase and stopped at eight suggestions. Baymard observed this problem in automotive shopping when customers pasted a model or part number they already knew. The revised search accepts SKUs with or without punctuation, product names and vehicle terms in different orders. Enter opens the full results in the catalogue. [Baymard’s search-query research](https://baymard.com/research-articles/ecommerce-search-query-types)

The seven departments contained 498 listings, ranging from ₹299 to ₹89,990 at the time of the audit. A ₹5,000 ceiling narrowed that selection to 174 products. Shoppers can combine a budget with a department, search term and vehicle. Each active selection can be removed on its own, and the URL reopens the same view. Baymard’s testing identified both price filtering and seeing the active constraints as important for narrowing a list. [Price-filter research](https://baymard.com/research-articles/5-essential-filters) · [Applied-filter research](https://baymard.com/research-articles/how-to-design-applied-filters)

Vehicle filtering needs evidence about fit. Crutchfield builds its recommendations using measurements and installation research. Cartunez currently has vehicle mentions in product listings, so the interface shows possible matches and directs customers to the workshop for year and variant confirmation. [Crutchfield’s vehicle selector and fit research](https://www.crutchfield.com/car/carselector.aspx)

The audit found zero non-placeholder gallery photos across those 498 listings. The homepage uses original generated artwork to identify departments, while individual listings show the actual product name, part number and price. A genuine product image takes precedence when one is supplied. The strongest remaining content improvement is to photograph the most-viewed SKUs and publish those photos against their exact Magento records. [Baymard’s research on communicating catalogue breadth](https://baymard.com/research-articles/inferring-product-catalog-from-homepage)

## Ordering and payment

Editing contact or address information used to discard delivery and payment selections. Customers can now review those details together, edit them in place and retain choices that remain eligible after Magento recalculates the quote. The final action shows the amount and payment timing. A changed total needs fresh confirmation. A UPI order provides a transfer link, QR code and receipt instructions for studio confirmation. [Baymard’s order-review research](https://baymard.com/research-articles/office-depot-order-review-experience) · [W3C guidance on financial submissions](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data)

## Workshop enquiries

Previously all six service pages led to the same blank enquiry. Each now carries its service into the form. Drivers enter their vehicle, choose upgrades, then review the WhatsApp draft. They can change an individual answer and return directly to review. Address, opening hours, directions and a callable number are together on the visit page. [GOV.UK’s check-answers pattern](https://design-system.service.gov.uk/patterns/check-answers/) · [W3C’s multi-page form guidance](https://www.w3.org/WAI/tutorials/forms/multi-page/)

## Verification

- **Rendering.** All ten public routes ship headings and navigation in their initial HTML. The homepage now exposes its responsive hero image before React starts. The 3D model loads on request. In three cold Chrome runs per revision, median mobile Largest Contentful Paint went from **2.01 seconds to 0.96 seconds**. Each used a 390 × 844 viewport, 150 ms latency, 1.6 Mbps download, 4× CPU slowdown and the same offline-catalogue response. These are local lab measurements. Production visitor performance and conversion impact remain unmeasured. [Google’s LCP guidance](https://web.dev/articles/optimize-lcp)
- **Navigation and accessibility.** Browser checks covered 320–1440px widths, keyboard use, shared cart state across pages and tabs, saved filters, enquiry Back and Forward, and informational pages with JavaScript disabled. The cabin comparison supports tapping each finish and operating a slider. The automated axe checks reported zero violations in the nine tested page and dialog states. [W3C guidance on alternatives to dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)
- **Transactions.** Six simulated Magento scenarios covered UPI, cash on delivery with a price change, unavailable stock, an interrupted order response, an address edit that invalidates delivery or payment, and a zero-value virtual order. Live checks read catalogue data. Validation used simulated payments and unsent enquiry drafts.
