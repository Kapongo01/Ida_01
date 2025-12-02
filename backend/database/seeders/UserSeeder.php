<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run()
    {
        $admin = User::firstOrCreate(
            ['email' => 'manuel.dala@multitel.co.ao'],
            [
                'name' => 'Manuel Dala',
                'password' => Hash::make('manuel.dala@multitel.co.ao'),
                'avatar' => 'default.png',
            ]
        );

        if (! $admin->hasRole('admin')) {
            $admin->assignRole('admin');
        }
    }
}
