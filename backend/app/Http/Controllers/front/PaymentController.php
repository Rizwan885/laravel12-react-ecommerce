<?php

namespace App\Http\Controllers\front;

use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Http\Controllers\Controller;
use PHPUnit\Util\PHP\WindowsPhpProcess;
use Srmklive\PayPal\Services\PayPal as PayPalClient;
use PHPUnit\Event\TestData\NoDataSetFromDataProviderException;

class PaymentController extends Controller
{
    // Create a PayPal order and return approval url + order id
    // public function createOrder(Request $request)
    // {
    //     $request->validate(["price" => "required|numeric"]);

    //     $provider = new PayPalClient;
    //     $provider->setApiCredentials(config('paypal'));
    //     $provider->getAccessToken();

    //     // FRONTEND_URL defined in .env (e.g. https://myreactapp.com)
    //     $frontend = env('FRONTEND_URL', config('app.url'));

    //     $response = $provider->createOrder([
    //         "intent" => "CAPTURE",
    //         "application_context" => [
    //             // PayPal will redirect the user's browser to these frontend routes
    //             "return_url" => rtrim($frontend, '/') . '/paypal/return',
    //             "cancel_url" => rtrim($frontend, '/') . '/paypal/cancel'
    //         ],
    //         "purchase_units" => [
    //             [
    //                 "amount" => [
    //                     "currency_code" => "USD",
    //                     "value" => number_format($request->price, 2, '.', '')
    //                 ]
    //             ]
    //         ]
    //     ]);

    //     if (isset($response['id']) && $response['id'] != null) {
    //         $approveLink = null;
    //         foreach ($response['links'] as $link) {
    //             if ($link['rel'] === 'approve') {
    //                 $approveLink = $link['href'];
    //                 break;
    //             }
    //         }

    //         return response()->json([
    //             'status' => 'success',
    //             'order_id' => $response['id'],
    //             'approval_url' => $approveLink,
    //         ], 200);
    //     }

    //     return response()->json(['status' => 'error', 'message' => 'Unable to create PayPal order'], 500);
    // }


    public function createOrder(Request $request)
    {
        try {
            $request->validate(["price" => "required|numeric"]);

            $provider = new PayPalClient;
            $provider->setApiCredentials(config('paypal'));
            $provider->getAccessToken();

            // FRONTEND_URL defined in .env (e.g. https://myreactapp.com)
            $frontend = env('FRONTEND_URL', config('app.url'));

            $response = $provider->createOrder([
                "intent" => "CAPTURE",
                "application_context" => [
                    // PayPal will redirect the user's browser to these frontend routes
                    "return_url" => rtrim($frontend, '/') . '/paypal/return',
                    "cancel_url" => rtrim($frontend, '/') . '/paypal/cancel'
                ],
                "purchase_units" => [
                    [
                        "amount" => [
                            "currency_code" => "USD",
                            "value" => number_format($request->price, 2, '.', '')
                        ]
                    ]
                ]
            ]);

            if (isset($response['id']) && $response['id'] != null) {
                $approveLink = collect($response['links'])->firstWhere('rel', 'approve')['href'] ?? null;

                return response()->json([
                    'status' => 'success',
                    'order_id' => $response['id'],
                    'approval_url' => $approveLink,
                ], 200);
            }

            Log::error('PayPal createOrder failed: ' . json_encode($response));
            return response()->json(['status' => 'error', 'message' => 'Unable to create PayPal order'], 500);

        } catch (Exception $e) {
            Log::error('PayPal createOrder exception: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString()
            ]);
            return response()->json([
                'status' => 'error',
                'message' => $e->getMessage(),
            ], 500);
        }
    }



    // Capture an approved order (server-side). React will call this after PayPal redirects back with token.
    // public function capture(Request $request)
    // {
    //     $request->validate(['orderID' => 'required']);

    //     $provider = new PayPalClient;
    //     $provider->setApiCredentials(config('paypal'));
    //     $provider->getAccessToken();

    //     $orderId = $request->orderID;
    //     $response = $provider->capturePaymentOrder($orderId);

    //     if (isset($response['status']) && $response['status'] === 'COMPLETED') {
    //         return response()->json([
    //             'status' => 'COMPLETED',
    //             'paypal_response' => $response
    //         ], 200);
    //     }

    //     // return the raw response on failure (client can decide)
    //     return response()->json([
    //         'status' => $response['status'] ?? 'FAILED',
    //         'paypal_response' => $response
    //     ], 400);
    // }

    public function capture(Request $request)
    {
        try {
            $request->validate(['orderID' => 'required']);

            $provider = new PayPalClient;
            $provider->setApiCredentials(config('paypal'));
            $provider->getAccessToken();

            $orderId = $request->orderID;
            $response = $provider->capturePaymentOrder($orderId);

            if (isset($response['status']) && $response['status'] === 'COMPLETED') {
                return response()->json([
                    'status' => 'COMPLETED',
                    'paypal_response' => $response
                ], 200);
            }

            return response()->json([
                'status' => $response['status'] ?? 'FAILED',
                'paypal_response' => $response
            ], 400);

        } catch (Exception $e) {
            // Log the exception details
            Log::error('PayPal Capture Error: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'status' => 'ERROR',
                'message' => 'An error occurred while capturing payment.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

}
