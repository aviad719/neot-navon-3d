

===== README_v3.txt =====
Realistic look v3 (2026-10-23). The published folder is site/; the previous version is in site_v2_backup/.
- data.json buildings[].pr: CCW footprint p, floor height fh, roof z rz, crown cr, inset polygon ins (mech block or penthouse), balcony segments bal, style st, cap=[floors,'dark'|'glass'].
- data.json landuse: plan 304-0086512 polygons (local coords) painted client-side. merc: affine fit from local coords to web-mercator (wide/near).
- The ground uses Esri World Imagery tiles fetched in the browser (CORS *) and drawn onto canvases. Nothing heavy ships with the site.
- PUBLISH: keep the site folder under 1.3 MB total so it goes up in one request. Staging across several requests lost files on 2026-10-23 (publish failed with ENOENT index.html).
- Screenshots: node shot3.mjs <base> <outdir> '[["name","?query","js"]]'. Use window.__setCam([x,y,z],[tx,ty,tz]) to place the camera; wait for window.__tiles().pending===0.


===== README_v4.txt =====
v4 (2026-10-23): 5 features added on top of v3 (backup of v3 in site_v3_backup/).
- Boutiques in picker: data.bout (from model/boutique_units.json = per building type + E4/BM5/I4 corner+balcony, est flag) + analysis model/view_analysis_boutique_sun.py -> model_out/boutique_sun_views.json (also sun for towers).
- Sun: data.sun.{tower,bout}[key][dec|mar|jun][floor-1]=[hours,"shading text"]; client sunPos() moves sunL; ?sun=1&day=355&hr=14.5
- Privacy: client privCalc() (per facade, 80 m, ±65°, occlusion by 2D segment test); ?priv=1; model_out/privacy_summary.json
- Nearby: data.pois (Nominatim/OSM + plan 304-0086512 public/open-space plots); ?near=1
- Noise: data.roads (OSM API; r4/r2/rail polylines, local coords); ?noise=1
Publish: one request (site ~670 KB). Screenshots: node shot3.mjs <base> <outdir> '[[name,query,js]]'; window.__show(id), __setCam.


===== README_v5.txt =====
v5 (2026-10-23): ranking / compare / favourites / wind / floor plans / price + free-market flag, on top of v4 (backup in site_v4_backup/).
- Published folder: site/ (= site_v5/). JS added to index.html is in site_v5_parts.js, CSS in site_v5_css.css; spliced before 'window.__dbg=' in site_v4_backup/index.html.
- data.json additions: wind (Meteostat 40155 roses + ERA5 check, model/wind_rose.json), plans (Sela tower/boutique crops: items[t:<tower>|b:<boutiqueId>] with url/side/bw/bh; other[plot] = per-plot sheet), price2 (Aviad formula, per type; fm_units = types flagged 'ייתכן שוק חופשי').
- All Sela units parsed from the area tables: model/sela_all_units_prices.json (953 rows). Top 20% = 191 units.
- Plan images live on helper sites (one request each, <800 KB): neot-navon-plans, -plans-2, -plans-3 (Sela), -plans-4, -plans-5 (other plots). Sources in model/plans_site_*/.
- URL params: sheet=rank|cmp|fav|plan|wind, rooms=5.4, cr=sea.sunw.~suns, bt=t|b, hfm=1, fav=t.210.B5.10~b.B209_158.E4.6, cmp=..., wind=1&ws=summer_pm|winter_storm|night|winter_all.
- Screenshots: model_out/g_*.png. Test: node shot5.mjs <base> <outdir> '[[name,query,[js steps]]]'.


