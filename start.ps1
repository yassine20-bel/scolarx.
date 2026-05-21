# Script de lancement automatique pour ScolarX

Write-Host "--- REPARATION ET LANCEMENT DE SCOLARX ---" -ForegroundColor Cyan

# 1. Nettoyage du Backend
Write-Host "[1/3] Nettoyage du cache Laravel..." -ForegroundColor Yellow
cd backend_1
php artisan config:clear
php artisan route:clear
php artisan cache:clear

# 2. Verification de la base de données
Write-Host "[2/3] Verification de la base de données (Seed)..." -ForegroundColor Yellow
# On s'assure qu'au moins l'admin existe
php artisan tinker --execute="App\Models\User::updateOrCreate(['email' => 'admin@ofppt.ma'], ['password' => Hash::make('password'), 'role' => 'admin', 'name' => 'Admin Système', 'username' => 'admin_ofppt'])"

# 3. Lancement des serveurs
Write-Host "[3/3] Lancement des serveurs (Backend: 8000, Frontend: 5173)..." -ForegroundColor Yellow
Write-Host "IMPORTANT: Gardez cette fenêtre ouverte. Utilisez http://localhost:5173" -ForegroundColor Green

cd ..
npx concurrently "php backend_1/artisan serve" "cd mon-projet-frontend && npm run dev"
