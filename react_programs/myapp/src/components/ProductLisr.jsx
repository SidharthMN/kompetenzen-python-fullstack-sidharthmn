import React from 'react'

function ProductLisr() {
    const products = [
        {id : 1, name :"Headphone",price:2000},
        {id : 2, name :"Laptop",price:200000},
        {id : 3, name :"Speaker",price:3000},
        {id : 4, name :"Keyboard",price:20000},
        {id : 5, name :"Mouse",price:5000},
        {id : 6, name :"PS5",price:75000},
        {id : 7, name :"XBOX Series X",price:80000},
    ]
    const expensiveProducts=products.filter((product)=>product.price>2000)
  return (
    <div>
      <h2>Expensive Products</h2>
      <ul>
        {
            expensiveProducts.map((product)=>(
                <li key={product.id}>{product.name} - {product.price}</li>
            ))
        }
      </ul>
    </div>
  )
}

export default ProductLisr
