<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Session;

class SetLocale
{
    public function handle(Request $request, Closure $next)
    {
        // 1. Check for X-Locale header
        // 2. Check for Accept-Language header
        // 3. Check session
        // 4. Default to config
        $lang = $request->header('X-Locale') 
                ?? $request->header('Accept-Language') 
                ?? Session::get('locale', config('app.locale'));

        // Handle full locale strings like 'fr-FR' or 'en-US'
        $lang = substr($lang, 0, 2);
        
        if (in_array($lang, ['fr', 'en', 'ar'])) {
            App::setLocale($lang);
        } else {
            App::setLocale(config('app.locale'));
        }

        return $next($request);
    }
}
