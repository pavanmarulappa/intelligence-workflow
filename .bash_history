ssh -i "iwf.pem" ubuntu@ec2-18-237-209-235.us-west-2.compute.amazonaws.com
sudo apt update
sudo apt upgrade -y
sudo apt install -y     git     curl     unzip     nginx     mysql-server     python3     python3-pip     python3-venv     build-essential
python3 --version
mysql --version
nginx -v
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v
npm -v
sudo systemctl enable mysql
sudo systemctl start mysql
sudo systemctl status mysql
sudo mysql
mysql -u iwf_user -p iwf
ls
ls -la
unzip intelligence-workflow-main.zip 
ll
rm -rf intelligence-workflow-main.zip 
ls
cd intelligence-workflow-main/
cd ..
mv intelligence-workflow-main/ intelligence-workflow/
ll
pwd
sudo chown -R ubuntu:ubuntu /home/ubuntu/intelligence-workflow
ll
cd intelligence-workflow/
ll
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip setuptools wheel
pip install -r requirement.txt
pip list
ls
cd fastapi_app/
ll
cat .env
vi .env
deactivate 
vi .env
sudo mysql
source ../.venv/bin/activate
alembic upgrade head
ls
vi alembic.ini 
cd alembic/
ls
vi env.py 
cd ..
ls
alembic upgrade head
mysql -u iwf_user -p -h 127.0.0.1 -P 3306 iwf
ll
vi alembic.ini 
alembic upgrade head
grep -n "sqlalchemy.url" alembic.ini
grep -n "DATABASE_URL" fastapi_app/core/database.py
cd ..
grep -n "DATABASE_URL" fastapi_app/core/database.py
cd fastapi_app/core/
ls
vi database.py 
cd ../../
exit
cd intelligence-workflow/
source .venv/bin/activate
cd fastapi_app/
cd ..
python -c "from fastapi_app.core.database import engine; conn=engine.connect(); print('DATABASE CONNECTION SUCCESSFUL'); conn.close()"
mysql -u iwf_user -p -h 127.0.0.1 -P 3306 iwf
python -c "from fastapi_app.core.database import engine; conn=engine.connect(); print('DATABASE CONNECTION SUCCESSFUL'); conn.close()"
grep -n "DATABASE_URL" fastapi_app/core/database.py
grep -n "mysql+pymysql" fastapi_app/core/database.py
vi fastapi_app/core/database.py
grep -n "DATABASE_URL" ~/intelligence-workflow/fastapi_app/core/database.py
python -c "from fastapi_app.core.database import engine; conn=engine.connect(); print('DATABASE CONNECTION SUCCESSFUL'); conn.close()"
alembic upgrade head
cd fastapi_app/
alembic upgrade head
sed -n '1,220p' alembic/versions/dffe81efd4fd_initial.py
ls -lah alembic/versions/
mysql -u iwf_user -p -h 127.0.0.1 -P 3306 iwf
sed -n '1,300p' alembic/versions/02bce6d5c39b_added_some_tables.py
grep -nE "revision|down_revision" alembic/versions/*.py
mkdir -p alembic/old_versions
cp alembic/versions/*.py alembic/old_versions/
ls -lah alembic/old_versions/
sed -n '1,140p' alembic/env.py
find models -maxdepth 2 -type f -name "*.py" -print
grep -RIn "class .*Base\|class .*Model\|Base.metadata" models --include="*.py"
grep -RIn "from fastapi_app.models\|import fastapi_app.models" models --include="*.py"
rm alembic/versions/*.py
ls -lah alembic/versions/
vi alembic/env.py 
nano alembic/env.py 
cat alembic/env.py 
python -c "from alembic import context"
python -c "from fastapi_app.core.database import Base; import fastapi_app.models.user, fastapi_app.models.project, fastapi_app.models.user_product, fastapi_app.models.role_master, fastapi_app.models.login_history, fastapi_app.models.ticket_history, fastapi_app.models.team, fastapi_app.models.workflow_execution_log, fastapi_app.models.otp, fastapi_app.models.module, fastapi_app.models.workflow, fastapi_app.models.ticket, fastapi_app.models.team_member, fastapi_app.models.user_activity_log, fastapi_app.models.admin_notification, fastapi_app.models.ai_insights, fastapi_app.models.project_team, fastapi_app.models.department, fastapi_app.models.role_permission, fastapi_app.models.orchestration, fastapi_app.models.user_notification, fastapi_app.models.product; print('\\n'.join(Base.metadata.tables.keys()))"
cd ..
python -c "from fastapi_app.core.database import Base; import fastapi_app.models.user, fastapi_app.models.project, fastapi_app.models.user_product, fastapi_app.models.role_master, fastapi_app.models.login_history, fastapi_app.models.ticket_history, fastapi_app.models.team, fastapi_app.models.workflow_execution_log, fastapi_app.models.otp, fastapi_app.models.module, fastapi_app.models.workflow, fastapi_app.models.ticket, fastapi_app.models.team_member, fastapi_app.models.user_activity_log, fastapi_app.models.admin_notification, fastapi_app.models.ai_insights, fastapi_app.models.project_team, fastapi_app.models.department, fastapi_app.models.role_permission, fastapi_app.models.orchestration, fastapi_app.models.user_notification, fastapi_app.models.product; print('\\n'.join(Base.metadata.tables.keys()))"
cd fastapi_app/
alembic revision --autogenerate -m "initial schema"
ls -lah alembic/versions/
cat alembic/versions/501790ad0a05_initial_schema.py 
grep -nE "drop_table|drop_index|drop_column|create_table|create_index|add_column" alembic/versions/*.py
cp alembic/versions/501790ad0a05_initial_schema.py    alembic/versions/501790ad0a05_initial_schema.py.backup
ls -lh alembic/versions/
nano alembic/versions/501790ad0a05_initial_schema.py
grep -n "ForeignKeyConstraint" alembic/versions/501790ad0a05_initial_schema.py
deactivate 
exit
curl http://127.0.0.1:8000/
curl http://127.0.0.1:8000/docs
curl -I http://127.0.0.1:8000/docs
curl http://127.0.0.1:8000/
exit
cd intelligence-workflow/
source .venv/bin/activate
cd fastapi_app/
alembic heads
alembic history
alembic upgrade head
mysql -u iwf_user -p -h 127.0.0.1 -P 3306 iwf
cd ..
find fastapi_app -maxdepth 2 -type f -name "*.py" -print
grep -RIn "FastAPI(" fastapi_app --include="*.py"
grep -RIn "app = " fastapi_app --include="*.py"
which gunicorn
pip install gunicorn
which gunicorn
gunicorn --version
find ~/intelligence-workflow -maxdepth 2     \( -name "requirements*.txt" -o -name "pyproject.toml" -o -name "Pipfile" \)     -print
grep -RIn "FastAPI(" fastapi_app --include="*.py"
which gunicorn
gunicorn --version
cd ..
find ~/intelligence-workflow -maxdepth 2     \( -name "requirements*.txt" -o -name "pyproject.toml" -o -name "Pipfile" \)     -print
cd intelligence-workflow/
find ~/intelligence-workflow -maxdepth 2     \( -name "requirements*.txt" -o -name "pyproject.toml" -o -name "Pipfile" \)     -print
python -m uvicorn fastapi_app.main:app --host 127.0.0.1 --port 8000
pip install pyotp
python -m uvicorn fastapi_app.main:app --host 127.0.0.1 --port 8000
pip qrcode
pip install qrcode
python -m uvicorn fastapi_app.main:app --host 127.0.0.1 --port 8000
pip list
python -m uvicorn fastapi_app.main:app --host 127.0.0.1 --port 8000
gunicorn fastapi_app.main:app     --worker-class uvicorn.workers.UvicornWorker     --workers 3     --bind 127.0.0.1:8000     --access-logfile -     --error-logfile -
sudo nano /etc/systemd/system/iwf-backend.service
sudo systemctl daemon-reload
sudo systemctl enable iwf-backend
sudo systemctl start iwf-backend
sudo systemctl status iwf-backend
sudo journalctl -u iwf-backend -f
curl -I http://127.0.0.1:8000/docs
sudo ss -lntp | grep 8000
cd ~/intelligence-workflow
ls -lah FrontendUserFlow
ls -lah FrontendAdminFlow
ls -lah FrontendUserFlow/package.json
ls -lah FrontendAdminFlow/package.json
cd FrontendUserFlow/
ls -la .env*
cat .env.production
grep -RInE "localhost:8000|127.0.0.1:8000" ~/intelligence-workflow/FrontendUserFlow/src
vi .env.production 
vi .env.development 
cd ..
grep -RInE "StaticFiles|mount\(|profile_picture|download" fastapi_app --include="*.py"
grep -RInE "include_router|prefix=" fastapi_app --include="*.py"
grep -nE "tickets|static|uploads|media|download" fastapi_app/main.py
cd FrontendUserFlow/
nano src/components/Topbar.jsx
ls
cd src
ls
cd pages/
ls
cd dashboard/
ls
vi Settings/ProfileSettings.jsx 
cd ../../..
nano src/pages/dashboard/ViewProfile.jsx
cd src/pages/
ls
cd dashboard/
ls
ls Settings/
ls Dashboard/
ls MyTickets/
nano MyTickets/TicketDetails.jsx 
ls
ls Dashboard/
ls MyTickets/
ls NewTicket/
ls Notification/
ls Settings/
cd ..
ls
cd authencation/
ls
cd ../dashboard/AssignedToMe/
ls
nano TaskDetails.jsx 
cd ../MyTickets/
ls
nano MyTickets.jsx 
grep -RInE "localhost:8000|127.0.0.1:8000" ~/intelligence-workflow/FrontendUserFlow/src
ls
nano TicketDetails.jsx 
cd ../../../
cd ../../
sudo apt update
sudo apt install -y nginx
nginx -v
sudo systemctl enable nginx
sudo systemctl start nginx
sudo nano /etc/nginx/sites-available/intelligence-workflow
sudo rm -f /etc/nginx/sites-enabled/default
sudo ln -s /etc/nginx/sites-available/intelligence-workflow     /etc/nginx/sites-enabled/intelligence-workflow
ls -lah /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
sudo systemctl status nginx
curl -I http://127.0.0.1
curl -I http://127.0.0.1/api/docs
curl -I http://127.0.0.1:8000/docs
sudo tail -30 /var/log/nginx/error.log
namei -l /home/ubuntu/intelligence-workflow/FrontendUserFlow/dist/index.html
ls -ld /home/ubuntu
ls -ld /home/ubuntu/intelligence-workflow
ls -ld /home/ubuntu/intelligence-workflow/FrontendUserFlow
ls -ld /home/ubuntu/intelligence-workflow/FrontendUserFlow/dist
sudo mkdir -p /var/www/intelligence-workflow/user
sudo mkdir -p /var/www/intelligence-workflow/admin
ls -lah ~/intelligence-workflow/FrontendUserFlow/dist
cd ~/intelligence-workflow/FrontendUserFlow
npm ci
npm run build
sudo rm -rf /var/www/intelligence-workflow/user/*
sudo cp -r ~/intelligence-workflow/FrontendUserFlow/dist/*     /var/www/intelligence-workflow/user/
sudo chown -R www-data:www-data /var/www/intelligence-workflow/user
sudo find /var/www/intelligence-workflow/user -type d -exec chmod 755 {} \;
sudo find /var/www/intelligence-workflow/user -type f -exec chmod 644 {} \;
sudo rm -rf /var/www/intelligence-workflow/admin/*
cd ../FrontendAdminFlow/
npm ci
npm run build
cd src
ls
vi App.jsx 
cd ..
npm run build
cd src
vi App.jsx 
cd components/
ls
mv Toast.jsx toast.jsx
ls
cd ..
npm run build
exit
cd intelligence-workflow/FrontendAdminFlow/
npm run build
vi src/pages/authencation/AdminLogin.jsx 
ls
cd src/
ls
cd components/
ls
cd ../../
vi src/pages/authencation/AdminLogin.jsx
vi src/pages/Dashboard/Notifications.jsx
vi src/pages/Dashboard/Newworkflow.jsx
vi src/pages/Dashboard/AiInsights.jsx
vi src/pages/Dashboard/AdminProfile.jsx
npm run build
vi src/pages/Dashboard/Usermanagement.jsx
vi src/pages/Dashboard/Topbar.jsx
npm run build
sudo cp -r ~/intelligence-workflow/FrontendAdminFlow/dist/*     /var/www/intelligence-workflow/admin/
sudo chown -R www-data:www-data /var/www/intelligence-workflow/admin
sudo find /var/www/intelligence-workflow/admin -type d -exec chmod 755 {} \;
sudo find /var/www/intelligence-workflow/admin -type f -exec chmod 644 {} \;
sudo nano /etc/nginx/sites-available/intelligence-workflow
sudo nginx -t
sudo systemctl reload nginx
curl -I http://127.0.0.1/
curl -I http://127.0.0.1/api/docs
find dist -maxdepth 2 -type f -printf '%p\n'
cat dist/index.html
cat vite.config.js 2>/dev/null || cat vite.config.ts 2>/dev/null || echo "No vite config found"
sudo cat /etc/nginx/sites-available/intelligence-workflow
echo "===== index.html ====="
sed -n '1,100p' dist/index.html
echo
echo "===== vite config ====="
cat vite.config.js 2>/dev/null || cat vite.config.ts 2>/dev/null
cd ~/intelligence-workflow/FrontendAdminFlow
ls -lah dist/index.html
wc -c dist/index.html
find dist -maxdepth 2 -type f -printf '%s %p\n'
cat dist/index.html
ls
vi vite.config.js 
rm -rf dist
npm run build
sudo rm -rf /var/www/intelligence-workflow/admin/*
sudo cp -r dist/* /var/www/intelligence-workflow/admin/
sudo chown -R www-data:www-data /var/www/intelligence-workflow/admin
sudo find /var/www/intelligence-workflow/admin     -type d -exec chmod 755 {} \;
sudo find /var/www/intelligence-workflow/admin     -type f -exec chmod 644 {} \;
sudo nano /etc/nginx/sites-available/intelligence-workflow
sudo nginx -t
sudo systemctl reload nginx
cd ..
exit
