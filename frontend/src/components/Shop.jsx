import React, { useEffect, useState } from "react";
import Layout from "./common/Layout";
import Hero from "./common/Hero";
import ProductImg from "../assets/images/eight.jpg";
import { Link, useSearchParams } from "react-router-dom";
import { apiUrl } from "../components/common/http"
import Loader from "./common/Loader";
import NoState from "./common/NoState";
const Shop = () => {
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [catChecked, setCatChecked] = useState(() => {
    const category = searchParams.get('category');
    return category ? category.split(',') : [];
  });
  const [loader, setLoader] = useState(false);

  const [brandChecked, setBrandChecked] = useState(() => {
    const brand = searchParams.get('brand');
    return brand ? brand.split(',') : [];
  });

  const fetchCategories = async () => {
    const response = await fetch(`${apiUrl}/get-categories`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      }
    });
    const result = await response.json();
    if (response.ok && result.data) {
      setCategories(result.data);
    } else {
      console.error("Failed to fetch categories:", result);
    }
  };

  const fetchBrands = async () => {
    const response = await fetch(`${apiUrl}/get-brands`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      }
    });
    const result = await response.json();
    if (response.ok && result.data) {
      setBrands(result.data);
    } else {
      console.error("Failed to fetch brands:", result);
    }
  };

  const fetchProducts = async () => {
    setLoader(true);
    let search = [];
    let params = '';

    if (catChecked.length > 0) {
      search.push(['category', catChecked])
      // search  =   category, [1,2,3] 
    }
    if (brandChecked.length > 0) {
      search.push(['brand', brandChecked])
    }

    if (search.length > 0) {
      params = new URLSearchParams(search);  // ['category', [1, 2]]  =>   category=1%2C2

      setSearchParams(params)   // update url in browser
    }
    else {
      setSearchParams([])
    }
    const response = await fetch(`${apiUrl}/get-products?${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      }
    });
    const result = await response.json();
    if (response.ok && result.data) {
      setProducts(result.data);
      setLoader(false);
    } else {
      console.error("Failed to fetch products:", result);
      setLoader(false);
    }
  };



  const handleCategory = (e) => {
    const { checked, value } = e.target;

    if (checked) {
      setCatChecked(prev => [...prev, value])

    }
    else {
      setCatChecked(catChecked.filter(id => id != value));
    }

  }

  const handleBrand = (e) => {
    const { checked, value } = e.target;

    if (checked) {
      setBrandChecked(prev => [...prev, value]);
    }
    else {
      setBrandChecked(brandChecked.filter(id => id != value));
    }
  }

  useEffect(() => {
    fetchCategories();
    fetchBrands();
    fetchProducts()
  }, [catChecked, brandChecked]);

  return (
    <>
      <Layout>
        <div className="container">
          <nav aria-label="breadcrumb" className="py-4">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <a href="/">Home</a>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                Shop
              </li>
            </ol>
          </nav>
          <div className="row">
            <div className="col-md-3">
              <div className="card shadow border-0 mb-3">
                <div className="card-body p-4">
                  <h3 className="mb-3">Categories</h3>
                  <ul>
                    {
                      categories && categories.map((category, index) => {
                        return (
                          <li className="mb-2" key={`cat-${category.id}`}>
                            <input
                              defaultChecked={searchParams.get('category') ? searchParams.get('category').includes(category.id) : false}

                              onClick={handleCategory} type="checkbox" value={category.id} />
                            <label className="ps-2">{category.name}</label>
                          </li>
                        )
                      })
                    }
                  </ul>
                </div>
              </div>
              <div className="card shadow border-0 mb-3">
                <div className="card-body p-4">
                  <h3 className="mb-3">Brands</h3>
                  <ul>
                    {
                      brands && brands.map((brand, index) => {
                        return (
                          <li className="mb-2" key={`brand-${brand.id}`}>
                            <input

                              defaultChecked={searchParams.get('brand') ? searchParams.get('brand').includes(brand.id) : false}

                              onClick={handleBrand} type="checkbox" value={brand.id} />
                            <label className="ps-2">{brand.name}</label>
                          </li>
                        )
                      })
                    }
                  </ul>
                </div>
              </div>
            </div>
            <div className="col-md-9">
              <div className="row pb-5">
                {loader == true && <Loader />}

                {loader == false && products.length == 0 && <NoState text='Products not found' />}
                {
                  products && products.length > 0 && products.map((product, index) => {
                    return (
                      <div className="col-md-4 col-6" key={`product-${product.id}`}>
                        {/* <div className="product card border-0">
                    <div className="card-img">
                      <Link to={`/product/${product.id}`}>
                        <img src={product.image_url} alt="image" className="w-100" />
                      </Link>
                    </div>
                    <div className="card-body pt-3" >
                      <Link to={`/product/${product.id}`}>{product.title}</Link>
                      <div className="price">
                       ${product.price} &nbsp;
                    {product.compare_price && (
                      <span className="text-decoration-line-through">
                        ${product.compare_price}
                      </span>
                    )}
                      </div>
                    </div>
                  </div> */}


                        <div className="product-card shadow-sm position-relative h-100">
                          <Link to={`/product/${product.id}`}>
                            <div className="card-img-top">
                              <img src={ProductImg} alt={product.title} />
                            </div>
                          </Link>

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
                    )
                  })
                }
              </div>
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
};

export default Shop;
