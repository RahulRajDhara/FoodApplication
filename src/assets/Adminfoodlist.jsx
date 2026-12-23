import React, { useState, useEffect } from 'react';
import './Admin.css';
import './Adminfoodlist.css';
import { API_BASE_URL } from "./Config.js";

export default function Adminfoodlist({ categories = [] }) {

    const [foods, setFoods] = useState([]);

    const [foodForm, setFoodForm] = useState({
        id: null,
        name: '',
        catId: '',
        category: '',
        description: '',
        price: '',
        imagePath: '',
        status: 'Available'
    });

    const [showFoodForm, setShowFoodForm] = useState(false);

    // ---- Image upload state ----
    const [selectedImageFile, setSelectedImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    // ---- Pagination state ----
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    useEffect(() => {
        GetFoodItems(0);
    }, []);

    const GetFoodItems = async (categoryId) => {
        try {
            const response = await fetch(
                `${API_BASE_URL}Food/Getfooditem?Categoyid=${categoryId}`,
                { method: "GET", headers: { "Content-Type": "application/json" } }
            );
            const result = await response.json();
            setFoods(result.data || []);
        } catch (error) {
            console.error("Error fetching food items:", error);
        }
    };

    // ---- Pagination derived ----
    const totalPages = Math.ceil(foods.length / itemsPerPage);
    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentFoods = foods.slice(indexOfFirst, indexOfLast);

    useEffect(() => {
        if (totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [totalPages, currentPage]);

    // ---- Image handlers ----
    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const resetForm = () => {
        setFoodForm({
            id: null,
            name: '',
            catId: '',
            category: '',
            description: '',
            price: '',
            imagePath: '',
            status: 'Available'
        });
        setSelectedImageFile(null);
        setImagePreview(null);
    };

    // ---- Submit ----
    const handleFoodSubmit = async (e) => {
        e.preventDefault();

        try {
            let imagePath = foodForm.imagePath ?? '';

            if (selectedImageFile) {
                const imgData = new FormData();
                imgData.append('image', selectedImageFile);

                const uploadResponse = await fetch(`${API_BASE_URL}Food/UploadFoodImage`, {
                    method: 'POST',
                    body: imgData,
                });
                const uploadResult = await uploadResponse.json();

                if (!uploadResponse.ok) {
                    alert(uploadResult.message || 'Image upload failed');
                    return;
                }
                imagePath = uploadResult.data;
            }

            const foodData = {
                foodID: foodForm.id || 0,
                foodName: foodForm.name,
                categoryId: Number(foodForm.catId) || 0,
                categoryName: foodForm.category,
                imageURL: imagePath,
                description: foodForm.description,
                price: Number(foodForm.price),
                isAvailable: foodForm.status === 'Available' ? 1 : 0,
            };

            const response = await fetch(`${API_BASE_URL}Food/AddEditFoodItems`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(foodData),
            });
            const result = await response.json();

            if (result.success === false) {
                alert(result.message || "Failed to save food item");
                return;
            }

            await GetFoodItems(0);

            if (!foodForm.id) {
                setCurrentPage(Math.ceil((foods.length + 1) / itemsPerPage));
            }

            resetForm();
            setShowFoodForm(false);
        } catch (error) {
            console.error("Error saving food item:", error);
            alert("Error saving food item");
        }
    };

    const editFood = (food) => {
        console.log(food)
        setFoodForm({
            id: food.foodID,
            name: food.foodName,
            catId: food.categoryID,
            category: food.categoryName,
            description: food.description ?? '',
            price: food.price,
            imagePath:  food.imageURL || '',
            status: (food.isAvailable === 1 || food.isAvailable === true) ? 'Available' : 'Not-Available'
        });
      
        setImagePreview(food.imageURL || null);
        setSelectedImageFile(null);
        setShowFoodForm(true);
    };

    const deleteFood = async (id) => {
        if (!window.confirm("Are you sure you want to delete this food item?")) return;

        try {
            await fetch(`${API_BASE_URL}Food/Deletefooditem?foodID=${id}`, {
                method: 'DELETE'
            });
            await GetFoodItems(0);
        } catch (error) {
            console.error("Error deleting food item:", error);
            alert("Error deleting food item");
        }
    };

    return (
        <div className="admin-content food-admin-layout">

            {/* LEFT: Food List Card */}
            <div className="admin-card food-list-card" id="foodManager">
                <div className="admin-card-head">
                    <h3>Manage Food Items</h3>
                    <button
                        className="btn btn-red btn-small"
                        onClick={() => {
                            resetForm();
                            setShowFoodForm(true);
                        }}
                    >
                        + Add Food Item
                    </button>
                </div>

                <div className="admin-table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Item Name</th>
                                <th>Category</th>
                                <th>Image</th>
                                <th>Price</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {currentFoods.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', padding: '18px' }}>
                                        No food items found.
                                    </td>
                                </tr>
                            ) : (
                                currentFoods.map((food, idx) => (
                                    <tr key={food.foodID}>
                                        <td>{indexOfFirst + idx + 1}</td>
                                        <td>{food.foodName}</td>
                                        <td>{food.categoryName}</td>                                        
                                        <td>{food.imageURL ? (
                                             <img src={food.imageURL} alt={food.foodName} className="food-table-img" />
                                             ) : (
                                            <span>—</span>
                                             )}
                                        </td> 
                                        <td>₹{food.price}</td>
                                        <td>
                                            <span className={`status ${food.isAvailable === 1 || food.isAvailable === true ? 'Available' : 'Not Available'}`}>
                                                {food.isAvailable === 1 || food.isAvailable === true ? 'Available' : 'Not Available'}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                className="action-btn edit"
                                                onClick={() => editFood(food)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                className="action-btn delete"
                                                onClick={() => deleteFood(food.foodID)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {foods.length > 0 && (
                    <div className="food-pagination">
                        <div className="food-pagination-info">
                            Showing {indexOfFirst + 1}–{Math.min(indexOfLast, foods.length)} of {foods.length} items
                        </div>

                        {totalPages > 1 && (
                            <div className="food-pagination-controls">
                                <button
                                    className="food-page-btn"
                                    disabled={currentPage === 1}
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                >
                                    ← Prev
                                </button>

                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                    <button
                                        key={page}
                                        className={`food-page-btn ${page === currentPage ? 'active' : ''}`}
                                        onClick={() => setCurrentPage(page)}
                                    >
                                        {page}
                                    </button>
                                ))}

                                <button
                                    className="food-page-btn"
                                    disabled={currentPage === totalPages}
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                >
                                    Next →
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* RIGHT: Add / Edit Food Form Card */}
            {showFoodForm && (
                <div className="admin-form-container food-side-form">
                    <h3>{foodForm.id ? 'Edit Food Item' : 'Add Food Item'}</h3>

                    <form className="food-form" onSubmit={handleFoodSubmit}>
                        <div className="food-form-grid">

                            <div className="form-group form-group-full">
                                <label>Food Name *</label>
                                <input
                                    required
                                    value={foodForm.name ?? ''}
                                    onChange={e => setFoodForm({ ...foodForm, name: e.target.value })}
                                    placeholder="e.g. Paneer Burger"
                                />
                            </div>

                            <div className="form-group form-group-full">
                                <label>Category *</label>
                                <select
                                    required
                                    value={foodForm.catId ?? ''}
                                    onChange={e => {
                                        const id = Number(e.target.value);
                                        const cat = categories.find(c => c.categoryId === id);
                                        setFoodForm({
                                            ...foodForm,
                                            catId: id,
                                            category: cat?.categoryName ?? ''
                                        });
                                    }}
                                >
                                    <option value="">Select Category</option>
                                    {categories.map(c => (
                                        <option key={c.categoryId} value={c.categoryId}>
                                            {c.categoryName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group form-group-full">
                                <label>Price (₹) *</label>
                                <input
                                    type="number"
                                    required
                                    value={foodForm.price ?? ''}
                                    onChange={e => setFoodForm({ ...foodForm, price: e.target.value })}
                                    placeholder="e.g. 80"
                                />
                            </div>

                            <div className="form-group form-group-full">
                                <label>Food Image</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                />
                                <span className="selected-file-name">
                                    {selectedImageFile
                                        ? selectedImageFile.name
                                        : foodForm.imagePath
                                            ? foodForm.imagePath.split("/").pop()
                                            : "No file chosen"}
                                </span>
                                {imagePreview && (
                                    <img
                                        src={imagePreview}
                                        alt="Preview"
                                        className="food-image-preview"
                                    />
                                )}
                            </div>

                            <div className="form-group form-group-full">
                                <label>Status</label>
                                <select
                                    value={foodForm.status ?? 'Available'}
                                    onChange={e => setFoodForm({ ...foodForm, status: e.target.value })}
                                >
                                    <option value="Available">Available</option>
                                    <option value="NotAvailable">Not-Available</option>
                                </select>
                            </div>

                            <div className="form-group form-group-full">
                                <label>Description</label>
                                <textarea
                                    required
                                    rows={3}
                                    value={foodForm.description ?? ''}
                                    onChange={e => setFoodForm({ ...foodForm, description: e.target.value })}
                                    placeholder="e.g. Crispy golden spring rolls stuffed with shredded vegetables and served with sweet chilli sauce.."
                                />
                            </div>

                        </div>

                        <div className="form-actions">
                            <button className="btn btn-red" type="submit">
                                💾 Save Food Item
                            </button>
                            <button
                                className="btn btn-outline"
                                type="button"
                                onClick={() => { setShowFoodForm(false); resetForm(); }}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}