<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Foundation\Http\Middleware\ConvertEmptyStringsToNull;
use Illuminate\Foundation\Http\Middleware\TrimStrings as MiddlewareTrimStrings;
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;
use Illuminate\Http\Middleware\HandleCors;
use Illuminate\Http\Middleware\TrustProxies as MiddlewareTrustProxies;
use Illuminate\Session\Middleware\StartSession;
use Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {

        // 🌐 1. Middleware global de CORS (importante)
        $middleware->append(HandleCors::class);

        // 🛡️ 2. Middleware do Sanctum (para permitir frontend Angular)
        $middleware->append(EnsureFrontendRequestsAreStateful::class);

        // 🧱 3. Outros middlewares básicos opcionais
        $middleware->append(MiddlewareTrustProxies::class);
        $middleware->append(MiddlewareTrimStrings::class);
        $middleware->append(ConvertEmptyStringsToNull::class);

        // ⚙️ (Opcional) Session apenas se teu app usa autenticação web
        $middleware->append(StartSession::class);

        // 🚫 CSRF (pode manter ativo apenas para rotas web, não para API)
        // $middleware->append(VerifyCsrfToken::class);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->alias([
            'role' => \Spatie\Permission\Middleware\RoleMiddleware::class,
        ]);
    })

    ->create();
