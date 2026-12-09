MARKET VALUE vs MECHIR MATARA PRICE — Sela "SEA & SUN" (lottery 2180), Neot Navon, Haifa
Generated 2026-10-24. Files: market_value.json (per unit), market_comps.json (deals + sources). Raw API answers: ../market/govmap/*.json

1. WHAT THE NUMBERS ARE BASED ON
Primary source: Israel Tax Authority deal records (the data on nadlan.gov.il / govmap.gov.il), real-estate API
  street-deals/11359-81. Gush 11359 parcel 81 is the Neot Navon plan area, and it carries 1,387 registered deals.
  The deals form two clear groups: Mechir Matara/subsidised sales at 10–15k ₪/m², and free-market sales at 20–31k ₪/m².
  - 182 free-market deals, 24 Oct 2024 – Aug 2026. Duplicates removed, plus 2 obvious data-entry errors.
  - Baseline set: 139 regular 4–5 room deals, 90–145 m².
      median 25,315 ₪/m², IQR 24,061–27,055.
      4 rooms: n=83, median 25,238 ₪/m², typical 106 m² for ~2.68M.
      5 rooms: n=56, median 25,801 ₪/m², typical 128 m² for ~3.30M.
  - No time trend over the 24 months (≈ −0.7%/yr ± 1.3), so prices are treated as flat. No date adjustment.
Cross-checks:
  - MM sales in the same parcel over the last 12 months (n=328): 5 rooms ≈13.2k ₪/m² on ~125 m² (≈1.75–1.88M). That's the same level as Sela's MM prices, so both use the same area basis.
  - Adjacent established Neot Peres (Hemda/Zohar/Noy/Hod, buildings ~2010s), resale over 24 months: n=74, median 22,593 ₪/m². That puts the new-build premium at ≈12%.
  - Globes, 23.04.2025: the Haifa municipal appraiser valued Neot Navon free market at ~24,000 ₪/m².
  - Brokers quote 20–25k ₪/m² for Neot Peres (asking, secondary).

2. MODEL
  ₪/m²(floor) = 24,667 × e^(0.0040·floor). This is fitted on 125 Neot Navon free-market deals with a known floor; the floor coefficient is 0.40%/floor ± 0.12%.
     floor 1: 24,766 · 2: 24,865 · 6: 25,266 · 10: 25,674 · 20: 26,722 · 24: 27,153
  View adjustment (ASSUMPTION, not measured from deals): ±5% × (balcony sea degrees − the average Sela unit on the same floor)/90, clipped to ±4%.
     Sea degrees come from model_out tower/boutique view analysis (scenario with plot 8001 built high).
     The adjustment is relative to the same floor so it doesn't double-count the floor premium. In practice it runs about −2% to +3.4%.
  Market estimate = ₪/m²(floor) × (1 + view) × sale area. The comps already include a typical balcony, 1 parking space and storage, so there's no extra adjustment for these.
  Range: low = estimate × 0.950 (Q1/median), high = estimate × 1.069 (Q3/median). Special units get ×0.95 / ×1.08.
  MM price: the page's final formula (15,429.68 ₪/m², floor factor, balcony ×0.4, storage, parking, −300K).
  gain = market − MM price, in today's ₪ (no indexation). gain_pct = gain / MM price.

3. EXAMPLE RESULTS (market estimate [low–high] / MM price / gain)
  210|B5|2         3.10M [2.94–3.31]  MM 1.73M  gain 1.37M (+78.9%)  sea 0°
  210|B5|10        3.21M [3.05–3.43]  MM 1.81M  gain 1.40M (+77.5%)  sea 28°
  210|B5|20        3.36M [3.19–3.59]  MM 1.91M  gain 1.45M (+75.5%)  sea 52°
  210|B5|24        3.43M [3.26–3.67]  MM 1.94M  gain 1.49M (+76.9%)  sea 73°
  210|D4|2         2.71M [2.58–2.90]  MM 1.50M  gain 1.21M (+80.6%)  sea 0°
  210|D4|10        2.81M [2.67–3.00]  MM 1.57M  gain 1.24M (+78.9%)  sea 26°
  210|D4|20        2.90M [2.76–3.10]  MM 1.66M  gain 1.24M (+74.9%)  sea 31°
  210|D4|24        2.95M [2.81–3.15]  MM 1.68M  gain 1.27M (+75.4%)  sea 43°
  B212_54|BM5|1    3.09M [2.94–3.30]  MM 1.79M  gain 1.30M (+72.8%)  sea 0°
  B212_54|BM5|6    3.15M [2.99–3.37]  MM 1.84M  gain 1.31M (+71.1%)  sea 0°
  Gains for the regular types (building × floor keys): 3r 0.93–1.08M · 4r 1.13–1.27M · 5r 1.30–1.55M · 6r 1.51–1.73M; +67% to +88% over the MM price.

4. WHAT'S UNVERIFIED / CAVEATS
  - The deal data doesn't name the project or building, and its floor field is sometimes inconsistent between the two copies of a deal. "Free market" is identified by price level only: ≥18k ₪/m² in a parcel where MM sits at ≤15.5k.
  - Developers usually keep their better units for the free market, so the comps may lean toward better units. The low end (Q1) covers that partly.
  - The comps don't separate boutique buildings from towers. Boutiques use the same curve at floors 1–7.
  - The view premium is an assumption. The floor premium comes from the deals.
  - Penthouses, garden and roof units: no specific comps, so the garden/roof premium isn't modelled. 8 penthouses have no area and aren't valued.
  - The area basis (registered area vs sale area) is assumed equal, based on the matching MM 5-room areas (~125 m²) in the same parcel.
  - The gain is on paper. Tender booklet 292/2021 §3.6.3 says an MM buyer may not sell until 5 years from the completion certificate (תעודת גמר) or 7 years from the lottery (Jan 2023 → Jan 2030), whichever comes first. Renting is allowed. The MM price is also index-linked until delivery, while the market estimate is in today's prices.
  - This isn't a formal appraisal (שומה).
