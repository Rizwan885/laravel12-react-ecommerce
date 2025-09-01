<?php

namespace App\Http\Controllers\admin;

use Exception;
use App\Models\Size;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Validator;

class SizeController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $sizes = Size::orderBy('name', 'ASC')->get();
        return response()->json([
            'status' => 200,
            'data' => $sizes
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try{
         $validator = Validator::make($request->all(), [
            'name' => 'required'
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 400, 'errors' => $validator->errors()], 400);
        }
        $existingSize = Size::where('name', 'like', '%' . $request->name . '%')->exists();
        if ($existingSize) {
            return response()->json(['status' => 400, 'message' => 'Size already exists.'], 400);
        }
        $size = new Size();

        $size->name = $request->name;
        $size->save();
        return response()->json(['status' => 200, 'message' => "Size Added Successfully", 'data' => $size], 200);
    }
    catch (Exception $e) {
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
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
