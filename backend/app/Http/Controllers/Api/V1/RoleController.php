<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Spatie\Permission\Models\Role; // 👈 Use este import se for Spatie

class RoleController extends Controller
{
    public function index()
    {
        try {
            $roles = Role::all()->map(function ($role) {
                return [
                    'id' => $role->id,
                    'name' => $role->name,
                    'description' => $this->getRoleDescription($role->name),
                    'guard_name' => $role->guard_name,
                ];
            });

            return response()->json($roles);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Erro ao carregar roles: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Retorna descrição amigável para os roles
     */
    private function getRoleDescription($roleName)
    {
        $descriptions = [
            'admin' => 'Administrador',
            'user' => 'Usuário',
            'super_admin' => 'Super Administrador',
            'manager' => 'Gerente',
            'client' => 'Cliente',
        ];

        return $descriptions[$roleName] ?? ucfirst(str_replace('_', ' ', $roleName));
    }
}
