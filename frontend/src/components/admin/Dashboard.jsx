import React,{useState,useEffect} from "react";
import Layout from "../common/Layout";
import Sidebar from "../common/Sidebar";
import { apiUrl,adminToken } from "../common/http";
import { toast } from "react-toastify";
import { Link} from "react-router-dom";
const Dashboard = () => {  

  const [counts,setCounts]=useState(0);

   const fetchCounts = async () => {
 
    try {
      const response = await fetch(`${apiUrl}/get-counts`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${adminToken()}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch orders");
      }
      if (result.status === 200 && result.data) {
        setCounts(result.data);
        
      } else {
        toast.error(result.message || "Unexpected response");
      }
    } catch (error) {
      console.error("Fetch error:", error);
      toast.error(`Error: ${error.message}`);
    } 
  };

  useEffect(() => {
    fetchCounts();
  }, []);
  return (
    <Layout>
      {/* <h1>Dashboard</h1>
        <button className='btn btn-danger' onClick={logout}>Logout</button> */}
      <div className="container">
        <div className="row">
          <div className="d-flex justify-content-between mt-5 pb-3">
            <h4 className="h4 pb-0 mb-0">Dashboard</h4>
          </div>
          <div className="col-md-3">
            <Sidebar />
          </div>
          <div className="col-md-9">
            <div className="row">
              <div className="col-md-4">
                <div className="card shadow">
                  <div className="card-body">
                    <h2>{counts.products}</h2>
                    <span>Products</span>
                  </div>
                  <div className="card-footer">
                     <Link to="/admin/products">Products</Link>
                  </div>
                </div>
              </div>
            
              <div className="col-md-4">
                <div className="card shadow">
                  <div className="card-body">
                    <h2>{counts.orders}</h2>
                    <span>Orders</span>
                  </div>
                  <div className="card-footer">
                  <Link to="/admin/orders">Orders</Link>
                  </div>
                </div>
              </div>
            
              <div className="col-md-4">
                <div className="card shadow">
                  <div className="card-body">
                    <h2>{counts.users}</h2>
                    <span>Users</span>
                  </div>
                  <div className="card-footer">
                   <Link to="/admin/users">Users</Link>
                  </div>
                </div>
              </div>
            
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
