import React, { useEffect, useState } from 'react'
import Layout from '../common/Layout'
import UserSidebar from '../common/UserSidebar'
import Loader from '../common/Loader'
import { Link, useParams } from 'react-router-dom'
import { apiUrl, userToken } from '../common/http'

const OrderDetails = () => {
    const [order, setOrder] = useState({});
    const [items, setItems] = useState([]);
    const [loader, setLoader] = useState(false);
    const params = useParams();

     const fetchOrder = async () => {
            setLoader(true);
            try {
                const response = await fetch(`${apiUrl}/get-order-details/${params.id}`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json",
                        Authorization: `Bearer ${userToken()}`,
                    },
                });
    
                const result = await response.json();
                console.log(result)
    
                // Check if the HTTP request was successful
                if (!response.ok) {
                    throw new Error(result.message || "Failed to fetch order");
                }
                if (result.status === 200) {
                    setOrder(result.data);
                    setItems(result.data.items);
                   
                } else {
                    toast.error(result.message || "Unexpected response");
                }
            } catch (error) {
                console.error("Fetch error:", error);
                toast.error(`Error: ${error.message}`);
            } finally {
                setLoader(false);
            }
        };
    
        useEffect(() => {
            fetchOrder();
        }, []);
    return (
        <Layout>
            <div className="container">
                <div className="row">
                    <div className="d-flex justify-content-between mt-5 pb-3">
                        <h4 className="h4 pb-0 mb-0">Order Details</h4>
                          <Link to="/account/orders" className="btn btn-primary">
                          Back
                        </Link>
                    </div>
                    <div className="col-md-3">
                        <UserSidebar />
                    </div>
                    <div className="col-md-9">
                        <div className="card shadow">
                            <div className="card-body p-4">
                                {loader == true && <Loader/>}
                                {
                                    loader == false &&
                                    <div>
                                        <div className="row">
                                            <div className="col-md-4">
                                                <h3>Order ID: #{order.id}</h3>
                                                {
                                                    order.status == 'pending' && <span className='badge bg-warning'>
                                                        Pending
                                                    </span>
                                                }

                                                {
                                                    order.status == 'shipped' && <span className='badge bg-warning'>
                                                        Shipped
                                                    </span>
                                                }
                                                {
                                                    order.status == 'delivered' && <span className='badge bg-success'>
                                                        Delivered
                                                    </span>
                                                }
                                                {
                                                    order.status == 'cancelled' && <span className='badge bg-danger'>
                                                        Cancelled
                                                    </span>
                                                }
                                            </div>
                                            <div className="col-md-4">
                                                <div className='text-secondary'>
                                                    Date
                                                </div>
                                                <h4 className='pt-2'>{order.created_at}</h4>

                                            </div>
                                            <div className="col-md-4">
                                                <div className='text-secondary'>
                                                    Payment Status
                                                </div>
                                                <h4 className='pt-2'>
                                                    {
                                                        order.payment_status == "paid" ?
                                                            <span className='badge bg-success'>Paid</span>
                                                            : <span className='badge bg-danger'>Not Paid</span>

                                                    }
                                                </h4>

                                            </div>
                                        </div>
                                        <div className="row">
                                            <div className="col-md-4">
                                                <div className='py-5'>
                                                    <strong>{order.name}</strong>
                                                    <p>{order.email}</p>
                                                    <p>{order.address}, {order.city} {order.state} {order.zip}</p>

                                                </div>

                                            </div>
                                            <div className="col-md-4">
                                                <div className="text-secondary">
                                                    Payment Method
                                                </div>
                                                <p className='pt-3'>COD</p>
                                            </div>
                                        </div>

                                        <div class="row">
                                            <h3 class="pb-2 "><strong>Items</strong></h3>
                                            {
                                                items && items.map((item, index) => {
                                                    return (
                                                        <div key={`order_item-${item.id}`} class="row justify-content-end">
                                                            <div class="col-lg-12">
                                                                <div class="d-flex justify-content-between border-bottom pb-2 mb-2">
                                                                    <div class="d-flex">
                                                                        <img width="70" class="me-3" src={item.product.image_url} alt="" />
                                                                        <div class="d-flex flex-column">
                                                                            <div class="mb-2"><span>{item.name}</span></div>
                                                                            <div><button class="btn btn-size">{item.size} </button></div>
                                                                        </div>
                                                                    </div>
                                                                    <div class="d-flex">
                                                                        <div>X {item.qty}</div>
                                                                        <div class="ps-3">${item.price}</div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )
                                                })
                                            }

                                        </div>

                                        <div class="row justify-content-end">
                                            <div class="col-lg-12">
                                                <div class="d-flex  justify-content-between border-bottom pb-2 mb-2">
                                                    <div>Subtotal</div>
                                                    <div>${order.sub_total}</div>
                                                </div>
                                                <div class="d-flex  justify-content-between border-bottom pb-2 mb-2">
                                                    <div>Shipping</div>
                                                    <div>${order.shipping}</div>
                                                </div>
                                                <div class="d-flex  justify-content-between border-bottom pb-2 mb-2">
                                                    <div><strong>Grand Total</strong></div>
                                                    <div>${order.grand_total}</div>
                                                </div>
                                            </div>
                                        </div>

                                    </div>
                                }

                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    )
}

export default OrderDetails