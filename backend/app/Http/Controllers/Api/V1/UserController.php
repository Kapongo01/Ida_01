<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\Facades\Image;

class UserController extends Controller
{
    //
    public function index()
    {
        try {
            $users = User::with('roles')->get()->map(function ($user) {
                $userData = $user->toArray();
                // Adiciona o role como campo simples para cada usuário
                $userData['role'] = $user->roles->isNotEmpty() ? $user->roles->first()->name : 'user';

                return $userData;
            });

            return response()->json($users);
        } catch (\Throwable $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ], 500);
        }
    }

    // UserController.php - CORRIGIDO
    // UserController.php - COM MAIS LOGS PARA DEBUG
    // UserController.php - MÉTODO STORE ATUALIZADO
    public function store(Request $request)
    {
        try {
            $data = $request->validate([
                'name' => 'required|string|max:255',
                'email' => 'required|email|unique:users',
                'password' => 'required|min:6',
                'role' => 'nullable|string|exists:roles,name',
                'avatar' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048', // ✅ AGORA É IMAGE
            ]);

            // ✅ PROCESSAR UPLOAD DO AVATAR
            if ($request->hasFile('avatar') && $request->file('avatar')->isValid()) {
                $avatarFile = $request->file('avatar');

                // Gerar nome único para o arquivo
                $avatarName = 'avatar_'.time().'_'.uniqid().'.'.$avatarFile->getClientOriginalExtension();

                // Salvar arquivo na pasta public/avatars
                $avatarFile->move(public_path('avatars'), $avatarName);

                $data['avatar'] = $avatarName; // Salvar apenas o nome no banco
            } else {
                $data['avatar'] = 'default.png'; // Avatar padrão
            }

            $data['password'] = Hash::make($data['password']);
            $user = User::create($data);

            if (isset($data['role'])) {
                $user->assignRole($data['role']);
            }

            return response()->json([
                'message' => 'User created successfully',
                'user' => $user,
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['errors' => $e->errors()], 422);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Erro interno do servidor: '.$e->getMessage()], 500);
        }
    }

    // UserController.php - MÉTODO UPDATE ATUALIZADO
    // UserController.php - MÉTODO UPDATE CORRIGIDO
    public function update(Request $request, $id)
    {
        try {
            $user = User::findOrFail($id);

            $data = $request->validate([
                'name' => 'required|string|max:255', // ✅ Mude sometimes para required
                'email' => 'required|email|unique:users,email,'.$id, // ✅ Mude sometimes para required
                'password' => 'nullable|min:6', // ✅ Mude sometimes para nullable
                'role' => 'nullable|string|exists:roles,name',
                'avatar' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            ]);

            // ✅ PROCESSAR UPLOAD DO AVATAR (UPDATE)
            if ($request->hasFile('avatar') && $request->file('avatar')->isValid()) {
                $avatarFile = $request->file('avatar');

                // Gerar nome único para o arquivo
                $avatarName = 'avatar_'.time().'_'.uniqid().'.'.$avatarFile->getClientOriginalExtension();

                // Salvar arquivo na pasta public/avatars
                $avatarFile->move(public_path('avatars'), $avatarName);

                // ❌ Excluir avatar antigo se não for o default
                if ($user->avatar && $user->avatar !== 'default.png') {
                    $oldAvatarPath = public_path('avatars/'.$user->avatar);
                    if (file_exists($oldAvatarPath)) {
                        unlink($oldAvatarPath);
                    }
                }

                $data['avatar'] = $avatarName;
            }

            // ✅ Atualizar password apenas se foi enviado E não estiver vazio
            if (isset($data['password']) && ! empty($data['password'])) {
                $data['password'] = Hash::make($data['password']);
            } else {
                unset($data['password']); // Remove completamente do array
            }

            $user->update($data);

            if (isset($data['role'])) {
                $user->syncRoles([$data['role']]);
            }

            return response()->json([
                'message' => 'User updated successfully',
                'user' => $user,
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['errors' => $e->errors()], 422);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Erro interno do servidor: '.$e->getMessage()], 500);
        }
    }

    public function show(User $user)
    {
        try {
            // Carrega os roles e formata a resposta
            $user->load('roles');

            // Adiciona o primeiro role como campo simples para facilitar no frontend
            $userData = $user->toArray();
            $userData['role'] = $user->roles->isNotEmpty() ? $user->roles->first()->name : null;

            return response()->json($userData);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Erro ao carregar usuário: '.$e->getMessage(),
            ], 500);
        }
    }

    public function destroy(User $user)
    {
        if ($user->avatar) {
            Storage::disk('public')->delete($user->avatar);
        }
        $user->delete();

        return response()->json(['message' => 'User deleted successfully']);
    }

    public function profile(Request $request)
    {
        return response()->json($request->user());
    }
}