===== README_v6.txt =====
v6 (2026-10-23): final price formula (Aviad agreed). Backup of v5 site: site_v5_backup/.
- data.price2 = {P:15429.68, st:7.2 (storage m2, median of 153 storerooms in 221/213 basement plans), types{sale,bal}, cut (top-20% price), ...}; client priceOf(u) computes per floor: (sale*P+bal*0.4*P)*FFAC + st*0.3*P + 2P - min(300k,20%); FFAC towers mid 12.5, boutiques mid 3.5, clamp 0.95-1.05. fmOf(u)= price>=cut.
- model/sela_all_units_prices.json recomputed (fields kind, ff, pre, price, fm). Old: sela_all_units_prices_v5_aviad15300.json.
- Panel price line + note via EXTRA/EXTRA_NOTES pushes after FMB. __v5 exports priceOf, fmOf.
- Syntax check: extract <script type=module> to /tmp/chk.mjs, node --check.
- Other-plot plans (v6): data.plans.other now has 25 plots (all except 227: its drawings are elevations only; DWF has 3 elevation sheets + 1 other). New crops: sources in model/plans_site_5 (=neot-navon-plans-6: 201,202,219), plans_site_6 (=plans-7: 220,222,230), plans_site_7..10 (=plans-8..11: 203,211,214 | 215,223,224 | 225,226,228 | 229). One request each (<700 KB).
- Method: pdftoppm -scale-to-y 520 thumbs of every page; vector strips render in seconds; render_region with -x -y -W -H at H 2000-3000 for the crop. Converted pages with embedded JPEG: pdfimages -j + PIL draft.
- Test oplan: JS create button data-oplan=<plot> and click (see model_out/h_oplan_*.png).


