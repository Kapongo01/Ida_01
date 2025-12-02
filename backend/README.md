# Instalar dependências
composer install

# Criar o arquivo .env
cp .env.example .env

# Gerar a chave da aplicação
php artisan key:generate

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=laravel_base
DB_USERNAME=root
DB_PASSWORD=


php artisan migrate --seed

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class RoleSeeder extends Seeder
{
    public function run()
    {
        $adminRole = Role::firstOrCreate(['name' => 'admin']);
        $userRole = Role::firstOrCreate(['name' => 'user']);

        $admin = User::firstOrCreate(
            ['email' => 'admin@base.com'],
            [
                'name' => 'Administrador Base',
                'password' => Hash::make('password'),
            ]
        );
        $admin->assignRole($adminRole);
    }
}


php artisan serve

http://127.0.0.1:8000


| Método                | Rota                  | Descrição                     |
| --------------------- | --------------------- | ----------------------------- |
| `POST`                | `/api/v1/register`    | Regista novo utilizador       |
| `POST`                | `/api/v1/login`       | Login (retorna token Sanctum) |
| `POST`                | `/api/v1/logout`      | Logout                        |
| `GET`                 | `/api/v1/profile`     | Perfil do utilizador logado   |
| `POST`                | `/api/v1/2fa/enable`  | Ativar 2FA                    |
| `POST`                | `/api/v1/2fa/disable` | Desativar 2FA                 |
| `POST`                | `/api/v1/2fa/verify`  | Verificar código 2FA (login)  |
| `GET/POST/PUT/DELETE` | `/api/v1/users`       | CRUD (apenas admin)           |
