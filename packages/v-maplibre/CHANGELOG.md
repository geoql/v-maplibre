# Changelog

## [4.5.0](https://github.com/geoql/v-maplibre/compare/v4.4.0...v4.5.0) (2026-12-24)


### Features

* **mapcn-vue:** add the Globe to Mercator example ([#274](https://github.com/geoql/v-maplibre/issues/274)) ([df8bd54](https://github.com/geoql/v-maplibre/commit/df8bd54890749c748d949982c43149d0d333f836))


### Bug Fixes

* **v-maplibre:** accept gaussian-splat-lite 2 and maplibre-gl-lidar 0.24 as peers ([06d0b2e](https://github.com/geoql/v-maplibre/commit/06d0b2eab709887b8ca9272cc308847fdf069342))

## [4.4.0](https://github.com/geoql/v-maplibre/compare/v4.3.1...v4.4.0) (2026-12-10)


### Features

* **v-maplibre:** switch globe to mercator by zoom with mercatorAboveZoom ([#268](https://github.com/geoql/v-maplibre/issues/268)) ([e5e571f](https://github.com/geoql/v-maplibre/commit/e5e571fb9217da8b60950dc4fbe2e124f15e84d7))


### Bug Fixes

* **v-maplibre:** accept apache-arrow 18 to 21 as a peer ([#273](https://github.com/geoql/v-maplibre/issues/273)) ([89d4c5f](https://github.com/geoql/v-maplibre/commit/89d4c5f3a1d2cd4b049de07bb748cfc8a9cfeec2))
* **v-maplibre:** keep flights and the depth test across a projection switch ([#271](https://github.com/geoql/v-maplibre/issues/271)) ([38a6fcc](https://github.com/geoql/v-maplibre/commit/38a6fcc5e7409d317c8a0c2cb4761a0afa2c3e41))


### Code Refactoring

* **v-maplibre:** use kebab-case names for the 11 camelCase source files ([#270](https://github.com/geoql/v-maplibre/issues/270)) ([f302759](https://github.com/geoql/v-maplibre/commit/f302759986776543775807c66cde31fab2789e0c))

## [4.3.1](https://github.com/geoql/v-maplibre/compare/v4.3.0...v4.3.1) (2026-12-08)


### Bug Fixes

* **v-maplibre:** draw the eye and eye-off icons inside their viewBox ([#266](https://github.com/geoql/v-maplibre/issues/266)) ([add59ab](https://github.com/geoql/v-maplibre/commit/add59abc8687d75c7aaa21b1d5a409728b8e6008))

## [4.3.0](https://github.com/geoql/v-maplibre/compare/v4.2.1...v4.3.0) (2026-12-08)


### Features

* **v-maplibre:** add the basemapLabels prop to VMap ([#264](https://github.com/geoql/v-maplibre/issues/264)) ([e1063e1](https://github.com/geoql/v-maplibre/commit/e1063e110ad363e87db68512e8ba90ac710558af))

## [4.2.1](https://github.com/geoql/v-maplibre/compare/v4.2.0...v4.2.1) (2026-12-08)


### Bug Fixes

* **v-maplibre:** a lidar map removed mid-load no longer throws ([#261](https://github.com/geoql/v-maplibre/issues/261)) ([99108d6](https://github.com/geoql/v-maplibre/commit/99108d61c676e19ae1c9faf587a5d0679d9bbab1))
* **v-maplibre:** draw deck.gl layer components in the order of the template ([#251](https://github.com/geoql/v-maplibre/issues/251)) ([9763cb5](https://github.com/geoql/v-maplibre/commit/9763cb55d3e7a46e7bd1cc6ab69184ba97d5ffee))
* **v-maplibre:** draw layers that useDeckLayers() adds when the map has no layer component ([#249](https://github.com/geoql/v-maplibre/issues/249)) ([cb76572](https://github.com/geoql/v-maplibre/commit/cb76572a19bf98ae9c54b7b6d3f46b4e8201e483))


### Code Refactoring

* remove dead code, unused dependencies and duplicate helpers ([#254](https://github.com/geoql/v-maplibre/issues/254)) ([405b3e1](https://github.com/geoql/v-maplibre/commit/405b3e1bf39feb0b58bdcd4303b47f73b8e3a84a))

## [4.2.0](https://github.com/geoql/v-maplibre/compare/v4.1.0...v4.2.0) (2026-12-08)


### Features

* **v-maplibre:** add VLayerMaplibreCustom for MapLibre custom layers ([#228](https://github.com/geoql/v-maplibre/issues/228)) ([7700b42](https://github.com/geoql/v-maplibre/commit/7700b4241a9e3e8f961d4f966eebc41272527239))


### Bug Fixes

* **v-maplibre:** honour before on vector and raster layers with no layout ([#232](https://github.com/geoql/v-maplibre/issues/232)) ([7f30be2](https://github.com/geoql/v-maplibre/commit/7f30be2f5dea3f800a598e413960e598919aede9))
* **v-maplibre:** put the map panel sheet under the map, not over it ([#230](https://github.com/geoql/v-maplibre/issues/230)) ([8dfa907](https://github.com/geoql/v-maplibre/commit/8dfa90743c670a640b2084c85b69b5cae38342ba))

## [4.1.0](https://github.com/geoql/v-maplibre/compare/v4.0.2...v4.1.0) (2026-12-07)


### Features

* **controls:** add useLayerControl, layer groups, row actions and inline placement ([#223](https://github.com/geoql/v-maplibre/issues/223)) ([5a79370](https://github.com/geoql/v-maplibre/commit/5a793708e3bdca4aefe82097e7d04ddc3e9f68a8)), closes [#215](https://github.com/geoql/v-maplibre/issues/215) [#217](https://github.com/geoql/v-maplibre/issues/217)
* **controls:** add VControlTime and useTimeSteps for discrete time steps ([#222](https://github.com/geoql/v-maplibre/issues/222)) ([9b5feed](https://github.com/geoql/v-maplibre/commit/9b5feedebcbd820c5aff70edaa37af0101de0ece)), closes [#216](https://github.com/geoql/v-maplibre/issues/216)
* **controls:** let VControlLayer and VControlLayerGroup drive MapLibre custom layers ([#219](https://github.com/geoql/v-maplibre/issues/219)) ([61db5d1](https://github.com/geoql/v-maplibre/commit/61db5d104c52704b78c7a367f4ad2fe30238b4e7)), closes [#214](https://github.com/geoql/v-maplibre/issues/214)
* **v-maplibre:** add VMapPanel, useMapPanel and the map-panel registry item ([#218](https://github.com/geoql/v-maplibre/issues/218)) ([cd5084a](https://github.com/geoql/v-maplibre/commit/cd5084a8e1461d6be1fd41f0081544e9d13650d1)), closes [#213](https://github.com/geoql/v-maplibre/issues/213)

## [4.0.2](https://github.com/geoql/v-maplibre/compare/v4.0.1...v4.0.2) (2026-11-29)


### Bug Fixes

* **v-maplibre:** hold one worker reference so an app builds one MapLibre worker ([#210](https://github.com/geoql/v-maplibre/issues/210)) ([3752beb](https://github.com/geoql/v-maplibre/commit/3752beb03d84900e02c40642844f706fa89d21fb))
* **v-maplibre:** take the MapLibre worker from the app's own maplibre-gl ([#205](https://github.com/geoql/v-maplibre/issues/205)) ([a6bcfc8](https://github.com/geoql/v-maplibre/commit/a6bcfc8a331baf3ea78d4c352681dad9e880d941))

## [4.0.1](https://github.com/geoql/v-maplibre/compare/v4.0.0...v4.0.1) (2026-11-23)


### Bug Fixes

* **v-maplibre:** accept empty and URL GeoJSON data, keep before order ([#203](https://github.com/geoql/v-maplibre/issues/203)) ([b946c43](https://github.com/geoql/v-maplibre/commit/b946c43e8dda96ada40f54fa4e26922a73b047b6))


### Miscellaneous

* **deps:** bump vite-plus from 1.5.0 to 1.7.0 in the minor-and-patch group across 1 directory ([#197](https://github.com/geoql/v-maplibre/issues/197)) ([3bfecd0](https://github.com/geoql/v-maplibre/commit/3bfecd0eb4bee6b69b5920d9a2b2f2ea442eaf6f))

## [4.0.0](https://github.com/geoql/v-maplibre/compare/v3.1.2...v4.0.0) (2026-11-22)


### ⚠ BREAKING CHANGES

* **v-maplibre:** the raster and Zarr layers need @developmentseed/* 0.10. VLayerMultiCog `sources` values are URLs (or opened GeoTIFFs), not { url } objects. VLayerCog `geotiff` no longer accepts a Blob.

### Features

* **v-maplibre:** move the raster and Zarr layers to deck.gl-raster 0.10 ([7f61c35](https://github.com/geoql/v-maplibre/commit/7f61c35314c766df2591267bd7b1e1760b99e519))


### Bug Fixes

* **v-maplibre:** add layers again after map.setStyle() ([111a20d](https://github.com/geoql/v-maplibre/commit/111a20d8909b297176fdfe61cf9f8c0210354353)), closes [#188](https://github.com/geoql/v-maplibre/issues/188)
* **v-maplibre:** clear vue-doctor findings from the 4.0 work ([0613c27](https://github.com/geoql/v-maplibre/commit/0613c27e0542eaed0b3c1991b340fe8c08d46012))
* **v-maplibre:** give deck.gl a map.transform on maplibre-gl 6.19 ([1f5d885](https://github.com/geoql/v-maplibre/commit/1f5d885f3cf60d0d10ecdad35d3c82de422034bb))
* **v-maplibre:** keep [@deck](https://github.com/deck).gl/mapbox out of the core entry ([0f94be2](https://github.com/geoql/v-maplibre/commit/0f94be26022d3c56babba65208ed3a9432ad7ca1)), closes [#187](https://github.com/geoql/v-maplibre/issues/187)
* **v-maplibre:** use the VMap element as the map container by default ([9ebadc7](https://github.com/geoql/v-maplibre/commit/9ebadc745fc14e3e8a604482e7833130dea8cc2a))


### Documentation

* document @developmentseed/* 0.10 for v4 ([1055a91](https://github.com/geoql/v-maplibre/commit/1055a910d6932872c917730e033a9a29ae2c08b5))


### Miscellaneous

* **deps:** update dependencies ([8870df4](https://github.com/geoql/v-maplibre/commit/8870df4ef7457efbf8bbf05f05b3a40539773e05))


### Code Refactoring

* name local variables in camelCase ([8143329](https://github.com/geoql/v-maplibre/commit/81433298159a372832bd53f98a2fae3073eb9f2f))

## [3.1.2](https://github.com/geoql/v-maplibre/compare/v3.1.1...v3.1.2) (2026-11-07)


### Bug Fixes

* **v-maplibre:** gate style mutations on a parsed style, not loaded tiles ([6d36a85](https://github.com/geoql/v-maplibre/commit/6d36a85911dcffddb1536f0a049f1887fdbcf802)), closes [#183](https://github.com/geoql/v-maplibre/issues/183)


### Miscellaneous

* **deps:** bump tsdown css, gaussian-splat-lite, comark, wrangler, motion-v, tailwindcss ([da34129](https://github.com/geoql/v-maplibre/commit/da341299bd76ddb4462b623abc74fe59e39e7f17))

## [3.1.1](https://github.com/geoql/v-maplibre/compare/v3.1.0...v3.1.1) (2026-11-06)


### Bug Fixes

* **v-maplibre:** remove raster, vector and pmtile layers on unmount ([8f46ff1](https://github.com/geoql/v-maplibre/commit/8f46ff16a44c36f7303923c538d77ef60243d40b)), closes [#180](https://github.com/geoql/v-maplibre/issues/180)


### Miscellaneous

* **deps:** bump vitest to 5.1.0 in v-maplibre devDependencies ([4b6f79e](https://github.com/geoql/v-maplibre/commit/4b6f79e8331f4283629bf6ee26a6dda118d8a9e5))
* **deps:** latest dependencies, node 26 lts and pnpm 12.18.0 ([ea505e6](https://github.com/geoql/v-maplibre/commit/ea505e6e9c9b9feec4b8915b7dfeaa184ed9ff64))

## [3.1.0](https://github.com/geoql/v-maplibre/compare/v3.0.1...v3.1.0) (2026-10-27)


### Features

* **v-maplibre:** concurrencyLimiter prop and error event on COG layers ([d6b4af8](https://github.com/geoql/v-maplibre/commit/d6b4af87a7c17c43a927487c523bb1e24ff8e71b))
* **v-maplibre:** expose maplibre-gl-lidar 0.18-0.21 features on VControlLidar ([c9fcc6a](https://github.com/geoql/v-maplibre/commit/c9fcc6a25b47938b888f771f5564eaee25193078))
* **v-maplibre:** reactive globalState and dragRotate props on VMap ([e373a3c](https://github.com/geoql/v-maplibre/commit/e373a3c221f3d44a0f4584b9130b692762876c7b))


### Bug Fixes

* **deps:** bump @sparkjsdev/spark to 2.4.0 ([35184de](https://github.com/geoql/v-maplibre/commit/35184de035dc395e4c124d13e0f2c506287b9ebf))
* geolocate event payloads, VMarker shorthand props and registry supportPmtiles ([#173](https://github.com/geoql/v-maplibre/issues/173)) ([69b17f3](https://github.com/geoql/v-maplibre/commit/69b17f3ec6147e2dfe6f0bcb4abd7e54ddee25fa))
* **lidar:** release the LiDAR control's GPU context and cancel loads on unmount ([eaf827e](https://github.com/geoql/v-maplibre/commit/eaf827eccf719b327fd5ecc903fdcb04892c4e3d))
* **v-maplibre:** draw 3D-tiles splat content with Gaussian Splat Lite ([693df96](https://github.com/geoql/v-maplibre/commit/693df96367bbe87e338420d5a2d7bc14cdb2d09f))
* **v-maplibre:** load the Draco decoder from three, not a CDN ([8bef8a6](https://github.com/geoql/v-maplibre/commit/8bef8a6b52336cbac6e1420d33772e387108a481))
* **v-maplibre:** release each map's WebGL context on unmount ([437be12](https://github.com/geoql/v-maplibre/commit/437be12c4790871426219332ea79d4378553215e))
* **v-maplibre:** wait for the style before layers change it ([ecd2e1f](https://github.com/geoql/v-maplibre/commit/ecd2e1f87d27d73f2d586a0256b2dee7741218e7))


### Performance Improvements

* **v-maplibre:** render splat and 3D-tiles scenes on demand ([7093862](https://github.com/geoql/v-maplibre/commit/70938629ea58c4e288bf94944f0b87c6b1eed152))


### Miscellaneous

* **deps:** latest dependencies, node 26 and pnpm 12.15.0 ([#172](https://github.com/geoql/v-maplibre/issues/172)) ([8811a02](https://github.com/geoql/v-maplibre/commit/8811a022251c5e44d96df34c8b31ef78d0797e3a))
* **deps:** upgrade all dependencies and migrate to vite-plus 1.3 ([3ae472e](https://github.com/geoql/v-maplibre/commit/3ae472e4c3e53519ed38783d866b4ee9a12b60f3))
* remove private repo references from public files ([#174](https://github.com/geoql/v-maplibre/issues/174)) ([7f438c0](https://github.com/geoql/v-maplibre/commit/7f438c024aeca7cf3e027a39d32986ef11324b00))

## [3.0.1](https://github.com/geoql/v-maplibre/compare/v3.0.0...v3.0.1) (2026-09-18)


### Bug Fixes

* **v-maplibre:** ship and auto-wire a self-contained MapLibre v6 worker ([f912fe8](https://github.com/geoql/v-maplibre/commit/f912fe8addd2b9c504a6f3f0b5340eb0235e4314)), closes [#160](https://github.com/geoql/v-maplibre/issues/160)


### Miscellaneous

* **deps:** align @vitest/coverage-v8 with the bundled vitest ([cf88d18](https://github.com/geoql/v-maplibre/commit/cf88d182b04bb0aaf47e4c330691b75eee5292f2))
* **deps:** bump maplibre-gl to v6.3.0 ([2304bb3](https://github.com/geoql/v-maplibre/commit/2304bb300e6b00afb6308e0b4f2ccc7e6a368244))
* **deps:** refresh workspace dependencies ([04a02c5](https://github.com/geoql/v-maplibre/commit/04a02c57586a94befc8d1c89334d60213ae54ded))
* **v-maplibre:** exclude the worker entry from the doctor's dead-code pass ([a2d1539](https://github.com/geoql/v-maplibre/commit/a2d1539fb9f10a38239ceb43b82e67cb9945ba7a))

## [3.0.0](https://github.com/geoql/v-maplibre/compare/v2.0.1...v3.0.0) (2026-08-14)


### ⚠ BREAKING CHANGES

* **v-maplibre:** migrate core to maplibre-gl v6
* **deps:** bump maplibre-gl to ^6.0.0

### Features

* add gaussian splat + ogc 3d tiles layers (VLayerSplat, VLayer3DTiles) ([cf5c500](https://github.com/geoql/v-maplibre/commit/cf5c500d745b7e80a2879d735805792d42a7046b)), closes [#140](https://github.com/geoql/v-maplibre/issues/140)
* add gaussian splat + ogc 3d tiles layers with demos and doctor cleanup ([39d17d6](https://github.com/geoql/v-maplibre/commit/39d17d640cb2fa94ec257468372bfa7150bbe493))
* gaussian splat + ogc 3d tiles layers (VLayerSplat, VLayer3DTiles) ([344fcae](https://github.com/geoql/v-maplibre/commit/344fcae5c2e52b2f942bd10b944bd1e4009d393b))
* **mapcn-vue:** add 3D splat scene example with DRACO and per-frame georeference fixes ([aa29fed](https://github.com/geoql/v-maplibre/commit/aa29fedd03e474016ccb64f4a32b419a55870e17))
* **mapcn:** add splat + 3d-tiles demos wired to r2 assets ([63d6c99](https://github.com/geoql/v-maplibre/commit/63d6c99af9fdb9364df9bfb632253bd0f09b70d4))
* **terrain:** add native maplibre 3d terrain + hillshade support ([60c7068](https://github.com/geoql/v-maplibre/commit/60c7068128ff8284edc808492dd40cd05eb707fa))
* **terrain:** add VSky, fix battlefield 3D terrain, repair docs sources block ([4f55042](https://github.com/geoql/v-maplibre/commit/4f55042bef2d8e83472393f4e78f5cfd9c827b53))
* **terrain:** native MapLibre 3D terrain + hillshade + sky components and demos ([888217a](https://github.com/geoql/v-maplibre/commit/888217a84a8775ad2feb0a074b9f1a127e59edd5))


### Bug Fixes

* **3d-tiles:** render tile splat content at the anchor ([95923b4](https://github.com/geoql/v-maplibre/commit/95923b48aab325417d44578080ad9758cc036ce2)), closes [#142](https://github.com/geoql/v-maplibre/issues/142)
* **battlefield:** crisp labels via view-state throttle + zoom-gated density ([a4f8239](https://github.com/geoql/v-maplibre/commit/a4f82392238219178f3415fb44983682d13f8fd5))
* **test:** match coverage provider to vite-plus vitest ([598b3b5](https://github.com/geoql/v-maplibre/commit/598b3b54259d76248e69d2a3cfdae081c8faff95))
* **three:** render splats at correct size and sharpness ([0d6cbd2](https://github.com/geoql/v-maplibre/commit/0d6cbd2b3d5ce56d1a12bb3ef7569a71768865f6))
* **three:** render splats in a metre scene frame ([3831222](https://github.com/geoql/v-maplibre/commit/3831222892c4e0b69163912ffbfe3f7805b9ec46))
* type errors in the deck overlay + text wrapper + sky cleanup ([1d82685](https://github.com/geoql/v-maplibre/commit/1d826859b8fa9a3d259aeed92290157e4b412bc2))
* **v-maplibre:** migrate core to maplibre-gl v6 ([9aab80d](https://github.com/geoql/v-maplibre/commit/9aab80d886b9fd10dc2a252b549471fe46d44c13))
* wait for map idle when style readiness stalls on missing sprites ([7ccbf2c](https://github.com/geoql/v-maplibre/commit/7ccbf2c29a304420315c28ecfa82c9ff22767004))


### Performance Improvements

* **battlefield:** restore zoom/play frame rate; add FPS meter ([33dcdfd](https://github.com/geoql/v-maplibre/commit/33dcdfdac086523b710c8fb5698b2bc5be332437))


### Documentation

* update MapLibre GL JS references to 6.x ([c564df2](https://github.com/geoql/v-maplibre/commit/c564df27d722c67a3e7854fea896cd33539cb66e))


### Miscellaneous

* bump dependencies ([4ea244e](https://github.com/geoql/v-maplibre/commit/4ea244ec9cdae495a263e9487ae2d0ac4a77b188))
* bump dependencies ✨ ([ee9b934](https://github.com/geoql/v-maplibre/commit/ee9b9348fca401ab3a09a13f94d192e8577215f7))
* bump dependencies ✨ ([081bcc9](https://github.com/geoql/v-maplibre/commit/081bcc96fc2406f4a98797ecc73f8fb95f2bdafd))
* bump dependencies ✨ ([5763e20](https://github.com/geoql/v-maplibre/commit/5763e200e1d57619c0005dbefabceea75ad40cc5))
* bump maplibre-gl to 6.2.0 ([ea9c640](https://github.com/geoql/v-maplibre/commit/ea9c64075734af853e975152294fe6185b92bfc0))
* bump skills and dependencies 🤷‍♂️ ([0444f86](https://github.com/geoql/v-maplibre/commit/0444f86704fee00a6a1394548563260fcd6bc50f))
* **deps:** bump maplibre-gl to ^6.0.0 ([23b9e30](https://github.com/geoql/v-maplibre/commit/23b9e303f0f4d800dc470f137d5f88ad32002335))


### Code Refactoring

* **3d-tiles:** rework VLayer3DTiles on the MapScene pipeline ([e6c4c25](https://github.com/geoql/v-maplibre/commit/e6c4c25283e2aa0414eb19ca0bc23e2a1f97dd1f))
* **3d-tiles:** use combined MVP for traversal frustum ([549ef1f](https://github.com/geoql/v-maplibre/commit/549ef1f959f2c5cf39ea0ba517b517ce926f1fd8))
* **v-maplibre:** clear doctor dead-code and prop warnings ([84f6403](https://github.com/geoql/v-maplibre/commit/84f64031f2428bac7be72150784df1ee15b7956b))
* **v-maplibre:** clear remaining doctor warnings ([f53d6ee](https://github.com/geoql/v-maplibre/commit/f53d6eef313d5a9c9a069b920a864594df975db4))

## [2.0.1](https://github.com/geoql/v-maplibre/compare/v2.0.0...v2.0.1) (2026-06-14)


### Bug Fixes

* **v-maplibre:** stop core VMap eagerly probing [@deck](https://github.com/deck).gl/mapbox at runtime ([#124](https://github.com/geoql/v-maplibre/issues/124)) ([63e8185](https://github.com/geoql/v-maplibre/commit/63e818590bb0b4171e55bc11d6d0d5c4e5b759a8))


### Miscellaneous

* **deps:** bump dependencies ✨ ([03a022e](https://github.com/geoql/v-maplibre/commit/03a022eeb5c4e18d074830906f33c64e9995215b))
* **deps:** bump dependencies ✨ ([0313869](https://github.com/geoql/v-maplibre/commit/031386946a8206f615159f57a4d2a9c3e7636bcc))

## [2.0.0](https://github.com/geoql/v-maplibre/compare/v1.11.0...v2.0.0) (2026-06-10)


### ⚠ BREAKING CHANGES

* **v-maplibre:** COG/MultiCog/Mosaic/Zarr/WindParticle/Starfield layer components are renamed. Update template tags and imports accordingly.
* **v-maplibre:** optional-peer components must now be imported from their subpath (e.g. `@geoql/v-maplibre/deck.gl`) instead of the package root.

### Bug Fixes

* **v-maplibre:** add native layers race-free when style preloaded ([e73f0ff](https://github.com/geoql/v-maplibre/commit/e73f0ff7de72a2bd56e0bb128870dc4be22e7ec7))
* **v-maplibre:** keep cullMode none for globe layers ([68ab034](https://github.com/geoql/v-maplibre/commit/68ab034c813113b3a969e8241c107b4903dd0001))
* **v-maplibre:** paint static deck.gl overlays reliably on first load ([a1e5fe2](https://github.com/geoql/v-maplibre/commit/a1e5fe29277080d8583e1b54a278264a0ce75f20))
* **v-maplibre:** register deck.gl layers via watch(map) to fix first-load race ([14e2a00](https://github.com/geoql/v-maplibre/commit/14e2a0006d1303950093fd14a33c63e5b8636a81))
* **v-maplibre:** skip forced repaint on interleaved overlays ([18ac614](https://github.com/geoql/v-maplibre/commit/18ac61471169b3e4dd1eaaff89f12ba1c77790b5))
* **v-maplibre:** stop globe deck layers z-fighting the sphere ([59b986a](https://github.com/geoql/v-maplibre/commit/59b986acdf54137c86104961716ea1d3924d6fc3))
* **v-maplibre:** use depthCompare:'always' for globe layers (deck.gl[#10206](https://github.com/geoql/v-maplibre/issues/10206)) ([738ba52](https://github.com/geoql/v-maplibre/commit/738ba52d2c54b81136eb46dfede62c318039118b))


### Documentation

* update guides and READMEs to renamed subpath layer components ([ef48b4a](https://github.com/geoql/v-maplibre/commit/ef48b4af857a36549d58fb40a7308eb03decf58c))
* **v-maplibre:** document v2.0.0 subpath imports + migration guide ([5a0f54c](https://github.com/geoql/v-maplibre/commit/5a0f54cc446ab260b09d98b2f00b92f639c89c31))


### Miscellaneous

* **deps:** update dependencies and bump pnpm to 11.5.2 ([6e206c1](https://github.com/geoql/v-maplibre/commit/6e206c1e63576be10dcc0d6222e29df5ae171835))
* **v-maplibre:** remove one-off [#114](https://github.com/geoql/v-maplibre/issues/114) verification scripts ([fbbb3a4](https://github.com/geoql/v-maplibre/commit/fbbb3a4bc042adf2aeac7f61fb153015e82070ea))


### Code Refactoring

* **v-maplibre:** drop Deckgl/Maplibre prefix from subpath layer names ([d74c31a](https://github.com/geoql/v-maplibre/commit/d74c31a01e313164fcd9ab9c8bdcc56d9763b8be))
* **v-maplibre:** split optional-peer layers into subpath exports ([e26c230](https://github.com/geoql/v-maplibre/commit/e26c2301932bd38174ce42626b43722bed2cbcf3))

## [1.11.0](https://github.com/geoql/v-maplibre/compare/v1.10.0...v1.11.0) (2026-05-29)


### Features

* **v-maplibre:** add globe projection support to VMap ([b7c2e2e](https://github.com/geoql/v-maplibre/commit/b7c2e2edb32d5b94aa7c82cc0b1897b1ca1f9572))


### Bug Fixes

* **v-maplibre:** default HexagonLayer weight accessors ([8a94b74](https://github.com/geoql/v-maplibre/commit/8a94b74f4d8b0664307eceec11077bbe9d84e719))
* **v-maplibre:** use race-free Map registry for shared deck layers ([6cdd2b9](https://github.com/geoql/v-maplibre/commit/6cdd2b9d789ec2f784568a23a98a24428ca151be))


### Performance Improvements

* **v-maplibre:** split TripsLayer currentTime watch from data watch ([e6117d1](https://github.com/geoql/v-maplibre/commit/e6117d17ae22b49419e2c3371f317b7308550c95))

## [1.10.0](https://github.com/geoql/v-maplibre/compare/v1.9.0...v1.10.0) (2026-05-21)


### Features

* add @geoarrow/deck.gl-geoarrow layers ([#102](https://github.com/geoql/v-maplibre/issues/102)) ([cbaf027](https://github.com/geoql/v-maplibre/commit/cbaf0271b743a74ff955dfcbc901818a0cd4c52c))


### Bug Fixes

* **mapcn-vue:** emit 3D point structs (z=0) in synthetic GeoArrow fixtures ([0001727](https://github.com/geoql/v-maplibre/commit/00017274772a6d8269d7e127b54a76a014bdfeec))
* **mapcn-vue:** emit Arrow Stream IPC format in synthetic fixtures ([284931e](https://github.com/geoql/v-maplibre/commit/284931e162115ca51630f89114beb5ad9cbff4d1))
* **mapcn-vue:** unify all 7 GeoArrow example pages on ComponentDemo + MapPanel layout ([e323f43](https://github.com/geoql/v-maplibre/commit/e323f43986b12a4385bbf8c7f0fbf984a9cb2cd9))
* **mapcn,v-maplibre:** remove v-if guards on geoarrow layer wrappers ([d22ca4f](https://github.com/geoql/v-maplibre/commit/d22ca4fd3a74650c976af063a0f6c8e0ac4f9b7a))
* **mapcn:** geoarrow demo pages render no layers on production ([165c034](https://github.com/geoql/v-maplibre/commit/165c034659ee9729306ed7ef93b9153ebd87ba93))
* poll isStyleLoaded() with a 100ms interval (capped at 10s) alongside ([914766c](https://github.com/geoql/v-maplibre/commit/914766cbe2bff096f376046b54a3898d6be9d0e9))
* **v-maplibre:** add geoarrow polygon wrapper trace logging ([e8406c9](https://github.com/geoql/v-maplibre/commit/e8406c913fd6f5276ed26a78abd2872f0041a7f2))
* **v-maplibre:** apply style.load race fix to all 6 geoarrow wrappers ([668b2f1](https://github.com/geoql/v-maplibre/commit/668b2f10e9989435fe2ce255166f0cf9308fabd1))
* **v-maplibre:** apply style.load race fix to useDeckOverlay itself ([4166b43](https://github.com/geoql/v-maplibre/commit/4166b43f188c8c55307d59c9d71cf30d5e0b360c))
* **v-maplibre:** default scatterplot wrapper positionFormat=XY ([8622149](https://github.com/geoql/v-maplibre/commit/862214965d095d5452d10bfbf0434ce332f88129))
* **v-maplibre:** drop _normalize: false from rewritten polygon wrappers ([4e164f6](https://github.com/geoql/v-maplibre/commit/4e164f6bd4684d8cc1bfbb4d8fd3e5937faad992))
* **v-maplibre:** eager-load only the required peers, make optional layers truly opt-in ([#104](https://github.com/geoql/v-maplibre/issues/104)) ([b389271](https://github.com/geoql/v-maplibre/commit/b3892711c9d996d17f22c9560f2ddfe4c4b22967)), closes [#103](https://github.com/geoql/v-maplibre/issues/103)
* **v-maplibre:** expose deck overlay via window.__DECK_OVERLAY__ for prod debug ([6ffac78](https://github.com/geoql/v-maplibre/commit/6ffac78838d5e5cab23b34c75ace6a3a470dec65))
* **v-maplibre:** filter undefined props before constructing ScatterplotLayer ([9b0674d](https://github.com/geoql/v-maplibre/commit/9b0674d0b90a59d70ca4aa29e691b59f60b3c9ce))
* **v-maplibre:** geoarrow polygon wrapper handles late-mount style race ([914766c](https://github.com/geoql/v-maplibre/commit/914766cbe2bff096f376046b54a3898d6be9d0e9))
* **v-maplibre:** geoarrow polygon wrapper rebuilds on reactive prop changes ([1e4481b](https://github.com/geoql/v-maplibre/commit/1e4481b15603e115f0933a87b1f1706bac9b233f))
* **v-maplibre:** re-add window.__DECK_OVERLAY__ debug hook ([0c59183](https://github.com/geoql/v-maplibre/commit/0c59183b4f3a50e6691080a518ef2afb02054a51))
* **v-maplibre:** re-add window.__DECK_OVERLAY__ debug hook (temporary) ([f83f12b](https://github.com/geoql/v-maplibre/commit/f83f12bec2369a6b6b148029d3e579ebd650a997))
* **v-maplibre:** rewrite GeoArrow path wrapper on stock PathLayer ([7f8670e](https://github.com/geoql/v-maplibre/commit/7f8670e02fa96484e0ce8d719302bae03fa39abb))
* **v-maplibre:** rewrite Polygon/SolidPolygon/Text/Trips wrappers on stock deck.gl layers ([cb51e4b](https://github.com/geoql/v-maplibre/commit/cb51e4b7ff21aec460464c9fb730575a9f3ed853))
* **v-maplibre:** rewrite scatterplot wrapper to use stock ScatterplotLayer ([5dc02fb](https://github.com/geoql/v-maplibre/commit/5dc02fbfd2a8c63559df2356001182563f8dd628))
* **v-maplibre:** surface geoarrow polygon layer constructor errors ([783a9db](https://github.com/geoql/v-maplibre/commit/783a9dbaa8616f9a785a92faa4056bca4ec2b029))
* **v-maplibre:** trace scatterplot wrapper lifecycle on production ([05ac3e0](https://github.com/geoql/v-maplibre/commit/05ac3e00053ae87f7204193c3f254714e85d80da))
* **v-maplibre:** watch renderTile/getTileData on VLayerDeckglZarr ([09abfa7](https://github.com/geoql/v-maplibre/commit/09abfa748468b1d1d2b05b13abc5fe9cdf230f05))


### Miscellaneous

* **deps:** bump catalog and root devDeps via taze ([f7c728c](https://github.com/geoql/v-maplibre/commit/f7c728c02d2e209851acb9cf71a48dea3db5b5e1))
* **deps:** bump dependencies via pnpm update:deps ([b7de5e5](https://github.com/geoql/v-maplibre/commit/b7de5e50524bb0480b3355cd93a520e6d8bfb23e))
* drop @geoarrow/deck.gl-geoarrow + [@math](https://github.com/math).gl/polygon entirely ([1bba129](https://github.com/geoql/v-maplibre/commit/1bba129472486cbbdd4345d79eb32707675be984))


### Code Refactoring

* **v-maplibre:** hoist ArrowTableLike to _shared/types, drop debug any ([ba6be5e](https://github.com/geoql/v-maplibre/commit/ba6be5ed2e598360c59e0c8142413dba099efd66))

## [1.9.0](https://github.com/geoql/v-maplibre/compare/v1.8.1...v1.9.0) (2026-05-16)

### Features

- **v-maplibre:** add requirePeer helper for typed dynamic peer-dep loading ([47c6062](https://github.com/geoql/v-maplibre/commit/47c6062f08a68ff73c4fa6b583c7b98747021320))
- **v-maplibre:** peer-dependency UX — requirePeer helper + per-component docs + [@requires](https://github.com/requires) JSDoc ([ccc1fa4](https://github.com/geoql/v-maplibre/commit/ccc1fa4516a7fe7c70dcc12c10e299f97d2e206f))

### Documentation

- **v-maplibre:** add [@requires](https://github.com/requires) JSDoc annotations to layer components ([5cfe75f](https://github.com/geoql/v-maplibre/commit/5cfe75fe720c31bff6a1f3b430fdb24dd4dc46a5))

## [1.8.1](https://github.com/geoql/v-maplibre/compare/v1.8.0...v1.8.1) (2026-05-15)

### Documentation

- **v-maplibre:** truthful peer-dependency install matrix in package README ([fd0b20b](https://github.com/geoql/v-maplibre/commit/fd0b20b11335e507c778e910ca0bca0a4db1c632))

## [1.8.0](https://github.com/geoql/v-maplibre/compare/v1.7.1...v1.8.0) (2026-05-15)

### Features

- **v-maplibre:** add VLayerDeckglMultiCOG wrapper ([fdaf5cb](https://github.com/geoql/v-maplibre/commit/fdaf5cbbe24c3856d2118d7c98e26af50ef9d396))
- **v-maplibre:** add VLayerDeckglZarr wrapper ([4edb6c5](https://github.com/geoql/v-maplibre/commit/4edb6c5e6ee5fb846c2012e9fb29ce0023b37bbf))

### Bug Fixes

- **v-maplibre:** adapt COG/Mosaic to deck.gl-geotiff 0.6 API ([26900b1](https://github.com/geoql/v-maplibre/commit/26900b10b2f0f9015f3968a6c5ea0e44f8bce11d))
- **v-maplibre:** use real semver in all dep blocks for npm + JSR ([a0b02d2](https://github.com/geoql/v-maplibre/commit/a0b02d2cd01a278c79f34e7bd0bb2a582a303e0b))

### Documentation

- **agents:** canonicalize AGENTS.md, symlink CLAUDE.md per Vercel pattern ([d67c4dc](https://github.com/geoql/v-maplibre/commit/d67c4dc9655a022d88acc4693e671dad19d75bc5))
- refactor docs for VMarker component from lng-lat to coordinates ([fea8186](https://github.com/geoql/v-maplibre/commit/fea8186bb0120e1dfec200e634f8e80122de8d0f))

### Miscellaneous

- bump deps + restore @resvg/resvg-js for dev mode ([784f175](https://github.com/geoql/v-maplibre/commit/784f1750c828e3604e39fabbb06bbc81ba5ed481))

### Code Refactoring

- **v-maplibre:** adopt vite-plus for build + test ([108dba6](https://github.com/geoql/v-maplibre/commit/108dba6a2c567564dc8cbfcec0fcb30fbacde4c7))

## [1.7.1](https://github.com/geoql/v-maplibre/compare/v1.7.0...v1.7.1) (2026-04-07)

### Bug Fixes

- **v-maplibre:** use real semver in dependencies instead of catalog refs ([4b48e31](https://github.com/geoql/v-maplibre/commit/4b48e31ff3fc6939c97900404dcc59df9dc52530))

## [1.7.0](https://github.com/geoql/v-maplibre/compare/v1.6.1...v1.7.0) (2026-04-07)

### Features

- **mosaic:** add NDVI range filter with luma.gl v9 uniform pipeline ([40c501c](https://github.com/geoql/v-maplibre/commit/40c501c59327c35522f397bf701b0f5f60d143cc))
- **mosaic:** add ndviRange prop with pixel filter shader for NDVI range selection ([2c6d079](https://github.com/geoql/v-maplibre/commit/2c6d0798055d8b590611cc918f4adb87dfe3abde))
- **v-maplibre:** add breakpoints prop to VLayerMaplibreCluster ([449a351](https://github.com/geoql/v-maplibre/commit/449a3511d59d603fb7c219688b57a22cb8713c5f))
- **v-maplibre:** add sun rendering props to starfield layer ([6700c6b](https://github.com/geoql/v-maplibre/commit/6700c6bf3694997e4fd8d452ec90ed7acec7e767))
- **v-maplibre:** add table legend type to VControlLegend ([c010df8](https://github.com/geoql/v-maplibre/commit/c010df86d199e00c4ae48ac012c338ab3a7d4df2))
- **v-maplibre:** add VLayerMaplibreStarfield component ([6ec3648](https://github.com/geoql/v-maplibre/commit/6ec364862bb941fa67743c44f4f57189b7a04f1b))
- **v-maplibre:** improve starfield layer sun rendering parameters ([f495673](https://github.com/geoql/v-maplibre/commit/f4956730abac99dbe9c7a6ea31c77b76105612f8))
- **v-maplibre:** upgrade maplibre-gl-lidar to v0.11.1 ([ce0b1df](https://github.com/geoql/v-maplibre/commit/ce0b1df6eb0f199d39e754f5b242c8902702aae3))

### Bug Fixes

- **ci:** add @developmentseed/geotiff dep, rename configs to .mts for Vite 8 ([ff1a14a](https://github.com/geoql/v-maplibre/commit/ff1a14abdf67e70c2855f18ce911e3d722aae237))
- **cog,mosaic:** migrate to deck.gl-geotiff v0.3 API — epsgResolver, updated types ([a7692f0](https://github.com/geoql/v-maplibre/commit/a7692f085107fda151f5144d5c99d24e5a858dbe))
- **lib:** add click workaround for deck.gl MapboxOverlay ([1a7d446](https://github.com/geoql/v-maplibre/commit/1a7d446f7510749fe4c1a14cbbc9826c3a7b5f47))
- **mosaic:** force layer re-creation on renderMode change to flush MosaicLayer cache ([4fabce4](https://github.com/geoql/v-maplibre/commit/4fabce40804b669a73383f4825f116d5e4477b16))
- **mosaic:** use v0.3 default getTileData pipeline, fix fromUrl signature ([6ac9e95](https://github.com/geoql/v-maplibre/commit/6ac9e95acc718169590b8c112d902fcd5986720c))
- **mosaic:** v0.3 getTileData with fetchTile API, remove broken NDVIRangeFilter shader ([f51762a](https://github.com/geoql/v-maplibre/commit/f51762a3510cad249de9222b6cb67670885f0d00))
- **v-maplibre:** increase VControlLayer max-width to 280px ([881bf88](https://github.com/geoql/v-maplibre/commit/881bf88b3f582a6fac0d711b140e3499041dd317))
- **v-maplibre:** preserve maplibregl-ctrl class across Vue re-renders ([13f9f81](https://github.com/geoql/v-maplibre/commit/13f9f81a9fe45a8033b55f6e0d6775c59cc14b6a))
- **v-maplibre:** suppress browser focus outline on layer control buttons ([71c38e3](https://github.com/geoql/v-maplibre/commit/71c38e33f268a94b95394756d0a40f52b8fc20bd))

### Documentation

- update install instructions for @developmentseed/geotiff v0.3 ([8869ff9](https://github.com/geoql/v-maplibre/commit/8869ff9a29002e264ef33a7b080703a1408aa570))

### Miscellaneous

- **deps:** bump dependencies and fix resvg-js catalog reference ([98a5693](https://github.com/geoql/v-maplibre/commit/98a5693740bf30add105c5a012d4504eab960534))
- **deps:** drop geotiff, geotiff-geokeys-to-proj4, proj4 — now via @developmentseed/geotiff ([6fd1ded](https://github.com/geoql/v-maplibre/commit/6fd1ded4b2388205b884d4ae9af0216216bf19dd))
- **deps:** update all workspace catalog dependencies ([66a78b7](https://github.com/geoql/v-maplibre/commit/66a78b740e668b776b69f924278814ab24439f5a))
- **deps:** upgrade typescript 5.9 to 6.0, adapt tsconfigs for breaking changes ([efea700](https://github.com/geoql/v-maplibre/commit/efea700dbdf71c6857e9a94f2ea40bc34e311ef7))
- remove stale eslint-disable comment and dependabot eslint pattern ([8d4d7dd](https://github.com/geoql/v-maplibre/commit/8d4d7dd8e008c1d40031bf4cce0451f2404262c8))
- restructure bun workspace catalogs with named prefixes ([8626b1f](https://github.com/geoql/v-maplibre/commit/8626b1f7d7f0789893bc3222e7c5957450650e39))

## [1.6.1](https://github.com/geoql/v-maplibre/compare/v1.6.0...v1.6.1) (2026-02-02)

### Bug Fixes

- **v-maplibre:** add missing [@luma](https://github.com/luma).gl imports to jsr.json for JSR publish ([c2cd8ce](https://github.com/geoql/v-maplibre/commit/c2cd8ce9b421ec52bf6a47880bf4eb6fff18a98e))

## [1.6.0](https://github.com/geoql/v-maplibre/compare/v1.5.0...v1.6.0) (2026-01-27)

### Features

- **controls:** add deck.gl layer filtering with DataFilterExtension support ([ec0d656](https://github.com/geoql/v-maplibre/commit/ec0d6562cd1e565703405d93f9f66b327fc898cb))
- **controls:** add legend auto-generation from MapLibre paint properties ([985d2b7](https://github.com/geoql/v-maplibre/commit/985d2b785b110748a53c121978e7cfadff1b6ce0))
- **controls:** add MapLibre layer filtering from legend clicks ([6152cb7](https://github.com/geoql/v-maplibre/commit/6152cb704bde57cad57126e1d251177df7653ffd))
- **controls:** add VControlLayer for MapLibre layer visibility and opacity ([a08d3c1](https://github.com/geoql/v-maplibre/commit/a08d3c18cba386eaae2ecda1cbf11494e67e76b7))
- **controls:** add VControlLayerGroup for multi-layer control panel ([8db2038](https://github.com/geoql/v-maplibre/commit/8db2038fda8557427c8d3584217a30691e1e2a25))
- **controls:** add VControlLegend with category type and explicit items ([782a5ba](https://github.com/geoql/v-maplibre/commit/782a5baa769a67a576082b1d60ad4d2e11496dc2))
- **controls:** extend VControlLayer with deck.gl layer support ([e05a3ab](https://github.com/geoql/v-maplibre/commit/e05a3ab7e7571d20dab777638cebfc40155881f7))
- **layers:** add VLayerDeckglMosaic for client-side COG mosaicking ([faf78d0](https://github.com/geoql/v-maplibre/commit/faf78d0581f98073b06b70cd6262752700d3e16d))
- **map:** call useDeckOverlay at VMap level for child component access to DeckLayersKey ([b755a38](https://github.com/geoql/v-maplibre/commit/b755a382ad524b37c1d5aa610eed0b1014015243))
- upgrade deck.gl-raster to v0.2.0 with built-in MosaicLayer ([bd9f065](https://github.com/geoql/v-maplibre/commit/bd9f0656e47fd60d7a795873bfc6bdc24c09e2a5))
- **v-maplibre:** add VLayerMaplibreIsochrone component ([0f52336](https://github.com/geoql/v-maplibre/commit/0f52336fb199fe817b6665d2102a7fa1c1abfb73))

### Bug Fixes

- **controls:** add 10px margin to match MapLibre control spacing ([45d555a](https://github.com/geoql/v-maplibre/commit/45d555aece67fe1bc929557eaf93f47c84c80226))
- **controls:** add pointer-events:auto directly to control CSS ([e4b54ff](https://github.com/geoql/v-maplibre/commit/e4b54ff94dbf0ea2da2d4c472a65e06415dd7620))
- **controls:** ensure collapsed controls remain clickable with IControl ([2ce13d7](https://github.com/geoql/v-maplibre/commit/2ce13d7f346b8b1be9a703ca2c7a409d686b3c2a))
- **controls:** improve mobile touch targets for collapsible headers ([749fb49](https://github.com/geoql/v-maplibre/commit/749fb49d2027a8d35dd615b7d0c467c75e1623a5))
- **controls:** improve VControlLegend spacing and collapsed border handling ([7927cab](https://github.com/geoql/v-maplibre/commit/7927cab1dde9a94ffb3221aa7ef5f83832dd63e8))
- **controls:** make VControlLayer/VControlLayerGroup compact with text truncation ([30a3639](https://github.com/geoql/v-maplibre/commit/30a3639f72a13a9e30ee29e99304d852d95ed8a5))
- **controls:** use opacityProp variable instead of undefined opacityProperty.value ([208302b](https://github.com/geoql/v-maplibre/commit/208302b6e2b8a4ac552b55783250f647112e09b1))
- **layers:** mosaic renderMode changes now update tiles properly ([368f51d](https://github.com/geoql/v-maplibre/commit/368f51d92b36d773def8ed0be30cf8b5bc88b030))
- **layers:** use inline colormap shader for NDVI to avoid texture issues ([621f56c](https://github.com/geoql/v-maplibre/commit/621f56c87b0c4fb1358b14cefdcce003d99b914e))
- resolve luma.gl multiple versions error by centralizing deck.gl stack in catalog ([9d2fbf1](https://github.com/geoql/v-maplibre/commit/9d2fbf1ecaeb8ae7ac4cd4739291ba3b18baf22e))
- restore getProj4String helper for deck.gl-geotiff geoKeysParser ([d143554](https://github.com/geoql/v-maplibre/commit/d1435541dbb964751479551a1b054b44fed70107))
- **v-maplibre:** make VMarker coordinates prop required ([112afb1](https://github.com/geoql/v-maplibre/commit/112afb1347b5c2de6e8eb5ce9eb9ee105df41e39))
- **v-maplibre:** resolve layer initialization race condition in GeoJSON and Isochrone components ([824f926](https://github.com/geoql/v-maplibre/commit/824f9267b1e581e40622f476ed4d3544a1654f14))

### Documentation

- **layers:** update TODO and add reserved colormapData prop for future use ([f11e6e6](https://github.com/geoql/v-maplibre/commit/f11e6e69a3660ec21cd8d8c1e780c22cf6fc964e))

### Miscellaneous

- migrate to oxfmt/oxlint, integrate maps.guru tiles ([0a2a4b1](https://github.com/geoql/v-maplibre/commit/0a2a4b12f4c98063f34f677f491582df111ae50e))
- remove flatbush from dependencies (now built into deck.gl-geotiff v0.2.0) ([607e369](https://github.com/geoql/v-maplibre/commit/607e369898bd691e5b25edb83e0fe29e8fdf508b))

### Code Refactoring

- **controls:** move ExpressionValue type to types.ts ([ec77623](https://github.com/geoql/v-maplibre/commit/ec776233c9865ccc4d3d4591e4493db5b90b1286))
- **controls:** use MapLibre IControl for proper control stacking ([654b75e](https://github.com/geoql/v-maplibre/commit/654b75e1ee698d701a2d4daf57fc342bb6576333))
- extract getProj4Def helper for cleaner EPSG code handling ([1e5a9f3](https://github.com/geoql/v-maplibre/commit/1e5a9f3ecb1c8af07e9aef206641a0af0898d6af))
- **layers:** remove unused colormap texture code from mosaic layer ([e895ebb](https://github.com/geoql/v-maplibre/commit/e895ebb7adc65c6a70760906480a9cd08a5570c1))
- **v-maplibre:** move derived layers to layers/maplibre/custom/ ([5a2505a](https://github.com/geoql/v-maplibre/commit/5a2505a9b291b9d6f7ad4ac740f560de132d7ebd))

## [1.5.0](https://github.com/geoql/v-maplibre/compare/v1.4.0...v1.5.0) (2026-01-16)

### Features

- use maplibre-gl-wind@0.2.0 for wind particle visualization ([f27a526](https://github.com/geoql/v-maplibre/commit/f27a526e9f42cffdefe9459e2f1c1af0f4e0878e))

### Bug Fixes

- **jsr:** add deck.gl peer deps to imports map for JSR publishing ([c962177](https://github.com/geoql/v-maplibre/commit/c962177881ecc1871dd94e32062eab5f33898d1e))
- update deck.gl layer count test for wind particle layer ([87d38b5](https://github.com/geoql/v-maplibre/commit/87d38b525e63a08ea699ee21e53773c1f1587b77))
- **v-maplibre:** add characterSet prop to TextLayer to fix SDF initialization error ([53a021f](https://github.com/geoql/v-maplibre/commit/53a021f50b55dbadfc941f8511ea18e184737070))
- **v-maplibre:** add fontSettings with sdf:true to fix TextLayer initialization ([3ff2579](https://github.com/geoql/v-maplibre/commit/3ff2579c29a5b01acd0a07bc3b96dfc7e66149ba))

### Documentation

- add all required deck.gl packages to installation instructions ([9eddfa7](https://github.com/geoql/v-maplibre/commit/9eddfa78421eb8c3c51448dca0eb8418c73a4867))
- add maplibre-gl-wind to required peer dependencies ([045d2f8](https://github.com/geoql/v-maplibre/commit/045d2f8467cc970f54280bd73635e7e55430c3f4))
- add wind particle layer documentation and mapcn-vue registry ([cfc0b62](https://github.com/geoql/v-maplibre/commit/cfc0b62ec439cfba53fc80a99d1111b581792187))
- clarify that deck.gl core packages are required peer dependencies ([27562b0](https://github.com/geoql/v-maplibre/commit/27562b0996c8470ffb54635aaa35cf7b6f10c89e))
- use brace expansion for deck.gl packages in install commands ([d6f1318](https://github.com/geoql/v-maplibre/commit/d6f13187110db0fabcf72e2377dfb3e6391bcffe))
- **v-maplibre:** add COG, LiDAR, IDW, and route layer to features list ([2e2812e](https://github.com/geoql/v-maplibre/commit/2e2812ea8a6507fa83867850e64d62b5dbee8859))

### Code Refactoring

- **mapcn-vue:** split maplibre-route page into modular components ([be62229](https://github.com/geoql/v-maplibre/commit/be6222998997ef5faf1a931b4e1d18065c869bf6))

## [1.4.0](https://github.com/geoql/v-maplibre/compare/v1.3.0...v1.4.0) (2026-01-13)

### Features

- **mapcn-vue:** add multi-stop optimized route example with draggable markers ([97423dd](https://github.com/geoql/v-maplibre/commit/97423dd241e093bafba1de4cf8d8ee6f50d2a2d0))
- **v-maplibre:** add deck.gl-raster COG and GeoTIFF layer components ([9a8dc03](https://github.com/geoql/v-maplibre/commit/9a8dc03220092e085dc4da14647ab30b4cb0a16e))
- **v-maplibre:** add GeoTIFF layer example and fix reactive proxy issues ([9d006a7](https://github.com/geoql/v-maplibre/commit/9d006a7e1aa2f346d75497bba07f8c0ef01e9476))
- **v-maplibre:** add VLayerMaplibreRoute component and route planning example ([b36cadd](https://github.com/geoql/v-maplibre/commit/b36caddee135feda375aeb4d15cd74233a1a070c))

### Bug Fixes

- **mapcn-vue:** improve stop number badge visibility ([3f0ebf3](https://github.com/geoql/v-maplibre/commit/3f0ebf3aed6db1ab9be3e5845adbcab1af1b2bcb))
- **v-maplibre:** fix VMarker setRef type for Vue ref compatibility ([5a651ba](https://github.com/geoql/v-maplibre/commit/5a651ba7e8cb53b400ef1c71dd32d3a3edabb9aa))
- **v-maplibre:** only render popup when default slot has content ([bedbb3f](https://github.com/geoql/v-maplibre/commit/bedbb3fa5fb4aee6c4b7e7813ceb959c02cf194b))
- **v-maplibre:** prevent undefined props from overriding COGLayer defaults ([6805b18](https://github.com/geoql/v-maplibre/commit/6805b181ca0534a28a439e092d475e1c7b334d52))
- **v-maplibre:** properly detect #markers slot before creating marker ([3f0ebf3](https://github.com/geoql/v-maplibre/commit/3f0ebf3aed6db1ab9be3e5845adbcab1af1b2bcb))
- **v-maplibre:** remove broken VLayerDeckglGeoTIFF component ([2151632](https://github.com/geoql/v-maplibre/commit/2151632412a437cd2fe756313caebc1fd4f7774d))
- **v-maplibre:** wait for slot ref before creating marker ([97423dd](https://github.com/geoql/v-maplibre/commit/97423dd241e093bafba1de4cf8d8ee6f50d2a2d0))

### Miscellaneous

- remove stale files from pre-monorepo structure ([b4fc0f4](https://github.com/geoql/v-maplibre/commit/b4fc0f430553694190eed4fc037541fa5c0ba2e7))

## [1.3.0](https://github.com/geoql/v-maplibre/compare/v1.2.4...v1.3.0) (2026-01-13)

### Features

- add LiDAR control integration with shadcn theming ([0d8fb0d](https://github.com/geoql/v-maplibre/commit/0d8fb0d3057f826d65bdfb8e8b7ee927932dee3a))
- **v-maplibre:** add \_animations/\_lighting to ScenegraphLayer, improve example ([dad8b3b](https://github.com/geoql/v-maplibre/commit/dad8b3b3abb536f37792a783ab6554a18a916c6d))

### Bug Fixes

- **mapcn-vue:** fix Quadkey coords, remove Tile3D example (no free datasets work) ([ff1a838](https://github.com/geoql/v-maplibre/commit/ff1a8387e824e7f670a14e7b730baba2df89be92))
- **v-maplibre:** fix ScenegraphLayer and SimpleMeshLayer undefined prop bugs ([212743f](https://github.com/geoql/v-maplibre/commit/212743f6f1ffed2e8cb8b8733adfd36a7fb0052c))
- **v-maplibre:** fix Tile3DLayer undefined loader prop bug, add [@loaders](https://github.com/loaders).gl/3d-tiles ([d9371d0](https://github.com/geoql/v-maplibre/commit/d9371d0ebfed9246c9708f3ccec96f21e0e02590))

## [1.2.4](https://github.com/geoql/v-maplibre/compare/v1.2.3...v1.2.4) (2026-01-11)

### Bug Fixes

- configure jsr.json with npm imports for Deno compatibility ([5d3a73a](https://github.com/geoql/v-maplibre/commit/5d3a73a3cde4f211848fe989069729ff4c5f2320))

## [1.2.3](https://github.com/geoql/v-maplibre/compare/v1.2.2...v1.2.3) (2026-01-11)

### Bug Fixes

- use hardcoded version for maplibre-gl dependency ([ec81514](https://github.com/geoql/v-maplibre/commit/ec815146f68f972ccde3e5699e066642f2eacf4a))

## [1.2.2](https://github.com/geoql/v-maplibre/compare/v1.2.1...v1.2.2) (2026-01-11)

### Miscellaneous

- consolidate to bun, add catalogs for shared deps ([83238e8](https://github.com/geoql/v-maplibre/commit/83238e83c22df82830d8521c565000e553ec2940))
- migrate from release-it to release-please ([3cd7c4c](https://github.com/geoql/v-maplibre/commit/3cd7c4c6e9fb679e2b6dafc99208ed523ed6badb))

## [1.2.1](https://github.com/geoql/v-maplibre/compare/v1.2.0...v1.2.1) (2026-01-07)

### Bug Fixes

- add better-sqlite3 rebuild step for docs build ([444be88](https://github.com/geoql/v-maplibre/commit/444be8853cdf256432e40993cbe670c5eabea8f3))
- add container prop to map components and center layout ([0d2163f](https://github.com/geoql/v-maplibre/commit/0d2163f45e3c899586edcc2e3e1a2bca70f6297c))
- **ci:** add pnpm.onlyBuiltDependencies for better-sqlite3 native module ([7dbcb2e](https://github.com/geoql/v-maplibre/commit/7dbcb2eb11888cf0b9ca2d115d22923f3dbfc484))
- **ci:** add pnpm.onlyBuiltDependencies to docs package.json ([9ca9bbb](https://github.com/geoql/v-maplibre/commit/9ca9bbb2f6f13ac0fbfb5d83323e251b94921a7c))
- **ci:** allow pnpm scripts for native module build ([00b325d](https://github.com/geoql/v-maplibre/commit/00b325d7978e02be348fca7865867b9c63255de8))
- **ci:** build library before mapcn-vue in deploy workflow ([06525f6](https://github.com/geoql/v-maplibre/commit/06525f671372d5ff9edd7eeebb5ade05e41062c9))
- **ci:** build order and native module handling ([a665ec4](https://github.com/geoql/v-maplibre/commit/a665ec46e8761c459270977b73ad199e3b86cded))
- **ci:** correct cloudflare pages output paths and streamline CI flow ([580a655](https://github.com/geoql/v-maplibre/commit/580a655057608d4dc2378c45787a160e8f9a500d))
- **cloudflare:** add nodeCompat option for Workers runtime compatibility ([00cfc3a](https://github.com/geoql/v-maplibre/commit/00cfc3a0ca1317d96b70176bf8851d47c5f51caf))
- **cloudflare:** add nodejs_compat_v2 flag to deploy commands ([6063745](https://github.com/geoql/v-maplibre/commit/6063745a8b596efddc869279a9d3aa5141019309))
- **cloudflare:** add unenv process polyfill for docs ([d2e503e](https://github.com/geoql/v-maplibre/commit/d2e503e78d7a7bd1c8b97531cd66e4dda17bc933))
- **cloudflare:** mock process.stdout to fix CF Workers runtime compatibility ([371f81c](https://github.com/geoql/v-maplibre/commit/371f81c0dc914c51cc0eb28a4a05846f740a6a5d))
- **cloudflare:** try nodejs_compat flag with updated compatibility_date ([e3c8011](https://github.com/geoql/v-maplibre/commit/e3c801180d698800a3918d06abba038f52b4d99a))
- **cloudflare:** use --config flag instead of invalid --compatibility-flags ([353ef02](https://github.com/geoql/v-maplibre/commit/353ef0267dc06325f46bb39d8eb96f6ad2908ce0))
- **demos:** enable map interactivity and fix TypeScript errors ([6db027d](https://github.com/geoql/v-maplibre/commit/6db027df45ffaea04766658ac6a533492853e48d))
- **demos:** fix TypeScript accessor function types for deck.gl layers ([2b785bf](https://github.com/geoql/v-maplibre/commit/2b785bfa30cd5d809497d3ab4595569da28dce73))
- **deploy:** auto-create Pages project if not exists ([4178fe0](https://github.com/geoql/v-maplibre/commit/4178fe083e519b4a0bc2df1dd66c785c7addd126))
- **docs:** correct docs destination URL ([121549f](https://github.com/geoql/v-maplibre/commit/121549f98211a0c7f8c0e17f09c06d2a57bf0aa7))
- **homepage:** reduce demos to 3 to avoid WebGL context limit ([130fab6](https://github.com/geoql/v-maplibre/commit/130fab6afd491f1a42f332b696c5d1c9e6853d92))
- **layout:** use flexbox to keep footer at bottom ([da40c8e](https://github.com/geoql/v-maplibre/commit/da40c8ed76607f207e522acf4f1ea9cf14feb26d))
- **mapcn-vue:** add deck.gl dependencies and cleanup unused demos ([7012352](https://github.com/geoql/v-maplibre/commit/701235286333220fc2d559952a410e5ea8773585))
- **release:** sync version to 1.2.0 and publish from correct directory ([5d2596a](https://github.com/geoql/v-maplibre/commit/5d2596a1389cd48c08d77b08a1c688d7d989e9e3))
- resolve TypeScript errors in HeroMap and tsconfig ([2bcb371](https://github.com/geoql/v-maplibre/commit/2bcb371ac3dff72e6c113f88e1f330685fae0a19))
- update docs lockfile with wrangler dependency ([e968fef](https://github.com/geoql/v-maplibre/commit/e968fef25467331ac0fa7d918328ad5d4ce89b33))
- update registry route and add custom registry config ([3a18583](https://github.com/geoql/v-maplibre/commit/3a18583b26ae2c41d516f865e68342860f4cb4fc))
- updated default layout ([2ae105b](https://github.com/geoql/v-maplibre/commit/2ae105b7c379045eecdbc7b02f66ea67255877e6))
- use `bun` package manager ([cd4913e](https://github.com/geoql/v-maplibre/commit/cd4913ec3be63cb1e1f6320b1c92b7837eb6e980))
- **v-maplibre:** fix async race condition in deck.gl overlay initialization ([7dc3fb4](https://github.com/geoql/v-maplibre/commit/7dc3fb4bf355767d596c59a14b6679616581c553))

### Features

- add gpuAggregation prop to HexagonLayer, use HeatmapLayer for ActiveUsers ([41a2699](https://github.com/geoql/v-maplibre/commit/41a2699e94270487c52e5ee1644a9b194d569844))
- configure Cloudflare Pages deployment with D1 for docs ([88c07ae](https://github.com/geoql/v-maplibre/commit/88c07aef83a033ccb8d6ed6ae3714278a9f02f57))
- **homepage:** redesign with deck.gl demo showcase ([b2f5186](https://github.com/geoql/v-maplibre/commit/b2f51866ed5eb9e7b378a566c439c2665186d3bd))
- **mapcn-vue:** add example pages with CodeBlock component ([ba9806e](https://github.com/geoql/v-maplibre/commit/ba9806ed7e8c1d00c126d7202ecaa5365f57a40b))
- **mapcn-vue:** add plausible analytics and fix component APIs ([97e85f7](https://github.com/geoql/v-maplibre/commit/97e85f7da4ea718c108048d49c2067336adab645))
- **mapcn-vue:** add responsive mobile nav, scroll-spy TOC, and fix package managers ([9f7cb38](https://github.com/geoql/v-maplibre/commit/9f7cb38c031c4cae818148bde7ea46c1be4bfe65))
- restructure to monorepo with mapcn-vue registry ([222e39b](https://github.com/geoql/v-maplibre/commit/222e39bc7e894c6354e1096500d4de8c74add728))

## [1.1.3](/compare/v1.1.2...v1.1.3) (2025-12-13)

### Bug Fixes

- release-it issue with package manager f79f257

## [1.1.2](/compare/v1.1.1...v1.1.2) (2025-11-25)

### Bug Fixes

- css export naming 566af56

## [1.1.1](/compare/v1.1.0...v1.1.1) (2025-11-25)

# 1.1.0 (2025-11-25)

### Bug Fixes

- add signed-off-by in cmt msg aa79c34

### Features

- init 6 💫 05a926d
