<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response(' THE API IS SET NOW ', 200)
        ->header('Content-Type', 'text/plain');
});
