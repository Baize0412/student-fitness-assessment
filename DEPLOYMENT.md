# 部署指南

本文档提供学生体质健康评测系统的详细部署说明。

## 目录

- [系统要求](#系统要求)
- [开发环境部署](#开发环境部署)
- [生产环境部署](#生产环境部署)
- [Docker 部署](#docker-部署)
- [数据库迁移](#数据库迁移)
- [常见问题](#常见问题)

## 系统要求

### 最低配置
- CPU: 2 核
- 内存: 4GB RAM
- 存储: 20GB 可用空间
- 操作系统: Linux (推荐 Ubuntu 20.04+) / macOS / Windows

### 推荐配置
- CPU: 4 核
- 内存: 8GB RAM
- 存储: 50GB 可用空间
- 操作系统: Linux (Ubuntu 22.04 LTS)

### 软件依赖
- Node.js 18.x 或更高版本
- npm 9.x 或 yarn 1.22.x
- PostgreSQL 14+ (生产环境推荐)
- Nginx (可选，用于反向代理)
- PM2 (可选，用于进程管理)

## 开发环境部署

### 1. 克隆项目

```bash
git clone <repository-url>
cd student-fitness-assessment
```

### 2. 安装依赖

```bash
# 安装后端依赖
cd server
npm install

# 安装前端依赖
cd ../client
npm install
```

### 3. 配置环境变量

```bash
# 后端配置
cd server
cp .env.example .env
# 编辑 .env 文件，配置必要的环境变量
```

### 4. 初始化数据库

```bash
cd server
npx prisma migrate dev
npx prisma db seed  # 可选：导入示例数据
```

### 5. 启动开发服务器

```bash
# 启动后端 (终端 1)
cd server
npm run dev

# 启动前端 (终端 2)
cd client
npm run dev
```

访问 http://localhost:5173

## 生产环境部署

### 方案一：传统部署

#### 1. 准备服务器

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装 Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 安装 PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# 安装 Nginx
sudo apt install -y nginx

# 安装 PM2
sudo npm install -g pm2
```

#### 2. 配置数据库

```bash
# 创建数据库和用户
sudo -u postgres psql
CREATE DATABASE student_fitness_db;
CREATE USER fitness_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE student_fitness_db TO fitness_user;
\q
```

#### 3. 部署后端

```bash
# 克隆项目
cd /var/www
git clone <repository-url> student-fitness
cd student-fitness/server

# 安装依赖
npm install --production

# 配置环境变量
cp .env.example .env
nano .env
# 更新以下配置：
# NODE_ENV=production
# DATABASE_URL="postgresql://fitness_user:your_secure_password@localhost:5432/student_fitness_db"
# PORT=3000

# 运行数据库迁移
npx prisma migrate deploy
npx prisma generate

# 构建项目
npm run build

# 使用 PM2 启动
pm2 start dist/index.js --name student-fitness-api
pm2 save
pm2 startup
```

#### 4. 部署前端

```bash
# 构建前端
cd /var/www/student-fitness/client
npm install
npm run build

# 配置 Nginx
sudo nano /etc/nginx/sites-available/student-fitness
```

Nginx 配置示例：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端静态文件
    root /var/www/student-fitness/client/dist;
    index index.html;

    # 前端路由
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 代理
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

启用站点：

```bash
sudo ln -s /etc/nginx/sites-available/student-fitness /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 5. 配置 SSL (可选但推荐)

```bash
# 安装 Certbot
sudo apt install -y certbot python3-certbot-nginx

# 获取 SSL 证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo certbot renew --dry-run
```

### 方案二：Docker 部署

#### 1. 创建 Dockerfile

**后端 Dockerfile** (`server/Dockerfile`):

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npx prisma generate
RUN npm run build

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

**前端 Dockerfile** (`client/Dockerfile`):

```dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

#### 2. 创建 docker-compose.yml

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14-alpine
    environment:
      POSTGRES_DB: student_fitness_db
      POSTGRES_USER: fitness_user
      POSTGRES_PASSWORD: your_secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  backend:
    build: ./server
    environment:
      NODE_ENV: production
      DATABASE_URL: postgresql://fitness_user:your_secure_password@postgres:5432/student_fitness_db
      PORT: 3000
    ports:
      - "3000:3000"
    depends_on:
      - postgres
    restart: unless-stopped

  frontend:
    build: ./client
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: unless-stopped

volumes:
  postgres_data:
```

#### 3. 启动服务

```bash
# 构建并启动
docker-compose up -d

# 运行数据库迁移
docker-compose exec backend npx prisma migrate deploy

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

## 数据库迁移

### 开发环境迁移

```bash
cd server
npx prisma migrate dev --name migration_name
```

### 生产环境迁移

```bash
cd server
npx prisma migrate deploy
```

### 回滚迁移

```bash
# 查看迁移历史
npx prisma migrate status

# 手动回滚（需要编写回滚 SQL）
# 在 prisma/migrations 目录中找到对应的迁移文件
```

## 性能优化

### 1. 数据库优化

```sql
-- 创建索引（已在 Prisma schema 中定义）
-- 定期清理和优化
VACUUM ANALYZE;

-- 查看慢查询
SELECT * FROM pg_stat_statements ORDER BY mean_time DESC LIMIT 10;
```

### 2. Nginx 优化

```nginx
# 启用 gzip 压缩
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;

# 启用缓存
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=api_cache:10m max_size=1g inactive=60m;
```

### 3. PM2 集群模式

```bash
# 使用集群模式启动多个实例
pm2 start dist/index.js -i max --name student-fitness-api
```

## 监控和日志

### PM2 监控

```bash
# 查看进程状态
pm2 status

# 查看日志
pm2 logs student-fitness-api

# 监控面板
pm2 monit
```

### 日志管理

```bash
# 配置日志轮转
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

## 备份策略

### 数据库备份

```bash
# 自动备份脚本
#!/bin/bash
BACKUP_DIR="/var/backups/student-fitness"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

# 备份数据库
pg_dump -U fitness_user student_fitness_db > $BACKUP_DIR/db_backup_$DATE.sql

# 保留最近 7 天的备份
find $BACKUP_DIR -name "db_backup_*.sql" -mtime +7 -delete
```

### 文件备份

```bash
# 备份上传的文件和配置
tar -czf /var/backups/student-fitness/files_$DATE.tar.gz /var/www/student-fitness/uploads
```

## 常见问题

### 1. 数据库连接失败

检查：
- PostgreSQL 服务是否运行
- 数据库连接字符串是否正确
- 防火墙设置

### 2. 前端无法访问 API

检查：
- 后端服务是否运行
- Nginx 配置是否正确
- CORS 设置

### 3. 内存不足

解决方案：
- 增加服务器内存
- 优化数据库查询
- 使用 PM2 限制内存使用

### 4. 性能问题

优化建议：
- 启用数据库索引
- 使用 Redis 缓存
- 启用 CDN
- 优化图片和静态资源

## 安全建议

1. **使用强密码**：数据库和管理员账户使用强密码
2. **启用 HTTPS**：使用 SSL/TLS 加密通信
3. **定期更新**：及时更新依赖包和系统补丁
4. **限制访问**：配置防火墙，只开放必要端口
5. **备份数据**：定期备份数据库和重要文件
6. **监控日志**：定期检查系统和应用日志

## 技术支持

如遇到部署问题，请：
1. 查看日志文件
2. 检查环境配置
3. 参考本文档的常见问题部分
4. 提交 Issue 到项目仓库

---

最后更新：2024-11-28
