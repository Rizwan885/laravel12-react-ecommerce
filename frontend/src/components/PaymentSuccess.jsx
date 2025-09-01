import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiUrl, userToken } from './common/http';
import { toast } from 'react-toastify';

export default function PaymentSuccess() {
  const navigate = useNavigate();

  useEffect(() => {
    const orderId = new URLSearchParams(window.location.search).get('token');
    const payload = JSON.parse(localStorage.getItem('checkout_payload'));

    if (!orderId || !payload) {
      toast.error('Invalid payment session');
      return;
    }

    // Call backend to capture payment
    fetch(`${apiUrl}/paypal/capture-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken()}`,
      },
      body: JSON.stringify({ order_id: orderId, payload }),
    })
      .then(res => res.json())
      .then(result => {
        if (result.status === 'success') {
          localStorage.removeItem('checkout_payload');
          localStorage.removeItem('cart');
          sessionStorage.removeItem('paypal_order_id');

          toast.success('Payment successful!');
          navigate(`/order/confirmation/${result.order_id}`);
        } else {
          toast.error(result.message || 'Payment capture failed');
          navigate('/checkout');
        }
      })
      .catch(() => {
        toast.error('Server error capturing payment');
        navigate('/checkout');
      });
  }, []);

  return <p>Processing your payment...</p>;
}
