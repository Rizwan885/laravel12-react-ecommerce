import React, { useEffect, useState } from 'react';
import { apiUrl } from '../common/http';
import { Link } from 'react-router-dom';
import NoState from './NoState';

const LatestProducts = () => {
  const [latestProductsData, setLatestProductsData] = useState([]);

  const latestProducts = async () => {
    const response = await fetch(`${apiUrl}/get-latest-products`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      }
    });
    const result = await response.json();
    if (response.ok && result.data) {
      setLatestProductsData(result.data);
    } else {
      console.error("Failed to fetch latest products:", result);
    }
  };

  useEffect(() => {
    latestProducts();
  }, []);

  return (
    <section className="section-2 pt-5">
      <div className="container">
        <h3>New Arrivals</h3>
        {latestProductsData &&  latestProductsData.length === 0 && <NoState text="Products not found" />}

   <div className="row mt-4 g-3">
  {latestProductsData.map((product) => (
    <div key={product.id} className="col-md-3 col-6">
      <div className="product-card  shadow-sm position-relative h-100">
        
        {/* Professional New Ribbon */}
        <div className="ribbon">New</div>

        {/* Image Cover */}
        <Link to={`/product/${product.id}`}>
          <div className="card-img-top">
            <img src={product.image_url} alt={product.title} />
          </div>
        </Link>

        {/* Card Body */}
        <div className="card-body d-flex flex-column">
          <Link to={`/product/${product.id}`} className="product-title mb-2">
            {product.title}
          </Link>
          <div className="price fw-bold mb-2">
            ${product.price}
            {product.compare_price && (
              <span className="text-muted text-decoration-line-through ms-2">
                ${product.compare_price}
              </span>
            )}
          </div>
          
        </div>
      </div>
    </div>
  ))}
</div>


      </div>
    </section>
  );
};

export default LatestProducts;
