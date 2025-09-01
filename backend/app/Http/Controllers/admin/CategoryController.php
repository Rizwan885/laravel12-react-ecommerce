<?php

namespace App\Http\Controllers\admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class CategoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */

    public function index(Request $request)
    {
        // Get paginated categories, 10 per page (you can change the number)
        $categories = Category::orderBy('created_at', 'DESC')->paginate(10);

        // Return JSON with status, data, and pagination meta
        return response()->json([
            'status' => 200,
            'data' => $categories->items(),          // array of current page data
            'meta' => [
                'current_page' => $categories->currentPage(),
                'last_page' => $categories->lastPage(),
                'per_page' => $categories->perPage(),
                'total' => $categories->total(),
            ],
        ], 200);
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
        $existingCategory = Category::where('name', $request->name)->exists();
        if ($existingCategory) {
            return response()->json(['status' => 400, 'message' => 'Category already exists.'], 400);
        }
        $category = new Category();

        $category->name = $request->name;
        $category->status = $request->status;
        $category->save();
        return response()->json(['status' => 200, 'message' => "Category Added Successfully", 'data' => $category], 200);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        try {
            $category = Category::findOrFail($id);

            return response()->json([
                'status' => 200,
                'data' => $category,
            ]);
        } catch (Exception $e) {
            Log::error('Category not found error: ' . $e->getMessage());

            return response()->json([
                'status' => 404,
                'message' => 'Category not found.',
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
                'status' => 'required'
            ]);

            if ($validator->fails()) {
                return response()->json(['status' => 400, 'errors' => $validator->errors()], 400);
            }
            $category = Category::find($id);
            if (!$category) {
                return response()->json([
                    'status' => 404,
                    'message' => 'Category not found.',
                    'data' => [],
                ], 404);
            }


            $category->name = $request->name;
            $category->status = $request->status;
            $category->save();
            return response()->json(['status' => 200, 'message' => "Category Updated Successfully", 'data' => $category], 200);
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
            $category = Category::find($id);
            if (!$category) {
                return response()->json([
                    'status' => 404,
                    'message' => 'Category not found.',
                    'data' => [],
                ], 404);
            }

            $category->delete();
            return response()->json(['status' => 200, 'message' => "Category Deleted Successfully"], 200);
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
