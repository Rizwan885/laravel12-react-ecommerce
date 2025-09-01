<?php

namespace App\Http\Controllers\admin;

use App\Models\User;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class CountController extends Controller
{
  /**
   * function to get counts for users, orders and  products
   */
  public function getCounts()
  {

    $users = User::where('role', '!=', 'admin')->count();
    $products = Product::count();
    $orders = Order::count();

    return response()->json([
      'status' => 200,
      'data' => [
        'users' => $users,
        'products' => $products,
        'orders' => $orders
      ]
    ], 200);
  }
}
