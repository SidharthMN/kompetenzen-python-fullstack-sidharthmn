import React from 'react'

function FoodMenu() {

const foodItems = [
    {id: 1, name: "Burger", category: "Fast Food", price: 150, rating: 4.2},
    {id: 2, name: "Pizza", category: "Fast Food", price: 350, rating: 4.8}, 
    {id: 3, name: "Pasta", category: "Italian", price: 250, rating: 4.5}, 
    {id: 4, name: "Sandwich", category: "Fast Food", price: 100, rating: 3.9},
    {id: 5, name: "Fried Rice", category: "Chinese", price: 180, rating: 4.1}, 
    {id: 6, name: "Noodles", category: "Chinese", price: 220, rating: 4.6}, 
    {id: 7, name: "Salad", category: "Healthy", price: 120, rating: 4.3}
];

const filteredItems = foodItems.filter((item)=>item.price>150)
const sortedItems = [...filteredItems.sort((a,b)=>b.rating-a.rating)]
return (
<div>
    <h2>Top Rated Food Items</h2>
    <table border="1" cellPadding="12px">
        <thead>
            <tr>
                <th>Food Id</th>
                <th>Food Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Rating</th>
            </tr>
        </thead>

        <tbody>
            {
                sortedItems.map((item)=>(
                    <tr key = {item.id}>
                        <td>{item.id}</td>
                        <td>{item.name}</td>
                        <td>{item.category}</td>
                        <td>{item.price}</td>
                        <td>{item.rating}</td>
                    </tr>
                ))
            }
        </tbody>
    </table>
</div>
)
}
export default FoodMenu