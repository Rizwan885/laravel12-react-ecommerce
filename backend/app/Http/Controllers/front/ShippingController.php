<?php

namespace App\Http\Controllers\front;

use Illuminate\Http\Request;
use App\Models\ShippingCharge;
use App\Http\Controllers\Controller;

class ShippingController extends Controller
{
    public function getShipping()
    {
        $shipping = ShippingCharge::first();

        return response()->json([
            'status' => 200,
            'data' => $shipping
        ], 200);

    }
}
