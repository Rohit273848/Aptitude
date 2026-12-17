---
id: "devops-docker"
title: "Docker: Complete Containerization & DevOps Master Guide"
slug: "docker"
category: "Containerization & Runtime"
difficulty: "Medium"
estimatedTime: "45 mins"
topicsCovered:
  - "Why Docker? Solving Environment Drift & Dependency Conflicts"
  - "Docker Images vs. Docker Containers (Class vs. Object Analogy)"
  - "Docker Architecture & Workflow (Client, Daemon, Local Store, Docker Hub)"
  - "Docker vs. Virtual Machines (OS Kernel Sharing vs. Hypervisor)"
  - "Essential Docker CLI Commands (Images, Lifecycle, Troubleshooting)"
  - "Image Layering (Read-Only Base vs. Writable Layer) & Port Binding"
  - "Docker Networking (Bridge, Custom Bridge DNS, Host, None)"
  - "Docker Compose (Multi-Container Orchestration with YAML)"
  - "Dockerizing Applications (Dockerfile Anatomy, Build & Push)"
  - "Docker Volumes & Data Persistence (Named, Anonymous, Bind Mounts)"
summary: "End-to-end Docker master guide covering containerization fundamentals, Images vs Containers, VM vs Docker architecture, essential CLI commands, layered filesystems, port binding, networking, Docker Compose, Dockerfiles, and persistent volumes."
---

# Docker: Complete Containerization & DevOps Master Guide

> **DevOps & Containerization Master Revision Notes** for software engineering, backend deployment, and placement technical rounds. Formatted with structured comparisons, native Mermaid architecture diagrams, production CLI patterns, and declarative YAML/Dockerfile blueprints.

---

