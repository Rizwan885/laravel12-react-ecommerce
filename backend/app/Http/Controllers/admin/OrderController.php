<?php

namespace App\Http\Controllers\admin;

use Exception;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Validator;

class OrderController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $orders = Order::orderBy('created_at', 'DESC')->paginate(10);
        return response()->json([
            'status' => 200,
            'data' => $orders->items(),
            'meta' => [
                'current_page' => $orders->currentPage(),
                'last_page' => $orders->lastPage(),
                'per_page' => $orders->perPage(),
                'total' => $orders->total(),
            ],
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        try {
            $order = Order::with('items', 'items.product')->findOrFail($id);

            return response()->json([
                'status' => 200,
                'data' => $order,
            ], 200);
        } catch (Exception $e) {
            Log::error('Order not found error: ' . $e->getMessage());

            return response()->json([
                'status' => 404,
                'message' => 'Order not found.',
                'data' => [],
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        try {
            $validator = Validator::make($request->all(), [
                'status' => 'required',
                'payment_status' => 'required'
            ]);

            if ($validator->fails()) {
                return response()->json(['status' => 400, 'errors' => $validator->errors()], 400);
            }
            $order = Order::find($id);
            if (!$order) {
                return response()->json([
                    'status' => 404,
                    'message' => 'Order not found.',
                    'data' => [],
                ], 404);
            }


            $order->status = $request->status;
            $order->payment_status = $request->payment_status;
            $order->save();
            return response()->json(['status' => 200, 'message' => "Order Updated Successfully", 'data' => $order], 200);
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
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $order = Order::find($id);
            if (!$order) {
                return response()->json([
                    'status' => 404,
                    'message' => 'Order not found.',
                    'data' => [],
                ], 404);
            }

            if ($order->order_status != 'Delivered') {
                return response()->json(['status' => 400, 'message' => "Order is not delivered yet"], 400);
            }

            $order->delete();
            return response()->json(['status' => 200, 'message' => "Order Deleted Successfully"], 200);
        } catch (Exception $e) {
            Log::error('Something went wrong: ' . $e->getMessage());
            return response()->json([
                'status' => 500,
                'message' => 'Something went wrong.',
                'data' => [],
            ], 500);
        }
    }
}
