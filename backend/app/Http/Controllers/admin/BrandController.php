<?php

namespace App\Http\Controllers\admin;

use Exception;
use App\Models\Brand;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Validator;

class BrandController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        // Get paginated brands, 10 per page (you can change the number)
        $brands = Brand::orderBy('created_at', 'DESC')->paginate(10);

        // Return JSON with status, data, and pagination meta
        return response()->json([
            'status' => 200,
            'data' => $brands->items(),          // array of current page data
            'meta' => [
                'current_page' => $brands->currentPage(),
                'last_page' => $brands->lastPage(),
                'per_page' => $brands->perPage(),
                'total' => $brands->total(),
            ],
        ], 200)
        ;
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required'
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 400, 'errors' => $validator->errors()], 400);
        }
        $existingBrand = Brand::where('name', 'like', '%' . $request->name . '%')->exists();
        if ($existingBrand) {
            return response()->json(['status' => 400, 'message' => 'Brand already exists.'], 400);
        }
        $brand = new Brand();

        $brand->name = $request->name;
        $brand->status = $request->status;
        $brand->save();
        return response()->json(['status' => 200, 'message' => "Brand Added Successfully", 'data' => $brand], 200);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        try {
            $brand = Brand::findOrFail($id);

            return response()->json([
                'status' => 200,
                'data' => $brand,
            ]);
        } catch (Exception $e) {
            Log::error('Brand not found error: ' . $e->getMessage());

            return response()->json([
                'status' => 404,
                'message' => 'Brand not found.',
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
                'name' => 'required'
            ]);

            if ($validator->fails()) {
                return response()->json(['status' => 400, 'errors' => $validator->errors()], 400);
            }
            $brand = Brand::find($id);
            if (!$brand) {
                return response()->json([
                    'status' => 404,
                    'message' => 'Brand not found.',
                    'data' => [],
                ], 404);
            }


            $brand->name = $request->name;
            $brand->status = $request->status;
            $brand->save();
            return response()->json(['status' => 200, 'message' => "Brand Updated Successfully", 'data' => $brand], 200);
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
            $brand = Brand::find($id);
            if (!$brand) {
                return response()->json([
                    'status' => 404,
                    'message' => 'Brand not found.',
                    'data' => [],
                ], 404);
            }

            $brand->delete();
            return response()->json(['status' => 200, 'message' => "Brand Deleted Successfully"], 200);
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
