<?php

use App\Http\Controllers\admin\CountController;
use App\Http\Controllers\admin\UserController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\admin\AuthController;
use App\Http\Controllers\admin\SizeController;
use App\Http\Controllers\admin\BrandController;
use App\Http\Controllers\admin\OrderController;
use App\Http\Controllers\admin\ProductController;
use App\Http\Controllers\front\AccountController;
use App\Http\Controllers\front\PaymentController;
use App\Http\Controllers\admin\CategoryController;
use App\Http\Controllers\admin\ShippingController;
use App\Http\Controllers\admin\TempImageController;
use App\Http\Controllers\front\OrderController as FrontOrderController;
use App\Http\Controllers\front\ProductController as FrontProductController;
use App\Http\Controllers\front\ShippingController as FrontShippingController;

// Admin and User Login
Route::post('/admin/login', [AuthController::class, 'authenticate']);
Route::post('login', [AccountController::class, 'authenticate']);

// User Register
Route::post('account/register', [AccountController::class, 'register']);

Route::get('get-latest-products', [FrontProductController::class, 'latestProducts']);
Route::get('get-featured-products', [FrontProductController::class, 'featuredProducts']);
Route::get('get-categories', [FrontProductController::class, 'getCategories']);
Route::get('get-brands', [FrontProductController::class, 'getBrands']);
Route::get('get-products', [FrontProductController::class, 'getProducts']);
Route::get('get-product/{id}', [FrontProductController::class, 'getProduct']);
Route::get('get-shipping', [FrontShippingController::class, 'getShipping']);


Route::group(['middleware' => ['auth:sanctum', 'checUserRole']], function () {
    Route::post('save-order', [FrontOrderController::class, 'saveOrder']);
    Route::get('get-order-details/{id}', [AccountController::class, 'getOrderDetails']);
    Route::get('get-orders', [AccountController::class, 'getOrders']);
    Route::put('update-profile', [AccountController::class, 'updateProfile']);
    Route::get('get-profile-details', [AccountController::class, 'getProfileDetails']);
    Route::post('/paypal/create-order', [PaymentController::class, 'createOrder'])->middleware('paypal.cors');
    Route::post('/paypal/capture', [PaymentController::class, 'capture'])->middleware('paypal.cors');
});

Route::group(['middleware' => ['auth:sanctum', 'checkAdminRole']], function () {
    Route::apiResource('categories', CategoryController::class);
    Route::apiResource('brands', BrandController::class);
    Route::apiResource('users', UserController::class);
    Route::apiResource('sizes', SizeController::class);
    Route::apiResource('orders', OrderController::class);
    Route::apiResource('products', ProductController::class);
    Route::post('save-product-image', [ProductController::class, 'saveProductImages']);
    Route::get('change-product-default-image', [ProductController::class, 'updateDefaultImage']);
    Route::delete('delete-product-image/{id}', [ProductController::class, 'deleteProductImage']);
    Route::apiResource('temp-images', TempImageController::class);
    Route::apiResource('shippings', ShippingController::class);
    Route::get('get-counts', [CountController::class, 'getCounts']);

});

