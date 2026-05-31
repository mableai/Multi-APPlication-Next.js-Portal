# 房产分析门户 - 全栈项目

技术栈：Next.js + FastAPI + Spring Boot + Docker Compose

## 前置要求

已安装 Docker & Docker Compose

## 启动命令

1. 进入项目根目录
2. 执行：
```bash
docker-compose up -d --build
```

## 访问地址

- 前端门户：http://localhost:3000
- FastAPI 后端：http://localhost:8000
- Spring Boot 后端：http://localhost:8080

## 项目结构

```
multi-app-portal/
├── .env
├── docker-compose.yml
├── README.md
├── frontend/
│   ├── Dockerfile
│   ├── next.config.js
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── property-estimator/
│   │   │   └── page.tsx
│   │   └── market-analysis/
│   │       └── page.tsx
│   └── components/
│       ├── Navigation.tsx
│       ├── ErrorBoundary.tsx
│       └── LoadingSpinner.tsx
├── backend-python/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── main.py
└── backend-java/
    ├── Dockerfile
    ├── pom.xml
    └── src/
        └── main/
            └── java/
                └── com/
                    └── property/
                        └── market/
                            ├── MarketAnalysisApplication.java
                            ├── controller/
                            │   └── MarketController.java
                            ├── service/
                            │   └── MarketAnalysisService.java
                            └── model/
                                ├── MarketData.java
                                ├── MarketStats.java
                                ├── MonthlyTrend.java
                                └── SegmentData.java
```

## 常见问题

### Docker Desktop 启动失败

如果遇到 Docker Desktop 相关问题，请尝试：

1. 完全关闭 Docker Desktop 并重新启动
2. 检查 WSL 2 是否安装正确：
   ```bash
   wsl --status
   wsl --update
   ```
3. 确保 Windows 功能中已启用 "Linux 子系统" 和 "虚拟机平台"
4. 重启电脑后重试

### 服务启动后无法访问

1. 检查容器状态：
   ```bash
   docker-compose ps
   ```
2. 查看日志：
   ```bash
   docker-compose logs -f
   ```

## 开发模式（本地运行）

### 前端

```bash
cd frontend
npm install
npm run dev
```

### 后端 Python

```bash
cd backend-python
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8080
```

### 后端 Java

```bash
cd backend-java
mvn clean package -DskipTests
java -jar target/*.jar
```
