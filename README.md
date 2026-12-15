<div align="center">

# 🤖 AutoNav AI — Autonomous Robot Navigation Studio

**An End-to-End AI Robotics Platform combining Classical & Heuristic Search, Random Forest Risk Modeling, YOLO11 Computer Vision, FastAPI v1, and an Interactive Three.js 3D Maze Simulator.**

<p>
  <img src="https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/FastAPI-v1-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Three.js-WebGL2-000000?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/Scikit--Learn-1.9.1-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white" alt="Scikit-Learn" />
  <img src="https://img.shields.io/badge/Ultralytics-YOLO11-00FFFF?style=for-the-badge&logo=yolo&logoColor=black" alt="YOLO11" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
</p>

[Features](#-key-features) • [Architecture](#-system-architecture) • [Quick Start](#-quick-start) • [API Reference](#-fastapi-v1-reference) • [Algorithms](#-search-algorithms-matrix) • [Team](#-engineering-team)

</div>

---

## ✨ Key Features

| Workspace | Route | Highlights |
| :--- | :---: | :--- |
| **🏠 Landing & Overview** | `/` | Rotating hero showcase, interactive **With ML vs. Uniform** corridor preview, scroll-driven animations, Dark/Light mode, and Engineering Team showcase |
| **🎮 3D Maze Simulator** | `/simulator` | Realistic **Three.js WebGL2** stone maze with animated rover & spinning LiDAR, **6 camera angles** (`3D Iso`, `Top`, `Low Angle`, `Follow Rover`, `Driver POV`, `Orbit 360°`), **85% Expand Theater Mode** (`Esc` to exit), 2D Grid toggle, ML Risk Heatmap overlay, and **Live Mid-Run Dynamic Obstacle Replanning** |
| **📊 Benchmark & Analytics Studio** | `/compare` | Runs all **5 search algorithms** on the exact same map & shared ML Cost Map, featuring **All-5 SVG Path Overlay**, **5-Up Gallery**, **6 interactive Recharts charts** (Radar, Pareto Scatter, Dual-Axis Composed, Exploration Donut, Latency Area, Efficiency Ranking), automated takeaways, and **CSV / JSON export** |
| **👁️ Computer Vision Extractor** | `/vision` | Side-by-side uploaded scene & extracted maze preview powered by **YOLO11** object detection with automatic **OpenCV 2D Map** fallback, adjustable grid dimensions, confidence threshold, bounding box overlays, and one-click handoff to the 3D Simulator or Compare Studio |

---

## 🧠 System Architecture

Every intelligence layer is strictly decoupled inside `core/` and orchestrated through a layered **FastAPI v1** service architecture feeding the **Next.js 15** web studio:

```mermaid
flowchart LR
    IMG["📷 Uploaded Scene / 2D Map"] --> CV["👁️ core/vision\nYOLO11 + OpenCV"]
    CV --> ENV["🗺️ core/environment\nGrid Validation & Physics"]
    ENV --> ML["🧠 core/ml\nRandom Forest Cost Map"]
    ML --> SEARCH["⚡ core/search\nBFS · DFS · UCS · Greedy · A*"]
    SEARCH --> API["🚀 backend/\nFastAPI v1 REST API"]
    API --> UI["🌐 frontend/\nNext.js 15 + Three.js 3D Studio"]
    UI -. "Live Dynamic Wall Drop" .-> API
```

### How the ML Cost Map Improves Safety

Classic unweighted search (`BFS`) picks the shortest number of steps even if it squeezes the robot tightly between narrow walls. Our trained **Random Forest Regressor** (`100` decision trees trained on `1,000` synthetic navigation scenarios) scores every free cell based on:

1. **Distance to Nearest Obstacle** (`distance_to_obstacle`) — Manhattan distance to the closest wall, sharply penalizing tight corridors.
2. **Local Obstacle Density** (`obstacle_density`) — Ratio of blocked 4-directional neighbors, penalizing choke points and dead-end corners.
3. **Congestion Factor** (`congestion_level`) — Environmental traffic risk factor.

Weighted optimal planners (**UCS** and **A\***) automatically route around narrow high-risk alleys in favor of wider, safer corridors.

---

## 🔍 Search Algorithms Matrix

| Algorithm | Data Structure | Uses ML Cost Map | Uses Heuristic | Guarantees Optimal Cost |
| :--- | :--- | :---: | :---: | :---: |
| **BFS** | FIFO Queue (`deque`) | No (evaluates actual cost post-search) | No | Shortest steps only |
| **DFS** | LIFO Stack (`list`) | No (evaluates actual cost post-search) | No | No |
| **UCS** | Min-Heap Priority Queue | Yes | No | **Yes** |
| **Greedy Best-First** | Heuristic Min-Heap | No | Manhattan Distance | No |
| **A\*** | `f(n) = g(n) + h(n)` Min-Heap | Yes | Admissible Manhattan Distance | **Yes** |

---

## 🚀 Quick Start

### Prerequisites
- **Python 3.11+** (with `venv` support)
- **Node.js 18+** & **npm**

### Option 1 — One-Click Full Stack Launcher (Recommended)

Automatically creates `.venv`, installs/syncs `requirements.txt`, installs `frontend/node_modules`, and launches both **FastAPI (`:8000`)** and **Next.js (`:3000`)** together:

```bash
git clone https://github.com/Tom-Workspace/ai-navigation-robot.git
cd ai-navigation-robot
python3 run_all.py
```

### Option 2 — Run Services Independently

```bash
python3 run_backend.py
```

```bash
python3 run_frontend.py
```

### Local URLs

| Service | URL |
| :--- | :--- |
| **Web Application (Next.js 15)** | http://localhost:3000 |
| **FastAPI Backend Base** | http://127.0.0.1:8000/api/v1 |
| **Interactive Swagger API Docs** | http://127.0.0.1:8000/docs |

---

## 📡 FastAPI v1 Reference

All endpoints live under `/api/v1` with unified Pydantic v2 validation and structured JSON error responses:

| Method | Endpoint | Description |
| :---: | :--- | :--- |
| `GET` | `/api/v1/health` | System health check & ML model readiness status |
| `GET` | `/api/v1/algorithms` | Full catalog of the 5 registered search algorithms |
| `POST` | `/api/v1/cost-map` | Generates a Random Forest traversal risk matrix (`min`, `max`, `avg`) |
| `POST` | `/api/v1/search` | Executes any algorithm (`bfs`, `dfs`, `ucs`, `greedy`, `astar`) with full exploration trace |
| `POST` | `/api/v1/replan` | Validates a robot step, injects a dynamic obstacle, and recomputes a live detour if blocked |
| `POST` | `/api/v1/compare` | Benchmarks all 5 algorithms over `N` repetitions on a shared map & ML cost matrix |
| `POST` | `/api/v1/vision/extract-grid` | Extracts obstacles & bounding boxes from an uploaded image (`auto`, `yolo`, or `map` mode) |

---

## 🧪 Running Tests & Type Checks

Run the complete **Python test suite** (Environment, Search, ML Integration, and FastAPI endpoints):

```bash
.venv/bin/python -m unittest discover -s tests -v
```

Run the **Frontend TypeScript type check**:

```bash
npm --prefix frontend run typecheck
```

---

## 📂 Repository Structure

```text
ai-navigation-robot/
├── core/
│   ├── types.py                — Position & SearchResult core types
│   ├── environment/            — Grid validation, neighbors, dynamic walls & motion physics
│   ├── search/                 — BFS, DFS, UCS, Greedy, A*, cost utils & registry
│   ├── ml/                     — Dataset generator, Random Forest trainer & cost_map.py
│   └── vision/                 — YOLO11 detector, preprocessing & image-to-grid mapping
├── backend/
│   ├── main.py                 — FastAPI app factory, CORS & ML lifespan pre-warm
│   ├── config.py               — Environment-driven immutable Settings
│   ├── exceptions.py           — Centralized ErrorResponse handlers
│   ├── schemas/                — Modular Pydantic v2 request/response schemas
│   ├── services/               — ML, Navigation, Benchmark & Vision services
│   └── api/v1/                 — Versioned REST routers
├── frontend/
│   └── src/
│       ├── app/                — Next.js 15 App Router (/, /simulator, /compare, /vision)
│       ├── components/layout/  — Responsive Navbar, ThemeToggle & API Status Badge
│       ├── features/
│       │   ├── home/           — Rotating hero, ML showcase, bento grid & team showcase
│       │   ├── simulator/      — Three.js 3D maze, 6 cameras, 85% expand & 2D grid
│       │   ├── benchmark/      — All-5 overlay studio, 6 Recharts charts & analytics
│       │   └── vision/         — Side-by-side image upload, bboxes & maze extractor
│       ├── lib/                — API client, presets & grid utilities
│       └── types/              — Shared TypeScript API contracts
├── tests/                      — Environment, Search/ML, Benchmark & Backend API tests
├── requirements.txt            — Pinned Python dependencies (scikit-learn==1.9.1)
├── run_backend.py              — Auto-venv backend launcher
├── run_frontend.py             — Auto-install frontend launcher
└── run_all.py                  — Unified full-stack launcher
```

---

## 👨‍💻 Engineering Team

| Engineer | Title | Project Contribution | Profiles |
| :--- | :--- | :--- | :---: |
| **Eng. Ahmed Elabd** | Software Engineer & Full-Stack Engineer | **Backend & Frontend Architecture** — FastAPI v1 REST API, Next.js 15 Web Studio, Three.js 3D Maze Simulator, Benchmark Analytics, and Full-Stack Integration | [![GitHub](https://img.shields.io/badge/GitHub-Tom--Workspace-181717?style=flat-square&logo=github)](https://github.com/Tom-Workspace) [![LinkedIn](https://img.shields.io/badge/LinkedIn-Profile-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/ahmed-mohamed-37739a347/) |
| **Eng. Youssef Faried** | AI & Data Science Engineer | **Search Algorithms Engine** — BFS, DFS, UCS, Greedy Best-First, Admissible A\*, Manhattan Heuristics & Algorithm Registry | [![GitHub](https://img.shields.io/badge/GitHub-youssef610610-181717?style=flat-square&logo=github)](https://github.com/youssef610610) [![LinkedIn](https://img.shields.io/badge/LinkedIn-Profile-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/youssef-faried-630505357/) |
| **Eng. Mahmoud Hedaya** | AI Engineer | **Machine Learning Cost Map** — Synthetic Traversal Dataset & Random Forest Risk Regressor | [![GitHub](https://img.shields.io/badge/GitHub-mahmoudHeday-181717?style=flat-square&logo=github)](https://github.com/mahmoudHeday) |
| **Eng. Reem** | AI Engineer | **Grid Environment & Physics** — Matrix/Cost Validation, 4-Directional Motion, Dynamic Obstacles & Core Unit Tests | [![GitHub](https://img.shields.io/badge/GitHub-ReemEhab98-181717?style=flat-square&logo=github)](https://github.com/ReemEhab98) |
| **Eng. Menna** | AI Engineer | **Computer Vision Pipeline** — YOLO11 Object Detection, Preprocessing & Bounding-Box Grid Projection | [![GitHub](https://img.shields.io/badge/GitHub-menasami2005--glitch-181717?style=flat-square&logo=github)](https://github.com/menasami2005-glitch) |

---

<div align="center">

<sub>Built with passion for Autonomous Robotics & Applied AI · Web Platform engineered by <a href="https://github.com/Tom-Workspace">Eng. Ahmed Elabd</a></sub>

</div>
