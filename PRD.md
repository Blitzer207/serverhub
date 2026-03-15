# ServerHub — 产品需求文档 (PRD)

**版本**: v1.0
**日期**: 2026-03-13
**状态**: 待实施

---

## 1. 产品概述

### 1.1 背景

现有运维面板（宝塔、1Panel）需要在被管服务器上安装 agent，存在以下问题：
- 侵入性强，生产环境不允许安装第三方 agent
- 多服务器管理分散，需要逐台登录
- 无法统一审计操作记录

### 1.2 产品定位

ServerHub 是一个**无侵入、多服务器、轻量级**的运维管理平台：
- 纯 SSH 远程执行，无需在被管服务器安装任何软件
- 一个面板统一管理所有 Linux 服务器
- Docker Compose 一键部署，支持 Windows/Linux 宿主机

### 1.3 目标用户

- 中小团队运维工程师（管理 5~50 台服务器）
- 需要多人协作、操作审计的场景
- 不希望在生产服务器安装额外软件的团队

---

## 2. 技术栈

| 层 | 选型 | 版本 |
|---|------|------|
| 前端框架 | Vue 3 + TypeScript + Pinia | Vue 3.4+ |
| 前端样式 | Tailwind CSS 4 | 4.x |
| UI 组件库 | Naive UI | 2.x |
| Web 终端 | xterm.js | 5.x |
| 代码编辑器 | CodeMirror 6 | 6.x |
| 后端框架 | Python FastAPI | 0.110+ |
| SSH 库 | AsyncSSH | 2.x |
| 数据库 | SQLite + SQLAlchemy (async) | SQLAlchemy 2.x |
| 数据库迁移 | Alembic | 1.x |
| 认证 | JWT (python-jose) | - |
| 加密 | Fernet (cryptography) | - |
| 部署 | Docker Compose | v2 |
| 反向代理 | Nginx | 1.25+ |

---

## 3. 功能模块

### 3.1 用户认证与权限 (RBAC)

**角色定义**：
| 角色 | 权限 |
|------|------|
| admin | 全部权限，可管理用户和服务器 |
| operator | 可操作服务器（执行命令、编辑文件等），不可管理用户 |
| viewer | 只读，查看 Dashboard 和审计日志 |

**功能**：
- 用户名/密码登录，返回 JWT token
- Token 有效期 24 小时，支持刷新
- 初始化时自动创建 admin 账号（用户名: admin，密码: admin123，首次登录强制修改）

### 3.2 服务器管理

**服务器信息**：
- 名称、主机地址、SSH 端口（默认 22）
- 登录用户名
- 认证方式：密码 或 SSH 私钥
- Root 密码（可选，用于 sudo 提权）
- 标签（用于分组过滤）
- 排序权重

**功能**：
- 添加/编辑/删除服务器
- 测试 SSH 连接
- 查看服务器状态（在线/离线/未知）
- 敏感信息（密码、私钥）使用 Fernet 对称加密存储

### 3.3 Dashboard（仪表盘）

**全局视图**：
- 服务器总数、在线数、离线数
- 所有服务器资源卡片（CPU、内存、磁盘使用率）
- 点击卡片跳转到服务器详情

**服务器详情**：
- 实时资源监控（CPU、内存、磁盘、网络 I/O）
- 24 小时历史趋势图
- 系统信息（OS、内核版本、运行时间）

### 3.4 Web Terminal（网页终端）

**功能**：
- 基于 xterm.js 的全功能终端
- 支持多标签页（同时连接多台服务器）
- 终端大小自适应（resize 支持）
- 常用命令侧边栏（可点击快速输入）
- 终端历史记录（会话内）

**常用命令预设**：
- 系统信息：`uname -a`、`df -h`、`free -h`、`top`
- 网络：`netstat -tlnp`、`ss -tlnp`
- 日志：`tail -f /var/log/syslog`、`journalctl -f`
- 服务：`systemctl status`、`systemctl list-units`

### 3.5 文件管理

**功能**：
- 目录树浏览（SFTP）
- 文件内容查看/编辑（CodeMirror，支持语法高亮）
- 文件上传（拖拽或点击）
- 文件下载
- 文件/目录权限显示

**支持的文件类型高亮**：
- Nginx 配置（.conf）
- Shell 脚本（.sh）
- YAML/JSON/TOML
- Python/JavaScript/TypeScript

### 3.6 Docker 管理

**容器管理**：
- 容器列表（名称、镜像、状态、端口映射、创建时间）
- 启动/停止/重启/删除容器
- 实时日志流（SSE）
- 容器详情（环境变量、挂载卷、网络）

**镜像管理**：
- 镜像列表（名称、标签、大小、创建时间）
- 删除镜像

### 3.7 Nginx 管理

**功能**：
- Nginx 运行状态（运行中/已停止）
- 站点配置列表（`/etc/nginx/sites-available/`）
- 配置文件编辑（CodeMirror + Nginx 语法高亮）
- 语法检查（`nginx -t`）
- 平滑重载（`nginx -s reload`）
- 启动/停止/重启 Nginx

### 3.8 进程管理

