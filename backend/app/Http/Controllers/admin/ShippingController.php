<?php

namespace App\Http\Controllers\admin;

use Exception;
use Illuminate\Http\Request;
use App\Models\ShippingCharge;
use Illuminate\Support\Facades\Log;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Validator;

class ShippingController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $shipping = ShippingCharge::first();

        return response()->json([
            'status' => 200,
            'data' => $shipping
        ], 200);

    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'shipping_charge' => 'required|numeric',
            ]);

            if ($validator->fails()) {
                return response()->json(['status' => 400, 'errors' => $validator->errors()], 400);
            }
            $shipping_charge = ShippingCharge::find(1);
            if ($shipping_charge == null) {
                $model = new ShippingCharge();
                $model->shipping_charge = $request->shipping_charge;
                $model->save();
            } else {
                $shipping_charge->shipping_charge = $request->shipping_charge;
                $shipping_charge->save();
            }



            return response()->json(['status' => 200, 'message' => "Shipping Charge Saved Successfully", 'data' => $shipping_charge], 200);
        } catch (Exception $e) {
            Log::error('Something went wrong: ' . $e->getMessage());
            return response()->json([
                'status' => 500,
                'message' => 'Something went wrong.',
                'data' => [],
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {

    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
