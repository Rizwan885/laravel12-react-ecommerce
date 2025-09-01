<?php

namespace App\Http\Controllers\admin;

use Exception;
use App\Models\Product;
use App\Models\TempImage;
use App\Models\ProductSize;
use App\Models\ProductImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\File;
use Intervention\Image\ImageManager;
use Illuminate\Support\Facades\Validator;
use Intervention\Image\Drivers\Imagick\Driver;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    // public function index()
    // {
    //     $products = Product::orderBy('created_at', 'DESC')
    //         ->with(['product_images', 'product_sizes'])
    //         ->paginate(10);
    //     return response()->json([
    //         'status' => 200,
    //         'data' => $products,
    //     ], 200);
    // }

    public function index()
    {
        $products = Product::orderBy('created_at', 'DESC')
            ->with(['product_images', 'product_sizes'])
            ->paginate(10);

        return response()->json([
            'status' => 200,
            'data' => $products->items(),  // array of current page data
            'meta' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
            ],
        ], 200);
    }


    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'title' => 'required',
                'category' => 'required|integer',
                'price' => 'required|numeric',
                'sku' => 'required|unique:products,sku',
                'is_featured' => 'required',
                'status' => 'required',
            ]);

            if ($validator->fails()) {
                return response()->json(['status' => 400, 'errors' => $validator->errors()], 400);
            }
            $existingProduct = Product::where('title', 'like', '%' . $request->title . '%')->orWhere('sku', 'like', '%' . $request->sku . '%')->exists();
            if ($existingProduct) {
                return response()->json(['status' => 400, 'message' => 'Product already exists.'], 400);
            }
            $product = new Product();

            $product->title = $request->title;
            $product->price = $request->price;
            $product->compare_price = $request->compare_price;
            $product->category_id = $request->category;
            $product->brand_id = $request->brand;
            $product->sku = $request->sku;
            $product->qty = $request->qty;
            $product->description = $request->description;
            $product->short_description = $request->short_description;
            $product->status = $request->status;
            $product->is_featured = $request->is_featured;
            $product->save();

            if (!empty($request->sizes)) {
                ProductSize::where('product_id', $product->id)->delete();
                foreach ($request->sizes as $sizeId) {
                    $productSize = new ProductSize();
                    $productSize->product_id = $product->id;
                    $productSize->size_id = $sizeId;
                    $productSize->save();
                }
            }

            // Save product gallery

            if (!empty($request->gallery)) {
                foreach ($request->gallery as $key => $tempImageId) {
                    $tempImage = TempImage::find($tempImageId);

                    //Large Thumbnail
                    $extArray = explode('.', $tempImage->name);
                    $ext = end($extArray);
                    $imageName = $product->id . '-' . time() . '.' . $ext;
                    $manager = new ImageManager(new Driver());
                    $img = $manager->read(public_path('uploads/temp/' . $tempImage->name));
                    $img->scaleDown(1200);
                    $img->save(public_path('uploads/products/large/' . $imageName));

                    //Small Thumnail
                    $manager = new ImageManager(new Driver());
                    $img = $manager->read(public_path('uploads/temp/' . $tempImage->name));
                    $img->coverDown(400, 460);
                    $img->save(public_path('uploads/products/small/' . $imageName));

                    $productImage = new ProductImage();
                    $productImage->image = $imageName;
                    $productImage->product_id = $product->id;
                    $productImage->save();

                    if ($key == 0) {
                        $product->image = $imageName;
                        $product->save();
                    }
                }
            }
            return response()->json(['status' => 200, 'message' => "Product Added Successfully", 'data' => $product], 200);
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
        try {
            $product = Product::with(['product_images', 'product_sizes'])->find($id);

            $productSizes = $product->product_sizes()->pluck('size_id');
            return response()->json([
                'status' => 200,
                'data' => $product,
                'productSizes' => $productSizes,
            ]);
        } catch (Exception $e) {
            Log::error('Product not found error: ' . $e->getMessage());

            return response()->json([
                'status' => 404,
                'message' => 'Product not found.',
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
                'title' => 'required',
                'price' => 'required|numeric',
                'category' => 'required|integer',
                'sku' => 'required|unique:products,sku,' . $id . ',id',
                'is_featured' => 'required',
                'status' => 'required',
            ]);

            if ($validator->fails()) {
                return response()->json(['status' => 400, 'errors' => $validator->errors()], 400);
            }
            $product = Product::find($id);
            if (!$product) {
                return response()->json([
                    'status' => 404,
                    'message' => 'Category not found.',
                    'data' => [],
                ], 404);
            }
            $product->title = $request->title;
            $product->price = $request->price;
            $product->compare_price = $request->compare_price;
            $product->category_id = $request->category;
            $product->brand_id = $request->brand;
            $product->sku = $request->sku;
            $product->qty = $request->qty;
            $product->description = $request->description;
            $product->short_description = $request->short_description;
            $product->status = $request->status;
            $product->is_featured = $request->is_featured;
            $product->barcode = $request->barcode;
            $product->save();
            if (!empty($request->sizes)) {
                ProductSize::where('product_id', $product->id)->delete();
                foreach ($request->sizes as $sizeId) {
                    $productSize = new ProductSize();
                    $productSize->product_id = $id;
                    $productSize->size_id = $sizeId;
                    $productSize->save();
                }
            }
            return response()->json(['status' => 200, 'message' => "Product Updated Successfully", 'data' => $product], 200);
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
    // public function destroy(string $id)
    // {
    //     try {
    //         $product = Product::with('product_images')->find($id);
    //         if (!$product) {
    //             return response()->json([
    //                 'status' => 404,
    //                 'message' => 'Product not found.',
    //                 'data' => [],
    //             ], 404);
    //         }
    //         if ($product->product_images) {
    //             foreach ($product->product_images as $productImage) {
    //                 File::delete(public_path('uploads/products/large/' . $productImage->image));
    //                 File::delete(public_path('uploads/products/small/' . $productImage->image));
    //             }
    //         }
    //         $product->delete();
    //         return response()->json(['status' => 200, 'message' => "Product Deleted Successfully"], 200);
    //     } catch (Exception $e) {
    //         Log::error('Something went wrong: ' . $e->getMessage());
    //         return response()->json([
    //             'status' => 500,
    //             'message' => 'Something went wrong.',
    //             'data' => [],
    //         ], 500);
    //     }
    // }

    public function destroy(string $id)
{
    try {
        $product = Product::with(['product_images', 'orderItems.order'])->find($id);

        if (!$product) {
            return response()->json([
                'status' => 404,
                'message' => 'Product not found.',
                'data' => [],
            ], 404);
        }

        // Check if product is linked to any orders
        if ($product->orderItems->isNotEmpty()) {
            $hasPendingOrders = $product->orderItems->contains(function ($item) {
                return in_array($item->order->status, ['pending', 'shipped'])
                    || $item->order->payment_status !== 'paid';
            });

            if ($hasPendingOrders) {
                return response()->json([
                    'status' => 400,
                    'message' => 'This product is linked to orders that are not yet completed.',
                ], 400);
            }
        }

        // Delete product images
        if ($product->product_images) {
            foreach ($product->product_images as $productImage) {
                File::delete(public_path('uploads/products/large/' . $productImage->image));
                File::delete(public_path('uploads/products/small/' . $productImage->image));
            }
        }

        $product->delete();

        return response()->json([
            'status' => 200,
            'message' => "Product deleted successfully."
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


    // Save Product Images
    public function saveProductImages(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'image' => 'required|image|mimes:jpg,png,gif',
            ]);

            if ($validator->fails()) {
                return response()->json(['status' => 400, 'errors' => $validator->errors()], 400);
            }

            $image = $request->file('image');
            $imageName = $request->id . '-' . time() . '.' . $image->extension();
            //Large Thumbnail

            $manager = new ImageManager(new Driver());
            $img = $manager->read($image->getPathname());
            $img->scaleDown(1200);
            $img->save(public_path('uploads/products/large/' . $imageName));

            //Small Thumnail
            $manager = new ImageManager(new Driver());
            $img = $manager->read($image->getPathname());
            $img->coverDown(400, 460);
            $img->save(public_path('uploads/products/small/' . $imageName));
            $productImage = new ProductImage();
            $productImage->image = $imageName;
            $productImage->product_id = $request->product_id;
            $productImage->save();
            return response()->json(['status' => 200, 'message' => 'Image added Succesffully', 'data' => $productImage], 200);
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
     * Update product Default Image
     */
    public function updateDefaultImage(Request $request)
    {
        $product = Product::find($request->product_id);
        $product->image = $request->image;
        $product->save();
        return response()->json([
            'status' => 200,
            'message' => 'Product default image updated successfully.',
        ], 200);
    }

    public function deleteProductImage($id)
    {
        try {
            $productImage = ProductImage::find($id);
            if (!$productImage) {
                return response()->json([
                    'status' => 404,
                    'message' => 'Product image not found.',
                    'data' => [],
                ], 404);
            }

            File::delete(public_path('uploads/products/large/' . $productImage->image));
            File::delete(public_path('uploads/products/small/' . $productImage->image));
            $productImage->delete();
            return response()->json(['status' => 200, 'message' => "Product Image Deleted Successfully"], 200);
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