===== README_v7.txt =====
README_v7 (2026-10-24) — features A, B, C on https://neot-navon-3d.sites.tab.bot/ (source dir model/site_v8; backups site_v6_backup (pre-v7), site_v7_backup (A+B)).
A dims+furniture: code model/site_v7_partA.js (planHTML override, FURN_T, localStorage nn5_furn). Interiors: model/interiors/*.json, JSONP on neot-navon-plans-12 (int_site/).
B walk: V7B in index (buildWalk, intXform from unit pts; floor base tower g+4.5+(f-1)*3.15, boutique g+3.08f). URL walk=1&wj=liv|bal|bed|mmd.
C real view ("📷 מבט אמיתי"): no Map Tiles key / Cesium token reachable (vendor proxy = google-ai only) -> server-side stills.
 - eshot.mjs: Google Earth Web via browser session, URL @lat,lon,ALTa,0d,64y,HEADINGh,90t,0r, 1200x800 (vert FOV 64 -> horiz 86.3).
 - rshot.mjs + window.__rmode('bld',x,y,z,h,fov,0,hideId) on dev: planned buildings only on magenta bg, own building hidden.
 - VPs: earth/vps.json (148): towers B5/D4 f5,10,15,20,25; A6/C3 f10,20; boutique units f2,5; eye 1 m (towers)/2 m (boutiques) outside balcony point, z=g+4.5+(f-1)*3.15+1.6 / g+3.08f+1.6. ITM->WGS84 via pyproj EPSG:2039, origin 197300,742500.
 - composite(): chroma unmix magenta, patch Earth "Dismiss" popup with sky, crop rows 86..680; c_=composite 960w q62, r_=raw Earth 760w q58 -> earth_out/.
 - Hosting: neot-navon-real-1..14 (real_site_N, <=840 KB each, ONE request each; a 3.9 MB site failed at upload staging). All 296 URLs verified 200 + size.
 - Page: V7C (RV data inline: v[key]={f,h}, host[id], hfov); button in balcony panel (EXTRA), 📷 in walk bar; overlay #rvbox with floor chips, with/without neighbourhood, compass ticks; note in מקורות והסברים.
 - Screens: model_out/i_real_*.png


===== README_v9.txt =====
README_v9 (2026-10-24) — walk-through fix (Aviad: "room looks tiny" + plan button). Source: model/site_v9 (backup of pre-fix live: site_v9_backup).
Interiors v9: model/interiors_v9/*.json, JSONP on NEW helper neot-navon-plans-13 (int_site_v9/); INT_BASE in site_v9 points there (plans-12 = old v7 data, still used by backups).
What was wrong:
 - t_209 / t_212 unit B: auto room detection put 'חדר הורים' (4.76x2.72, 9.2 m2) in the outdoor gap between wings B and D (y 17.8-20.4); real master (NE corner, drawing 2.95x4.11 = 12.1) unlabelled; B's balcony (6.48x3.36) assigned to A. Fixed by mirroring A's master across the A/B axis (sum of living-room edges), moving the balcony, recomputing ext.
 - FOV: eyeFov gave vertical 108 deg on portrait. Walk now 85 deg vertical over the VISIBLE area (camera.setViewOffset so the principal point is centred above the walk bar; ~57 deg horizontal on 390x844), 58-72 landscape; pinch 40-100.
 - Placement: intXform aligned unit ext to pts-1 m; the model footprint (pr.p bbox) = plan floor bbox incl. balconies (209: 30.8x28.5 vs 30.9x28.5). Now: if both dims match within 1.2 m -> fit whole floor bbox (towers 209/210/212/221W + most boutiques: walk X.fit='footprint'), else old corner alignment. Shift was 3.3 m (209/212 B), 3.2 m (210 B / 221W B).
 - Yellow line = selEdge (selected building outline, depthTest:false) left visible from an overview tap; enterEye/enterWalk now hide it. Eye-mode building toast suppressed in walk.
 - Thin 1-px 'g' lines lying against walls rendered as frosted glass panes -> filtered (g/d with thickness 1 px and >=70% wall alongside dropped).
New data fields per interior: sp (spawn = max clearance point in room), spc, fb (flood-fill bbox), o (interior door openings: 0.6-1.1 m gaps in <=0.4 m walls, not leading to balcony/outside), fi / fbal (floor split interior / balcony), fe (floor bbox), sec on secondary balconies.
V8 block in index (search 'v8: walk-through'): canvas textures (parquet 1.6 m tile, porcelain 1.2 m, plaster), geo8 (world UVs + baked face shading + AO gradient), frames (anthracite alu), wood door casings + lintels at 2.1 m, skirting, ceiling lamps, furniture from nn_furn as volumes, walk spawn = back wall on the window axis facing the (exterior) window; living faces the balcony door; balcony pitch -0.28. 📐 תרשים overlay (#wplan, SVG from interior data, you-are-here + view cone, tap = walk there). Debug: window.__v7.wdbg(), openWPlan().
shot5.mjs JS steps must be IIFE strings "(()=>...)()" (a bare arrow string is returned unevaluated); pass the items via argv list (Popen without shell) to avoid quote breakage.
Known limits: boutique B213_145 / B213_53 / B210_63 BM masters are mis-segmented (L-shaped / merged regions) — spawn still lands in a room but the label size is unreliable. Ceiling 2.7 m = floor-to-floor 3.15 (towers) minus slab+floor build-up (no section drawing checked).


===== README_v10.txt =====
README_v10 (2026-10-24) — collapsible balcony-view panel + full-screen real view. Source: model/site_v10 (pre-change backup: site_v10_backup = v9). Published to neot-navon-3d-dev and neot-navon-3d.
All changes in one block in index.html, search 'v10: collapsible'. Plus small edits inside renderRV (bottom chrome wrapped in <div class="rb">, note in <details class="nd">, #rvx2 close button) and openRV (adds class fs) and the rvBox click handler (tap on image toggles class 'bare').
- #pmin tab on #pick's top edge (eye mode only, hidden in walk): '▼ הסתר פרטים' / '▲ הצג פרטים'. body.pmin hides #stats/#ubar/#hint, shrinks #tools to 34px round icons (labels wrapped in span.tl), smaller #btns. State in localStorage nn5_pmin. window.__v10.setPmin(v,save).
- eyeFov override (non-walk eye): camera.setViewOffset over the area above #pick (ResizeObserver on #pick re-fits), so the view is centred above the panel and fills the screen when collapsed; exitEye clears the offset.
- Bug fixed: with ?eye=1 on load, stats were built before the 🚶/📷 buttons were registered (buttons missing until a re-select); stats are rebuilt at the end of the v10 block.
- Real view (#rvbox.fs): photo fills the screen height (swipe sideways), header/chips overlaid with gradients, tap the photo = clean screen (✕ stays at top-left).
Screenshots: model_out/k_panel_expanded.png, k_panel_collapsed.png, k_real_full.png, k_real_bare.png, k_walk_check.png, k_orbit_after.png, k_live_collapsed.png.


===== README_v12.txt =====
README_v12 (2026-10-24) — walk-through round 3 (scale, real doors, collision, validated spawns, dollhouse, furniture from the drawing).
Source: model/site_v12 (built from site_v10; live backup before this change: site_v12_backup = v10). Published to neot-navon-3d-dev and neot-navon-3d.
New helper site neot-navon-plans-14 (folder model/int_site_v12): interiors v12 JSONP <key>.js + cleaned plans nf_<img>.jpg. INT_BASE now points there; ?intbase=URL overrides it (local tests).
Data (model/interiors_v12/*.json, built in-session from interiors_v9 + plans/*.jpg):
 - w: walls snapped to the drawing's wall pixels across their thickness (old data walls were ~1 dm thick/offset: 209 B corridor 0.90 m -> 1.01 m, plan says 105).
 - dr: doors detected from the drawn door arcs: o = opening rect (dm), h = hinge (dm), a = closed direction, n = swing direction, R = width (m). Openings carved through walls that had been drawn closed; slit gaps <=0.4 m and exterior gaps without a window filled. o = [] (old casings dropped).
 - units[*].fd: furniture detected in the drawing (src 'plan', 734 pieces) + fallback staging (src 'auto', 223): {t,x,y,r,w,h} metres, r deg clockwise, back of the item at local -y.
JS: everything in one block, search 'v12: walk-through round 3'. Small edits: INT_BASE line, intPlanBlock image href (no-furniture image), planSVG (furniture w/h + door arcs), wplan tap -> window.__v12goPlan.
 - FURN is a Proxy: a unit with no saved user list shows u.fd; the first edit stores it as the user's list; '↺ ריהוט מהשרטוט' resets. FURN_T has new types (kitchen, tv, arm, ctable, night, tub, shower, wc, sink, wash); items carry w/h.
 - Camera: hFOV 62° on portrait (vFOV ~97°, horizon at 52% of the visible area), 60° vertical on landscape; eye 1.6, ceiling 2.7, doors 2.1, sills 0.9.
 - Materials: vertex-coloured merged geometry (structure / furniture / glass / AO), parquet texture 0.19x1.2 m planks, 60x60 porcelain in wet rooms + balconies; wall AO from a wall grid probe, floor + ceiling contact-shadow strips.
 - NAV grid (dm): dW (distance to wall/glass/outside floor), dF (to furniture); free = dW>=3.5 (2.0 inside door openings) and dF>=1.5. walkStep stops at walls; tap-to-walk snaps to free floor (same room preferred) and walks a BFS path; spawnFor() = inside room, dW>=5, dF>=6, LOS to the room's exterior window, facing it.
 - 🏠 מבט על (dollhouse): button in the walk bar; clipping plane at floor+1.2 m on structure/glass, caps, ceiling + upper shell hidden, room labels, OrbitControls; tap a room = walk there. URL &doll=1.
 - Labels: geo sprites (ים/כרמל/צפון) hidden while walking.
 - Debug: window.__v12.state(), .spawnCheck(), .jump(j), .goTo(px,py,yaw), .walkStep(m), .dollEnter().
Spawn check (all 27 interior keys x units x rooms): {'ok': 634, 'warn': 48, 'fail': 1}; table model_out/m_spawn_check.txt. Only fail: b:B213_145 E master (known mis-segmented room); 'bed' jump falls back to the next bedroom.
Plan furniture/doors detection is heuristic: expect some misses/misclassified pieces (user can edit), and some false door leaves (e.g. near tubs).
Render harness used: /tmp/render.py (playwright, chrome-headless-shell, swiftshader), Popen + start_new_session + 90 s kill; ~35 s per view.
Screenshots: model_out/m_*.png.


===== README_v13.txt =====
README_v13 (2026-10-24) — realistic 3D furniture + IKEA catalogue.
Source: model/site_v13 (copy of v12 + one new block). Backup of the live v12 source: model/site_v13_backup. Published to neot-navon-3d-dev, then neot-navon-3d.
Helper site neot-navon-furn-1 (folder model/furn_site_1): JSONP files m_<model>.js / t_<texture>.js = __f13(name, base64 of GLB/JPG). *.sites.tab.bot sends no CORS headers, so JSONP like the interiors. NOTE: publishing that folder WITH an index.html failed on control (ENOENT on uploads/.../index.html, twice); without index.html it published and serves fine.
?furnbase=URL overrides the helper (local tests); ?boxes=1 = old box furniture.
JS: one block "v13: realistic 3D furniture" at the end of the v12 block (needs GB, furn3D, fW/fH, fIcon, fdDefault, dollApply in scope). v12 buildWalk edit: furniture boxes go into their own GB "furnbox" mesh; after the build, window.__F13walk(g,FL,X,z0,fbm) loads only the models this unit's 🛋️ list uses, builds InstancedMeshes (one per model part + one instanced soft contact-shadow quad), and removes the box mesh. Types without a model stay boxes.
 - createF13(): GLTFLoader + MeshoptDecoder (three r160 addons, dynamic import); geometry converted to float, merged per material, normalised (centre x/z, base y=0); per-instance non-uniform scale to the item's exact W×D (×H when known; h:0 = keep model height for cabinets/appliances).
 - Shading: MeshMatcapMaterial with generated matcaps (matte/satin/gloss), no lights, no post-processing. Named material library LIB (fab_*, wood_*, white_matte, counter, steel, chrome, ceramic, glass...) with shared 256 px CC0 textures.
 - f13Compose(): item -> model placements (table = table + chairs on both long sides; kitchen = 60 cm modules: sink/stove/drawers + uppers + hood, + fridge at 4+ modules; bed2 adds nightstands unless IKEA; tv = unit + TV; desk = desk + office chair).
 - Dollhouse: kitchen uppers/hood (tag "upper") hidden.
 - New 🛋️ types: fridge, patio, shelf, dresser, chair, dchair, sofaL. fdDefault adds a patio set to every balcony >= 2.8 x 1.45 m with nothing drawn (80 of 80 balconies).
 - IKEA: IKEA13 const embedded (from model/ikea_catalog.json, 46 items, all with W×D×H, price and URL, checked 24.10.2026 on ikea.com/il/he via ikea.co.il). 🛋️ panel -> "🟦🟨 קטלוג איקאה" list; a tap adds the item (t, w,h = IKEA W/D in m, H, ik id) to the matching room; a selected IKEA item shows a card (real dims, IKEA price checked on date, product link). Beds: H = max(height, 0.8) for the headboard look; patio sets: footprint = table + chairs.
 - Debug: window.__v13.stat() (models, pieces, draws, tris, ms), __v13.furn()/set(L).
Models (furn_build/): Poly Haven CC0 (arm=modern_arm_chair_01, tvunit=modern_wooden_cabinet, patio=outdoor_table_chair_set_01, night=side_table_01, desk=SchoolDesk_01, shelf=wooden_display_shelves_01, ctable=modern_coffee_table_01, ctable_r=coffee_table_round_01; simplified, textures 512/256 jpg, meshopt); Kenney Furniture Kit CC0 (toilet, bathtub, shower, washer, chairDesk; remapped materials, metric size); parametric models built here (bed1/2, sofa2/3/L, ward2/3/4, dresser, night2, table, chair, tv, k_drawer/door/sink/stove/upper/hood, fridge, vanity), source furn_build/models.py. Largest file 259 KB (tvunit). Textures: oak_veneer_01, american_walnut_veneer, rough_linen, wool_boucle, jersey_melange, granite_tile (Poly Haven CC0; fabrics re-levelled to neutral grey so tints set the colour).
Perf (209 B f10): 21 models, 41 pieces, 68 draw calls, ~77k triangles, models ready ~0.3–0.9 s after the walk opens.
Spawn check unchanged: ok 634, warn 48, fail 1 (b:B213_145 E master, known).
Screenshots: model_out/n_*.png. Build pipeline: /tmp/furn (node_modules: gltf-transform v4, meshoptimizer, sharp; proc.mjs copy in furn_build); render harness /tmp/render.py, run with the kernel-venv python; local server on :8777 (8765 is taken).