**功能**：
- 进程列表（PID、名称、CPU%、内存%、用户、启动时间）
- 关键字搜索过滤
- 终止进程（kill -9）
- 按 CPU/内存排序

### 3.9 操作审计日志

**记录内容**：
- 操作时间、操作用户、目标服务器
- 操作类型（登录、执行命令、文件操作、Docker 操作等）
- 操作详情（具体命令或参数）
- 操作结果（成功/失败）
- 客户端 IP

**查询功能**：
- 按服务器、操作类型、时间范围过滤
- 分页展示

### 3.10 Root 权限管理

**设计原则**：
- 普通操作以配置的 SSH 用户身份执行
- 需要 root 的操作自动检测并提示
- 支持两种提权方式：
  1. **单次提权**：弹窗输入 sudo 密码，仅本次有效
  2. **临时提权**：缓存 sudo session，N 分钟内免密（默认 15 分钟）

**需要提权的操作**：
- 监听端口 < 1024
- `systemctl` 操作
- `apt/yum` 包管理
- 修改系统配置文件（`/etc/`）
- 终止其他用户的进程

---

## 4. 数据库模型

### User
```
id            INTEGER PRIMARY KEY
username      TEXT UNIQUE NOT NULL
email         TEXT
hashed_password TEXT NOT NULL
role          TEXT DEFAULT 'viewer'  -- admin/operator/viewer
is_active     BOOLEAN DEFAULT true
created_at    DATETIME
updated_at    DATETIME
```

### Server
```
id                    INTEGER PRIMARY KEY
name                  TEXT NOT NULL
host                  TEXT NOT NULL
port                  INTEGER DEFAULT 22
username              TEXT NOT NULL
auth_type             TEXT DEFAULT 'password'  -- password/key
encrypted_password    TEXT
encrypted_private_key TEXT
encrypted_root_password TEXT
status                TEXT DEFAULT 'unknown'  -- online/offline/unknown
os_info               TEXT  -- JSON
tags                  TEXT  -- JSON array
sort_order            INTEGER DEFAULT 0
created_at            DATETIME
updated_at            DATETIME
```

### MonitorSnapshot
```
id            INTEGER PRIMARY KEY
server_id     INTEGER FK -> Server
cpu_percent   REAL
memory_total  INTEGER
memory_used   INTEGER
disk_total    INTEGER
disk_used     INTEGER
net_in        INTEGER  -- bytes since last boot
net_out       INTEGER
load_avg_1    REAL
load_avg_5    REAL
load_avg_15   REAL
uptime        INTEGER  -- seconds
collected_at  DATETIME
```

### AuditLog
```
id          INTEGER PRIMARY KEY
user_id     INTEGER FK -> User (nullable)
server_id   INTEGER FK -> Server (nullable)
action      TEXT NOT NULL
target      TEXT
command     TEXT
result      TEXT DEFAULT 'success'  -- success/failed
detail      TEXT
ip_address  TEXT
created_at  DATETIME
```

---

## 5. API 接口规范

### 通用规范
- Base URL: `/api`
- 认证: `Authorization: Bearer <token>`（除登录接口外）
- 响应格式: `{"data": ..., "message": "ok"}`
- 错误格式: `{"detail": "错误信息"}`

### 5.1 认证
```
POST /api/auth/login          body: {username, password} → {access_token, token_type}
GET  /api/auth/me             → User
POST /api/auth/change-password body: {old_password, new_password}
```

### 5.2 服务器
```
GET    /api/servers           → Server[]
POST   /api/servers           body: ServerCreate → Server
GET    /api/servers/{id}      → Server
PUT    /api/servers/{id}      body: ServerUpdate → Server
DELETE /api/servers/{id}      → 204
POST   /api/servers/{id}/test → {success, message, latency_ms}
POST   /api/servers/{id}/collect → MonitorSnapshot
```

### 5.3 监控
```
GET /api/servers/{id}/monitor/realtime  → MonitorSnapshot
GET /api/servers/{id}/monitor/history   ?hours=24 → MonitorSnapshot[]
GET /api/dashboard/overview             → {total, online, offline, servers: [...]}
```

### 5.4 Web Terminal
```
WS /api/ws/terminal/{server_id}?token=<jwt>
客户端 → 服务端: {"type": "input", "data": "命令\n"}
客户端 → 服务端: {"type": "resize", "cols": 80, "rows": 24}
服务端 → 客户端: {"type": "output", "data": "输出内容"}
服务端 → 客户端: {"type": "error", "data": "错误信息"}
```

### 5.5 文件管理
```
GET  /api/servers/{id}/files           ?path=/ → FileEntry[]
GET  /api/servers/{id}/files/content   ?path=/etc/nginx/nginx.conf → {content, encoding}
PUT  /api/servers/{id}/files/content   body: {path, content} → {success}
POST /api/servers/{id}/files/upload    multipart: {path, file} → {success}
GET  /api/servers/{id}/files/download  ?path=/path/to/file → file stream
```

