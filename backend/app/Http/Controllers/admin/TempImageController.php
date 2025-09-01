<?php

namespace App\Http\Controllers\admin;

use Exception;
use App\Models\TempImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\File;
use Intervention\Image\ImageManager;
use Illuminate\Support\Facades\Validator;
use Intervention\Image\Drivers\Imagick\Driver;

class TempImageController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'image' => 'required|image|mimes:jpg,png,gif',
            ]);

            if ($validator->fails()) {
                return response()->json(['status' => 400, 'errors' => $validator->errors()], 400);
            }

            $tempImage = new TempImage();
            $tempImage->name = "Dummy name";
            $tempImage->save();
            $image = $request->file('image');
            $imageName = time() . '.' . $image->extension();
            $image->move(public_path('uploads/temp'), $imageName);
            $tempImage->name = $imageName;
            $tempImage->save();

            //Save Image Thunbnail
            // create new manager instance with desired driver
            $manager = new ImageManager(new Driver());
            $img = $manager->read(public_path('uploads/temp/' . $imageName));
            $img->coverDown(400, 500);
            $img->save(public_path('uploads/temp/thumb/' . $imageName));

            return response()->json(['status' => 200, 'message' => 'Image added Succesffully', 'data' => $tempImage], 200);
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
        //
    }

    /**
     * Remove the specified resource from storage.
     */

    public function destroy(string $id)
    {
        try {
            $tempImage = TempImage::findOrFail($id);

            $imagePath = public_path('uploads/temp/' . $tempImage->name);
            $thumbPath = public_path('uploads/temp/thumb/' . $tempImage->name);

            if (File::exists($imagePath)) {
                File::delete($imagePath);
            }

            if (File::exists($thumbPath)) {
                File::delete($thumbPath);
            }

            $tempImage->delete();

            return response()->json([
                'status' => 200,
                'message' => 'Image deleted successfully'
            ]);
        } catch (\Exception $e) {
            Log::error('Image deletion failed: ' . $e->getMessage());

            return response()->json([
                'status' => 500,
                'message' => 'Something went wrong.'
            ], 500);
        }
    }
}
