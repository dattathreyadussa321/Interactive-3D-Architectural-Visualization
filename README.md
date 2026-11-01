# Interactive 3D Architectural Visualization

An interactive Konark Sun Temple model built with TypeScript, Three.js and Vite. Explore the Jagamohana, sanctuary remains and Natamandira using orbit views or first-person navigation, and adjust the time of day to inspect sunlight and shadows.

## Run with Docker

Install and start Docker Desktop with Linux containers (or Docker Engine with the Compose plugin on Linux). No local Node.js installation is required.

```sh
git clone https://github.com/dattathreyadussa321/Interactive-3D-Architectural-Visualization.git
cd Interactive-3D-Architectural-Visualization
docker compose up --build -d
```

Open **http://localhost:8080**. The first build downloads dependencies and runs the tests before compiling the app. Subsequent builds reuse cached layers. GPU rendering happens in your browser; enable browser hardware acceleration and use a WebGL 2-capable browser. No GPU passthrough is needed for Docker.

```sh
# Check status and health
docker compose ps

# View logs
docker compose logs -f production

# Stop the app
docker compose stop

# Start the existing container again
docker compose start production

# Update and rebuild
git pull
docker compose up --build -d

# Remove this project's containers and network
docker compose --profile development down
```

The site binds to localhost by default. To use a different production port, create a `.env` file in the repository root containing `APP_PORT=8081`, then run `docker compose up -d`. Open http://localhost:8081.

## Development with live reload

```sh
docker compose up --build app
```

Open **http://localhost:5173**. Changes to source code, model JSON and public assets reload automatically. Rebuild after changing dependencies. Set `DEV_PORT=5174` in `.env` if 5173 is already occupied.

```sh
# Run tests
docker compose run --rm app npm test

# Check TypeScript
docker compose run --rm app npm run typecheck

# Stop both development and production services
docker compose --profile development stop
```

## Run without Docker (optional)

Use Node.js 24:

```sh
npm ci
npm run dev
```

Open http://localhost:5173. On PowerShell, use `npm.cmd` if script execution policy prevents `npm` from running.

```sh
npm test
npm run build
npm run preview
```

Preview serves the compiled build at http://localhost:4173.

## Controls

- Drag and scroll to orbit and zoom; use the view selector for architectural presets.
- Select **Walk / Resume walk** or **Walk Natamandira**, then use WASD and mouse look.
- Press Escape to release the mouse, R to reset, or select Orbit to exit walking.
- Adjust the time slider, shadows and sun-path controls to inspect lighting.
- Use `?interior=sealed` for the sealed entrance comparison. The default open interior is an interpretive visualization.

## Project structure

- `src/`: procedural geometry, materials, lighting, cameras, UI and collision navigation.
- `data/`: model parameters and measurement records required by the application and tests.
- `tests/`: geometry, navigation, lighting and data validation tests.
- `public/`: static asset directory.
- `Dockerfile`: Node 24 build stages and an Nginx production stage.
- `compose.yaml`: default production service and optional development service.
- `nginx.conf`: static serving, compression, asset caching and `/healthz`.

The project is entirely client-side; no database or API setup is needed. Production includes the compiled application and model data. The architecture and carvings are reference-based procedural studies, not an exact archaeological scan.

## Troubleshooting

- **Cannot connect to Docker:** start Docker Desktop and select Linux containers.
- **Port already allocated:** stop the other server or set `APP_PORT` / `DEV_PORT` in `.env`.
- **Docker not recognized on Windows:** reopen the terminal after installation or add `C:\Program Files\Docker\Docker\resources\bin` to PATH.
- **Blank 3D view:** enable browser hardware acceleration and confirm WebGL 2 support.
- **Mouse capture unavailable:** use localhost or HTTPS and click the walk button again.