### 5.6 Docker
```
GET  /api/servers/{id}/docker/containers                    → Container[]
POST /api/servers/{id}/docker/containers/{cid}/{action}     action: start/stop/restart/remove → {success}
GET  /api/servers/{id}/docker/containers/{cid}/logs         SSE stream
GET  /api/servers/{id}/docker/images                        → Image[]
DELETE /api/servers/{id}/docker/images/{image_id}           → {success}
```

### 5.7 Nginx
```
GET  /api/servers/{id}/nginx/status          → {running, version, pid}
GET  /api/servers/{id}/nginx/sites           → Site[]
GET  /api/servers/{id}/nginx/sites/{name}    → {name, content, enabled}
PUT  /api/servers/{id}/nginx/sites/{name}    body: {content} → {success}
POST /api/servers/{id}/nginx/test            → {success, output}
POST /api/servers/{id}/nginx/reload          → {success, output}
POST /api/servers/{id}/nginx/{action}        action: start/stop/restart
```

### 5.8 进程
```
GET  /api/servers/{id}/processes             ?search=nginx → Process[]
POST /api/servers/{id}/processes/{pid}/kill  → {success}
```

### 5.9 审计日志
```
GET /api/audit   ?server_id=&action=&page=1&size=20 → {items: AuditLog[], total}
```

---

## 6. 部署架构

```
用户浏览器
    │
    ▼ :8086
┌─────────────────────┐
│  前端容器           │
│  (Nginx 静态服务)   │
└─────────────────────┘
    │ (Docker 网络)
    ▼ :8000
┌─────────────────────┐
│  后端容器           │
│  FastAPI + AsyncSSH │
│  SQLite             │
└─────────────────────┘
    │
    ▼ SSH :22
被管服务器
```

### Docker Compose 服务
- `backend`: FastAPI + AsyncSSH，端口 8000（仅 Docker 网络内部可访问）
- `frontend`: Nginx 静态文件服务，端口 8086（对外开放）

### 环境变量 (.env)
```
SECRET_KEY=<随机32字节hex>
FERNET_KEY=<Fernet生成的key>
ADMIN_PASSWORD=admin123
ACCESS_TOKEN_EXPIRE_HOURS=24
```

---

## 7. 分阶段实施计划

### Phase 1 — 骨架 + 服务器管理 + Dashboard（核心可用）

**后端**：
1. 项目结构初始化（目录、requirements.txt、Dockerfile）
2. FastAPI 入口 + 配置（config.py）+ 数据库（database.py）
3. Alembic 迁移配置 + 初始迁移
4. 数据模型：User、Server、MonitorSnapshot、AuditLog
5. Fernet 加密模块（crypto.py）
6. JWT 认证（auth.py + deps.py）
7. SSH 连接池（ssh_pool.py）
8. 服务器 CRUD API + 连接测试
9. 监控采集服务 + API

**前端**：
10. Vite + Vue3 + Tailwind + Naive UI 初始化
11. 登录页 + 路由守卫
12. AppLayout（侧边栏 + 顶栏）
13. Dashboard 页面（服务器卡片 + 资源图表）
14. 服务器管理页面（列表 + 添加/编辑表单）

**部署**：
15. Docker Compose + Nginx 反向代理配置

**验收标准**：
- `docker compose up -d` 启动成功
- 登录后看到 Dashboard
- 添加服务器并测试连接成功
- Dashboard 显示资源数据

---

### Phase 2 — Web Terminal + 文件管理

**后端**：
1. WebSocket 终端端点（terminal.py）
2. SFTP 文件服务（file_service.py + files.py）

**前端**：
3. xterm.js 终端组件 + 多标签页
4. 常用命令侧边栏（CommandPanel）
5. 文件管理器（FileTree + CodeMirror 编辑器）
6. 文件上传/下载

**验收标准**：
- 终端能正常输入命令并看到输出
- 文件管理器能浏览目录、编辑保存文件

---

### Phase 3 — Docker + Nginx + 进程管理

**后端**：
1. Docker 服务（docker_service.py + docker.py）
2. Nginx 服务（nginx_service.py + nginx.py）
3. 进程服务（process_service.py + process.py）

**前端**：
4. DockerManager 页面
5. NginxManager 页面
6. ProcessManager 页面

**验收标准**：
- Docker 页面能启停容器、查看日志
- Nginx 页面能编辑配置、执行 nginx -t、reload
- 进程页面能列出进程、终止进程

---

### Phase 4 — 审计日志 + Root 权限 + 完善

**后端**：
1. 审计日志装饰器 + API
2. Root 权限检测 + sudo session 管理
3. 定时监控采集 BackgroundTask

**前端**：
4. AuditLog 页面
5. SudoPrompt 提权弹窗

**验收标准**：
- 审计日志页面能查看所有操作记录
- 需要 root 的操作弹出提权确认
- 定时采集正常运行，Dashboard 数据自动更新

---

## 8. 非功能需求

- **安全**：密码/私钥 Fernet 加密存储，JWT 认证，操作全审计
- **性能**：SSH 连接池复用，避免频繁建立连接
- **可靠性**：SSH 连接断线自动重连，操作失败有明确错误提示
- **易用性**：首次启动自动初始化数据库和 admin 账号
