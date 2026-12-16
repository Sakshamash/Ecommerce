import api from './api';

export const fetchProducts = (params, signal) =>
  api.get('/products/', { params, signal });


export const fetchProductById = (id) =>
  api.get(`/products/${id}`);