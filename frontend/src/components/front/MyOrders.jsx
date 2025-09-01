import React, { useEffect, useState } from 'react';
import UserSidebar from '../common/UserSidebar';
import Layout from '../common/Layout';
import { apiUrl, userToken } from '../common/http';
import NoState from '../common/NoState';
import Loader from '../common/Loader';
import { Link } from 'react-router-dom';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loader, setLoader] = useState(false);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });

  const fetchOrders = async (page = 1) => {
    setLoader(true);
    try {
      const response = await fetch(`${apiUrl}/get-orders?page=${page}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${userToken()}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch orders");
      }

      if (result.status === 200) {
        setOrders(result.data);
        setPagination(result.meta);
      } else {
        setOrders([]);
      }
    } catch (error) {
      console.error("Fetch error:", error);
      setOrders([]);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <Layout>
      <div className="container">
        <div className="row">
          <div className="d-flex justify-content-between mt-5 pb-3">
            <h4 className="h4 pb-0 mb-0">Orders</h4>
          </div>

          <div className="col-md-3">
            <UserSidebar />
          </div>

          <div className="col-md-9">
            <div className="card shadow">
              <div className="card-body p-4">
                {loader && <Loader />}
                {!loader && orders.length === 0 && <NoState text='Orders not found' />}

                {orders.length > 0 && (
                  <>
                    <table className="table table-striped">
                      <thead>
                        <tr>
                          <th width="50">#</th>
                          <th>Customer</th>
                          <th>Email</th>
                          <th>Amount</th>
                          <th>Date</th>
                          <th>Payment</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => (
                          <tr key={order.id}>
                            <td>{order.id}</td>
                            <td>{order.name}</td>
                            <td>{order.email}</td>
                            <td>{order.grand_total}</td>
                            <td>{order.created_at}</td>
                            <td>
                              {order.payment_status === "paid" ? (
                                <span className='badge bg-success'>Paid</span>
                              ) : (
                                <span className='badge bg-danger'>Not Paid</span>
                              )}
                            </td>
                            <td>
                              {order.status === 'pending' && <span className='badge bg-warning'>Pending</span>}
                              {order.status === 'shipped' && <span className='badge bg-info'>Shipped</span>}
                              {order.status === 'delivered' && <span className='badge bg-success'>Delivered</span>}
                              {order.status === 'cancelled' && <span className='badge bg-danger'>Cancelled</span>}
                            </td>
                            <td>
                              <Link to={`/account/orders/${order.id}`} className="text-primary">
                                <svg
                                  stroke="currentColor"
                                  fill="currentColor"
                                  strokeWidth="0"
                                  viewBox="0 0 576 512"
                                  height="1.5em"
                                  width="1.5em"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path d="M572.52 241.4C518.21 135.5 407.27 64 288 64S57.79 135.5 3.48 241.4a48.07 48.07 0 0 0 0 29.2C57.79 376.5 168.73 448 288 448s230.21-71.5 284.52-177.4a48.07 48.07 0 0 0 0-29.2zM288 400c-97.05 0-184.5-57.43-224-144 39.5-86.57 126.95-144 224-144s184.5 57.43 224 144c-39.5 86.57-126.95 144-224 144zm0-240a96 96 0 1 0 96 96 96.11 96.11 0 0 0-96-96zm0 160a64 64 0 1 1 64-64 64.07 64.07 0 0 1-64 64z"></path>
                                </svg>
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* Pagination */}
                    <div className="d-flex justify-content-end mt-3">
                      <ul className="pagination">
                        <li className={`page-item ${pagination.current_page === 1 ? "disabled" : ""}`}>
                          <button
                            className="page-link"
                            onClick={() => fetchOrders(pagination.current_page - 1)}
                          >
                            Previous
                          </button>
                        </li>

                        {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map((page) => (
                          <li key={page} className={`page-item ${pagination.current_page === page ? "active" : ""}`}>
                            <button className="page-link" onClick={() => fetchOrders(page)}>
                              {page}
                            </button>
                          </li>
                        ))}

                        <li className={`page-item ${pagination.current_page === pagination.last_page ? "disabled" : ""}`}>
                          <button
                            className="page-link"
                            onClick={() => fetchOrders(pagination.current_page + 1)}
                          >
                            Next
                          </button>
                        </li>
                      </ul>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default MyOrders;
