import React, { useContext, useState } from "react";
import Layout from "./common/Layout";
import { Link, useNavigate } from "react-router-dom";
import ProductImg from "../assets/images/Mens/six.jpg";
import { CartContext } from "./context/Cart";
import { useForm } from "react-hook-form";
import { apiUrl, userToken } from "./common/http";
import { toast } from "react-toastify";
import Swal from 'sweetalert2';
const Checkout = () => {
  const [paymentMethod, setPaymentMethod] = useState('cod');
 const [loading, setLoading] = useState(true);

  const { cartData,grandTotal,subTotal,shipping,clearCart } = useContext(CartContext);

  const handlePaymentMethod = (e) => {
    setPaymentMethod(e.target.value);
  }

   const {
      register,
      handleSubmit,
      setError,
      reset,
      formState: { errors },
    } = useForm(
      {
                 defaultValues: async () => {
                   setLoading(true); // start loading
                     try {
                       const response = await fetch(`${apiUrl}/get-profile-details`, {
                         method: "GET",
                         headers: {
                           "Content-Type": "application/json",
                           Accept: "application/json",
                           Authorization: `Bearer ${userToken()}`,
                         },
                       });
                 
                       const result = await response.json();
                       // Check if the HTTP request was successful
                       if (!response.ok) {
                         throw new Error(result.message || "Failed to fetch profile details");
                       }
                       if (result.status === 200) {
                          reset({
                          name: result.data.name,
                          email: result.data.email,
                          mobile: result.data.mobile,
                          address: result.data.address,
                          city: result.data.city,
                          state: result.data.state,
                          zip: result.data.zip,
                        });
                       
            
                       } else {
                         toast.error(result.message || "Unexpected response");
                       }
                     } catch (error) {
                       toast.error(`Error: ${error.message}`);
                     } 
                     finally {
            setLoading(false); // stop loading regardless of outcome
          }
            }}
    );

    const navigate = useNavigate();

    const processOrder= async (data)=>{
      if(paymentMethod=="cod")
      {
        saveOrder(data,"not_paid");
      }

    if (paymentMethod === 'paypal') {
      Swal.fire({
    title: 'Redirecting to PayPal',
    text: 'Please be patient while we connect you to PayPal...',
    icon: 'info',
    allowOutsideClick: false,
    showConfirmButton: false,
    didOpen: () => {
      Swal.showLoading();
    }
  });

      setLoading(true);
      try {
        // 1) create PayPal order on backend
        const res = await fetch(`${apiUrl}/paypal/create-order`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${userToken()}`,
          },
          body: JSON.stringify({ price: grandTotal() }),
        });

        const result = await res.json();

        if (res.ok && result.status === 'success') {
          // 2) store checkout payload locally so we can finalize it after capture
          const checkoutPayload = {
            ...data,
            grand_total: grandTotal(),
            sub_total: subTotal(),
            shipping: shipping(),
            discount: 0,
            // payment_status will be set after capture
            status: 'pending',
            cart: cartData,
          };

          localStorage.setItem('checkout_payload', JSON.stringify(checkoutPayload));
          sessionStorage.setItem('paypal_order_id', result.order_id);

          // 3) redirect browser to PayPal approval URL (user approves on PayPal site)
          window.location.href = result.approval_url;

        } else {
                Swal.close();

          toast.error(result.message || 'Unable to initiate PayPal payment');
        }
      } catch (err) {
         Swal.close();
        console.error(err);
        toast.error('Payment initiation failed');
      } finally {
        setLoading(false);
      }
    }

    }

    const saveOrder=async (formData,paymentStatus)=>{
       try {
           const newFormData={...formData,grand_total: grandTotal(), sub_total: subTotal(),shipping:shipping(),
            discount:0,
            payment_status: paymentStatus,
            status: 'pending',
            cart: cartData
           }
            const response = await fetch(`${apiUrl}/save-order`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${userToken()}`,
              },
              body: JSON.stringify(newFormData),
            });
      
            const result = await response.json();
         
      
            if (response.ok && result.status === 200) {
              toast.success(result.message);
              reset();

              clearCart();
              navigate(`/order/confirmation/${result.id}`)
              
            } else if (response.status === 400 && result.errors) {
              Object.entries(result.errors).forEach(([field, messages]) => {
                setError(field, {
                  type: "server",
                  message: messages[0],
                });
              });
            } else {
              toast.error(result.message || "Something went wrong.");
            }
          } catch (error) {
            console.error("Catch error:", error);
            toast.error("Internal server error. Please try again.");
          } 

    }
  return (
    <Layout>
      <div className="container pb-5">
        <div className="row">
          <div className="col-md-12">
            <nav aria-label="breadcrumb" className="py-4">
              <ol class="breadcrumb">
                <li class="breadcrumb-item">
                  <Link to="/">Home</Link>
                </li>
                <li class="breadcrumb-item active" aria-current="page">
                  Checkout
                </li>
              </ol>
            </nav>
          </div>
        </div>
          {cartData.length==0 && 
          <div className="row">
             <div className="col-md-12 text-center py-5">
               <h3>No items for Checkout</h3>
             </div>
          </div>
          }
            {cartData && cartData.length >0 &&
             <form onSubmit={handleSubmit(processOrder)}> 
        <div className="row">
          <div className="col-md-7">

          
            <h3 className="border-bottom pb-3">
              <strong>Billing Details</strong>
            </h3>
              <div className="row pt-3">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label htmlFor="name" className="form-label">Name</label>
                    <input
                    id="name"
                     {...register("name", {
                        required: "The name field is required.",
                      })}
                      type="text"
                      className={`form-control ${
                        errors.name ? "is-invalid" : ""
                      }`}
                      placeholder="Name"
                    />
                     {errors.name && (
                      <p className="invalid-feedback">{errors.name.message}</p>
                    )}
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                     <label htmlFor="email" className="form-label">Email</label>
                    <input
                    id="email"
                     {...register("email", {
                    required: "The email field is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                      type="email"
                      className={`form-control ${errors.email? "is-invalid" : ""}`}
                      placeholder="Email"
                    />
                     {errors.email && (
                  <p className="invalid-feedback">{errors.email.message}</p>
                )}
                  </div>
                </div>
                <div className="mb-3">
                  <label htmlFor="address" className="form-label">Address</label>
                  <textarea
                  id="address"
                  
                  {...register("address", {
                        required: "The address field is required.",
                      })}
                    className={`form-control ${
                        errors.address ? "is-invalid" : ""
                      }`}
                    rows={3}
                    placeholder="Address"
                   
                  ></textarea>
                   {errors.address && (
                      <p className="invalid-feedback">{errors.address.message}</p>
                    )}
                </div>

                <div className="col-md-6">
                  <div className="mb-3">
                    <label htmlFor="city" className="form-label">City</label>
                    <input
                    id="city"
                     {...register("city", {
                        required: "The city field is required.",
                      })}
                      type="text"
                      className={`form-control ${
                        errors.city ? "is-invalid" : ""
                      }`}
                      placeholder="City"
                    />
                     {errors.city && (
                      <p className="invalid-feedback">{errors.city.message}</p>
                    )}
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <label htmlFor="state" className="form-label">State</label>
                    <input
                    id="state"
                      {...register("state", {
                        required: "The state field is required.",
                      })}
                      type="text"
                      className={`form-control ${
                        errors.state ? "is-invalid" : ""
                      }`}
                      placeholder="State"
                    />
                     {errors.state && (
                      <p className="invalid-feedback">{errors.state.message}</p>
                    )}
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <label htmlFor="zip" className="form-label">Zip</label>
                    <input
                    id="zip"
                      {...register("zip", {
                        required: "The zip field is required.",
                      })}
                      type="text"
                        className={`form-control ${
                        errors.zip ? "is-invalid" : ""
                      }`}
                      placeholder="Zip"
                    />
                    {errors.zip && (
                      <p className="invalid-feedback">{errors.zip.message}</p>
                    )}
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <label htmlFor="mobile" className="form-label">Mobile</label>
                    <input
                    id="mobile"
                      {...register("mobile", {
                        required: "The mobile field is required.",
                      })}
                      type="text"
                       className={`form-control ${
                        errors.mobile ? "is-invalid" : ""
                      }`}
                      placeholder="Mobile"
                    />
                     {errors.mobile && (
                      <p className="invalid-feedback">{errors.mobile.message}</p>
                    )}
                  </div>
                </div>
              </div>
           
          </div>
          <div className="col-md-5">
            <h3 className="border-bottom pb-3">
              <strong>Items</strong>
            </h3>
            <table className="table">
              <tbody>
                {
                  cartData && cartData.length >0 && cartData.map((item, index) => {
                    return (
                      <tr key={`cart-${item.id}`}>
                        <td width={100}>
                          <img src={item.image_url} width={80} alt="" />
                        </td>
                        <td width={600}>
                          <h4>{item.title}</h4>
                          <div className="d-flex align-items-center pt-3">
                            <span>${item.price}</span>
                            <div className="ps-3">
                              {item.size && <button className="btn btn-size">{item.size}</button>}
                            </div>
                            <div className="ps-3">X {item.qty}</div>
                          </div>
                        </td>
                        <td valign="middle">
                          <input
                            style={{ width: "100px" }}
                            type="number"
                            className="form-control"
                          />
                        </td>
                      </tr>
                    )
                  })
                }

              </tbody>
            </table>

            <div className="row">
              <div className="col-md-12">
                <div className="d-flex justify-content-between border-bottom pb-2">
                  <div> Subtotal</div>
                  <div>${subTotal()}</div>
                </div>
                <div className="d-flex justify-content-between  border-bottom py-2">
                  <div>Shipping</div>
                  <div>${shipping()}</div>
                </div>
                <div className="d-flex justify-content-between border-bottom py-2">
                  <div>
                    <strong>Grand Total</strong>
                  </div>
                  <div>${grandTotal()}</div>
                </div>

              </div>
            </div>

            <h3 className="border-bottom pb-3 pt-4">
              <strong>Payment Method</strong>
            </h3>
            <div className="pt-2">
  <input
    type="radio"
    name="payment"
    onChange={handlePaymentMethod}
    checked={paymentMethod === 'paypal'}
    value="paypal"
  />
  <label className="form-label ps-2">Paypal</label>

  <input
    type="radio"
    name="payment"
    onChange={handlePaymentMethod}
    checked={paymentMethod === 'cod'}
    value="cod"
    className="ms-3"
  />
  <label className="form-label ps-2">COD</label>
</div>

            <div className="d-flex justify-content-end pt-4 pb-3">
              <button className="btn btn-primary">
                Pay Now
              </button>
            </div>
          </div>
        </div>
          </form>
            }
         
      </div>
    </Layout>
  );
};

export default Checkout;
