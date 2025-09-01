<?php

namespace App\Http\Controllers\admin;

use Exception;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Validator;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        // Get paginated users, 10 per page (you can change the number)
        $users = User::where('role', '<>', 'admin')->orderBy('created_at', 'DESC')->paginate(10);

        // Return JSON with status, data, and pagination meta
        return response()->json([
            'status' => 200,
            'data' => $users->items(),          // array of current page data
            'meta' => [
                'current_page' => $users->currentPage(),
                'last_page' => $users->lastPage(),
                'per_page' => $users->perPage(),
                'total' => $users->total(),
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
            $user = User::findOrFail($id);

            return response()->json([
                'status' => 200,
                'data' => $user,
            ]);
        } catch (Exception $e) {
            Log::error('User not found error: ' . $e->getMessage());

            return response()->json([
                'status' => 404,
                'message' => 'User not found.',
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
                'name' => 'required',
                'email' => 'required|email|unique:users,email,' . $id,
                'address' => 'required|max:200',
                'city' => 'required|max:100',
                'state' => 'required|max:100',
                'zip' => 'required|max:100',
                'mobile' => 'required|max:100',
            ]);

            if ($validator->fails()) {
                return response()->json(['status' => 400, 'errors' => $validator->errors()], 400);
            }
            $user = User::find($id);
            if (!$user) {
                return response()->json([
                    'status' => 404,
                    'message' => 'User not found.',
                    'data' => [],
                ], 404);
            }


            $user->name = $request->name;
            $user->email = $request->email;
            $user->city = $request->city;
            $user->state = $request->state;
            $user->zip = $request->zip;
            $user->mobile = $request->mobile;
            $user->address = $request->address;
            $user->save();

            return response()->json(['status' => 200, 'message' => "User Updated Successfully", 'data' => $user], 200);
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
            $user = User::with('orders')->find($id);

            if (!$user) {
                return response()->json([
                    'status' => 404,
                    'message' => 'User not found.',
                ], 404);
            }

            // Only check if user actually has orders
            if ($user->orders()->exists()) {
                $hasBlockingOrders = $user->orders()
                    ->where(function ($q) {
                        $q->where('status', 'pending')
                            ->orWhere('payment_status', 'not_paid');
                    })
                    ->exists();

                if ($hasBlockingOrders) {
                    return response()->json([
                        'status' => 400,
                        'message' => 'User has pending or unpaid orders.',
                    ], 400);
                }
            }

            $user->delete();

            return response()->json([
                'status' => 200,
                'message' => "User Deleted Successfully"
            ], 200);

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

