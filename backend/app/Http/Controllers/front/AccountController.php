<?php

namespace App\Http\Controllers\front;

use Exception;
use App\Models\User;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AccountController extends Controller
{
    public function register(Request $request)
    {
        try {
            $rules = [
                'name' => 'required',
                'email' => 'required|email|unique:users',
                'password' => 'required',
                'address' => 'required|max:200',
                'city' => 'required|max:100',
                'state' => 'required|max:100',
                'zip' => 'required|max:100',
                'mobile' => 'required|max:100',
            ];
            $validator = Validator::make($request->all(), $rules);

            if ($validator->fails()) {
                return response()->json(['status' => 400, 'errors' => $validator->errors()], 400);
            }

            $user = new User();
            $user->name = $request->name;
            $user->email = $request->email;
            $user->password = Hash::make($request->password);
            $user->role = "customer";
            $user->city = $request->city;
            $user->state = $request->state;
            $user->zip = $request->zip;
            $user->mobile = $request->mobile;
            $user->address = $request->address;
            $user->save();

            return response()->json([
                'status' => 200,
                'message' => "You have registered Successfully"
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

    public function authenticate(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required'
        ]);
        if ($validator->fails()) {
            return response()->json(['status' => 400, 'errors' => $validator->errors()], 400);
        }

        if (Auth::attempt(['email' => $request->email, 'password' => $request->password])) {
            $user = User::find(Auth::user()->id);
            if ($user->role == 'customer') {
                $token = $user->createToken('token')->plainTextToken;
                return response()->json([
                    'status' => 200,
                    'token' => $token,
                    'id' => $user->id,
                    'name' => $user->name,
                    'message'=> "Login Successfull"
                ], 200);

            } else {
                return response()->json(['status' => 401, 'message' => 'You are not authorize to access this panel.'], 401);

            }

        } else {

            return response()->json(['status' => 401, 'message' => 'Invalid Credentials'], 401);
        }

    }

    public function getOrderDetails($id, Request $request)
    {
        $order = Order::where([
            'user_id' => $request->user()->id,
            'id' => $id
        ])->with('items', 'items.product')->first();

        if ($order == null) {
            return response()->json([
                'status' => 404,
                'message' => 'Order nor found.',
                'data' => []
            ], 404);
        } else {
            return response()->json([
                'status' => 200,
                'data' => $order
            ], 200);
        }
    }

    // Send Orders to My Account
    // public function getOrders(Request $request)
    // {
    //     $orders=Order::where('user_id',$request->user()->id)->get();

    //      return response()->json([
    //         'status'=>200,
    //          'data'=> $orders
    //     ],200);
    // }

    public function getOrders(Request $request)
    {
        $orders = Order::where('user_id', $request->user()->id)
            ->orderBy('id', 'desc')
            ->paginate(10); // 10 orders per page

        return response()->json([
            'status' => 200,
            'data' => $orders->items(),
            'meta' => [
                'current_page' => $orders->currentPage(),
                'last_page' => $orders->lastPage(),
                'per_page' => $orders->perPage(),
                'total' => $orders->total(),
            ],
        ]);
    }


    // Update Profile 

    public function updateProfile(Request $request)
    {
        $user = User::find($request->user()->id);
        if ($user == null) {
            return response()->json([
                'status' => 404,
                'message' => 'user not found.',
                'data' => []
            ], 404);
        }
        $rules = [
            'name' => 'required',
            'email' => 'required|email|unique:users,email,' . $request->user()->id . ' ,id',
            'address' => 'required|max:200',
            'city' => 'required|max:100',
            'state' => 'required|max:100',
            'zip' => 'required|max:100',
            'mobile' => 'required|max:100',
        ];
        $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return response()->json(['status' => 400, 'errors' => $validator->errors()], 400);
        }

        $user->name = $request->name;
        $user->email = $request->email;
        $user->city = $request->city;
        $user->state = $request->state;
        $user->zip = $request->zip;
        $user->mobile = $request->mobile;
        $user->address = $request->address;
        $user->save();

        return response()->json([
            'status' => 200,
            'message' => 'Profile updated successfully.',
            'data' => $user
        ], 200);
    }

    //Get Account Details

    public function getProfileDetails(Request $request)
    {
        $user = User::find($request->user()->id);

        if ($user == null) {
            return response()->json([
                'status' => 404,
                'message' => 'user not found.',
                'data' => []
            ], 404);

        } else {
            return response()->json([
                'status' => 200,
                'data' => $user
            ], 200);
        }

    }




}
