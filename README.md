# America Atlas

> **Explore America's Past, Present and Future.**

America Atlas is an interactive digital atlas of the United States, designed to connect historical geography with modern places, public information, weather, and the changing light of day.

> **Project status:** The interactive state map is available through the static site. Historical exploration, weather, and detailed profiles remain planned.

## Contents

- [Vision](#vision)
- [Features and status](#features-and-status)
- [Technology](#technology)
- [Architecture and structure](#architecture-and-structure)
- [Getting started](#getting-started)
- [Configuration and APIs](#configuration-and-apis)
- [Data sources and attribution](#data-sources-and-attribution)
- [Performance](#performance)
- [Accessibility](#accessibility)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

## Vision

America Atlas will let visitors explore the United States through two connected perspectives:

- **Historical America:** territorial expansion, historical borders, Indigenous nations and homelands, wars and conflicts, battles, acquisitions, treaties, annexations, timelines, and geographic comparisons.
- **Modern America:** an interactive map of all 50 states, state and city profiles, population and demographic context, economy and industries, tourism and landmarks, geography, weather, and day/night conditions.

The project aims to make geographic context understandable, keep historical claims traceable to sources, and work well across screen sizes and input methods.

## Features and status

| Capability | Status |
| --- | --- |
| Semantic landing page and responsive foundation | Implemented |
| Interactive MapLibre map and state boundaries | Implemented |
| Historical map layers and timeline | Planned |
| State and city profiles | Planned |
| Open-Meteo weather | Planned |
| SunCalc day/night calculations and city illumination | Planned |
| Sourced modern state boundaries | Included |

The state selector covers all 50 states, including Alaska and Hawaii.

## Technology

The site uses HTML, CSS, vanilla JavaScript modules and GeoJSON. A pinned local copy of MapLibre GL JS 5.6.1 renders the map. No build step is required.

## Architecture and structure

The application is organized as a static site with separate stylesheets and JavaScript modules. `app.js` initializes the current page; dedicated modules are reserved for maps, historical exploration, weather, daylight, state and city data, and data loading. See [ARCHITECTURE.md](ARCHITECTURE.md) for intended module responsibilities and [SPECIFICATION.md](SPECIFICATION.md) for requirements.

```text
america-atlas/
├── index.html
├── README.md
├── SPECIFICATION.md
├── ARCHITECTURE.md
├── ROADMAP.md
├── CONTRIBUTING.md
├── LICENSE
├── .gitignore
├── assets/{images,icons,maps}/
├── css/{main,map,history,responsive}.css
├── js/{app,map,history,weather,day-night,states,cities,data-manager}.js
└── data/{states,cities,historical-events,territorial-expansion}.json
```

## Getting started

Requirements: a modern browser and a local static HTTP server. No build tools or dependencies are required for the foundation.

```sh
git clone https://github.com/WalkerTech15/america-atlas.git
cd america-atlas
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). Any static server that serves ES modules with the correct MIME types can be used. Opening `index.html` directly with `file://` may prevent module loading in some browsers.

## Configuration and APIs

There is no API key or runtime configuration in the initial foundation. Do not add secrets to source control. When weather is implemented, use Open-Meteo's documented endpoints and terms, request only the fields and locations needed, handle network and rate-limit errors, and identify the data source in the interface. Map tiles and geocoding services will require separate provider and attribution review before use.

## Data sources and attribution

The basemap uses the public-domain [2023 U.S. Census Bureau cartographic state boundaries, 1:20 million](https://www2.census.gov/geo/tiger/GENZ2023/shp/cb_2023_us_state_20m.zip). These generalized polygons are for national-scale display. The shapefile was filtered to the 50 states, reprojected to WGS84 and exported as RFC 7946 GeoJSON at four decimal places. The selector uses the same state names, postal codes and FIPS identifiers. No external tiles are requested. [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js/tree/v5.6.1) is distributed under its [bundled license](assets/maplibre/LICENSE.txt).

## Performance

Keep the initial page dependency-free. Load mapping code and large geographic data only when needed, simplify and validate GeoJSON while preserving meaningful geometry, avoid unnecessary network requests, and measure rendering on representative mobile hardware. Cache only where provider terms and data freshness permit.

## Accessibility

Use semantic HTML, visible keyboard focus, adequate contrast, reduced-motion support, and text alternatives for map information. A map must not be the sole way to reach essential content: provide an accessible list or equivalent controls for selected features and timeline events. The foundation uses headings, landmarks, and a live status message; full application accessibility remains future work.

## Roadmap

The planned milestones and completion criteria are in [ROADMAP.md](ROADMAP.md). The detailed product and technical requirements are in [SPECIFICATION.md](SPECIFICATION.md).

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Historical or geographic content contributions should include reliable sources and licensing information.

## License

The project is released under the MIT License. See [LICENSE](LICENSE). The copyright holder is identified as `WalkerTech15`, the GitHub account under which this repository was created.

### Dashboard map sources

The optional relief layer uses [Natural Earth I with shaded relief and water, 1:50m](https://naturalearth.s3.amazonaws.com/50m_raster/NE1_50M_SR_W.zip) (public domain). Reprojected with GDAL to Web Mercator, cropped to 180°W–50°W and 10°N–75°N, and exported as JPEG. Coverage ends at the antimeridian. This is illustrative terrain. The 2023 Census polygons remain the selection layer. Label anchors in data/labels.json use OGR PointOnSurface on each state's largest polygon, rounded to three decimals.
