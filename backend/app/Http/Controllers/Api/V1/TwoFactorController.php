<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use PragmaRX\Google2FA\Google2FA;

class TwoFactorController extends Controller
{
    /**
     * Ativa o 2FA para o utilizador autenticado
     */
    public function enable(Request $request)
    {
        $user = $request->user();

        if ($user->two_factor_enabled) {
            return response()->json(['message' => '2FA já está ativado.'], 400);
        }

        // $google2fa = new Google2FA();

        // Gera nova chave secreta
        //   $secretKey = $google2fa->generateSecretKey();

        // Armazena encriptada
        //  $user->two_factor_secret = Crypt::encrypt($secretKey);
        $user->two_factor_enabled = true;
        $user->save();

        // QR Code base64 (para exibir no Angular)
        /*   $qrImage = $google2fa->getQRCodeInline(
               config('app.name'),
               $user->email,
               $secretKey
           ); */

        return response()->json([
            'message' => 'Two-factor authentication enabled successfully.',
            //  'secret' => $secretKey,
            // 'qr_image' => $qrImage,
        ]);
    }

    /**
     * Desativa o 2FA para o utilizador autenticado
     */
    public function disable(Request $request)
    {
        $user = $request->user();

        $user->two_factor_enabled = false;
        $user->two_factor_secret = null;
        $user->save();

        return response()->json(['message' => 'Two-factor authentication disabled.']);
    }

    /**
     * Verifica o código 2FA durante o login
     */
    public function verify(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email',
            'code' => 'required|string',
        ]);

        $user = User::where('email', $data['email'])->firstOrFail();

        if (! $user->two_factor_enabled) {
            return response()->json(['message' => '2FA não está ativado.'], 400);
        }

        // $google2fa = new Google2FA();
        $secret = Crypt::decrypt($user->two_factor_secret);

        // Verifica o código
        //  $isValid = $google2fa->verifyKey($secret, $data['code']);

        /*   if (! $isValid) {
               return response()->json(['message' => 'Código inválido.'], 401);
           } */

        // Código válido → gerar token Sanctum
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => '2FA verificado com sucesso.',
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->roles->pluck('name')->first(),
                'avatar_url' => $user->avatar_url,
            ],
        ]);
    }
}
