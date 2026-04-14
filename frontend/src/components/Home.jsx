import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, addToCart, fetchCombos } from '../actions';
import sharedProductImage from '../assets/product-images/burger-showcase.svg';

const Home = () => {
  const dispatch = useDispatch();
  const products = useSelector(state => state.app.products);
  const combos = useSelector(state => state.app.combos);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterDiet, setFilterDiet] = useState('');
  const [sortPrice, setSortPrice] = useState('');
  const [productQuantities, setProductQuantities] = useState({});
  const [comboQuantities, setComboQuantities] = useState({});

  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchCombos());
  }, [dispatch]);

  const productById = useMemo(() => {
    const map = {};
    products.forEach((product) => {
      map[product.id] = product;
    });
    return map;
  }, [products]);

  const normalizeCategory = (value) => String(value || '').trim().toUpperCase().replace(/[^A-Z]/g, '');
  const normalizeType = (value) => String(value || '').trim().toUpperCase().replace(/[^A-Z]/g, '');

  const categoryAliases = {
    BURGER: ['BURGER', 'BURGERS'],
    FRIES: ['FRIES', 'FRY'],
    BEVERAGES: ['BEVERAGE', 'BEVERAGES', 'DRINK', 'DRINKS'],
    SIDES: ['SIDE', 'SIDES'],
    MEALS: ['MEAL', 'MEALS']
  };

  const isDietMatch = (productType) => {
    if (!filterDiet) {
      return true;
    }
    const normalized = normalizeType(productType);
    if (filterDiet === 'VEG') {
      return normalized === 'VEG';
    }
    return normalized === 'NONVEG';
  };

  const isCategoryMatch = (category) => {
    if (!filterCategory) {
      return true;
    }
    const normalized = normalizeCategory(category);
    const aliases = categoryAliases[filterCategory] || [filterCategory];
    return aliases.includes(normalized);
  };

  const filteredProducts = useMemo(() => {
    const byFilters = products.filter((product) => {
      if (search && !product.name.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      if (!isCategoryMatch(product.category)) {
        return false;
      }
      if (!isDietMatch(product.type)) {
        return false;
      }
      return true;
    });

    if (sortPrice === 'LOW_HIGH') {
      return [...byFilters].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortPrice === 'HIGH_LOW') {
      return [...byFilters].sort((a, b) => Number(b.price) - Number(a.price));
    }
    return byFilters;
  }, [products, search, filterCategory, filterDiet, sortPrice]);

  const changeQuantity = (setter, id, delta) => {
    setter((prev) => {
      const current = prev[id] || 1;
      const next = Math.max(1, Math.min(9, current + delta));
      return { ...prev, [id]: next };
    });
  };

  const getProductQty = (id) => productQuantities[id] || 1;
  const getComboQty = (id) => comboQuantities[id] || 1;

  const handleAddProduct = (product) => {
    const qty = getProductQty(product.id);
    dispatch(addToCart(product, qty));
    alert(`${qty} ${product.name} added to cart`);
  };

  const handleAddCombo = (combo) => {
    const qty = getComboQty(combo.id);
    const idCounts = {};
    combo.productIds.forEach((productId) => {
      idCounts[productId] = (idCounts[productId] || 0) + 1;
    });

    Object.entries(idCounts).forEach(([productId, count]) => {
      const product = productById[Number(productId)];
      if (product) {
        dispatch(addToCart(product, count * qty));
      }
    });

    alert(`${combo.name} x${qty} added to cart`);
  };

  return (
    <div className="page">
      <h2 className="page-title">Btech Burger Wali</h2>

      <div className="filters">
        <input
          className="input"
          type="text"
          placeholder="Search by name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="select" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
          <option value="">All Categories</option>
          <option value="BURGER">Burgers</option>
          <option value="FRIES">Fries</option>
          <option value="BEVERAGES">Beverages</option>
          <option value="SIDES">Sides</option>
          <option value="MEALS">Meals</option>
        </select>
        <select className="select" value={filterDiet} onChange={(e) => setFilterDiet(e.target.value)}>
          <option value="">All Diet</option>
          <option value="VEG">Veg</option>
          <option value="NON_VEG">Non-Veg</option>
        </select>
        <select className="select" value={sortPrice} onChange={(e) => setSortPrice(e.target.value)}>
          <option value="">Sort by Price</option>
          <option value="LOW_HIGH">Low to High</option>
          <option value="HIGH_LOW">High to Low</option>
        </select>
      </div>

      <h3 className="section-title">Products</h3>
      <div className="card-grid">
        {filteredProducts.map((product) => (
          <div key={product.id} className="menu-card">
            <div className="card-image-wrap">
              <img src={sharedProductImage} alt={product.name} className="card-image" />
            </div>

            <h4 className="card-title">{product.name}</h4>
            <p className="card-price">Rs {product.price}</p>

            <div className="qty-row">
              <button className="qty-btn" onClick={() => changeQuantity(setProductQuantities, product.id, -1)}>-</button>
              <span className="qty-value">{getProductQty(product.id)}</span>
              <button className="qty-btn" onClick={() => changeQuantity(setProductQuantities, product.id, 1)}>+</button>
            </div>

            <button className="btn primary" onClick={() => handleAddProduct(product)}>Add to Cart</button>
          </div>
        ))}
      </div>

      <h3 className="section-title">Combos</h3>
      <div className="card-grid">
        {combos.map((combo) => (
          <div key={combo.id} className="menu-card combo-card">
            <h4 className="card-title">{combo.name}</h4>
            <p className="card-price">Combo Price: Rs {combo.comboPrice}</p>
            <p className="card-subtext">Includes: {combo.productNames.join(', ')}</p>
            <p className="card-subtext">Save Rs {combo.savings}</p>

            <div className="qty-row">
              <button className="qty-btn" onClick={() => changeQuantity(setComboQuantities, combo.id, -1)}>-</button>
              <span className="qty-value">{getComboQty(combo.id)}</span>
              <button className="qty-btn" onClick={() => changeQuantity(setComboQuantities, combo.id, 1)}>+</button>
            </div>

            <button className="btn primary" onClick={() => handleAddCombo(combo)}>Add Combo</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
