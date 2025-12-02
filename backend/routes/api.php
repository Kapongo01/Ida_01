<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\RoleController;
use App\Http\Controllers\Api\V1\TwoFactorController;
use App\Http\Controllers\Api\V1\UserController;
use Illuminate\Support\Facades\Route;

// ✅ CORRIGIDO: Adicionar 'api/' no prefixo
Route::prefix('api/v1')->group(function () {
    // Autenticação geral
    Route::post('/users', [UserController::class, 'store']); // CRIAR users
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/2fa/verify', [TwoFactorController::class, 'verify']);

    // Verificar se api está funcionando
    Route::get('/health', function () {
        return response()->json([
            'status' => 'ok',
            'timestamp' => now(),
            'service' => 'API',
        ]);
    });

    // Rotas protegidas por token
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/profile', [UserController::class, 'profile']);
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::post('/2fa/enable', [TwoFactorController::class, 'enable']);
        Route::post('/2fa/disable', [TwoFactorController::class, 'disable']);

        // Apenas admin
        Route::middleware('role:admin')->group(function () {
            Route::get('/roles', [RoleController::class, 'index']);
            Route::get('/users', [UserController::class, 'index']); // LISTAR
            Route::get('/users/{user}', [UserController::class, 'show']);
            Route::put('/users/{user}', [UserController::class, 'update']); // ATUALIZAR
            Route::delete('/users/{user}', [UserController::class, 'destroy']); // EXCLUIR
        });
    });
});