## Table of Contents
1. [Why Do We Need Docker? (The Core Problem)](#1-why-do-we-need-docker-the-core-problem)
2. [Docker Images vs. Docker Containers](#2-docker-images-vs-docker-containers)
3. [Docker Architecture & Workflow](#3-docker-architecture--workflow)
4. [Docker vs. Virtual Machine (VM)](#4-docker-vs-virtual-machine-vm)
5. [Essential Docker CLI Commands](#5-essential-docker-cli-commands)
6. [Image Layering & Port Binding](#6-image-layering--port-binding)
7. [Docker Networking](#7-docker-networking)
8. [Docker Compose (Managing Multi-Container Apps)](#8-docker-compose-managing-multi-container-apps)
9. [Dockerizing Your Own Application (Dockerfile)](#9-dockerizing-your-own-application-dockerfile)
10. [Docker Volumes (Data Persistence)](#10-docker-volumes-data-persistence)
11. [Quick Reference Cheat Sheet](#11-quick-reference-cheat-sheet)

---

## 1. Why Do We Need Docker? (The Core Problem)

When building software in large teams or moving code from local development to production, replicating the exact runtime environment across different machines creates major engineering friction:

| Pain Point | What Goes Wrong in Practice | Real-World Example |
| :--- | :--- | :--- |
| **Manual Installation Overhead** | Installing every runtime, database, and system library one by one on each teammate's laptop is slow and error-prone. | Setting up Node.js, MongoDB, Redis, and OS packages manually for every new hire. |
| **Version Mismatches** | Different machines end up with slightly different runtime or database versions, causing subtle, hard-to-reproduce bugs. | Machine A runs **Node v16** and **MongoDB v4.2**, while a new teammate on macOS installs **Node v20** and **MongoDB v6**. |
| **OS & CLI Differences** | Scripts, file paths, or shell commands that work on Linux/macOS often break on Windows, and production Linux servers diverge from local laptops. | Production runs Ubuntu Linux while developers code on Windows and macOS. |

> [!IMPORTANT] The Classic Problem: "It works on my machine!"
> **Docker's Solution:** Docker packages your application code together with all its dependencies, runtimes, libraries, and exact versions into a single, standardized, isolated unit called a **Container**—guaranteeing identical execution everywhere.

---

## 2. Docker Images vs. Docker Containers

Understanding Docker comes down to two foundational building blocks that directly mirror the **Class vs. Object** relationship in Object-Oriented Programming (OOP):

| Feature | Docker Image (`Blueprint / Class`) | Docker Container (`Running Instance / Object`) |
| :--- | :--- | :--- |
| **Definition** | A static, executable package/snapshot containing application code, runtime, libraries, and build instructions. | A live, isolated runtime environment instantiated from a Docker image. |
| **State** | **Static / Immutable** (read-only). | **Active / Mutable** (runs, stops, writes to its own virtual filesystem). |
| **Resource Usage** | Minimal (occupies only disk storage, typically KBs to MBs). | Consumes active CPU, RAM, and system resources while running. |
| **Sharing & Lifecycle** | Shared across teams and servers via registries like **Docker Hub**. | Created and executed locally on each developer's or server's machine from the shared image. |

### Key Properties of Containers
- **Portable:** Runs identically on Windows, macOS, Linux, or cloud servers.
- **Lightweight:** Minimal system overhead; fast to spin up, update, and destroy.
- **Environment Isolation:** You can run two separate apps on the same host using conflicting dependency versions simultaneously without conflict (e.g., **Container 1** running Node v16 alongside **Container 2** running Node v20).

---

## 3. Docker Architecture & Workflow

When you execute a Docker command, the **Docker Client (CLI)** sends a request to the **Docker Daemon** (the background engine running inside Docker Desktop or Linux). The daemon checks local image storage first, pulls missing images from **Docker Hub** if needed, and instantiates the container.

```mermaid
flowchart TD
    CLI["Docker Client (CLI)<br/>e.g., docker run ubuntu"]:::cliNode -->|"REST API Request"| Daemon["Docker Daemon (Engine)<br/>Background Service"]:::daemonNode
    Daemon -->|"1. Check Local Cache"| LocalImages[("Local Images Store")]:::storeNode
    Daemon -->|"2. Pull if Missing"| Hub["Docker Hub<br/>(Public / Private Registry)"]:::hubNode
    Hub -->|"Download Image Layers"| LocalImages
    LocalImages -->|"3. Instantiate"| Container["Isolated Docker Container<br/>Own Virtual Filesystem + Ports"]:::containerNode

    classDef cliNode fill:#0c4a6e,stroke:#38bdf8,stroke-width:2px,color:#ffffff,font-weight:bold;
    classDef daemonNode fill:#312e81,stroke:#818cf8,stroke-width:2px,color:#ffffff,font-weight:bold;
    classDef storeNode fill:#78350f,stroke:#fbbf24,stroke-width:2px,color:#ffffff;
    classDef hubNode fill:#4c1d95,stroke:#c084fc,stroke-width:2px,color:#ffffff;
    classDef containerNode fill:#14532d,stroke:#4ade80,stroke-width:2px,color:#ffffff,font-weight:bold;
```

---

## 4. Docker vs. Virtual Machine (VM)

Both Docker containers and Virtual Machines provide isolation, but they virtualize at **different layers** of the system stack:

```mermaid
flowchart LR
    subgraph DOCKER["Docker Architecture"]
        direction TB
        D_Apps["App A (Bins/Lib) | App B (Bins/Lib) | App C (Bins/Lib)"]:::dockerApp
        D_Engine["Docker Engine"]:::dockerEngine
        D_Kernel["Host OS Kernel (Shared)"]:::sharedKernel
        D_Infra["Physical Infrastructure"]:::infraNode
        D_Apps --> D_Engine --> D_Kernel --> D_Infra
    end

    subgraph VM["Virtual Machine Architecture"]
        direction TB
        V_Apps["App A + Bins/Lib + Guest OS (Full Kernel)<br/>App B + Bins/Lib + Guest OS (Full Kernel)"]:::vmApp
        V_Hyper["Hypervisor (VMware / VirtualBox / KVM)"]:::vmHyper
        V_Kernel["Host OS Kernel"]:::sharedKernel
        V_Infra["Physical Infrastructure"]:::infraNode
        V_Apps --> V_Hyper --> V_Kernel --> V_Infra
    end

    classDef dockerApp fill:#14532d,stroke:#4ade80,stroke-width:2px,color:#ffffff;
    classDef dockerEngine fill:#0c4a6e,stroke:#38bdf8,stroke-width:2px,color:#ffffff,font-weight:bold;
    classDef sharedKernel fill:#78350f,stroke:#fbbf24,stroke-width:2px,color:#ffffff;
    classDef infraNode fill:#1e293b,stroke:#94a3b8,stroke-width:2px,color:#ffffff;
    classDef vmApp fill:#881337,stroke:#fb7185,stroke-width:2px,color:#ffffff;
    classDef vmHyper fill:#4c1d95,stroke:#c084fc,stroke-width:2px,color:#ffffff,font-weight:bold;
```

| Dimension | Docker Containers | Virtual Machines (VMs) |
| :--- | :--- | :--- |
| **Virtualization Layer** | Virtualizes only the **Application Layer**; shares the Host OS Kernel. | Virtualizes both the **OS Kernel and Application Layer** (each VM boots a full Guest OS). |
| **Startup Time** | Fast (**seconds**). | Slow (**minutes** to boot full OS). |
| **Footprint & Size** | Small (**MBs**), minimal memory/CPU overhead. | Heavy (**GBs**), high RAM/CPU overhead per Guest OS. |
| **OS Independence** | Natively built for Linux kernels. | Completely independent of the host OS kernel. |

> [!NOTE] Running Linux Containers on Windows & macOS
> Because Docker containers rely on Linux kernel features (namespaces and cgroups), **Docker Desktop** transparently runs a lightweight Linux VM layer under the hood on Windows and macOS so Linux containers run seamlessly.

---

## 5. Essential Docker CLI Commands

### Image & Registry Commands

```bash
# Check installed Docker version
docker --version
docker -v

# List all locally downloaded or built images
docker images

# Download an image from Docker Hub (defaults to :latest if tag is omitted)
docker pull <image>:<tag>
docker pull mysql:8.0

# Delete a local image (all containers using it must be removed first)
docker rmi <image_id_or_name>
```

### Container Lifecycle Commands

```bash
# Create and start a new container from an image
docker run <image>

# Useful docker run flags:
docker run -it ubuntu                              # Interactive mode with terminal access
docker run -d nginx                                # Detached mode (runs in background)
docker run --name my-db -d mysql:8.0               # Assign a readable custom name
docker run -e MYSQL_ROOT_PASSWORD=secret mysql:8.0 # Pass environment variables
docker run -p 8080:3306 -d mysql:8.0               # Map host_port:container_port

# Inspect containers
docker ps      # List currently running containers
docker ps -a   # List all containers (running + stopped/exited)

# Control existing containers
docker start <container_id_or_name>   # Restart an existing stopped container
docker stop <container_id_or_name>    # Gracefully stop a running container
docker rm <container_id_or_name>      # Permanently delete a stopped container
```

### Troubleshooting & Debugging Commands

```bash
# View stdout/stderr execution logs and errors of a container
docker logs <container_id_or_name>

# Open a live interactive shell inside an already running container
docker exec -it <container_id_or_name> /bin/bash
# (Use /bin/sh on minimal Alpine-based images; exiting this shell does NOT stop the container)
```

---

## 6. Image Layering & Port Binding

### How Image Layering Works
- Every Docker image is composed of **stacked, immutable (read-only) layers** built on top of a small **Base Layer** (such as Debian or Alpine Linux).
- When you pull multiple versions of the same image (e.g., `mysql:latest` and `mysql:8.0`), Docker reuses shared layers (`Already exists`) and downloads **only the differing layers**, saving bandwidth and disk space.
- When a container starts, Docker adds a thin, **writable Container Layer** on top of the read-only image stack.

### Port Binding (`-p <host_port>:<container_port>`)
Containers are network-isolated by default; their internal ports never clash with the host or with other containers. To reach a containerized service from your browser or host app, bind a **unique Host Port** to the **Container Port**:

```mermaid
flowchart LR
    subgraph Host["Host Machine (localhost)"]
        P1["localhost:8080"]:::hostPort
        P2["localhost:3000"]:::hostPort
    end

    subgraph Engine["Docker Engine (Isolated Containers)"]
        C1["Container 1 (MySQL latest)<br/>Internal Port :3306"]:::containerPort
        C2["Container 2 (MySQL 8.0)<br/>Internal Port :3306"]:::containerPort
    end

    P1 -->|"-p 8080:3306"| C1
    P2 -->|"-p 3000:3306"| C2

    classDef hostPort fill:#0c4a6e,stroke:#38bdf8,stroke-width:2px,color:#ffffff,font-weight:bold;
    classDef containerPort fill:#4c1d95,stroke:#c084fc,stroke-width:2px,color:#ffffff,font-weight:bold;
```

> [!TIP] Port Binding Rule
> **Host ports must be unique** (`8080` and `3000` cannot collide on `localhost`), whereas **internal container ports can be identical** (`3306` in both containers) because each container has its own isolated network namespace.

---

## 7. Docker Networking

Docker networking controls how containers communicate with one another, with the host machine, and with the outside internet.

### Network Drivers

| Driver | How It Works | Service Discovery & Isolation |
| :--- | :--- | :--- |
| **Bridge (Default)** | Containers attach to an internal virtual bridge network on the host. | On the default bridge, containers talk via **IP addresses**. On a **Custom Bridge Network** (`docker network create <name>`), Docker provides automatic DNS so containers talk directly using **container names** (e.g., `mongodb://admin:qwerty@mongo:27017`) without needing host port mappings. |
| **Host** | Removes network isolation; the container shares the host machine's network stack directly. | No separate container IP address; container ports bind directly to host ports. |
| **None (Null)** | Completely isolates the container from all networks. | Zero incoming or outgoing network traffic (ideal for offline batch/security jobs). |

### Essential Network Commands

```bash
# List all Docker networks
docker network ls

# Create a custom bridge network (enables container-name DNS resolution)
docker network create <network_name>

# Remove a custom network
docker network rm <network_name>
```

---

## 8. Docker Compose (Managing Multi-Container Apps)

Running multiple interconnected containers with long `docker run` flags (`-p`, `-e`, `--network`, `--name`) is tedious and error-prone. **Docker Compose** lets you define all services, ports, environment variables, networks, and volumes inside a single declarative YAML file (e.g., `mongo.yaml` or `docker-compose.yml`).

> [!TIP] Automatic Compose Networking
> Docker Compose automatically creates a **shared custom bridge network** for all services declared in the YAML file—meaning `mongo-express` can immediately reach `mongo` at `mongodb://admin:qwerty@mongo:27017/`.

### Example Multi-Container Configuration (`mongo.yaml`)

```yaml
version: '3.8' # Optional in modern Docker Compose
services:
  mongo:
    image: mongo
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: qwerty

  mongo-express:
    image: mongo-express
    ports:
      - "8081:8081"
    environment:
      ME_CONFIG_MONGODB_ADMINUSERNAME: admin
      ME_CONFIG_MONGODB_ADMINPASSWORD: qwerty
      ME_CONFIG_MONGODB_URL: mongodb://admin:qwerty@mongo:27017/
```

### Compose Lifecycle Commands

```bash
# Create network, pull images, and start all services in detached mode
docker compose -f <file.yaml> up -d

# Stop and remove all containers and the default network created by the file
docker compose -f <file.yaml> down
```

---

## 9. Dockerizing Your Own Application (Dockerfile)

To package your own application (Node.js, Python, Go, Java, etc.) into a custom Docker image, create a file named `Dockerfile` (capital `D`, no file extension) in your project root:

```dockerfile
# 1. Specify the Base Image layer
FROM node

# 2. Set Environment Variables inside the container
ENV MONGO_DB_USERNAME=admin \
    MONGO_DB_PWD=qwerty

# 3. Execute build-time commands (can have multiple RUN instructions)
RUN mkdir -p /testapp

# 4. Copy application files from Host (<src>) to Container (<dest>)
COPY . /testapp

# 5. Default command executed when container starts (only ONE CMD per Dockerfile)
CMD ["node", "/testapp/server.js"]
```

> [!WARNING] Dependencies Note (`node_modules`)
> If you exclude `node_modules` via `.dockerignore` (recommended!), add `RUN npm install` (with `WORKDIR /testapp`) inside the `Dockerfile` before `CMD` so dependencies are installed cleanly inside the image.

### Building & Publishing to Docker Hub

```bash
# 1. Build the custom image ('.' tells Docker to look for Dockerfile in current directory)
docker build -t <username>/<repo-name>:<tag> .

# 2. Authenticate with Docker Hub
docker login

# 3. Push your image so teammates or CI/CD pipelines (e.g., Jenkins) can pull & deploy it anywhere
docker push <username>/<repo-name>:<tag>
```

---

## 10. Docker Volumes (Data Persistence)

By default, any data written inside a container's writable layer is **ephemeral**—when the container is deleted, all database records or uploaded files inside it are lost forever. **Docker Volumes** persist data on the host machine independently of the container lifecycle.

```mermaid
flowchart LR
    Container["Docker Container<br/>(e.g., MongoDB /data/db)"]:::ctrNode <-->|"Mounted & Synced<br/>Data Persists Across Restarts"| Volume[("Host Storage / Volume<br/>Managed by Docker or Host")]:::volNode

    Note["Container can be deleted & recreated<br/>without losing stored database data"]:::noteNode -.-> Volume

    classDef ctrNode fill:#0c4a6e,stroke:#38bdf8,stroke-width:2px,color:#ffffff,font-weight:bold;
    classDef volNode fill:#14532d,stroke:#4ade80,stroke-width:2px,color:#ffffff,font-weight:bold;
    classDef noteNode fill:#78350f,stroke:#fbbf24,stroke-width:2px,color:#ffffff;
```

### Three Ways to Mount Volumes (`-v` or `--mount`)

| Mount Type | Syntax Example | Who Manages It? | Best Use Case |
| :--- | :--- | :--- | :--- |
| **Named Volumes** *(Recommended)* | `-v my-volume:/data/db` | Managed by Docker at a dedicated host path referenced by name. | **Production databases** & persistent application state. |
| **Anonymous Volumes** | `-v /data/db` | Created by Docker with a random hash ID. | Temporary persistence across container restarts. |
| **Bind Mounts** | `-v /Users/name/Desktop/data:/data/db` | Maps an exact host directory path directly; managed by the host OS. | **Local development** (live source code hot-reloading). |

### Volume Management Commands

```bash
# List all local Docker volumes
docker volume ls

# Create a named volume
docker volume create <volume_name>

# Delete a specific volume
docker volume rm <volume_name>

# Remove all unused local anonymous/dangling volumes
docker volume prune
```

---

## 11. Quick Reference Cheat Sheet

| Task | Command / Instruction |
| :--- | :--- |
| **Run container in background with port & env** | `docker run -d --name app -p 8080:3000 -e KEY=VAL my-image` |
| **Debug a running container interactively** | `docker exec -it <container> /bin/bash` (or `/bin/sh`) |
| **Inspect container stdout/stderr** | `docker logs <container>` |
| **Create DNS-enabled container network** | `docker network create my-net` |
| **Start / stop multi-container Compose stack** | `docker compose -f file.yaml up -d` / `down` |
| **Build & tag image from current directory** | `docker build -t user/app:1.0 .` |
| **Persist database storage with named volume** | `docker run -d -v db-data:/data/db mongo` |
