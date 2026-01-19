#!/bin/bash

# Police AI Assistant - Database Setup Script
# This script helps set up the PostgreSQL database

set -e

echo "======================================"
echo "Police AI Assistant - Database Setup"
echo "======================================"
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Default values
DB_NAME="police_ai_db"
DB_USER="postgres"
DB_HOST="localhost"
DB_PORT="5432"

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo -e "${RED}Error: PostgreSQL is not installed or not in PATH${NC}"
    echo "Please install PostgreSQL first:"
    echo "  macOS: brew install postgresql"
    echo "  Ubuntu: sudo apt-get install postgresql"
    echo "  Windows: Download from https://www.postgresql.org/download/"
    exit 1
fi

echo -e "${GREEN}✓ PostgreSQL found${NC}"
echo ""

# Prompt for database details
echo "Database Configuration:"
echo "----------------------"
read -p "Database name [$DB_NAME]: " input_db_name
DB_NAME="${input_db_name:-$DB_NAME}"

read -p "Database user [$DB_USER]: " input_db_user
DB_USER="${input_db_user:-$DB_USER}"

read -p "Database host [$DB_HOST]: " input_db_host
DB_HOST="${input_db_host:-$DB_HOST}"

read -p "Database port [$DB_PORT]: " input_db_port
DB_PORT="${input_db_port:-$DB_PORT}"

read -sp "Database password: " DB_PASSWORD
echo ""
echo ""

# Test connection
echo "Testing database connection..."
export PGPASSWORD="$DB_PASSWORD"

if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -c "SELECT 1" > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Database connection successful${NC}"
else
    echo -e "${RED}✗ Database connection failed${NC}"
    echo "Please check your credentials and try again"
    exit 1
fi
echo ""

# Check if database exists
if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -lqt | cut -d \| -f 1 | grep -qw "$DB_NAME"; then
    echo -e "${YELLOW}Warning: Database '$DB_NAME' already exists${NC}"
    read -p "Do you want to drop and recreate it? (yes/no): " confirm
    if [ "$confirm" = "yes" ]; then
        echo "Dropping existing database..."
        psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -c "DROP DATABASE IF EXISTS $DB_NAME;"
        echo -e "${GREEN}✓ Database dropped${NC}"
    else
        echo "Keeping existing database. Schema will be applied (may cause errors if tables exist)."
    fi
fi

# Create database
if ! psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -lqt | cut -d \| -f 1 | grep -qw "$DB_NAME"; then
    echo "Creating database '$DB_NAME'..."
    psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -c "CREATE DATABASE $DB_NAME;"
    echo -e "${GREEN}✓ Database created${NC}"
fi
echo ""

# Apply schema
echo "Applying database schema..."
if [ -f "database/schema.sql" ]; then
    psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f database/schema.sql > /dev/null 2>&1
    echo -e "${GREEN}✓ Schema applied successfully${NC}"
else
    echo -e "${RED}✗ Schema file not found: database/schema.sql${NC}"
    exit 1
fi
echo ""

# Load seed data
echo "Loading seed data..."
read -p "Do you want to load demo data? (yes/no): " load_seed
if [ "$load_seed" = "yes" ]; then
    if [ -f "database/seed.sql" ]; then
        psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f database/seed.sql > /dev/null 2>&1
        echo -e "${GREEN}✓ Seed data loaded successfully${NC}"
        echo ""
        echo "Demo accounts created:"
        echo "  Superadmin: superadmin@police.gov.in / password123"
        echo "  Admin:      admin@police.gov.in / password123"
        echo "  Officer:    officer1@police.gov.in / password123"
        echo "  Dispatcher: dispatcher@police.gov.in / password123"
        echo "  Public:     public@test.com / password123"
    else
        echo -e "${RED}✗ Seed file not found: database/seed.sql${NC}"
    fi
fi
echo ""

# Update .env file
echo "Updating .env file..."
if [ -f ".env" ]; then
    echo -e "${YELLOW}Warning: .env file already exists${NC}"
    read -p "Do you want to update database credentials in .env? (yes/no): " update_env
else
    update_env="yes"
    cp .env.example .env
    echo -e "${GREEN}✓ Created .env from .env.example${NC}"
fi

if [ "$update_env" = "yes" ]; then
    # Update database credentials in .env
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s/^DB_HOST=.*/DB_HOST=$DB_HOST/" .env
        sed -i '' "s/^DB_PORT=.*/DB_PORT=$DB_PORT/" .env
        sed -i '' "s/^DB_NAME=.*/DB_NAME=$DB_NAME/" .env
        sed -i '' "s/^DB_USER=.*/DB_USER=$DB_USER/" .env
        sed -i '' "s/^DB_PASSWORD=.*/DB_PASSWORD=$DB_PASSWORD/" .env
    else
        # Linux
        sed -i "s/^DB_HOST=.*/DB_HOST=$DB_HOST/" .env
        sed -i "s/^DB_PORT=.*/DB_PORT=$DB_PORT/" .env
        sed -i "s/^DB_NAME=.*/DB_NAME=$DB_NAME/" .env
        sed -i "s/^DB_USER=.*/DB_USER=$DB_USER/" .env
        sed -i "s/^DB_PASSWORD=.*/DB_PASSWORD=$DB_PASSWORD/" .env
    fi
    echo -e "${GREEN}✓ .env file updated${NC}"
fi
echo ""

# Verify setup
echo "Verifying setup..."
TABLE_COUNT=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';")
echo -e "${GREEN}✓ Found $TABLE_COUNT tables in database${NC}"

if [ "$load_seed" = "yes" ]; then
    USER_COUNT=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -t -c "SELECT COUNT(*) FROM users;")
    CASE_COUNT=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -t -c "SELECT COUNT(*) FROM cases;")
    echo -e "${GREEN}✓ Found $USER_COUNT users and $CASE_COUNT cases${NC}"
fi
echo ""

echo "======================================"
echo -e "${GREEN}Database setup completed successfully!${NC}"
echo "======================================"
echo ""
echo "Next steps:"
echo "1. Make sure GEMINI_API_KEY is set in .env"
echo "2. Generate strong JWT secrets in .env:"
echo "   openssl rand -base64 32"
echo "3. Install dependencies: npm run install-all"
echo "4. Start the application: npm run dev"
echo ""
echo "Access the application at:"
echo "  Frontend: http://localhost:5173"
echo "  Backend:  http://localhost:3001"
echo "  API Docs: http://localhost:3001/api"
echo ""
